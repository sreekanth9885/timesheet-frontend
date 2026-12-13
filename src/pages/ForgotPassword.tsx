// src/pages/ForgotPassword.tsx
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { useForgotPasswordMutation } from "../services/api";
import AuthLayout from "../layouts/AuthLayout";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await forgotPassword({ email: email.trim().toLowerCase() }).unwrap();
      setIsSuccess(true);
      toast.success("Reset link sent!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to send reset email.");
    }
  };

  if (isSuccess) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="We've sent you a password reset link."
      >
        <div className="text-center space-y-6 py-6">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={32} />
          </div>
          <p className="text-sm text-gray-600">
            If an account exists for <strong>{email}</strong>, you will receive
            an email with instructions to reset your password shortly.
          </p>
          <div className="pt-4 space-y-3">
            <button
              onClick={() => setIsSuccess(false)}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Didn't receive it? Try again
            </button>
            <br />
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mt-4"
            >
              <ArrowLeft size={16} /> Back to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email and we'll send you a link to reset your password."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>
          <div className="auth-input">
            <Mail size={20} className="auth-input-icon" />
            <input
              id="email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
        </div>

        <button type="submit" className="auth-submit" disabled={isLoading}>
          {isLoading ? "Sending link…" : "Send Reset Link"}
        </button>
      </form>

      <p className="auth-switch">
        Remember your password? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPassword;
