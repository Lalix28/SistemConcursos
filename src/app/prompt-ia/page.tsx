"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { calculateDaysRemaining, detectOverdueReviews, getSubjectPerformance } from "@/lib/metrics";
import { formatDate } from "@/lib/labels";

export default function PromptIaPage() {
  const { data } = useAppData();
  const [availableTime, setAvailableTime] = useState("2 horas por dia");
  const [objective, setObjective] = useState("montar um plano de estudos para os proximos 7 dias");
  const [copied, setCopied] = useState(false);

  const prompt = useMemo(() => {
    const performances = getSubjectPerformance(data.sessoesEstudo, data.materias);
    const weakSubjects = performances.filter(
      (performance) => performance.totalQuestions > 0 && performance.accuracy < 60
    );
    const overdueReviews = detectOverdueReviews(data.revisoes);
    const recentErrors = data.erros.slice(0, 5);
    const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));
    const contestById = new Map(data.concursos.map((contest) => [contest.id, contest.role]));

    return [
      "Monte meu plano de estudos para os proximos 7 dias com base nestes dados.",
      "",
      `Tempo disponivel: ${availableTime}.`,
      `Objetivo: ${objective}.`,
      "",
      "Concursos ativos:",
      ...data.concursos
        .filter((contest) => contest.isActive)
        .map(
          (contest) =>
            `- ${contest.name} - ${contest.role}; prova em ${formatDate(contest.examDate)} (${Math.max(
              calculateDaysRemaining(contest.examDate),
              0
            )} dias); materias: ${contest.subjectIds
              .map((subjectId) => subjectById.get(subjectId))
              .filter(Boolean)
              .join(", ")}.`
        ),
      "",
      "Desempenho por materia:",
      ...performances.map(
        (performance) =>
          `- ${performance.subjectName}: ${performance.totalQuestions} questoes, ${performance.accuracy}% de aproveitamento, ${Math.round(
            performance.totalMinutes / 60
          )}h estudadas, ultimo estudo: ${performance.lastStudyDate ?? "nunca"}.`
      ),
      "",
      "Materias fracas:",
      ...(weakSubjects.length
        ? weakSubjects.map((subject) => `- ${subject.subjectName}: ${subject.accuracy}%.`)
        : ["- Nenhuma materia com questoes abaixo de 60% ainda."]),
      "",
      "Revisoes vencidas:",
      ...(overdueReviews.length
        ? overdueReviews.map(
            (review) =>
              `- ${subjectById.get(review.subjectId)} / ${review.topic}; venceu em ${review.dueDate}.`
          )
        : ["- Nenhuma revisao vencida."]),
      "",
      "Ultimos erros:",
      ...(recentErrors.length
        ? recentErrors.map(
            (entry) =>
              `- ${contestById.get(entry.contestId)} / ${subjectById.get(entry.subjectId)} / ${entry.topic}: marquei ${entry.selectedAnswer}, correta ${entry.correctAnswer}.`
          )
        : ["- Nenhum erro registrado."]),
      "",
      "Quero uma resposta objetiva, com prioridades por dia, blocos de estudo, revisoes e questoes."
    ].join("\n");
  }, [availableTime, data, objective]);

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Sem API externa</p>
        <h1 className="text-2xl font-semibold text-slate-950">Prompt para IA</h1>
        <p className="mt-1 text-sm text-slate-600">
          Gere um texto pronto para colar no ChatGPT, sem chave de API e sem integracao externa.
        </p>
      </div>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Tempo disponivel</span>
            <input
              value={availableTime}
              onChange={(event) => setAvailableTime(event.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Objetivo</span>
            <input
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <textarea
          readOnly
          value={prompt}
          className="mt-4 min-h-96 w-full rounded border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm"
        />
        <button type="button" onClick={copyPrompt} className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          Copiar prompt
        </button>
        {copied ? <p className="mt-2 text-sm text-emerald-700">Prompt copiado.</p> : null}
      </section>
    </div>
  );
}
