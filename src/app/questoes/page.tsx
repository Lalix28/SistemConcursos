"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { alternatives, Alternative, Question, QuestionDifficulty } from "@/lib/types";
import { difficultyLabels } from "@/lib/labels";

type QuestionPayload = Omit<Question, "id">;

function emptyQuestion(contestId: string, subjectId: string): QuestionPayload {
  return {
    contestId,
    subjectId,
    topic: "",
    statement: "",
    alternatives: { A: "", B: "", C: "", D: "", E: "" },
    correctAlternative: "A",
    explanation: "",
    source: "",
    difficulty: "media"
  };
}

export default function QuestoesPage() {
  const { data, addQuestion, updateQuestion, deleteQuestion } = useAppData();
  const firstContest = data.concursos.find((contest) => contest.isActive) ?? data.concursos[0];
  const [form, setForm] = useState<QuestionPayload>(() =>
    emptyQuestion(firstContest?.id ?? "", firstContest?.subjectIds[0] ?? "")
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contestFilter, setContestFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [message, setMessage] = useState("");

  const selectedContest = data.concursos.find((contest) => contest.id === form.contestId);
  const subjectOptions = data.materias.filter((subject) =>
    (selectedContest?.subjectIds ?? []).includes(subject.id)
  );
  const selectedSubject = data.materias.find((subject) => subject.id === form.subjectId);
  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));
  const contestById = new Map(data.concursos.map((contest) => [contest.id, contest.role]));

  const filteredQuestions = useMemo(
    () =>
      data.questoes.filter((question) => {
        if (contestFilter && question.contestId !== contestFilter) return false;
        if (subjectFilter && question.subjectId !== subjectFilter) return false;
        if (topicFilter && !question.topic.toLowerCase().includes(topicFilter.toLowerCase())) return false;
        if (difficultyFilter && question.difficulty !== difficultyFilter) return false;
        return true;
      }),
    [contestFilter, data.questoes, difficultyFilter, subjectFilter, topicFilter]
  );

  function updateAlternative(key: Alternative, value: string) {
    setForm((current) => ({
      ...current,
      alternatives: { ...current.alternatives, [key]: value }
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.statement.trim()) {
      setMessage("Informe o enunciado.");
      return;
    }
    if (alternatives.some((key) => !form.alternatives[key].trim())) {
      setMessage("Preencha as alternativas A a E.");
      return;
    }
    if (editingId) {
      updateQuestion(editingId, form);
      setEditingId(null);
      setMessage("Questao atualizada.");
    } else {
      addQuestion(form);
      setMessage("Questao cadastrada.");
    }
    setForm(emptyQuestion(form.contestId, form.subjectId));
  }

  function startEdit(question: Question) {
    setEditingId(question.id);
    setForm({
      contestId: question.contestId,
      subjectId: question.subjectId,
      topic: question.topic,
      statement: question.statement,
      alternatives: question.alternatives,
      correctAlternative: question.correctAlternative,
      explanation: question.explanation,
      source: question.source,
      difficulty: question.difficulty
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Questoes manuais</p>
        <h1 className="text-2xl font-semibold text-slate-950">Banco de Questoes</h1>
      </div>

      <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Concurso</span>
            <select
              value={form.contestId}
              onChange={(event) => {
                const contest = data.concursos.find((item) => item.id === event.target.value);
                setForm({ ...form, contestId: event.target.value, subjectId: contest?.subjectIds[0] ?? "" });
              }}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {data.concursos.map((contest) => (
                <option key={contest.id} value={contest.id}>{contest.role}</option>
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
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Topico</span>
            <input
              list="question-topic-options"
              value={form.topic}
              onChange={(event) => setForm({ ...form, topic: event.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
            <datalist id="question-topic-options">
              {selectedSubject?.topics.map((topic) => <option key={topic} value={topic} />)}
            </datalist>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Dificuldade</span>
            <select
              value={form.difficulty}
              onChange={(event) => setForm({ ...form, difficulty: event.target.value as QuestionDifficulty })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {Object.entries(difficultyLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="mt-4 block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Enunciado</span>
          <textarea
            value={form.statement}
            onChange={(event) => setForm({ ...form, statement: event.target.value })}
            className="min-h-24 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {alternatives.map((key) => (
            <label key={key} className="space-y-1 text-sm">
              <span className="font-medium text-slate-700">Alternativa {key}</span>
              <input
                value={form.alternatives[key]}
                onChange={(event) => updateAlternative(key, event.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Correta</span>
            <select
              value={form.correctAlternative}
              onChange={(event) => setForm({ ...form, correctAlternative: event.target.value as Alternative })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {alternatives.map((key) => <option key={key} value={key}>{key}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm md:col-span-2">
            <span className="font-medium text-slate-700">Fonte</span>
            <input
              value={form.source}
              onChange={(event) => setForm({ ...form, source: event.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
        </div>

        <label className="mt-4 block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Explicacao</span>
          <textarea
            value={form.explanation}
            onChange={(event) => setForm({ ...form, explanation: event.target.value })}
            className="min-h-20 w-full rounded border border-slate-300 px-3 py-2"
          />
        </label>

        {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            {editingId ? "Salvar alteracoes" : "Cadastrar questao"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyQuestion(form.contestId, form.subjectId));
              }}
              className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancelar edicao
            </button>
          ) : null}
        </div>
      </form>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">Filtros</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-4">
          <select value={contestFilter} onChange={(event) => setContestFilter(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todos os concursos</option>
            {data.concursos.map((contest) => <option key={contest.id} value={contest.id}>{contest.role}</option>)}
          </select>
          <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todas as materias</option>
            {data.materias.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
          </select>
          <input value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} placeholder="Topico" className="rounded border border-slate-300 px-3 py-2 text-sm" />
          <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)} className="rounded border border-slate-300 px-3 py-2 text-sm">
            <option value="">Todas dificuldades</option>
            {Object.entries(difficultyLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </section>

      <section className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600">
            Nenhuma questao cadastrada para os filtros atuais.
          </div>
        ) : (
          filteredQuestions.map((question) => (
            <article key={question.id} className="rounded-md border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    {contestById.get(question.contestId)} - {subjectById.get(question.subjectId)} - {difficultyLabels[question.difficulty]}
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-950">{question.topic || "Sem topico"}</h3>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => startEdit(question)} className="rounded border border-slate-300 px-3 py-2 text-sm">Editar</button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Excluir esta questao?")) deleteQuestion(question.id);
                    }}
                    className="rounded border border-red-300 px-3 py-2 text-sm text-red-700"
                  >
                    Excluir
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-slate-800">{question.statement}</p>
              <p className="mt-3 text-sm text-slate-600">Correta: {question.correctAlternative}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
