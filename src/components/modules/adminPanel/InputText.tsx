interface Category {
  _id: string;
  name: string;
}

type InputType = "text" | "textarea" | "number" | "select";

interface InputTextProps {
  type: InputType;
  label: string;
  placeholder?: string;
  name: string;
  rows?: number;
  id: string;
  categoryList?: Category[];
  defaultValue?: string | number;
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
          <label
            htmlFor={id}
            className="text-sm font-medium dark:text-gray-300"
          >
            {label}
          </label>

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

          <select
            id={id}
            name={name}
            defaultValue={defaultValue ?? ""}
            className={baseInputStyle}
          >
            {name === "category" && (
              <>
                <option value="">انتخاب دسته‌بندی</option>
                {categoryList?.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name}
                  </option>
                ))}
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
        </div>
      )}
    </>
  );
}

export default InputText;
