import React, { useState, useMemo } from "react";

/* ------------------ Helpers ------------------ */
const normalizeKey = (key) => key?.toLowerCase()?.trim();
const ROWS_PER_PAGE = 50;

/* ------------------ Sort Icon ------------------ */
const SortButton = ({ active, direction }) => (
  <span className="text-[#C9D1DA] text-xs ml-1">
    {active ? (direction === "asc" ? "▲" : "▼") : "⇅"}
  </span>
);

/* ------------------ Animated Eye ------------------ */
// Open eye: CC Attribution – Saeedworks
// Closed eye: PD – CoreyGinnivan
const AnimatedEyeIcon = ({ open }) => (
  <div className="relative w-4 h-4">
    {/* OPEN */}
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`absolute inset-0 transition-all duration-300 ${
        open ? "opacity-100 scale-100" : "opacity-0 scale-75"
      }`}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 12C15 13.6592 13.6592 15 12 15C10.3408 15 9 13.6592 9 12C9 10.3408 10.3408 9 12 9C13.6592 9 15 10.3408 15 12Z" />
      <path d="M12 19.27C15.53 19.27 18.82 17.4413 21.11 14.2764C22.01 13.0368 22.01 10.9532 21.11 9.71356C18.82 6.54861 15.53 4.71997 12 4.71997C8.46997 4.71997 5.17997 6.54861 2.88997 9.71356C1.98997 10.9532 1.98997 13.0368 2.88997 14.2764C5.17997 17.4413 8.46997 19.27 12 19.27Z" />
    </svg>

    {/* CLOSED */}
    <svg
      viewBox="0 0 21 21"
      className={`absolute inset-0 transition-all duration-300 ${
        open ? "opacity-0 scale-75" : "opacity-100 scale-100"
      }`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="translate(2 10)">
        <path d="m0 .5c2.53 3.67 5.37 5.5 8.5 5.5s5.97-1.83 8.5-5.5" />
        <path d="m2.5 3.423-2 2.077" />
        <path d="m14.5 3.423 2 2.077" />
        <path d="m10.5 6 1 2.5" />
        <path d="m6.5 6-1 2.5" />
      </g>
    </svg>
  </div>
);

/* ------------------ Main Table ------------------ */
const MetricsTable = ({ rows = [] }) => {
  const [expanded, setExpanded] = useState({
    netSales: false,
    cm1: false,
    cm2: false,
    cm3: false,
  });

  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);

  const columns = {
    netSales: ["Gross sale", "Discount", "Refunds", "Net collectable amount"],
    cm1: ["Unit Price", "Quantity", "CM1"],
    cm2: ["Logistics cost with tax", "PG charges", "CM2"],
    cm3: ["Marketing", "CM3"],
  };

  const toggleExpand = (group) =>
    setExpanded((p) => ({ ...p, [group]: !p[group] }));

  const toggleSort = (key) => {
    setSortConfig((p) => ({
      key,
      direction: p.key === key && p.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1);
  };

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return rows;
    const k = normalizeKey(sortConfig.key);
    return [...rows].sort((a, b) => {
      const av = Number(a[k] || a[sortConfig.key] || 0);
      const bv = Number(b[k] || b[sortConfig.key] || 0);
      return sortConfig.direction === "asc" ? av - bv : bv - av;
    });
  }, [rows, sortConfig]);

  const totalPages = Math.ceil(sortedData.length / ROWS_PER_PAGE);
  const paginatedData = sortedData.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const headerClass =
    "flex items-center justify-between h-8 px-2 bg-[#FCFCFC] border-b border-r border-[#ECEFF2] text-[13px] font-medium text-[#5D6F7E]";

  return (
    <div className="p-4 bg-white border border-[#ECEFF2] rounded">
      {/* <h2 className="text-lg font-semibold mb-3">Metrics Table</h2> */}

      <div className="overflow-auto">
        <table className="min-w-full border-collapse">
          <thead>
            {/* GROUP HEADER */}
            <tr>
              <th><div className={headerClass}>Order ID</div></th>

              {Object.entries(columns).map(([group, subCols]) => {
                const summaryKey = subCols[subCols.length - 1];
                return (
                  <th key={group} colSpan={expanded[group] ? subCols.length : 1}>
                    <div className={headerClass}>
                      <span>{group.toUpperCase()}</span>

                      <div className="flex items-center gap-1">
                        {/* SORT only when collapsed */}
                        {!expanded[group] && (
                          <button onClick={() => toggleSort(summaryKey)}>
                            <SortButton
                              active={sortConfig.key === summaryKey}
                              direction={sortConfig.direction}
                            />
                          </button>
                        )}

                        <button onClick={() => toggleExpand(group)}>
                          <AnimatedEyeIcon open={expanded[group]} />
                        </button>
                      </div>
                    </div>
                  </th>
                );
              })}

              <th><div className={headerClass}>CM3 %</div></th>
            </tr>

            {/* SUB HEADERS */}
            {Object.values(expanded).some(Boolean) && (
              <tr>
                <th><div className={headerClass}></div></th>

                {Object.entries(columns).map(([group, subCols]) =>
                  expanded[group]
                    ? subCols.map((col) => (
                        <th key={col}>
                          <div className={headerClass}>
                            <span>{col}</span>
                            <button onClick={() => toggleSort(col)}>
                              <SortButton
                                active={sortConfig.key === col}
                                direction={sortConfig.direction}
                              />
                            </button>
                          </div>
                        </th>
                      ))
                    : (
                        <th key={group}>
                          <div className={headerClass}>
                            {subCols[subCols.length - 1]}
                          </div>
                        </th>
                      )
                )}

                <th><div className={headerClass}></div></th>
              </tr>
            )}
          </thead>

          <tbody>
            {paginatedData.map((row, i) => (
              <tr key={i} className="even:bg-[#FCFCFC]">
                <td className="border border-[#ECEFF2] px-2 h-8 text-center text-sm">
                  {row["Order ID"] || "-"}
                </td>

                {Object.entries(columns).map(([group, subCols]) =>
                  expanded[group]
                    ? subCols.map((c) => (
                        <td key={c} className="border border-[#ECEFF2] px-2 h-8 text-center text-sm">
                          ₹{Number(row[c] || 0).toFixed(1)}
                        </td>
                      ))
                    : (
                        <td key={group} className="border border-[#ECEFF2] px-2 h-8 text-center text-sm">
                          ₹{Number(row[subCols[subCols.length - 1]] || 0).toFixed(1)}
                        </td>
                      )
                )}

                <td className="border border-[#ECEFF2] px-2 h-8 text-center text-sm font-semibold">
                  {(() => {
                    const cm3 = Number(row["CM3"] || 0);
                    const net = Number(row["Net collectable amount"] || 0);
                    return net ? ((cm3 / net) * 100).toFixed(1) : "0";
                  })()}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-between mt-3 text-sm">
        <span>Page {currentPage} of {totalPages}</span>
        <div className="flex gap-2">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}
            className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}
            className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
};

export default MetricsTable;
