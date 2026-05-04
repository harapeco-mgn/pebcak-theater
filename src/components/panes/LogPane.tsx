'use client'

import { useState, useEffect, useRef } from 'react'

const LEVELS = ['INFO', 'WARN', 'ERROR', 'DEBUG'] as const
type Level = typeof LEVELS[number]

const COLORS: Record<Level, string> = {
  INFO:  'text-green-400',
  WARN:  'text-yellow-400',
  ERROR: 'text-red-400',
  DEBUG: 'text-blue-400',
}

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

type LogEntry = { level: Level; msg: string; id: number; pebcak?: boolean }

export default function LogPane() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const countRef = useRef(0)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const add = () => {
      countRef.current++
      // every ~12 entries, inject a PEBCAK special message
      const isPebcak = countRef.current % 12 === 0
      const entry: LogEntry = isPebcak
        ? { ...PEBCAK_MSGS[Math.floor(Math.random() * PEBCAK_MSGS.length)], id: Date.now() + Math.random(), pebcak: true }
        : {
            level: LEVELS[Math.floor(Math.random() * LEVELS.length)],
            msg: MSGS[Math.floor(Math.random() * MSGS.length)],
            id: Date.now() + Math.random(),
          }
      setLogs(prev => [...prev.slice(-40), entry])
      timer = setTimeout(add, 50 + Math.random() * 100)
    }
    timer = setTimeout(add, 200)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [logs])

  return (
    <div className="bg-black font-mono text-xs p-2 overflow-hidden border border-green-900 flex flex-col">
      <div className="flex items-center border-b border-green-900 pb-1 mb-1">
        <span className="text-green-500 mr-1">◉</span>
        <span className="text-green-300 font-bold text-[10px]">system.log</span>
      </div>
      <div className="overflow-y-auto flex-1">
        {logs.map(({ level, msg, id, pebcak }) => (
          <div key={id} className={`flex gap-1 leading-4 ${pebcak ? 'animate-pulse' : ''}`}>
            <span className={`${COLORS[level]} w-14 flex-shrink-0`}>[{level}]</span>
            <span className={pebcak ? 'text-yellow-200 truncate' : 'text-green-300 truncate'}>{msg}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
