// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import BackgroundSelector from "@/components/BackgroundSelector";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Я исповедуюсь",
  description: "Анонимная коллективная исповедь о трудовых травмах",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans min-h-screen bg-background antialiased flex flex-col`}>
        <BackgroundSelector />
        <Nav />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6">
          {children}
        </main>
        <footer className="border-t border-border/40 py-6 text-center text-sm text-muted-foreground">
          © Я исповедуюсь. Никаких данных. Полная анонимность.
        </footer>
      </body>
    </html>
  );
}