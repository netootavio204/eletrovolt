import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PintaOS",
  description: "Sistema de orcamentos e ordens de servico para pintura residencial"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
