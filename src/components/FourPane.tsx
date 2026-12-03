'use client'

import { useEffect, useState } from 'react'
import CodePane from './panes/CodePane'
import LogPane from './panes/LogPane'
import GraphPane from './panes/GraphPane'
import MatrixPane from './panes/MatrixPane'
import MobilePaneTabs from './MobilePaneTabs'
import { useIsNarrow, useVisualViewport } from '@/lib/viewport'
import { useMessages } from '@/lib/lang'

export default function FourPane() {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString('ja-JP'))
  // 幅 640px 未満はシェルを主役にした 1 カラム（上に MobilePaneTabs、残りをシェル）。640px 以上は従来の 2×2
  const isNarrow = useIsNarrow()
  const viewport = useVisualViewport()
  const m = useMessages()

  useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString('ja-JP')), 1000)
    return () => clearInterval(id)
  }, [])

  // 画面全体を main ランドマークにする（スクリーンリーダーで本文の範囲が分かるように。見た目は div と同じ）
  return (
    <main
      className="fixed inset-0 bg-black flex flex-col"
      // 1 カラムのときは、見えている範囲（visual viewport）に合わせる。fixed inset-0 だけだと、
      // ソフトキーボードが出ても高さが縮まず、下端の入力欄がキーボードの裏に回る
      style={isNarrow && viewport ? { top: viewport.top, bottom: 'auto', height: viewport.height } : undefined}
    >
      <div className="flex items-center px-3 py-0.5 border-b border-green-900 font-mono text-[10px] bg-black flex-shrink-0">
        {/* 等幅だと狭い幅で右側の案内が省略されるので、バージョンは sm 以上でだけ出す */}
        <span className="flex-shrink-0 text-green-400">◉ PEBCAK-THEATER<span className="hidden sm:inline"> v1.0.0</span></span>
        <span className="hidden sm:inline mx-2 text-green-900">|</span>
        <span className="hidden sm:inline text-green-600">guest@cafe-hacker</span>
        <span className="hidden sm:inline mx-2 text-green-900">|</span>
        <span className="hidden sm:inline text-green-600">matrix mode</span>
        <span className="flex-shrink-0 mx-2 text-green-900">|</span>
        {/* 1 カラムでは入力欄は左下ではなく画面の下端にある */}
        <span className="min-w-0 truncate text-green-300"><span className="sm:hidden">{m.header.inputNarrow}</span><span className="hidden sm:inline">{m.header.inputWide}</span>{m.header.helpHint}</span>
        <span className="flex-shrink-0 ml-auto pl-2 text-green-500">{time}</span>
      </div>
      {/* GraphPane は 2 つの表示で同じ位置（4 番目の子）に置き、幅をまたいでもシェルの出力・履歴を保つ */}
      <div className={isNarrow ? 'flex-1 grid grid-cols-1 grid-rows-[auto_minmax(0,1fr)] min-h-0' : 'flex-1 grid grid-cols-2 grid-rows-2 gap-px min-h-0'}>
        {!isNarrow && <CodePane />}
        {!isNarrow && <LogPane />}
        {isNarrow && <MobilePaneTabs />}
        <GraphPane />
        {!isNarrow && <MatrixPane />}
      </div>
    </main>
  )
}
