import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  format,
  isSameDay,
  isAfter,
  isBefore,
  startOfMonth,
  endOfMonth,
  subDays,
  startOfToday,
} from "date-fns";

const buildMonthMatrix = (monthDate) => {
  const start = startOfMonth(monthDate);
  const end = endOfMonth(monthDate);
  const matrix = [];
  const firstDayIndex = (start.getDay() + 6) % 7; // Monday = 0
  for (let i = 0; i < firstDayIndex; i++) matrix.push(null);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    matrix.push(new Date(d));
  }
  return matrix;
};

export default function SelectDate({
  label = "Select Date",
  fromDate,
  toDate,
  onRangeChange,
}) {
  const today = startOfToday();
  const [isOpen, setIsOpen] = useState(false);
  const [draftRange, setDraftRange] = useState({ start: null, end: null });
  const [leftMonth, setLeftMonth] = useState(
    new Date(today.getFullYear(), today.getMonth())
  );
  const [rightMonth, setRightMonth] = useState(
    new Date(today.getFullYear(), today.getMonth() + 1)
  );
  const wrapperRef = useRef(null);

  const appliedRange = useMemo(
    () => ({
      start: fromDate ? new Date(fromDate) : null,
      end: toDate ? new Date(toDate) : null,
    }),
    [fromDate, toDate]
  );

  const highlightRange = isOpen ? draftRange : appliedRange;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const emitRange = (range) => {
    if (!onRangeChange) return;
    if (range.start && range.end) {
      onRangeChange({
        from: format(range.start, "yyyy-MM-dd"),
        to: format(range.end, "yyyy-MM-dd"),
      });
    } else {
      onRangeChange({ from: "", to: "" });
    }
  };

  const openPicker = () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    setDraftRange(appliedRange);
    setIsOpen(true);
  };

  const handleDateClick = (date) => {
    let nextRange = draftRange;
    if (!draftRange.start || draftRange.end) {
      nextRange = { start: date, end: null };
    } else if (isBefore(date, draftRange.start)) {
      nextRange = { start: date, end: draftRange.start };
    } else {
      nextRange = { start: draftRange.start, end: date };
    }
    setDraftRange(nextRange);

    if (nextRange.start && nextRange.end) {
      emitRange(nextRange);
      setIsOpen(false);
    }
  };

  const handleShortcut = (label) => {
    const ranges = {
      Today: { start: today, end: today },
      "Last 7 days": { start: subDays(today, 6), end: today },
      "Last 30 days": { start: subDays(today, 29), end: today },
      "Last 90 days": { start: subDays(today, 89), end: today },
    };
    const range = ranges[label];
    setDraftRange(range);
    emitRange(range);
    setIsOpen(false);
  };

  const handleClear = () => {
    setDraftRange({ start: null, end: null });
    emitRange({ start: null, end: null });
    setIsOpen(false);
  };

  const handleApply = () => {
    if (draftRange.start && draftRange.end) {
      emitRange(draftRange);
    }
    setIsOpen(false);
  };

  const shiftMonths = (delta) => {
    setLeftMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1)
    );
    setRightMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1)
    );
  };

  const days = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const leftMatrix = useMemo(() => buildMonthMatrix(leftMonth), [leftMonth]);
  const rightMatrix = useMemo(() => buildMonthMatrix(rightMonth), [rightMonth]);

  const isInRange = (date) =>
    highlightRange.start &&
    highlightRange.end &&
    isAfter(date, highlightRange.start) &&
    isBefore(date, highlightRange.end);

  const isStart = (date) =>
    highlightRange.start && isSameDay(date, highlightRange.start);
  const isEnd = (date) =>
    highlightRange.end && isSameDay(date, highlightRange.end);

  const getLabel = () => {
    const { start, end } = appliedRange;
    if (start && end) {
      return `${format(start, "dd MMM")} - ${format(end, "dd MMM")}`;
    }
    return label;
  };

  const renderMonth = (monthDate, matrix, setMonthDate) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();

    return (
      <div className="w-[236px] px-2.5 pb-3 pt-2 text-sm">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2 text-[var(--text-color)]">
            <select
              className="bg-transparent text-[12px] focus:outline-none"
              value={month}
              onChange={(e) => {
                const m = parseInt(e.target.value, 10);
                setMonthDate(new Date(year, m));
              }}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i} value={i}>
                  {format(new Date(year, i), "MMMM")}
                </option>
              ))}
            </select>
            <select
              className="bg-transparent text-[12px] focus:outline-none"
              value={year}
              onChange={(e) => {
                const y = parseInt(e.target.value, 10);
                setMonthDate(new Date(y, month));
              }}
            >
              {[...Array(5)].map((_, i) => {
                const y = today.getFullYear() - 2 + i;
                return (
                  <option key={y} value={y}>
                    {y}
                  </option>
                );
              })}
            </select>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setMonthDate(new Date(year, month - 1))}
              className="h-7 w-7 rounded-full border border-[var(--border-color)] bg-[var(--surface-color)] flex items-center justify-center hover:border-[var(--accent-color)]/60"
            >
              <span className="text-[var(--muted-color)] text-[12px]">‹</span>
            </button>
            <button
              onClick={() => setMonthDate(new Date(year, month + 1))}
              className="h-7 w-7 rounded-full border border-[var(--border-color)] bg-[var(--surface-color)] flex items-center justify-center hover:border-[var(--accent-color)]/60"
            >
              <span className="text-[var(--muted-color)] text-[12px]">›</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 text-center text-[var(--muted-color)] text-[10px] mb-1 uppercase tracking-wide">
          {days.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-[3px] text-[12px] text-center">
          {matrix.map((date, i) => {
            const selected = date && (isStart(date) || isEnd(date));
            const inRange = date && isInRange(date);
            const isToday = date && isSameDay(date, today);
            return (
              <div
                key={`${date ? date.toISOString() : "empty"}-${i}`}
                onClick={() => date && handleDateClick(new Date(date))}
                className={`h-8 w-8 mx-auto flex items-center justify-center cursor-pointer rounded-md
                  ${!date ? "opacity-0 cursor-default" : "text-[var(--text-color)]"}
                  ${inRange ? "bg-[var(--surface-strong)]" : ""}
                  ${selected ? "bg-[var(--accent-color)] text-white font-semibold shadow-sm" : ""}
                  ${isToday ? "ring-2 ring-[var(--accent-strong)]" : ""}`}
              >
                {date ? format(date, "d") : ""}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div ref={wrapperRef} className="relative min-w-[180px] text-sm">
      <div
        onClick={openPicker}
        className={`flex items-center justify-between h-[36px] px-3
          rounded-[10px] border cursor-pointer select-none transition
          ${
            appliedRange.start && appliedRange.end
              ? "border-[var(--border-color)] bg-[var(--surface-strong)]"
              : "border-[var(--border-color)] bg-[var(--surface-color)]"
          }
          hover:border-[var(--accent-color)]/60 shadow-[0_6px_16px_rgba(0,0,0,0.04)]`}
      >
        <div className="flex items-center gap-2 text-[var(--text-color)]">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            className="text-[var(--muted-color)]"
          >
            <path
              d="M7 3v2M17 3v2M4 8h16M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[13px] font-medium truncate">{getLabel()}</span>
        </div>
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

      {isOpen && (
        <div
          className="absolute z-[1000] left-0 top-11 w-[640px] rounded-[12px] border border-[var(--border-color)]
            shadow-[0_14px_26px_rgba(0,0,0,0.07)] bg-[var(--surface-color)] backdrop-blur-sm overflow-hidden"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          <div className="flex">
            {/* Sidebar */}
            <div className="w-[120px] border-r border-[var(--border-color)] py-3 px-3 text-sm text-[var(--text-color)] bg-[var(--surface-strong)]">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[12px] font-semibold text-[var(--muted-color)]">Shortcuts</div>
              </div>
              {["Today", "Last 7 days", "Last 30 days", "Last 90 days"].map((preset) => {
                const range = {
                  Today: [today, today],
                  "Last 7 days": [subDays(today, 6), today],
                  "Last 30 days": [subDays(today, 29), today],
                  "Last 90 days": [subDays(today, 89), today],
                }[preset];
                const isActive =
                  appliedRange.start &&
                  appliedRange.end &&
                  isSameDay(appliedRange.start, range[0]) &&
                  isSameDay(appliedRange.end, range[1]);
                return (
                  <div
                    key={preset}
                    onClick={() => handleShortcut(preset)}
                    className={`px-2.5 py-2 rounded-md cursor-pointer mb-[6px] text-[12px] transition
                      ${
                        isActive
                          ? "bg-[var(--surface-strong)] text-[var(--text-color)]"
                          : "hover:bg-[var(--surface-strong)] text-[var(--muted-color)]"
                      }`}
                  >
                    {preset}
                  </div>
                );
              })}
              <button
                onClick={handleClear}
                className="mt-1 text-[12px] font-medium text-[var(--muted-color)] underline"
              >
                Clear range
              </button>
            </div>

            {/* Dual Month Calendar */}
            <div className="flex flex-col flex-1">
              <div className="flex items-center justify-between px-3 py-2.5 bg-[var(--surface-strong)] border-b border-[var(--border-color)]">
                <div className="text-[12px] text-[var(--text-color)] font-semibold">
                  Date range
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => shiftMonths(-1)}
                    className="h-7 w-7 rounded-full border border-[var(--border-color)] bg-[var(--surface-color)] flex items-center justify-center hover:border-[var(--accent-color)]/60"
                  >
                    <span className="text-[var(--muted-color)] text-[12px]">‹</span>
                  </button>
                  <button
                    onClick={() => shiftMonths(1)}
                    className="h-7 w-7 rounded-full border border-[var(--border-color)] bg-[var(--surface-color)] flex items-center justify-center hover:border-[var(--accent-color)]/60"
                  >
                    <span className="text-[var(--muted-color)] text-[12px]">›</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-row gap-2 flex-1 px-2 py-2">
                {renderMonth(leftMonth, leftMatrix, setLeftMonth)}
                {renderMonth(rightMonth, rightMatrix, setRightMonth)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--border-color)] bg-[var(--surface-strong)]">
            <div className="text-[12px] text-[var(--muted-color)]">
              {draftRange.start && draftRange.end
                ? `${format(draftRange.start, "dd MMM yyyy")} → ${format(
                    draftRange.end,
                    "dd MMM yyyy"
                  )}`
                : "Pick a start and end date"}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setIsOpen(false)}
                className="px-3 py-2 text-[12px] font-medium text-[var(--muted-color)] rounded-md border border-[var(--border-color)] bg-[var(--surface-color)] hover:border-[var(--accent-color)]/60"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={!(draftRange.start && draftRange.end)}
                className={`px-3 py-2 text-[12px] font-semibold rounded-md transition
                  ${
                    draftRange.start && draftRange.end
                      ? "bg-[var(--accent-color)] text-white hover:brightness-90"
                      : "bg-[var(--surface-strong)] text-[var(--muted-color)] cursor-not-allowed"
                  }`}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
