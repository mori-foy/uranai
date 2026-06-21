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

    // ── 1回目：23項目の詳細診断 ──────────────────────────────
    const itemsPrompt = `あなたは四柱推命の専門家です。以下の情報をもとに${nameLabel}の命式を詳しく分析してください。
回答文中で依頼者を指す際は必ず「${nameLabel}」と呼ぶこと。「あなた」「この方」「ご本人」などは使わないこと。

${profile}
現在の年：2026年

以下の23項目を分析してください：
1. ${nameLabel}の八字（年柱・月柱・日柱・時柱）と大運の算出
2. ${nameLabel}の五行のバランスと喜忌（必要な五行・避けるべき五行）
3. ${nameLabel}の十神の配置と格局の判定
4. ${nameLabel}の2026年の流年運勢（仕事・恋愛・金運）
5. ${nameLabel}の今後3年間（2027年・2028年・2029年）で特に注意すべき時期（2026年以前の年は一切言及しないこと）
6. ${nameLabel}への総合的なアドバイス
7. ${nameLabel}はどんなタイプの相手と相性が良い？
8. ${nameLabel}の2026年の恋愛運はどうか？出会いのチャンスはある？
9. ${nameLabel}が恋愛で気をつけるべきポイントは？
10. ${nameLabel}はどの時期に良い出会いが期待できる？
11. ${nameLabel}の理想のパートナーの特徴（五行的な相性から）
12. ${nameLabel}に向いている業界・職種は？
13. ${nameLabel}の2026年の仕事運と金運の見通し
14. ${nameLabel}が収入を伸ばすために把握すべきチャンス
15. ${nameLabel}が避けるべきリスクや注意点
16. ${nameLabel}の日主から読み取れる核心的な性格
17. ${nameLabel}の長所と短所
18. 他人から見た${nameLabel}の印象と、本当の${nameLabel}とのギャップ
19. ${nameLabel}の隠れた才能・潜在能力
20. ${nameLabel}の人間関係の傾向（友人・恋人・職場）
21. ${nameLabel}のストレスへの対処法と心の安定のためのアドバイス
22. ${nameLabel}の五行のバランスから見た体質の特徴
23. ${nameLabel}が特に弱りやすい臓器や部位

重要：項目5は必ず2027年・2028年・2029年の3年分を具体的に記述すること。すべての項目で「あなた」は使わず「${nameLabel}」を使うこと。

JSONのみ出力（\`\`\`不要）：
{
  "items": [
    { "number": 1, "title": "八字（四柱）と大運", "content": "..." },
    { "number": 2, "title": "五行のバランスと喜忌", "content": "..." },
    ...23項目すべて
  ]
}`;

    let itemsRaw: string;
    try {
      itemsRaw = await callOpenAI(itemsPrompt);
    } catch {
      return NextResponse.json({ error: "AIとの通信に失敗しました。もう一度お試しください。" }, { status: 500 });
    }

    let itemsParsed: { items: { number: number; title: string; content: string }[] };
    try {
      itemsParsed = parseJSON(itemsRaw);
    } catch {
      return NextResponse.json({ error: "AIの応答解析に失敗しました。もう一度お試しください。" }, { status: 500 });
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
      // サマリー生成失敗は致命的でないので items だけ返す
      return NextResponse.json({ items: itemsParsed.items });
    }

    let summary: { catchphrase: string; compatibilityHeading: string; scores: Record<string, number> };
    try {
      summary = parseJSON(summaryRaw);
    } catch {
      return NextResponse.json({ items: itemsParsed.items });
    }

    return NextResponse.json({ summary, items: itemsParsed.items });
  } catch (err) {
    console.error("Fortune API error:", err);
    return NextResponse.json({ error: "通信エラーが発生しました。もう一度お試しください。" }, { status: 500 });
  }
}
