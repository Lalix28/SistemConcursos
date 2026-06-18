import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  detail?: string;
  tone?: "neutral" | "green" | "orange" | "red" | "blue";
}

const toneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  neutral: "border-slate-200 bg-white text-slate-900",
  green: "border-emerald-200 bg-emerald-50 text-emerald-950",
  orange: "border-orange-200 bg-orange-50 text-orange-950",
  red: "border-red-200 bg-red-50 text-red-950",
  blue: "border-sky-200 bg-sky-50 text-sky-950"
};

export function StatCard({ label, value, detail, tone = "neutral" }: StatCardProps) {
  return (
    <div className={`rounded-md border p-4 ${toneClasses[tone]}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      {detail ? <p className="mt-1 text-sm text-slate-600">{detail}</p> : null}
    </div>
  );
}
