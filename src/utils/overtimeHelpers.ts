export const STATUS_BADGE: Record<string, string> = {
  approved: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  rejected: "bg-red-100 text-red-700",
};

export const getStatusBadge = (status?: string): string =>
  STATUS_BADGE[(status ?? "pending").toLowerCase()] ?? STATUS_BADGE.pending;

export const formatDate = (val?: string): string =>
  val ? val.split("T")[0] : "N/A";

export const formatExtraHours = (val: number): string =>
  `+${Number(val ?? 0).toFixed(1)} hrs`;

/** Centralised uploads URL — override via VITE_UPLOADS_URL in .env. */
export const getUploadUrl = (filename: string): string => {
  const base =
    import.meta.env.VITE_UPLOADS_URL ?? "http://localhost:3000/uploads";
  return `${base}/${filename}`;
};

export const todayISO = (): string => new Date().toISOString().split("T")[0];

export const MAX_PROOF_SIZE_MB = 5;
export const MAX_PROOF_SIZE_BYTES = MAX_PROOF_SIZE_MB * 1024 * 1024;

export const ALLOWED_PROOF_MIME = new Set<string>([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

export const ALLOWED_PROOF_EXT = new Set<string>([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".pdf",
]);

export interface ProofValidationResult {
  ok: boolean;
  error?: string;
}

export function validateProofFile(file: File): ProofValidationResult {
  if (!file) return { ok: true };

  if (file.size > MAX_PROOF_SIZE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `File too large (${mb} MB). Maximum is ${MAX_PROOF_SIZE_MB} MB.`,
    };
  }

  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  if (!ALLOWED_PROOF_EXT.has(ext)) {
    return {
      ok: false,
      error: `Invalid file type "${ext || "(none)"}". Allowed: ${[...ALLOWED_PROOF_EXT].join(", ")}.`,
    };
  }

  if (file.type && !ALLOWED_PROOF_MIME.has(file.type)) {
    return {
      ok: false,
      error: `Invalid MIME type "${file.type}". Only images and PDFs are allowed.`,
    };
  }

  return { ok: true };
}
