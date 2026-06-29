"use client";

import { ExtraFortune } from "@/lib/types";
import ShareButtons from "./ShareButtons";

interface Props {
  extra: ExtraFortune;
  userName: string;
  catchphrase?: string;
}

const MONTH_NAMES = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];

const TIMELINE_COLORS = {
  love: "#f9a8d4",
  work: "#fde68a",
  money: "#6ee7b7",
  health: "#7dd3fc",
};

const LUCKY_ITEMS = [
  { key: "color" as const, icon: "🎨", label: "ラッキーカラー" },
  { key: "item" as const, icon: "💎", label: "開運アイテム" },
  { key: "direction" as const, icon: "🧭", label: "ラッキー方角" },
  { key: "number" as const, icon: "🔢", label: "ラッキーナンバー" },
  { key: "flower" as const, icon: "🌸", label: "ラッキーフラワー" },
  { key: "food" as const, icon: "🍀", label: "開運フード" },
];

function SectionHeading({ label, icon }: { label: string; icon: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-xl">{icon}</span>
      <h3 className="text-base font-bold text-violet-300 tracking-wide">{label}</h3>
      <div className="flex-1 h-px bg-gradient-to-r from-violet-500/30 to-transparent" />
    </div>
  );
}

function ScoreBar({ score, max = 10, color }: { score: number; max?: number; color: string }) {
  return (
    <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${(score / max) * 100}%`, background: color }}
      />
    </div>
  );
}

function MonthScore({ score }: { score: number }) {
  const color =
    score >= 8 ? "#6ee7b7" : score >= 6 ? "#fde68a" : score >= 4 ? "#fb923c" : "#f87171";
  return (
    <div className="flex items-center gap-1.5 mb-1.5">
      <div className="flex gap-0.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="w-1.5 h-3 rounded-sm"
            style={{ background: i < score ? color : "rgba(255,255,255,0.1)" }}
          />
        ))}
      </div>
      <span className="text-xs font-bold" style={{ color }}>{score}</span>
    </div>
  );
}

function YearTimelineChart({ timeline }: { timeline: ExtraFortune["yearlyTimeline"] }) {
  const metrics = [
    { key: "love" as const, label: "恋愛運", color: TIMELINE_COLORS.love },
    { key: "work" as const, label: "仕事運", color: TIMELINE_COLORS.work },
    { key: "money" as const, label: "金運", color: TIMELINE_COLORS.money },
    { key: "health" as const, label: "健康運", color: TIMELINE_COLORS.health },
  ];

  const barWidth = 14;
  const gap = 5;
  const groupWidth = metrics.length * barWidth + (metrics.length - 1) * gap;
  const groupGap = 30;
  const chartW = timeline.length * groupWidth + (timeline.length - 1) * groupGap;
  const chartH = 100;
  const paddingX = 20;
  const paddingY = 10;
  const totalW = chartW + paddingX * 2;
  const totalH = chartH + paddingY * 2 + 24;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${totalW} ${totalH}`} className="w-full min-w-[300px]">
        {/* グリッド線 */}
        {[2, 4, 6, 8, 10].map((v) => {
          const y = paddingY + chartH - (v / 10) * chartH;
          return (
            <g key={v}>
              <line x1={paddingX} y1={y} x2={paddingX + chartW} y2={y} stroke="rgba(139,92,246,0.15)" strokeWidth="1" />
              <text x={paddingX - 4} y={y + 4} fontSize="8" fill="rgba(255,255,255,0.3)" textAnchor="end">{v}</text>
            </g>
          );
        })}

        {timeline.map((yr, gi) => {
          const gx = paddingX + gi * (groupWidth + groupGap);
          return (
            <g key={yr.year}>
              {metrics.map((m, mi) => {
                const score = yr[m.key];
                const barH = (score / 10) * chartH;
                const x = gx + mi * (barWidth + gap);
                const y = paddingY + chartH - barH;
                return (
                  <g key={m.key}>
                    <rect x={x} y={y} width={barWidth} height={barH} rx="3" fill={m.color} opacity="0.85" />
                    <text x={x + barWidth / 2} y={y - 3} fontSize="8" fill={m.color} textAnchor="middle" fontWeight="bold">{score}</text>
                  </g>
                );
              })}
              <text x={gx + groupWidth / 2} y={paddingY + chartH + 16} fontSize="11" fill="rgba(255,255,255,0.7)" textAnchor="middle" fontWeight="bold">{yr.year}</text>
            </g>
          );
        })}
      </svg>

      {/* 凡例 */}
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        {metrics.map((m) => (
          <div key={m.key} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ background: m.color }} />
            <span className="text-xs text-slate-400">{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExtraFortuneSection({ extra, userName, catchphrase }: Props) {
  const currentMonth = 6; // 2026年6月

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 space-y-10 fade-in">

      {/* ラッキーアイテム */}
      <section className="print-page-break">
        <SectionHeading label="開運キーワード" icon="✨" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {LUCKY_ITEMS.map(({ key, icon, label }) => (
            <div key={key} className="rounded-xl p-3 border border-violet-400/15 bg-violet-400/5 backdrop-blur">
              <div className="text-lg mb-1">{icon}</div>
              <p className="text-violet-400 text-xs mb-0.5">{label}</p>
              <p className="text-white font-bold text-sm">{String(extra.lucky[key])}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 前世タイプ */}
      <section className="print-page-break">
        <SectionHeading label="前世から読み解く本質" icon="🔮" />
        <div className="rounded-xl p-5 border border-indigo-400/20 bg-indigo-400/5 backdrop-blur">
          <div className="text-center mb-4">
            <p className="text-indigo-400 text-xs tracking-widest mb-1">PAST LIFE</p>
            <p className="text-slate-400 text-sm mb-1">{userName} さんの前世は</p>
            <p
              className="text-2xl font-bold"
              style={{
                background: "linear-gradient(135deg, #c4b5fd 0%, #818cf8 50%, #a78bfa 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              【{extra.pastLife.type}】
            </p>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed mb-3">{extra.pastLife.description}</p>
          <div className="flex items-center gap-2 pt-3 border-t border-white/10">
            <span className="text-violet-400 text-xs">前世から引き継いだ特質</span>
            <span className="text-white text-xs font-semibold">— {extra.pastLife.trait}</span>
          </div>
        </div>
      </section>

      {/* 向いている職業ランキング */}
      <section className="print-page-break">
        <SectionHeading label="向いている職業ランキング" icon="🏆" />
        <div className="space-y-2.5">
          {extra.career.map((c) => (
            <div key={c.rank} className="flex items-start gap-3 rounded-xl p-3.5 border border-white/10 bg-white/3 backdrop-blur">
              <div
                className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                style={{
                  background: c.rank === 1 ? "linear-gradient(135deg,#f59e0b,#fbbf24)" :
                               c.rank === 2 ? "linear-gradient(135deg,#94a3b8,#cbd5e1)" :
                               c.rank === 3 ? "linear-gradient(135deg,#b45309,#d97706)" :
                               "rgba(139,92,246,0.2)",
                  color: c.rank <= 3 ? "#03071a" : "#a78bfa",
                }}
              >
                {c.rank}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-sm mb-0.5">{c.name}</p>
                <p className="text-slate-400 text-xs leading-relaxed">{c.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 月別運勢カレンダー */}
      <section className="print-page-break">
        <SectionHeading label="2026年 月別運勢カレンダー" icon="📅" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {extra.monthlyCalendar.map((m) => {
            const isPast = m.month < currentMonth;
            const isCurrent = m.month === currentMonth;
            return (
              <div
                key={m.month}
                className={`rounded-xl p-3 border backdrop-blur transition ${
                  isCurrent
                    ? "border-violet-400/50 bg-violet-400/10"
                    : isPast
                    ? "border-white/5 bg-white/2 opacity-50"
                    : "border-white/10 bg-white/3"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold ${isCurrent ? "text-violet-300" : "text-slate-400"}`}>
                    {MONTH_NAMES[m.month - 1]}
                    {isCurrent && <span className="ml-1 text-violet-400">◀ 今月</span>}
                  </span>
                </div>
                <MonthScore score={m.score} />
                <p className="text-emerald-400 text-xs leading-snug mb-1">{m.lucky}</p>
                <p className="text-rose-400 text-xs leading-snug">{m.caution}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3年間の運勢タイムライン */}
      <section className="print-page-break">
        <SectionHeading label="3年間の運勢タイムライン" icon="📈" />
        <YearTimelineChart timeline={extra.yearlyTimeline} />
        <div className="mt-4 space-y-3">
          {extra.yearlyTimeline.map((yr) => (
            <div key={yr.year} className="flex gap-3 items-start">
              <span
                className="shrink-0 text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: "rgba(124,58,237,0.2)", color: "#a78bfa" }}
              >
                {yr.year}
              </span>
              <p className="text-slate-300 text-xs leading-relaxed">{yr.summary}</p>
            </div>
          ))}
        </div>

        {/* スコアバー一覧 */}
        <div className="mt-5 space-y-2">
          {extra.yearlyTimeline.map((yr) => (
            <div key={yr.year}>
              <p className="text-xs text-slate-500 mb-1.5">{yr.year}年</p>
              {(["love", "work", "money", "health"] as const).map((k) => {
                const labels = { love: "恋愛運", work: "仕事運", money: "金運", health: "健康運" };
                return (
                  <div key={k} className="flex items-center gap-2 mb-1">
                    <span className="text-xs w-12 text-right shrink-0" style={{ color: TIMELINE_COLORS[k] }}>
                      {labels[k]}
                    </span>
                    <ScoreBar score={yr[k]} color={TIMELINE_COLORS[k]} />
                    <span className="text-xs font-bold w-4 text-slate-300">{yr[k]}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* シェアボタン */}
      <div className="pt-4 border-t border-white/10">
        <ShareButtons userName={userName} catchphrase={catchphrase} />
      </div>
    </div>
  );
}
