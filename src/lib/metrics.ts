import { ACI_CONTEST_ID, ACQ_CONTEST_ID } from "@/lib/defaultData";
import {
  AppData,
  Contest,
  DailyPriority,
  Review,
  Simulation,
  SimulationSummary,
  StudySession,
  Subject,
  SubjectPerformance,
  SubjectStatus
} from "@/lib/types";

const dayMs = 24 * 60 * 60 * 1000;

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function todayIso(date = new Date()): string {
  const local = startOfLocalDay(date);
  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, "0");
  const day = String(local.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateIso: string, days: number): string {
  const date = parseLocalDate(dateIso);
  date.setDate(date.getDate() + days);
  return todayIso(date);
}

export function calculateDaysRemaining(targetDate: string, currentDate = new Date()): number {
  const target = parseLocalDate(targetDate);
  const current = startOfLocalDay(currentDate);
  return Math.ceil((target.getTime() - current.getTime()) / dayMs);
}

export function calculateAccuracy(correct: number, questions: number): number {
  if (questions <= 0) {
    return 0;
  }
  return Math.round((correct / questions) * 1000) / 10;
}

export function calculateErrors(
  questions: number,
  correct: number,
  manualErrors?: number
): number {
  if (typeof manualErrors === "number" && Number.isFinite(manualErrors)) {
    return Math.max(0, manualErrors);
  }
  return Math.max(0, questions - correct);
}

export function calculateTotalHours(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10;
}

export function validateQuestionResult(
  questions: number,
  correct: number,
  errors?: number
): string[] {
  const messages: string[] = [];

  if (questions < 0) messages.push("Questoes nao podem ser negativas.");
  if (correct < 0) messages.push("Acertos nao podem ser negativos.");
  if (typeof errors === "number" && errors < 0) {
    messages.push("Erros nao podem ser negativos.");
  }
  if (correct > questions) {
    messages.push("Acertos nao podem ser maiores que questoes.");
  }

  return messages;
}

export function calculateStudyTotals(sessions: StudySession[]) {
  const totalMinutes = sessions.reduce((sum, session) => sum + session.minutes, 0);
  const totalQuestions = sessions.reduce((sum, session) => sum + session.questions, 0);
  const totalCorrect = sessions.reduce((sum, session) => sum + session.correct, 0);
  const totalErrors = sessions.reduce((sum, session) => sum + session.errors, 0);

  return {
    totalMinutes,
    totalHours: calculateTotalHours(totalMinutes),
    totalQuestions,
    totalCorrect,
    totalErrors,
    accuracy: calculateAccuracy(totalCorrect, totalQuestions)
  };
}

export function subjectStatus(accuracy: number, totalQuestions: number): SubjectStatus {
  if (totalQuestions <= 0) return "Sem dados";
  if (accuracy < 60) return "Revisar urgente";
  if (accuracy < 75) return "Atencao";
  if (accuracy < 85) return "Bom";
  return "Forte";
}

export function getSubjectPerformance(
  sessions: StudySession[],
  subjects: Subject[]
): SubjectPerformance[] {
  return subjects
    .map((subject) => {
      const subjectSessions = sessions.filter((session) => session.subjectId === subject.id);
      const totalMinutes = subjectSessions.reduce((sum, session) => sum + session.minutes, 0);
      const totalQuestions = subjectSessions.reduce((sum, session) => sum + session.questions, 0);
      const correct = subjectSessions.reduce((sum, session) => sum + session.correct, 0);
      const errors = subjectSessions.reduce((sum, session) => sum + session.errors, 0);
      const lastStudyDate =
        subjectSessions
          .map((session) => session.date)
          .sort()
          .at(-1) ?? null;
      const accuracy = calculateAccuracy(correct, totalQuestions);

      return {
        subjectId: subject.id,
        subjectName: subject.name,
        totalMinutes,
        totalQuestions,
        correct,
        errors,
        accuracy,
        lastStudyDate,
        status: subjectStatus(accuracy, totalQuestions)
      };
    })
    .sort((a, b) => {
      if (a.totalQuestions === 0 && b.totalQuestions > 0) return 1;
      if (a.totalQuestions > 0 && b.totalQuestions === 0) return -1;
      return a.accuracy - b.accuracy || b.totalQuestions - a.totalQuestions;
    });
}

export function getWeakestSubject(performances: SubjectPerformance[]) {
  return performances.find((performance) => performance.totalQuestions > 0) ?? null;
}

export function getStrongestSubject(performances: SubjectPerformance[]) {
  const withQuestions = performances.filter((performance) => performance.totalQuestions > 0);
  return withQuestions.sort((a, b) => b.accuracy - a.accuracy).at(0) ?? null;
}

export function detectOverdueReviews(reviews: Review[], currentDate = new Date()): Review[] {
  const today = todayIso(currentDate);
  return reviews.filter(
    (review) => review.status === "pendente" && review.dueDate < today
  );
}

export function chooseMainContest(contests: Contest[], currentDate = new Date()): Contest | null {
  const active = contests.filter((contest) => contest.isActive);
  const today = todayIso(currentDate);
  const acq = active.find((contest) => contest.id === ACQ_CONTEST_ID);
  const aci = active.find((contest) => contest.id === ACI_CONTEST_ID);

  if (acq && today <= "2026-08-30") {
    return acq;
  }
  if (aci && today > "2026-08-30") {
    return aci;
  }

  return active
    .filter((contest) => calculateDaysRemaining(contest.examDate, currentDate) >= 0)
    .sort(
      (a, b) =>
        calculateDaysRemaining(a.examDate, currentDate) -
        calculateDaysRemaining(b.examDate, currentDate)
    )[0] ?? active[0] ?? null;
}

export function calculateContestProgress(
  contest: Contest,
  sessions: StudySession[]
): number {
  if (contest.subjectIds.length === 0) return 0;
  const studiedSubjectIds = new Set(
    sessions
      .filter(
        (session) =>
          session.contestId === contest.id && (session.minutes > 0 || session.questions > 0)
      )
      .map((session) => session.subjectId)
  );
  return Math.round((studiedSubjectIds.size / contest.subjectIds.length) * 100);
}

export function calculateSimulationSummary(
  simulation: Simulation,
  contest: Contest
): SimulationSummary {
  const subjectEntries = Object.entries(simulation.subjects);
  const totalQuestions = subjectEntries.reduce(
    (sum, [, result]) => sum + result.questions,
    0
  );
  const totalCorrect = subjectEntries.reduce((sum, [, result]) => sum + result.correct, 0);
  const subjectAccuracy = subjectEntries.reduce<Record<string, number>>(
    (acc, [subjectId, result]) => {
      acc[subjectId] = calculateAccuracy(result.correct, result.questions);
      return acc;
    },
    {}
  );
  const failures: string[] = [];
  let passedMinimum: boolean | null = null;

  if (contest.examConfig.minimumTotalPoints !== undefined) {
    if (totalCorrect < contest.examConfig.minimumTotalPoints) {
      failures.push(
        `Total abaixo do minimo: ${totalCorrect}/${contest.examConfig.minimumTotalPoints}.`
      );
    }

    Object.entries(contest.examConfig.minPointsBySubject ?? {}).forEach(
      ([subjectId, minimum]) => {
        const correct = simulation.subjects[subjectId]?.correct ?? 0;
        if (correct < minimum) {
          failures.push(`${subjectId}: ${correct}/${minimum} ponto minimo.`);
        }
      }
    );
    passedMinimum = failures.length === 0;
  } else if (contest.examConfig.genericPassPercent !== undefined) {
    const accuracy = calculateAccuracy(totalCorrect, totalQuestions);
    passedMinimum = accuracy >= contest.examConfig.genericPassPercent;
    if (!passedMinimum) {
      failures.push(
        `Percentual abaixo de ${contest.examConfig.genericPassPercent}%.`
      );
    }
  }

  return {
    totalQuestions,
    totalCorrect,
    totalErrors: Math.max(0, totalQuestions - totalCorrect),
    accuracy: calculateAccuracy(totalCorrect, totalQuestions),
    subjectAccuracy,
    passedMinimum,
    statusLabel:
      passedMinimum === null
        ? "Criterio minimo nao configurado"
        : passedMinimum
          ? "Aprovado no minimo"
          : "Reprovado no minimo",
    failures
  };
}

export function chooseDailyPriorities(
  data: AppData,
  currentDate = new Date()
): DailyPriority[] {
  const priorities: DailyPriority[] = [];
  const mainContest = chooseMainContest(data.concursos, currentDate);
  const today = todayIso(currentDate);
  const overdueReviews = detectOverdueReviews(data.revisoes, currentDate);
  const performances = getSubjectPerformance(data.sessoesEstudo, data.materias);
  const subjectById = new Map(data.materias.map((subject) => [subject.id, subject]));

  overdueReviews.slice(0, 3).forEach((review) => {
    const subject = subjectById.get(review.subjectId);
    priorities.push({
      id: `review-${review.id}`,
      label: `${subject?.name ?? "Materia"} - revisao pendente`,
      reason: `Revisao de ${review.topic || "topico"} venceu em ${review.dueDate}.`,
      level: "critico",
      contestId: review.contestId,
      subjectId: review.subjectId
    });
  });

  if (mainContest) {
    const weak = performances.find(
      (performance) =>
        mainContest.subjectIds.includes(performance.subjectId) &&
        performance.totalQuestions > 0 &&
        performance.accuracy < 60
    );
    if (weak) {
      priorities.push({
        id: `weak-${weak.subjectId}`,
        label: weak.subjectName,
        reason: `Baixo desempenho (${weak.accuracy}%) e prova principal agora: ${mainContest.role}.`,
        level: "critico",
        contestId: mainContest.id,
        subjectId: weak.subjectId
      });
    }

    const stale = performances
      .filter((performance) => mainContest.subjectIds.includes(performance.subjectId))
      .map((performance) => {
        const daysWithoutStudy = performance.lastStudyDate
          ? Math.floor(
              (parseLocalDate(today).getTime() -
                parseLocalDate(performance.lastStudyDate).getTime()) /
                dayMs
            )
          : 999;
        return { performance, daysWithoutStudy };
      })
      .sort((a, b) => b.daysWithoutStudy - a.daysWithoutStudy)[0];

    if (stale) {
      priorities.push({
        id: `stale-${stale.performance.subjectId}`,
        label: stale.performance.subjectName,
        reason:
          stale.daysWithoutStudy >= 999
            ? "Materia ainda sem registro de estudo."
            : `Sem estudo ha ${stale.daysWithoutStudy} dias.`,
        level: "atencao",
        contestId: mainContest.id,
        subjectId: stale.performance.subjectId
      });
    }

    const weightedSubjectId = Object.entries(mainContest.examConfig.subjectQuestionCounts)
      .sort(([, a], [, b]) => b - a)
      .find(([, count]) => count > 0)?.[0];
    const weightedSubject = weightedSubjectId ? subjectById.get(weightedSubjectId) : null;
    if (weightedSubject) {
      priorities.push({
        id: `weight-${weightedSubject.id}`,
        label: weightedSubject.name,
        reason: `Maior peso configurado na prova de ${mainContest.role}.`,
        level: "informativo",
        contestId: mainContest.id,
        subjectId: weightedSubject.id
      });
    }
  }

  return priorities.slice(0, 5);
}
