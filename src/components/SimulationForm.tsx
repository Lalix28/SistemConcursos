"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { todayIso, validateQuestionResult } from "@/lib/metrics";
import { Simulation, SimulationSubjectResult, SimulationType } from "@/lib/types";

type SimulationPayload = Omit<Simulation, "id">;

interface SimulationFormProps {
  onSubmit: (payload: SimulationPayload) => void;
}

export function SimulationForm({ onSubmit }: SimulationFormProps) {
  const { data } = useAppData();
  const activeContests = data.concursos.filter((contest) => contest.isActive);
  const firstContest = activeContests[0] ?? data.concursos[0];
  const [contestId, setContestId] = useState(firstContest?.id ?? "");
  const [date, setDate] = useState(todayIso());
  const [type, setType] = useState<SimulationType>("completo");
  const [durationMinutes, setDurationMinutes] = useState(180);
  const [notes, setNotes] = useState("");
  const [subjects, setSubjects] = useState<Record<string, SimulationSubjectResult>>({});
  const [message, setMessage] = useState("");

  const contest = data.concursos.find((item) => item.id === contestId);
  const subjectOptions = useMemo(() => {
    const ids = contest?.subjectIds ?? [];
    return data.materias.filter((subject) => ids.includes(subject.id));
  }, [contest?.subjectIds, data.materias]);

  useEffect(() => {
    const next: Record<string, SimulationSubjectResult> = {};
    subjectOptions.forEach((subject) => {
      next[subject.id] = subjects[subject.id] ?? {
        questions: contest?.examConfig.subjectQuestionCounts[subject.id] ?? 0,
        correct: 0
      };
    });
    setSubjects(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contestId, subjectOptions.length]);

  function updateSubject(subjectId: string, field: keyof SimulationSubjectResult, value: string) {
    const number = Number(value);
    setSubjects((current) => ({
      ...current,
      [subjectId]: {
        ...current[subjectId],
        [field]: Number.isFinite(number) ? number : 0
      }
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = Object.values(subjects).flatMap((result) =>
      validateQuestionResult(result.questions, result.correct)
    );
    if (durationMinutes < 0) validation.push("Duracao nao pode ser negativa.");
    if (!contestId) validation.push("Selecione um concurso.");
    if (validation.length > 0) {
      setMessage([...new Set(validation)].join(" "));
      return;
    }

    onSubmit({
      contestId,
      date,
      type,
      durationMinutes: Math.max(0, durationMinutes),
      subjects,
      notes
    });
    setMessage("Simulado salvo.");
    setNotes("");
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Concurso</span>
          <select
            value={contestId}
            onChange={(event) => setContestId(event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            {activeContests.map((item) => (
              <option key={item.id} value={item.id}>
                {item.role}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Data</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Tipo</span>
          <select
            value={type}
            onChange={(event) => setType(event.target.value as SimulationType)}
            className="w-full rounded border border-slate-300 px-3 py-2"
          >
            <option value="completo">Simulado completo</option>
            <option value="por_materia">Por materia</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Duracao em minutos</span>
          <input
            type="number"
            min={0}
            value={durationMinutes}
            onChange={(event) => setDurationMinutes(Number(event.target.value))}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
      </div>

      <div className="mt-4 overflow-x-auto rounded border border-slate-200">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2">Materia</th>
              <th className="px-3 py-2">Questoes</th>
              <th className="px-3 py-2">Acertos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subjectOptions.map((subject) => (
              <tr key={subject.id}>
                <td className="px-3 py-2 font-medium">{subject.name}</td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    value={subjects[subject.id]?.questions ?? 0}
                    onChange={(event) => updateSubject(subject.id, "questions", event.target.value)}
                    className="w-24 rounded border border-slate-300 px-2 py-1"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min={0}
                    value={subjects[subject.id]?.correct ?? 0}
                    onChange={(event) => updateSubject(subject.id, "correct", event.target.value)}
                    className="w-24 rounded border border-slate-300 px-2 py-1"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <label className="mt-4 block space-y-1 text-sm">
        <span className="font-medium text-slate-700">Observacoes</span>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="min-h-20 w-full rounded border border-slate-300 px-3 py-2"
        />
      </label>

      {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
      <button type="submit" className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
        Salvar simulado
      </button>
    </form>
  );
}
