"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface Story {
    id: string;
    content: string;
    traumaType: string | null;
    hugs: number;
    createdAt: string;
}

export default function CirclePage() {
    const [stories, setStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);
    // Отслеживаем, какие истории уже «обняли» в этой сессии
    const [huggedStories, setHuggedStories] = useState<Set<string>>(new Set());

    useEffect(() => {
        // Загружаем список историй
        fetch("/api/circle")
            .then((res) => res.json())
            .then((data) => setStories(data))
            .finally(() => setLoading(false));

        // Загружаем список «обнятых» историй из localStorage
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
        if (huggedStories.has(storyId)) return; // Уже обнимали

        try {
            const res = await fetch("/api/circle/hug", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ storyId }),
            });

            if (res.ok) {
                const data = await res.json();
                // Обновляем счетчик в интерфейсе
                setStories((prev) =>
                    prev.map((story) =>
                        story.id === storyId ? { ...story, hugs: data.hugs } : story
                    )
                );
                // Сохраняем факт «объятия» в состоянии и localStorage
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
        <div className="max-w-3xl mx-auto space-y-6 text-white-text">
            <h1 className="text-2xl font-bold mb-6">Круг поддержки</h1>
            <p className="text-muted-foreground mb-8 text-white-text">
                Анонимные истории людей, переживших похожее. Чтобы поддержать автора, нажмите «Обнять» — ваше участие ценно и полностью анонимно.
            </p>
            {loading && <p className="text-center">Загрузка...</p>}
            <div className="grid gap-6">
                {stories.map((story) => (
                    <Card key={story.id} className="bg-card/50">
                        <CardHeader>
                            <div className="flex items-center space-x-4">
                                <Avatar>
                                    <AvatarFallback>🕊️</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-base">Анонимный участник</CardTitle>
                                    <p className="text-xs text-muted-foreground">{story.traumaType || "Другое"}</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="italic">«{story.content}»</p>
                            <Separator className="my-4" />
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => handleHug(story.id)}
                                        disabled={huggedStories.has(story.id)}
                                        className="p-2 rounded-full hover:bg-muted disabled:opacity-50 disabled:cursor-default"
                                    >
                                        🤗
                                    </motion.button>
                                    <span>{story.hugs} объятий</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}