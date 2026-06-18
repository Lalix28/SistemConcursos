import { createDefaultData } from "@/lib/defaultData";
import { AppData, schemaVersion } from "@/lib/types";

export const storageKey = "sistemaConcursos:v1";

function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppData>;
  return (
    candidate.schemaVersion === schemaVersion &&
    Array.isArray(candidate.concursos) &&
    Array.isArray(candidate.materias) &&
    Array.isArray(candidate.sessoesEstudo) &&
    Array.isArray(candidate.simulados) &&
    Array.isArray(candidate.questoes) &&
    Array.isArray(candidate.erros) &&
    Array.isArray(candidate.revisoes) &&
    typeof candidate.configuracoes === "object"
  );
}

export function loadData(): AppData {
  if (typeof window === "undefined") {
    return createDefaultData();
  }

  const raw = window.localStorage.getItem(storageKey);
  if (!raw) {
    return createDefaultData();
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    return isAppData(parsed) ? parsed : createDefaultData();
  } catch {
    return createDefaultData();
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(storageKey, JSON.stringify(data));
}

export function exportData(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function importData(json: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json) as unknown;
  } catch {
    throw new Error("JSON invalido. Verifique o arquivo de backup.");
  }

  if (!isAppData(parsed)) {
    throw new Error("Backup invalido ou de versao incompativel.");
  }

  return parsed;
}

export function resetData(): AppData {
  const data = createDefaultData();
  saveData(data);
  return data;
}
