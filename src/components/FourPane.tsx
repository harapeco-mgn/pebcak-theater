'use client'

import { useEffect, useState } from 'react'
import CodePane from './panes/CodePane'
import LogPane from './panes/LogPane'
import GraphPane from './panes/GraphPane'
import MatrixPane from './panes/MatrixPane'

export default function FourPane() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString('ja-JP'))

  useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString('ja-JP')), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="fixed inset-0 bg-black flex flex-col">
      <div className="flex items-center px-3 py-0.5 border-b border-green-900 font-mono text-[10px] bg-black flex-shrink-0">
        {/* 等幅だと狭い幅で右側の案内が省略されるので、バージョンは sm 以上でだけ出す */}
        <span className="flex-shrink-0 text-green-400">◉ PEBCAK-THEATER<span className="hidden sm:inline"> v1.0.0</span></span>
        <span className="hidden sm:inline mx-2 text-green-900">|</span>
        <span className="hidden sm:inline text-green-600">guest@cafe-hacker</span>
        <span className="hidden sm:inline mx-2 text-green-900">|</span>
        <span className="hidden sm:inline text-green-600">matrix mode</span>
        <span className="flex-shrink-0 mx-2 text-green-900">|</span>
        <span className="min-w-0 truncate text-green-300">↙ 左下の $ に入力 · help で一覧</span>
        <span className="flex-shrink-0 ml-auto pl-2 text-green-500">{time}</span>
      </div>
      <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-px min-h-0">
        <CodePane />
        <LogPane />
        <GraphPane />
        <MatrixPane />
      </div>
    </div>
  )
}
