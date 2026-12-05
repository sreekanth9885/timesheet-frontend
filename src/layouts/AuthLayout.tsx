// src/layouts/AuthLayout.tsx
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import "./auth.css";
import { LOGO_SRC } from "../pages/homepage/components/content";
import AuthVisual from "./AuthVisual";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * Split-screen auth shell: brand panel on the left, form on the right.
 * Reusable by both Login and Register.
 */
const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => (
  <div className="auth-page">
    {/* ── Brand / marketing panel ─────────────────────── */}
    <aside className="auth-aside">
      <div className="auth-aside-inner">
        <Link to="/" className="auth-brand" aria-label="Fintrin home">
          <img src={LOGO_SRC} alt="Fintrin" />
        </Link>

        <AuthVisual />

        <p className="auth-aside-foot">
          © {new Date().getFullYear()} Fintrin · From Time to Revenue
        </p>
      </div>
    </aside>

    {/* ── Form panel ──────────────────────────────────── */}
    <main className="auth-main">
      <div className="auth-card">
        {/* Logo visible only on mobile (aside is hidden there) */}
        <Link to="/" className="auth-mobile-logo" aria-label="Fintrin home">
          <img src={LOGO_SRC} alt="Fintrin" />
        </Link>

        <header className="auth-header">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>

        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
