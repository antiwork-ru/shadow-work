import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <section className="container grid items-center gap-6 pb-8 pt-6 md:py-10">
      <div className="flex max-w-[980px] flex-col items-start gap-2">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tighter md:text-4xl text-white-text">
          Здесь ваша боль станет тише
        </h1>
        <p className="max-w-[700px] text-lg text-white-text">
          Анонимное пространство для тех, кого ранила работа.
          Расскажите о несправедливости, обесценивании, газлайтинге — и узнайте, что вы не одиноки.
        </p>
      </div>
      <div className="flex gap-4 text-white-text">
        <Link href="/confess">
          <Button variant="default" size="lg">Поделиться анонимно</Button>
        </Link>
        <Link href="/circle">
          <Button variant="default" size="lg">Посмотреть круг поддержки</Button>
        </Link>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Исповедь</CardTitle>
            <CardDescription>Опишите ситуацию, которая вас мучает.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Никто не узнает, кто вы. Всё шифруется и остаётся тайной.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Круг историй</CardTitle>
            <CardDescription>Узнайте похожие переживания других.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Анонимные исповеди людей с такой же болью — чтобы вы почувствовали поддержку.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ритуалы отпускания</CardTitle>
            <CardDescription>Символические действия для освобождения.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Письмо обидчику без отправки, виртуальное сжигание пропуска и другие практики.</p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}