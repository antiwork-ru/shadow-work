"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { encrypt, generateSessionKey } from "@/lib/crypto";
import { motion, AnimatePresence } from "framer-motion";
import { TRAUMA_INFO } from "@/lib/trauma-info";

export default function ConfessPage() {
    const [text, setText] = useState("");
    const [isShared, setIsShared] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [sessionKey, setSessionKey] = useState<Uint8Array | null>(null);

    const [authorName, setAuthorName] = useState("");
    const [classifiedType, setClassifiedType] = useState<{
        type: string;
        label: string;
        confidence: number;
    } | null>(null);
    const [isClassifying, setIsClassifying] = useState(false);


    useEffect(() => {
        fetch("/api/session", { method: "POST" }).catch(console.error);
        if (!isShared) {
            const key = generateSessionKey();
            sessionStorage.setItem("confessionKey", key.toString());
            setSessionKey(key);
        } else {
            sessionStorage.removeItem("confessionKey");
            setSessionKey(null);
        }
    }, [isShared]);

    useEffect(() => {
        setClassifiedType(null);
    }, [text]);

    const handleClassify = async () => {
        if (!text.trim() || isClassifying) return;
        setIsClassifying(true);
        try {
            const response = await fetch('/api/classify/v2', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });
            if (!response.ok) throw new Error("Ошибка классификации");
            const data = await response.json();
            setClassifiedType({
                type: data.type || data.label,
                label: data.label,
                confidence: data.score,
            });
        } catch (error) {
            console.error("Ошибка классификации:", error);
            setClassifiedType(null);
        } finally {
            setIsClassifying(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;

        const traumaType = classifiedType?.type || 'not_determined';
        const author = authorName.trim() || null;

        let payload: any = {};

        if (isShared) {
            payload = { mode: "shared", content: text, traumaType, authorName: author };
        } else {
            const key = sessionKey || generateSessionKey();
            const { encrypted, nonce } = encrypt(text, key);
            payload = {
                mode: "private",
                encryptedData: encrypted,
                nonce,
                traumaType,
                authorName: author,
            };
        }

        try {
            const res = await fetch("/api/confessions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                setSubmitted(true);
                setText("");
            } else {
                console.error("Ошибка отправки");
            }
        } catch (err) {
            console.error("Сетевая ошибка:", err);
        }
    };

    // Анимация для всей страницы при монтировании
    const pageVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    };

    const contentVariants = {
        hidden: { opacity: 0, scale: 0.98 },
        visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
        exit: { opacity: 0, scale: 0.96, transition: { duration: 0.2 } },
    };

    return (
        <motion.div
            className="max-w-2xl mx-auto px-4 py-12"
            initial="hidden"
            animate="visible"
            variants={pageVariants}
        >
            <AnimatePresence mode="wait">
                {!submitted ? (
                    <motion.div
                        key="form"
                        variants={contentVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <Card className="bg-black/20 backdrop-blur-md border border-white/30 text-white shadow-xl">
                            <CardHeader>
                                <CardTitle className="text-white">Анонимная исповедь</CardTitle>
                                <CardDescription className="text-gray-400">
                                    Опишите ситуацию, которая причинила боль на работе.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit}>
                                    <div className="grid gap-4">
                                        <Textarea
                                            placeholder="Ваше имя (необязательно)"
                                            value={authorName}
                                            onChange={(e) => setAuthorName(e.target.value)}
                                            className="bg-black/40 border-white/20 text-white placeholder:text-gray-400 focus-visible:ring-white/30"
                                        />
                                        <Textarea
                                            placeholder="Меня постоянно перебивают на совещаниях, мои идеи присваивают, я чувствую себя пустым местом..."
                                            className="min-h-[200px] bg-black/40 border-white/20 text-white placeholder:text-gray-400 focus-visible:ring-white/30"
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                        />

                                        <div className="flex items-center gap-3">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleClassify}
                                                disabled={!text.trim() || isClassifying}
                                                className="border-white/20 text-gray-200 hover:bg-white/10 hover:text-white transition-colors"
                                            >
                                                {isClassifying ? "Определяем..." : "Узнать тип травмы"}
                                            </Button>
                                            {classifiedType && (
                                                <span className="text-sm text-gray-300">
                                                    Тип: <strong className="text-white">{classifiedType.label}</strong>{" "}
                                                    (уверенность {Math.round(classifiedType.confidence * 100)}%)
                                                </span>
                                            )}
                                            {classifiedType && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -8 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="p-4 bg-muted/30 rounded-lg border border-border/30 text-sm text-gray-300"
                                                >
                                                    {TRAUMA_INFO[classifiedType.type] || TRAUMA_INFO.other}
                                                </motion.div>
                                            )}


                                        </div>



                                        <div className="flex items-center space-x-2">
                                            <Switch
                                                id="share-mode"
                                                checked={isShared}
                                                onCheckedChange={setIsShared}
                                                className="data-[state=checked]:bg-gray-300 data-[state=checked]:border-gray-300"
                                            />
                                            <Label htmlFor="share-mode" className="text-sm text-gray-200">
                                                Поделиться этой историей с Кругом поддержки (анонимно)
                                            </Label>
                                        </div>

                                        {isShared && (
                                            <p className="text-xs text-amber-300">
                                                Текст будет сохранён открыто, но без связи с вами. Сервер сможет его прочитать, но мы никому не скажем, кто вы.
                                            </p>
                                        )}
                                        {!isShared && (
                                            <p className="text-xs text-gray-400">
                                                Данные будут зашифрованы в вашем браузере, сервер получит только бессмысленный код.
                                            </p>
                                        )}

                                        <Button
                                            type="submit"
                                            className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
                                        >
                                            Отправить анонимно
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </motion.div>
                ) : (
                    <motion.div
                        key="success"
                        variants={contentVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        className="text-center text-white"
                    >
                        <h2 className="text-2xl font-bold">Ваша исповедь принята</h2>
                        <p className="text-gray-300 mt-2">
                            {isShared
                                ? "Спасибо, что поделились с Кругом. Теперь другие увидят вашу историю и почувствуют поддержку."
                                : "Ваша запись зашифрована. Ключ удалится при закрытии вкладки, расшифровать её будет невозможно. Словно выбросили письмо в море."}
                        </p>
                        <div className="mt-6 flex justify-center gap-4">
                            <Button
                                variant="outline"
                                onClick={() => setSubmitted(false)}
                                className="border-white/20 bg-white/5 text-white hover:bg-white/10 transition-colors"
                            >
                                Написать ещё
                            </Button>
                            {isShared && (
                                <Button
                                    onClick={() => (window.location.href = "/circle")}
                                    className="bg-white/10 hover:bg-white/20 text-white"
                                >
                                    Перейти в Круг
                                </Button>
                            )}
                            {!isShared && (
                                <Button
                                    onClick={() => (window.location.href = "/rituals")}
                                    className="bg-white/10 hover:bg-white/20 text-white"
                                >
                                    Выполнить ритуал отпускания
                                </Button>
                            )}
                        </div>
                    </motion.div>
                )
                }
            </AnimatePresence >
        </motion.div >
    );
}