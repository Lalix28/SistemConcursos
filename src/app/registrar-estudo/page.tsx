"use client";

import { StudyForm } from "@/components/StudyForm";
import { useAppData } from "@/context/AppDataContext";

export default function RegistrarEstudoPage() {
  const { addStudySession } = useAppData();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Estudo diario</p>
        <h1 className="text-2xl font-semibold text-slate-950">Registrar Estudo</h1>
        <p className="mt-1 text-sm text-slate-600">
          Registre tempo, questoes ou ambos. Revisoes futuras sao criadas automaticamente para topicos informados.
        </p>
      </div>
      <StudyForm onSubmit={addStudySession} />
    </div>
  );
}
