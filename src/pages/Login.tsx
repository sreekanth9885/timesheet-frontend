// src/pages/Login.tsx
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";

import { useLoginMutation, api } from "../services/api";
import { setCredentials } from "../features/auth/authSlice";
import type { User } from "../types";
import AuthLayout from "../layouts/AuthLayout";

const MailIcon = () => (
  <svg
    className="auth-input-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const LockIcon = () => (
  <svg
    className="auth-input-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="10" width="16" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

const EyeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1" />
    <path d="M6.2 6.2A17.7 17.7 0 0 0 2 12s3.5 7 10 7a10.9 10.9 0 0 0 4.2-.8" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const response = await login({
        email: email.trim().toLowerCase(),
        password,
      }).unwrap();

      const { token, user, sessionExpiresAt } = response.data;

      if (!token || !user || !sessionExpiresAt) {
        throw new Error("Invalid login response. Session expiry is missing.");
      }

      const role: User["role"] =
        user.role_id === 1
          ? "super_admin"
          : user.role_id === 2
            ? "admin"
            : "employee";

      const normalizedUser: User = {
        ...user,
        name:
          `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
          user.email,
        role,
      };

      dispatch(api.util.resetApiState());
      dispatch(
        setCredentials({
          user: normalizedUser,
          token,
          sessionExpiresAt,
        }),
      );

      toast.success(`Welcome back, ${normalizedUser.name}!`);

      navigate(
        role === "super_admin" ? "/super-admin/organizations" : "/dashboard",
      );
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || "Login failed");
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your Fintrin workspace."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <div className="auth-input">
            <MailIcon />
            <input
              id="email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </div>
        </div>

        {/* 🔥 FIXED PASSWORD FIELD */}
        <div className="auth-field">
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="password" className="mb-0">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-[#14176E] hover:text-[#0F1254] hover:underline transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="auth-input">
            <LockIcon />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="auth-input-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        <button type="submit" className="auth-submit" disabled={isLoading}>
          {isLoading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        Don’t have an account?{" "}
        <Link to="/register">Register your organization</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
