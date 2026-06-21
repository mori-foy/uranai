"use client";

import { useRef, useState } from "react";
import AnimatedBackground from "@/components/AnimatedBackground";
import FortuneForm from "@/components/FortuneForm";
import FortuneResult from "@/components/FortuneResult";
import { FortuneItem, UserInput } from "@/lib/types";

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
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FortuneItem[] | null>(null);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/fortune", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "エラーが発生しました。");
      } else {
        setResult(data.items);
        setTimeout(
          () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
          100
        );
      }
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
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
          <h1 className="text-5xl sm:text-6xl font-bold mb-4 tracking-tight logo-glow">
            <span className="text-violet-300">uran</span>
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              AI
            </span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
            四柱推命 × AI で、あなたの命式を
            <br />
            23項目にわたって詳しく分析します
          </p>

          {/* 区切り線 */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-violet-500/50" />
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-violet-500/50" />
          </div>
        </header>

        {/* Form */}
        <section className="max-w-lg mx-auto px-4 pb-10">
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50">
            <h2 className="text-amber-300 font-semibold text-base mb-5 text-center tracking-wide">
              あなたの情報を入力
            </h2>
            <FortuneForm
              input={input}
              onChange={setInput}
              onSubmit={handleSubmit}
              loading={loading}
            />
          </div>

          {error && (
            <div className="mt-4 p-4 rounded-xl border border-red-700/50 bg-red-900/20 backdrop-blur text-red-300 text-sm text-center">
              {error}
            </div>
          )}
        </section>

        {/* Loading */}
        {loading && (
          <section className="max-w-lg mx-auto px-4 pb-10 space-y-3">
            <p className="text-center text-violet-300 text-sm mb-4 animate-pulse">
              AIが命式を分析中です。しばらくお待ちください…
            </p>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl shimmer opacity-60" />
            ))}
          </section>
        )}

        {/* Result */}
        {result && !loading && (
          <section ref={resultRef} className="max-w-2xl mx-auto px-4 pb-20">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50">
              <FortuneResult items={result} userName={input.name} />
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center py-10 text-slate-600 text-xs">
          © 2026 uranAI — 四柱推命 AI診断
        </footer>
      </main>
    </>
  );
}
