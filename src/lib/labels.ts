import {
  AlertLevel,
  ErrorReason,
  ErrorStatus,
  QuestionDifficulty,
  RegistrationStatus,
  ReviewOrigin,
  ReviewStatus,
  SimulationType
} from "@/lib/types";
import { parseLocalDate } from "@/lib/metrics";

export const registrationStatusLabels: Record<RegistrationStatus, string> = {
  nao_feita: "Nao feita",
  feita: "Feita",
  nao_vou_fazer: "Nao vou fazer"
};

export const alertLevelLabels: Record<AlertLevel, string> = {
  critico: "Critico",
  atencao: "Atencao",
  informativo: "Informativo"
};

export const simulationTypeLabels: Record<SimulationType, string> = {
  completo: "Simulado completo",
  por_materia: "Por materia"
};

export const difficultyLabels: Record<QuestionDifficulty, string> = {
  facil: "Facil",
  media: "Media",
  dificil: "Dificil"
};

export const errorReasonLabels: Record<ErrorReason, string> = {
  falta_de_atencao: "Falta de atencao",
  nao_sabia: "Nao sabia o conteudo",
  confundi_conceito: "Confundi conceito",
  chute: "Chute",
  erro_interpretacao: "Erro de interpretacao"
};

export const errorStatusLabels: Record<ErrorStatus, string> = {
  pendente: "Pendente",
  revisado: "Revisado",
  dominado: "Dominado"
};

export const reviewOriginLabels: Record<ReviewOrigin, string> = {
  estudo: "Estudo",
  erro: "Erro",
  simulado: "Simulado",
  manual: "Manual"
};

export const reviewStatusLabels: Record<ReviewStatus, string> = {
  pendente: "Pendente",
  feita: "Feita",
  ignorada: "Ignorada"
};

export function formatDate(dateIso: string): string {
  return parseLocalDate(dateIso).toLocaleDateString("pt-BR", { timeZone: "America/Cuiaba" });
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}min` : `${hours}h`;
}
