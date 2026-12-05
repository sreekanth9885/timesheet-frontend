// src/components/home/Industries.tsx
import { INDUSTRIES } from "./content";

const Industries = () => (
  <section className="industries" aria-label="Industries we serve">
    <div className="wrap">
      <p>Built for project-based teams</p>
      <div>
        {INDUSTRIES.map((industry, index) => (
          <span key={industry}>
            {industry}
            {index < INDUSTRIES.length - 1 && (
              <span aria-hidden="true"> · </span>
            )}
          </span>
        ))}
      </div>
    </div>
  </section>
);

export default Industries;
