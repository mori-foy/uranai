# ikkun占い — 四柱推命 AI診断サイト

生年月日・性別・出身地を入力するだけで、AIが四柱推命による詳細な命式分析を行います。

## 機能

- 23項目の詳細な命式診断（基本命式・恋愛運・仕事運・性格・体質など）
- 最初の3項目は無料表示、残りは「結果を見る（税込500円）」で全文表示
- X・Instagram・LINEへのシェア機能
- 相性診断（5項目）

## 技術スタック

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- OpenAI API (`gpt-4o`)

## ローカル開発手順

1. リポジトリをクローン

```bash
git clone https://github.com/mori-foy/uranai.git
cd uranai
```

2. 依存パッケージをインストール

```bash
npm install
```

3. 環境変数を設定

```bash
cp .env.local.example .env.local
```

`.env.local` を開き、取得した OpenAI API キーを設定します：

```
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxx
```

4. 開発サーバーを起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

## Vercel へのデプロイ手順

1. [Vercel](https://vercel.com/) にログインし、「Add New Project」からこのリポジトリをインポート
2. デプロイ前に **Settings → Environment Variables** を開き、以下を追加：
   - キー名: `OPENAI_API_KEY`
   - 値: OpenAI のダッシュボードで発行した APIキー（`sk-` から始まる文字列）
3. 「Deploy」ボタンをクリック

## OpenAI API キーの取得方法

1. https://platform.openai.com/ にアクセスしアカウントを作成
2. Billing でクレジットカードを登録し少額をチャージ（$5〜$10程度）
3. 「API keys → Create new secret key」でキーを発行
4. 表示されたキー（`sk-` で始まる）をコピーして安全な場所に保存
