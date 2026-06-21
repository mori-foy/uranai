"use client";

import { useState } from "react";
import { FortuneItem, UserInput } from "@/lib/types";

interface Props {
  selfInput: UserInput;
}

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);

function getDays(year: string, month: string) {
  if (!year || !month) return Array.from({ length: 31 }, (_, i) => i + 1);
  return Array.from({ length: new Date(Number(year), Number(month), 0).getDate() }, (_, i) => i + 1);
}

const inputClass =
  "w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition";

export default function CompatibilitySection({ selfInput }: Props) {
  const [partnerYear, setPartnerYear] = useState("");
  const [partnerMonth, setPartnerMonth] = useState("");
  const [partnerDay, setPartnerDay] = useState("");
  const [partnerTime, setPartnerTime] = useState("");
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
          selfYear: selfInput.year,
          selfMonth: selfInput.month,
          selfDay: selfInput.day,
          selfTime: selfInput.time,
          selfBirthplace: selfInput.birthplace,
          selfGender: selfInput.gender,
          partnerYear,
          partnerMonth,
          partnerDay,
          partnerTime,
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
    <section className="mt-16 border-t border-slate-800 pt-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-purple-300 mb-2">相性診断</h2>
        <p className="text-slate-400 text-sm">相性を知りたい人について教えてください</p>
        {!selfInput.year && (
          <p className="text-amber-400 text-xs mt-2">
            ※ 上部のフォームで自分の情報を先に入力してください
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 max-w-lg mx-auto">
        {/* 相手の生年月日 */}
        <div>
          <label className="block text-purple-300 text-sm font-semibold mb-1">
            相手の生年月日（新暦）<span className="text-red-400">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <select
              required
              value={partnerYear}
              onChange={(e) => setPartnerYear(e.target.value)}
              className={inputClass}
            >
              <option value="">年</option>
              {years.map((y) => <option key={y} value={y}>{y}年</option>)}
            </select>
            <select
              required
              value={partnerMonth}
              onChange={(e) => setPartnerMonth(e.target.value)}
              className={inputClass}
            >
              <option value="">月</option>
              {months.map((m) => <option key={m} value={m}>{m}月</option>)}
            </select>
            <select
              required
              value={partnerDay}
              onChange={(e) => setPartnerDay(e.target.value)}
              className={inputClass}
            >
              <option value="">日</option>
              {days.map((d) => <option key={d} value={d}>{d}日</option>)}
            </select>
          </div>
        </div>

        {/* 相手の出生時刻（任意） */}
        <div>
          <label className="block text-purple-300 text-sm font-semibold mb-1">
            相手の出生時刻
            <span className="ml-2 text-slate-400 font-normal text-xs">（任意）</span>
          </label>
          <input
            type="time"
            value={partnerTime}
            onChange={(e) => setPartnerTime(e.target.value)}
            className={inputClass}
          />
        </div>

        {/* 相手の性別 */}
        <div>
          <label className="block text-purple-300 text-sm font-semibold mb-1">
            相手の性別 <span className="text-red-400">*</span>
          </label>
          <div className="flex gap-4">
            {(["男", "女"] as const).map((g) => (
              <label key={g} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="partnerGender"
                  value={g}
                  required
                  checked={partnerGender === g}
                  onChange={() => setPartnerGender(g)}
                  className="accent-purple-400 w-4 h-4"
                />
                <span className="text-slate-200">{g}</span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-sm text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !selfInput.year}
          className="w-full py-3.5 rounded-xl font-bold text-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-900/30"
        >
          {loading ? "診断中…" : "相性を診断する（税込300円）"}
        </button>
      </form>

      {/* ローディング */}
      {loading && (
        <div className="mt-8 space-y-3 max-w-lg mx-auto">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl shimmer" />
          ))}
        </div>
      )}

      {/* 結果表示 */}
      {result && !loading && (
        <div className="mt-8 space-y-4 max-w-lg mx-auto fade-in">
          <h3 className="text-center text-purple-300 font-bold text-lg">相性診断結果</h3>
          {result.map((item) => (
            <div
              key={item.number}
              className="rounded-xl p-4 bg-slate-800/60 border border-slate-700"
            >
              <p className="text-purple-300 font-semibold text-sm mb-1">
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
