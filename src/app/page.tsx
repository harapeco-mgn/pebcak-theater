'use client'

import { useState, useEffect, useRef } from 'react'
import { bootLog } from '@/lib/bootLog'
import FourPane from '@/components/FourPane'

const BORDER = '══════════════════════════════════════════════'

export default function Page() {
  const [lines, setLines] = useState<string[]>([])
  const [isBooting, setIsBooting] = useState(true)
  const [showMatrix, setShowMatrix] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    let accumulated = 0
    bootLog.forEach(({ text, delay }) => {
      accumulated += delay
      setTimeout(() => { if (!cancelled) setLines(prev => [...prev, text]) }, accumulated)
    })
    setTimeout(() => { if (!cancelled) setIsBooting(false) }, accumulated + 400)
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  useEffect(() => {
    if (isBooting) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Enter') setShowMatrix(true) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isBooting])

  if (showMatrix) return <FourPane />

  if (!isBooting) {
    return (
      <div
        className="h-screen flex flex-col items-center justify-center font-mono cursor-pointer"
        onClick={() => setShowMatrix(true)}
      >
        <div className="text-green-400 text-center leading-relaxed">
          <div className="text-3xl font-bold mb-2">PEBCAK Theater</div>
          <div className="text-lg mb-1">Pretend Engineering By Coffee And Keyboard</div>
          <div className="text-green-600 text-base mb-6">コーヒー片手に、エンジニアのふりをしよう</div>
          <div className="text-sm text-green-700">{BORDER}</div>
          <div className="text-sm mt-2">  Doya-Face Protocol  :  ACTIVE</div>
          <div className="text-sm">  Coffee Level        :  MAX ☕</div>
          <div className="text-sm text-green-700">{BORDER}</div>
        </div>
        <div className="mt-8 text-green-400 animate-pulse text-base font-mono">
          guest@cafe-hacker:~$ Press [Enter] to engage matrix mode_
        </div>
        <div className="mt-3 px-4 text-green-700 text-xs font-mono text-center">
          {/* 幅 640px 未満の 1 カラム表示では、入力欄は左下ではなく画面の下端にある */}
          [Enter] / タップで起動 → <span className="sm:hidden">下</span><span className="hidden sm:inline">左下</span>の <span className="text-green-400">$</span> にコマンド入力（まずは <span className="text-green-400">help</span>）
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen p-4 overflow-y-auto font-mono text-sm">
      {lines.map((line, i) => (
        <div key={i} className="text-green-300 leading-5">{line || ' '}</div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
