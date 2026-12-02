import type { Metadata, Viewport } from "next"
import { Geist_Mono } from "next/font/google"
import "./globals.css"

// 画面全体の等幅フォント。ビルド時に取得して自前配信し、<link rel="preload"> で先読みする。
// 読み込み中・取得失敗時は fallback のシステム等幅で表示する（display: swap）。
// 既定の自動フォールバック（Arial の寸法補正）はプロポーショナルなので使わない（adjustFontFallback: false）。
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  title: "PEBCAK Theater",
  description: "Pretend Engineering By Coffee And Keyboard",
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" className={geistMono.variable}>
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  )
}
