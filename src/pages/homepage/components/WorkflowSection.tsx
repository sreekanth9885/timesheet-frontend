// src/components/home/WorkflowSection.tsx
import { WORKFLOW_STEPS } from "./content";

const WorkflowSection = () => (
  <section id="workflow" className="wrap section">
    <div className="workflow">
      <h2>From work to revenue. Seamlessly.</h2>

      <div className="steps">
        {WORKFLOW_STEPS.map((item) => (
          <div key={item.step}>
            <span className="step-number" aria-hidden="true">
              {item.step}
            </span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default WorkflowSection;
