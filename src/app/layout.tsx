// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";

export const metadata: Metadata = {
  title: "Теневая терапия",
  description: "Анонимная коллективная исповедь о трудовых травмах",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
        <Nav />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6">
          {children}
        </main>
        <footer className="border-t border-border/40 py-6 text-center text-sm text-muted-foreground">
          © Теневая терапия. Никаких данных. Полная анонимность.
        </footer>
      </body>
    </html>
  );
}