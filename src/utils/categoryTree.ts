import type { ICategory } from "@/models/Category";

export interface FlatCategoryOption {
  category: ICategory;
  level: number;
}

export function flattenCategoryOptions(
  categories: ICategory[],
  excludedCategoryId?: string,
): FlatCategoryOption[] {
  const excludedIds = new Set<string>();
  if (excludedCategoryId) {
    const childrenByParent = new Map<string, ICategory[]>();
    for (const category of categories) {
      if (!category.parentId) continue;
      const children = childrenByParent.get(category.parentId) ?? [];
      children.push(category);
      childrenByParent.set(category.parentId, children);
    }

    const stack = [excludedCategoryId];
    while (stack.length > 0) {
      const id = stack.pop();
      if (!id || excludedIds.has(id)) continue;
      excludedIds.add(id);
      for (const child of childrenByParent.get(id) ?? []) stack.push(child._id);
    }
  }

  const childrenByParent = new Map<string, ICategory[]>();
  const roots: ICategory[] = [];
  for (const category of categories) {
    if (excludedIds.has(category._id)) continue;
    if (!category.parentId || excludedIds.has(category.parentId)) {
      roots.push(category);
      continue;
    }
    const children = childrenByParent.get(category.parentId) ?? [];
    children.push(category);
    childrenByParent.set(category.parentId, children);
  }

  const result: FlatCategoryOption[] = [];
  const visited = new Set<string>();
  const visit = (category: ICategory, level: number) => {
    if (visited.has(category._id)) return;
    visited.add(category._id);
    result.push({ category, level });
    for (const child of childrenByParent.get(category._id) ?? []) {
      visit(child, level + 1);
    }
  };

  for (const root of roots) visit(root, 0);
  return result;
}
