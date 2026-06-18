import { formatDate, formatMinutes } from "@/lib/labels";
import { SubjectPerformance } from "@/lib/types";

interface SubjectPerformanceTableProps {
  performances: SubjectPerformance[];
}

const statusClasses: Record<SubjectPerformance["status"], string> = {
  "Sem dados": "bg-slate-100 text-slate-700",
  "Revisar urgente": "bg-red-100 text-red-800",
  Atencao: "bg-orange-100 text-orange-800",
  Bom: "bg-sky-100 text-sky-800",
  Forte: "bg-emerald-100 text-emerald-800"
};

export function SubjectPerformanceTable({ performances }: SubjectPerformanceTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-3">Materia</th>
            <th className="px-3 py-3">Tempo</th>
            <th className="px-3 py-3">Questoes</th>
            <th className="px-3 py-3">Acertos</th>
            <th className="px-3 py-3">Erros</th>
            <th className="px-3 py-3">Aproveitamento</th>
            <th className="px-3 py-3">Ultimo estudo</th>
            <th className="px-3 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {performances.map((performance) => (
            <tr key={performance.subjectId}>
              <td className="px-3 py-3 font-medium text-slate-950">
                {performance.subjectName}
              </td>
              <td className="px-3 py-3">{formatMinutes(performance.totalMinutes)}</td>
              <td className="px-3 py-3">{performance.totalQuestions}</td>
              <td className="px-3 py-3">{performance.correct}</td>
              <td className="px-3 py-3">{performance.errors}</td>
              <td className="px-3 py-3">{performance.accuracy}%</td>
              <td className="px-3 py-3">
                {performance.lastStudyDate ? formatDate(performance.lastStudyDate) : "Nunca"}
              </td>
              <td className="px-3 py-3">
                <span className={`rounded px-2 py-1 text-xs ${statusClasses[performance.status]}`}>
                  {performance.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {performances.length === 0 ? (
        <p className="p-4 text-sm text-slate-600">Nenhuma materia cadastrada.</p>
      ) : null}
    </div>
  );
}
