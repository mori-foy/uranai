import Link from "next/link";
import AnimatedBackground from "@/components/AnimatedBackground";

export const metadata = {
  title: "プライバシーポリシー | uranAI",
};

export default function PrivacyPage() {
  return (
    <>
      <AnimatedBackground />
      <main className="relative z-10 min-h-screen">
        <div className="max-w-2xl mx-auto px-4 py-16">
          <Link
            href="/"
            className="text-violet-400 text-xs tracking-widest uppercase hover:text-violet-300 transition mb-8 inline-block"
          >
            ← トップに戻る
          </Link>

          <h1 className="text-2xl font-bold text-white mb-2">プライバシーポリシー</h1>
          <p className="text-slate-500 text-xs mb-10">制定日：2026年6月22日</p>

          <div className="space-y-8 text-slate-300 text-sm leading-relaxed">
            <p>
              uranAI（以下「当サイト」）は、ご利用者様の個人情報の取り扱いについて、以下のとおりプライバシーポリシーを定めます。
            </p>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">1. 取得する情報</h2>
              <p className="mb-2">当サイトの占い診断・相性診断サービスをご利用いただく際、以下の情報をご入力いただきます。</p>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                <li>本名</li>
                <li>生年月日（および任意で出生時刻）</li>
                <li>性別</li>
                <li>出身地</li>
                <li>（相性診断利用時）診断相手の生年月日・出生時刻・性別</li>
              </ul>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">2. 情報の利用目的</h2>
              <p>
                ご入力いただいた情報は、診断結果を生成するために、外部AIサービス（OpenAI社のAPI）へ送信する目的にのみ利用します。それ以外の目的（広告配信、マーケティング、第三者への提供等）には一切使用しません。
              </p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">3. 情報の保存について</h2>
              <p>
                当サイトは、ご入力いただいた個人情報を<strong className="text-white">サーバーやデータベースに保存しません</strong>。診断結果の表示が完了した時点、またはページを離れた時点で、入力内容は破棄されます。
              </p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">4. 第三者への提供</h2>
              <p className="mb-2">
                ご入力いただいた情報は、診断結果生成のためにOpenAI社（米国）のAPIへ送信されます。OpenAI社における情報の取り扱いについては、同社のプライバシーポリシーをご確認ください。
              </p>
              <p className="text-slate-500 text-xs">OpenAI Privacy Policy: https://openai.com/policies/privacy-policy</p>
              <p className="mt-2">上記以外の第三者への情報提供は行いません。</p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">5. Cookie等の利用</h2>
              <p>
                当サイトでは、サービスの利便性向上のためにCookie等を利用する場合があります。Cookieにより個人を特定する情報を取得することはありません。
              </p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">6. 決済情報について</h2>
              <p>
                決済処理は決済代行サービスを通じて行われ、クレジットカード番号等の決済情報は当サイトのサーバーを経由せず、決済代行会社が直接管理します。当サイトはカード番号等を保持しません。
              </p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">7. お問い合わせ</h2>
              <p>個人情報の取り扱いに関するご質問・ご請求は、以下の連絡先までお願いいたします。</p>
              <p className="mt-2 text-slate-400">メールアドレス：uran.ai.info2026@gmail.com</p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">8. プライバシーポリシーの変更</h2>
              <p>
                当サイトは、必要に応じて本ポリシーの内容を変更することがあります。変更後の内容は、当ページに掲載した時点から効力を持つものとします。
              </p>
            </section>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 text-center">
            <Link
              href="/"
              className="inline-block px-6 py-2.5 rounded-full text-sm font-semibold text-violet-300 border border-violet-400/30 hover:bg-violet-400/10 transition"
            >
              診断を始める →
            </Link>
          </div>
        </div>

        <footer className="text-center pb-10 text-slate-600 text-xs space-y-2">
          <div className="flex justify-center gap-4">
            <Link href="/tokushoho" className="hover:text-slate-400 transition-colors">特定商取引法に基づく表記</Link>
            <Link href="/privacy" className="hover:text-slate-400 transition-colors">プライバシーポリシー</Link>
          </div>
          <p>© 2026 uranAI — 四柱推命 AI診断</p>
        </footer>
      </main>
    </>
  );
}
