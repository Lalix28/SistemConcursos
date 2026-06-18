import { describe, expect, it } from "vitest";
import { generateAlerts } from "@/lib/alerts";
import { ACI_CONTEST_ID, createDefaultData, SUBJECT_IDS } from "@/lib/defaultData";
import {
  calculateAccuracy,
  calculateDaysRemaining,
  calculateSimulationSummary,
  chooseDailyPriorities,
  getSubjectPerformance,
  validateQuestionResult
} from "@/lib/metrics";
import { Simulation } from "@/lib/types";

describe("metrics", () => {
  it("calcula dias restantes sempre a partir da data atual", () => {
    const today = new Date(2026, 5, 17);
    const tomorrow = new Date(2026, 5, 18);

    expect(calculateDaysRemaining("2026-08-30", today)).toBe(74);
    expect(calculateDaysRemaining("2026-08-30", tomorrow)).toBe(73);
  });

  it("calcula aproveitamento", () => {
    expect(calculateAccuracy(18, 60)).toBe(30);
    expect(calculateAccuracy(7, 10)).toBe(70);
    expect(calculateAccuracy(0, 0)).toBe(0);
  });

  it("valida acertos e questoes", () => {
    expect(validateQuestionResult(10, 11)).toContain(
      "Acertos nao podem ser maiores que questoes."
    );
    expect(validateQuestionResult(-1, 0)).toContain("Questoes nao podem ser negativas.");
    expect(validateQuestionResult(10, -1)).toContain("Acertos nao podem ser negativos.");
  });

  it("marca materia abaixo de 60% como Revisar urgente", () => {
    const data = createDefaultData();
    data.sessoesEstudo.push({
      id: "study-low",
      date: "2026-06-18",
      contestId: "ibge-pss-02-2026-acq",
      subjectId: SUBJECT_IDS.portugues,
      topic: "Interpretacao de texto",
      minutes: 30,
      questions: 10,
      correct: 5,
      errors: 5,
      source: "teste",
      perceivedDifficulty: 3,
      notes: ""
    });

    const portugues = getSubjectPerformance(data.sessoesEstudo, data.materias).find(
      (subject) => subject.subjectId === SUBJECT_IDS.portugues
    );

    expect(portugues?.status).toBe("Revisar urgente");
  });

  it("gera alertas de inscricao e backup", () => {
    const data = createDefaultData();
    const alerts = generateAlerts(data, new Date(2026, 5, 25));

    expect(alerts.some((alert) => alert.id === `registration-ending-${ACI_CONTEST_ID}`)).toBe(true);
    expect(alerts.some((alert) => alert.id === "backup-overdue")).toBe(true);
  });

  it("calcula aprovacao minima do ACI", () => {
    const data = createDefaultData();
    const contest = data.concursos.find((item) => item.id === ACI_CONTEST_ID);
    if (!contest) throw new Error("ACI nao encontrado");

    const simulation: Simulation = {
      id: "sim-test",
      contestId: ACI_CONTEST_ID,
      date: "2026-07-10",
      type: "completo",
      durationMinutes: 180,
      subjects: {
        [SUBJECT_IDS.portugues]: { questions: 15, correct: 8 },
        [SUBJECT_IDS.raciocinio]: { questions: 10, correct: 4 },
        [SUBJECT_IDS.informatica]: { questions: 35, correct: 20 }
      },
      notes: ""
    };

    expect(calculateSimulationSummary(simulation, contest).passedMinimum).toBe(true);

    const failed: Simulation = {
      ...simulation,
      subjects: {
        [SUBJECT_IDS.portugues]: { questions: 15, correct: 0 },
        [SUBJECT_IDS.raciocinio]: { questions: 10, correct: 9 },
        [SUBJECT_IDS.informatica]: { questions: 35, correct: 20 }
      }
    };

    expect(calculateSimulationSummary(failed, contest).passedMinimum).toBe(false);
  });

  it("prioriza ACQ antes de 30/08/2026 e ACI depois", () => {
    const data = createDefaultData();
    const before = chooseDailyPriorities(data, new Date(2026, 5, 17));
    const after = chooseDailyPriorities(data, new Date(2026, 8, 1));

    expect(before[0]?.contestId).toBe("ibge-pss-02-2026-acq");
    expect(after[0]?.contestId).toBe("ibge-pss-01-2026-aci");
  });
});
