"use client";

import { UserInput } from "@/lib/types";

interface Props {
  input: UserInput;
  onChange: (input: UserInput) => void;
  onSubmit: () => void;
  loading: boolean;
}

const PREFECTURES = [
  "北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県",
  "茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県",
  "新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県",
  "静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県",
  "奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県",
  "徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県",
  "熊本県","大分県","宮崎県","鹿児島県","沖縄県",
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);

function getDays(year: string, month: string) {
  if (!year || !month) return Array.from({ length: 31 }, (_, i) => i + 1);
  return Array.from(
    { length: new Date(Number(year), Number(month), 0).getDate() },
    (_, i) => i + 1
  );
}

const labelClass = "block text-violet-300 text-xs font-semibold mb-1.5 tracking-wide uppercase";
const fieldClass =
  "w-full min-w-0 bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-slate-100 text-base sm:text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition placeholder:text-slate-600";

export default function FortuneForm({ input, onChange, onSubmit, loading }: Props) {
  const days = getDays(input.year, input.month);
  const update = (key: keyof UserInput, value: string) => onChange({ ...input, [key]: value });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-5">
      {/* 本名 */}
      <div>
        <label className={labelClass}>本名 <span className="text-red-400 normal-case">*</span></label>
        <input
          type="text"
          required
          placeholder="山田 太郎"
          value={input.name}
          onChange={(e) => update("name", e.target.value)}
          className={fieldClass}
        />
      </div>

      {/* 生年月日 */}
      <div>
        <label className={labelClass}>
          生年月日（西暦）<span className="text-red-400 normal-case"> *</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { placeholder: "年", value: input.year, key: "year", options: years, label: (v: number) => `${v}年` },
            { placeholder: "月", value: input.month, key: "month", options: months, label: (v: number) => `${v}月` },
            { placeholder: "日", value: input.day, key: "day", options: days, label: (v: number) => `${v}日` },
          ].map(({ placeholder, value, key, options, label }) => (
            <select
              key={key}
              required
              value={value}
              onChange={(e) => update(key as keyof UserInput, e.target.value)}
              className={fieldClass}
            >
              <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>{placeholder}</option>
              {options.map((v) => (
                <option key={v} value={v} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>{label(v)}</option>
              ))}
            </select>
          ))}
        </div>
      </div>

      {/* 出生時刻 */}
      <div>
        <label className={labelClass}>
          出生時刻
          <span className="ml-2 text-slate-500 font-normal normal-case text-xs">（任意）</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={input.time ? input.time.split(":")[0] : ""}
            onChange={(e) => {
              const min = input.time ? input.time.split(":")[1] ?? "00" : "00";
              update("time", e.target.value ? `${e.target.value}:${min}` : "");
            }}
            className={fieldClass}
          >
            <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>時</option>
            {Array.from({ length: 24 }, (_, i) => i).map((h) => (
              <option key={h} value={String(h).padStart(2, "0")} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>
                {String(h).padStart(2, "0")}時
              </option>
            ))}
          </select>
          <select
            value={input.time ? input.time.split(":")[1] ?? "" : ""}
            onChange={(e) => {
              const hour = input.time ? input.time.split(":")[0] ?? "00" : "00";
              update("time", e.target.value ? `${hour}:${e.target.value}` : "");
            }}
            className={fieldClass}
          >
            <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>分</option>
            {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
              <option key={m} value={String(m).padStart(2, "0")} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>
                {String(m).padStart(2, "0")}分
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 性別 */}
      <div>
        <label className={labelClass}>性別 <span className="text-red-400 normal-case">*</span></label>
        <div className="flex gap-4">
          {(["男", "女"] as const).map((g) => (
            <label key={g} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="gender"
                value={g}
                required
                checked={input.gender === g}
                onChange={() => update("gender", g)}
                className="accent-violet-400 w-4 h-4"
              />
              <span className="text-slate-300 text-sm group-hover:text-white transition">{g}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 出身地 */}
      <div>
        <label className={labelClass}>出身地 <span className="text-red-400 normal-case">*</span></label>
        <select
          required
          value={input.birthplace}
          onChange={(e) => update("birthplace", e.target.value)}
          className={fieldClass}
        >
          <option value="" style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>都道府県を選択</option>
          {PREFECTURES.map((p) => (
            <option key={p} value={p} style={{ backgroundColor: '#1a0e2e', color: '#e2e8f0' }}>{p}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2 px-1 py-2.5 rounded-lg bg-violet-950/40 border border-violet-500/15">
        <span className="text-violet-400 text-base shrink-0">🔒</span>
        <p className="text-slate-400 text-xs leading-relaxed">
          入力された個人情報はサーバーに保存されません。占い目的のみに使用します。
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 rounded-xl font-bold text-base relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        style={{
          background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
          boxShadow: "0 0 30px rgba(124,58,237,0.3)",
        }}
      >
        <span className="relative z-10 text-white tracking-wide">
          {loading ? "占い中…" : "✦ 診断を始める ✦"}
        </span>
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
    </form>
  );
}
