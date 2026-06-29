"use client";

import { CompatibilityResult } from "@/lib/types";

interface Props {
  selfName: string;
  partnerName: string;
  result: CompatibilityResult;
}

const BG = "#0a0515";
const CARD_W = 800;

const BREAKDOWN_AXES = ["恋愛", "価値観", "コミュニケーション", "将来設計", "日常生活"] as const;
const BREAKDOWN_COLORS: Record<string, string> = {
  恋愛: "#f9a8d4", 価値観: "#c4b5fd", コミュニケーション: "#7dd3fc",
  将来設計: "#6ee7b7", 日常生活: "#fde68a",
};

function CompatRadar({ scores }: { scores: CompatibilityResult["scoreBreakdown"] }) {
  const cx = 110, cy = 110, R = 80, n = BREAKDOWN_AXES.length;
  const angleOf = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const grid = [0.25, 0.5, 0.75, 1];
  const pts = BREAKDOWN_AXES.map((label, i) => {
    const r = (scores[label] ?? 50) / 100;
    return { x: cx + R * r * Math.cos(angleOf(i)), y: cy + R * r * Math.sin(angleOf(i)) };
  });
  const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox="0 0 220 220" width="220" height="220">
      {grid.map(lv => {
        const gp = BREAKDOWN_AXES.map((_, i) => `${cx + R * lv * Math.cos(angleOf(i))},${cy + R * lv * Math.sin(angleOf(i))}`).join(" ");
        return <polygon key={lv} points={gp} fill="none" stroke="rgba(236,72,153,0.2)" strokeWidth="1" />;
      })}
      {BREAKDOWN_AXES.map((_, i) => <line key={i} x1={cx} y1={cy} x2={cx + R * Math.cos(angleOf(i))} y2={cy + R * Math.sin(angleOf(i))} stroke="rgba(236,72,153,0.2)" strokeWidth="1" />)}
      <polygon points={poly} fill="rgba(236,72,153,0.15)" stroke="#ec4899" strokeWidth="2" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill={BREAKDOWN_COLORS[BREAKDOWN_AXES[i]]} stroke={BG} strokeWidth="2" />)}
      {BREAKDOWN_AXES.map((label, i) => {
        const lx = cx + (R + 32) * Math.cos(angleOf(i));
        const ly = cy + (R + 32) * Math.sin(angleOf(i));
        const anchor: "end" | "start" | "middle" = lx < cx - 8 ? "end" : lx > cx + 8 ? "start" : "middle";
        return (
          <g key={label}>
            <text x={lx} y={ly - 5} textAnchor={anchor} fontSize="9" fill={BREAKDOWN_COLORS[label]} fontWeight="700">{label}</text>
            <text x={lx} y={ly + 9} textAnchor={anchor} fontSize="11" fill="white" fontWeight="800">{scores[label] ?? 50}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function CompatSummaryCard({ selfName, partnerName, result }: Props) {
  const today = new Date().toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" });
  const overall = result.scoreBreakdown
    ? Math.round(Object.values(result.scoreBreakdown).reduce((a, b) => a + b, 0) / Object.values(result.scoreBreakdown).length)
    : null;

  return (
    <div style={{ width: CARD_W, background: BG, color: "#e2e8f0", fontFamily: '"Hiragino Mincho ProN","Yu Mincho",serif', padding: "48px 56px", boxSizing: "border-box" }}>
      {/* ヘッダー */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 2 }}>
          <span style={{ color: "#c4b5fd" }}>uran</span><span style={{ color: "#818cf8" }}>AI</span>
        </div>
        <div style={{ fontSize: 12, color: "#6b7280" }}>相性診断 ／ {today}</div>
      </div>

      {/* 二人の名前 */}
      <div style={{ textAlign: "center", marginBottom: 28, padding: "24px", background: "rgba(236,72,153,0.1)", borderRadius: 16, border: "1px solid rgba(236,72,153,0.2)" }}>
        <div style={{ fontSize: 13, color: "#f9a8d4", letterSpacing: 4, marginBottom: 10 }}>COMPATIBILITY</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 800, color: "#c4b5fd" }}>{selfName}</span>
          <span style={{ fontSize: 24, color: "#f9a8d4" }}>×</span>
          <span style={{ fontSize: 20, fontWeight: 800, color: "#f9a8d4" }}>{partnerName}</span>
        </div>
        {result.typeAnalysis && (
          <>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#f9a8d4", marginBottom: 6 }}>「{result.typeAnalysis.combinationType}」</div>
            <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6 }}>{result.typeAnalysis.description}</div>
          </>
        )}
      </div>

      {/* タイプバッジ */}
      {result.typeAnalysis && (
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 28 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{selfName} さん</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#a78bfa", background: "rgba(167,139,250,0.15)", padding: "4px 14px", borderRadius: 99 }}>{result.typeAnalysis.selfType}</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{partnerName} さん</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f9a8d4", background: "rgba(249,168,212,0.15)", padding: "4px 14px", borderRadius: 99 }}>{result.typeAnalysis.partnerType}</div>
          </div>
        </div>
      )}

      {/* レーダーチャート + スコア */}
      {result.scoreBreakdown && (
        <div style={{ display: "flex", gap: 32, alignItems: "center", marginBottom: 28 }}>
          <CompatRadar scores={result.scoreBreakdown} />
          <div style={{ flex: 1 }}>
            {overall !== null && (
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: "#f9a8d4", marginBottom: 4 }}>総合スコア</div>
                <div style={{ fontSize: 40, fontWeight: 800, color: "#f9a8d4", lineHeight: 1 }}>{overall}</div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>/ 100</div>
              </div>
            )}
            {BREAKDOWN_AXES.map(label => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <span style={{ fontSize: 10, color: BREAKDOWN_COLORS[label], width: 52, textAlign: "right" }}>{label}</span>
                <div style={{ flex: 1, height: 5, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ width: `${result.scoreBreakdown[label] ?? 50}%`, height: "100%", background: BREAKDOWN_COLORS[label], borderRadius: 99 }} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#e2e8f0", width: 24 }}>{result.scoreBreakdown[label] ?? 50}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 上手くいくシーン */}
      {result.scenes && result.scenes.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: "#6ee7b7", letterSpacing: 3, marginBottom: 10 }}>✦ 二人が上手くいくシーン</div>
          {result.scenes.slice(0, 3).map((s, i) => (
            <div key={i} style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6, paddingLeft: 12, borderLeft: "2px solid rgba(110,231,183,0.4)", marginBottom: 6 }}>{s}</div>
          ))}
        </div>
      )}

      {/* フッター */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 16, textAlign: "center", fontSize: 11, color: "#4b5563" }}>
        uranAI — 四柱推命 AI診断　https://uranai-tan.vercel.app
      </div>
    </div>
  );
}

export default function CompatibilityExportSection({ selfName, partnerName, result }: Props) {
  const handlePdf = () => {
    document.body.classList.add("printing-compat");
    const cleanup = () => {
      document.body.classList.remove("printing-compat");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  };

  return (
    <>
      {/* ダウンロードボタン */}
      <div className="no-print mt-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur p-5">
        <p className="text-amber-400/80 text-xs text-center mb-4 leading-relaxed">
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
