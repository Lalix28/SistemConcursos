"use client";

import { FormEvent, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { formatDate, reviewOriginLabels, reviewStatusLabels } from "@/lib/labels";
import { todayIso } from "@/lib/metrics";
import { ReviewStatus } from "@/lib/types";

export default function RevisoesPage() {
  const { data, addReview, updateReviewStatus, deleteReview } = useAppData();
  const firstContest = data.concursos.find((contest) => contest.isActive) ?? data.concursos[0];
  const [contestId, setContestId] = useState(firstContest?.id ?? "");
  const [subjectId, setSubjectId] = useState(firstContest?.subjectIds[0] ?? "");
  const [dueDate, setDueDate] = useState(todayIso());
  const [topic, setTopic] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [message, setMessage] = useState("");

  const contest = data.concursos.find((item) => item.id === contestId);
  const subjectOptions = data.materias.filter((subject) => (contest?.subjectIds ?? []).includes(subject.id));
  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));
  const contestById = new Map(data.concursos.map((item) => [item.id, item.role]));
  const filtered = data.revisoes.filter((review) => !statusFilter || review.status === statusFilter);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contestId || !subjectId || !topic.trim()) {
      setMessage("Informe concurso, materia e topico.");
      return;
    }
    addReview({
      createdAt: todayIso(),
      dueDate,
      contestId,
      subjectId,
      topic,
      origin: "manual",
      status: "pendente"
    });
    setTopic("");
    setMessage("Revisao criada.");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Espacamento</p>
        <h1 className="text-2xl font-semibold text-slate-950">Revisoes</h1>
      </div>

      <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">Criar revisao manual</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-4">
          <select
            value={contestId}
            onChange={(event) => {
              const nextContest = data.concursos.find((item) => item.id === event.target.value);
              setContestId(event.target.value);
              setSubjectId(nextContest?.subjectIds[0] ?? "");
            }}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          >
            {data.concursos.map((item) => <option key={item.id} value={item.id}>{item.role}</option>)}
          </select>
          <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            {subjectOptions.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
          </select>
          <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Topico" className="rounded border border-slate-300 px-3 py-2 text-sm" />
          <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm" />
        </div>
        {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
        <button type="submit" className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          Criar revisao
        </button>
      </form>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-950">Lista</h2>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todos status</option>
            {Object.entries(reviewStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3">Prevista</th>
                <th className="px-3 py-3">Concurso</th>
                <th className="px-3 py-3">Materia</th>
                <th className="px-3 py-3">Topico</th>
                <th className="px-3 py-3">Origem</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((review) => (
                <tr key={review.id}>
                  <td className="px-3 py-3">{formatDate(review.dueDate)}</td>
                  <td className="px-3 py-3">{contestById.get(review.contestId)}</td>
                  <td className="px-3 py-3">{subjectById.get(review.subjectId)}</td>
                  <td className="px-3 py-3">{review.topic}</td>
                  <td className="px-3 py-3">{reviewOriginLabels[review.origin]}</td>
                  <td className="px-3 py-3">{reviewStatusLabels[review.status]}</td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-2">
                      {(["feita", "ignorada", "pendente"] as ReviewStatus[]).map((status) => (
                        <button key={status} type="button" onClick={() => updateReviewStatus(review.id, status)} className="rounded border border-slate-300 px-2 py-1 text-xs">
                          {reviewStatusLabels[status]}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm("Excluir revisao?")) deleteReview(review.id);
                        }}
                        className="rounded border border-red-300 px-2 py-1 text-xs text-red-700"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 ? <p className="p-4 text-sm text-slate-600">Nenhuma revisao encontrada.</p> : null}
        </div>
      </section>
    </div>
  );
}
