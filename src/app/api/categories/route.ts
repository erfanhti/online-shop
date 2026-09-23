import Category from "@/models/Category";
import connectDB from "@/utils/connectDB";
import { cacheLife } from "next/cache";
import { connection, NextResponse } from "next/server";

interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  parentId: string | null;
  children: CategoryNode[];
}

export async function GET() {
  await connection();

  try {
    const categories = await getCategories();

    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "خطا در دریافت لیست دسته بندی ها",
      },
      { status: 500 },
    );
  }
}

async function getCategories() {
  "use cache";
  cacheLife("days");

  await connectDB();

  const categories = await Category.find()
    .select("_id name slug parentId")
    .sort({ name: 1 })
    .lean();

  const nodes: CategoryNode[] = categories.map((category) => ({
    _id: String(category._id),
    name: category.name,
    slug: category.slug,
    parentId: category.parentId ? String(category.parentId) : null,
    children: [],
  }));

  const nodeMap = new Map(nodes.map((node) => [node._id, node]));
  const roots = nodes.filter((node) => !node.parentId);

  nodes.forEach((node) => {
    if (!node.parentId) return;
    const parent = nodeMap.get(node.parentId);
    if (parent) parent.children.push(node);
  });

  return roots;
}
