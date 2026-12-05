export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "UPDATE_STATUS"
  | "UPDATE_PROFILE"
  | "CHANGE_PASSWORD"
  | "APPROVE"
  | "DELETE"
  | "DELETE_BLOCKED"
  | "REJECT"
  | "LOGIN"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "REFRESH";

export type AuditLog = {
  id: number;
  created_at?: string;
  user_id?: number | null;

  /** Joined from users.first_name */
  first_name?: string | null;
  /** Joined from users.last_name */
  last_name?: string | null;
  /** Joined from users.email */
  email?: string | null;

  action: string;

  /** "TASK", "USER", "SETTING", "OVERTIME", … */
  entity_type?: string | null;
  /** Primary key of the affected row */
  entity_id?: number | null;

  /** Populated when the API doesn't join users; often unused. */
  ip_address?: string | null;
  user_agent?: string | null;

  /** May arrive as a JSON string OR as a parsed object. */
  old_values?: unknown;
  new_values?: unknown;

  organization_id?: number;

  /** @deprecated use entity_type */
  table_name?: string;
  /** @deprecated use entity_id */
  record_id?: number | null;
};

export type AuditLogFilters = {
  search: string;
  action: string;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};
