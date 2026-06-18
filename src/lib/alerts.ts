import {
  calculateDaysRemaining,
  detectOverdueReviews,
  getSubjectPerformance,
  parseLocalDate,
  todayIso
} from "@/lib/metrics";
import { ACQ_CONTEST_ID } from "@/lib/defaultData";
import { AppAlert, AppData } from "@/lib/types";

const dayMs = 24 * 60 * 60 * 1000;

export function generateAlerts(data: AppData, currentDate = new Date()): AppAlert[] {
  if (!data.configuracoes.alertsEnabled) {
    return [];
  }

  const alerts: AppAlert[] = [];
  const today = todayIso(currentDate);
  const activeContests = data.concursos.filter((contest) => contest.isActive);

  activeContests.forEach((contest) => {
    const registrationDays = calculateDaysRemaining(contest.registrationEnd, currentDate);
    const examDays = calculateDaysRemaining(contest.examDate, currentDate);
    const registrationOpen =
      today >= contest.registrationStart && today <= contest.registrationEnd;

    if (registrationOpen && registrationDays <= 7 && registrationDays >= 0) {
      alerts.push({
        id: `registration-ending-${contest.id}`,
        level: registrationDays <= 2 ? "critico" : "atencao",
        title: "Inscricao encerrando",
        message: `${contest.name} encerra inscricao em ${registrationDays} dia(s).`,
        contestId: contest.id
      });
    }

    if (registrationOpen && contest.registrationStatus === "nao_feita") {
      alerts.push({
        id: `registration-not-done-${contest.id}`,
        level: registrationDays <= 2 ? "critico" : "atencao",
        title: "Inscricao nao concluida",
        message: `${contest.name} ainda esta marcada como nao feita.`,
        contestId: contest.id
      });
    }

    if (examDays >= 0 && examDays <= 7) {
      alerts.push({
        id: `exam-7-${contest.id}`,
        level: "critico",
        title: "Prova em ate 7 dias",
        message: `${contest.role} acontece em ${examDays} dia(s).`,
        contestId: contest.id
      });
    } else if (examDays <= 15 && examDays >= 0) {
      alerts.push({
        id: `exam-15-${contest.id}`,
        level: "atencao",
        title: "Prova em ate 15 dias",
        message: `${contest.role} acontece em ${examDays} dia(s).`,
        contestId: contest.id
      });
    } else if (examDays <= 30 && examDays >= 0) {
      alerts.push({
        id: `exam-30-${contest.id}`,
        level: "informativo",
        title: "Prova em ate 30 dias",
        message: `${contest.role} acontece em ${examDays} dia(s).`,
        contestId: contest.id
      });
    }
  });

  const studiedToday = data.sessoesEstudo.some((session) => session.date === today);
  if (!studiedToday) {
    alerts.push({
      id: "no-study-today",
      level: "atencao",
      title: "Nenhum estudo hoje",
      message: "Ainda nao ha registro de estudo na data atual."
    });
  }

  getSubjectPerformance(data.sessoesEstudo, data.materias).forEach((performance) => {
    if (performance.totalQuestions > 0 && performance.accuracy < 60) {
      alerts.push({
        id: `weak-subject-${performance.subjectId}`,
        level: "critico",
        title: "Materia abaixo de 60%",
        message: `${performance.subjectName}: ${performance.accuracy}% de aproveitamento.`,
        subjectId: performance.subjectId
      });
    }

    if (performance.lastStudyDate) {
      const daysWithoutStudy = Math.floor(
        (parseLocalDate(today).getTime() - parseLocalDate(performance.lastStudyDate).getTime()) /
          dayMs
      );
      if (daysWithoutStudy > 3) {
        alerts.push({
          id: `stale-subject-${performance.subjectId}`,
          level: "atencao",
          title: "Materia sem estudo recente",
          message: `${performance.subjectName} esta sem estudo ha ${daysWithoutStudy} dias.`,
          subjectId: performance.subjectId
        });
      }
    }
  });

  const overdueReviews = detectOverdueReviews(data.revisoes, currentDate);
  if (overdueReviews.length > 0) {
    alerts.push({
      id: "overdue-reviews",
      level: "critico",
      title: "Revisao atrasada",
      message: `${overdueReviews.length} revisao(oes) vencida(s).`
    });
  }

  const lastBackupDays = data.ultimoBackup
    ? Math.floor(
        (parseLocalDate(today).getTime() - parseLocalDate(data.ultimoBackup).getTime()) / dayMs
      )
    : 999;
  if (lastBackupDays > 7) {
    alerts.push({
      id: "backup-overdue",
      level: "informativo",
      title: "Backup recomendado",
      message: "Nenhum backup exportado nos ultimos 7 dias."
    });
  }

  const nearestContest = activeContests
    .filter((contest) => calculateDaysRemaining(contest.examDate, currentDate) >= 0)
    .sort(
      (a, b) =>
        calculateDaysRemaining(a.examDate, currentDate) -
        calculateDaysRemaining(b.examDate, currentDate)
    )[0];
  if (
    nearestContest &&
    !data.simulados.some((simulation) => simulation.contestId === nearestContest.id)
  ) {
    alerts.push({
      id: `no-simulation-${nearestContest.id}`,
      level: "atencao",
      title: "Nenhum simulado registrado",
      message: `Ainda nao ha simulado para ${nearestContest.role}, a prova mais proxima.`,
      contestId: nearestContest.id
    });
  }

  const acq = data.concursos.find((contest) => contest.id === ACQ_CONTEST_ID && contest.isActive);
  if (acq && today <= "2026-08-30") {
    alerts.push({
      id: "acq-priority",
      level: "informativo",
      title: "Prioridade atual: ACQ",
      message: "ACQ deve permanecer como prioridade ate 30/08/2026.",
      contestId: acq.id
    });
  } else if (today > "2026-08-30") {
    alerts.push({
      id: "aci-priority",
      level: "informativo",
      title: "Prioridade atual: ACI",
      message: "Apos 30/08/2026 a prioridade principal muda automaticamente para ACI."
    });
  }

  return alerts;
}
