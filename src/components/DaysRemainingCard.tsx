import { calculateDaysRemaining } from "@/lib/metrics";
import { formatDate } from "@/lib/labels";
import { Contest } from "@/lib/types";

interface DaysRemainingCardProps {
  contest: Contest;
  isPriority: boolean;
}

function dayLabel(days: number): string {
  if (days < 0) return "prova realizada";
  if (days === 0) return "hoje";
  if (days === 1) return "dia";
  return "dias";
}

export function DaysRemainingCard({ contest, isPriority }: DaysRemainingCardProps) {
  const days = calculateDaysRemaining(contest.examDate);
  const safeDays = Math.max(days, 0);
  const urgent = days >= 0 && days <= 15;

  return (
    <article
      className={`rounded-md border p-5 shadow-sm ${
        urgent
          ? "border-red-200 bg-red-50"
          : isPriority
            ? "border-sky-200 bg-sky-50"
            : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {contest.name}
          </p>
          <h2 className="mt-1 text-base font-semibold text-slate-950">{contest.role}</h2>
        </div>
        {isPriority ? (
          <span className="rounded bg-slate-900 px-2 py-1 text-xs font-semibold text-white">
            Prioridade
          </span>
        ) : null}
      </div>
      <div className="mt-5 flex items-end gap-3">
        <span className="text-6xl font-semibold leading-none text-slate-950">{safeDays}</span>
        <span className="pb-2 text-lg font-medium text-slate-700">{dayLabel(days)}</span>
      </div>
      <p className="mt-3 text-sm text-slate-600">Prova em {formatDate(contest.examDate)}</p>
    </article>
  );
}
