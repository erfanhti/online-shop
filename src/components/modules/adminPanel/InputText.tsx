import type { ICategory } from "@/models/Category";
import CategoryCombobox from "@/components/elements/CategoryCombobox";

type InputType = "text" | "textarea" | "number" | "select";

interface InputTextProps {
  type: InputType;
  label: string;
  placeholder?: string;
  name: string;
  rows?: number;
  id: string;
  categoryList?: ICategory[];
  defaultValue?: string | number;
}

function getHierarchicalCategories(
  categories: ICategory[],
): Array<{ category: ICategory; level: number }> {
  const childrenByParent = new Map<string, ICategory[]>();
  const roots: ICategory[] = [];

  categories.forEach((category) => {
    if (category.parentId) {
      const children = childrenByParent.get(category.parentId) ?? [];
      children.push(category);
      childrenByParent.set(category.parentId, children);
    } else {
      roots.push(category);
    }
  });

  const result: Array<{ category: ICategory; level: number }> = [];
  const visit = (category: ICategory, level: number) => {
    result.push({ category, level });
    (childrenByParent.get(category._id) ?? []).forEach((child) =>
      visit(child, level + 1),
    );
  };
  roots.forEach((root) => visit(root, 0));
  return result;
}

function InputText({
  type,
  label,
  placeholder,
  name,
  rows,
  id,
  categoryList,
  defaultValue,
}: InputTextProps) {
  const baseInputStyle =
    "outline-none transition-all p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-1 focus:ring-sky-500 dark:bg-gray-700! dark:text-white";

  return (
    <>
      {["text", "textarea"].includes(type) && (
        <div className="flex flex-col gap-1">
          {name !== "category" && (
            <label
              htmlFor={id}
              className="text-sm font-medium dark:text-gray-300"
            >
              {label}
            </label>
          )}

          {type === "textarea" ? (
            <textarea
              id={id}
              name={name}
              rows={rows ?? 3}
              placeholder={placeholder}
              defaultValue={defaultValue ?? ""}
              className={baseInputStyle}
            />
          ) : (
            <input
              id={id}
              type="text"
              name={name}
              placeholder={placeholder}
              defaultValue={defaultValue ?? ""}
              className={baseInputStyle}
            />
          )}
        </div>
      )}

      {/* فیلدهای عددی با مدیریت سقف مجاز */}
      {type === "number" &&
        (() => {
          let maxLimit: number | undefined;
          if (name === "discount") maxLimit = 100;
          if (name === "rating") maxLimit = 5;

          return (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={id}
                className="text-sm font-medium dark:text-gray-300"
              >
                {label}
              </label>
              <input
                id={id}
                type="number"
                name={name}
                min={0}
                max={maxLimit}
                placeholder={placeholder}
                defaultValue={defaultValue ?? ""}
                className={baseInputStyle}
              />
            </div>
          );
        })()}

      {/* فیلدهای انتخابی (تک گزینه‌ای) */}
      {type === "select" && (
        <div className="flex flex-col gap-1">
          <label
            htmlFor={id}
            className="text-sm font-medium dark:text-gray-300"
          >
            {label}
          </label>

          {name === "category" ? (
            <CategoryCombobox
              id={id}
              name={name}
              categories={categoryList ?? []}
              defaultValue={
                typeof defaultValue === "string" ? defaultValue : ""
              }
              // label={label}
            />
          ) : (
            <select
              id={id}
              name={name}
              defaultValue={defaultValue ?? ""}
              className={baseInputStyle}
            >
              {name === "category" && (
                <>
                  <option value="">انتخاب دسته‌بندی</option>
                  {categoryList &&
                    getHierarchicalCategories(categoryList).map(
                      ({ category, level }) => (
                        <option key={category._id} value={category._id}>
                          {"— ".repeat(level)}
                          {category.name}
                        </option>
                      ),
                    )}
                </>
              )}

              {name === "isActive" && (
                <>
                  <option value="">انتخاب وضعیت</option>
                  <option value="true">فعال</option>
                  <option value="false">غیر فعال</option>
                </>
              )}
            </select>
          )}
        </div>
      )}
    </>
  );
}

export default InputText;
