import React, { useMemo } from "react";
import Item from "./FilterItem/Item";
import DateFilter from "./FilterItem/DateFilter/index";
import { filterConfig } from "../../config/filterConfig";

const selectFilters = filterConfig.filter((f) => f.type === "select");
const dateFilter = filterConfig.find((f) => f.type === "date");

function Filter({ rows = [], filters, setFilters, resolvedColumns = {} }) {
  const updateFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value ?? "" }));

  const clearFilters = () =>
    setFilters((prev) =>
      Object.keys(prev).reduce((acc, key) => {
        acc[key] = "";
        return acc;
      }, {})
    );

  const activeCount = useMemo(
    () =>
      Object.entries(filters || {}).filter(
        ([, value]) => value !== undefined && value !== null && value !== ""
      ).length,
    [filters]
  );

  const filterData = useMemo(() => {
    if (!rows.length) return [];

    return selectFilters.map((f) => {
      const columnKey =
        resolvedColumns[f.key] ||
        f.columns?.find((c) => rows.some((r) => r[c] !== undefined)) ||
        f.columns?.[0];

      const values = Array.from(
        new Set(
          rows
            .map((row) => row?.[columnKey])
            .filter((v) => v !== undefined && v !== null && v !== "")
        )
      ).map((v) => ({ label: String(v), value: v }));

      return {
        ...f,
        columnKey,
        values: [{ label: "All", value: "" }, ...values],
      };
    });
  }, [rows, resolvedColumns]);

  return (
    <div className="card-surface shadow-sm rounded-xl px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-[var(--text-color)]">
          <span className="font-semibold tracking-tight">Filters</span>
          <span className="text-[11px] px-2 py-[2px] rounded-full bg-[var(--surface-strong)] text-[var(--muted-color)]">
            {activeCount} active
          </span>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          disabled={!activeCount}
          className={`text-[12px] font-medium px-3 py-[6px] rounded-md border transition
            ${
              activeCount
                ? "border-[var(--border-color)] text-[var(--text-color)] hover:bg-[var(--surface-strong)]"
                : "border-[var(--border-color)] text-[var(--muted-color)] cursor-not-allowed bg-[var(--surface-strong)]/70"
            }`}
        >
          Clear all
        </button>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        {/* DATE FILTER */}
        {dateFilter && (
          <DateFilter
            label={dateFilter.label}
            fromDate={filters.fromDate}
            toDate={filters.toDate}
            onRangeChange={({ from, to }) => {
              updateFilter("fromDate", from);
              updateFilter("toDate", to);
            }}
          />
        )}

        {/* SELECT FILTERS */}
        {filterData.map((filter) => (
          <Item
            key={filter.key}
            name={filter.key}
            label={filter.label}
            options={filter.values}
            selectedValue={filters[filter.key]}
            onChange={updateFilter}
          />
        ))}
      </div>
    </div>
  );
}

export default Filter;
