"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { ScrollText } from "lucide-react";

export default function TearContractPage() {
    const [step, setStep] = useState<"form" | "tearing" | "done">("form");
    const [contractWith, setContractWith] = useState("");
    const [feeling, setFeeling] = useState("");
    const [shreds, setShreds] = useState<
        { id: number; x: number; y: number; rotation: number; scale: number }[]
    >([]);

    const handleTear = () => {
        if (!contractWith.trim()) return;
        // Генерируем клочки бумаги
        const newShreds = Array.from({ length: 14 }, (_, i) => ({
            id: i,
            x: (Math.random() - 0.5) * 120,
            y: (Math.random() - 0.5) * 120,
            rotation: Math.random() * 360,
            scale: 0.5 + Math.random() * 0.5,
        }));
        setShreds(newShreds);
        setStep("tearing");

        setTimeout(() => {
            setStep("done");
        }, 3000);
    };

    const resetRitual = () => {
        setContractWith("");
        setFeeling("");
        setShreds([]);
        setStep("form");
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-12">
            <Card className="bg-black/20 backdrop-blur-md border border-white/30 text-white shadow-xl">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <ScrollText className="h-5 w-5 text-gray-300" />
                        Разорвать контракт
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                        Разорвите виртуальный контракт — освободитесь от токсичной работы.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                    {step === "form" && (
                        <motion.div
                            className="w-full space-y-5"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div>
                                <label className="text-sm text-gray-300 mb-1 block">
                                    Название компании
                                </label>
                                <Input
                                    placeholder="Токсичная корпорация"
                                    value={contractWith}
                                    onChange={(e) => setContractWith(e.target.value)}
                                    className="bg-black/40 border-white/20 text-white placeholder:text-gray-500 focus-visible:ring-white/30"
                                />
                            </div>
                            <div>
                                <label className="text-sm text-gray-300 mb-1 block">
                                    Что вы чувствуете к этому месту? (одной фразой)
                                </label>
                                <Input
                                    placeholder="Глубокое презрение"
                                    value={feeling}
                                    onChange={(e) => setFeeling(e.target.value)}
                                    className="bg-black/40 border-white/20 text-white placeholder:text-gray-500 focus-visible:ring-white/30"
                                />
                            </div>

                            <Button
                                onClick={handleTear}
                                disabled={!contractWith.trim()}
                                className="w-full border-red-400/50 text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-colors"
                            >
                                Разорвать контракт
                            </Button>
                        </motion.div>
                    )}

                    {/* Анимация разрыва */}
                    <AnimatePresence>
                        {step === "tearing" && (
                            <motion.div
                                className="relative w-full max-w-xs h-56 flex items-center justify-center"
                                initial={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <div className="relative w-full h-full">
                                    {/* Левая половина контракта */}
                                    <motion.div
                                        className="absolute left-0 top-0 w-1/2 h-full bg-black/60 border border-white/20 rounded-l-lg p-4 flex flex-col justify-between shadow-lg backdrop-blur-sm"
                                        initial={{ x: 0, rotate: 0, opacity: 1 }}
                                        animate={{ x: -80, rotate: -15, opacity: 0 }}
                                        transition={{ duration: 3.2, ease: "easeInOut" }}
                                    >
                                        <div>
                                            <ScrollText className="h-4 w-4 text-gray-400 mb-2" />
                                            <div className="text-xs text-gray-300 leading-relaxed">
                                                Контракт с
                                                <br />
                                                <span className="font-semibold text-white">
                                                    {contractWith.slice(0, 12)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-[10px] text-gray-500">Подпись: _______</div>
                                    </motion.div>

                                    {/* Правая половина */}
                                    <motion.div
                                        className="absolute right-0 top-0 w-1/2 h-full bg-black/60 border border-white/20 rounded-r-lg p-4 flex flex-col justify-between shadow-lg backdrop-blur-sm"
                                        initial={{ x: 0, rotate: 0, opacity: 1 }}
                                        animate={{ x: 80, rotate: 15, opacity: 0 }}
                                        transition={{ duration: 3.2, ease: "easeInOut" }}
                                    >
                                        <div className="self-end text-right">
                                            <div className="text-[10px] text-gray-500 mb-2">Дата: ______</div>
                                            <div className="text-xs text-gray-400">Рабство</div>
                                            <div className="text-[10px] text-gray-500">... до конца жизни</div>
                                        </div>
                                        <div className="text-[10px] text-gray-500 self-end">Подпись</div>
                                    </motion.div>

                                    {/* Клочки бумаги */}
                                    {shreds.map((s) => (
                                        <motion.div
                                            key={s.id}
                                            className="absolute z-20 w-3 h-4 bg-gray-200/90 rounded-sm"
                                            style={{
                                                left: "calc(50% + 3px)",
                                                top: "calc(50% - 5px)",
                                            }}
                                            animate={{
                                                opacity: [1, 1, 0],
                                                x: s.x,
                                                y: s.y,
                                                rotate: s.rotation,
                                                scale: [1, s.scale],
                                            }}
                                            transition={{
                                                duration: 1.8,
                                                ease: "easeOut",
                                            }}
                                        />
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {step === "done" && (
                        <motion.div
                            className="text-center space-y-5"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 border border-white/20">
                                <ScrollText className="h-6 w-6 text-gray-300" />
                            </div>
                            <h2 className="text-xl font-bold text-white">Контракт разорван. Вы свободны.</h2>
                            <p className="text-gray-300 max-w-md mx-auto">
                                {feeling
                                    ? `Вы сказали: «${feeling}». Теперь это в прошлом.`
                                    : "Больше никаких обязательств, которые тянут вниз."}
                            </p>
                            <div className="flex gap-3 justify-center flex-wrap">
                                <Button
                                    variant="outline"
                                    onClick={resetRitual}
                                    className="border-white/20 bg-white/5 text-white hover:bg-white/10 transition-colors"
                                >
                                    Разорвать другой контракт
                                </Button>
                                <Link href="/rituals">
                                    <Button
                                        variant="ghost"
                                        className="text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                                    >
                                        К другим ритуалам
                                    </Button>
                                </Link>
                            </div>
                        </motion.div>
                    )}

                    <p className="text-xs text-gray-400 mt-2">
                        Всё происходит локально. Никакие данные не отправляются.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}