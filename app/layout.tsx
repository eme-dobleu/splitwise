import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Divisor de Gastos",
  description: "Divide gastos entre amigos y familia fácilmente",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
