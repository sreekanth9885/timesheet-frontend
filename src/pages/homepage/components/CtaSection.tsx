// src/components/home/CtaSection.tsx
import Button from "./Button";

const CtaSection = () => (
  <section className="wrap section">
    <div className="cta">
      <div>
        <h2>Make every hour count.</h2>
        <p>Connect your time, projects and invoicing with Fintrin.</p>
      </div>

      <Button to="/login" variant="white">
        Explore Fintrin →
      </Button>
    </div>
  </section>
);

export default CtaSection;
