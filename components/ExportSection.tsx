"use client";

import { FortuneSummary, ExtraFortune, FortuneItem } from "@/lib/types";

interface Props {
  userName: string;
  summary: FortuneSummary | null;
  items: FortuneItem[];
  extra: ExtraFortune | null;
}

const BG = "#0a0515";
const CARD_W = 800;

const AXES = ["恋愛運", "仕事運", "金運", "健康運", "対人運", "総合運"] as const;
const AXIS_COLORS: Record<string, string> = {
  恋愛運: "#f9a8d4", 仕事運: "#fde68a", 金運: "#6ee7b7",
  健康運: "#7dd3fc", 対人運: "#c4b5fd", 総合運: "#fb923c",
};

function MiniRadar({ scores }: { scores: FortuneSummary["scores"] }) {
  const cx = 110, cy = 110, R = 80, n = AXES.length;
  const angleOf = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const grid = [0.25, 0.5, 0.75, 1];
  const pts = AXES.map((label, i) => {
    const r = (scores[label] ?? 5) / 10;
    return { x: cx + R * r * Math.cos(angleOf(i)), y: cy + R * r * Math.sin(angleOf(i)) };
  });
  const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox="0 0 220 220" width="220" height="220">
      {grid.map(lv => {
        const gp = AXES.map((_, i) => `${cx + R * lv * Math.cos(angleOf(i))},${cy + R * lv * Math.sin(angleOf(i))}`).join(" ");
        return <polygon key={lv} points={gp} fill="none" stroke="rgba(139,92,246,0.25)" strokeWidth="1" />;
      })}
      {AXES.map((_, i) => <line key={i} x1={cx} y1={cy} x2={cx + R * Math.cos(angleOf(i))} y2={cy + R * Math.sin(angleOf(i))} stroke="rgba(139,92,246,0.25)" strokeWidth="1" />)}
      <polygon points={poly} fill="rgba(124,58,237,0.25)" stroke="#7c3aed" strokeWidth="2" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill={AXIS_COLORS[AXES[i]]} stroke={BG} strokeWidth="2" />)}
      {AXES.map((label, i) => {
        const lx = cx + (R + 28) * Math.cos(angleOf(i));
        const ly = cy + (R + 28) * Math.sin(angleOf(i));
        const anchor: "end" | "start" | "middle" = lx < cx - 8 ? "end" : lx > cx + 8 ? "start" : "middle";
        return (
          <g key={label}>
            <text x={lx} y={ly - 5} textAnchor={anchor} fontSize="10" fill={AXIS_COLORS[label]} fontWeight="700">{label}</text>
            <text x={lx} y={ly + 9} textAnchor={anchor} fontSize="11" fill="white" fontWeight="800">{scores[label] ?? 5}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function SummaryCard({ userName, summary, extra }: { userName: string; summary: FortuneSummary; extra: ExtraFortune | null }) {
  const today = new Date().toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" });
  return (
    <div
      style={{
        width: CARD_W, background: BG, color: "#e2e8f0",
        fontFamily: '"Hiragino Mincho ProN", "Yu Mincho", serif',
        padding: "48px 56px", boxSizing: "border-box",
      }}
    >
      {/* ヘッダー */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 2 }}>
          <span style={{ color: "#c4b5fd" }}>uran</span>
          <span style={{ color: "#818cf8" }}>AI</span>
        </div>
        <div style={{ fontSize: 12, color: "#6b7280" }}>四柱推命 AI診断 ／ {today}</div>
      </div>

      {/* 名前 + キャッチフレーズ */}
      <div style={{ textAlign: "center", marginBottom: 36, padding: "28px 24px", background: "rgba(124,58,237,0.12)", borderRadius: 16, border: "1px solid rgba(124,58,237,0.25)" }}>
        <div style={{ fontSize: 13, color: "#a78bfa", letterSpacing: 4, marginBottom: 8 }}>YOUR DESTINY</div>
        <div style={{ fontSize: 15, color: "#94a3b8", marginBottom: 6 }}>{userName} さんは</div>
        <div style={{ fontSize: 26, fontWeight: 800, color: "#c4b5fd", lineHeight: 1.4 }}>{summary.catchphrase}</div>
      </div>

      {/* レーダーチャート + スコア */}
      <div style={{ display: "flex", gap: 32, alignItems: "center", marginBottom: 32 }}>
        <MiniRadar scores={summary.scores} />
        <div style={{ flex: 1 }}>
          {AXES.map(label => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: AXIS_COLORS[label], width: 56, textAlign: "right" }}>{label}</span>
              <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ width: `${(summary.scores[label] ?? 5) * 10}%`, height: "100%", background: AXIS_COLORS[label], borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#e2e8f0", width: 16 }}>{summary.scores[label] ?? 5}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 開運キーワード */}
      {extra?.lucky && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, color: "#a78bfa", letterSpacing: 3, marginBottom: 12 }}>✨ 開運キーワード</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {[
              { icon: "🎨", label: "ラッキーカラー", value: extra.lucky.color },
              { icon: "💎", label: "開運アイテム", value: extra.lucky.item },
              { icon: "🧭", label: "ラッキー方角", value: extra.lucky.direction },
              { icon: "🔢", label: "ラッキーナンバー", value: String(extra.lucky.number) },
              { icon: "🌸", label: "ラッキーフラワー", value: extra.lucky.flower },
              { icon: "🍀", label: "開運フード", value: extra.lucky.food },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ background: "rgba(124,58,237,0.1)", borderRadius: 10, padding: "10px 12px", border: "1px solid rgba(124,58,237,0.2)" }}>
                <div style={{ fontSize: 16, marginBottom: 2 }}>{icon}</div>
                <div style={{ fontSize: 10, color: "#a78bfa", marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 前世 */}
      {extra?.pastLife && (
        <div style={{ background: "rgba(99,102,241,0.1)", borderRadius: 12, padding: "16px 20px", border: "1px solid rgba(99,102,241,0.2)", marginBottom: 28 }}>
          <div style={{ fontSize: 12, color: "#818cf8", marginBottom: 6 }}>🔮 前世タイプ</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#c4b5fd", marginBottom: 6 }}>【{extra.pastLife.type}】</div>
          <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>{extra.pastLife.description}</div>
        </div>
      )}

      {/* フッター */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 16, textAlign: "center", fontSize: 11, color: "#4b5563" }}>
        uranAI — 四柱推命 AI診断　https://uranai-tan.vercel.app
      </div>
    </div>
  );
}


export default function ExportSection({ userName, summary, extra }: Omit<Props, "items">) {
  const handlePdf = () => window.print();

  return (
    <>
      {/* ダウンロードボタン */}
      <div className="no-print rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-violet-950/50 fade-in">
        <p className="text-amber-400/80 text-xs text-center mb-5 leading-relaxed">
          ※ このページを離れると結果を振り返ることができなくなるので、保存することを推奨します。
        </p>
        <button
          onClick={handlePdf}
          className="w-full py-3.5 rounded-xl font-bold text-base text-white relative overflow-hidden group transition-all"
          style={{
            background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
            boxShadow: "0 0 30px rgba(124,58,237,0.3)",
          }}
        >
          <span className="relative z-10">🖨 結果をPDFで保存する</span>
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
        <p className="text-slate-600 text-xs mt-2 text-center">ブラウザの印刷ダイアログから「PDFに保存」を選択してください</p>
      </div>
    </>
  );
}
