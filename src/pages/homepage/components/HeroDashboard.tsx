// src/components/home/HeroDashboard.tsx
import { useId } from "react";

import { LOGO_SRC } from "./content";

const SIDEBAR_ITEMS = ["Timesheets", "Projects", "Invoices", "AI Assistant"];

const METRICS = [
  { label: "Billable hours", value: "1,248" },
  { label: "Projects", value: "24" },
  { label: "Invoiced", value: "$84,250" },
];

const CHART_LINE =
  "M0 100 L40 82 80 88 120 55 160 65 200 40 240 48 280 23 320 10";
const CHART_AREA = `${CHART_LINE} V120 H0Z`;

const HeroDashboard = () => {
  // useId() contains ":" characters — strip them so the SVG url(#id) works.
  const gradientId = `chart-fill-${useId().replace(/:/g, "")}`;

  return (
    <div
      className="dashboard"
      role="img"
      aria-label="Illustrative Fintrin dashboard showing billable hours, active projects and invoiced revenue trending upward."
    >
      <aside>
        <img src={LOGO_SRC} alt="" />
        <b>Overview</b>
        {SIDEBAR_ITEMS.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </aside>

      <div className="dashmain">
        <strong>Business overview</strong>
        <small>Illustrative data · This month</small>

        <div className="metrics">
          {METRICS.map((metric) => (
            <div key={metric.label}>
              {metric.label}
              <b>{metric.value}</b>
            </div>
          ))}
        </div>

        <div className="chart">
          <strong>Revenue trend</strong>
          <svg viewBox="0 0 320 120" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#8155e9" stopOpacity=".35" />
                <stop offset="1" stopColor="#8155e9" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d="M0 100H320 M0 70H320 M0 40H320"
              stroke="#e5e4ef"
              fill="none"
            />
            <path d={CHART_AREA} fill={`url(#${gradientId})`} />
            <path d={CHART_LINE} stroke="#6540cf" strokeWidth="3" fill="none" />
          </svg>
        </div>

        <div className="insight">
          ✦ AI insights <br />
          <strong>3 projects ready for invoicing</strong>
        </div>
      </div>
    </div>
  );
};

export default HeroDashboard;
