'use client'

import { useState, useRef, useEffect, KeyboardEvent } from 'react'
import { commands, unknownCommand, getFortune, CommandResult } from '@/lib/commands'
import { deployLog } from '@/lib/deployLog'
import { coffeeLog } from '@/lib/coffeeLog'
import { npmInstallLog } from '@/lib/npmInstallLog'
import { dockerComposeLog } from '@/lib/dockerComposeLog'
import { generateHackLog } from '@/lib/hackLog'
import { buildTweetText } from '@/lib/tweetText'
import FourPane from '@/components/FourPane'
import SlPane from '@/components/panes/SlPane'

type HistoryEntry =
  | { type: 'input'; text: string }
  | { type: 'output'; lines: string[] }

type Props = {
  bootLines: string[]
  isBooting: boolean
}


export default function Terminal({ bootLines, isBooting }: Props) {
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [input, setInput] = useState('')
  const [isDeploying, setIsDeploying] = useState(false)
  const [isHacking, setIsHacking] = useState(false)
  const [isCoffee, setIsCoffee] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)
  const [isDockerUp, setIsDockerUp] = useState(false)
  const [isMatrix, setIsMatrix] = useState(false)
  const [isSl, setIsSl] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // eslint-disable-next-line react-hooks/purity
  const sessionStart = useRef(Date.now())

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history, bootLines])

  const runAnimation = (
    log: { text: string; delay: number }[],
    onDone: () => void,
  ) => {
    let accumulated = 0
    log.forEach(({ text, delay }) => {
      accumulated += delay
      setTimeout(() => {
        setHistory(prev => [...prev, { type: 'output', lines: [text] }])
      }, accumulated)
    })
    setTimeout(onDone, accumulated + 500)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || isBooting || isDeploying || isHacking) return
    const cmd = input.trim().toLowerCase()
    setInput('')

    if (cmd === 'clear') {
      setHistory([])
      return
    }

    if (cmd === 'matrix') {
      setIsMatrix(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      return
    }

    if (cmd === 'sl' || cmd === 'ls') {
      setIsSl(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      return
    }

    if (cmd === 'deploy') {
      setIsDeploying(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      runAnimation(deployLog, () => setIsDeploying(false))
      return
    }

    if (cmd === 'hack') {
      setIsHacking(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      runAnimation(generateHackLog(), () => setIsHacking(false))
      return
    }

    if (cmd === 'time') {
      const now = new Date()
      const jst = now.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', hour12: false })
      setHistory(prev => [
        ...prev,
        { type: 'input', text: cmd },
        {
          type: 'output',
          lines: [
            'PEBCAK Standard Time (PKST, UTC+∞)',
            `Current : ${jst} JST`,
            'Last incident : 0 days ago (ongoing)',
            'Status  : ✓ どや顔モード稼働中',
          ],
        },
      ])
      return
    }

    if (cmd === 'coffee') {
      setIsCoffee(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      runAnimation(coffeeLog, () => setIsCoffee(false))
      return
    }

    if (cmd === 'npm install' || cmd === 'npm i') {
      setIsInstalling(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      runAnimation(npmInstallLog, () => setIsInstalling(false))
      return
    }

    if (cmd === 'dcu' || cmd === 'docker compose up') {
      setIsDockerUp(true)
      setHistory(prev => [...prev, { type: 'input', text: cmd }])
      runAnimation(dockerComposeLog, () => setIsDockerUp(false))
      return
    }

    if (cmd === 'twitter' || cmd === 'x' || cmd === 'tweet') {
      const rc = Math.floor(Math.random() * 60) + 20
      const rm = Math.floor(Math.random() * 40) + 40
      const rn = Math.floor(Math.random() * 80) + 10
      const pebkac = Math.round((rc + rm + rn) / 3)
      const elapsed = Math.floor((Date.now() - sessionStart.current) / 1000)
      const doya = [Math.floor(elapsed / 3600), Math.floor((elapsed % 3600) / 60), elapsed % 60].map(v => String(v).padStart(2, '0')).join(':')
      const text = buildTweetText(pebkac, doya)
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')
      setHistory(prev => [
        ...prev,
        { type: 'input', text: cmd },
        { type: 'output', lines: [`PEBKAC度: ${pebkac}% / どや顔時間: ${doya} — ツイート 🐦`] },
      ])
      return
    }

    if (cmd === 'fortune') {
      const result = getFortune()
      setHistory(prev => [
        ...prev,
        { type: 'input', text: cmd },
        { type: 'output', lines: result.lines },
      ])
      return
    }

    const result: CommandResult = commands[cmd] ?? unknownCommand(cmd)
    setHistory(prev => [
      ...prev,
      { type: 'input', text: cmd },
      { type: 'output', lines: result.lines },
    ])
  }

  const isLocked = isDeploying || isHacking || isCoffee || isInstalling || isDockerUp || isSl

  return (
    <>
      {isMatrix && <FourPane />}
      {isSl && <SlPane onDone={() => setIsSl(false)} />}
      <div
        className="flex flex-col h-screen p-4 overflow-hidden cursor-text"
        onMouseDown={(e) => { e.preventDefault(); inputRef.current?.focus() }}
      >
        {bootLines.map((line, i) => (
          <div key={i} className="text-green-300 text-sm">{line}</div>
        ))}

        {!isBooting && history.map((entry, i) => (
          entry.type === 'input'
            ? <div key={i} className="mt-1"><span className="text-green-500">$ </span>{entry.text}</div>
            : entry.lines.map((line, j) => (
                <div key={`${i}-${j}`} className="text-green-300 text-sm whitespace-pre">{line}</div>
              ))
        ))}

        {!isBooting && (
          <div className="flex items-center mt-1">
            <span className="text-green-500 mr-2">$</span>
            <input
              ref={inputRef}
              autoFocus
              className="bg-transparent outline-none flex-1 text-green-400 caret-green-400"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLocked}
            />
          </div>
        )}

        <div ref={bottomRef} />

        <div className="fixed bottom-0 left-0 right-0 text-center text-green-900 text-xs py-1 border-t border-green-900">
          PEBCAK v1.0.0 — Pretend Engineering By Coffee And Keyboard
        </div>
      </div>
    </>
  )
}
