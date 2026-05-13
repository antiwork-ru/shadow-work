"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";

export default function BurnLetterPage() {
    const [letter, setLetter] = useState("");
    const [isBurning, setIsBurning] = useState(false);
    const [done, setDone] = useState(false);

    const handleBurn = () => {
        if (!letter.trim()) return;
        setIsBurning(true);
        setTimeout(() => {
            setIsBurning(false);
            setDone(true);
            setLetter("");
        }, 2500);
    };

    if (done) {
        return (
            <div className="container max-w-2xl py-10 text-center text-white-text">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="text-2xl font-bold ">Письмо обратилось в пепел</h2>
                    <p className="text-muted-foreground mt-2 text-white-text">
                        Всё, что вы написали, исчезло. Оставьте эту боль здесь и сделайте вдох.
                    </p>
                    <div className="mt-6 flex justify-center gap-4">
                        <Button variant="outline" onClick={() => setDone(false)}>
                            Написать ещё
                        </Button>
                        <Link href="/rituals">
                            <Button variant="ghost">К другим ритуалам</Button>
                        </Link>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="container max-w-2xl py-10">
            <Card className="border-border/40">
                <CardHeader>
                    <CardTitle>Письмо обидчику</CardTitle>
                    <CardDescription>
                        Выскажите всё, что накипело. Это письмо никто никогда не прочтёт.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="relative">
                        <AnimatePresence>
                            {isBurning && (
                                <>
                                    {/* Огненный градиент */}
                                    <motion.div
                                        className="absolute inset-0 z-10 bg-gradient-to-t from-orange-500/60 via-red-500/30 to-transparent rounded-md"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: [0, 1, 0.8, 0] }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 2.5, times: [0, 0.2, 0.6, 1] }}
                                    />
                                    {/* Искры */}
                                    {[...Array(20)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            className="absolute z-20 w-1.5 h-1.5 bg-yellow-300 rounded-full"
                                            initial={{
                                                opacity: 0,
                                                left: `${Math.random() * 100}%`,
                                                top: `${Math.random() * 100}%`,
                                            }}
                                            animate={{
                                                opacity: [0, 0.8, 0],
                                                y: [0, -40 - Math.random() * 60],
                                                x: [0, (Math.random() - 0.5) * 40],
                                            }}
                                            exit={{ opacity: 0 }}
                                            transition={{
                                                duration: 1 + Math.random() * 1.5,
                                                delay: Math.random() * 0.8,
                                            }}
                                        />
                                    ))}
                                </>
                            )}
                        </AnimatePresence>
                        <Textarea
                            placeholder="Дорогой(ая) ..., я хочу сказать тебе..."
                            className="min-h-[200px]"
                            value={letter}
                            onChange={(e) => setLetter(e.target.value)}
                            disabled={isBurning}
                        />
                    </div>
                    <Button
                        onClick={handleBurn}
                        className="w-full mt-4"
                        disabled={!letter.trim() || isBurning}
                    >
                        {isBurning ? "Горит..." : "Сжечь письмо"}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                        После нажатия письмо исчезнет навсегда. Никакие данные не сохраняются.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}