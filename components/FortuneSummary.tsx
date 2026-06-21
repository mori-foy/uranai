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
  const cx = 160;
  const cy = 155;
  const R = 90;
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

  const labelOffset = 28;
  const labelPoints = AXES.map((label, i) => {
    const angle = angleOf(i);
    return {
      label,
      x: cx + (R + labelOffset) * Math.cos(angle),
      y: cy + (R + labelOffset) * Math.sin(angle),
      score: scores[label as keyof typeof scores] ?? 5,
      color: AXIS_COLORS[label],
    };
  });

  return (
    <svg viewBox="0 0 320 310" className="w-full max-w-[320px] mx-auto">
      {/* グリッド */}
      {gridLevels.map((level) => {
        const pts = AXES.map((_, i) => {
          const a = angleOf(i);
          return `${cx + R * level * Math.cos(a)},${cy + R * level * Math.sin(a)}`;
        }).join(" ");
        return (
          <polygon
            key={level}
            points={pts}
            fill="none"
            stroke="rgba(139,92,246,0.2)"
            strokeWidth="1"
          />
        );
      })}

      {/* 軸線 */}
      {axisPoints.map((pt, i) => (
        <line
          key={i}
          x1={cx} y1={cy}
          x2={pt.x} y2={pt.y}
          stroke="rgba(139,92,246,0.2)"
          strokeWidth="1"
        />
      ))}

      {/* スコアポリゴン */}
      <polygon
        points={scorePolygon}
        fill="rgba(124,58,237,0.25)"
        stroke="#7c3aed"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* スコアドット */}
      {scorePoints.map((pt, i) => (
        <circle
          key={i}
          cx={pt.x}
          cy={pt.y}
          r="4"
          fill={pt.color}
          stroke="#03071a"
          strokeWidth="1.5"
        />
      ))}

      {/* ラベル */}
      {labelPoints.map(({ label, x, y, score, color }) => {
        const textAnchor =
          x < cx - 10 ? "end" : x > cx + 10 ? "start" : "middle";
        return (
          <g key={label}>
            <text
              x={x}
              y={y - 6}
              textAnchor={textAnchor}
              fontSize="10"
              fill={color}
              fontWeight="700"
            >
              {label}
            </text>
            <text
              x={x}
              y={y + 8}
              textAnchor={textAnchor}
              fontSize="11"
              fill="white"
              fontWeight="700"
            >
              {score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function FortuneSummaryCard({ summary, userName }: Props) {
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
      <div className="flex items-center gap-3 mb-6">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-violet-500/30" />
        <div className="w-1 h-1 rounded-full bg-violet-400" />
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-violet-500/30" />
      </div>

      {/* レーダーチャート */}
      <RadarChart scores={summary.scores} />

      {/* スコアバー */}
      <div className="mt-6 space-y-2">
        {AXES.map((label) => {
          const score = summary.scores[label] ?? 5;
          return (
            <div key={label} className="flex items-center gap-3">
              <span className="text-xs w-16 text-right shrink-0" style={{ color: AXIS_COLORS[label] }}>
                {label}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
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
