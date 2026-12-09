interface Props {
  date: Date;
  overtimeHours: number;
  description: string;
  onDescriptionChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export default function OvertimeEditor({
  date,
  overtimeHours,
  description,
  onDescriptionChange,
  onSave,
  onCancel,
}: Props) {
  return (
    <div className="px-3 py-3 border-t border-amber-200 bg-amber-50/60">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label className="text-[11px] font-semibold text-amber-900">
          Overtime Description (Required) —{" "}
          {date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })}
        </label>

        <span className="text-[10px] text-amber-700">
          {overtimeHours.toFixed(2)} hrs OT automatically calculated
        </span>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <input
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder="Enter overtime work description..."
          autoFocus
          className="flex-1 min-w-[200px] border border-amber-300 rounded-md px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-amber-400 bg-white"
        />

        <div className="flex items-center gap-2 text-[10px] whitespace-nowrap">
          <span className="text-gray-600">Regular: 8.00h</span>
          <span className="text-amber-700 font-semibold">
            OT: {overtimeHours.toFixed(2)}h
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-2 rounded-md text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            className="px-3 py-2 rounded-md text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
