"use client";

import { FormEvent, useEffect, useState } from "react";
import { BackupPanel } from "@/components/BackupPanel";
import { useAppData } from "@/context/AppDataContext";
import { Settings } from "@/lib/types";

export default function ConfiguracoesPage() {
  const { data, updateSettings } = useAppData();
  const [settings, setSettings] = useState<Settings>(data.configuracoes);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setSettings(data.configuracoes);
  }, [data.configuracoes]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateSettings({
      ...settings,
      dailyMinuteGoal: Math.max(0, settings.dailyMinuteGoal),
      weeklyQuestionGoal: Math.max(0, settings.weeklyQuestionGoal),
      weeklySimulationGoal: Math.max(0, settings.weeklySimulationGoal)
    });
    setMessage("Configuracoes salvas.");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Preferencias</p>
        <h1 className="text-2xl font-semibold text-slate-950">Configuracoes</h1>
      </div>

      <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Meta diaria de minutos</span>
            <input
              type="number"
              min={0}
              value={settings.dailyMinuteGoal}
              onChange={(event) => setSettings({ ...settings, dailyMinuteGoal: Number(event.target.value) })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Meta semanal de questoes</span>
            <input
              type="number"
              min={0}
              value={settings.weeklyQuestionGoal}
              onChange={(event) => setSettings({ ...settings, weeklyQuestionGoal: Number(event.target.value) })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Meta semanal de simulados</span>
            <input
              type="number"
              min={0}
              value={settings.weeklySimulationGoal}
              onChange={(event) => setSettings({ ...settings, weeklySimulationGoal: Number(event.target.value) })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium text-slate-700">Horario preferido</span>
            <input
              type="time"
              value={settings.preferredStudyTime}
              onChange={(event) => setSettings({ ...settings, preferredStudyTime: event.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.alertsEnabled}
            onChange={(event) => setSettings({ ...settings, alertsEnabled: event.target.checked })}
          />
          Alertas ativos
        </label>
        {message ? <p className="mt-3 text-sm text-emerald-700">{message}</p> : null}
        <button type="submit" className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
          Salvar configuracoes
        </button>
      </form>

      <BackupPanel />
    </div>
  );
}
