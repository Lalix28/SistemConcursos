"use client";

import { useMemo, useState } from "react";
import { StudyForm } from "@/components/StudyForm";
import { useAppData } from "@/context/AppDataContext";
import { calculateAccuracy } from "@/lib/metrics";
import { formatDate, formatMinutes } from "@/lib/labels";
import { StudySession } from "@/lib/types";

export default function HistoricoPage() {
  const { data, updateStudySession, deleteStudySession } = useAppData();
  const [contestFilter, setContestFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [editing, setEditing] = useState<StudySession | null>(null);

  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));
  const contestById = new Map(data.concursos.map((contest) => [contest.id, contest.role]));

  const filtered = useMemo(
    () =>
      data.sessoesEstudo.filter((session) => {
        if (contestFilter && session.contestId !== contestFilter) return false;
        if (subjectFilter && session.subjectId !== subjectFilter) return false;
        if (startDate && session.date < startDate) return false;
        if (endDate && session.date > endDate) return false;
        return true;
      }),
    [contestFilter, data.sessoesEstudo, endDate, startDate, subjectFilter]
  );

  function handleDelete(session: StudySession) {
    if (window.confirm(`Excluir registro de ${formatDate(session.date)}?`)) {
      deleteStudySession(session.id);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Registros</p>
        <h1 className="text-2xl font-semibold text-slate-950">Historico</h1>
      </div>

      {editing ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-950">Editar registro</h2>
          <StudyForm
            initial={editing}
            submitLabel="Salvar alteracoes"
            onCancel={() => setEditing(null)}
            onSubmit={(payload) => {
              updateStudySession(editing.id, payload);
              setEditing(null);
            }}
          />
        </section>
      ) : null}

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <select value={contestFilter} onChange={(event) => setContestFilter(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todos os concursos</option>
            {data.concursos.map((contest) => (
              <option key={contest.id} value={contest.id}>{contest.role}</option>
            ))}
          </select>
          <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todas as materias</option>
            {data.materias.map((subject) => (
              <option key={subject.id} value={subject.id}>{subject.name}</option>
            ))}
          </select>
          <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm" />
          <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </section>

      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-3">Data</th>
              <th className="px-3 py-3">Concurso</th>
              <th className="px-3 py-3">Materia</th>
              <th className="px-3 py-3">Topico</th>
              <th className="px-3 py-3">Tempo</th>
              <th className="px-3 py-3">Questoes</th>
              <th className="px-3 py-3">Acertos</th>
              <th className="px-3 py-3">Erros</th>
              <th className="px-3 py-3">Aprov.</th>
              <th className="px-3 py-3">Observacoes</th>
              <th className="px-3 py-3">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((session) => (
              <tr key={session.id}>
                <td className="px-3 py-3">{formatDate(session.date)}</td>
                <td className="px-3 py-3">{contestById.get(session.contestId)}</td>
                <td className="px-3 py-3">{subjectById.get(session.subjectId)}</td>
                <td className="px-3 py-3">{session.topic || "-"}</td>
                <td className="px-3 py-3">{formatMinutes(session.minutes)}</td>
                <td className="px-3 py-3">{session.questions}</td>
                <td className="px-3 py-3">{session.correct}</td>
                <td className="px-3 py-3">{session.errors}</td>
                <td className="px-3 py-3">{calculateAccuracy(session.correct, session.questions)}%</td>
                <td className="px-3 py-3">{session.notes || "-"}</td>
                <td className="px-3 py-3">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditing(session)} className="rounded border border-slate-300 px-2 py-1 text-xs">Editar</button>
                    <button type="button" onClick={() => handleDelete(session)} className="rounded border border-red-300 px-2 py-1 text-xs text-red-700">Excluir</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 ? <p className="p-4 text-sm text-slate-600">Nenhum registro encontrado.</p> : null}
      </div>
    </div>
  );
}
