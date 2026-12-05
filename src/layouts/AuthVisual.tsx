// src/components/auth/AuthVisual.tsx
const BENEFITS = [
  "Track time and billable hours effortlessly",
  "Manage projects from kickoff to delivery",
  "Turn approved hours into invoices in one click",
];

const STATS = [
  { value: "1,248", label: "Billable hours" },
  { value: "24", label: "Active projects" },
  { value: "$84,250", label: "Invoiced" },
];

const AuthVisual = () => (
  <div className="auth-visual">
    <span className="auth-eyebrow">✦ AI-powered business operations</span>

    <h2 className="auth-visual-title">
      From Time to Revenue. <em>Intelligently.</em>
    </h2>

    <p className="auth-visual-lead">
      One intelligent workspace for timesheets, projects and invoicing.
    </p>

    <ul className="auth-benefits">
      {BENEFITS.map((benefit) => (
        <li key={benefit}>
          <span className="auth-check" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 4 4 10-10" />
            </svg>
          </span>
          {benefit}
        </li>
      ))}
    </ul>

    <div className="auth-stats">
      {STATS.map((stat) => (
        <div key={stat.label}>
          <b>{stat.value}</b>
          <span>{stat.label}</span>
        </div>
      ))}
    </div>

    <figure className="auth-quote">
      <blockquote>
        “Fintrin cut our billing cycle from two weeks to two days.”
      </blockquote>
      <figcaption>Operations Lead · Technology Services</figcaption>
    </figure>
  </div>
);

export default AuthVisual;
