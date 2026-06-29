import type { Metadata } from "next";
import { Noto_Serif_JP } from "next/font/google";
import "./globals.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "uranAI｜四柱推命であなたの運命を読み解く",
  description: "四柱推命による本格占いサイト。生年月日・性別・出身地を入力するだけで、AIが命式を詳しく分析します。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${notoSerifJP.variable} h-full`}>
      <body className="min-h-full bg-slate-950 text-slate-100 antialiased">
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}
