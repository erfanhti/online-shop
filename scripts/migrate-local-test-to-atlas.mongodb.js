const { loadEnvFile } = require("node:process");

loadEnvFile(".env.migration");

const atlasUri = process.env.ATLAS_MONGODB_URI;
if (!atlasUri) {
  throw new Error("ATLAS_MONGODB_URI is missing from .env.migration");
}

const sourceDb = new Mongo("mongodb://127.0.0.1:27017").getDB("test");
const targetConnection = new Mongo(atlasUri);
const targetDb = targetConnection.getDB("next-shop");

if (targetDb.getName() !== "next-shop") {
  throw new Error(
    `The Atlas URI must select the next-shop database; received ${targetDb.getName()}`,
  );
}

const sourceNames = sourceDb
  .getCollectionNames()
  .filter((name) => !name.startsWith("system."));
const targetNames = targetDb
  .getCollectionNames()
  .filter((name) => !name.startsWith("system."));

if (sourceNames.length === 0) {
  throw new Error("The local test database has no collections to migrate");
}

const unexpectedTargetNames = targetNames.filter(
  (name) => !sourceNames.includes(name),
);
const nonEmptyUnexpectedTargetNames = unexpectedTargetNames.filter(
  (name) => targetDb.getCollection(name).countDocuments() > 0,
);
if (nonEmptyUnexpectedTargetNames.length > 0) {
  throw new Error(
    `The target database contains non-empty collections not present in the source: ${nonEmptyUnexpectedTargetNames.join(", ")}`,
  );
}

const collectionPlans = sourceNames.map((name) => {
  const sourceCollection = sourceDb.getCollection(name);
  const documents = sourceCollection.find().toArray();
  const indexes = sourceCollection
    .getIndexes()
    .filter((index) => index.name !== "_id_");

  return { name, sourceCollection, documents, indexes };
});

for (const plan of collectionPlans) {
  const targetExists = targetNames.includes(plan.name);
  if (!targetExists) continue;

  const targetCollection = targetDb.getCollection(plan.name);
  const targetDocuments = targetCollection.find().toArray();
  const sourceById = new Map(
    plan.documents.map((document) => [
      EJSON.stringify(document, { relaxed: false }),
      document._id,
    ]),
  );

  for (const document of targetDocuments) {
    const serialized = EJSON.stringify(document, { relaxed: false });
    if (!sourceById.has(serialized)) {
      const sourceIdExists = plan.documents.some((sourceDocument) =>
        sourceDocument._id.equals
          ? sourceDocument._id.equals(document._id)
          : sourceDocument._id === document._id,
      );
      if (sourceIdExists) {
        throw new Error(
          `Target document differs from the local source in ${plan.name}; refusing to overwrite it`,
        );
      }
      throw new Error(
        `Target contains a document absent from the local source in ${plan.name}; refusing to overwrite it`,
      );
    }
  }
}

for (const plan of collectionPlans) {
  if (!targetNames.includes(plan.name)) {
    const options = sourceDb.getCollectionInfos({ name: plan.name })[0]?.options;
    targetDb.createCollection(plan.name, options ?? {});
  }

  const targetCollection = targetDb.getCollection(plan.name);
  const existingIndexes = targetCollection
    .getIndexes()
    .map((index) => index.name);

  for (const index of plan.indexes) {
    if (existingIndexes.includes(index.name)) continue;

    const options = { ...index };
    delete options.key;
    delete options.name;
    delete options.ns;
    delete options.v;
    delete options.background;
    targetCollection.createIndex(index.key, options);
  }

  const existingIds = targetCollection
    .find({}, { projection: { _id: 1 } })
    .toArray()
    .map((document) => EJSON.stringify(document._id, { relaxed: false }));
  const existingIdSet = new Set(existingIds);
  const missingDocuments = plan.documents.filter(
    (document) =>
      !existingIdSet.has(EJSON.stringify(document._id, { relaxed: false })),
  );

  for (let offset = 0; offset < missingDocuments.length; offset += 250) {
    targetCollection.insertMany(missingDocuments.slice(offset, offset + 250));
  }

  const sourceCount = plan.documents.length;
  const targetCount = targetCollection.countDocuments();
  if (sourceCount !== targetCount) {
    throw new Error(
      `Count mismatch in ${plan.name}: source=${sourceCount}, target=${targetCount}`,
    );
  }

  print(`${plan.name}: ${targetCount} documents copied and verified`);
}

print("Migration completed. Source database: local test; target database: Atlas next-shop.");
