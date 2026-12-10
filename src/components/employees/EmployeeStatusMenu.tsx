import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import type { Employee, EmployeeStatus } from "../../types/employeeTypes";

const META: Record<
  EmployeeStatus,
  { label: string; badge: string; dot: string; actionLabel: string }
> = {
  active: {
    label: "Active",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    dot: "bg-emerald-500",
    actionLabel: "Activate",
  },
  inactive: {
    label: "Inactive",
    badge: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
    dot: "bg-amber-500",
    actionLabel: "Deactivate",
  },
  terminated: {
    label: "Terminated",
    badge: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
    dot: "bg-red-500",
    actionLabel: "Terminate",
  },
};

/** Which statuses can this one move to? */
const TRANSITIONS: Record<EmployeeStatus, EmployeeStatus[]> = {
  active: ["inactive", "terminated"],
  inactive: ["active", "terminated"],
  terminated: ["active"], // reactivate only
};

interface Props {
  employee: Employee;
  isPending: boolean;
  disabled?: boolean;
  onChange: (next: EmployeeStatus) => void;
}

export function EmployeeStatusMenu({
  employee,
  isPending,
  disabled,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = (employee.status ?? "active") as EmployeeStatus;
  const meta = META[current];
  const options = TRANSITIONS[current] ?? [];

  /* close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  /* close when the row becomes disabled mid-update */
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={disabled || isPending || options.length === 0}
        title={
          disabled
            ? "You cannot change your own status"
            : isPending
              ? "Updating…"
              : "Change status"
        }
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition hover:brightness-95 disabled:opacity-60 disabled:cursor-not-allowed ${meta.badge}`}
      >
        {isPending ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
        )}
        {meta.label}
        {!isPending && options.length > 0 && (
          <ChevronDown className="w-3 h-3 opacity-70" />
        )}
      </button>

      {open && options.length > 0 && (
        <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-30">
          {options.map((next) => {
            const nextMeta = META[next];
            return (
              <button
                key={next}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onChange(next);
                }}
                className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${nextMeta.dot}`} />
                <span className="flex-1 font-medium">
                  {nextMeta.actionLabel}
                </span>
                <span className="text-[10px] text-gray-400">
                  {nextMeta.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
