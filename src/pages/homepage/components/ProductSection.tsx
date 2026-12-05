// src/components/home/ProductSection.tsx
import type { ReactNode } from "react";

import { FEATURES, type FeatureIconName } from "./content";

const ICON_PATHS: Record<FeatureIconName, ReactNode> = {
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  board: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16M15 4v16" />
    </>
  ),
  invoice: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M9 12h6M9 16h4" />
    </>
  ),
};

const FeatureIcon = ({ name }: { name: FeatureIconName }) => (
  <span className="feature-icon" aria-hidden="true">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICON_PATHS[name]}
    </svg>
  </span>
);

const ProductSection = () => (
  <section id="product" className="wrap section">
    <h2>Everything you need to move work forward.</h2>
    <p className="sub">Three essential tools. One connected workspace.</p>

    <div className="cards">
      {FEATURES.map((feature) => (
        <article key={feature.id}>
          <FeatureIcon name={feature.icon} />
          <h3>{feature.title}</h3>
          <p>{feature.description}</p>
        </article>
      ))}
    </div>
  </section>
);

export default ProductSection;
