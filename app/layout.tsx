import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Job Coach IA",
  description: "Analiza una vacante y genera recomendaciones con LangChain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
