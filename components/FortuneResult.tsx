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

const GROUP_ICONS: Record<string, string> = {
  "基本命式": "☯",
  "2026年の運勢": "✦",
  "総合アドバイス": "◈",
  "恋愛運": "♡",
  "仕事・金運": "◇",
  "性格・才能": "✧",
  "人間関係・メンタル": "☽",
  "体質": "⊕",
};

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

          return (
            <section key={label} className={`mb-7 ${allBlurred ? "select-none" : ""}`}>
              <h3 className="text-xs font-bold text-violet-400 tracking-widest uppercase mb-3 flex items-center gap-2">
                <span className="text-base">{GROUP_ICONS[label] ?? "✦"}</span>
                {label}
              </h3>
              <div className="space-y-2.5">
                {groupItems.map((item) => {
                  const blurred = !revealed && item.number > FREE_ITEMS;
                  return (
                    <div
                      key={item.number}
                      className={`rounded-xl p-4 border border-white/8 bg-white/4 backdrop-blur transition-all ${blurred ? "blur-sm pointer-events-none" : ""}`}
                    >
                      <p className="text-violet-300 font-semibold text-xs mb-1.5 tracking-wide">
                        {item.number}. {item.title}
                      </p>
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
