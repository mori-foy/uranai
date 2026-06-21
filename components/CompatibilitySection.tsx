"use client";

import { useState } from "react";
import { FortuneItem, UserInput } from "@/lib/types";

interface Props {
  selfInput: UserInput;
  catchphrase?: string;
}

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);

function getDays(year: string, month: string) {
  if (!year || !month) return Array.from({ length: 31 }, (_, i) => i + 1);
  return Array.from({ length: new Date(Number(year), Number(month), 0).getDate() }, (_, i) => i + 1);
}

const fieldClass =
  "w-full min-w-0 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition";
const labelClass = "block text-violet-300 text-xs font-semibold mb-1.5 tracking-wide uppercase";

export default function CompatibilitySection({ selfInput, catchphrase }: Props) {
  const [partnerName, setPartnerName] = useState("");
  const [partnerYear, setPartnerYear] = useState("");
  const [partnerMonth, setPartnerMonth] = useState("");
  const [partnerDay, setPartnerDay] = useState("");
  const [partnerGender, setPartnerGender] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FortuneItem[] | null>(null);
  const [error, setError] = useState("");

  const days = getDays(partnerYear, partnerMonth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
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
        setResult(data.items);
      }
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  };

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

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 相手の名前 */}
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

        {/* 相手の生年月日 */}
        <div>
          <label className={labelClass}>
            相手の生年月日（西暦）<span className="text-red-400 normal-case ml-1">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <select required value={partnerYear} onChange={(e) => setPartnerYear(e.target.value)} className={fieldClass}>
              <option value="">年</option>
              {years.map((y) => <option key={y} value={y}>{y}年</option>)}
            </select>
            <select required value={partnerMonth} onChange={(e) => setPartnerMonth(e.target.value)} className={fieldClass}>
              <option value="">月</option>
              {months.map((m) => <option key={m} value={m}>{m}月</option>)}
            </select>
            <select required value={partnerDay} onChange={(e) => setPartnerDay(e.target.value)} className={fieldClass}>
              <option value="">日</option>
              {days.map((d) => <option key={d} value={d}>{d}日</option>)}
            </select>
          </div>
        </div>

        {/* 相手の性別 */}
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

      {/* ローディング */}
      {loading && (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl shimmer opacity-50" />
          ))}
        </div>
      )}

      {/* 結果 */}
      {result && !loading && (
        <div className="mt-8 space-y-3 fade-in">
          <h3 className="text-center font-bold text-lg mb-4"
            style={{
              background: "linear-gradient(135deg, #c4b5fd 0%, #818cf8 50%, #a78bfa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {selfInput.name} さんと {partnerName} さんの相性
          </h3>
          {result.map((item) => (
            <div key={item.number} className="rounded-xl p-4 border border-violet-400/20 bg-violet-400/5 backdrop-blur">
              <p className="text-violet-300 font-semibold text-xs mb-2">
                {item.number}. {item.title}
              </p>
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                {item.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
