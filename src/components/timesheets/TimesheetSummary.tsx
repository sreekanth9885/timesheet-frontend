import { Clock } from "lucide-react";

interface Props {
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
}

export default function TimesheetSummary({
  totalHours,
  regularHours,
  overtimeHours,
}: Props) {
  return (
    <section className="bg-white border border-[#e3dff1] rounded-xl shadow-sm px-4 py-3 mb-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-[#14176E]/70" />

          <span className="text-sm font-semibold text-gray-700">
            Total Hours for Week:
          </span>

          <span className="text-lg font-bold text-[#14176E]">
            {totalHours.toFixed(2)}
          </span>
        </div>

        <div className="hidden sm:block w-px h-5 bg-gray-200" />

        <div className="text-xs sm:text-sm text-gray-600">
          Regular Hours:
          <strong className="ml-1 text-gray-900">
            {regularHours.toFixed(2)}
          </strong>
        </div>

        <div className="hidden sm:block w-px h-5 bg-gray-200" />

        <div className="text-xs sm:text-sm text-gray-600">
          Overtime Hours:
          <strong className="ml-1 text-amber-600">
            {overtimeHours.toFixed(2)}
          </strong>
        </div>
      </div>
    </section>
  );
}
