import { AppData, schemaVersion } from "@/lib/types";

export const ACQ_CONTEST_ID = "ibge-pss-02-2026-acq";
export const ACI_CONTEST_ID = "ibge-pss-01-2026-aci";

export const SUBJECT_IDS = {
  portugues: "portugues",
  raciocinio: "raciocinio-logico",
  geografia: "geografia",
  conhecimentos: "conhecimentos-tecnicos",
  informatica: "informatica"
} as const;

const defaultData: AppData = {
  schemaVersion,
  concursos: [
    {
      id: ACQ_CONTEST_ID,
      name: "IBGE PSS 02/2026",
      role: "Agente Censitario de Qualidade - ACQ",
      location: "Porto Velho/RO",
      examDate: "2026-08-30",
      registrationStart: "2026-06-17",
      registrationEnd: "2026-07-15",
      registrationStatus: "nao_feita",
      seats: 9,
      notes:
        "Distribuicao exata de questoes e criterios minimos devem ser configurados conforme edital principal.",
      isActive: true,
      subjectIds: [
        SUBJECT_IDS.portugues,
        SUBJECT_IDS.raciocinio,
        SUBJECT_IDS.geografia,
        SUBJECT_IDS.conhecimentos
      ],
      examConfig: {
        subjectQuestionCounts: {
          [SUBJECT_IDS.portugues]: 0,
          [SUBJECT_IDS.raciocinio]: 0,
          [SUBJECT_IDS.geografia]: 0,
          [SUBJECT_IDS.conhecimentos]: 0
        },
        genericPassPercent: 60,
        criteriaNotes:
          "Configurar quantidade de questoes e criterio minimo quando o edital principal estiver consolidado."
      }
    },
    {
      id: ACI_CONTEST_ID,
      name: "IBGE PSS 01/2026",
      role: "Agente Censitario de Informatica - ACI",
      location: "Porto Velho/RO",
      examDate: "2026-09-27",
      registrationStart: "2026-06-12",
      registrationEnd: "2026-07-01",
      registrationStatus: "nao_feita",
      fee: "R$ 53,00",
      remuneration: "R$ 2.128,00 + beneficios",
      isActive: true,
      subjectIds: [
        SUBJECT_IDS.portugues,
        SUBJECT_IDS.raciocinio,
        SUBJECT_IDS.informatica
      ],
      examConfig: {
        totalQuestions: 60,
        subjectQuestionCounts: {
          [SUBJECT_IDS.portugues]: 15,
          [SUBJECT_IDS.raciocinio]: 10,
          [SUBJECT_IDS.informatica]: 35
        },
        minimumTotalPoints: 18,
        minPointsBySubject: {
          [SUBJECT_IDS.portugues]: 1,
          [SUBJECT_IDS.raciocinio]: 1,
          [SUBJECT_IDS.informatica]: 1
        },
        criteriaNotes:
          "Minimo de 18 pontos no total e minimo de 1 ponto em cada disciplina."
      }
    }
  ],
  materias: [
    {
      id: SUBJECT_IDS.portugues,
      name: "Lingua Portuguesa",
      sharedByContestIds: [ACQ_CONTEST_ID, ACI_CONTEST_ID],
      topics: [
        "Interpretacao de texto",
        "Ortografia e acentuacao",
        "Pontuacao",
        "Concordancia",
        "Regencia",
        "Coesao e coerencia"
      ]
    },
    {
      id: SUBJECT_IDS.raciocinio,
      name: "Raciocinio Logico Quantitativo",
      sharedByContestIds: [ACQ_CONTEST_ID, ACI_CONTEST_ID],
      topics: [
        "Estruturas logicas",
        "Argumentacao",
        "Diagramas logicos",
        "Aritmetica",
        "Algebra basica",
        "Geometria basica"
      ]
    },
    {
      id: SUBJECT_IDS.geografia,
      name: "Geografia",
      sharedByContestIds: [ACQ_CONTEST_ID],
      topics: [
        "Cartografia",
        "Coordenadas geograficas",
        "Escala e legenda",
        "Espaco agrario brasileiro",
        "Estrutura fundiaria",
        "Povos e comunidades tradicionais",
        "Questoes ambientais no campo"
      ]
    },
    {
      id: SUBJECT_IDS.conhecimentos,
      name: "Conhecimentos Tecnicos do Censo Agropecuario, Florestal e Aquicola",
      sharedByContestIds: [ACQ_CONTEST_ID],
      topics: [
        "IBGE e missao institucional",
        "Censo Agropecuario, Florestal e Aquicola",
        "Estrutura censitaria",
        "Instrumentos de trabalho",
        "Setor censitario",
        "Endereco",
        "Coordenadas geograficas",
        "Estabelecimento agropecuario"
      ]
    },
    {
      id: SUBJECT_IDS.informatica,
      name: "Nocoes de Informatica",
      sharedByContestIds: [ACI_CONTEST_ID],
      topics: [
        "Hardware",
        "Sistemas operacionais",
        "Windows",
        "Android",
        "Arquivos e pastas",
        "Word",
        "Excel",
        "Internet e navegadores",
        "E-mail",
        "Seguranca da informacao",
        "Virus e antivirus",
        "Backup",
        "Redes de computadores"
      ]
    }
  ],
  sessoesEstudo: [],
  simulados: [],
  questoes: [],
  erros: [],
  revisoes: [],
  configuracoes: {
    dailyMinuteGoal: 120,
    weeklyQuestionGoal: 250,
    weeklySimulationGoal: 1,
    preferredStudyTime: "19:00",
    alertsEnabled: true
  },
  ultimoBackup: null
};

export function createDefaultData(): AppData {
  return JSON.parse(JSON.stringify(defaultData)) as AppData;
}
