import { useState } from "react";

const ToggleTabs = ({
  options,
  value,
  onChange
}) => {
  // If parent doesn't control it, manage internally
  const [internalValue, setInternalValue] = useState(options[0].key);

  const activeValue = value ?? internalValue;

  const handleChange = (key) => {
    if (!onChange) {
      setInternalValue(key);
    } else {
      onChange(key);
    }
  };

  return (
    <div
      className={`
        flex items-center justify-center p-[2px]
        h-[24px] w-max-90
        bg-[var(--surface-strong)]
        border border-[var(--border-color)]
        rounded
      `}
    >
      {options.map((opt) => {
        const isActive = activeValue === opt.key;

        return (
          <button
            key={opt.key}
            onClick={() => handleChange(opt.key)}
            className={`
              flex items-center justify-center gap-1
              px-2 py-1 h-[20px]
              text-[12px] font-medium
              rounded-sm
              transition
              ${
                isActive
                  ? "bg-[var(--surface-color)] text-[var(--text-color)] shadow-[0_0_4px_rgba(0,0,0,0.08)]"
                  : "text-[var(--muted-color)]"
              }
            `}
          >
            {opt.icon && (
              <span className="w-3 h-3 flex items-center justify-center">
                {opt.icon}
              </span>
            )}

            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ToggleTabs;
