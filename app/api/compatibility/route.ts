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
      temperature: 0.7,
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
    const { selfName, selfYear, selfMonth, selfDay, selfTime, selfBirthplace, selfGender, partnerName, partnerYear, partnerMonth, partnerDay, partnerTime, partnerGender } = await req.json();

    if (!selfYear || !selfMonth || !selfDay || !selfGender || !partnerYear || !partnerMonth || !partnerDay || !partnerGender) {
      return NextResponse.json({ error: "入力項目が不足しています。" }, { status: 400 });
    }

    const selfDate = new Date(Number(selfYear), Number(selfMonth) - 1, Number(selfDay));
    const partnerDate = new Date(Number(partnerYear), Number(partnerMonth) - 1, Number(partnerDay));
    if (isNaN(selfDate.getTime()) || isNaN(partnerDate.getTime())) {
      return NextResponse.json({ error: "生年月日が正しくありません。" }, { status: 400 });
    }

    const selfTimeStr = selfTime || "不明";
    const partnerTimeStr = partnerTime || "不明";
    const selfBirthplaceStr = selfBirthplace || "不明";

    const selfLabel = selfName ? `${selfName}さん` : "依頼者";
    const partnerLabel = partnerName ? `${partnerName}さん` : "相手";

    const mainPrompt = `以下の二人の四柱推命の相性を詳しく分析してください。
回答中で依頼者を指す際は必ず「${selfLabel}」、相手を指す際は必ず「${partnerLabel}」と呼ぶこと。「あなた」は絶対に使わないこと。
各項目は5〜8文の具体的で読み応えのある内容にすること。

（${selfLabel}の情報：生年月日${selfYear}年${selfMonth}月${selfDay}日、出生時刻${selfTimeStr}、出身地${selfBirthplaceStr}、性別${selfGender}）
（${partnerLabel}の情報：生年月日${partnerYear}年${partnerMonth}月${partnerDay}日、出生時刻${partnerTimeStr}、性別${partnerGender}）

以下10項目を分析し、JSONのみ出力（\`\`\`不要）：
{
  "items": [
    { "number": 1, "title": "性格の相性", "content": "${selfLabel}と${partnerLabel}の性格の合う部分・ぶつかりやすい部分を五行・十神の観点から具体的に" },
    { "number": 2, "title": "恋愛・結婚の総合スコア", "content": "100点満点で評価し、その根拠を命式から詳しく説明" },
    { "number": 3, "title": "二人の五行バランス分析", "content": "二人の五行を合わせたときの強み・弱みと、それが関係に与える影響" },
    { "number": 4, "title": "ケンカの原因と仲直りのコツ", "content": "命式から読み取れる衝突パターンと、効果的な関係修復の方法" },
    { "number": 5, "title": "結婚・長期関係への向き不向き", "content": "二人の命式から見た長期的な関係の可能性と注意点" },
    { "number": 6, "title": "関係を長続きさせるためのアドバイス", "content": "二人が意識すべき具体的な行動・心がけ" },
    { "number": 7, "title": "一緒にいると高まる運気・下がる運気", "content": "二人でいることでプラスになる運気とマイナスになりやすい運気" },
    { "number": 8, "title": "お互いの「癒し」と「刺激」", "content": "二人がお互いに与える癒しの要素と成長のための刺激の要素" },
    { "number": 9, "title": "一緒に取り組むと成功しやすいこと", "content": "二人の命式の組み合わせが活きる共同プロジェクト・趣味・ライフスタイル" },
    { "number": 10, "title": "注意すべき時期とタイミング", "content": "2026〜2028年の具体的な注意時期と乗り越え方" }
  ],
  "scoreBreakdown": {
    "恋愛": 0〜100の整数,
    "価値観": 0〜100の整数,
    "コミュニケーション": 0〜100の整数,
    "将来設計": 0〜100の整数,
    "日常生活": 0〜100の整数
  },
  "scenes": [
    "二人が上手くいく具体的なシーン1（30〜50文字）",
    "シーン2（30〜50文字）",
    "シーン3（30〜50文字）",
    "シーン4（30〜50文字）"
  ],
  "forecast": [
    { "period": "今後3ヶ月", "description": "関係の変化予測（50〜70文字）" },
    { "period": "半年後", "description": "関係の変化予測（50〜70文字）" },
    { "period": "1年後", "description": "関係の変化予測（50〜70文字）" },
    { "period": "3年後", "description": "関係の変化予測（50〜70文字）" }
  ],
  "typeAnalysis": {
    "selfType": "${selfLabel}の命式タイプを一言（例：情熱の炎タイプ、穏やかな大地タイプ）",
    "partnerType": "${partnerLabel}の命式タイプを一言",
    "combinationType": "二人の組み合わせを表すキャッチコピー（20〜30文字、例：「炎と風が共鳴する、加速する二人」）",
    "description": "この組み合わせの本質を80〜120文字で説明"
  },
  "monthlyCalendar": [
    { "month": 1, "score": 1〜10の整数, "description": "この月の二人の相性ポイント（25文字以内）" },
    { "month": 2, "score": 1〜10の整数, "description": "..." },
    { "month": 3, "score": 1〜10の整数, "description": "..." },
    { "month": 4, "score": 1〜10の整数, "description": "..." },
    { "month": 5, "score": 1〜10の整数, "description": "..." },
    { "month": 6, "score": 1〜10の整数, "description": "..." },
    { "month": 7, "score": 1〜10の整数, "description": "..." },
    { "month": 8, "score": 1〜10の整数, "description": "..." },
    { "month": 9, "score": 1〜10の整数, "description": "..." },
    { "month": 10, "score": 1〜10の整数, "description": "..." },
    { "month": 11, "score": 1〜10の整数, "description": "..." },
    { "month": 12, "score": 1〜10の整数, "description": "..." }
  ]
}`;

    const raw = await callOpenAI(mainPrompt);

    let parsed;
    try {
      parsed = parseJSON(raw);
    } catch {
      return NextResponse.json({ error: "AIの応答解析に失敗しました。もう一度お試しください。" }, { status: 500 });
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Compatibility API error:", err);
    return NextResponse.json({ error: "通信エラーが発生しました。もう一度お試しください。" }, { status: 500 });
  }
}
