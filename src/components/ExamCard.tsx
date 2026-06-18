import { calculateDaysRemaining } from "@/lib/metrics";
import { formatDate, registrationStatusLabels } from "@/lib/labels";
import { Contest } from "@/lib/types";

interface ExamCardProps {
  contest: Contest;
  progress: number;
  totalHours: number;
  totalQuestions: number;
  isPriority: boolean;
}

function examStatus(days: number): string {
  if (days < 0) return "Prova realizada";
  if (days === 0) return "Prova hoje";
  if (days <= 7) return "Reta final";
  if (days <= 30) return "Aproximando";
  return "Em preparacao";
}

export function ExamCard({
  contest,
  progress,
  totalHours,
  totalQuestions,
  isPriority
}: ExamCardProps) {
  const days = calculateDaysRemaining(contest.examDate);

  return (
    <article className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {contest.name}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">{contest.role}</h2>
          <p className="text-sm text-slate-600">{contest.location}</p>
        </div>
        {isPriority ? (
          <span className="rounded bg-sky-100 px-2 py-1 text-xs font-semibold text-sky-900">
            Prioridade atual
          </span>
        ) : null}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-slate-500">Prova</dt>
          <dd className="font-medium text-slate-950">{formatDate(contest.examDate)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Dias restantes</dt>
          <dd className="font-medium text-slate-950">{Math.max(days, 0)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Inscricao</dt>
          <dd className="font-medium text-slate-950">
            {registrationStatusLabels[contest.registrationStatus]}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Status prova</dt>
          <dd className="font-medium text-slate-950">{examStatus(days)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Horas</dt>
          <dd className="font-medium text-slate-950">{totalHours}h</dd>
        </div>
        <div>
          <dt className="text-slate-500">Questoes</dt>
          <dd className="font-medium text-slate-950">{totalQuestions}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Progresso por materias</span>
          <span className="font-medium text-slate-950">{progress}%</span>
        </div>
        <div className="mt-2 h-2 rounded bg-slate-100">
          <div
            className="h-2 rounded bg-emerald-500"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>
    </article>
  );
}
