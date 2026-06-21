"use client";

import { FortuneSummary } from "@/lib/types";

interface Props {
  summary: FortuneSummary;
  userName: string;
}

const AXES = ["恋愛運", "仕事運", "金運", "健康運", "対人運", "総合運"] as const;

const AXIS_COLORS: Record<string, string> = {
  恋愛運: "#f9a8d4",
  仕事運: "#fde68a",
  金運:   "#6ee7b7",
  健康運: "#7dd3fc",
  対人運: "#c4b5fd",
  総合運: "#fb923c",
};

function RadarChart({ scores }: { scores: FortuneSummary["scores"] }) {
  const cx = 100;
  const cy = 100;
  const R = 75;
  const n = AXES.length;
  const angleOf = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const gridLevels = [0.25, 0.5, 0.75, 1];

  const axisPoints = AXES.map((_, i) => ({
    x: cx + R * Math.cos(angleOf(i)),
    y: cy + R * Math.sin(angleOf(i)),
  }));

  const scorePoints = AXES.map((label, i) => {
    const ratio = (scores[label] ?? 5) / 10;
    return {
      x: cx + R * ratio * Math.cos(angleOf(i)),
      y: cy + R * ratio * Math.sin(angleOf(i)),
      color: AXIS_COLORS[label],
    };
  });

  const scorePolygon = scorePoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg viewBox="0 0 200 200" className="w-full">
      {gridLevels.map((level) => {
        const pts = AXES.map((_, i) => {
          const a = angleOf(i);
          return `${cx + R * level * Math.cos(a)},${cy + R * level * Math.sin(a)}`;
        }).join(" ");
        return (
          <polygon key={level} points={pts} fill="none" stroke="rgba(139,92,246,0.2)" strokeWidth="1" />
        );
      })}

      {axisPoints.map((pt, i) => (
        <line key={i} x1={cx} y1={cy} x2={pt.x} y2={pt.y} stroke="rgba(139,92,246,0.2)" strokeWidth="1" />
      ))}

      <polygon
        points={scorePolygon}
        fill="rgba(124,58,237,0.25)"
        stroke="#7c3aed"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {scorePoints.map((pt, i) => (
        <circle key={i} cx={pt.x} cy={pt.y} r="4" fill={pt.color} stroke="#03071a" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function Label({ label, score, align }: { label: string; score: number; align: "left" | "right" | "center" }) {
  const color = AXIS_COLORS[label];
  const isCenter = align === "center";
  return (
    <div className={`flex flex-col items-${isCenter ? "center" : align === "right" ? "end" : "start"} gap-0.5`}>
      <span className="text-xs font-bold leading-none" style={{ color }}>{label}</span>
      <span className="text-sm font-bold text-white leading-none">{score}</span>
    </div>
  );
}

export default function FortuneSummaryCard({ summary, userName }: Props) {
  const s = summary.scores;

  return (
    <div className="rounded-2xl border border-violet-500/20 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 fade-in">
      {/* キャッチフレーズ */}
      <div className="text-center mb-6">
        <p className="text-violet-400 text-xs tracking-widest uppercase mb-2">Your Destiny</p>
        <p className="text-slate-400 text-sm mb-1">{userName} さんは</p>
        <p
          className="text-xl font-bold leading-snug"
          style={{
            background: "linear-gradient(135deg, #c4b5fd 0%, #818cf8 50%, #a78bfa 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {summary.catchphrase}
        </p>
      </div>

      {/* 区切り */}
      <div className="flex items-center gap-3 mb-5">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-violet-500/30" />
        <div className="w-1 h-1 rounded-full bg-violet-400" />
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-violet-500/30" />
      </div>

      {/* レーダーチャート（ラベルはHTML） */}
      {/* 上段：恋愛運（中央） */}
      <div className="flex justify-center mb-1">
        <Label label="恋愛運" score={s.恋愛運} align="center" />
      </div>

      {/* 中段：左＝総合運、チャート、右＝仕事運 */}
      <div className="flex items-center gap-2">
        <div className="w-14 shrink-0 flex justify-start">
          <Label label="総合運" score={s.総合運} align="left" />
        </div>
        <div className="flex-1 min-w-0">
          <RadarChart scores={s} />
        </div>
        <div className="w-14 shrink-0 flex justify-end">
          <Label label="仕事運" score={s.仕事運} align="right" />
        </div>
      </div>

      {/* 左下＝対人運・右下＝金運 の行 */}
      <div className="flex justify-between px-1 -mt-1 mb-1">
        <Label label="対人運" score={s.対人運} align="left" />
        <Label label="金運" score={s.金運} align="right" />
      </div>

      {/* 下段：健康運（中央） */}
      <div className="flex justify-center mt-0.5">
        <Label label="健康運" score={s.健康運} align="center" />
      </div>

      {/* スコアバー */}
      <div className="mt-6 space-y-2">
        {AXES.map((label) => {
          const score = s[label] ?? 5;
          return (
            <div key={label} className="flex items-center gap-3">
              <span className="text-xs w-14 text-right shrink-0" style={{ color: AXIS_COLORS[label] }}>
                {label}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${score * 10}%`,
                    background: `linear-gradient(90deg, ${AXIS_COLORS[label]}80, ${AXIS_COLORS[label]})`,
                  }}
                />
              </div>
              <span className="text-xs font-bold w-4 text-slate-300">{score}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
