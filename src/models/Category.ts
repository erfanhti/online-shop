import { Schema, model, models } from "mongoose";

interface ICategory {
  name: string;
  slug: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true },
);

const Category =
  models.Category || model<ICategory>("Category", categorySchema);

export default Category;
