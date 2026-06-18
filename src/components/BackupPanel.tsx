"use client";

import { ChangeEvent, useRef, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { formatDate } from "@/lib/labels";

export function BackupPanel() {
  const { data, exportBackup, importBackup, resetAll } = useAppData();
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleExport() {
    const json = exportBackup();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sistema-concursos-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Backup exportado.");
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackup(text);
      setMessage("Backup importado com sucesso.");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Falha ao importar backup.");
    }
  }

  function handleReset() {
    const confirmation = window.prompt(
      "Digite LIMPAR para apagar todos os dados locais e restaurar os dados iniciais."
    );
    if (confirmation === "LIMPAR") {
      resetAll();
      setMessage("Dados locais apagados e restaurados.");
    } else {
      setMessage("Limpeza cancelada.");
    }
  }

  return (
    <section className="rounded-md border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-slate-950">Backup e dados locais</h2>
      <p className="mt-1 text-sm text-slate-600">
        Ultimo backup: {data.ultimoBackup ? formatDate(data.ultimoBackup) : "nunca"}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Exportar JSON
        </button>
        <label className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          Importar JSON
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="sr-only"
          />
        </label>
        <button
          type="button"
          onClick={handleReset}
          className="rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700"
        >
          Limpar todos os dados
        </button>
      </div>
      {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
      <p className="mt-3 text-xs text-slate-500">
        Os dados ficam no localStorage do navegador, na chave sistemaConcursos:v1.
      </p>
    </section>
  );
}
