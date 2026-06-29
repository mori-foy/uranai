import Link from "next/link";
import AnimatedBackground from "@/components/AnimatedBackground";

export const metadata = {
  title: "特定商取引法に基づく表記 | uranAI",
};

export default function TokushohoPage() {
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

          <h1 className="text-2xl font-bold text-white mb-2">特定商取引法に基づく表記</h1>
          <p className="text-slate-500 text-xs mb-10">「特定商取引に関する法律」第11条に基づき、以下のとおり表示いたします。</p>

          {/* 基本情報テーブル */}
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden mb-10">
            <table className="w-full text-sm">
              <tbody>
                {[
                  { label: "販売事業者名", value: "uranAI" },
                  { label: "運営統括責任者", value: "お問い合わせいただいた場合、遅滞なく開示いたします" },
                  { label: "所在地", value: "お問い合わせいただいた場合、遅滞なく開示いたします" },
                  { label: "電話番号", value: "お問い合わせいただいた場合、遅滞なく開示いたします" },
                  { label: "メールアドレス", value: "uran.ai.info2026@gmail.com" },
                  { label: "受付時間", value: "メールでのお問い合わせは24時間受付（回答には数日いただく場合があります）" },
                ].map(({ label, value }, i) => (
                  <tr key={label} className={i % 2 === 0 ? "bg-white/3" : ""}>
                    <td className="px-5 py-3.5 text-violet-300 font-semibold whitespace-nowrap w-36 align-top border-b border-white/5">{label}</td>
                    <td className="px-5 py-3.5 text-slate-300 border-b border-white/5">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-8 text-slate-300 text-sm leading-relaxed">

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">販売価格</h2>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                <li>占い診断結果（全文表示）：500円（税込）</li>
                <li>相性診断結果：300円（税込）</li>
                <li>上記以外の料金は発生しません</li>
              </ul>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">商品代金以外の必要料金</h2>
              <p className="text-slate-400">
                インターネット接続料金、通信料金等はお客様のご負担となります（ご利用のプロバイダ・通信事業者にご確認ください）。
              </p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">お支払い方法</h2>
              <p className="text-slate-400">クレジットカード決済（対応ブランドは決済画面に表示されたものに準じます）</p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">お支払い時期</h2>
              <p className="text-slate-400">サービス利用申し込み時に即時決済されます。</p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">サービス（コンテンツ）の提供時期</h2>
              <p className="text-slate-400">決済完了後、直ちに画面上で診断結果全文を表示します。</p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">返品・キャンセルについて</h2>
              <p>
                本サービスはデジタルコンテンツ（占い診断結果の表示）であり、決済完了後にお客様がコンテンツを閲覧可能となった時点でサービス提供が完了するため、
                <strong className="text-white">理由を問わず返品・返金・キャンセルはお受けしておりません</strong>。
              </p>
              <p className="mt-2 text-slate-400">ご購入前に内容・価格を十分にご確認の上、お申し込みください。</p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">動作環境について</h2>
              <p className="text-slate-400">
                推奨ブラウザ：最新版のGoogle Chrome、Safari、Edge等。上記以外の環境では正常に表示されない場合があります。
              </p>
            </section>

            <section>
              <h2 className="text-violet-300 font-semibold text-base mb-3">表現に関する注意事項</h2>
              <p className="text-slate-400">
                本サービスは四柱推命に基づく診断結果をAIが生成するものであり、内容の正確性や結果について保証するものではありません。診断結果は参考情報としてご活用ください。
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
