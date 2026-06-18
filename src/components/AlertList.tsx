import { AppAlert } from "@/lib/types";
import { alertLevelLabels } from "@/lib/labels";

interface AlertListProps {
  alerts: AppAlert[];
  grouped?: boolean;
}

const levelClasses: Record<AppAlert["level"], string> = {
  critico: "border-red-300 bg-red-50 text-red-950",
  atencao: "border-orange-300 bg-orange-50 text-orange-950",
  informativo: "border-sky-300 bg-sky-50 text-sky-950"
};

const groupClasses: Record<AppAlert["level"], string> = {
  critico: "border-red-300 bg-red-50",
  atencao: "border-orange-300 bg-orange-50",
  informativo: "border-sky-300 bg-sky-50"
};

const levelOrder: AppAlert["level"][] = ["critico", "atencao", "informativo"];

function AlertItem({ alert }: { alert: AppAlert }) {
  return (
    <div className={`rounded-md border p-4 ${levelClasses[alert.level]}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded bg-white/70 px-2 py-1 text-xs font-semibold uppercase">
          {alertLevelLabels[alert.level]}
        </span>
        <h3 className="font-semibold">{alert.title}</h3>
      </div>
      <p className="mt-2 text-sm">{alert.message}</p>
    </div>
  );
}

export function AlertList({ alerts, grouped = true }: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
        Nenhum alerta ativo. Mantenha os registros diarios, revise pendencias e exporte backup periodicamente.
      </div>
    );
  }

  if (grouped) {
    return (
      <div className="space-y-4">
        {levelOrder.map((level) => {
          const groupAlerts = alerts.filter((alert) => alert.level === level);
          return (
            <section key={level} className={`rounded-md border p-4 ${groupClasses[level]}`}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                  {alertLevelLabels[level]}
                </h3>
                <span className="rounded bg-white/80 px-2 py-1 text-xs font-semibold text-slate-700">
                  {groupAlerts.length}
                </span>
              </div>
              {groupAlerts.length === 0 ? (
                <p className="text-sm text-slate-600">Nenhum alerta nesta categoria.</p>
              ) : (
                <div className="divide-y divide-white/80 rounded border border-white/80 bg-white/60">
                  {groupAlerts.map((alert) => (
                    <div key={alert.id} className="p-3">
                      <h4 className="font-semibold text-slate-950">{alert.title}</h4>
                      <p className="mt-1 text-sm text-slate-700">{alert.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <AlertItem key={alert.id} alert={alert} />
      ))}
    </div>
  );
}
