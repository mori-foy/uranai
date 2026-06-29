"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import AnimatedBackground from "@/components/AnimatedBackground";
import FortuneResult from "@/components/FortuneResult";
import FortuneSummaryCard from "@/components/FortuneSummary";
import CompatibilitySection from "@/components/CompatibilitySection";
import ExtraFortuneSection from "@/components/ExtraFortuneSection";
import ExportSection, { SummaryCard } from "@/components/ExportSection";
import { FortuneItem, FortuneSummary, UserInput, ExtraFortune } from "@/lib/types";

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
      const increment = Math.max(0.12, remaining * 0.016);
      current = Math.min(95, current + increment);
      setProgress(Math.floor(current));
      setStepIndex(Math.floor((current / 95) * (STEPS.length - 1)));
      rafRef.current = setTimeout(tick, 200);
    };
    rafRef.current = setTimeout(tick, 200);
    return () => { if (rafRef.current) clearTimeout(rafRef.current); };
  }, [active]);

  return { progress, stepIndex };
}

function ResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const input: UserInput = {
    name: searchParams.get("name") ?? "",
    year: searchParams.get("year") ?? "",
    month: searchParams.get("month") ?? "",
    day: searchParams.get("day") ?? "",
    time: searchParams.get("time") ?? "",
    birthplace: searchParams.get("birthplace") ?? "",
    gender: searchParams.get("gender") ?? "",
  };

  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const [summary, setSummary] = useState<FortuneSummary | null>(null);
  const [result, setResult] = useState<FortuneItem[] | null>(null);
  const [extra, setExtra] = useState<ExtraFortune | null>(null);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState(false);
  const compatRef = useRef<HTMLDivElement>(null);
  const { progress, stepIndex } = useProgress(loading);

  useEffect(() => {
    if (!input.name || !input.year) {
      router.replace("/");
      return;
    }

    (async () => {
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
          setSummary(data.summary ?? null);
          setResult(data.items);
          setExtra(data.extra ?? null);
        }
      } catch {
        setError("通信エラーが発生しました。もう一度お試しください。");
        setLoading(false);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReveal = () => {
    setRevealed(true);
  };

  const displayProgress = done ? 100 : progress;

  return (
    <>
      <div className="no-print"><AnimatedBackground /></div>
      <main className="relative z-10 min-h-screen">
        {/* ヘッダー */}
        <header className="pt-12 pb-6 px-4 text-center">
          <button
            onClick={() => router.push("/")}
            className="text-violet-400 text-xs tracking-widest uppercase hover:text-violet-300 transition mb-4 inline-block"
          >
            ← uranAI に戻る
          </button>
          <div className="flex justify-center logo-glow">
            <Image
              src="/logo.png"
              alt="uranAI"
              width={160}
              height={60}
              priority
              style={{
                filter: "invert(1) hue-rotate(180deg) brightness(2) saturate(1.2)",
                height: "auto",
              }}
            />
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 pb-20 space-y-6">
          {/* ローディング */}
          {loading && (
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 space-y-5">
              <p className="text-center text-slate-300 text-sm font-semibold tracking-wide mb-2">
                {input.name} さんの命式を鑑定中…
              </p>
              <div className="flex items-end justify-between">
                <p className="text-violet-300 text-sm">{STEPS[stepIndex]}</p>
                <span
                  className="text-3xl font-bold tabular-nums"
                  style={{
                    background: "linear-gradient(135deg, #a78bfa, #818cf8)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {displayProgress}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${displayProgress}%`,
                    background: "linear-gradient(90deg, #7c3aed, #6366f1, #a78bfa)",
                    boxShadow: "0 0 12px rgba(139,92,246,0.7)",
                  }}
                />
              </div>
              <div className="space-y-3 pt-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-xl shimmer opacity-50" />
                ))}
              </div>
            </div>
          )}

          {/* エラー */}
          {error && (
            <div className="p-4 rounded-xl border border-red-700/50 bg-red-900/20 backdrop-blur text-red-300 text-sm text-center">
              {error}
              <br />
              <button
                onClick={() => router.push("/")}
                className="mt-3 text-violet-400 underline text-xs"
              >
                入力画面に戻る
              </button>
            </div>
          )}

          {result && !loading && (
            <div className="personal-results-wrapper space-y-6">
              {/* サマリーカード（印刷時のみ・1ページ目） */}
              <div className="print-summary-card">
                {summary && <SummaryCard userName={input.name} summary={summary} extra={extra} />}
              </div>

              {/* サマリーカード（レーダーチャート + キャッチフレーズ） */}
              {summary && (
                <FortuneSummaryCard summary={summary} userName={input.name} />
              )}

              {/* 詳細結果 */}
              <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50">
                <FortuneResult
                  items={result}
                  userName={input.name}
                  revealed={revealed}
                  onReveal={handleReveal}
                  catchphrase={summary?.catchphrase}
                />
              </div>

              {/* 解放後の追加コンテンツ */}
              {revealed && extra && (
                <ExtraFortuneSection extra={extra} userName={input.name} catchphrase={summary?.catchphrase} />
              )}

              {revealed && (
                <ExportSection userName={input.name} summary={summary} extra={extra} />
              )}
            </div>
          )}

          {/* 相性診断（解放後） */}
          {revealed && (
            <div ref={compatRef} className="compat-section rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 fade-in">
              <CompatibilitySection selfInput={input} catchphrase={summary?.catchphrase} />
            </div>
          )}
        </div>

        <footer className="text-center py-10 text-slate-600 text-xs space-y-2">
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

export default function ResultPage() {
  return (
    <Suspense>
      <ResultContent />
    </Suspense>
  );
}
