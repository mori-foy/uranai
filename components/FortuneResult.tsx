"use client";

import { useState } from "react";
import { FortuneItem } from "@/lib/types";
import { FORTUNE_GROUPS } from "@/lib/constants";
import ShareButtons from "./ShareButtons";

interface Props {
  items: FortuneItem[];
  userName: string;
  revealed: boolean;
  onReveal: () => void;
  catchphrase?: string;
}

const FREE_ITEMS = 3;

const GROUP_STYLE: Record<string, {
  icon: string;
  heading: string;
  bar: string;
  badge: string;
  badgeText: string;
  border: string;
  cardBg: string;
}> = {
  "基本命式":       { icon: "☯", heading: "text-amber-300",  bar: "bg-amber-400",  badge: "bg-amber-400/20",  badgeText: "text-amber-300",  border: "border-amber-400/20",  cardBg: "bg-amber-400/5"  },
  "2026年の運勢":   { icon: "✦", heading: "text-sky-300",    bar: "bg-sky-400",    badge: "bg-sky-400/20",    badgeText: "text-sky-300",    border: "border-sky-400/20",    cardBg: "bg-sky-400/5"    },
  "総合アドバイス": { icon: "◈", heading: "text-emerald-300",bar: "bg-emerald-400",badge: "bg-emerald-400/20",badgeText: "text-emerald-300",border: "border-emerald-400/20",cardBg: "bg-emerald-400/5"},
  "恋愛運":         { icon: "♡", heading: "text-rose-300",   bar: "bg-rose-400",   badge: "bg-rose-400/20",   badgeText: "text-rose-300",   border: "border-rose-400/20",   cardBg: "bg-rose-400/5"   },
  "仕事・金運":     { icon: "◇", heading: "text-yellow-300", bar: "bg-yellow-400", badge: "bg-yellow-400/20", badgeText: "text-yellow-300", border: "border-yellow-400/20", cardBg: "bg-yellow-400/5" },
  "性格・才能":     { icon: "✧", heading: "text-violet-300", bar: "bg-violet-400", badge: "bg-violet-400/20", badgeText: "text-violet-300", border: "border-violet-400/20", cardBg: "bg-violet-400/5" },
  "人間関係・メンタル":{ icon:"☽",heading:"text-indigo-300", bar: "bg-indigo-400", badge: "bg-indigo-400/20", badgeText: "text-indigo-300", border: "border-indigo-400/20", cardBg: "bg-indigo-400/5" },
  "体質":           { icon: "⊕", heading: "text-teal-300",   bar: "bg-teal-400",   badge: "bg-teal-400/20",   badgeText: "text-teal-300",   border: "border-teal-400/20",   cardBg: "bg-teal-400/5"   },
};

const DEFAULT_STYLE = GROUP_STYLE["性格・才能"];

function ItemCard({ item, s, blurred = false }: {
  item: FortuneItem;
  s: typeof DEFAULT_STYLE;
  blurred?: boolean;
}) {
  return (
    <div className={`rounded-xl p-4 border ${s.border} ${s.cardBg} backdrop-blur ${blurred ? "blur-sm select-none pointer-events-none" : ""}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.badge} ${s.badgeText}`}>
          {item.number}
        </span>
        <p className={`${s.badgeText} font-semibold text-xs tracking-wide`}>{item.title}</p>
      </div>
      <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{item.content}</p>
    </div>
  );
}

export default function FortuneResult({ items, userName, revealed, onReveal, catchphrase }: Props) {

  const freeItems = items.filter((it) => it.number <= FREE_ITEMS);
  const lockedItems = items.filter((it) => it.number > FREE_ITEMS);

  const groupedFree = FORTUNE_GROUPS.map(({ label, range }) => ({
    label,
    items: freeItems.filter((it) => it.number >= range[0] && it.number <= range[1]),
  })).filter((g) => g.items.length > 0);

  const groupedAll = FORTUNE_GROUPS.map(({ label, range }) => ({
    label,
    items: items.filter((it) => it.number >= range[0] && it.number <= range[1]),
  })).filter((g) => g.items.length > 0);

  // ロック時にチラ見せするアイテム（item4）のスタイル
  const peekGroup = FORTUNE_GROUPS.find(({ range }) => lockedItems[0]?.number >= range[0] && lockedItems[0]?.number <= range[1]);
  const peekStyle = peekGroup ? (GROUP_STYLE[peekGroup.label] ?? DEFAULT_STYLE) : DEFAULT_STYLE;

  return (
    <div className="space-y-8 fade-in">
      {/* ヘッダー */}
      <div className="text-center pb-2">
        <p className="text-violet-400 text-xs tracking-widest uppercase mb-2">Result</p>
        <h2 className="text-xl font-bold text-white">{userName} さんの命式診断</h2>
        <div className="mt-3 flex items-center justify-center gap-3">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-violet-500/50" />
          <div className="w-1 h-1 rounded-full bg-violet-400" />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-violet-500/50" />
        </div>
      </div>

      {/* 解放済み：全項目表示 */}
      {revealed ? (
        <div className="space-y-8">
          {groupedAll.map(({ label, items: groupItems }) => {
            const s = GROUP_STYLE[label] ?? DEFAULT_STYLE;
            return (
              <section key={label} className="mb-8">
                <h3 className={`text-sm font-bold ${s.heading} mb-3 flex items-center gap-2`}>
                  <span className={`w-1 h-4 rounded-full ${s.bar} inline-block`} />
                  <span className="text-base leading-none">{s.icon}</span>
                  {label}
                </h3>
                <div className="space-y-2.5">
                  {groupItems.map((item) => (
                    <ItemCard key={item.number} item={item} s={s} />
                  ))}
                </div>
              </section>
            );
          })}
          <div className="fade-in pt-4 border-t border-white/10">
            <ShareButtons userName={userName} catchphrase={catchphrase} />
          </div>
        </div>
      ) : (
        /* 未解放：無料分 + チラ見せ + ボタン */
        <div>
          {/* 無料の3項目 */}
          {groupedFree.map(({ label, items: groupItems }) => {
            const s = GROUP_STYLE[label] ?? DEFAULT_STYLE;
            return (
              <section key={label} className="mb-8">
                <h3 className={`text-sm font-bold ${s.heading} mb-3 flex items-center gap-2`}>
                  <span className={`w-1 h-4 rounded-full ${s.bar} inline-block`} />
                  <span className="text-base leading-none">{s.icon}</span>
                  {label}
                </h3>
                <div className="space-y-2.5">
                  {groupItems.map((item) => (
                    <ItemCard key={item.number} item={item} s={peekStyle} />
                  ))}
                </div>
              </section>
            );
          })}

          {/* チラ見せ＋ボタンエリア */}
          <div className="relative">
            {/* チラ見せ（item4 をぼかして表示） */}
            {lockedItems[0] && (
              <div className="blur-sm select-none pointer-events-none">
                <ItemCard item={lockedItems[0]} s={peekStyle} />
              </div>
            )}

            {/* グラデーションフェード＋ボタン */}
            <div className="absolute inset-0 flex flex-col items-center justify-center"
              style={{ background: "linear-gradient(to bottom, transparent 0%, rgba(3,7,26,0.85) 40%, rgba(3,7,26,1) 100%)" }}>
              <p className="text-slate-400 text-xs mb-4">
                残り {lockedItems.length} 項目の詳細診断
              </p>
              <button
                onClick={() => {
                  // TODO: 本来はここで決済処理を行う
                  onReveal();
                }}
                className="px-8 py-4 rounded-2xl font-bold text-base text-white relative overflow-hidden group transition-all"
                style={{
                  background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
                  boxShadow: "0 0 40px rgba(124,58,237,0.5), 0 0 80px rgba(79,70,229,0.2)",
                }}
              >
                <span className="relative z-10">✦ 結果を見る <span className="text-xs font-normal opacity-70">（税込500円）</span></span>
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
