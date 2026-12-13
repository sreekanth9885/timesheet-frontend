// src/pages/ResetPassword.tsx
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Lock, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { useResetPasswordMutation } from "../services/api";
import AuthLayout from "../layouts/AuthLayout";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // Match the password rules from your Employee creation form
    const strongPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPassword.test(password)) {
      toast.error(
        "Password must be 8+ chars and include uppercase, lowercase, number, and special character.",
      );
      return;
    }

    try {
      await resetPassword({
        token: token as string,
        newPassword: password,
      }).unwrap();
      toast.success("Password updated successfully! Please log in.");
      navigate("/login");
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          "Failed to reset password. The link may have expired.",
      );
    }
  };

  // If no token is provided in the URL
  if (!token) {
    return (
      <AuthLayout
        title="Invalid Link"
        subtitle="This password reset link is invalid or has expired."
      >
        <div className="text-center space-y-6 py-6">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <ShieldAlert size={32} />
          </div>
          <p className="text-sm text-gray-600">
            Please request a new password reset link.
          </p>
          <Link
            to="/forgot-password"
            className="auth-submit inline-block w-full"
          >
            Request New Link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Your new password must be different from previously used passwords."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="password">New Password</label>
          <div className="auth-input">
            <Lock size={20} className="auth-input-icon" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="auth-input-toggle"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <div className="auth-input">
            <Lock size={20} className="auth-input-icon" />
            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button type="submit" className="auth-submit" disabled={isLoading}>
          {isLoading ? "Resetting…" : "Reset Password"}
        </button>
      </form>

      <p className="auth-switch">
        <Link to="/login">Back to Login</Link>
      </p>
    </AuthLayout>
  );
};

export default ResetPassword;
