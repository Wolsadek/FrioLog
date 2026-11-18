import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FrioLog | Monitoramento de temperatura",
  description: "Dashboard de monitoramento de freezers do FrioLog.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
