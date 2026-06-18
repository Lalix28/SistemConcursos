"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  addDays,
  calculateAccuracy,
  calculateErrors,
  todayIso
} from "@/lib/metrics";
import {
  exportData,
  importData,
  loadData,
  resetData,
  saveData
} from "@/lib/storage";
import {
  AppData,
  Contest,
  ErrorEntry,
  ErrorStatus,
  Question,
  Review,
  ReviewStatus,
  Settings,
  Simulation,
  StudySession,
  Subject
} from "@/lib/types";
import { createDefaultData } from "@/lib/defaultData";

type StudySessionInput = Omit<StudySession, "id">;
type SimulationInput = Omit<Simulation, "id">;
type QuestionInput = Omit<Question, "id">;
type ErrorInput = Omit<ErrorEntry, "id" | "status"> & { status?: ErrorStatus };
type ReviewInput = Omit<Review, "id">;

interface AppDataContextValue {
  data: AppData;
  isReady: boolean;
  replaceData: (nextData: AppData) => void;
  resetAll: () => void;
  exportBackup: () => string;
  importBackup: (json: string) => void;
  updateContest: (contest: Contest) => void;
  updateSubject: (subject: Subject) => void;
  addSubject: (name: string) => string;
  addStudySession: (input: StudySessionInput) => void;
  updateStudySession: (id: string, input: StudySessionInput) => void;
  deleteStudySession: (id: string) => void;
  addSimulation: (input: SimulationInput) => void;
  deleteSimulation: (id: string) => void;
  addQuestion: (input: QuestionInput) => void;
  updateQuestion: (id: string, input: QuestionInput) => void;
  deleteQuestion: (id: string) => void;
  addErrorEntry: (input: ErrorInput) => void;
  updateErrorEntry: (entry: ErrorEntry) => void;
  markErrorStatus: (id: string, status: ErrorStatus) => void;
  generateReviewsFromPendingErrors: () => number;
  addReview: (input: ReviewInput) => void;
  updateReviewStatus: (id: string, status: ReviewStatus) => void;
  deleteReview: (id: string) => void;
  updateSettings: (settings: Settings) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

function makeId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}

function normalizeStudySession(input: StudySessionInput): StudySessionInput {
  return {
    ...input,
    minutes: Math.max(0, Number(input.minutes) || 0),
    questions: Math.max(0, Number(input.questions) || 0),
    correct: Math.max(0, Number(input.correct) || 0),
    errors: calculateErrors(input.questions, input.correct, input.errors),
    perceivedDifficulty: Math.min(5, Math.max(1, Number(input.perceivedDifficulty) || 1))
  };
}

function createStudyReviews(session: StudySession): Review[] {
  if (!session.topic.trim()) return [];
  return [1, 3, 7, 14].map((days) => ({
    id: makeId("review"),
    createdAt: todayIso(),
    dueDate: addDays(session.date, days),
    contestId: session.contestId,
    subjectId: session.subjectId,
    topic: session.topic,
    origin: "estudo",
    status: "pendente",
    sourceId: session.id
  }));
}

function createErrorReview(entry: ErrorEntry): Review {
  return {
    id: makeId("review"),
    createdAt: todayIso(),
    dueDate: addDays(entry.date, 1),
    contestId: entry.contestId,
    subjectId: entry.subjectId,
    topic: entry.topic,
    origin: "erro",
    status: "pendente",
    sourceId: entry.id
  };
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => createDefaultData());
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setData(loadData());
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady) {
      saveData(data);
    }
  }, [data, isReady]);

  const replaceData = useCallback((nextData: AppData) => {
    setData(nextData);
    saveData(nextData);
  }, []);

  const resetAll = useCallback(() => {
    setData(resetData());
  }, []);

  const exportBackup = useCallback(() => {
    const stamped = { ...data, ultimoBackup: todayIso() };
    setData(stamped);
    saveData(stamped);
    return exportData(stamped);
  }, [data]);

  const importBackup = useCallback((json: string) => {
    const imported = importData(json);
    setData(imported);
    saveData(imported);
  }, []);

  const updateContest = useCallback((contest: Contest) => {
    setData((current) => ({
      ...current,
      concursos: current.concursos.map((item) => (item.id === contest.id ? contest : item))
    }));
  }, []);

  const updateSubject = useCallback((subject: Subject) => {
    setData((current) => ({
      ...current,
      materias: current.materias.map((item) => (item.id === subject.id ? subject : item))
    }));
  }, []);

  const addSubject = useCallback((name: string) => {
    const id = makeId("subject");
    const subject: Subject = {
      id,
      name,
      topics: [],
      sharedByContestIds: []
    };
    setData((current) => ({ ...current, materias: [...current.materias, subject] }));
    return id;
  }, []);

  const addStudySession = useCallback((input: StudySessionInput) => {
    const normalized = normalizeStudySession(input);
    const session: StudySession = { ...normalized, id: makeId("study") };
    const reviews = createStudyReviews(session);
    setData((current) => ({
      ...current,
      sessoesEstudo: [session, ...current.sessoesEstudo],
      revisoes: [...reviews, ...current.revisoes]
    }));
  }, []);

  const updateStudySession = useCallback((id: string, input: StudySessionInput) => {
    const normalized = normalizeStudySession(input);
    setData((current) => ({
      ...current,
      sessoesEstudo: current.sessoesEstudo.map((session) =>
        session.id === id ? { ...normalized, id } : session
      )
    }));
  }, []);

  const deleteStudySession = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      sessoesEstudo: current.sessoesEstudo.filter((session) => session.id !== id)
    }));
  }, []);

  const addSimulation = useCallback((input: SimulationInput) => {
    const simulation: Simulation = { ...input, id: makeId("simulation") };
    const reviewCandidates = Object.entries(simulation.subjects)
      .filter(([, result]) => result.questions > 0 && calculateAccuracy(result.correct, result.questions) < 60)
      .map(([subjectId]) => ({
        id: makeId("review"),
        createdAt: todayIso(),
        dueDate: addDays(simulation.date, 1),
        contestId: simulation.contestId,
        subjectId,
        topic: "Revisao pos-simulado",
        origin: "simulado" as const,
        status: "pendente" as const,
        sourceId: simulation.id
      }));

    setData((current) => ({
      ...current,
      simulados: [simulation, ...current.simulados],
      revisoes: [...reviewCandidates, ...current.revisoes]
    }));
  }, []);

  const deleteSimulation = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      simulados: current.simulados.filter((simulation) => simulation.id !== id)
    }));
  }, []);

  const addQuestion = useCallback((input: QuestionInput) => {
    const question: Question = { ...input, id: makeId("question") };
    setData((current) => ({
      ...current,
      questoes: [question, ...current.questoes]
    }));
  }, []);

  const updateQuestion = useCallback((id: string, input: QuestionInput) => {
    setData((current) => ({
      ...current,
      questoes: current.questoes.map((question) =>
        question.id === id ? { ...input, id } : question
      )
    }));
  }, []);

  const deleteQuestion = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      questoes: current.questoes.filter((question) => question.id !== id)
    }));
  }, []);

  const addErrorEntry = useCallback((input: ErrorInput) => {
    const entry: ErrorEntry = {
      ...input,
      id: makeId("error"),
      status: input.status ?? "pendente"
    };
    const review = createErrorReview(entry);
    setData((current) => ({
      ...current,
      erros: [entry, ...current.erros],
      revisoes: [review, ...current.revisoes]
    }));
  }, []);

  const updateErrorEntry = useCallback((entry: ErrorEntry) => {
    setData((current) => ({
      ...current,
      erros: current.erros.map((item) => (item.id === entry.id ? entry : item))
    }));
  }, []);

  const markErrorStatus = useCallback((id: string, status: ErrorStatus) => {
    setData((current) => ({
      ...current,
      erros: current.erros.map((entry) => (entry.id === id ? { ...entry, status } : entry))
    }));
  }, []);

  const generateReviewsFromPendingErrors = useCallback(() => {
    let createdCount = 0;
    setData((current) => {
      const existingSourceIds = new Set(
        current.revisoes
          .filter((review) => review.origin === "erro")
          .map((review) => review.sourceId)
      );
      const reviews = current.erros
        .filter((entry) => entry.status === "pendente" && !existingSourceIds.has(entry.id))
        .map((entry) => createErrorReview(entry));
      createdCount = reviews.length;
      return { ...current, revisoes: [...reviews, ...current.revisoes] };
    });
    return createdCount;
  }, []);

  const addReview = useCallback((input: ReviewInput) => {
    const review: Review = { ...input, id: makeId("review") };
    setData((current) => ({ ...current, revisoes: [review, ...current.revisoes] }));
  }, []);

  const updateReviewStatus = useCallback((id: string, status: ReviewStatus) => {
    setData((current) => ({
      ...current,
      revisoes: current.revisoes.map((review) =>
        review.id === id ? { ...review, status } : review
      )
    }));
  }, []);

  const deleteReview = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      revisoes: current.revisoes.filter((review) => review.id !== id)
    }));
  }, []);

  const updateSettings = useCallback((settings: Settings) => {
    setData((current) => ({ ...current, configuracoes: settings }));
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      data,
      isReady,
      replaceData,
      resetAll,
      exportBackup,
      importBackup,
      updateContest,
      updateSubject,
      addSubject,
      addStudySession,
      updateStudySession,
      deleteStudySession,
      addSimulation,
      deleteSimulation,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      addErrorEntry,
      updateErrorEntry,
      markErrorStatus,
      generateReviewsFromPendingErrors,
      addReview,
      updateReviewStatus,
      deleteReview,
      updateSettings
    }),
    [
      data,
      isReady,
      replaceData,
      resetAll,
      exportBackup,
      importBackup,
      updateContest,
      updateSubject,
      addSubject,
      addStudySession,
      updateStudySession,
      deleteStudySession,
      addSimulation,
      deleteSimulation,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      addErrorEntry,
      updateErrorEntry,
      markErrorStatus,
      generateReviewsFromPendingErrors,
      addReview,
      updateReviewStatus,
      deleteReview,
      updateSettings
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData deve ser usado dentro de AppDataProvider.");
  }
  return context;
}
