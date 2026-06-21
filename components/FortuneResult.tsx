"use client";

import { useState } from "react";
import { FortuneItem } from "@/lib/types";
import { FORTUNE_GROUPS } from "@/lib/constants";
import ShareButtons from "./ShareButtons";

interface Props {
  items: FortuneItem[];
  userName: string;
}

const FREE_ITEMS = 3;

const GROUP_STYLE: Record<string, {
  icon: string;
  heading: string;    // 見出しテキスト色
  bar: string;        // 左アクセントバー色
  badge: string;      // 番号バッジ背景
  badgeText: string;  // 番号バッジ文字色
  border: string;     // カードボーダー色
  cardBg: string;     // カード背景色
}> = {
  "基本命式": {
    icon: "☯",
    heading: "text-amber-300",
    bar: "bg-amber-400",
    badge: "bg-amber-400/20",
    badgeText: "text-amber-300",
    border: "border-amber-400/20",
    cardBg: "bg-amber-400/5",
  },
  "2026年の運勢": {
    icon: "✦",
    heading: "text-sky-300",
    bar: "bg-sky-400",
    badge: "bg-sky-400/20",
    badgeText: "text-sky-300",
    border: "border-sky-400/20",
    cardBg: "bg-sky-400/5",
  },
  "総合アドバイス": {
    icon: "◈",
    heading: "text-emerald-300",
    bar: "bg-emerald-400",
    badge: "bg-emerald-400/20",
    badgeText: "text-emerald-300",
    border: "border-emerald-400/20",
    cardBg: "bg-emerald-400/5",
  },
  "恋愛運": {
    icon: "♡",
    heading: "text-rose-300",
    bar: "bg-rose-400",
    badge: "bg-rose-400/20",
    badgeText: "text-rose-300",
    border: "border-rose-400/20",
    cardBg: "bg-rose-400/5",
  },
  "仕事・金運": {
    icon: "◇",
    heading: "text-yellow-300",
    bar: "bg-yellow-400",
    badge: "bg-yellow-400/20",
    badgeText: "text-yellow-300",
    border: "border-yellow-400/20",
    cardBg: "bg-yellow-400/5",
  },
  "性格・才能": {
    icon: "✧",
    heading: "text-violet-300",
    bar: "bg-violet-400",
    badge: "bg-violet-400/20",
    badgeText: "text-violet-300",
    border: "border-violet-400/20",
    cardBg: "bg-violet-400/5",
  },
  "人間関係・メンタル": {
    icon: "☽",
    heading: "text-indigo-300",
    bar: "bg-indigo-400",
    badge: "bg-indigo-400/20",
    badgeText: "text-indigo-300",
    border: "border-indigo-400/20",
    cardBg: "bg-indigo-400/5",
  },
  "体質": {
    icon: "⊕",
    heading: "text-teal-300",
    bar: "bg-teal-400",
    badge: "bg-teal-400/20",
    badgeText: "text-teal-300",
    border: "border-teal-400/20",
    cardBg: "bg-teal-400/5",
  },
};

const DEFAULT_STYLE = GROUP_STYLE["性格・才能"];

export default function FortuneResult({ items, userName }: Props) {
  const [revealed, setRevealed] = useState(false);

  const groupedItems = FORTUNE_GROUPS.map(({ label, range }) => ({
    label,
    items: items.filter((it) => it.number >= range[0] && it.number <= range[1]),
  }));

  return (
    <div className="space-y-8 fade-in">
      {/* ヘッダー */}
      <div className="text-center pb-2">
        <p className="text-violet-400 text-xs tracking-widest uppercase mb-2">Result</p>
        <h2 className="text-xl font-bold text-white">
          {userName} さんの命式診断
        </h2>
        <div className="mt-3 flex items-center justify-center gap-3">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-violet-500/50" />
          <div className="w-1 h-1 rounded-full bg-violet-400" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-violet-500/50" />
        </div>
      </div>

      <div className="relative">
        {groupedItems.map(({ label, items: groupItems }) => {
          if (groupItems.length === 0) return null;
          const allBlurred = !revealed && groupItems.every((it) => it.number > FREE_ITEMS);
          const s = GROUP_STYLE[label] ?? DEFAULT_STYLE;

          return (
            <section key={label} className={`mb-8 ${allBlurred ? "select-none" : ""}`}>
              {/* グループ見出し */}
              <h3 className={`text-sm font-bold ${s.heading} mb-3 flex items-center gap-2`}>
                <span className={`w-1 h-4 rounded-full ${s.bar} inline-block`} />
                <span className="text-base leading-none">{s.icon}</span>
                {label}
              </h3>

              <div className="space-y-2.5">
                {groupItems.map((item) => {
                  const blurred = !revealed && item.number > FREE_ITEMS;
                  return (
                    <div
                      key={item.number}
                      className={`rounded-xl p-4 border ${s.border} ${s.cardBg} backdrop-blur transition-all ${blurred ? "blur-sm pointer-events-none" : ""}`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.badge} ${s.badgeText}`}>
                          {item.number}
                        </span>
                        <p className={`${s.badgeText} font-semibold text-xs tracking-wide`}>
                          {item.title}
                        </p>
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                        {item.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}

        {/* ブラーオーバーレイ */}
        {!revealed && (
          <div
            className="absolute left-0 right-0 bottom-0 flex flex-col items-center justify-end pb-6"
            style={{ top: "calc(100% - 380px)" }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#03071a]/80 to-[#03071a] rounded-b-xl pointer-events-none" />
            <div className="relative z-10 text-center px-4">
              <p className="text-slate-400 text-xs mb-4">
                残り {items.length - FREE_ITEMS} 項目の詳細診断
              </p>
              <button
                onClick={() => {
                  // TODO: 本来はここで決済処理を行う
                  setRevealed(true);
                }}
                className="px-8 py-4 rounded-2xl font-bold text-base text-white relative overflow-hidden group transition-all"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
                  boxShadow: "0 0 40px rgba(124,58,237,0.5), 0 0 80px rgba(79,70,229,0.2)",
                }}
              >
                <span className="relative z-10">✦ 結果を見る（税込500円）</span>
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>
        )}
      </div>

      {revealed && (
        <div className="fade-in pt-4 border-t border-white/10">
          <ShareButtons userName={userName} />
        </div>
      )}
    </div>
  );
}
