import { NextRequest, NextResponse } from "next/server";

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

    const prompt = `あなたは四柱推命の専門家です。以下の情報をもとに、私の命式を詳しく分析してください。

生年月日：${year}年${month}月${day}日（西暦）
出生時刻：${timeStr}
出生地：${birthplace}
性別：${gender}
現在の年：2026年

以下の項目を分析してください：
1. 八字（年柱・月柱・日柱・時柱）と大運の算出
2. 五行のバランスと喜忌（必要な五行・避けるべき五行）
3. 十神の配置と格局の判定
4. 2026年の流年運勢（仕事・恋愛・金運）
5. 今後3年間（2027年・2028年・2029年）で特に注意すべき時期（2026年以前の話は絶対に出さないこと）
6. 総合的なアドバイス
7. 私はどんなタイプの相手と相性が良い？
8. 2026年の恋愛運はどうか？出会いのチャンスはある？
9. 恋愛で気をつけるべきポイントは？
10. どの時期に良い出会いが期待できる？
11. 理想のパートナーの特徴（五行的な相性から）
12. 私に向いている業界・職種は？
13. 2026年の仕事運と金運の見通し
14. 収入を伸ばすために把握すべきチャンス
15. 避けるべきリスクや注意点
16. 日主から読み取れる核心的な性格
17. 長所と短所
18. 他人から見た印象と、本当の自分とのギャップ
19. 隠れた才能・潜在能力
20. 人間関係の傾向（友人・恋人・職場）
21. ストレスへの対処法と心の安定のためのアドバイス
22. 五行のバランスから見た体質の特徴
23. 特に弱りやすい臓器や部位

重要：項目5は必ず2027年・2028年・2029年の3年分を具体的に記述すること。2025年以前の年は一切言及しないこと。

回答は以下のJSON形式で出力してください（マークダウンの\`\`\`は不要、JSONのみ出力）：
{
  "summary": {
    "catchphrase": "直感力が高く、愛情深い人（例：この命式を一言で表した10〜20文字の個性的なキャッチフレーズ）",
    "compatibilityHeading": "その人の命式の恋愛・対人の特徴を踏まえた、相性診断セクションへの誘導文（例：「縁を大切にする○○さんが、本当に惹かれ合える人を探す相性診断」のように、その人の個性が伝わる20〜35文字の文章）",
    "scores": {
      "恋愛運": 8,
      "仕事運": 7,
      "金運": 6,
      "健康運": 5,
      "対人運": 9,
      "総合運": 7
    }
  },
  "items": [
    { "number": 1, "title": "八字（四柱）と大運", "content": "..." },
    { "number": 2, "title": "五行のバランスと喜忌", "content": "..." },
    ... (23項目すべてをこの形式で)
  ]
}

scoresの各値は1〜10の整数で、命式の分析結果に基づいた正直な評価にすること。catchphraseは「〜な人」という形式で、その人の命式の本質を一言で表すこと。compatibilityHeadingはその人の恋愛・対人面の命式上の特徴を活かした、相性診断への自然な誘導文にすること。名前は含めず、その人固有の個性が伝わる文章にすること。`;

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
    console.error("Fortune API error:", err);
    return NextResponse.json({ error: "通信エラーが発生しました。もう一度お試しください。" }, { status: 500 });
  }
}
