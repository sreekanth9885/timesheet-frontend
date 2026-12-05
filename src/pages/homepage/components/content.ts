// src/components/home/content.ts
export interface NavLink {
  label: string;
  href: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#workflow" },
  { label: "Fintrin AI", href: "#ai" },
];

export const INDUSTRIES = [
  "IT Consulting",
  "Staffing",
  "Technology Services",
  "Agencies",
  "Professional Services",
] as const;

export type FeatureIconName = "clock" | "board" | "invoice";

export interface Feature {
  id: string;
  icon: FeatureIconName;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    id: "timesheets",
    icon: "clock",
    title: "Timesheets",
    description: "Capture working hours and keep billable time organized.",
  },
  {
    id: "projects",
    icon: "board",
    title: "Projects",
    description:
      "Manage projects and keep work aligned with your business goals.",
  },
  {
    id: "invoicing",
    icon: "invoice",
    title: "Invoicing",
    description: "Simplify billing and keep invoices in one place.",
  },
];

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  { step: "01", title: "Track time", description: "Capture hours" },
  { step: "02", title: "Manage projects", description: "Organize delivery" },
  { step: "03", title: "Create invoices", description: "Simplify billing" },
  { step: "04", title: "Track revenue", description: "Stay informed" },
];

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export const AI_MESSAGES: ChatMessage[] = [
  { id: "q1", role: "user", text: "Which projects are ready for invoicing?" },
  {
    id: "a1",
    role: "assistant",
    text: "Review your project and timesheet data to identify billing opportunities.",
  },
  { id: "q2", role: "user", text: "Show me my team's billable hours." },
];

/** Public asset — put `logo.webp` inside the `public/` folder. */
export const LOGO_SRC = "/logo.webp";
