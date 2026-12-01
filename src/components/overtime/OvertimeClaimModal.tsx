// src/components/overtime/OvertimeClaimModal.tsx
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useCreateOvertimeMutation } from "../../services/overtimeApi";
import {
  MAX_PROOF_SIZE_MB,
  todayISO,
  validateProofFile,
} from "../../utils/overtimeHelpers";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function OvertimeClaimModal({ open, onClose }: Props) {
  const [date, setDate] = useState(todayISO());
  const [extraHours, setExtraHours] = useState<string>("");
  const [reason, setReason] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [createOvertime, { isLoading }] = useCreateOvertimeMutation();

  useEffect(() => {
    if (open) {
      setDate(todayISO());
      setExtraHours("");
      setReason("");
      setProof(null);
      setFileError(null);
    }
  }, [open]);

  if (!open) return null;

  const today = todayISO();
  const isFutureDate = date > today;

  const handleFilePick = (file: File | null) => {
    setFileError(null);
    if (!file) return setProof(null);
    const check = validateProofFile(file);
    if (!check.ok) {
      setProof(null);
      setFileError(check.error ?? "Invalid file");
      toast.error(check.error ?? "Invalid file");
      return;
    }
    setProof(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!date) return toast.error("Please select a date");
    if (date > today)
      return toast.error("Cannot claim overtime for future dates");

    const hours = parseFloat(extraHours);
    if (!Number.isFinite(hours) || hours <= 0)
      return toast.error("Extra hours must be greater than 0");
    if (hours > 12) return toast.error("Extra hours cannot exceed 12");
    if (!reason.trim()) return toast.error("Please enter a reason");

    if (proof) {
      const check = validateProofFile(proof);
      if (!check.ok) {
        setFileError(check.error ?? "Invalid file");
        return toast.error(check.error ?? "Invalid file");
      }
    }

    const fd = new FormData();
    fd.append("date", date);
    fd.append("extra_hours", String(hours));
    fd.append("reason", reason.trim());
    if (proof) fd.append("proof", proof);

    try {
      await createOvertime(fd).unwrap();
      toast.success("Overtime claim submitted with attachment!");
      onClose();
    } catch (err) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ??
        "Submission failed";
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[520px] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold">Claim Overtime Compensation</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Overtime Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              max={today}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full border rounded-md px-3 py-2 text-sm ${
                isFutureDate ? "border-red-400" : "border-gray-200"
              }`}
              required
            />
            {isFutureDate && (
              <p className="text-xs text-red-600 mt-1">
                Cannot claim overtime for future dates.
              </p>
            )}
          </div>

          {/* Hours */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Extra Hours Claimed <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="12"
              value={extraHours}
              onChange={(e) => setExtraHours(e.target.value)}
              placeholder="e.g. 2.5"
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm"
              required
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Reason &amp; Justification <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm"
              required
            />
          </div>

          {/* Proof */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Attach Proof (Image or PDF, ≤ {MAX_PROOF_SIZE_MB} MB)
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
              onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
              className="w-full text-sm border border-gray-200 rounded-md px-2 py-1.5"
            />
            {fileError && (
              <p className="text-xs text-red-600 mt-1">{fileError}</p>
            )}
            {!fileError && proof && (
              <p className="text-xs text-green-600 mt-1">
                ✓ {proof.name} ({(proof.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
            {!fileError && !proof && (
              <div className="text-xs text-gray-500 mt-1">
                Upload approval email, ticket screenshot, or deployment logs.
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-md border border-gray-200 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || isFutureDate}
              className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? "Submitting..." : "Submit Overtime Claim"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
