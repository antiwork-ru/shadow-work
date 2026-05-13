"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";

export default function TearPassPage() {
    const [torn, setTorn] = useState(false);

    return (
        <div className="container max-w-2xl py-10">
            <Card className="border-border/40">
                <CardHeader>
                    <CardTitle>Символическое увольнение</CardTitle>
                    <CardDescription>
                        Разорвите виртуальный пропуск — освободитесь от токсичной работы.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                    <div className="relative w-full max-w-xs h-48 flex items-center justify-center">
                        <AnimatePresence>
                            {!torn ? (
                                <motion.div
                                    key="full-pass"
                                    className="bg-card border-2 border-primary rounded-xl p-6 text-center w-full h-full flex flex-col items-center justify-center shadow-lg"
                                    initial={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                >
                                    <div className="text-lg font-extrabold tracking-widest mb-2">ПРОПУСК</div>
                                    <div className="text-4xl mb-2">🏢</div>
                                    <div className="text-xs text-muted-foreground">Токсичная корпорация</div>
                                    <div className="text-xs">Сотрудник: Вы</div>
                                </motion.div>
                            ) : (
                                <div className="relative w-full h-full">
                                    {/* Левая часть */}
                                    <motion.div
                                        className="absolute left-0 top-0 w-1/2 h-full bg-card border-t-2 border-l-2 border-b-2 border-primary rounded-l-xl p-4 flex flex-col items-start justify-center shadow-lg"
                                        initial={{ x: 0, rotate: 0, opacity: 1 }}
                                        animate={{ x: -70, rotate: -12, opacity: 0.7 }}
                                        transition={{ duration: 0.7, ease: "easeInOut" }}
                                    >
                                        <div className="text-lg font-bold">ПРО-</div>
                                        <div className="text-4xl">🏢</div>
                                    </motion.div>
                                    {/* Правая часть */}
                                    <motion.div
                                        className="absolute right-0 top-0 w-1/2 h-full bg-card border-t-2 border-r-2 border-b-2 border-primary rounded-r-xl p-4 flex flex-col items-end justify-center shadow-lg"
                                        initial={{ x: 0, rotate: 0, opacity: 1 }}
                                        animate={{ x: 70, rotate: 12, opacity: 0.7 }}
                                        transition={{ duration: 0.7, ease: "easeInOut" }}
                                    >
                                        <div className="text-lg font-bold">ПУСК</div>
                                        <div className="text-4xl"> </div>
                                    </motion.div>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>

                    {!torn ? (
                        <Button onClick={() => setTorn(true)} size="lg">
                            Разорвать пропуск
                        </Button>
                    ) : (
                        <motion.div
                            className="text-center space-y-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                        >
                            <p className="text-muted-foreground">
                                Пропуск разорван. Вы больше не принадлежите этому месту.
                            </p>
                            <div className="flex gap-4 justify-center">
                                <Button variant="outline" onClick={() => setTorn(false)}>
                                    Разорвать снова
                                </Button>
                                <Link href="/rituals">
                                    <Button variant="ghost">Другие ритуалы</Button>
                                </Link>
                            </div>
                        </motion.div>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                        Просто анимация — никакие данные не собираются.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}