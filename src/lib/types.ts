export const schemaVersion = 1;

export const alternatives = ["A", "B", "C", "D", "E"] as const;

export type Alternative = (typeof alternatives)[number];
export type RegistrationStatus = "nao_feita" | "feita" | "nao_vou_fazer";
export type AlertLevel = "critico" | "atencao" | "informativo";
export type SimulationType = "completo" | "por_materia";
export type QuestionDifficulty = "facil" | "media" | "dificil";
export type ErrorReason =
  | "falta_de_atencao"
  | "nao_sabia"
  | "confundi_conceito"
  | "chute"
  | "erro_interpretacao";
export type ErrorStatus = "pendente" | "revisado" | "dominado";
export type ReviewOrigin = "estudo" | "erro" | "simulado" | "manual";
export type ReviewStatus = "pendente" | "feita" | "ignorada";
export type SubjectStatus =
  | "Sem dados"
  | "Revisar urgente"
  | "Atencao"
  | "Bom"
  | "Forte";

export interface Subject {
  id: string;
  name: string;
  topics: string[];
  sharedByContestIds: string[];
}

export interface ContestExamConfig {
  totalQuestions?: number;
  subjectQuestionCounts: Record<string, number>;
  minimumTotalPoints?: number;
  minPointsBySubject?: Record<string, number>;
  genericPassPercent?: number;
  criteriaNotes?: string;
}

export interface Contest {
  id: string;
  name: string;
  role: string;
  location: string;
  examDate: string;
  registrationStart: string;
  registrationEnd: string;
  registrationStatus: RegistrationStatus;
  seats?: number;
  fee?: string;
  remuneration?: string;
  notes?: string;
  isActive: boolean;
  subjectIds: string[];
  examConfig: ContestExamConfig;
}

export interface StudySession {
  id: string;
  date: string;
  contestId: string;
  subjectId: string;
  topic: string;
  minutes: number;
  questions: number;
  correct: number;
  errors: number;
  source: string;
  perceivedDifficulty: number;
  notes: string;
}

export interface SimulationSubjectResult {
  questions: number;
  correct: number;
}

export interface Simulation {
  id: string;
  contestId: string;
  date: string;
  type: SimulationType;
  durationMinutes: number;
  subjects: Record<string, SimulationSubjectResult>;
  notes: string;
}

export interface Question {
  id: string;
  contestId: string;
  subjectId: string;
  topic: string;
  statement: string;
  alternatives: Record<Alternative, string>;
  correctAlternative: Alternative;
  explanation: string;
  source: string;
  difficulty: QuestionDifficulty;
}

export interface ErrorEntry {
  id: string;
  date: string;
  contestId: string;
  subjectId: string;
  topic: string;
  statement: string;
  selectedAnswer: string;
  correctAnswer: string;
  explanation: string;
  reason: ErrorReason;
  status: ErrorStatus;
}

export interface Review {
  id: string;
  createdAt: string;
  dueDate: string;
  contestId: string;
  subjectId: string;
  topic: string;
  origin: ReviewOrigin;
  status: ReviewStatus;
  sourceId?: string;
}

export interface Settings {
  dailyMinuteGoal: number;
  weeklyQuestionGoal: number;
  weeklySimulationGoal: number;
  preferredStudyTime: string;
  alertsEnabled: boolean;
}

export interface AppData {
  schemaVersion: typeof schemaVersion;
  concursos: Contest[];
  materias: Subject[];
  sessoesEstudo: StudySession[];
  simulados: Simulation[];
  questoes: Question[];
  erros: ErrorEntry[];
  revisoes: Review[];
  configuracoes: Settings;
  ultimoBackup: string | null;
}

export interface SubjectPerformance {
  subjectId: string;
  subjectName: string;
  totalMinutes: number;
  totalQuestions: number;
  correct: number;
  errors: number;
  accuracy: number;
  lastStudyDate: string | null;
  status: SubjectStatus;
}

export interface AppAlert {
  id: string;
  level: AlertLevel;
  title: string;
  message: string;
  contestId?: string;
  subjectId?: string;
}

export interface DailyPriority {
  id: string;
  label: string;
  reason: string;
  level: AlertLevel;
  contestId?: string;
  subjectId?: string;
}

export interface SimulationSummary {
  totalQuestions: number;
  totalCorrect: number;
  totalErrors: number;
  accuracy: number;
  subjectAccuracy: Record<string, number>;
  passedMinimum: boolean | null;
  statusLabel: string;
  failures: string[];
}
