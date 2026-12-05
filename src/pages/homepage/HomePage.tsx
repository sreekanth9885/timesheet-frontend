// src/pages/Home/HomePage.tsx
import { useEffect } from "react";

import "./home.css";
import SiteHeader from "./components/SiteHeader";
import Hero from "./components/Hero";
import Industries from "./components/Industries";
import ProductSection from "./components/ProductSection";
import WorkflowSection from "./components/WorkflowSection";
import AiSection from "./components/AiSection";
import CtaSection from "./components/CtaSection";
import SiteFooter from "./components/SiteFooter";

const PAGE_TITLE = "Fintrin | From Time to Revenue";

const HomePage = () => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="marketing">
      <SiteHeader />

      <main id="top">
        <Hero />
        <Industries />
        <ProductSection />
        <WorkflowSection />
        <AiSection />
        <CtaSection />
      </main>

      <SiteFooter />
    </div>
  );
};

export default HomePage;
