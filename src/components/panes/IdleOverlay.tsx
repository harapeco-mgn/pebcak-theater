'use client'

import { useEffect, useState } from 'react'
import { nextIdleLine, type IdleLevel, type IdleLine } from '@/lib/idleLog'

// 放置中に DOM が増え続けないよう、表示行数に上限を設ける
const MAX_LINES = 60
const TICK_MS = 150

const COLORS: Record<IdleLevel, string> = {
  CRIT: 'text-red-500 font-bold',
  ERROR: 'text-red-400',
  WARN: 'text-yellow-400',
  INFO: 'text-green-400',
}

export default function IdleOverlay() {
  const [lines, setLines] = useState<IdleLine[]>([])
  const [cpu, setCpu] = useState(97)

  useEffect(() => {
    const id = setInterval(() => {
      setLines(prev => [...prev.slice(-(MAX_LINES - 1)), nextIdleLine()])
      setCpu(p => Math.max(90, Math.min(100, p + (Math.random() - 0.5) * 4)))
    }, TICK_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 bg-black font-mono text-xs flex flex-col cursor-none"
      data-testid="idle-overlay"
      aria-live="off"
    >
      <div className="flex items-center px-3 py-1 border-b border-red-900 text-[10px] flex-shrink-0">
        <span className="text-red-500 animate-pulse motion-reduce:animate-none mr-2">●</span>
        <span className="text-red-400 font-bold">doya_face_service</span>
        <span className="mx-2 text-red-900">|</span>
        <span className="text-yellow-400">screensaver: ACTIVE</span>
        <span className="ml-auto text-red-400">CPU {cpu.toFixed(1)}%</span>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-end px-3 py-1">
        {lines.map(({ id, time, level, text }) => (
          <div key={id} className="flex gap-2 leading-4 whitespace-nowrap">
            <span className="text-green-800 flex-shrink-0">{time}</span>
            <span className={`${COLORS[level]} w-14 flex-shrink-0`}>[{level}]</span>
            <span className="text-green-300 truncate">{text}</span>
          </div>
        ))}
      </div>
      <div className="px-3 py-1 border-t border-green-900 text-[10px] text-green-700 flex-shrink-0 animate-pulse motion-reduce:animate-none">
        press any key or move the mouse to return_
      </div>
    </div>
  )
}
