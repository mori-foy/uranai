import { NextRequest, NextResponse } from "next/server";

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
    const prompt = `以下の二人の四柱推命の相性を分析してください。
回答中で依頼者を指す際は必ず「${selfLabel}」、相手を指す際は必ず「${partnerLabel}」と呼ぶこと。「あなた」は絶対に使わないこと。

（${selfLabel}の情報：生年月日${selfYear}年${selfMonth}月${selfDay}日、出生時刻${selfTimeStr}、出身地${selfBirthplaceStr}、性別${selfGender}）
（${partnerLabel}の情報：生年月日${partnerYear}年${partnerMonth}月${partnerDay}日、出生時刻${partnerTimeStr}、性別${partnerGender}）

1. ${selfLabel}と${partnerLabel}の性格の相性（合う部分・ぶつかりやすい部分）
2. ${selfLabel}と${partnerLabel}の恋愛・結婚の相性スコア（100点満点で）
3. ${selfLabel}と${partnerLabel}が関係を長続きさせるためのアドバイス
4. ${selfLabel}と${partnerLabel}が一緒に取り組むと成功しやすいこと
5. ${selfLabel}と${partnerLabel}が注意すべき時期やタイミング

回答は以下のJSON形式で出力してください（マークダウンの\`\`\`は不要、JSONのみ出力）：
{
  "items": [
    { "number": 1, "title": "性格の相性", "content": "..." },
    { "number": 2, "title": "恋愛・結婚の相性スコア", "content": "..." },
    { "number": 3, "title": "関係を長続きさせるためのアドバイス", "content": "..." },
    { "number": 4, "title": "一緒に取り組むと成功しやすいこと", "content": "..." },
    { "number": 5, "title": "注意すべき時期やタイミング", "content": "..." }
  ]
}`;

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
      return NextResponse.json({ error: "AIとの通信に失敗しました。もう一度お試しください。" }, { status: 500 });
    }

    const data = await res.json();
    const raw = data.choices?.[0]?.message?.content ?? "";
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json({ error: "AIの応答解析に失敗しました。もう一度お試しください。" }, { status: 500 });
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Compatibility API error:", err);
    return NextResponse.json({ error: "通信エラーが発生しました。もう一度お試しください。" }, { status: 500 });
  }
}
