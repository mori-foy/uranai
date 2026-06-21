"use client";

import { useEffect, useRef, useState } from "react";
import AnimatedBackground from "@/components/AnimatedBackground";
import FortuneForm from "@/components/FortuneForm";
import FortuneResult from "@/components/FortuneResult";
import CompatibilitySection from "@/components/CompatibilitySection";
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

const STEPS = [
  "八字・大運を算出中…",
  "五行のバランスを分析中…",
  "恋愛運・仕事運を読み解き中…",
  "性格・才能を鑑定中…",
  "総合的なアドバイスを生成中…",
];

function useProgress(active: boolean) {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const rafRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      setStepIndex(0);
      return;
    }

    let current = 0;
    const tick = () => {
      const remaining = 95 - current;
      const increment = Math.max(0.3, remaining * 0.025);
      current = Math.min(95, current + increment);
      setProgress(Math.floor(current));
      setStepIndex(Math.floor((current / 95) * (STEPS.length - 1)));
      rafRef.current = setTimeout(tick, 120);
    };

    rafRef.current = setTimeout(tick, 120);
    return () => { if (rafRef.current) clearTimeout(rafRef.current); };
  }, [active]);

  return { progress, stepIndex };
}

export default function Home() {
  const [input, setInput] = useState<UserInput>(EMPTY_INPUT);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FortuneItem[] | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const compatRef = useRef<HTMLDivElement>(null);
  const { progress, stepIndex } = useProgress(loading);

  const handleSubmit = async () => {
    setLoading(true);
    setDone(false);
    setError("");
    setResult(null);
    setRevealed(false);

    try {
      const res = await fetch("/api/fortune", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "エラーが発生しました。");
        setLoading(false);
      } else {
        setDone(true);
        setLoading(false);
        setResult(data.items);
        setTimeout(
          () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
          300
        );
      }
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
      setLoading(false);
    }
  };

  const handleReveal = () => {
    setRevealed(true);
    setTimeout(
      () => compatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      600
    );
  };

  const displayProgress = done ? 100 : progress;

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
            <FortuneForm input={input} onChange={setInput} onSubmit={handleSubmit} loading={loading} />
          </div>
          {error && (
            <div className="mt-4 p-4 rounded-xl border border-red-700/50 bg-red-900/20 backdrop-blur text-red-300 text-sm text-center">
              {error}
            </div>
          )}
        </section>

        {/* Loading */}
        {loading && (
          <section className="max-w-lg mx-auto px-4 pb-10">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 space-y-5">
              <div className="flex items-end justify-between">
                <p className="text-violet-300 text-sm">{STEPS[stepIndex]}</p>
                <span className="text-3xl font-bold tabular-nums"
                  style={{ background: "linear-gradient(135deg, #a78bfa, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  {displayProgress}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-200"
                  style={{ width: `${displayProgress}%`, background: "linear-gradient(90deg, #7c3aed, #6366f1, #a78bfa)", boxShadow: "0 0 12px rgba(139,92,246,0.7)" }} />
              </div>
              <div className="space-y-3 pt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-xl shimmer opacity-50" />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Result */}
        {result && !loading && (
          <section ref={resultRef} className="max-w-2xl mx-auto px-4 pb-10">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50">
              <FortuneResult
                items={result}
                userName={input.name}
                revealed={revealed}
                onReveal={handleReveal}
              />
            </div>
          </section>
        )}

        {/* 相性診断（500円ボタン押下後に表示） */}
        {revealed && (
          <section ref={compatRef} className="max-w-2xl mx-auto px-4 pb-20 fade-in">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50">
              <CompatibilitySection selfInput={input} />
            </div>
          </section>
        )}

        <footer className="text-center py-10 text-slate-600 text-xs">
          © 2026 uranAI — 四柱推命 AI診断
        </footer>
      </main>
    </>
  );
}
