"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useMemo } from "react";
import { generateAlerts } from "@/lib/alerts";
import { useAppData } from "@/context/AppDataContext";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/hoje", label: "Hoje" },
  { href: "/concursos", label: "Concursos" },
  { href: "/registrar-estudo", label: "Registrar" },
  { href: "/historico", label: "Historico" },
  { href: "/desempenho", label: "Desempenho" },
  { href: "/simulados", label: "Simulados" },
  { href: "/questoes", label: "Questoes" },
  { href: "/quiz", label: "Quiz" },
  { href: "/erros", label: "Erros" },
  { href: "/revisoes", label: "Revisoes" },
  { href: "/prompt-ia", label: "Prompt IA" },
  { href: "/configuracoes", label: "Configuracoes" }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data } = useAppData();
  const activeAlerts = useMemo(() => generateAlerts(data), [data]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-4 lg:block">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl font-semibold text-slate-950">Sistema Concursos</h1>
          <p className="mt-1 text-sm text-slate-600">IBGE ACQ e ACI</p>
        </div>
        <nav className="mt-4 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href || (pathname === "/" && item.href === "/dashboard");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white lg:hidden">
        <div className="px-4 py-3">
          <h1 className="text-lg font-semibold">Sistema Concursos</h1>
          <p className="text-xs text-slate-600">{activeAlerts.length} alerta(s) ativo(s)</p>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded px-3 py-2 text-sm ${
                pathname === item.href
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
