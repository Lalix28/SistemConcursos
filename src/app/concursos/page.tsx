"use client";

import { FormEvent, useEffect, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { registrationStatusLabels } from "@/lib/labels";
import { Contest, RegistrationStatus, Subject } from "@/lib/types";

function cloneContest(contest: Contest): Contest {
  return JSON.parse(JSON.stringify(contest)) as Contest;
}

export default function ConcursosPage() {
  const { data, updateContest, updateSubject, addSubject } = useAppData();
  const [drafts, setDrafts] = useState<Record<string, Contest>>({});
  const [newSubjectName, setNewSubjectName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setDrafts(Object.fromEntries(data.concursos.map((contest) => [contest.id, cloneContest(contest)])));
  }, [data.concursos]);

  function updateDraft(id: string, updater: (contest: Contest) => Contest) {
    setDrafts((current) => {
      const draft = current[id];
      if (!draft) return current;
      return { ...current, [id]: updater(cloneContest(draft)) };
    });
  }

  function handleSave(event: FormEvent<HTMLFormElement>, contestId: string) {
    event.preventDefault();
    const draft = drafts[contestId];
    if (!draft) return;
    updateContest(draft);
    setMessage("Concurso salvo.");
  }

  function toggleSubject(contestId: string, subjectId: string, checked: boolean) {
    updateDraft(contestId, (contest) => {
      contest.subjectIds = checked
        ? [...new Set([...contest.subjectIds, subjectId])]
        : contest.subjectIds.filter((id) => id !== subjectId);
      if (!checked) {
        delete contest.examConfig.subjectQuestionCounts[subjectId];
        delete contest.examConfig.minPointsBySubject?.[subjectId];
      } else {
        contest.examConfig.subjectQuestionCounts[subjectId] =
          contest.examConfig.subjectQuestionCounts[subjectId] ?? 0;
      }
      return contest;
    });
  }

  function handleAddSubject() {
    if (!newSubjectName.trim()) return;
    const id = addSubject(newSubjectName.trim());
    setNewSubjectName("");
    setMessage(`Materia criada: ${id}. Marque-a nos concursos desejados.`);
  }

  function updateSubjectTopics(subject: Subject, value: string) {
    updateSubject({
      ...subject,
      topics: value
        .split("\n")
        .map((topic) => topic.trim())
        .filter(Boolean)
    });
    setMessage("Topicos da materia salvos.");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Editais</p>
        <h1 className="text-2xl font-semibold text-slate-950">Concursos</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ajuste datas, inscricao, materias, pesos e criterios minimos quando confirmar no edital.
        </p>
      </div>

      {message ? <div className="rounded-md border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">{message}</div> : null}

      <section className="grid gap-4 xl:grid-cols-2">
        {data.concursos.map((contest) => {
          const draft = drafts[contest.id] ?? contest;
          return (
            <form key={contest.id} onSubmit={(event) => handleSave(event, contest.id)} className="rounded-md border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{draft.name}</p>
                  <h2 className="text-lg font-semibold text-slate-950">{draft.role}</h2>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(event) => updateDraft(draft.id, (item) => ({ ...item, isActive: event.target.checked }))}
                  />
                  Ativo
                </label>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Data da prova</span>
                  <input
                    type="date"
                    value={draft.examDate}
                    onChange={(event) => updateDraft(draft.id, (item) => ({ ...item, examDate: event.target.value }))}
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Status da inscricao</span>
                  <select
                    value={draft.registrationStatus}
                    onChange={(event) =>
                      updateDraft(draft.id, (item) => ({
                        ...item,
                        registrationStatus: event.target.value as RegistrationStatus
                      }))
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  >
                    {Object.entries(registrationStatusLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Inicio inscricao</span>
                  <input
                    type="date"
                    value={draft.registrationStart}
                    onChange={(event) => updateDraft(draft.id, (item) => ({ ...item, registrationStart: event.target.value }))}
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Fim inscricao</span>
                  <input
                    type="date"
                    value={draft.registrationEnd}
                    onChange={(event) => updateDraft(draft.id, (item) => ({ ...item, registrationEnd: event.target.value }))}
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </label>
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-800">Materias e questoes</h3>
                <div className="mt-2 space-y-2">
                  {data.materias.map((subject) => (
                    <div key={subject.id} className="grid gap-2 rounded border border-slate-200 p-3 md:grid-cols-[1fr_120px_120px]">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={draft.subjectIds.includes(subject.id)}
                          onChange={(event) => toggleSubject(draft.id, subject.id, event.target.checked)}
                        />
                        <span>{subject.name}</span>
                        {subject.sharedByContestIds.length > 1 ? (
                          <span className="rounded bg-sky-100 px-2 py-1 text-xs text-sky-800">Compartilhada</span>
                        ) : null}
                      </label>
                      <label className="text-xs text-slate-600">
                        Questoes
                        <input
                          type="number"
                          min={0}
                          value={draft.examConfig.subjectQuestionCounts[subject.id] ?? 0}
                          onChange={(event) =>
                            updateDraft(draft.id, (item) => ({
                              ...item,
                              examConfig: {
                                ...item.examConfig,
                                subjectQuestionCounts: {
                                  ...item.examConfig.subjectQuestionCounts,
                                  [subject.id]: Number(event.target.value)
                                }
                              }
                            }))
                          }
                          className="mt-1 w-full rounded border border-slate-300 px-2 py-1"
                        />
                      </label>
                      <label className="text-xs text-slate-600">
                        Minimo
                        <input
                          type="number"
                          min={0}
                          value={draft.examConfig.minPointsBySubject?.[subject.id] ?? 0}
                          onChange={(event) =>
                            updateDraft(draft.id, (item) => ({
                              ...item,
                              examConfig: {
                                ...item.examConfig,
                                minPointsBySubject: {
                                  ...(item.examConfig.minPointsBySubject ?? {}),
                                  [subject.id]: Number(event.target.value)
                                }
                              }
                            }))
                          }
                          className="mt-1 w-full rounded border border-slate-300 px-2 py-1"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Minimo total de pontos</span>
                  <input
                    type="number"
                    min={0}
                    value={draft.examConfig.minimumTotalPoints ?? 0}
                    onChange={(event) =>
                      updateDraft(draft.id, (item) => ({
                        ...item,
                        examConfig: { ...item.examConfig, minimumTotalPoints: Number(event.target.value) || undefined }
                      }))
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Percentual generico minimo</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.examConfig.genericPassPercent ?? 0}
                    onChange={(event) =>
                      updateDraft(draft.id, (item) => ({
                        ...item,
                        examConfig: { ...item.examConfig, genericPassPercent: Number(event.target.value) || undefined }
                      }))
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </label>
              </div>

              <label className="mt-4 block space-y-1 text-sm">
                <span className="font-medium text-slate-700">Criterios e observacoes</span>
                <textarea
                  value={draft.examConfig.criteriaNotes ?? ""}
                  onChange={(event) =>
                    updateDraft(draft.id, (item) => ({
                      ...item,
                      examConfig: { ...item.examConfig, criteriaNotes: event.target.value }
                    }))
                  }
                  className="min-h-20 w-full rounded border border-slate-300 px-3 py-2"
                />
              </label>

              <button type="submit" className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
                Salvar concurso
              </button>
            </form>
          );
        })}
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-slate-950">Materias e topicos</h2>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={newSubjectName}
            onChange={(event) => setNewSubjectName(event.target.value)}
            placeholder="Nova materia"
            className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2"
          />
          <button type="button" onClick={handleAddSubject} className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Criar materia
          </button>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {data.materias.map((subject) => (
            <label key={subject.id} className="space-y-1 text-sm">
              <span className="font-medium text-slate-700">{subject.name}</span>
              <textarea
                defaultValue={subject.topics.join("\n")}
                onBlur={(event) => updateSubjectTopics(subject, event.target.value)}
                className="min-h-32 w-full rounded border border-slate-300 px-3 py-2"
              />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
