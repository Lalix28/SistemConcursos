"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { calculateErrors, todayIso, validateQuestionResult } from "@/lib/metrics";
import { StudySession } from "@/lib/types";

type StudyFormPayload = Omit<StudySession, "id">;

interface StudyFormProps {
  initial?: StudySession;
  submitLabel?: string;
  onSubmit: (payload: StudyFormPayload) => void;
  onCancel?: () => void;
}

function buildInitial(initial: StudySession | undefined, contestId: string, subjectId: string): StudyFormPayload {
  return {
    date: initial?.date ?? todayIso(),
    contestId: initial?.contestId ?? contestId,
    subjectId: initial?.subjectId ?? subjectId,
    topic: initial?.topic ?? "",
    minutes: initial?.minutes ?? 0,
    questions: initial?.questions ?? 0,
    correct: initial?.correct ?? 0,
    errors: initial?.errors ?? 0,
    source: initial?.source ?? "",
    perceivedDifficulty: initial?.perceivedDifficulty ?? 3,
    notes: initial?.notes ?? ""
  };
}

export function StudyForm({
  initial,
  submitLabel = "Salvar estudo",
  onSubmit,
  onCancel
}: StudyFormProps) {
  const { data } = useAppData();
  const activeContests = data.concursos.filter((contest) => contest.isActive);
  const firstContest = activeContests[0] ?? data.concursos[0];
  const firstSubjectId = firstContest?.subjectIds[0] ?? data.materias[0]?.id ?? "";
  const [form, setForm] = useState<StudyFormPayload>(() =>
    buildInitial(initial, firstContest?.id ?? "", firstSubjectId)
  );
  const [manualErrors, setManualErrors] = useState(Boolean(initial));
  const [message, setMessage] = useState("");

  useEffect(() => {
    setForm(buildInitial(initial, firstContest?.id ?? "", firstSubjectId));
    setManualErrors(Boolean(initial));
  }, [initial, firstContest?.id, firstSubjectId]);

  const selectedContest = data.concursos.find((contest) => contest.id === form.contestId);
  const subjectOptions = useMemo(() => {
    const ids = selectedContest?.subjectIds ?? [];
    return data.materias.filter((subject) => ids.includes(subject.id));
  }, [data.materias, selectedContest?.subjectIds]);
  const selectedSubject = data.materias.find((subject) => subject.id === form.subjectId);

  function updateNumberField(field: "minutes" | "questions" | "correct" | "errors" | "perceivedDifficulty", value: string) {
    const number = Number(value);
    setForm((current) => {
      const next = { ...current, [field]: Number.isFinite(number) ? number : 0 };
      if ((field === "questions" || field === "correct") && !manualErrors) {
        next.errors = calculateErrors(next.questions, next.correct);
      }
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateQuestionResult(form.questions, form.correct, form.errors);
    if (form.minutes < 0) validation.push("Tempo nao pode ser negativo.");
    if (!form.contestId || !form.subjectId) validation.push("Selecione concurso e materia.");
    if (validation.length > 0) {
      setMessage(validation.join(" "));
      return;
    }

    onSubmit({
      ...form,
      minutes: Math.max(0, form.minutes),
      questions: Math.max(0, form.questions),
      correct: Math.max(0, form.correct),
      errors: calculateErrors(form.questions, form.correct, form.errors),
      perceivedDifficulty: Math.min(5, Math.max(1, form.perceivedDifficulty))
    });
    setMessage("Registro salvo.");
    if (!initial) {
      setForm(buildInitial(undefined, form.contestId, form.subjectId));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Data</span>
          <input
            type="date"
            value={form.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Concurso</span>
          <select
            value={form.contestId}
            onChange={(event) => {
              const contest = data.concursos.find((item) => item.id === event.target.value);
              setForm({
                ...form,
                contestId: event.target.value,
                subjectId: contest?.subjectIds[0] ?? ""
              });
            }}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            {activeContests.map((contest) => (
              <option key={contest.id} value={contest.id}>
                {contest.role}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Materia</span>
          <select
            value={form.subjectId}
            onChange={(event) => setForm({ ...form, subjectId: event.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            {subjectOptions.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Topico estudado</span>
          <input
            list="topic-options"
            value={form.topic}
            onChange={(event) => setForm({ ...form, topic: event.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
            placeholder="Ex.: Interpretacao de texto"
          />
          <datalist id="topic-options">
            {selectedSubject?.topics.map((topic) => (
              <option key={topic} value={topic} />
            ))}
          </datalist>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Tempo em minutos</span>
          <input
            type="number"
            min={0}
            value={form.minutes}
            onChange={(event) => updateNumberField("minutes", event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Questoes feitas</span>
          <input
            type="number"
            min={0}
            value={form.questions}
            onChange={(event) => updateNumberField("questions", event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Acertos</span>
          <input
            type="number"
            min={0}
            value={form.correct}
            onChange={(event) => updateNumberField("correct", event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Erros</span>
          <input
            type="number"
            min={0}
            value={form.errors}
            onChange={(event) => {
              setManualErrors(true);
              updateNumberField("errors", event.target.value);
            }}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Fonte</span>
          <input
            value={form.source}
            onChange={(event) => setForm({ ...form, source: event.target.value })}
            className="w-full rounded border border-slate-300 px-3 py-2"
            placeholder="PDF, videoaula, livro, questoes..."
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Dificuldade percebida</span>
          <select
            value={form.perceivedDifficulty}
            onChange={(event) => updateNumberField("perceivedDifficulty", event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-4 block space-y-1 text-sm">
        <span className="font-medium text-slate-700">Observacoes</span>
        <textarea
          value={form.notes}
          onChange={(event) => setForm({ ...form, notes: event.target.value })}
          className="min-h-24 w-full rounded border border-slate-300 px-3 py-2"
        />
      </label>

      {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          {submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            Cancelar
          </button>
        ) : null}
      </div>
    </form>
  );
}
