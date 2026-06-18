import { calculateContestProgress, calculateStudyTotals } from "@/lib/metrics";
import { Contest, StudySession } from "@/lib/types";

interface ContestProgressListProps {
  contests: Contest[];
  sessions: StudySession[];
}

export function ContestProgressList({ contests, sessions }: ContestProgressListProps) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-slate-950">Progresso por concurso</h2>
      <div className="mt-4 space-y-4">
        {contests.map((contest) => {
          const contestSessions = sessions.filter((session) => session.contestId === contest.id);
          const totals = calculateStudyTotals(contestSessions);
          const progress = calculateContestProgress(contest, sessions);
          return (
            <div key={contest.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium text-slate-950">{contest.role}</p>
                  <p className="text-slate-500">
                    {totals.totalHours}h estudadas, {totals.totalQuestions} questoes
                  </p>
                </div>
                <span className="font-semibold text-slate-950">{progress}%</span>
              </div>
              <div className="mt-2 h-3 rounded bg-slate-100">
                <div
                  className={`h-3 rounded ${progress >= 75 ? "bg-emerald-500" : "bg-sky-500"}`}
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      {contests.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">
          Ative pelo menos um concurso em Concursos para acompanhar o progresso.
        </p>
      ) : null}
    </div>
  );
}
