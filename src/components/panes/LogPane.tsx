'use client'

import { useState, useEffect, useRef } from 'react'
import { MODE_THEMES, useThemeMode, type LogLevel } from '@/lib/themeMode'
import { REDUCED_MOTION_LOG_SLOWDOWN, usePrefersReducedMotion } from '@/lib/reducedMotion'

const LEVELS = ['INFO', 'WARN', 'ERROR', 'DEBUG'] as const
type Level = LogLevel

const MSGS = [
  'Request completed in 42ms',
  'Cache hit: /api/coffee',
  'Memory usage: 420MB',
  'CPU: 69%',
  'Compiling... (pretend)',
  'npm audit: 0 vulnerabilities (trust me)',
  'Deploying to prod...',
  'Rollback? lol no',
  'Actually engineering detected',
  'Coffee subsystem: OK',
  'git push --force (yolo)',
  'Stack Overflow: tab #47 opened',
  'TODO: fix this later',
  'Response time: 1337ms',
  'Cache miss: /api/motivation',
  'Reticulating splines...',
  'Syncing node_modules (42GB)',
  'TypeScript: 0 errors (suspicious)',
  'webpack HMR update in 0.3s',
  'process.env.NODE_ENV = "pretend"',
  'LGTM (did not read)',
  'Merge conflict: deleted their changes',
  'undefined behavior: working as intended',
  '// this should not work but it does',
  'ESLint: 69 warnings ignored',
  'test suite: 420/420 passed (mocked)',
  'build cache: HIT (lucky)',
  'tailwind purge: 99.9% removed',
  'localhost:3000 → どや顔 delivered',
  'Session: guest@cafe-hacker active',
  // Docker
  'Container pebcak-app-1: healthy',
  'docker: pulling image... done',
  'Volume pebcak_node_modules: mounted',
  'Container pebcak-db-1: Up 3 hours',
  'docker stats: CPU 0.1% (sleeping)',
  'Attaching to pebcak-app-1',
  'pebcak-app-1 | ✓ Ready in 1.8s',
  'pebcak-app-1 | GET / 200 in 42ms',
  'docker compose: all services running',
  'healthcheck: /api/coffee → 200 OK',
]

const PEBCAK_MSGS: { level: Level; msg: string }[] = [
  { level: 'ERROR', msg: 'coffee level: 0% — CRITICAL' },
  { level: 'WARN',  msg: 'doya-face subsystem overloading' },
  { level: 'ERROR', msg: 'actual engineering detected!' },
  { level: 'WARN',  msg: 'imposter syndrome: nominal' },
  { level: 'ERROR', msg: 'caffeine dependency not found' },
  { level: 'WARN',  msg: 'keyboard: clicky sounds too loud' },
  { level: 'ERROR', msg: 'git blame: it was YOU' },
  { level: 'WARN',  msg: 'npm install: ETA ∞' },
  { level: 'ERROR', msg: 'container pebcak-brain: OOM killed' },
  { level: 'WARN',  msg: 'docker: image size 2.3GB (yikes)' },
  { level: 'ERROR', msg: 'rm -rf node_modules: too late' },
  { level: 'WARN',  msg: 'PR review: LGTM (unread)' },
  { level: 'ERROR', msg: 'prod deploy on Friday: initiated' },
  { level: 'WARN',  msg: 'sudo password hint: "coffee"' },
  { level: 'ERROR', msg: 'undefined is not a function (again)' },
]

type LogEntry = { level: Level; msg: string; id: number; pebcak?: boolean; divider?: boolean }

export default function LogPane() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const countRef = useRef(0)
  const mode = useThemeMode()
  const prevModeRef = useRef(mode)
  const theme = MODE_THEMES[mode]
  // reduced-motion のときはログの流れ（スクロール）を遅くする。止めはしない（ログが流れること自体がこのペインの中身）
  const slowdown = usePrefersReducedMotion() ? REDUCED_MOTION_LOG_SLOWDOWN : 1

  useEffect(() => {
    const t = MODE_THEMES[mode]
    const switched = prevModeRef.current !== mode
    prevModeRef.current = mode
    let timer: ReturnType<typeof setTimeout>
    const add = () => {
      countRef.current++
      // every ~12 entries, inject a PEBCAK special message
      const isPebcak = countRef.current % 12 === 0
      const id = Date.now() + Math.random()
      const entry: LogEntry = t.logs
        ? { ...t.logs[Math.floor(Math.random() * t.logs.length)], id, pebcak: isPebcak }
        : isPebcak
          ? { ...PEBCAK_MSGS[Math.floor(Math.random() * PEBCAK_MSGS.length)], id, pebcak: true }
          : {
              level: LEVELS[Math.floor(Math.random() * LEVELS.length)],
              msg: MSGS[Math.floor(Math.random() * MSGS.length)],
              id,
            }
      setLogs(prev => [...prev.slice(-40), entry])
      const [min, max] = t.delayRange
      timer = setTimeout(add, (min + Math.random() * (max - min)) * slowdown)
    }
    const start = () => {
      // モードを切り替えたら区切り線を 1 行入れて、流れが変わったことを分かりやすくする
      if (switched) {
        setLogs(prev => [...prev.slice(-40), { level: 'INFO', msg: `──── mode: ${mode} ────`, id: Date.now() + Math.random(), divider: true }])
      }
      add()
    }
    timer = setTimeout(start, 200)
    return () => clearTimeout(timer)
  }, [mode, slowdown])

  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [logs])

  return (
    <div className={`bg-black font-mono text-xs p-2 overflow-hidden border ${theme.borderClass} flex flex-col`}>
      <div className={`flex items-center border-b ${theme.borderClass} pb-1 mb-1`}>
        <span className={`${theme.levelClasses.INFO} mr-1`}>◉</span>
        {/* バッジがあるモードでは、狭い幅だと見出しが折り返す。バッジでモードは分かるので、ファイル名は sm 以上でだけ出す */}
        <span className={`${theme.badge ? 'hidden sm:inline' : ''} ${theme.titleClass} font-bold text-[10px]`}>{theme.logTitle}</span>
        {theme.badge && (
          <span className={`ml-auto ${theme.titleClass} text-[10px] border ${theme.borderClass} px-1`}>{theme.badge}</span>
        )}
      </div>
      <div className="overflow-y-auto flex-1">
        {logs.map(({ level, msg, id, pebcak, divider }) => divider ? (
          <div key={id} className={`${theme.titleClass} leading-4 text-center`}>{msg}</div>
        ) : (
          <div key={id} className={`flex gap-1 leading-4 ${pebcak && !theme.noPulse ? 'animate-pulse motion-reduce:animate-none' : ''}`}>
            <span className={`${theme.levelClasses[level]} w-14 flex-shrink-0`}>[{level}]</span>
            <span className={pebcak && !theme.logs ? 'text-yellow-200 truncate' : `${theme.textClass} truncate`}>{msg}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
