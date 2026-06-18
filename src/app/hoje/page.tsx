"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertList } from "@/components/AlertList";
import { useAppData } from "@/context/AppDataContext";
import { generateAlerts } from "@/lib/alerts";
import { chooseDailyPriorities, chooseMainContest } from "@/lib/metrics";
import { DailyPriority } from "@/lib/types";

export default function HojePage() {
  const { data } = useAppData();
  const priorities = useMemo(() => chooseDailyPriorities(data), [data]);
  const alerts = useMemo(() => generateAlerts(data), [data]);
  const mainContest = chooseMainContest(data.concursos);
  const topPriorities = useMemo<DailyPriority[]>(() => {
    const practicalFallbacks: DailyPriority[] = [
      {
        id: "fallback-register",
        label: "Registrar estudo de hoje",
        reason: "Lance pelo menos um bloco de estudo para manter alertas e progresso confiaveis.",
        level: "atencao",
        contestId: mainContest?.id
      },
      {
        id: "fallback-questions",
        label: "Fazer bateria curta de questoes",
        reason: "Use 10 a 20 questoes da materia principal para alimentar aproveitamento real.",
        level: "informativo",
        contestId: mainContest?.id
      },
      {
        id: "fallback-review",
        label: "Revisar erros ou topico recente",
        reason: "Se nao houver revisao vencida, revise o ultimo topico estudado ou cadastre questoes.",
        level: "informativo",
        contestId: mainContest?.id
      }
    ];

    const combined = [...priorities, ...practicalFallbacks];
    const seen = new Set<string>();
    return combined
      .filter((priority) => {
        const key = `${priority.label}-${priority.subjectId ?? ""}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 3);
  }, [mainContest?.id, priorities]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Plano do dia</p>
          <h1 className="text-2xl font-semibold text-slate-950">O que estudar hoje</h1>
          <p className="mt-1 text-sm text-slate-600">
            Prioridade principal: {mainContest ? mainContest.role : "nenhum concurso ativo"}.
          </p>
        </div>
        <Link
          href="/registrar-estudo"
          className="rounded bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
        >
          Registrar estudo de hoje
        </Link>
      </div>

      <section className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {topPriorities.map((priority, index) => (
            <article
              key={priority.id}
              className={`rounded-md border bg-white p-4 ${
                priority.level === "critico"
                  ? "border-red-300"
                  : priority.level === "atencao"
                    ? "border-orange-300"
                    : "border-slate-200"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-slate-900 text-sm font-semibold text-white">
                  {index + 1}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Prioridade {index + 1}
                  </p>
                  <h2 className="mt-1 font-semibold text-slate-950">{priority.label}</h2>
                  <p className="mt-2 text-sm text-slate-700">{priority.reason}</p>
                </div>
              </div>
            </article>
          ))}
          {data.sessoesEstudo.length === 0 ? (
            <div className="rounded-md border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
              Primeiro uso: registre um estudo de Portugues ou Raciocinio, depois faca uma bateria curta de questoes para o sistema calcular materia fraca.
            </div>
          ) : null}
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold text-slate-950">Alertas do dia</h2>
          <AlertList alerts={alerts} />
        </div>
      </section>
    </div>
  );
}
