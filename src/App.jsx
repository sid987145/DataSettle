import React, { useState, useMemo, useEffect, useRef } from "react";
import Header from "./components/Header";
import Filter from "./components/Filter/Filter";
import StatCard from "./components/StatCard/StatCard";
import BarChartCard from "./components/ChartCard";
import { filterConfig } from "./config/filterConfig";
import "./App.css";

/* ==============================
   GENERATE REALISTIC ORDERS
================================ */

const platforms = ["Amazon", "Flipkart", "Myntra"];

const products = [
  { name: "iPhone 15", sku: "IPH15-BLK", category: "Electronics" },
  { name: "Samsung Galaxy S23", sku: "SMG-S23", category: "Electronics" },
  { name: "Boat Airdopes", sku: "BOAT-AIR", category: "Electronics" },
  { name: "Nike Running Shoes", sku: "NK-SHOE", category: "Fashion" },
  { name: "Adidas T-Shirt", sku: "AD-TSHIRT", category: "Fashion" },
  { name: "Levis Jeans", sku: "LV-JEANS", category: "Fashion" },
  { name: "Air Fryer XL", sku: "AIRFRY-XL", category: "Home" },
  { name: "Philips Trimmer", sku: "PH-TRIM", category: "Beauty" },
];

function randomDate(start, end) {
  const date = new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
  return date.toISOString().split("T")[0];
}

function generateOrders(count = 100) {
  const orders = [];

  for (let i = 1; i <= count; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const platform = platforms[Math.floor(Math.random() * platforms.length)];

    const orderDate = randomDate(new Date(2026, 0, 1), new Date(2026, 2, 10));

    const settled = Math.random() > 0.35;

    const paymentDate = settled
      ? randomDate(new Date(orderDate), new Date(2026, 2, 12))
      : "";

    const statuses = ["Delivered", "Shipped", "Processing", "Cancelled"];

    orders.push({
      "Order ID": `${platform.substring(0, 3).toUpperCase()}-${100000 + i}`,
      "Order date": orderDate,
      "Payment date": paymentDate,
      "Payment status": settled ? "Settled" : "Pending",
      "Order status": statuses[Math.floor(Math.random() * statuses.length)],
      Platform: platform,
      Category: product.category,
      SKU: product.sku,
      Product: product.name,
      Quantity: Math.floor(Math.random() * 3) + 1,
      Date: orderDate,
    });
  }

  return orders;
}

/* ==============================
   METRICS CALCULATOR
================================ */

function calculateMetrics(rows = []) {
  const totalOrders = new Set(rows.map((r) => r["Order ID"])).size;

  const settledOrders = new Set(
    rows
      .filter((r) => r["Payment status"] === "Settled")
      .map((r) => r["Order ID"])
  ).size;

  const unsettledOrders = totalOrders - settledOrders;

  const unsettledOrdersPct = totalOrders
    ? ((unsettledOrders / totalOrders) * 100).toFixed(2)
    : "0";

  const totalUnits = rows.reduce(
    (sum, r) => sum + Number(r["Quantity"] || 0),
    0
  );

  const settledUnits = rows.reduce((sum, r) => {
    if (r["Payment status"] === "Settled") {
      return sum + Number(r["Quantity"] || 0);
    }
    return sum;
  }, 0);

  const settledUnitsPct = totalUnits
    ? ((settledUnits / totalUnits) * 100).toFixed(2)
    : "0";

  return {
    orderStats: [
      { label: "Traction Orders", value: totalOrders.toLocaleString() },
      { label: "Unsettled Orders", value: unsettledOrders.toLocaleString() },
      { label: "Units to Order", value: `${unsettledOrdersPct}%`, danger: true },
      { label: "Net Sale", value: totalUnits.toLocaleString() },
      { label: "Total Settlement Amount", value: settledUnits.toLocaleString() },
      { label: "Unsettled Orders > x days", value: `${settledUnitsPct}%` },
    ],

    financialStats: [
      { label: "Profit/Unit", value: 99 },
      { label: "Profit", value: 990 },
      { label: "Profit %", value: "67%" },
      { label: "Net Sale", value: 1200 },
      { label: "Net Sale/Unit", value: 120 },
    ],
  };
}

/* ==============================
   APP
================================ */

const getInitialTheme = () => {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

function App() {

  const [theme, setTheme] = useState(getInitialTheme);
  const shouldPersistTheme = useRef(
    typeof window !== "undefined" &&
      window.localStorage.getItem("theme") !== null
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    if (shouldPersistTheme.current) {
      window.localStorage.setItem("theme", theme);
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e) => {
      if (shouldPersistTheme.current) return; // user preference wins
      setTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  const handleToggleTheme = () => {
    shouldPersistTheme.current = true;
    setTheme((t) => (t === "light" ? "dark" : "light"));
  };

  const selectFilters = useMemo(
    () => filterConfig.filter((f) => f.type === "select"),
    []
  );

  const dateFilter = useMemo(
    () => filterConfig.find((f) => f.type === "date"),
    []
  );

  const [rows] = useState(() => generateOrders(100));

  const [filters, setFilters] = useState(() => {
    const base = selectFilters.reduce((acc, filter) => {
      acc[filter.key] = "";
      return acc;
    }, {});

    return { ...base, fromDate: "", toDate: "" };
  });

  const resolvedColumns = useMemo(() => {
    return selectFilters.reduce((acc, filter) => {
      const columnKey =
        filter.columns.find((col) =>
          rows.some(
            (row) => row[col] !== undefined && row[col] !== null && row[col] !== ""
          )
        ) || filter.columns[0];

      acc[filter.key] = columnKey;
      return acc;
    }, {});
  }, [rows, selectFilters]);

  const dateColumn = useMemo(() => {
    if (!dateFilter) return "Date";

    return (
      dateFilter.columns.find((col) =>
        rows.some(
          (row) => row[col] !== undefined && row[col] !== null && row[col] !== ""
        )
      ) || dateFilter.columns[0] || "Date"
    );
  }, [rows, dateFilter]);

  /* ==============================
     FILTER DATA
  ================================ */

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      for (const filter of selectFilters) {
        const value = filters[filter.key];
        if (!value) continue;

        const columnKey = resolvedColumns[filter.key];
        if (row[columnKey] !== value) return false;
      }

      const rowDate = row[dateColumn];
      if (filters.fromDate && (!rowDate || rowDate < filters.fromDate))
        return false;
      if (filters.toDate && (!rowDate || rowDate > filters.toDate))
        return false;

      return true;
    });
  }, [rows, filters, selectFilters, resolvedColumns, dateColumn]);

  /* ==============================
     METRICS
  ================================ */

  const { orderStats, financialStats } = useMemo(() => {
    return calculateMetrics(filteredRows);
  }, [filteredRows]);

  /* ==============================
     CHART DATA
  ================================ */

  const receivableChart = useMemo(() => {

    const buckets = [0, 0, 0, 0, 0];

    filteredRows.forEach((row) => {

      if (row["Payment status"] === "Settled") return;

      const orderDate = new Date(row["Order date"]);
      const today = new Date();

      const diffDays = Math.floor(
        (today - orderDate) / (1000 * 60 * 60 * 24)
      );

      const amount = Number(row.Quantity || 1) * 100;

      if (diffDays <= 7) buckets[0] += amount;
      else if (diffDays <= 15) buckets[1] += amount;
      else if (diffDays <= 30) buckets[2] += amount;
      else if (diffDays <= 60) buckets[3] += amount;
      else buckets[4] += amount;

    });

    return buckets;

  }, [filteredRows]);

  return (
    <div
      className="min-h-screen px-3 lg:px-4 pb-6"
      style={{ background: "var(--bg-color)", color: "var(--text-color)" }}
    >
      <Header theme={theme} onToggleTheme={handleToggleTheme} />

      <div className="space-y-4">
        <Filter
          rows={rows}
          filters={filters}
          setFilters={setFilters}
          resolvedColumns={resolvedColumns}
        />

        {/* METRICS */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <StatCard title="Order Metrics" stats={orderStats} />
          <StatCard title="Financial Metrics" stats={financialStats} />
        </div>

        {/* CHARTS */}
        <div className="flex flex-col xl:flex-row gap-4">
          <div className="flex-1 min-w-0">
            <BarChartCard
              title="Receivable Aging (₹)"
              values={receivableChart}
              max={Math.max(...receivableChart, 1)}
              theme={theme}
            />
          </div>

          <div className="flex-1 min-w-0">
            <BarChartCard
              title="Payable Aging (₹)"
              values={receivableChart}
              max={Math.max(...receivableChart, 1)}
              theme={theme}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
