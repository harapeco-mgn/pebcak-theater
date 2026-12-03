'use client'

import { useState, useEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'
import { findCommand, unknownCommand, getFortune } from '@/lib/commands'
import { runModeCommand } from '@/lib/themeMode'
import { runFontCommand, useFontSize } from '@/lib/fontSize'
import { buildTweetText } from '@/lib/tweetText'
import { coffeeLog } from '@/lib/coffeeLog'
import { npmInstallLog } from '@/lib/npmInstallLog'
import { dockerComposeLog } from '@/lib/dockerComposeLog'
import { deployLog } from '@/lib/deployLog'
import { generateHackLog } from '@/lib/hackLog'
import SlPane from '@/components/panes/SlPane'
import IdleOverlay from '@/components/panes/IdleOverlay'
import { useIdle } from '@/lib/useIdle'
import { EMPTY_HISTORY, recordCommand, historyPrev, historyNext, stopBrowsing } from '@/lib/commandHistory'
import { completeCommand } from '@/lib/completion'
import { scrollToLatestOutput } from '@/lib/outputScroll'
import { useIsNarrow } from '@/lib/viewport'
import { appendLines, toOutputLines } from '@/lib/outputLines'
import { INTERRUPT_LINE, scheduleTimeline, useEscapeToInterrupt, type TimedLine } from '@/lib/interrupt'
import { useShotCommand } from '@/lib/shot'
import { runAchievementsCommand, useAchievements } from '@/lib/useAchievements'
import { runLangCommand, useMessages } from '@/lib/lang'

// この時間だけ無操作が続くとアイドルモード（怪しいログのスクリーンセーバー）に入る
const IDLE_TIMEOUT_MS = 30_000

const BAR_W = 10
const SPARK_LEN = 8
const SPARK = '▁▂▃▄▅▆▇█'

function hbar(val: number, w = BAR_W): string {
  const f = Math.round((val / 100) * w)
  return '█'.repeat(f) + '░'.repeat(w - f)
}

function mcolor(val: number): string {
  return val > 80 ? 'text-red-400' : val > 60 ? 'text-yellow-400' : 'text-green-400'
}

function spark(val: number): string {
  return SPARK[Math.max(0, Math.min(7, Math.round((val / 100) * 7)))]
}

function fmtUptime(s: number): string {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return [h, m, sec].map(v => String(v).padStart(2, '0')).join(':')
}

export default function GraphPane() {
  const [cpu, setCpu] = useState(50)
  const [mem, setMem] = useState(60)
  const [net, setNet] = useState(30)
  const [cpuH, setCpuH] = useState<number[]>(Array(SPARK_LEN).fill(50))
  const [memH, setMemH] = useState<number[]>(Array(SPARK_LEN).fill(60))
  const [netH, setNetH] = useState<number[]>(Array(SPARK_LEN).fill(30))
  const [doya, setDoya] = useState(0)
  const [uptime, setUptime] = useState(0)
  const [cmdInput, setCmdInput] = useState('')
  // 文言は今の言語の辞書から引く（`lang en` / `lang ja` で切り替わる）。出力済みの行は訳し直さない（履歴として残す）
  const m = useMessages()
  const [cmdLines, setCmdLines] = useState(() => toOutputLines(m.shell.welcome))
  const [isAnimating, setIsAnimating] = useState(false)
  const [isSl, setIsSl] = useState(false)
  const [history, setHistory] = useState(EMPTY_HISTORY)
  const cmdOutputRef = useRef<HTMLDivElement>(null)
  // 出力欄を末尾に追従させるか（演出中だけ true。それ以外は長い出力の先頭が見える位置に止める）
  const followTailRef = useRef(false)
  const cmdInputRef = useRef<HTMLInputElement>(null)
  // 「入力できない状態」の条件はここ 1 か所で決める。
  // 演出中（coffee・deploy 等のアニメーション = isAnimating）と sl 中（isSl）が該当し、
  // 入力欄の disabled・Enter の受付・フォーカス復帰・アイドル判定・入力欄の見た目はすべてこれを参照する
  const isInputDisabled = isAnimating || isSl
  // 入力できない間（演出中・sl 中）はアイドル判定を止める
  const isIdle = useIdle(IDLE_TIMEOUT_MS, !isInputDisabled)
  // 幅 640px 未満（スマホ）はソフトキーボードに ↑ も Tab も無いことが多いので、placeholder で案内しない
  const isNarrow = useIsNarrow()
  // シェル（出力欄と入力欄）の文字サイズ。`font +` / `font -` で変わり、localStorage から復元される（fontSize.ts）
  const fontSize = useFontSize()

  useEffect(() => {
    const mId = setInterval(() => {
      setCpu(p => { const n = Math.max(5, Math.min(95, p + (Math.random() - 0.5) * 20)); setCpuH(h => [...h.slice(1), Math.round(n)]); return n })
      setMem(p => { const n = Math.max(20, Math.min(90, p + (Math.random() - 0.5) * 10)); setMemH(h => [...h.slice(1), Math.round(n)]); return n })
      setNet(p => { const n = Math.max(0, Math.min(100, p + (Math.random() - 0.5) * 30)); setNetH(h => [...h.slice(1), Math.round(n)]); return n })
    }, 1000)
    const dId = setInterval(() => setDoya(p => Math.min(100, p + 1)), 800)
    const uId = setInterval(() => setUptime(p => p + 1), 1000)
    return () => { clearInterval(mId); clearInterval(dId); clearInterval(uId) }
  }, [])

  useEffect(() => { cmdInputRef.current?.focus() }, [])

  // 入力できない間（isInputDisabled）は入力欄が disabled になりフォーカスが外れる。
  // disabled が外れた後（＝ commit 後の effect）でないと focus() が効かないので、
  // フォーカスはここ 1 か所で、disabled の条件が true → false に変わったときに戻す
  const wasDisabledRef = useRef(false)
  useEffect(() => {
    if (wasDisabledRef.current && !isInputDisabled) {
      cmdInputRef.current?.focus({ preventScroll: true })
    }
    wasDisabledRef.current = isInputDisabled
  }, [isInputDisabled])

  useEffect(() => {
    if (cmdOutputRef.current) scrollToLatestOutput(cmdOutputRef.current, followTailRef.current)
  }, [cmdLines])

  // 出力欄の末尾 keep 行を残して texts を追記する
  const appendOutput = (keep: number, ...texts: string[]) => {
    setCmdLines(prev => appendLines(prev, keep, texts))
  }

  // 実績。出来事を渡すと判定・保存し、新しく解除したら通知を 1 行追記する（演出中なら終わってから）。中身は useAchievements.ts
  const recordAchievementEvent = useAchievements(appendOutput, isInputDisabled)

  // `shot`（画面を PNG で保存）。写す範囲は FourPane の外枠（<main>）。結果は画像化が終わってから追記する
  const runShot = useShotCommand(
    appendOutput,
    () => cmdOutputRef.current?.closest('main') ?? null,
    () => recordAchievementEvent({ type: 'shot' }),
  )

  // 演出中の予約（setTimeout）をまとめて取り消す関数。演出中でなければ null
  const cancelAnimationRef = useRef<(() => void) | null>(null)
  // GraphPane が外れたら、残っている予約も取り消す
  useEffect(() => () => cancelAnimationRef.current?.(), [])

  const runAnimation = (log: readonly TimedLine[], label: string) => {
    setIsAnimating(true)
    followTailRef.current = true
    appendOutput(50, `$ ${label}`)
    cancelAnimationRef.current = scheduleTimeline(
      log,
      text => appendOutput(50, text),
      () => { cancelAnimationRef.current = null; setIsAnimating(false) },
    )
  }

  // Esc で演出・sl を中断する。予約を取り消して出力に ^C を足し、入力できる状態に戻す
  // （フォーカスは上の isInputDisabled の true → false の effect で入力欄に戻る）
  const interrupt = () => {
    if (cancelAnimationRef.current) {
      cancelAnimationRef.current()
      cancelAnimationRef.current = null
      setIsAnimating(false)
    } else if (isSl) {
      // SlPane は外れるときに requestAnimationFrame を止めるので、onDone は呼ばれない
      setIsSl(false)
    } else {
      return
    }
    followTailRef.current = true
    appendOutput(50, INTERRUPT_LINE)
    recordAchievementEvent({ type: 'interrupt' })
  }
  // アイドル判定は入力できない間は止まっているので、ここで受ける Esc とアイドルの解除は重ならない
  useEscapeToInterrupt(isInputDisabled, interrupt)

  // ↑ / ↓（履歴）と Tab（補完）。状態の計算は commandHistory / completion の純関数に任せる。
  // 処理したキーなら true（呼び出し側はそこで終える）
  const handleEditKey = (e: KeyboardEvent<HTMLInputElement>): boolean => {
    const plain = !e.altKey && !e.ctrlKey && !e.metaKey
    // Shift+Tab は奪わない（キーボードで入力欄から抜ける手段として残す）
    const isTab = e.key === 'Tab' && plain && !e.shiftKey
    const isArrow = (e.key === 'ArrowUp' || e.key === 'ArrowDown') && plain
    if (!isTab && !isArrow) return false
    // Tab はフォーカス移動、↑ / ↓ はカーソルの先頭・末尾への移動を止める
    e.preventDefault()
    // 入力できない間・IME 変換中は何もしない
    if (isInputDisabled || e.nativeEvent.isComposing) return true

    if (isArrow) {
      const move = e.key === 'ArrowUp' ? historyPrev(history, cmdInput) : historyNext(history)
      if (move) { setHistory(move.history); setCmdInput(move.input) }
      return true
    }
    const result = completeCommand(cmdInput)
    if (result.kind === 'none') return true
    setCmdInput(result.input)
    setHistory(stopBrowsing)
    if (result.kind === 'ambiguous') {
      followTailRef.current = false
      appendOutput(30, `$ ${cmdInput.trim()}`, ...result.candidates.map(c => `  ${c}`))
    }
    return true
  }

  const handleCmdKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation()
    if (e.key === 'Escape') { e.preventDefault(); return }
    if (handleEditKey(e)) return
    if (e.key !== 'Enter' || isInputDisabled) return
    const cmd = cmdInput.trim().toLowerCase()
    setCmdInput('')
    // 履歴には正規化後（Enter で実際に実行され、出力の `$ ...` に出る形）を残す。空は記録しない
    setHistory(h => recordCommand(h, cmd))
    if (!cmd) return
    followTailRef.current = false

    if (cmd === 'clear') { setCmdLines([]); return }
    if (cmd === 'matrix') {
      appendOutput(30, `$ ${cmd}`, m.shell.alreadyInMatrix)
      return
    }
    if (cmd === 'time') {
      const jst = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', hour12: false })
      appendOutput(30, `$ ${cmd}`, jst + ' JST')
      return
    }
    if (cmd === 'twitter' || cmd === 'x' || cmd === 'tweet') {
      const pebkac = Math.round((ci + mi + ni) / 3)
      const doya = fmtUptime(uptime)
      const text = buildTweetText(pebkac, doya)
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')
      appendOutput(30, `$ ${cmd}`, m.shell.tweeted(pebkac, doya))
      return
    }
    if (cmd === 'fortune') {
      const r = getFortune()
      appendOutput(30, `$ ${cmd}`, ...r.lines)
      return
    }
    if (cmd === 'sl' || cmd === 'ls') {
      appendOutput(30, `$ ${cmd}`)
      setIsSl(true)
      return
    }
    if (cmd === 'coffee') { runAnimation(coffeeLog, cmd); return }
    if (cmd === 'npm install' || cmd === 'npm i') { runAnimation(npmInstallLog, cmd); return }
    if (cmd === 'dcu' || cmd === 'docker compose up') { runAnimation(dockerComposeLog, cmd); return }
    if (cmd === 'deploy') { runAnimation(deployLog, cmd); return }
    if (cmd === 'hack') { runAnimation(generateHackLog(), cmd); return }
    if (runShot(cmd)) return

    const result = findCommand(cmd) ?? runModeCommand(cmd) ?? runFontCommand(cmd) ?? runAchievementsCommand(cmd) ?? runLangCommand(cmd) ?? unknownCommand(cmd)
    appendOutput(30, `$ ${cmd}`, ...result.lines)
    recordAchievementEvent({ type: 'command', cmd, lines: result.lines })
  }

  const ci = Math.round(cpu), mi = Math.round(mem), ni = Math.round(net)
  const doyaDone = doya >= 100

  return (
    <>
    {isIdle && <IdleOverlay />}
    {isSl && <SlPane onDone={() => setIsSl(false)} />}
    <div
      className="bg-black font-mono text-xs p-2 border border-green-900 flex flex-col overflow-hidden cursor-text"
      style={{ '--shell-font-size': `${fontSize}px` } as CSSProperties}
      onMouseDown={(e) => { e.preventDefault(); cmdInputRef.current?.focus() }}
    >
      <div className="flex items-center border-b border-green-900 pb-1 mb-0.5 flex-shrink-0">
        <span className="text-green-500 mr-1">◉</span>
        <span className="text-green-300 font-bold text-[10px]">sys.stats + shell</span>
        {/* 等幅だと狭い幅で見出しが折り返すので、「UP」は sm 以上でだけ出す */}
        <span className="ml-auto text-green-700 text-[10px]"><span className="hidden sm:inline">UP </span>{fmtUptime(uptime)}</span>
      </div>
      <div className={`flex-shrink-0 ${mcolor(ci)}`}>CPU {String(ci).padStart(3)}% {hbar(cpu)} {cpuH.map(spark).join('')}</div>
      <div className={`flex-shrink-0 ${mcolor(mi)}`}>MEM {String(mi).padStart(3)}% {hbar(mem)} {memH.map(spark).join('')}</div>
      <div className={`flex-shrink-0 ${mcolor(ni)}`}>NET {String(ni).padStart(3)}% {hbar(net)} {netH.map(spark).join('')}</div>
      {ci > 80 && <div className="flex-shrink-0 text-red-400 text-[10px] animate-pulse motion-reduce:animate-none">⚠ HIGH LOAD DETECTED</div>}
      <div className="flex-shrink-0 border-t border-green-900 mt-1 pt-1">
        <div className="text-green-700 text-[10px] mb-0.5">DOYA-FACE</div>
        {doyaDone ? (
          <div className="text-yellow-300 animate-pulse motion-reduce:animate-none">{hbar(100, 14)} {m.shell.doyaDone}</div>
        ) : (
          <div className="text-green-400">{hbar(doya, 14)} {String(doya).padStart(3)}%</div>
        )}
      </div>
      {/* コマンドの出力はスクリーンリーダーに通知する（role="log" = aria-live="polite"）。
          追加された行だけを読ませる（aria-atomic="false" / aria-relevant="additions"。clear で消えた行は読まない）。
          演出中も 1 行ずつ読む（aria-busy で止めると、読み上げが演出の終わりまで遅れるか、読まれないことがある）。
          長い演出は Esc で中断できる。上の CPU / MEM などの数値・グラフは毎秒変わるので live にしない */}
      <div
        ref={cmdOutputRef}
        role="log"
        aria-live="polite"
        aria-atomic="false"
        aria-relevant="additions"
        aria-label="command output"
        // 文字サイズだけ --shell-font-size に従う（行の高さは text-xs の比率 1.33 を受け継いで一緒に変わる）
        className="flex-1 overflow-y-auto min-h-0 border-t border-green-900 mt-1 pt-1 text-[length:var(--shell-font-size)]"
      >
        {/* whitespace-pre-wrap で連続空白を畳まない（help の桁揃えや cowsay / cat の AA のため。幅が足りなければ折り返す）。
            sm 未満もシェルは画面幅いっぱい（1 カラム、360px で約 47 文字）なので、help（34 文字）も cowsay（28 文字）も収まる */}
        {cmdLines.map(({ id, text }) => (
          <div
            key={id}
            data-prompt={text.startsWith('$ ') ? '' : undefined}
            className={`whitespace-pre-wrap ${text.startsWith('$ ') ? 'text-green-500' : 'text-green-300'}`}
          >{text}</div>
        ))}
      </div>
      <div
        className={`flex-shrink-0 border mt-0.5 px-1 py-0.5 flex items-center gap-1 ${
          isInputDisabled ? 'border-green-900' : 'border-green-500 bg-green-950/40'
        }`}
      >
        <span className={isInputDisabled ? 'text-yellow-500' : 'text-green-300 font-bold'}>$</span>
        <input
          // sm 未満は font の設定に関わらず 16px（iOS Safari は 16px 未満の入力欄にフォーカスすると画面を拡大し、入力欄や出力がずれる）。
          // sm 以上は出力欄と同じ --shell-font-size（行の高さは以前の text-xs と同じ比率 --text-xs--line-height）
          className="bg-transparent outline-none flex-1 min-w-0 text-green-400 caret-green-400 text-base sm:text-[length:var(--shell-font-size)] sm:leading-(--text-xs--line-height) placeholder:text-green-700 disabled:opacity-40"
          ref={cmdInputRef}
          value={cmdInput}
          onChange={e => { setCmdInput(e.target.value); setHistory(stopBrowsing) }}
          onKeyDown={handleCmdKeyDown}
          disabled={isInputDisabled}
          // 演出中は Esc で中断できることを案内する（sm 未満はソフトキーボードに Esc が無いことが多いので出さない）
          placeholder={isInputDisabled ? (isNarrow ? m.shell.placeholder.running : m.shell.placeholder.runningEsc) : history.entries.length > 0 && !isNarrow ? m.shell.placeholder.history : m.shell.placeholder.idle}
          aria-label="command input"
        />
        {!cmdInput && !isInputDisabled && (
          <span className="flex-shrink-0 text-green-400 animate-pulse motion-reduce:animate-none select-none" aria-hidden="true">◀</span>
        )}
      </div>
    </div>
    </>
  )
}
