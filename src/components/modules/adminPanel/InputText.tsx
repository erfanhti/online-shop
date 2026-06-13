//@ts-nocheck

import { e2p } from "@/utils/replaceNumbers";

function InputText({
  type,
  label,
  placeholder,
  name,
  rows,
  id,
  categoryList,
  searchParams,
  defaultValue,
  filterChangeHandler,
}) {
  return (
    <>
      {type === "textarea" && (
        <div className="flex flex-col gap-1">
          <label htmlFor={id} className="text-sm dark:text-gray-300">
            {label}
          </label>
          <textarea
            type={type}
            name={name}
            rows={rows}
            id={id}
            defaultValue={defaultValue || ""}
            placeholder={placeholder}
            className="focus:ring-1 focus:ring-sky-500 outline-none transition-all dark:bg-gray-600! dark:text-gray-300!"
          />
        </div>
      )}
      {(type === "text" || type === "number") && (
        <div className="flex flex-col gap-1">
          <label htmlFor={id} className="text-sm dark:text-gray-300 ">
            {label}
          </label>
          <input
            className="focus:ring-1 focus:ring-sky-500 outline-none transition-all dark:bg-gray-600! dark:text-gray-300!"
            type={type}
            name={name}
            placeholder={placeholder}
            defaultValue={defaultValue || ""}
            id={id}
            min={0}
            max={name === "discount" ? 100 : null}
            max={name === "rating" ? 5 : null}
          />
        </div>
      )}
      {type === "select" && name === "category" && (
        <div className="flex flex-col gap-1">
          <label htmlFor={id} className="text-sm dark:text-gray-300 ">
            {label}
          </label>
          <select
            name="category"
            id={id}
            defaultValue={defaultValue || ""}
            className="dark:bg-gray-600! dark:text-gray-300!"
          >
            <option value="">انتخاب دسته بندی</option>
            {categoryList?.map((i) => (
              <option key={i._id} value={i._id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {type === "select" && name === "isActive" && (
        <div className="flex flex-col gap-1">
          <label htmlFor={id} className="text-sm dark:text-gray-300">
            {label}
          </label>
          <select
            name={name}
            id={id}
            defaultValue={defaultValue ?? ""}
            className="dark:bg-gray-600! dark:text-gray-300!"
          >
            <option value="">انتخاب وضعیت</option>
            <option value="true">فعال</option>
            <option value="false">غیر فعال</option>
          </select>
        </div>
      )}
    </>
  );
}

export default InputText;
