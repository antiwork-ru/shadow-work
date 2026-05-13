"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { encrypt, generateSessionKey } from "@/lib/crypto";

export default function ConfessPage() {
    const [text, setText] = useState("");
    const [isShared, setIsShared] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [sessionKey, setSessionKey] = useState<Uint8Array | null>(null);

    // Состояния для ручной классификации
    const [classifiedType, setClassifiedType] = useState<{
        type: string;
        label: string;
        confidence: number;
    } | null>(null);
    const [isClassifying, setIsClassifying] = useState(false);

    // Инициализация сессии и ключа шифрования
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

    // Сброс классификации при изменении текста
    useEffect(() => {
        setClassifiedType(null);
    }, [text]);

    const handleClassify = async () => {
        if (!text.trim() || isClassifying) return;
        setIsClassifying(true);
        try {
            const response = await fetch('/api/classify/v2', { // было /api/classify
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

        const traumaType = classifiedType?.type || "unknown";

        let payload: any = {};

        if (isShared) {
            payload = { mode: "shared", content: text, traumaType };
        } else {
            const key = sessionKey || generateSessionKey();
            const { encrypted, nonce } = encrypt(text, key);
            payload = {
                mode: "private",
                encryptedData: encrypted,
                nonce,
                traumaType,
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

    if (submitted) {
        return (
            <div className="container max-w-2xl py-10 text-center">
                <h2 className="text-2xl font-bold">Ваша исповедь принята</h2>
                <p className="text-muted-foreground mt-2">
                    {isShared
                        ? "Спасибо, что поделились с Кругом. Теперь другие увидят вашу историю и почувствуют поддержку."
                        : "Ваша запись зашифрована. Ключ удалится при закрытии вкладки, расшифровать её будет невозможно. Словно выбросили письмо в море."}
                </p>
                <div className="mt-6 flex justify-center gap-4">
                    <Button variant="outline" onClick={() => setSubmitted(false)}>
                        Написать ещё
                    </Button>
                    {isShared && (
                        <Button onClick={() => (window.location.href = "/circle")}>
                            Перейти в Круг
                        </Button>
                    )}
                    {!isShared && (
                        <Button onClick={() => (window.location.href = "/rituals")}>
                            Выполнить ритуал отпускания
                        </Button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <Card className="border-border/40">
                <CardHeader>
                    <CardTitle>Анонимная исповедь</CardTitle>
                    <CardDescription>
                        Опишите ситуацию, которая причинила боль на работе. Никаких имён, компаний.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-4">
                            <Textarea
                                placeholder="Меня постоянно перебивают на совещаниях, мои идеи присваивают, я чувствую себя пустым местом..."
                                className="min-h-[200px]"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />

                            {/* Ручная классификация */}
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleClassify}
                                    disabled={!text.trim() || isClassifying}
                                >
                                    {isClassifying ? "Определяем..." : "Узнать тип травмы"}
                                </Button>
                                {classifiedType && (
                                    <span className="text-sm text-muted-foreground">
                                        Тип: <strong>{classifiedType.label}</strong>{" "}
                                        (уверенность {Math.round(classifiedType.confidence * 100)}%)
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="share-mode"
                                    checked={isShared}
                                    onCheckedChange={setIsShared}
                                />
                                <Label htmlFor="share-mode" className="text-sm">
                                    Поделиться этой историей с Кругом поддержки (анонимно)
                                </Label>
                            </div>

                            {isShared && (
                                <p className="text-xs text-muted-foreground text-amber-500">
                                    Текст будет сохранён открыто, но без связи с вами. Сервер сможет
                                    его прочитать, но мы никому не скажем, кто вы.
                                </p>
                            )}
                            {!isShared && (
                                <p className="text-xs text-muted-foreground">
                                    Данные будут зашифрованы в вашем браузере, сервер получит только
                                    бессмысленный код.
                                </p>
                            )}

                            <Button type="submit" className="w-full">
                                Отправить анонимно
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}