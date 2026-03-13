import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";

const Item = ({
  label,
  name,
  options = [],
  selectedValue,
  onChange,
  className = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  const filteredOptions = useMemo(
    () =>
      options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [options, searchTerm]
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = useCallback(
    (value) => {
      onChange(name, value);
      setIsOpen(false);
      setSearchTerm("");
    },
    [name, onChange]
  );

  const selectedLabel =
    selectedValue === undefined
      ? label
      : options.find((opt) => opt.value === selectedValue)?.label || label;

  return (
    <div
      ref={dropdownRef}
      className={`relative min-w-[180px] w-[200px] ${className}`}
    >
      {/* Select */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between h-[36px] px-3
          rounded-[10px] border cursor-pointer select-none transition
          ${
            selectedValue
              ? "border-[var(--border-color)] bg-[var(--surface-strong)]"
              : "border-[var(--border-color)] bg-[var(--surface-color)]"
          }
          hover:border-[#B8C2CF] shadow-[0_6px_16px_rgba(0,0,0,0.04)]`}
      >
        {/* Label */}
        <span
          className="
            text-[13px] font-medium text-[var(--text-color)]
            truncate
          "
        >
          {selectedLabel}
        </span>

        <div className="flex items-center gap-2">
          {selectedValue ? (
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent-strong)]" />
          ) : null}
          {/* Chevron */}
          <svg
            className={`w-4 h-4 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="var(--muted-color)"
              strokeWidth="1.33"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="absolute z-50 mt-2 w-full bg-[var(--surface-color)] border border-[var(--border-color)] rounded-[12px]
            shadow-[0_18px_34px_rgba(0,0,0,0.08)] overflow-hidden"
        >
          {/* Search */}
          <input
            type="text"
            placeholder={`Search ${label}`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="
              w-full px-3 py-2
              text-[13px] text-[var(--text-color)]
              border-b border-[var(--border-color)]
              outline-none bg-[var(--surface-strong)]
            "
          />

          {/* Options */}
          <ul className="max-h-40 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <li
                  key={index}
                  onClick={() => handleSelect(option.value)}
                  className="
                    px-3 py-2.5
                    text-[13px] text-[var(--text-color)]
                    hover:bg-[var(--surface-strong)]
                    cursor-pointer flex items-center justify-between
                  "
                >
                  <span>{option.label}</span>
                  {option.value === selectedValue ? (
                    <span className="text-[11px] text-[#6B7A90] font-semibold">
                      Active
                    </span>
                  ) : null}
                </li>
              ))
            ) : (
              <li className="px-3 py-3 text-[13px] text-[var(--muted-color)] text-center">
                No results found
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Item;
