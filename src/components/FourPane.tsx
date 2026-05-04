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
        <span className="text-green-400">◉ PEBCAK-THEATER v1.0.0</span>
        <span className="mx-2 text-green-900">|</span>
        <span className="text-green-600">guest@cafe-hacker</span>
        <span className="mx-2 text-green-900">|</span>
        <span className="text-green-600">matrix mode</span>
        <span className="ml-auto text-green-500">{time}</span>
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
