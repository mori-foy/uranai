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

export default function FortuneResult({ items, userName }: Props) {
  const [revealed, setRevealed] = useState(false);

  const groupedItems = FORTUNE_GROUPS.map(({ label, range }) => ({
    label,
    items: items.filter((it) => it.number >= range[0] && it.number <= range[1]),
  }));

  return (
    <div className="space-y-8 fade-in">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-amber-300 mb-1">
          {userName} さんの命式診断結果
        </h2>
        <p className="text-slate-400 text-sm">四柱推命による詳細分析</p>
      </div>

      <div className="relative">
        {/* 全グループ表示 */}
        {groupedItems.map(({ label, items: groupItems }) => {
          if (groupItems.length === 0) return null;
          const allBlurred = !revealed && groupItems.every((it) => it.number > FREE_ITEMS);

          return (
            <section key={label} className="mb-8">
              <h3 className="text-amber-400 font-bold text-base mb-3 flex items-center gap-2">
                <span className="w-1 h-4 bg-amber-400 rounded-full inline-block" />
                {label}
              </h3>
              <div className={`space-y-3 ${allBlurred && !revealed ? "select-none" : ""}`}>
                {groupItems.map((item) => {
                  const blurred = !revealed && item.number > FREE_ITEMS;
                  return (
                    <div
                      key={item.number}
                      className={`rounded-xl p-4 border bg-slate-800/60 border-slate-700 ${blurred ? "blur-sm pointer-events-none" : ""}`}
                    >
                      <p className="text-amber-300 font-semibold text-sm mb-1">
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
          <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-end pb-8"
            style={{ top: "calc(100% - 420px)" }}>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/80 to-slate-950 rounded-b-xl pointer-events-none" />
            <div className="relative z-10 text-center px-4">
              <p className="text-slate-300 mb-4 text-sm">
                残り {items.length - FREE_ITEMS} 項目の診断結果を表示します
              </p>
              <button
                onClick={() => {
                  // TODO: 本来はここで決済処理を行う
                  setRevealed(true);
                }}
                className="px-8 py-4 rounded-2xl font-bold text-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-xl shadow-purple-900/50 transition-all"
              >
                結果を見る（税込500円）
              </button>
            </div>
          </div>
        )}
      </div>

      {/* シェアボタン（全文表示後） */}
      {revealed && (
        <div className="fade-in">
          <ShareButtons userName={userName} />
        </div>
      )}
    </div>
  );
}
