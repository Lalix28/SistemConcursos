"use client";

import { useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { errorReasonLabels, errorStatusLabels, formatDate } from "@/lib/labels";
import { ErrorReason, ErrorStatus } from "@/lib/types";

export default function ErrosPage() {
  const { data, updateErrorEntry, markErrorStatus, generateReviewsFromPendingErrors } = useAppData();
  const [message, setMessage] = useState("");
  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));
  const contestById = new Map(data.concursos.map((contest) => [contest.id, contest.role]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Reforco</p>
          <h1 className="text-2xl font-semibold text-slate-950">Caderno de Erros</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            const count = generateReviewsFromPendingErrors();
            setMessage(`${count} revisao(oes) criada(s).`);
          }}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Gerar revisoes pendentes
        </button>
      </div>
      {message ? <p className="rounded-md border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">{message}</p> : null}

      {data.erros.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Nenhum erro registrado. O quiz salva erros automaticamente ao finalizar.
        </div>
      ) : (
        <section className="space-y-3">
          {data.erros.map((entry) => (
            <article key={entry.id} className="rounded-md border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    {formatDate(entry.date)} - {contestById.get(entry.contestId)} - {subjectById.get(entry.subjectId)}
                  </p>
                  <h2 className="mt-1 font-semibold text-slate-950">{entry.topic || "Sem topico"}</h2>
                </div>
                <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                  {errorStatusLabels[entry.status]}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-slate-800">{entry.statement}</p>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-slate-500">Resposta marcada</dt><dd>{entry.selectedAnswer}</dd></div>
                <div><dt className="text-slate-500">Resposta correta</dt><dd>{entry.correctAnswer}</dd></div>
              </dl>
              {entry.explanation ? <p className="mt-3 text-sm text-slate-700">{entry.explanation}</p> : null}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <select
                  value={entry.reason}
                  onChange={(event) =>
                    updateErrorEntry({ ...entry, reason: event.target.value as ErrorReason })
                  }
                  className="rounded border border-slate-300 px-3 py-2 text-sm"
                >
                  {Object.entries(errorReasonLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                {(["pendente", "revisado", "dominado"] as ErrorStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => markErrorStatus(entry.id, status)}
                    className="rounded border border-slate-300 px-3 py-2 text-sm"
                  >
                    Marcar {errorStatusLabels[status]}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
