// src/components/home/AiSection.tsx
import { AI_MESSAGES } from "./content";

const AiSection = () => (
  <section id="ai" className="wrap section split">
    <div className="ai-panel">
      <span>✦ Fintrin AI · Concept preview</span>

      {AI_MESSAGES.map((message) =>
        message.role === "user" ? (
          <p key={message.id}>{message.text}</p>
        ) : (
          <div key={message.id}>{message.text}</div>
        ),
      )}
    </div>

    <div>
      <span className="eyebrow">✦ Intelligence built in</span>
      <h2>Your intelligent business workspace.</h2>
      <p className="lead">
        Bring AI into everyday business operations and spend more time on the
        work that matters.
      </p>
    </div>
  </section>
);

export default AiSection;
