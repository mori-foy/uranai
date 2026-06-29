# uranAI — 四柱推命 AI診断サイト

生年月日・性別・出身地を入力するだけで、AIが四柱推命による詳細な命式分析を行います。

## 機能

### 個人診断
- 23項目の詳細な命式診断（八字・五行・十神・格局・恋愛運・仕事運・性格・体質など）
- 診断サマリー：命式キャッチフレーズ・6種の運勢スコア（恋愛運・仕事運・金運・健康運・対人運・総合運）
- ラッキーアイテム（カラー・方角・ナンバー・フラワー・開運フードなど）
- 前世タイプ診断
- 適職ランキング（上位5職種）
- 月次運勢カレンダー（12ヶ月分）
- 年次タイムライン（2026〜2028年、恋愛・仕事・金運・健康）

### 相性診断
- 10項目の詳細な相性分析（性格・恋愛・結婚・ケンカ・将来など）
- 5軸のスコア内訳（恋愛・価値観・コミュニケーション・将来設計・日常生活）
- 二人のタイプ分析とコンビネーションキャッチコピー
- 相性が上がる具体的なシーン×4
- 今後3ヶ月〜3年の関係予測
- 月次相性カレンダー（12ヶ月分）

### その他
- X・Instagram・LINEへのシェア機能（個人結果のキャッチフレーズ付き）
- 診断結果のPDFエクスポート
- Google Analytics 対応
- 特定商取引法に基づく表記・プライバシーポリシーページ

## 技術スタック

- **Next.js 16** (App Router) + TypeScript
- **React 19**
- **Tailwind CSS v4**
- **OpenAI API** (`gpt-4o-mini`)
- **html2canvas + jsPDF**（PDFエクスポート）

## ページ構成

| パス | 説明 |
|---|---|
| `/` | トップページ（入力フォーム） |
| `/result` | 診断結果ページ |
| `/privacy` | プライバシーポリシー |
| `/tokushoho` | 特定商取引法に基づく表記 |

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

`.env.local` を開き、OpenAI API キーを設定します：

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
