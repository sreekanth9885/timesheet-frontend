// src/components/home/SiteHeader.tsx
import { useEffect, useState } from "react";

import Button from "./Button";
import { LOGO_SRC, NAV_LINKS } from "./content";

const SiteHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header>
      <nav className="wrap" aria-label="Main navigation">
        <a href="#top" aria-label="Fintrin home">
          <img className="logo" src={LOGO_SRC} alt="Fintrin" />
        </a>

        {/* Mobile menu */}
        <div className="menu">
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={isMenuOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            Menu
          </button>

          {isMenuOpen && (
            <div className="mobile-menu" id="site-mobile-menu">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Desktop links */}
        <div className="navlinks">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </div>

        <Button to="/login" size="sm">
          Log in →
        </Button>
      </nav>
    </header>
  );
};

export default SiteHeader;
