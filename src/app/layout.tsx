import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import SVGPatterns from "../components/SVGPatterns";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "600", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Solo Set Challenge - 1인용 세트 보드게임",
  description: "Next.js와 Tailwind CSS로 즐기는 프리미엄 1인용 세트(Set) 보드게임 웹앱. 15장의 고정된 보드 카드에서 모든 세트를 맞춰보세요!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex justify-center items-center font-sans overflow-x-hidden relative">
        <SVGPatterns />
        {children}
      </body>
    </html>
  );
}
