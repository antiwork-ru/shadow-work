"use client";

import { usePathname } from "next/navigation";
import BlackHoleBackground from "./BlackHoleBackground";
import StarfieldBackground from "./StarfieldBackground";

export default function BackgroundSelector() {
    const pathname = usePathname();
    // На главной показываем дыру, на остальных — только звёзды
    const isHome = pathname === "/";

    return isHome ? <BlackHoleBackground /> : <StarfieldBackground />;
}