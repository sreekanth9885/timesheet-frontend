import {
  useState,
  type FormEvent,
  type ChangeEvent,
  type SVGProps,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useRegisterOrganizationMutation } from "../services/api";
import { LOGO_SRC } from "./homepage/components/content";

/* ── Icons ─────────────────────────────────────────────── */
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const BuildingIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01" />
  </svg>
);

const UserIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);

const MailIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const PhoneIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);

const LockIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <rect x="4" y="10" width="16" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

const EyeIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...iconProps} {...p}>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1" />
    <path d="M6.2 6.2A17.7 17.7 0 0 0 2 12s3.5 7 10 7a10.9 10.9 0 0 0 4.2-.8" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);

const CheckIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.4}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...p}
  >
    <path d="m5 12 4 4 10-10" />
  </svg>
);

/* ── Shared class strings ──────────────────────────────── */
const inputBase =
  "w-full rounded-xl border border-[#ddd8ec] bg-white py-3 pl-11 text-sm text-[#14132e] placeholder:text-[#a8a5bd] outline-none transition focus:border-[#6515ad] focus:ring-4 focus:ring-[#6515ad]/10";

const labelBase = "mb-2 block text-sm font-semibold text-[#14132e]";

const NEXT_STEPS = [
  "Submit your company details",
  "A super admin reviews your request",
  "You're approved — sign in and start billing",
];

const Register = () => {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterOrganizationMutation();

  const [form, setForm] = useState({
    company_name: "",
    contact_person: "",
    email: "",
    mobile: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const set = (k: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await register({
        company_name: form.company_name.trim(),
        contact_person: form.contact_person.trim(),
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile.trim() || undefined,
        password: form.password,
      }).unwrap();

      toast.success("Registration submitted! Awaiting super admin approval.");
      navigate("/login");
    } catch (err: any) {
      toast.error(err?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen grid font-sans text-[#14132e] lg:grid-cols-[1.05fr_1fr]">
      {/* ── Brand panel ──────────────────────────────────── */}
      <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,#1c0b3f_0%,#3b1a8a_55%,#6515ad_100%)] p-10 text-white lg:flex xl:p-16">
        {/* decorative glows */}
        <div className="pointer-events-none absolute -top-36 -right-32 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(129,85,233,0.55),transparent_70%)]" />
        <div className="pointer-events-none absolute -bottom-40 -left-28 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(8,101,197,0.45),transparent_70%)]" />

        <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-col gap-10">
          <Link
            to="/"
            aria-label="Fintrin home"
            className="w-fit rounded-2xl bg-white px-4 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <img
              src={LOGO_SRC}
              alt="Fintrin"
              className="block w-[130px] h-auto"
            />
          </Link>

          <div className="flex flex-1 flex-col gap-6">
            <span className="w-fit rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-bold text-[#e9defc]">
              ✦ Start in minutes
            </span>

            <h2 className="text-[clamp(30px,3.2vw,44px)] font-bold leading-[1.08] tracking-[-0.04em]">
              Register your organization.{" "}
              <em className="bg-[linear-gradient(105deg,#c8a4ff,#8fb6ff)] bg-clip-text not-italic text-transparent">
                Start billing.
              </em>
            </h2>

            <p className="max-w-md text-[17px] leading-relaxed text-white/80">
              Join project-based teams that track time, manage projects and
              invoice — all in one intelligent workspace.
            </p>

            <ul className="mt-2 grid gap-3.5">
              {[
                "Timesheets that bill themselves",
                "Projects aligned to revenue",
                "Invoices in one click",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-[15px] text-white/90"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-[#c9b3ff]">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-2 rounded-2xl border border-white/15 bg-white/[0.08] p-5 backdrop-blur-sm">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-white/60">
                What happens next
              </p>
              <ol className="grid gap-3">
                {NEXT_STEPS.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-center gap-3 text-sm text-white/85"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-bold text-[#c9b3ff]">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <p className="text-[12.5px] text-white/50">
            © {new Date().getFullYear()} Fintrin · From Time to Revenue
          </p>
        </div>
      </aside>

      {/* ── Form panel ───────────────────────────────────── */}
      <main className="flex items-center justify-center bg-[radial-gradient(ellipse_at_100%_0%,#f1ecff_0,transparent_45%)] bg-[#f7f7fb] p-6 sm:p-10">
        <div className="w-full max-w-md rounded-[22px] border border-[#ece9f5] bg-white p-7 shadow-[0_24px_60px_rgba(48,32,106,0.08)] sm:p-10">
          {/* mobile logo */}
          <Link
            to="/"
            aria-label="Fintrin home"
            className="mb-6 inline-block lg:hidden"
          >
            <img
              src={LOGO_SRC}
              alt="Fintrin"
              className="block w-[120px] h-auto"
            />
          </Link>

          <header className="mb-7">
            <h1 className="mb-1.5 text-[clamp(24px,2.6vw,30px)] font-bold tracking-[-0.03em]">
              Register your organization
            </h1>
            <p className="text-[15px] text-[#595b73]">
              Your request will be reviewed by a super admin before activation.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {/* Company name — full width */}
            <div className="sm:col-span-2">
              <label htmlFor="company_name" className={labelBase}>
                Company name
              </label>
              <div className="relative">
                <BuildingIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9a97b5]" />
                <input
                  id="company_name"
                  type="text"
                  required
                  value={form.company_name}
                  onChange={set("company_name")}
                  placeholder="Acme Corp"
                  autoComplete="organization"
                  className={`${inputBase} pr-4`}
                />
              </div>
            </div>

            {/* Contact person */}
            <div>
              <label htmlFor="contact_person" className={labelBase}>
                Contact person
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9a97b5]" />
                <input
                  id="contact_person"
                  type="text"
                  required
                  value={form.contact_person}
                  onChange={set("contact_person")}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  className={`${inputBase} pr-4`}
                />
              </div>
            </div>

            {/* Mobile */}
            <div>
              <label htmlFor="mobile" className={labelBase}>
                Mobile{" "}
                <span className="font-normal text-[#8b88a5]">(optional)</span>
              </label>
              <div className="relative">
                <PhoneIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9a97b5]" />
                <input
                  id="mobile"
                  type="tel"
                  value={form.mobile}
                  onChange={set("mobile")}
                  placeholder="+1 555 0100"
                  autoComplete="tel"
                  className={`${inputBase} pr-4`}
                />
              </div>
            </div>

            {/* Email — full width */}
            <div className="sm:col-span-2">
              <label htmlFor="email" className={labelBase}>
                Email address
              </label>
              <div className="relative">
                <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9a97b5]" />
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={set("email")}
                  placeholder="admin@acme.com"
                  autoComplete="username"
                  className={`${inputBase} pr-4`}
                />
              </div>
            </div>

            {/* Password — full width */}
            <div className="sm:col-span-2">
              <label htmlFor="password" className={labelBase}>
                Password
              </label>
              <div className="relative">
                <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9a97b5]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={set("password")}
                  placeholder="Min 8 characters"
                  autoComplete="new-password"
                  className={`${inputBase} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#7c7898] transition hover:bg-[#f1eefb] hover:text-[#6515ad] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0865c5]"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-[18px] w-[18px]" />
                  ) : (
                    <EyeIcon className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 w-full rounded-xl bg-[linear-gradient(105deg,#6515ad,#4432b8,#0865c5)] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6515ad]/20 transition hover:-translate-y-px hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0865c5] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:col-span-2"
            >
              {isLoading ? "Submitting…" : "Submit registration"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#595b73]">
            Already registered?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#6515ad] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Register;
