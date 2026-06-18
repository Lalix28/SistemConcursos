"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { alternatives, Alternative, Question } from "@/lib/types";
import { calculateAccuracy, todayIso } from "@/lib/metrics";

export default function QuizPage() {
  const { data, addStudySession, addErrorEntry } = useAppData();
  const firstContest = data.concursos.find((contest) => contest.isActive) ?? data.concursos[0];
  const [contestId, setContestId] = useState(firstContest?.id ?? "");
  const [subjectId, setSubjectId] = useState(firstContest?.subjectIds[0] ?? "");
  const [quantity, setQuantity] = useState(10);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Alternative>>({});
  const [finished, setFinished] = useState(false);
  const [message, setMessage] = useState("");

  const contest = data.concursos.find((item) => item.id === contestId);
  const subjectOptions = data.materias.filter((subject) => (contest?.subjectIds ?? []).includes(subject.id));
  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject.name]));
  const available = useMemo(
    () => data.questoes.filter((question) => question.contestId === contestId && question.subjectId === subjectId),
    [contestId, data.questoes, subjectId]
  );

  const correctCount = quizQuestions.filter((question) => answers[question.id] === question.correctAlternative).length;
  const wrongQuestions = quizQuestions.filter((question) => answers[question.id] && answers[question.id] !== question.correctAlternative);

  function startQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (available.length < quantity) {
      setMessage("Nao ha questoes suficientes cadastradas para esse filtro.");
      setQuizQuestions([]);
      return;
    }
    const selected = [...available].sort(() => Math.random() - 0.5).slice(0, quantity);
    setQuizQuestions(selected);
    setCurrentIndex(0);
    setAnswers({});
    setFinished(false);
    setMessage("");
  }

  function finishQuiz() {
    setFinished(true);
    addStudySession({
      date: todayIso(),
      contestId,
      subjectId,
      topic: "Quiz",
      minutes: 0,
      questions: quizQuestions.length,
      correct: correctCount,
      errors: quizQuestions.length - correctCount,
      source: "Banco de Questoes",
      perceivedDifficulty: 3,
      notes: `Quiz com ${quizQuestions.length} questoes.`
    });
    wrongQuestions.forEach((question) => {
      addErrorEntry({
        date: todayIso(),
        contestId: question.contestId,
        subjectId: question.subjectId,
        topic: question.topic,
        statement: question.statement,
        selectedAnswer: answers[question.id],
        correctAnswer: question.correctAlternative,
        explanation: question.explanation,
        reason: "nao_sabia"
      });
    });
  }

  const currentQuestion = quizQuestions[currentIndex];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Treino rapido</p>
        <h1 className="text-2xl font-semibold text-slate-950">Quiz</h1>
      </div>

      <form onSubmit={startQuiz} className="rounded-md border border-slate-200 bg-white p-4">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Concurso</span>
            <select
              value={contestId}
              onChange={(event) => {
                const nextContest = data.concursos.find((item) => item.id === event.target.value);
                setContestId(event.target.value);
                setSubjectId(nextContest?.subjectIds[0] ?? "");
              }}
              className="w-full rounded border border-slate-300 px-3 py-2"
            >
              {data.concursos.map((item) => <option key={item.id} value={item.id}>{item.role}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Materia</span>
            <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)} className="w-full rounded border border-slate-300 px-3 py-2">
              {subjectOptions.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Quantidade</span>
            <input type="number" min={1} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="w-full rounded border border-slate-300 px-3 py-2" />
          </label>
        </div>
        <p className="mt-3 text-sm text-slate-600">Disponiveis para este filtro: {available.length}</p>
        {message ? <p className="mt-2 text-sm text-orange-700">{message}</p> : null}
        <button type="submit" className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          Iniciar quiz
        </button>
      </form>

      {currentQuestion && !finished ? (
        <section className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Questao {currentIndex + 1} de {quizQuestions.length}</p>
          <h2 className="mt-2 whitespace-pre-wrap font-semibold text-slate-950">{currentQuestion.statement}</h2>
          <div className="mt-4 space-y-2">
            {alternatives.map((key) => (
              <label key={key} className="flex gap-3 rounded border border-slate-200 p-3 text-sm">
                <input
                  type="radio"
                  name={currentQuestion.id}
                  checked={answers[currentQuestion.id] === key}
                  onChange={() => setAnswers({ ...answers, [currentQuestion.id]: key })}
                />
                <span><strong>{key})</strong> {currentQuestion.alternatives[key]}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}
              className="rounded border border-slate-300 px-4 py-2 text-sm font-medium"
            >
              Anterior
            </button>
            {currentIndex < quizQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((index) => index + 1)}
                className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Proxima
              </button>
            ) : (
              <button
                type="button"
                disabled={quizQuestions.some((question) => !answers[question.id])}
                onClick={finishQuiz}
                className="rounded bg-emerald-700 px-4 py-2 text-sm font-medium text-white"
              >
                Finalizar
              </button>
            )}
          </div>
        </section>
      ) : null}

      {finished ? (
        <section className="rounded-md border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-semibold text-slate-950">Resultado</h2>
          <p className="mt-2 text-sm text-slate-700">
            {correctCount}/{quizQuestions.length} acertos - {calculateAccuracy(correctCount, quizQuestions.length)}%.
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Materia: {subjectById.get(subjectId)}. Erros foram enviados ao caderno de erros.
          </p>
          <div className="mt-4 space-y-3">
            {quizQuestions.map((question) => (
              <div key={question.id} className="rounded border border-slate-200 p-3 text-sm">
                <p className="font-medium">{question.topic || "Sem topico"}</p>
                <p className={answers[question.id] === question.correctAlternative ? "text-emerald-700" : "text-red-700"}>
                  Marcada: {answers[question.id]} | Correta: {question.correctAlternative}
                </p>
                {question.explanation ? <p className="mt-1 text-slate-600">{question.explanation}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
