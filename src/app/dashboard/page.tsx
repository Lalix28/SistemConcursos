"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertList } from "@/components/AlertList";
import { ContestProgressList } from "@/components/ContestProgressList";
import { DaysRemainingCard } from "@/components/DaysRemainingCard";
import { ExamCard } from "@/components/ExamCard";
import { QuickStudyForm } from "@/components/QuickStudyForm";
import { StatCard } from "@/components/StatCard";
import { useAppData } from "@/context/AppDataContext";
import { generateAlerts } from "@/lib/alerts";
import {
  calculateContestProgress,
  calculateStudyTotals,
  chooseMainContest,
  getStrongestSubject,
  getSubjectPerformance,
  getWeakestSubject
} from "@/lib/metrics";

export default function DashboardPage() {
  const { data } = useAppData();

  const alerts = useMemo(() => generateAlerts(data), [data]);
  const totals = useMemo(() => calculateStudyTotals(data.sessoesEstudo), [data.sessoesEstudo]);
  const performances = useMemo(
    () => getSubjectPerformance(data.sessoesEstudo, data.materias),
    [data.sessoesEstudo, data.materias]
  );
  const weakest = getWeakestSubject(performances);
  const strongest = getStrongestSubject(performances);
  const mainContest = chooseMainContest(data.concursos);
  const activeContests = data.concursos.filter((contest) => contest.isActive);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Painel principal
          </p>
          <h1 className="text-2xl font-semibold text-slate-950">Sistema Concursos</h1>
          <p className="mt-1 text-sm text-slate-600">
            Abra aqui, confira prazo e alertas, registre o estudo do dia e siga para a tela Hoje.
          </p>
        </div>
        <Link
          href="/registrar-estudo"
          className="rounded bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
        >
          Registrar estudo de hoje
        </Link>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        {activeContests.map((contest) => (
          <DaysRemainingCard
            key={contest.id}
            contest={contest}
            isPriority={mainContest?.id === contest.id}
          />
        ))}
        {activeContests.length === 0 ? (
          <div className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-600">
            Nenhum concurso ativo. Ative ACQ ou ACI na tela Concursos para voltar a acompanhar os prazos.
          </div>
        ) : null}
      </section>

      <div className="grid gap-4 xl:grid-cols-[1fr_420px]">
        <QuickStudyForm />
        <ContestProgressList contests={activeContests} sessions={data.sessoesEstudo} />
      </div>

      {data.sessoesEstudo.length === 0 ? (
        <section className="rounded-md border border-sky-200 bg-sky-50 p-4">
          <h2 className="font-semibold text-sky-950">Comece por aqui</h2>
          <p className="mt-2 text-sm text-sky-900">
            Registre o primeiro estudo de hoje, mesmo que seja apenas tempo sem questoes.
            Depois cadastre ou resolva questoes para o sistema apontar materia fraca, revisar urgente
            e montar uma ordem diaria mais precisa.
          </p>
        </section>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        {activeContests.map((contest) => {
          const sessions = data.sessoesEstudo.filter((session) => session.contestId === contest.id);
          const contestTotals = calculateStudyTotals(sessions);
          return (
            <ExamCard
              key={contest.id}
              contest={contest}
              progress={calculateContestProgress(contest, data.sessoesEstudo)}
              totalHours={contestTotals.totalHours}
              totalQuestions={contestTotals.totalQuestions}
              isPriority={mainContest?.id === contest.id}
            />
          );
        })}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Horas estudadas" value={`${totals.totalHours}h`} tone="blue" />
        <StatCard label="Questoes feitas" value={totals.totalQuestions} />
        <StatCard label="Acertos" value={totals.totalCorrect} tone="green" />
        <StatCard label="Erros" value={totals.totalErrors} tone={totals.totalErrors > 0 ? "orange" : "neutral"} />
        <StatCard label="Aproveitamento geral" value={`${totals.accuracy}%`} tone={totals.accuracy >= 75 ? "green" : "orange"} />
        <StatCard
          label="Materia mais fraca"
          value={weakest?.subjectName ?? "Sem dados"}
          detail={weakest ? `${weakest.accuracy}% - ${weakest.status}` : "Registre questoes para identificar"}
          tone={weakest?.status === "Revisar urgente" ? "red" : "orange"}
        />
        <StatCard label="Materia mais forte" value={strongest?.subjectName ?? "Sem dados"} detail={strongest ? `${strongest.accuracy}%` : undefined} tone="green" />
        <StatCard label="Alertas ativos" value={alerts.length} tone={alerts.some((alert) => alert.level === "critico") ? "red" : "blue"} />
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-950">Alertas por gravidade</h2>
        </div>
        <AlertList alerts={alerts} />
      </section>
    </div>
  );
}
