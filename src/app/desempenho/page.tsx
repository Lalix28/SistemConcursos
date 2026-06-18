"use client";

import { useMemo } from "react";
import { SubjectPerformanceTable } from "@/components/SubjectPerformanceTable";
import { useAppData } from "@/context/AppDataContext";
import { getSubjectPerformance } from "@/lib/metrics";

export default function DesempenhoPage() {
  const { data } = useAppData();
  const performances = useMemo(
    () => getSubjectPerformance(data.sessoesEstudo, data.materias),
    [data.sessoesEstudo, data.materias]
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Materias</p>
        <h1 className="text-2xl font-semibold text-slate-950">Desempenho por Materia</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ordenado da materia mais fraca para a mais forte, considerando aproveitamento em questoes.
        </p>
      </div>
      <SubjectPerformanceTable performances={performances} />
    </div>
  );
}
