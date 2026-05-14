"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const rituals = [
    {
        slug: "burn-letter",
        title: "Письмо обидчику без отправки",
        description: "Напишите всё, что хотели бы высказать тому, кто вас ранил. Затем сожгите это письмо и отпустите.",
    },
    {
        slug: "tear-pass",
        title: "Символическое увольнение",
        description: "Разорвите виртуальный контракт — освободитесь от груза токсичной работы.",
    },
];

// Варианты для контейнера (stagger-эффект)
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.15,
        },
    },
};

// Варианты для каждой карточки
const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
            ease: "easeOut",
        },
    },
} satisfies Variants; // <-- исправление ошибки типа

export default function RitualsPage() {
    return (
        <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
            <h1 className="text-2xl font-bold text-white mb-3">
                Ритуалы отпускания
            </h1>
            <p className="text-gray-300/80 mb-8">
                Символические действия, помогающие завершить травмирующий опыт. Никакие данные не сохраняются — всё происходит только в вашем браузере.
            </p>

            <motion.div
                className="grid gap-6 md:grid-cols-2"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {rituals.map((ritual) => (
                    <motion.div
                        key={ritual.slug}
                        variants={cardVariants}
                        whileHover={{
                            scale: 1.03,
                            borderColor: "rgba(255,255,255,0.5)",
                            backgroundColor: "rgba(0,0,0,0.3)",
                            transition: { duration: 0.2 },
                        }}
                        className="h-full"
                    >
                        <Link href={`/rituals/${ritual.slug}`} className="h-full">
                            <Card className="h-full bg-black/20 backdrop-blur-md border border-white/30 text-white shadow-xl cursor-pointer">
                                <CardHeader>
                                    <CardTitle className="text-white">{ritual.title}</CardTitle>
                                    <CardDescription className="text-gray-400">
                                        {ritual.description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <span className="text-sm text-blue-300 group-hover:text-blue-200 transition-colors">
                                        Начать ритуал →
                                    </span>
                                </CardContent>
                            </Card>
                        </Link>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
}