import React from "react";
import TrendUpIcon from "../../assets/trendUp.svg";
import TrendDownIcon from "../../assets/trendDown.svg";

const StatCard = ({
  title,
  stats = [],
  trend = "up",
  trendText = "8.5% Up from yesterday",
}) => {
  const isDown = trend === "down";

  return (
    <div className="card-surface shadow-[0_14px_28px_rgba(0,0,0,0.04)] rounded-2xl p-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-strong)] text-[var(--muted-color)] text-sm font-semibold">
            {title?.[0] || "M"}
          </span>
          <h2 className="text-[16px] font-semibold text-[var(--text-color)] tracking-tight">
            {title}
          </h2>
        </div>

        <div
          className={`flex items-center gap-1.5 text-[12px] font-semibold px-2.5 py-1 rounded-full ${
            isDown
              ? "bg-[var(--danger-surface)] text-[var(--danger-text)] border border-[var(--danger-border)]"
              : "bg-[var(--surface-strong)] text-[var(--text-color)] border border-[var(--border-color)]"
          }`}
        >
          <img
            src={isDown ? TrendDownIcon : TrendUpIcon}
            alt={isDown ? "Trend down" : "Trend up"}
            className="w-4 h-4"
          />
          <span>{trendText}</span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {stats.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className={`rounded-xl border px-3.5 py-3 flex flex-col gap-2.5 h-[110px] transition
              ${
                item.danger
                  ? "bg-[var(--danger-surface)] border-[var(--danger-border)] shadow-[0_10px_18px_rgba(180,50,50,0.08)] text-[var(--danger-text)]"
                  : "bg-[var(--surface-strong)] border-[var(--border-color)] shadow-[0_10px_18px_rgba(48,63,77,0.05)]"
              }`}
          >
            <p className="text-[12px] font-medium text-[var(--muted-color)] leading-tight">
              {item.label}
            </p>
            <div className="flex items-end justify-between gap-2">
              <p
                className={`text-[24px] font-bold leading-none tracking-[-0.2px] ${
                  item.danger ? "text-[var(--danger-text)]" : "text-[var(--text-color)]"
                }`}
              >
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatCard;
