/* ── Action → badge / label ───────────────────────────── */

/** Badge color per action. Unknown actions fall back to gray. */
const ACTION_BADGE: Record<string, string> = {
  CREATE: "bg-green-100 text-green-700",
  UPDATE: "bg-blue-100 text-blue-700",
  UPDATE_STATUS: "bg-indigo-100 text-indigo-700",
  UPDATE_PROFILE: "bg-blue-100 text-blue-700",
  CHANGE_PASSWORD: "bg-amber-100 text-amber-700",
  APPROVE: "bg-emerald-100 text-emerald-700",
  DELETE: "bg-red-100 text-red-700",
  DELETE_BLOCKED: "bg-orange-100 text-orange-700",
  REJECT: "bg-red-100 text-red-700",
  LOGIN: "bg-sky-100 text-sky-700",
  LOGIN_FAILED: "bg-rose-100 text-rose-700",
  LOGOUT: "bg-gray-100 text-gray-700",
  REFRESH: "bg-gray-100 text-gray-700",
};

/** Human-readable label per action. */
const ACTION_LABEL: Record<string, string> = {
  CREATE: "Created",
  UPDATE: "Updated",
  UPDATE_STATUS: "Status Changed",
  UPDATE_PROFILE: "Profile Updated",
  CHANGE_PASSWORD: "Password Changed",
  APPROVE: "Approved",
  DELETE: "Deleted",
  DELETE_BLOCKED: "Delete Blocked",
  REJECT: "Rejected",
  LOGIN: "Login",
  LOGIN_FAILED: "Login Failed",
  LOGOUT: "Logout",
  REFRESH: "Token Refreshed",
};

export const getActionBadge = (action?: string): string =>
  (action && ACTION_BADGE[action]) || "bg-gray-100 text-gray-700";

export const getActionLabel = (action?: string): string =>
  (action && ACTION_LABEL[action]) ||
  (action ? action.replace(/_/g, " ") : "—");

/* ── Timestamp ────────────────────────────────────────── */

/** "2024-01-15T14:32:11.123Z" → "2024-01-15 14:32:11". */
export const formatTimestamp = (val?: string): string =>
  val ? val.replace("T", " ").substring(0, 19) : "—";

/* ── JSON helpers ─────────────────────────────────────── */

/** Parse a value that may be a JSON string, an object, or null/undefined. */
export const parseMaybeJson = (value: unknown): unknown => {
  if (value == null) return {};
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return {};
    }
  }
  return value;
};

/** Coerce anything into a plain object (arrays/scalars become {}). */
const toObj = (value: unknown): Record<string, unknown> => {
  const parsed = parseMaybeJson(value);
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : {};
};

/** "working_hours_per_day" → "Working Hours Per Day". */
const humanKey = (key: string): string =>
  key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Pretty-print a value, truncating long JSON to keep the table tidy. */
const fmt = (v: unknown): string => {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "object") {
    const s = JSON.stringify(v);
    return s.length > 60 ? `${s.slice(0, 57)}…` : s;
  }
  return String(v);
};

/** Short "k: v, k: v" preview, capped at 3 fields. */
const previewObject = (obj: Record<string, unknown>): string =>
  Object.entries(obj)
    .slice(0, 3)
    .map(([k, v]) => `${humanKey(k)}: ${fmt(v)}`)
    .join(", ");

/* ── Actor ────────────────────────────────────────────── */

/** "Srikanth · srikanth@gmail.com" → full name → email → "User #9" → "System". */
/* ── Actor ────────────────────────────────────────────── */

/**
 * "Srikanth · srikanth@gmail.com" → full name → email → "User #9" → "System".
 * Accepts `null` because the API joins users and inactive/deleted users
 * can return `null` for any of these fields.
 */
export const getActorLabel = (row: {
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  user_id?: number | null;
}): string => {
  const name = [row.first_name, row.last_name].filter(Boolean).join(" ").trim();

  if (name && row.email) return `${name} · ${row.email}`;
  if (name) return name;
  if (row.email) return row.email;
  if (row.user_id) return `User #${row.user_id}`;
  return "System";
};
/* ── Change summary ───────────────────────────────────── */

/**
 * Turn old_values / new_values into a one-line, human-readable diff.
 *
 *   UPDATE_STATUS { new: { status: "in_progress" } }      → "Status → in_progress"
 *   UPDATE        { old: { x: 1 }, new: { x: 2 } }        → "X: 1 → 2"
 *   CREATE        { new: { name: "Acme", … } }            → "Name: Acme, …"
 *   DELETE / LOGIN / LOGOUT                               → "—"
 */
export const summarizeChanges = (log: {
  action?: string;
  old_values?: unknown;
  new_values?: unknown;
}): string => {
  const oldV = toObj(log.old_values);
  const newV = toObj(log.new_values);
  const action = log.action ?? "";

  if (action === "CREATE") return previewObject(newV) || "—";

  if (
    action === "DELETE" ||
    action === "LOGIN" ||
    action === "LOGOUT" ||
    action === "REFRESH"
  ) {
    return "—";
  }

  const keys = new Set([...Object.keys(oldV), ...Object.keys(newV)]);
  const diffs: string[] = [];

  for (const k of keys) {
    const o = oldV[k];
    const n = newV[k];
    if (JSON.stringify(o) === JSON.stringify(n)) continue;

    if (o === undefined) diffs.push(`${humanKey(k)} → ${fmt(n)}`);
    else if (n === undefined) diffs.push(`${humanKey(k)}: ${fmt(o)} → ∅`);
    else diffs.push(`${humanKey(k)}: ${fmt(o)} → ${fmt(n)}`);
  }

  return diffs.length ? diffs.join(", ") : previewObject(newV) || "—";
};
