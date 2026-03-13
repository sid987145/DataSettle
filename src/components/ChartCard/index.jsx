import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

/* --------------------------------------------------
   Chart.js registration
-------------------------------------------------- */
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

/* --------------------------------------------------
   Labels
-------------------------------------------------- */
const labels = ["<7 Days", "8-14 Days", "15-30 Days", "30-45 Days", ">45 Days"];

export default function BarChartCard({
  title,
  values,
  max = 5000,
  theme = "light",
}) {
  const isDark = theme === "dark";

  const colors = {
    bar: isDark ? "#a7c2ff" : "#6b7a90",
    grid: isDark ? "#304155" : "#e4e8ee",
    axis: isDark ? "#ffffff" : "#000000",
    tooltipBg: isDark ? "#0f172a" : "#ffffff",
    tooltipText: isDark ? "#e5e7eb" : "#0d161d",
  };

  const data = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors.bar,
        borderRadius: 8,
        barThickness: 64,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: colors.tooltipBg,
        titleColor: colors.tooltipText,
        bodyColor: colors.tooltipText,
        displayColors: false,
        callbacks: {
          label: (ctx) => `₹ ${ctx.raw}`,
        },
      },
    },
    layout: {
      padding: {
        top: 20,
        bottom: 20,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: colors.axis,
          padding: 8,
          font: {
            size: 11,
            family: "Inter",
          },
        },
      },
      y: {
        min: 0,
        max,
        ticks: {
          stepSize: max / 5,
          color: colors.axis,
          padding: 6,
          font: {
            size: 11,
            family: "Inter",
          },
        },
        grid: {
          color: colors.grid,
        },
      },
    },
  };

  return (
    <div className="relative w-full h-[435px] rounded-xl p-4 shadow-sm card-surface">
      <h3 className="text-[16px] font-medium mb-2 text-[var(--text-color)]">
        {title}
      </h3>

      <div className="h-[350px]">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
