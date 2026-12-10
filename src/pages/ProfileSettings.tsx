import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";

import { updateUser } from "../features/auth/authSlice";
import type { RootState } from "../store";
import {
  useChangePasswordMutation,
  useUpdateProfileMutation,
} from "../services/api";

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */
const getInitials = (first?: string | null, last?: string | null) => {
  const a = (first || "").trim().charAt(0).toUpperCase();
  const b = (last || "").trim().charAt(0).toUpperCase();
  return a + b || "?";
};

const formatRole = (role?: string) =>
  role
    ? role
        .split("_")
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(" ")
    : "—";

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
const ProfileSettings = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  const [updateProfile, { isLoading: isSavingProfile }] =
    useUpdateProfileMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();

  /* ---- personal info ---- */
  const [profile, setProfile] = useState({
    first_name: "",
    last_name: "",
    mobile: "",
  });

  useEffect(() => {
    if (user) {
      setProfile({
        first_name: user.first_name ?? "",
        last_name: user.last_name ?? "",
        mobile: user.mobile ?? "",
      });
    }
  }, [user]);

  const dirty = useMemo(() => {
    if (!user) return false;
    return (
      profile.first_name !== (user.first_name ?? "") ||
      profile.last_name !== (user.last_name ?? "") ||
      profile.mobile !== (user.mobile ?? "")
    );
  }, [profile, user]);

  const handleProfileCancel = () => {
    if (!user) return;
    setProfile({
      first_name: user.first_name ?? "",
      last_name: user.last_name ?? "",
      mobile: user.mobile ?? "",
    });
  };

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();

    /* ── client-side validation (toast, no banner) ─────────────── */
    if (!profile.first_name.trim()) {
      return toast.error("First name is required.");
    }
    if (!profile.last_name.trim()) {
      return toast.error("Last name is required.");
    }
    if (profile.mobile && !/^[0-9+\-\s()]{7,20}$/.test(profile.mobile.trim())) {
      return toast.error("Please enter a valid mobile number.");
    }

    const toastId = toast.loading("Saving changes...");

    try {
      const result = await updateProfile({
        first_name: profile.first_name.trim(),
        last_name: profile.last_name.trim(),
        mobile: profile.mobile.trim(),
      }).unwrap();

      dispatch(updateUser(result.data));

      toast.success(result.message || "Profile updated successfully.", {
        id: toastId,
      });
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          err?.error ||
          "Failed to update profile. Please try again.",
        { id: toastId },
      );
    }
  };

  /* ---- password ---- */
  const [pwd, setPwd] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [show, setShow] = useState({
    old: false,
    next: false,
    confirm: false,
  });

  const hasAnyPasswordField =
    pwd.oldPassword.length > 0 ||
    pwd.newPassword.length > 0 ||
    pwd.confirmPassword.length > 0;

  const handlePasswordCancel = () => {
    setPwd({ oldPassword: "", newPassword: "", confirmPassword: "" });
    setShow({ old: false, next: false, confirm: false });
  };

  const strength = useMemo(() => {
    const p = pwd.newPassword;
    return {
      lengthOk: p.length >= 8,
      upper: /[A-Z]/.test(p),
      lower: /[a-z]/.test(p),
      number: /[0-9]/.test(p),
    };
  }, [pwd.newPassword]);

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();

    /* ── client-side validation ───────────────────────────────── */
    if (!pwd.oldPassword) return toast.error("Current password is required.");
    if (!pwd.newPassword) return toast.error("New password is required.");
    if (pwd.newPassword !== pwd.confirmPassword)
      return toast.error("Passwords do not match.");
    if (
      !strength.lengthOk ||
      !strength.upper ||
      !strength.lower ||
      !strength.number
    )
      return toast.error(
        "New password must be ≥ 8 chars and include upper, lower, and a number.",
      );
    if (pwd.oldPassword === pwd.newPassword)
      return toast.error("New password must differ from the current password.");

    const toastId = toast.loading("Updating password...");

    try {
      const result = await changePassword({
        oldPassword: pwd.oldPassword,
        newPassword: pwd.newPassword,
      }).unwrap();

      toast.success(result.message || "Password updated successfully.", {
        id: toastId,
      });

      setPwd({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setShow({ old: false, next: false, confirm: false });
    } catch (err: any) {
      toast.error(
        err?.data?.message ||
          err?.error ||
          "Failed to update password. Please try again.",
        { id: toastId },
      );
    }
  };

  if (!user) return null;

  const u = user as any;
  const fullName =
    u.name ||
    [u.first_name, u.last_name].filter(Boolean).join(" ") ||
    "Unnamed User";

  const readOnly: { label: string; value: string; icon: ReactNode }[] = [
    {
      label: "Employee ID",
      value: u.employee_id || "—",
      icon: <IdCard className="w-4 h-4" />,
    },
    {
      label: "Email",
      value: u.email || "—",
      icon: <Mail className="w-4 h-4" />,
    },
    {
      label: "Designation",
      value: u.designation || "—",
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      label: "Organization",
      value: u.organization_name || u.organization_code || "—",
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      label: "Role",
      value: formatRole(u.role),
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      label: "Joining Date",
      value: u.created_at ? new Date(u.created_at).toLocaleDateString() : "—",
      icon: <Calendar className="w-4 h-4" />,
    },
  ];

  const inputCls =
    "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none transition focus:ring-2 focus:ring-[#14176E]/30 focus:border-[#14176E]";
  const primaryBtn =
    "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14176E] text-white text-sm font-semibold transition-colors hover:bg-[#0f1258] disabled:opacity-50 disabled:cursor-not-allowed";
  const secondaryBtn =
    "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-gray-700 border border-gray-300 text-sm font-semibold transition-colors hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* banner */}
      <div className="bg-gradient-to-r from-[#14176E] to-[#2a2fa0] rounded-2xl p-6 mb-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="w-20 h-20 rounded-full bg-white/15 backdrop-blur flex items-center justify-center text-2xl font-bold border-2 border-white/30 shrink-0">
            {getInitials(u.first_name, u.last_name)}
          </div>
          <div className="flex-1 min-w-0 text-center sm:text-left">
            <h2 className="text-xl font-bold truncate">{fullName}</h2>
            <p className="text-sm text-white/80 truncate">{u.email}</p>
            <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
              <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 font-medium">
                {formatRole(u.role)}
              </span>
              {u.employee_id && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 font-medium">
                  {u.employee_id}
                </span>
              )}
              {u.organization_name && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 font-medium">
                  {u.organization_name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* read-only */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-[#14176E]" /> Account Details
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Managed by your organization
              </p>
            </div>
            <ul className="divide-y divide-gray-100">
              {readOnly.map((f) => (
                <li key={f.label} className="px-5 py-3 flex items-start gap-3">
                  <span className="text-gray-400 mt-0.5">{f.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">{f.label}</p>
                    <p
                      className="text-sm text-gray-900 truncate"
                      title={f.value}
                    >
                      {f.value}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* personal info */}
          <form
            onSubmit={handleProfileSubmit}
            className="bg-white rounded-xl border border-gray-200 shadow-sm"
          >
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-[#14176E]" /> Personal
                Information
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Update your name and contact number.
              </p>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name
                  </label>
                  <input
                    className={inputCls}
                    value={profile.first_name}
                    maxLength={100}
                    autoComplete="given-name"
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, first_name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name
                  </label>
                  <input
                    className={inputCls}
                    value={profile.last_name}
                    maxLength={100}
                    autoComplete="family-name"
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, last_name: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    className={`${inputCls} pl-9`}
                    type="tel"
                    value={profile.mobile}
                    maxLength={20}
                    autoComplete="tel"
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, mobile: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  className={`${inputCls} bg-gray-50 text-gray-500 cursor-not-allowed`}
                  value={u.email || ""}
                  disabled
                  title="Email cannot be changed"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Email is managed by your administrator.
                </p>
              </div>
            </div>

            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 rounded-b-xl flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                {dirty && !isSavingProfile ? "You have unsaved changes" : ""}
              </span>
              <div className="flex gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handleProfileCancel}
                  disabled={!dirty || isSavingProfile}
                  className={secondaryBtn}
                  title="Discard changes"
                >
                  <RotateCcw className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!dirty || isSavingProfile}
                  className={primaryBtn}
                >
                  {isSavingProfile ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {isSavingProfile ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>

          {/* password */}
          <form
            onSubmit={handlePasswordSubmit}
            className="bg-white rounded-xl border border-gray-200 shadow-sm"
          >
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#14176E]" /> Change Password
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Choose a strong password you don't use elsewhere.
              </p>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    className={`${inputCls} pr-10`}
                    type={show.old ? "text" : "password"}
                    value={pwd.oldPassword}
                    autoComplete="current-password"
                    onChange={(e) =>
                      setPwd((p) => ({ ...p, oldPassword: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => ({ ...s, old: !s.old }))}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {show.old ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      className={`${inputCls} pr-10`}
                      type={show.next ? "text" : "password"}
                      value={pwd.newPassword}
                      autoComplete="new-password"
                      onChange={(e) =>
                        setPwd((p) => ({ ...p, newPassword: e.target.value }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShow((s) => ({ ...s, next: !s.next }))}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {show.next ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      className={`${inputCls} pr-10`}
                      type={show.confirm ? "text" : "password"}
                      value={pwd.confirmPassword}
                      autoComplete="new-password"
                      onChange={(e) =>
                        setPwd((p) => ({
                          ...p,
                          confirmPassword: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShow((s) => ({ ...s, confirm: !s.confirm }))
                      }
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {show.confirm ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {pwd.newPassword.length > 0 && (
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { ok: strength.lengthOk, text: "At least 8 characters" },
                    { ok: strength.upper, text: "One uppercase letter" },
                    { ok: strength.lower, text: "One lowercase letter" },
                    { ok: strength.number, text: "One number" },
                  ].map((rule) => (
                    <div
                      key={rule.text}
                      className={`flex items-center gap-1.5 ${
                        rule.ok ? "text-emerald-600" : "text-gray-400"
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          rule.ok ? "opacity-100" : "opacity-40"
                        }`}
                      />
                      <span>{rule.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 rounded-b-xl flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                {hasAnyPasswordField && !isChangingPassword
                  ? "Unsaved password change"
                  : ""}
              </span>
              <div className="flex gap-2 ml-auto">
                <button
                  type="button"
                  onClick={handlePasswordCancel}
                  disabled={!hasAnyPasswordField || isChangingPassword}
                  className={secondaryBtn}
                  title="Clear password fields"
                >
                  <RotateCcw className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    isChangingPassword ||
                    !pwd.oldPassword ||
                    !pwd.newPassword ||
                    !pwd.confirmPassword
                  }
                  className={primaryBtn}
                >
                  {isChangingPassword ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  {isChangingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
