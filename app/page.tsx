"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import AnimatedBackground from "@/components/AnimatedBackground";
import FortuneForm from "@/components/FortuneForm";
import { trackEvent } from "@/components/GoogleAnalytics";
import { UserInput } from "@/lib/types";

const EMPTY_INPUT: UserInput = {
  name: "",
  year: "",
  month: "",
  day: "",
  time: "",
  birthplace: "",
  gender: "",
};

export default function Home() {
  const [input, setInput] = useState<UserInput>(EMPTY_INPUT);
  const router = useRouter();

  const handleSubmit = () => {
    trackEvent("start_diagnosis");
    const params = new URLSearchParams({
      name: input.name,
      year: input.year,
      month: input.month,
      day: input.day,
      time: input.time,
      birthplace: input.birthplace,
      gender: input.gender,
    });
    router.push(`/result?${params.toString()}`);
  };

  return (
    <>
      <AnimatedBackground />
      <main className="relative z-10 min-h-screen">
        {/* Hero */}
        <header className="pt-20 pb-12 px-4 text-center">
          <p className="text-violet-400 tracking-[0.4em] text-xs mb-4 font-medium uppercase">
            Four Pillars of Destiny · AI
          </p>
          <div className="flex justify-center mb-4 logo-glow">
            <Image
              src="/logo.png"
              alt="uranAI"
              width={240}
              height={90}
              priority
              style={{
                filter: "invert(1) hue-rotate(180deg) brightness(2) saturate(1.2)",
                height: "auto",
              }}
            />
          </div>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
            四柱推命 × AI で、あなたの命式を
            <br />
            23項目にわたって詳しく分析します
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-violet-500/50" />
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-violet-500/50" />
          </div>
        </header>

        {/* Form */}
        <section className="max-w-lg mx-auto px-4 pb-20">
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50">
            <h2 className="text-amber-300 font-semibold text-base mb-5 text-center tracking-wide">
              あなたの情報を入力
            </h2>
            <FortuneForm
              input={input}
              onChange={setInput}
              onSubmit={handleSubmit}
              loading={false}
            />
          </div>
        </section>

        <footer className="text-center pb-10 text-slate-600 text-xs space-y-2">
          <div className="flex justify-center gap-4">
            <a href="/tokushoho" className="hover:text-slate-400 transition-colors">特定商取引法に基づく表記</a>
            <a href="/privacy" className="hover:text-slate-400 transition-colors">プライバシーポリシー</a>
          </div>
          <p>© 2026 uranAI — 四柱推命 AI診断</p>
        </footer>
      </main>
    </>
  );
}
