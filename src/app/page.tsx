"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import BlackHoleBackground from "@/components/BlackHoleBackground";

export default function Home() {
  return (
    <>
      <BlackHoleBackground />
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="container relative z-10 grid items-center gap-4 pb-8 pt-4 md:gap-6 md:py-10 px-4 sm:px-6"
      >
        <div className="flex max-w-[980px] flex-col items-start gap-2">
          <h1 className="text-2xl font-extrabold leading-tight tracking-tighter sm:text-3xl md:text-5xl text-white drop-shadow-lg">
            Здесь ваша боль будет услышана
          </h1>
          <p className="max-w-[700px] text-base text-white/90 drop-shadow sm:text-lg">
            Анонимное пространство для тех, кого ранила работа. Расскажите о несправедливости, обесценивании, газлайтинге — и узнайте, что вы не одиноки.
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-4">

          <Link href="/confess" className="w-56 sm:w-64">
            <Button variant="default" size="lg" className="w-full bg-black text-white hover:bg-white">
              Поделиться анонимно
            </Button>
          </Link>

          <Link href="/circle" className="w-56 sm:w-64">
            <Button variant="default" size="lg" className="w-full bg-black text-white hover:bg-white">
              Окружить себя поддержкой
            </Button>
          </Link>

          <Link href="/rituals" className="w-56 sm:w-64">
            <Button variant="default" size="lg" className="w-full bg-black text-white hover:bg-white">
              Совершить ритуал
            </Button>
          </Link>

        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl text-black">
            <CardHeader>
              <CardTitle>Исповедь</CardTitle>
              <CardDescription className="text-gray-700">Опишите ситуацию, которая вас мучает.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Никто не узнает, кто вы. Всё шифруется и остаётся тайной.</p>
            </CardContent>
          </Card>

          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl text-black">
            <CardHeader>
              <CardTitle>Круг историй</CardTitle>
              <CardDescription className="text-gray-700">Узнайте похожие переживания других.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Анонимные исповеди людей с такой же болью: вы не одиноки.</p>
            </CardContent>
          </Card>

          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl text-black">
            <CardHeader>
              <CardTitle>Ритуалы отпускания</CardTitle>
              <CardDescription className="text-gray-700">Символические действия для освобождения.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">Письмо обидчику без отправки, виртуальное сжигание контракта и другие практики.</p>
            </CardContent>
          </Card>
        </div>
      </motion.section>
    </>
  );
}