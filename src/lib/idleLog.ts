// アイドルモード（放置時のスクリーンセーバー）で流す怪しいログ

export type IdleLevel = 'ERROR' | 'WARN' | 'CRIT' | 'INFO'

export type IdleLine = { id: number; time: string; level: IdleLevel; text: string }

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]
const rand = (min: number, max: number) => Math.floor(min + Math.random() * (max - min + 1))
const hex = () => '0x' + Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase().padStart(8, '0')
const ip = () => `10.${rand(0, 255)}.${rand(0, 255)}.${rand(1, 254)}`

const TEMPLATES: { level: IdleLevel; make: () => string }[] = [
  { level: 'WARN', make: () => `cpu${rand(0, 15)}: usage ${rand(91, 99)}.${rand(0, 9)}% — thermal throttling` },
  { level: 'CRIT', make: () => `CPU usage ${rand(97, 100)}% sustained for ${rand(3, 59)}m (doya_face_service)` },
  { level: 'ERROR', make: () => `kernel: segfault at ${hex()} ip ${hex()} in libcoffee.so.6` },
  { level: 'ERROR', make: () => `doya_face_service[${rand(1000, 9999)}]: heartbeat lost, restarting...` },
  { level: 'INFO', make: () => `doya_face_service: smugness level ${rand(80, 100)}% (nominal)` },
  { level: 'WARN', make: () => `mem: ${rand(14, 15)}.${rand(0, 9)}GB / 16GB used by node_modules` },
  { level: 'ERROR', make: () => `sshd: Failed password for root from ${ip()} port ${rand(1024, 65535)}` },
  { level: 'WARN', make: () => `firewall: blocked ${rand(100, 9999)} packets from ${ip()}` },
  { level: 'CRIT', make: () => `disk /dev/sda1: ${rand(98, 100)}% full (coffee_cache)` },
  { level: 'ERROR', make: () => `OOM killer: terminated process 'motivation' (pid ${rand(100, 999)})` },
  { level: 'INFO', make: () => `decrypting payload... block ${rand(1, 4096)}/4096` },
  { level: 'WARN', make: () => `user idle for too long: engaging pretend-work protocol` },
  { level: 'ERROR', make: () => `stack overflow in recursion(): depth ${rand(10000, 99999)}` },
  { level: 'INFO', make: () => `uploading ${rand(1, 999)}MB to ${ip()}... (do not ask)` },
  { level: 'CRIT', make: () => `coffee level: ${rand(0, 3)}% — refill required immediately` },
  { level: 'ERROR', make: () => `git push --force: rejected by reality` },
  { level: 'WARN', make: () => `load average: ${rand(12, 64)}.${rand(10, 99)} ${rand(12, 64)}.${rand(10, 99)} ${rand(12, 64)}.${rand(10, 99)}` },
  { level: 'INFO', make: () => `brute-forcing hash ${hex()}${hex().slice(2)}... ${rand(1, 99)}%` },
]

let seq = 0

export function nextIdleLine(): IdleLine {
  const t = pick(TEMPLATES)
  const now = new Date()
  const time = now.toLocaleTimeString('ja-JP', { hour12: false }) + '.' + String(now.getMilliseconds()).padStart(3, '0')
  seq = (seq + 1) % Number.MAX_SAFE_INTEGER
  return { id: seq, time, level: t.level, text: t.make() }
}
