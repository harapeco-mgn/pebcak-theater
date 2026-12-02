import type { Metadata, Viewport } from "next"
import "./globals.css"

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
    <html lang="ja">
      <body className="bg-black text-green-400 font-mono min-h-screen">
        {children}
      </body>
    </html>
  )
}
