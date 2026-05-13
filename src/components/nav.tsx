// src/components/nav.tsx
import Link from "next/link";
import { Feather } from "lucide-react";

export function Nav() {
    return (
        <header className="sticky top-0 z-50 w-full bg-white text-black border-b border-black shadow-sm">
            <div className="max-w-4xl mx-auto flex h-14 items-center justify-between px-4">
                <Link href="/" className="flex items-center space-x-2 group">
                    <Feather className="h-5 w-5 text-gray-600 group-hover:text-black transition-colors" />
                    <span className="font-bold tracking-tight">Теневая</span>
                </Link>
                <nav className="flex items-center space-x-6 text-sm font-medium">
                    <Link href="/confess" className="text-gray-600 hover:text-black transition-colors">
                        Исповедь
                    </Link>
                    <Link href="/circle" className="text-gray-600 hover:text-black transition-colors">
                        Круг
                    </Link>
                    <Link href="/rituals" className="text-gray-600 hover:text-black transition-colors">
                        Ритуалы
                    </Link>
                </nav>
            </div>
        </header>
    );
}