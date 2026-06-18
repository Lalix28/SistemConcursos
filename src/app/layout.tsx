import type { Metadata } from "next";
import "@/app/globals.css";
import { AppShell } from "@/components/AppShell";
import { AppDataProvider } from "@/context/AppDataContext";

export const metadata: Metadata = {
  title: "Sistema Concursos",
  description: "Sistema pessoal de estudos para concursos IBGE"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <AppDataProvider>
          <AppShell>{children}</AppShell>
        </AppDataProvider>
      </body>
    </html>
  );
}
