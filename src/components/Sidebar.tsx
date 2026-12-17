// src/components/Sidebar.tsx
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import type { ReactNode } from "react";
import type { RootState } from "../store";
import {
  LayoutDashboard,
  Clock,
  ListTodo,
  Briefcase,
  Users,
  Building2,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Settings,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Shield,
  UserCircle,
  RefreshCw,
  Layers,
} from "lucide-react";

interface NavItem {
  id: string;
  path: string;
  label: string;
  icon: ReactNode;
  roles: string[];
  children?: NavItem[];
}

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

const Sidebar = ({
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: SidebarProps) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const location = useLocation();

  // Track which collapsible groups are open
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  // Auto-open WorkHub whenever a child route is active
  useEffect(() => {
    const isOnChild =
      location.pathname.startsWith("/tasks") ||
      location.pathname.startsWith("/changes") ||
      location.pathname.startsWith("/incidents");
    if (isOnChild) {
      setOpenGroups((prev) => ({ ...prev, workhub: true }));
    }
  }, [location.pathname]);

  if (!user) return null;

  /* ── Branding ─────────────────────────────────────────── */
  const isSuperAdmin = user.role === "super_admin";
  const brandName = isSuperAdmin
    ? "TimePro"
    : user.organization_name || "TimePro";
  const brandInitial = isSuperAdmin
    ? null
    : (user.organization_name || "?").trim().charAt(0).toUpperCase();

  const links: NavItem[] = [
    // ─── Super Admin only ──────────────────────────────────────
    {
      id: "organizationApprovals",
      path: "/super-admin/organizations",
      label: "Organization Approvals",
      roles: ["super_admin"],
      icon: <Shield className="w-5 h-5 shrink-0" />,
    },

    // ─── Admin + Employee ─────────────────────────────────────
    {
      id: "dashboard",
      path: "/dashboard",
      label: "Dashboard",
      roles: ["admin", "employee"],
      icon: <LayoutDashboard className="w-5 h-5 shrink-0" />,
    },
    {
      id: "timesheets",
      path: "/timesheets",
      label: "Timesheets",
      roles: ["admin", "employee"],
      icon: <Clock className="w-5 h-5 shrink-0" />,
    },
    {
      id: "projects",
      path: "/projects",
      label: "Projects",
      roles: ["admin", "employee"],
      icon: <Briefcase className="w-5 h-5 shrink-0" />,
    },

    // ─── ◀ NEW — WorkHub group (Tasks / Changes / Incidents) ──
    {
      id: "workhub",
      path: "/workhub", // not a real route; used only as an anchor
      label: "WorkHub",
      roles: ["admin", "employee"],
      icon: <Layers className="w-5 h-5 shrink-0" />,
      children: [
        {
          id: "tasks",
          path: "/tasks",
          label: "Tasks",
          roles: ["admin", "employee"],
          icon: <ListTodo className="w-5 h-5 shrink-0" />,
        },
        {
          id: "changes",
          path: "/changes",
          label: "Changes",
          roles: ["admin", "employee"],
          icon: <RefreshCw className="w-5 h-5 shrink-0" />,
        },
        {
          id: "incidents",
          path: "/incidents",
          label: "Incidents",
          roles: ["admin", "employee"],
          icon: <AlertTriangle className="w-5 h-5 shrink-0" />,
        },
      ],
    },

    {
      id: "overtime",
      path: "/overtime",
      label: "Overtime",
      roles: ["admin", "employee"],
      icon: <AlertTriangle className="w-5 h-5 shrink-0" />,
    },
    {
      id: "employees",
      path: "/employees",
      label: "Employees",
      roles: ["admin"],
      icon: <Users className="w-5 h-5 shrink-0" />,
    },
    {
      id: "departments",
      path: "/departments",
      label: "Departments",
      roles: ["admin"],
      icon: <Building2 className="w-5 h-5 shrink-0" />,
    },
    {
      id: "approvals",
      path: "/approvals",
      label: "Approvals",
      roles: ["admin"],
      icon: <CheckCircle className="w-5 h-5 shrink-0" />,
    },
    {
      id: "reports",
      path: "/reports",
      label: "Reports",
      roles: ["admin"],
      icon: <BarChart3 className="w-5 h-5 shrink-0" />,
    },
    {
      id: "auditLogs",
      path: "/auditLogs",
      label: "Audit Logs",
      roles: ["admin"],
      icon: <ClipboardList className="w-5 h-5 shrink-0" />,
    },
    {
      id: "settings",
      path: "/settings",
      label: "Settings",
      roles: ["admin"],
      icon: <Settings className="w-5 h-5 shrink-0" />,
    },
    {
      id: "profile",
      path: "/profile",
      label: "My Profile",
      roles: ["super_admin", "admin", "employee"],
      icon: <UserCircle className="w-5 h-5 shrink-0" />,
    },
  ];

  const visibleLinks = links.filter((link) => link.roles.includes(user.role));

  /* ── Brand mark — white tile with #14176E icon/letter ── */
  const BrandMark = () =>
    brandInitial ? (
      <div className="w-9 h-9 flex items-center justify-center bg-white text-[#14176E] rounded-lg font-bold text-sm shrink-0 shadow-sm">
        {brandInitial}
      </div>
    ) : (
      <div className="w-9 h-9 flex items-center justify-center bg-white text-[#14176E] rounded-lg shrink-0 shadow-sm">
        <Clock className="w-5 h-5" />
      </div>
    );

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <>
      {/* ================================
          MOBILE OVERLAY
          ================================ */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* ================================
          SIDEBAR
          ================================ */}
      <aside
        className={`
          fixed lg:relative
          inset-y-0 left-0
          z-50 lg:z-auto
          h-screen
          flex flex-col
          bg-[#14176E]
          text-white
          border-r border-white/10
          shadow-lg

          w-64
          ${isCollapsed ? "lg:w-20" : "lg:w-64"}

          transition-all
          duration-300
          ease-in-out

          ${
            isMobileOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* ================================
            HEADER / BRAND AREA
            ================================ */}
        <div className="h-16 shrink-0 border-b border-white/10">
          {/* DESKTOP HEADER */}
          <div className="hidden lg:flex h-full w-full items-center">
            {isCollapsed ? (
              <div className="w-full h-full flex items-center justify-center">
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="w-10 h-10 flex items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                  aria-label="Expand sidebar"
                  title="Expand sidebar"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-between px-5">
                <div className="flex items-center gap-3 min-w-0">
                  <BrandMark />
                  <span
                    className="text-xl font-bold text-white tracking-tight truncate"
                    title={brandName}
                  >
                    {brandName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors shrink-0"
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* MOBILE HEADER */}
          <div className="flex lg:hidden h-full w-full items-center justify-between px-5">
            <div className="flex items-center gap-3 min-w-0">
              <BrandMark />
              <span
                className="text-xl font-bold text-white tracking-tight truncate"
                title={brandName}
              >
                {brandName}
              </span>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close navigation menu"
              title="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ================================
            NAVIGATION
            ================================ */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 sidebar-scroll">
          {visibleLinks.map((link) => {
            const children = link.children?.filter((c) =>
              c.roles.includes(user.role),
            );
            const isGroup = !!children && children.length > 0;

            /* ── Regular (non-group) link ── */
            if (!isGroup) {
              return (
                <NavLink
                  key={link.id}
                  to={link.path}
                  onClick={onCloseMobile}
                  title={isCollapsed ? link.label : undefined}
                  className={({ isActive }) =>
                    `
                      flex items-center min-h-[42px] rounded-lg text-sm font-semibold
                      transition-all duration-150
                      ${isCollapsed ? "lg:justify-center lg:px-0" : "gap-3 px-3"}
                      ${
                    isActive
                      ? "bg-white text-[#14176E] shadow-md"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                    }
                    `
                  }
                >
                  {link.icon}
                  <span
                    className={`whitespace-nowrap transition-all duration-200 ${isCollapsed ? "lg:hidden" : ""
                      }`}
                  >
                    {link.label}
                  </span>
                </NavLink>
              );
            }

            /* ── Collapsible group (WorkHub) ── */
            const groupOpen = openGroups[link.id] ?? false;
            const hasActiveChild = children.some(
              (c) =>
                location.pathname === c.path ||
                location.pathname.startsWith(`${c.path}/`),
            );

            return (
              <div key={link.id} className="space-y-1">
                {/* Parent toggle */}
                <button
                  type="button"
                  onClick={() => toggleGroup(link.id)}
                  title={isCollapsed ? link.label : undefined}
                  aria-expanded={groupOpen}
                  className={`
                    w-full flex items-center min-h-[42px] rounded-lg text-sm font-semibold
                    transition-all duration-150
                    ${isCollapsed ? "lg:justify-center lg:px-0" : "gap-3 px-3"}
                    ${hasActiveChild
                      ? "bg-white/10 text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >
                  {link.icon}
                  <span
                    className={`whitespace-nowrap transition-all duration-200 ${isCollapsed ? "lg:hidden" : ""
                      }`}
                  >
                    {link.label}
                  </span>
                  <ChevronDown
                    className={`
                      w-4 h-4 ml-auto shrink-0 transition-transform duration-200
                      ${isCollapsed ? "lg:hidden" : ""}
                      ${groupOpen ? "rotate-180" : ""}
                    `}
                  />
                </button>

                {/* Children — indented on expanded desktop, flat icons on
                    collapsed desktop, always shown on mobile */}
                {groupOpen && (
                  <div
                    className={`
                      space-y-1
                      ${isCollapsed
                        ? "lg:pl-0 lg:ml-0 lg:border-l-0"
                        : "pl-4 ml-4 border-l border-white/10"
                      }
                    `}
                  >
                    {children.map((child) => (
                      <NavLink
                        key={child.id}
                        to={child.path}
                        onClick={onCloseMobile}
                        title={isCollapsed ? child.label : undefined}
                        className={({ isActive }) =>
                          `
                            flex items-center min-h-[38px] rounded-lg text-sm font-medium
                            transition-all duration-150
                            ${isCollapsed
                            ? "lg:justify-center lg:px-0"
                            : "gap-3 px-3"
                          }
                            ${isActive
                            ? "bg-white text-[#14176E] shadow-md"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                          }
                          `
                        }
                      >
                        {child.icon}
                        <span
                          className={`whitespace-nowrap ${isCollapsed ? "lg:hidden" : ""
                            }`}
                        >
                          {child.label}
                        </span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;