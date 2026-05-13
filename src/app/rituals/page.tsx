import Link from "next/link";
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
        description: "Разорвите виртуальный пропуск — освободитесь от груза токсичной работы.",
    },
];

export default function RitualsPage() {
    return (
        <div className="max-w-3xl py-10 text-white-text">
            <h1 className="text-2xl font-bold mb-6">Ритуалы отпускания</h1>
            <p className="text-muted-foreground mb-8 text-white-text">
                Символические действия, помогающие завершить травмирующий опыт. Никакие данные не сохраняются — всё происходит только в вашем браузере.
            </p>
            <div className="grid gap-6 md:grid-cols-2">
                {rituals.map((ritual) => (
                    <Link key={ritual.slug} href={`/rituals/${ritual.slug}`}>
                        <Card className="h-full transition-colors hover:bg-muted/50 cursor-pointer">
                            <CardHeader>
                                <CardTitle>{ritual.title}</CardTitle>
                                <CardDescription>{ritual.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <span className="text-sm text-primary">Начать ритуал →</span>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}