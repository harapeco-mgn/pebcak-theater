'use client'

import { useState, useEffect } from 'react'
import { usePrefersReducedMotion } from '@/lib/reducedMotion'

const CODE = `// pebcak-engine.ts
import { Coffee } from '@/lib/caffeine'

type Engineer = {
  name: string
  doyaLevel: number
}

function brew(beans: number): Coffee {
  const coffee = new Coffee(beans * 42)
  // TODO: add more coffee
  return coffee
}

async function hack(eng: Engineer) {
  const ideas: string[] = []
  while (eng.doyaLevel < 100) {
    const fuel = await brew(1)
    ideas.push('ship it')
    eng.doyaLevel += fuel.power
  }
  return ideas
}

export { hack, brew }
`

function lineColor(line: string): string {
  const t = line.trim()
  if (t.startsWith('//')) return 'text-green-800'
  if (t.startsWith('import')) return 'text-cyan-700'
  if (t.startsWith('type') || t.startsWith('export')) return 'text-yellow-600/70'
  if (/\b(function|async|const|return|while|await|new)\b/.test(line)) return 'text-green-300'
  if (line.includes("'") || line.includes('"')) return 'text-green-200'
  return 'text-green-500'
}

const LINES = CODE.split('\n').map(line => ({ text: line, color: lineColor(line) }))

export default function CodePane() {
  const [charCount, setCharCount] = useState(0)
  // reduced-motion のときはタイピングの演出をやめ、コード全体を静止表示する（カーソルも出さない）
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    let cancelled = false
    let i = 0
    const tick = () => {
      if (cancelled) return
      if (i > CODE.length) {
        setTimeout(() => { i = 0; setCharCount(0); setTimeout(tick, 400) }, 1800)
        return
      }
      setCharCount(i)
      i++
      setTimeout(tick, 35)
    }
    setTimeout(tick, 600)
    return () => { cancelled = true }
  }, [reduced])

  const shownLines = CODE.slice(0, reduced ? CODE.length : charCount).split('\n')

  return (
    <div className="bg-black font-mono text-xs p-2 overflow-hidden border border-green-900 flex flex-col">
      <div className="flex items-center gap-2 mb-1 border-b border-green-900 pb-1">
        <span className="text-green-500 text-[10px]">◉</span>
        <span className="text-green-300 text-[10px] font-bold">pebcak-engine.ts</span>
        {/* 等幅だと狭い幅で見出しが折り返すので、言語名は sm 以上でだけ出す */}
        <span className="hidden sm:inline ml-auto text-green-900 text-[10px]">TypeScript</span>
      </div>
      <div className="flex-1 overflow-hidden">
        {shownLines.map((text, idx) => {
          const isLast = idx === shownLines.length - 1
          const spec = LINES[idx] ?? { text: '', color: 'text-green-500' }
          return (
            <div key={idx} className="flex leading-5">
              <span className="text-green-900 mr-2 select-none w-4 text-right flex-shrink-0">{idx + 1}</span>
              {/* whitespace-pre: 行頭スペース(インデント)を畳まず、狭いペインでも折り返さない。はみ出しはペインの overflow-hidden で切る */}
              <span className={`${spec.color} whitespace-pre`}>
                {isLast ? text : spec.text}
                {isLast && !reduced && charCount <= CODE.length && (
                  <span className="animate-pulse motion-reduce:animate-none text-green-400">█</span>
                )}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
