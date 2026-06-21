"use client";

import { useRef, useState } from "react";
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
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      }
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <header className="relative overflow-hidden py-14 px-4 text-center bg-gradient-to-b from-indigo-950 via-slate-950 to-slate-950">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 40%, #7c3aed 0%, transparent 50%), radial-gradient(circle at 80% 60%, #4f46e5 0%, transparent 50%)",
          }}
        />
        <div className="relative z-10 max-w-xl mx-auto">
          <p className="text-amber-400 tracking-[0.3em] text-xs mb-3 font-semibold uppercase">
            Four Pillars of Destiny
          </p>
          <h1 className="text-4xl font-bold mb-3 tracking-wide">
            <span className="text-amber-300">ikkun</span>
            <span className="text-slate-100">占い</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            四柱推命であなたの運命を読み解く
            <br />
            生年月日・性別・出身地を入力するだけで
            <br />
            AIが詳しく分析します
          </p>
        </div>
      </header>

      {/* Form section */}
      <section className="max-w-lg mx-auto px-4 py-10">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <h2 className="text-amber-300 font-bold text-lg mb-5 text-center">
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
          <div className="mt-4 p-4 bg-red-900/30 border border-red-700 rounded-xl text-red-300 text-sm text-center">
            {error}
          </div>
        )}
      </section>

      {/* Loading skeleton */}
      {loading && (
        <section className="max-w-lg mx-auto px-4 pb-10 space-y-3">
          <div className="text-center text-slate-400 text-sm mb-4 animate-pulse">
            AIが命式を分析中です。しばらくお待ちください…
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl shimmer" />
          ))}
        </section>
      )}

      {/* Result section */}
      {result && !loading && (
        <section ref={resultRef} className="max-w-2xl mx-auto px-4 pb-10">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
            <FortuneResult items={result} userName={input.name} />
          </div>
        </section>
      )}

      {/* Compatibility section */}
      <section className="max-w-2xl mx-auto px-4 pb-20">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
          <CompatibilitySection selfInput={input} />
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-slate-600 text-xs border-t border-slate-800">
        © 2026 ikkun占い — 四柱推命 AI診断
      </footer>
    </main>
  );
}
