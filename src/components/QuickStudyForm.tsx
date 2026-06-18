"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { calculateErrors, todayIso, validateQuestionResult } from "@/lib/metrics";

export function QuickStudyForm() {
  const { data, addStudySession } = useAppData();
  const activeContests = data.concursos.filter((contest) => contest.isActive);
  const firstContest = activeContests[0] ?? data.concursos[0];
  const [contestId, setContestId] = useState(firstContest?.id ?? "");
  const [subjectId, setSubjectId] = useState(firstContest?.subjectIds[0] ?? "");
  const [topic, setTopic] = useState("");
  const [minutes, setMinutes] = useState(30);
  const [questions, setQuestions] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [message, setMessage] = useState("");

  const selectedContest = data.concursos.find((contest) => contest.id === contestId);
  const subjectOptions = useMemo(
    () => data.materias.filter((subject) => (selectedContest?.subjectIds ?? []).includes(subject.id)),
    [data.materias, selectedContest?.subjectIds]
  );
  const selectedSubject = data.materias.find((subject) => subject.id === subjectId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateQuestionResult(questions, correct);
    if (minutes < 0) validation.push("Minutos nao podem ser negativos.");
    if (!contestId || !subjectId) validation.push("Selecione concurso e materia.");
    if (validation.length > 0) {
      setMessage(validation.join(" "));
      return;
    }

    addStudySession({
      date: todayIso(),
      contestId,
      subjectId,
      topic: topic.trim(),
      minutes,
      questions,
      correct,
      errors: calculateErrors(questions, correct),
      source: "Registro rapido",
      perceivedDifficulty: 3,
      notes: ""
    });
    setMessage("Estudo de hoje registrado.");
    setTopic("");
    setMinutes(30);
    setQuestions(0);
    setCorrect(0);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Registro rapido</h2>
          <p className="mt-1 text-sm text-slate-600">
            Use para lancar o estudo de hoje sem preencher o formulario completo.
          </p>
        </div>
        <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
          {todayIso()}
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Concurso</span>
          <select
            value={contestId}
            onChange={(event) => {
              const contest = data.concursos.find((item) => item.id === event.target.value);
              setContestId(event.target.value);
              setSubjectId(contest?.subjectIds[0] ?? "");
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
            value={subjectId}
            onChange={(event) => setSubjectId(event.target.value)}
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
          <span className="font-medium text-slate-700">Topico</span>
          <input
            list="quick-topic-options"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2"
            placeholder="Ex.: Pontuacao"
          />
          <datalist id="quick-topic-options">
            {selectedSubject?.topics.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Minutos</span>
          <input
            type="number"
            min={0}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Questoes</span>
          <input
            type="number"
            min={0}
            value={questions}
            onChange={(event) => setQuestions(Number(event.target.value))}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Acertos</span>
          <input
            type="number"
            min={0}
            value={correct}
            onChange={(event) => setCorrect(Number(event.target.value))}
            className="w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>
      </div>

      {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
      <button type="submit" className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
        Salvar registro rapido
      </button>
    </form>
  );
}
