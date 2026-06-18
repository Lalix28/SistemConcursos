"use client";

import { SimulationForm } from "@/components/SimulationForm";
import { useAppData } from "@/context/AppDataContext";
import { calculateSimulationSummary } from "@/lib/metrics";
import { formatDate, formatMinutes, simulationTypeLabels } from "@/lib/labels";

export default function SimuladosPage() {
  const { data, addSimulation, deleteSimulation } = useAppData();
  const contestById = new Map(data.concursos.map((contest) => [contest.id, contest]));
  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Provas treinadas</p>
        <h1 className="text-2xl font-semibold text-slate-950">Simulados</h1>
      </div>

      <SimulationForm onSubmit={addSimulation} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Simulados registrados</h2>
        {data.simulados.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600">
            Nenhum simulado registrado ainda.
          </div>
        ) : (
          data.simulados.map((simulation) => {
            const contest = contestById.get(simulation.contestId);
            if (!contest) return null;
            const summary = calculateSimulationSummary(simulation, contest);
            return (
              <article key={simulation.id} className="rounded-md border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">{contest.role}</h3>
                    <p className="text-sm text-slate-600">
                      {formatDate(simulation.date)} - {simulationTypeLabels[simulation.type]} - {formatMinutes(simulation.durationMinutes)}
                    </p>
                  </div>
                  <span className={`rounded px-2 py-1 text-xs font-semibold ${summary.passedMinimum === false ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800"}`}>
                    {summary.statusLabel}
                  </span>
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                  <div><dt className="text-slate-500">Questoes</dt><dd className="font-medium">{summary.totalQuestions}</dd></div>
                  <div><dt className="text-slate-500">Acertos</dt><dd className="font-medium">{summary.totalCorrect}</dd></div>
                  <div><dt className="text-slate-500">Erros</dt><dd className="font-medium">{summary.totalErrors}</dd></div>
                  <div><dt className="text-slate-500">Geral</dt><dd className="font-medium">{summary.accuracy}%</dd></div>
                </dl>
                <div className="mt-4 grid gap-2 md:grid-cols-3">
                  {Object.entries(simulation.subjects).map(([subjectId, result]) => (
                    <div key={subjectId} className="rounded border border-slate-200 p-3 text-sm">
                      <p className="font-medium">{subjectById.get(subjectId) ?? subjectId}</p>
                      <p className="text-slate-600">
                        {result.correct}/{result.questions} - {summary.subjectAccuracy[subjectId] ?? 0}%
                      </p>
                    </div>
                  ))}
                </div>
                {summary.failures.length > 0 ? (
                  <ul className="mt-3 list-inside list-disc text-sm text-red-700">
                    {summary.failures.map((failure) => <li key={failure}>{failure}</li>)}
                  </ul>
                ) : null}
                {simulation.notes ? <p className="mt-3 text-sm text-slate-700">{simulation.notes}</p> : null}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Excluir este simulado?")) deleteSimulation(simulation.id);
                  }}
                  className="mt-4 rounded border border-red-300 px-3 py-2 text-sm font-medium text-red-700"
                >
                  Excluir
                </button>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
