"use client";

import { UserInput } from "@/lib/types";

interface Props {
  input: UserInput;
  onChange: (input: UserInput) => void;
  onSubmit: () => void;
  loading: boolean;
}

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);

function getDays(year: string, month: string) {
  if (!year || !month) return Array.from({ length: 31 }, (_, i) => i + 1);
  const count = new Date(Number(year), Number(month), 0).getDate();
  return Array.from({ length: count }, (_, i) => i + 1);
}

export default function FortuneForm({ input, onChange, onSubmit, loading }: Props) {
  const days = getDays(input.year, input.month);

  const update = (key: keyof UserInput, value: string) =>
    onChange({ ...input, [key]: value });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const labelClass = "block text-amber-300 text-sm font-semibold mb-1";
  const inputClass =
    "w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-slate-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition";
  const selectClass = inputClass;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 本名 */}
      <div>
        <label className={labelClass}>本名 <span className="text-red-400">*</span></label>
        <input
          type="text"
          required
          placeholder="山田 太郎"
          value={input.name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
        />
      </div>

      {/* 生年月日 */}
      <div>
        <label className={labelClass}>
          生年月日（新暦）<span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <select
            required
            value={input.year}
            onChange={(e) => update("year", e.target.value)}
            className={selectClass}
          >
            <option value="">年</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}年</option>
            ))}
          </select>
          <select
            required
            value={input.month}
            onChange={(e) => update("month", e.target.value)}
            className={selectClass}
          >
            <option value="">月</option>
            {months.map((m) => (
              <option key={m} value={m}>{m}月</option>
            ))}
          </select>
          <select
            required
            value={input.day}
            onChange={(e) => update("day", e.target.value)}
            className={selectClass}
          >
            <option value="">日</option>
            {days.map((d) => (
              <option key={d} value={d}>{d}日</option>
            ))}
          </select>
        </div>
      </div>

      {/* 出生時刻（任意） */}
      <div>
        <label className={labelClass}>
          出生時刻
          <span className="ml-2 text-slate-400 font-normal text-xs">（任意・分からない場合は空欄）</span>
        </label>
        <input
          type="time"
          value={input.time}
          onChange={(e) => update("time", e.target.value)}
          className={inputClass}
        />
      </div>

      {/* 性別 */}
      <div>
        <label className={labelClass}>性別 <span className="text-red-400">*</span></label>
        <div className="flex gap-4">
          {(["男", "女"] as const).map((g) => (
            <label key={g} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="gender"
                value={g}
                required
                checked={input.gender === g}
                onChange={() => update("gender", g)}
                className="accent-amber-400 w-4 h-4"
              />
              <span className="text-slate-200">{g}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 出身地 */}
      <div>
        <label className={labelClass}>出身地 <span className="text-red-400">*</span></label>
        <input
          type="text"
          required
          placeholder="東京都"
          value={input.birthplace}
          onChange={(e) => update("birthplace", e.target.value)}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 rounded-xl font-bold text-lg bg-gradient-to-r from-amber-500 to-amber-400 text-slate-900 hover:from-amber-400 hover:to-amber-300 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-900/30"
      >
        {loading ? "占い中…" : "診断を始める"}
      </button>
    </form>
  );
}
