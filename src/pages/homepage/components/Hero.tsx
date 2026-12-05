// src/components/home/Hero.tsx
import Button from "./Button";
import HeroDashboard from "./HeroDashboard";

const Hero = () => (
  <section className="hero">
    <div className="wrap split">
      <div>
        <span className="eyebrow">✦ AI-powered business operations</span>

        <h1>
          From Time to Revenue.
          <br />
          <em>Intelligently.</em>
        </h1>

        <p className="lead">
          Track time, manage projects and simplify invoicing. One intelligent
          platform for project-based businesses.
        </p>

        <div className="actions">
          <Button to="/login">Explore Fintrin →</Button>
          <Button to="#product" variant="outline">
            Discover features
          </Button>
        </div>
      </div>

      <HeroDashboard />
    </div>
  </section>
);

export default Hero;
