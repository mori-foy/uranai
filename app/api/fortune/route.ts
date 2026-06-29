import { NextRequest, NextResponse } from "next/server";

async function callOpenAI(prompt: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error("OpenAI error:", err);
    throw new Error("OpenAI API error");
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

function parseJSON(raw: string) {
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
  return JSON.parse(cleaned);
}

export async function POST(req: NextRequest) {
  try {
    const { name, year, month, day, time, birthplace, gender } = await req.json();

    if (!name || !year || !month || !day || !birthplace || !gender) {
      return NextResponse.json({ error: "入力項目が不足しています。" }, { status: 400 });
    }

    const birthDate = new Date(Number(year), Number(month) - 1, Number(day));
    if (isNaN(birthDate.getTime())) {
      return NextResponse.json({ error: "生年月日が正しくありません。" }, { status: 400 });
    }

    const timeStr = time || "不明";
    const nameLabel = `${name}さん`;
    const profile = `名前：${nameLabel}／生年月日：${year}年${month}月${day}日（西暦）／出生時刻：${timeStr}／出生地：${birthplace}／性別：${gender}`;

    // ── 1回目＆3回目：並行して診断項目とextraデータを取得 ──────────────
    const itemsPrompt = `あなたは四柱推命の専門家です。以下の情報をもとに${nameLabel}の命式を詳しく分析してください。
回答文中で依頼者を指す際は必ず「${nameLabel}」と呼ぶこと。「あなた」「この方」「ご本人」などは使わないこと。
各項目は具体的で読み応えのある内容にし、5〜8文程度の詳細な記述にすること。占い的な断言を恐れず、命式の特徴を活かした個別性の高い内容にすること。

${profile}
現在の年：2026年

以下の23項目を分析してください：
1. ${nameLabel}の八字（年柱・月柱・日柱・時柱）と大運の算出
2. ${nameLabel}の五行のバランスと喜忌（必要な五行・避けるべき五行）
3. ${nameLabel}の十神の配置と格局の判定
4. ${nameLabel}の2026年の流年運勢（仕事・恋愛・金運それぞれ具体的に）
5. ${nameLabel}の今後3年間（2027年・2028年・2029年）で特に注意すべき時期（2026年以前の年は一切言及しないこと）
6. ${nameLabel}への総合的なアドバイス（人生の方向性・開運行動・心がけるべきこと）
7. ${nameLabel}はどんなタイプの相手と相性が良い？（五行・十神の観点から具体的に）
8. ${nameLabel}の2026年の恋愛運はどうか？出会いのチャンスはある？（時期・場所・状況を具体的に）
9. ${nameLabel}が恋愛で気をつけるべきポイントは？（陥りやすいパターン・改善策を含む）
10. ${nameLabel}はどの時期に良い出会いが期待できる？（月・季節・大運の観点から）
11. ${nameLabel}の理想のパートナーの特徴（五行的な相性から詳細に）
12. ${nameLabel}に向いている業界・職種は？（なぜ向いているか理由も含めて）
13. ${nameLabel}の2026年の仕事運と金運の見通し（半期ごとの変化・チャンス時期）
14. ${nameLabel}が収入を伸ばすために把握すべきチャンス（具体的な行動・タイミング）
15. ${nameLabel}が避けるべきリスクや注意点（仕事・金銭上の落とし穴）
16. ${nameLabel}の日主から読み取れる核心的な性格（深層心理・本質的な価値観）
17. ${nameLabel}の長所と短所（長所3つ・短所3つを具体的に）
18. 他人から見た${nameLabel}の印象と、本当の${nameLabel}とのギャップ（表と裏の違い）
19. ${nameLabel}の隠れた才能・潜在能力（まだ発揮されていない可能性）
20. ${nameLabel}の人間関係の傾向（友人・恋人・職場それぞれのパターン）
21. ${nameLabel}のストレスへの対処法と心の安定のためのアドバイス（具体的な方法）
22. ${nameLabel}の五行のバランスから見た体質の特徴（強い部分・弱い部分）
23. ${nameLabel}が特に弱りやすい臓器や部位と対策（季節・食事・生活習慣）

重要：項目5は必ず2027年・2028年・2029年の3年分を具体的に記述すること。すべての項目で「あなた」は使わず「${nameLabel}」を使うこと。

JSONのみ出力（\`\`\`不要）：
{
  "items": [
    { "number": 1, "title": "八字（四柱）と大運", "content": "..." },
    { "number": 2, "title": "五行のバランスと喜忌", "content": "..." },
    ...23項目すべて
  ]
}`;

    const extraPrompt = `あなたは四柱推命の専門家です。以下のプロフィールをもとに占いデータを生成してください。
回答中で依頼者を指す際は必ず「${nameLabel}」と呼ぶこと。「あなた」は使わないこと。

${profile}
現在の年：2026年、現在の月：6月

以下のJSONのみ出力（\`\`\`不要）：
{
  "lucky": {
    "color": "命式に基づくラッキーカラー（色名を一言で）",
    "item": "開運アイテム（具体的なもの）",
    "direction": "ラッキー方角（東・西・南・北・南東など）",
    "number": ラッキーナンバー（1〜99の整数）,
    "flower": "ラッキーフラワー（花の名前）",
    "food": "開運フード（具体的な食べ物）"
  },
  "pastLife": {
    "type": "命式の五行・十神から判断した前世タイプ。必ず以下から命式に最も合うものを1つ選ぶこと：武将・剣士・忍者・騎士・女傑・革命家・預言者・僧侶・巫女・神官・錬金術師・魔術師・賢者・詩人・画家・音楽家・舞踏家・宮廷道化師・吟遊詩人・発明家・科学者・建築家・職人・大工・鍛冶師・陶芸家・医師・薬師・助産師・農夫・漁師・牧人・商人・貿易商・外交官・探検家・船乗り・地図製作者・貴族・王族・廷臣・女官・皇帝・王妃・教師・哲学者・書記・図書館員・占星術師・呪術師・巫術師。旅人は選ばないこと。",
    "description": "${nameLabel}の前世について80〜120文字の興味深い説明",
    "trait": "前世から引き継いだ特質（30文字以内）"
  },
  "career": [
    { "rank": 1, "name": "職業名", "reason": "なぜ向いているか40〜60文字" },
    { "rank": 2, "name": "職業名", "reason": "なぜ向いているか40〜60文字" },
    { "rank": 3, "name": "職業名", "reason": "なぜ向いているか40〜60文字" },
    { "rank": 4, "name": "職業名", "reason": "なぜ向いているか40〜60文字" },
    { "rank": 5, "name": "職業名", "reason": "なぜ向いているか40〜60文字" }
  ],
  "monthlyCalendar": [
    { "month": 1, "score": 1〜10の整数, "lucky": "この月の開運ポイント（30文字以内）", "caution": "注意点（25文字以内）" },
    { "month": 2, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 3, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 4, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 5, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 6, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 7, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 8, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 9, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 10, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 11, "score": 1〜10の整数, "lucky": "...", "caution": "..." },
    { "month": 12, "score": 1〜10の整数, "lucky": "...", "caution": "..." }
  ],
  "yearlyTimeline": [
    { "year": 2026, "love": 1〜10の整数, "work": 1〜10の整数, "money": 1〜10の整数, "health": 1〜10の整数, "summary": "2026年の総括（50〜70文字）" },
    { "year": 2027, "love": 1〜10の整数, "work": 1〜10の整数, "money": 1〜10の整数, "health": 1〜10の整数, "summary": "2027年の総括（50〜70文字）" },
    { "year": 2028, "love": 1〜10の整数, "work": 1〜10の整数, "money": 1〜10の整数, "health": 1〜10の整数, "summary": "2028年の総括（50〜70文字）" }
  ]
}`;

    let itemsRaw: string;
    let extraRaw: string;
    try {
      [itemsRaw, extraRaw] = await Promise.all([
        callOpenAI(itemsPrompt),
        callOpenAI(extraPrompt),
      ]);
    } catch {
      return NextResponse.json({ error: "AIとの通信に失敗しました。もう一度お試しください。" }, { status: 500 });
    }

    let itemsParsed: { items: { number: number; title: string; content: string }[] };
    try {
      itemsParsed = parseJSON(itemsRaw);
    } catch {
      return NextResponse.json({ error: "AIの応答解析に失敗しました。もう一度お試しください。" }, { status: 500 });
    }

    let extraParsed: unknown = null;
    try {
      extraParsed = parseJSON(extraRaw);
    } catch {
      // extraデータ失敗は致命的でない
    }

    // ── 2回目：診断内容を読んでサマリーを生成 ──────────────────
    const summaryPrompt = `以下は四柱推命の診断結果です。この内容をよく読んだうえで、サマリーを生成してください。

【基本情報】
${profile}

【診断内容】
${itemsParsed.items.map((it) => `${it.number}. ${it.title}：${it.content}`).join("\n")}

上記の診断内容に基づき、以下を生成してください：
- catchphrase：この人の命式の本質を一言で表す「〜な人」形式のキャッチフレーズ（10〜20文字）。診断内容から読み取れるその人固有の特徴を反映すること。
- compatibilityHeading：この人の恋愛・対人面の命式上の特徴を活かした相性診断への誘導文（20〜35文字）。名前は含めず、その人固有の個性が伝わる文章にすること。
- scores：診断内容から読み取れる実際の運勢を1〜10の整数で評価すること。全員同じ値にならないよう、診断内容の強弱を正直に反映すること。

JSONのみ出力（\`\`\`不要）：
{
  "catchphrase": "...",
  "compatibilityHeading": "...",
  "scores": {
    "恋愛運": 0,
    "仕事運": 0,
    "金運": 0,
    "健康運": 0,
    "対人運": 0,
    "総合運": 0
  }
}`;

    let summaryRaw: string;
    try {
      summaryRaw = await callOpenAI(summaryPrompt);
    } catch {
      return NextResponse.json({ items: itemsParsed.items, extra: extraParsed });
    }

    let summary: { catchphrase: string; compatibilityHeading: string; scores: Record<string, number> };
    try {
      summary = parseJSON(summaryRaw);
    } catch {
      return NextResponse.json({ items: itemsParsed.items, extra: extraParsed });
    }

    return NextResponse.json({ summary, items: itemsParsed.items, extra: extraParsed });
  } catch (err) {
    console.error("Fortune API error:", err);
    return NextResponse.json({ error: "通信エラーが発生しました。もう一度お試しください。" }, { status: 500 });
  }
}
