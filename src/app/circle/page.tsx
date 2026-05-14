"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";

interface Story {
    id: string;
    content: string;
    traumaType: string | null;
    authorName?: string | null;
    hugs: number;
    createdAt: string;
}

// Функция правильного склонения слова "объятие"
function pluralizeHugs(count: number): string {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return "объятие";
    if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return "объятия";
    return "объятий";
}

export default function CirclePage() {
    const [stories, setStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);
    const [huggedStories, setHuggedStories] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetch("/api/circle")
            .then((res) => res.json())
            .then((data) => setStories(data))
            .finally(() => setLoading(false));

        const savedHugs = localStorage.getItem("huggedStories");
        if (savedHugs) {
            try {
                setHuggedStories(new Set(JSON.parse(savedHugs)));
            } catch (e) {
                console.error("Failed to parse hugged stories", e);
            }
        }
    }, []);

    const handleHug = async (storyId: string) => {
        if (huggedStories.has(storyId)) return;

        try {
            const res = await fetch("/api/circle/hug", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ storyId }),
            });

            if (res.ok) {
                const data = await res.json();
                setStories((prev) =>
                    prev.map((story) =>
                        story.id === storyId ? { ...story, hugs: data.hugs } : story
                    )
                );
                const updatedHugs = new Set(huggedStories);
                updatedHugs.add(storyId);
                setHuggedStories(updatedHugs);
                localStorage.setItem("huggedStories", JSON.stringify([...updatedHugs]));
            }
        } catch (err) {
            console.error("Failed to hug:", err);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <h1 className="text-2xl font-bold text-white mb-3">
                    Круг поддержки
                </h1>
                <p className="text-gray-300/80 mb-8">
                    Анонимные истории людей, переживших похожее. Чтобы поддержать автора,
                    нажмите «Обнять» — ваше участие ценно и полностью анонимно.
                </p>
            </motion.div>

            {loading && (
                <p className="text-center text-gray-400">Загрузка...</p>
            )}

            <div className="grid gap-6">
                <AnimatePresence>
                    {stories.map((story, index) => (
                        <motion.div
                            key={story.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.3 }}
                        >
                            <Card className="bg-black/20 backdrop-blur-md border border-white/30 text-white shadow-xl hover:bg-black/30 transition-all">
                                <CardHeader>
                                    <div className="flex items-center space-x-4">
                                        <Avatar className="border border-white/20">
                                            <AvatarFallback className="bg-white/10 text-white">
                                                🕊️
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <CardTitle className="text-base text-white">
                                                {story.authorName || 'Аноним'}
                                            </CardTitle>
                                            <p className="text-xs text-gray-400">
                                                {story.traumaType || "Другое"}
                                            </p>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="italic text-gray-200 leading-relaxed">
                                        «{story.content}»
                                    </p>
                                    <Separator className="my-4 bg-white/10" />
                                    <div className="flex items-center justify-between text-sm text-gray-300">
                                        <div className="flex items-center gap-3">
                                            <motion.button
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleHug(story.id)}
                                                disabled={huggedStories.has(story.id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                            >
                                                <Heart className="h-4 w-4 text-red-400" />
                                                <span className="font-medium">
                                                    {story.hugs} {pluralizeHugs(story.hugs)}
                                                </span>
                                            </motion.button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}