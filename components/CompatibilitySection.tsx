"use client";

import { useState, useEffect, useRef } from "react";
import { FortuneItem, UserInput, CompatibilityResult, CompatibilityScoreBreakdown } from "@/lib/types";
import CompatibilityExportSection, { CompatSummaryCard } from "./CompatibilityExportSection";

interface Props {
  selfInput: UserInput;
  catchphrase?: string;
}

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const MONTH_NAMES = ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"];
const CURRENT_MONTH = 6;

function getDays(year: string, month: string) {
  if (!year || !month) return Array.from({ length: 31 }, (_, i) => i + 1);
  return Array.from({ length: new Date(Number(year), Number(month), 0).getDate() }, (_, i) => i + 1);
}

const fieldClass =
  "w-full min-w-0 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-slate-100 text-base sm:text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition";
const labelClass = "block text-violet-300 text-xs font-semibold mb-1.5 tracking-wide uppercase";

const COMPAT_STEPS = [
  "二人の命式を照合中…",
  "五行バランスを分析中…",
  "相性スコアを算出中…",
  "関係の傾向を読み解き中…",
  "アドバイスを生成中…",
];

function useProgress(active: boolean) {
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active) { setProgress(0); setStepIndex(0); return; }
    let current = 0;
    const tick = () => {
      const remaining = 95 - current;
      const increment = Math.max(0.12, remaining * 0.016);
      current = Math.min(95, current + increment);
      setProgress(Math.floor(current));
      setStepIndex(Math.floor((current / 95) * (COMPAT_STEPS.length - 1)));
      timerRef.current = setTimeout(tick, 200);
    };
    timerRef.current = setTimeout(tick, 200);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [active]);

  return { progress, stepIndex };
}

const BREAKDOWN_AXES = ["恋愛", "価値観", "コミュニケーション", "将来設計", "日常生活"] as const;
const BREAKDOWN_COLORS: Record<string, string> = {
  恋愛: "#f9a8d4",
  価値観: "#c4b5fd",
  コミュニケーション: "#7dd3fc",
  将来設計: "#6ee7b7",
  日常生活: "#fde68a",
};

function RadarChart({ scores }: { scores: CompatibilityScoreBreakdown }) {
  const cx = 130, cy = 130, R = 85;
  const n = BREAKDOWN_AXES.length;
  const angleOf = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const gridLevels = [0.25, 0.5, 0.75, 1];
  const labelOffset = 36;

  const axisPoints = BREAKDOWN_AXES.map((_, i) => ({
    x: cx + R * Math.cos(angleOf(i)),
    y: cy + R * Math.sin(angleOf(i)),
  }));

  const scorePoints = BREAKDOWN_AXES.map((label, i) => {
    const ratio = (scores[label] ?? 50) / 100;
    return {
      x: cx + R * ratio * Math.cos(angleOf(i)),
      y: cy + R * ratio * Math.sin(angleOf(i)),
      color: BREAKDOWN_COLORS[label],
    };
  });

  const scorePolygon = scorePoints.map((p) => `${p.x},${p.y}`).join(" ");

  const labelPoints = BREAKDOWN_AXES.map((label, i) => {
    const angle = angleOf(i);
    const lx = cx + (R + labelOffset) * Math.cos(angle);
    const ly = cy + (R + labelOffset) * Math.sin(angle);
    const anchor: "end" | "start" | "middle" = lx < cx - 8 ? "end" : lx > cx + 8 ? "start" : "middle";
    return { label, x: lx, y: ly, anchor, score: scores[label as keyof typeof scores] ?? 50, color: BREAKDOWN_COLORS[label] };
  });

  return (
    <svg viewBox="-30 -20 340 320" className="w-full max-w-xs mx-auto">
      {gridLevels.map((level) => {
        const pts = BREAKDOWN_AXES.map((_, i) => {
          const a = angleOf(i);
          return `${cx + R * level * Math.cos(a)},${cy + R * level * Math.sin(a)}`;
        }).join(" ");
        return <polygon key={level} points={pts} fill="none" stroke="rgba(139,92,246,0.2)" strokeWidth="1" />;
      })}
      {axisPoints.map((pt, i) => (
        <line key={i} x1={cx} y1={cy} x2={pt.x} y2={pt.y} stroke="rgba(139,92,246,0.2)" strokeWidth="1" />
      ))}
      <polygon points={scorePolygon} fill="rgba(236,72,153,0.15)" stroke="#ec4899" strokeWidth="2" strokeLinejoin="round" />
      {scorePoints.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="4" fill={pt.color} stroke="#03071a" strokeWidth="2" />
      ))}
      {labelPoints.map(({ label, x, y, anchor, score, color }) => (
        <g key={label}>
          <text x={x} y={y - 6} textAnchor={anchor} fontSize="11" fill={color} fontWeight="700">{label}</text>
          <text x={x} y={y + 9} textAnchor={anchor} fontSize="13" fill="white" fontWeight="800">{score}</text>
        </g>
      ))}
    </svg>
  );
}

export default function CompatibilitySection({ selfInput, catchphrase }: Props) {
  const [partnerName, setPartnerName] = useState("");
  const [partnerYear, setPartnerYear] = useState("");
  const [partnerMonth, setPartnerMonth] = useState("");
  const [partnerDay, setPartnerDay] = useState("");
  const [partnerGender, setPartnerGender] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState<CompatibilityResult | null>(null);
  const [error, setError] = useState("");
  const { progress, stepIndex } = useProgress(loading);
  const displayProgress = done ? 100 : progress;

  const days = getDays(partnerYear, partnerMonth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setDone(false);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selfName: selfInput.name,
          selfYear: selfInput.year,
          selfMonth: selfInput.month,
          selfDay: selfInput.day,
          selfTime: selfInput.time,
          selfBirthplace: selfInput.birthplace,
          selfGender: selfInput.gender,
          partnerName,
          partnerYear,
          partnerMonth,
          partnerDay,
          partnerTime: "",
          partnerGender,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "エラーが発生しました。");
      } else {
        setDone(true);
        setResult(data as CompatibilityResult);
      }
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  const items: FortuneItem[] = result?.items ?? [];

  return (
    <section>
      {/* 見出し */}
      <div className="text-center mb-8">
        <p className="text-violet-400 text-xs tracking-widest uppercase mb-2">Compatibility</p>
        <h2 className="text-2xl font-bold text-white mb-3">相性診断</h2>
        <h2
          className="text-lg font-bold leading-snug"
          style={{
            background: "linear-gradient(135deg, #c4b5fd 0%, #818cf8 50%, #a78bfa 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {catchphrase
            ? `${catchphrase.replace(/人$/, "")}${selfInput.name}さんとの相性を調べる`
            : `${selfInput.name}さんとの相性を調べる`}
        </h2>
        <div className="mt-4 flex items-center justify-center gap-3">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-violet-500/50" />
          <div className="w-1 h-1 rounded-full bg-violet-400" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-violet-500/50" />
        </div>
      </div>

      {/* 入力フォーム */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className={labelClass}>相手の名前 <span className="text-red-400 normal-case">*</span></label>
          <input
            type="text"
            required
            placeholder="山田 花子"
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass}>
            相手の生年月日（西暦）<span className="text-red-400 normal-case ml-1">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <select required value={partnerYear} onChange={(e) => setPartnerYear(e.target.value)} className={fieldClass}>
              <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>年</option>
              {years.map((y) => <option key={y} value={y} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>{y}年</option>)}
            </select>
            <select required value={partnerMonth} onChange={(e) => setPartnerMonth(e.target.value)} className={fieldClass}>
              <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>月</option>
              {months.map((m) => <option key={m} value={m} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>{m}月</option>)}
            </select>
            <select required value={partnerDay} onChange={(e) => setPartnerDay(e.target.value)} className={fieldClass}>
              <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>日</option>
              {days.map((d) => <option key={d} value={d} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>{d}日</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className={labelClass}>
            相手の性別 <span className="text-red-400 normal-case">*</span>
          </label>
          <div className="flex gap-4">
            {(["男", "女"] as const).map((g) => (
              <label key={g} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  name="partnerGender"
                  value={g}
                  required
                  checked={partnerGender === g}
                  onChange={() => setPartnerGender(g)}
                  className="accent-violet-400 w-4 h-4"
                />
                <span className="text-slate-300 text-sm group-hover:text-white transition">{g}</span>
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl font-bold text-base text-white relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          style={{
            background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
            boxShadow: "0 0 30px rgba(124,58,237,0.3)",
          }}
        >
          <span className="relative z-10 tracking-wide">
            {loading ? "診断中…" : <span>✦ 相性を診断する <span className="text-xs font-normal opacity-70">（税込300円）</span></span>}
          </span>
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </form>

      {loading && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 space-y-5">
          <p className="text-center text-slate-300 text-sm font-semibold tracking-wide">
            {selfInput.name} さんと {partnerName} さんの相性を鑑定中…
          </p>
          <div className="flex items-end justify-between">
            <p className="text-pink-300 text-sm">{COMPAT_STEPS[stepIndex]}</p>
            <span
              className="text-3xl font-bold tabular-nums"
              style={{
                background: "linear-gradient(135deg, #f9a8d4, #c4b5fd)",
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
                background: "linear-gradient(90deg, #ec4899, #a855f7, #f9a8d4)",
                boxShadow: "0 0 12px rgba(236,72,153,0.7)",
              }}
            />
          </div>
          <div className="space-y-3 pt-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl shimmer opacity-50" />
            ))}
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="mt-8 space-y-8 fade-in">

          {/* サマリーカード（印刷時のみ・1ページ目） */}
          <div className="print-summary-card">
            <CompatSummaryCard selfName={selfInput.name} partnerName={partnerName} result={result} />
          </div>

          {/* タイトル */}
          <h3
            className="no-print text-center font-bold text-lg"
            style={{
              background: "linear-gradient(135deg, #c4b5fd 0%, #818cf8 50%, #a78bfa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {selfInput.name} さんと {partnerName} さんの相性
          </h3>

          {/* 命式タイプ診断 */}
          {result.typeAnalysis && (
            <div className="print-page-break rounded-xl p-5 border border-pink-400/20 bg-pink-400/5 backdrop-blur">
              <p className="text-pink-400 text-xs tracking-widest uppercase mb-4 text-center">Destiny Type</p>
              <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
                <div className="text-center">
                  <p className="text-slate-400 text-xs mb-1">{selfInput.name} さん</p>
                  <span
                    className="text-sm font-bold px-3 py-1 rounded-full"
                    style={{ background: "rgba(167,139,250,0.2)", color: "#a78bfa" }}
                  >
                    {result.typeAnalysis.selfType}
                  </span>
                </div>
                <span className="text-pink-400 text-xl">×</span>
                <div className="text-center">
                  <p className="text-slate-400 text-xs mb-1">{partnerName} さん</p>
                  <span
                    className="text-sm font-bold px-3 py-1 rounded-full"
                    style={{ background: "rgba(249,168,212,0.2)", color: "#f9a8d4" }}
                  >
                    {result.typeAnalysis.partnerType}
                  </span>
                </div>
              </div>
              <p
                className="text-center text-base font-bold mb-3"
                style={{
                  background: "linear-gradient(135deg, #f9a8d4 0%, #c4b5fd 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                「{result.typeAnalysis.combinationType}」
              </p>
              <p className="text-slate-300 text-sm leading-relaxed text-center">{result.typeAnalysis.description}</p>
            </div>
          )}

          {/* レーダーチャート */}
          {result.scoreBreakdown && (
            <div className="print-page-break print-no-break">
              <p className="text-violet-400 text-xs tracking-widest uppercase mb-4 text-center">Score Breakdown</p>
              <RadarChart scores={result.scoreBreakdown} />
              <div className="mt-3 space-y-1.5">
                {BREAKDOWN_AXES.map((label) => {
                  const score = result.scoreBreakdown[label] ?? 50;
                  return (
                    <div key={label} className="flex items-center gap-3">
                      <span className="text-xs w-20 text-right shrink-0" style={{ color: BREAKDOWN_COLORS[label] }}>{label}</span>
                      <div className="compat-score-track flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${score}%`,
                            background: `linear-gradient(90deg, ${BREAKDOWN_COLORS[label]}80, ${BREAKDOWN_COLORS[label]})`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-bold w-8 text-slate-300">{score}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 診断10項目 */}
          <div className="print-page-break space-y-3">
            {items.map((item) => (
              <div key={item.number} className="rounded-xl p-4 border border-violet-400/20 bg-violet-400/5 backdrop-blur">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-violet-400/20 text-violet-300">{item.number}</span>
                  <p className="text-violet-300 font-semibold text-xs">{item.title}</p>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>
              </div>
            ))}
          </div>

          {/* 上手くいくシーン */}
          {result.scenes && result.scenes.length > 0 && (
            <div className="print-page-break">
              <p className="text-violet-400 text-xs tracking-widest uppercase mb-3">Best Scenes</p>
              <div className="space-y-2">
                {result.scenes.map((scene, i) => (
                  <div key={i} className="flex items-start gap-2.5 rounded-xl p-3 border border-emerald-400/15 bg-emerald-400/5">
                    <span className="text-emerald-400 text-sm shrink-0">✦</span>
                    <p className="text-slate-300 text-sm leading-relaxed">{scene}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 月別相性カレンダー */}
          {result.monthlyCalendar && result.monthlyCalendar.length > 0 && (
            <div className="print-page-break">
              <p className="text-violet-400 text-xs tracking-widest uppercase mb-4">2026年 二人の月別相性カレンダー</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {result.monthlyCalendar.map((m) => {
                  const isPast = m.month < CURRENT_MONTH;
                  const isCurrent = m.month === CURRENT_MONTH;
                  const color = m.score >= 8 ? "#f9a8d4" : m.score >= 6 ? "#c4b5fd" : m.score >= 4 ? "#fb923c" : "#f87171";
                  return (
                    <div
                      key={m.month}
                      className={`rounded-xl p-3 border backdrop-blur ${
                        isCurrent ? "border-pink-400/50 bg-pink-400/10" :
                        isPast ? "border-white/5 bg-white/2 opacity-50" :
                        "border-white/10 bg-white/3"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-xs font-bold ${isCurrent ? "text-pink-300" : "text-slate-400"}`}>
                          {MONTH_NAMES[m.month - 1]}
                          {isCurrent && <span className="ml-1">◀</span>}
                        </span>
                        <span className="text-xs font-bold" style={{ color }}>{m.score}</span>
                      </div>
                      <div className="flex gap-0.5 mb-1.5">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <div key={i} className={`flex-1 h-2 rounded-sm${i >= m.score ? " compat-dot-empty" : ""}`} style={{ background: i < m.score ? color : "rgba(255,255,255,0.1)" }} />
                        ))}
                      </div>
                      <p className="text-slate-400 text-xs leading-snug">{m.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 関係変化予測 */}
          {result.forecast && result.forecast.length > 0 && (
            <div className="print-page-break">
              <p className="text-violet-400 text-xs tracking-widest uppercase mb-3">Relationship Forecast</p>
              <div className="space-y-2.5">
                {result.forecast.map((f, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <span
                      className="compat-period-badge shrink-0 text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                      style={{ background: "rgba(236,72,153,0.2)", color: "#f9a8d4" }}
                    >
                      {f.period}
                    </span>
                    <p className="text-slate-300 text-sm leading-relaxed">{f.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* エクスポートボタン */}
          <CompatibilityExportSection selfName={selfInput.name} partnerName={partnerName} result={result} />
        </div>
      )}
    </section>
  );
}
