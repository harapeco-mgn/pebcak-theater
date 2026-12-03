import { useSyncExternalStore } from 'react'
import { didYouMeanLine, suggestCommands } from '@/lib/suggest'

// 演出テーマ（mode コマンドで切り替える）。
// モードを足すときは ThemeMode と MODE_THEMES に 1 エントリ追加するだけで済むようにしている。
// （mode の一覧・エラー文言・help のモード行はここから導出される。README のコマンド表だけは手書きなので合わせて更新する）
export type ThemeMode = 'normal' | 'cafe' | 'meeting' | 'panic'

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

export type ModeTheme = {
  /** mode 一覧に出す説明 */
  description: string
  /** help の `mode <name>` 行に出す説明 */
  helpDescription: string
  /** LogPane のヘッダに出すファイル名 */
  logTitle: string
  /** LogPane ヘッダ右側のバッジ（通常モードは無し） */
  badge?: string
  /** ペインの枠線色 */
  borderClass: string
  /** ヘッダの文字色 */
  titleClass: string
  /** ログ本文の文字色 */
  textClass: string
  /** レベル表示の色 */
  levelClasses: Record<LogLevel, string>
  /** 流すログ。null なら LogPane 既定のログを流す */
  logs: { level: LogLevel; msg: string }[] | null
  /** 次のログまでの待ち時間 [最小, 最大] (ms) */
  delayRange: [number, number]
  /** true なら強調行の点滅（animate-pulse）を使わない。光過敏への配慮が要るモード向け */
  noPulse?: boolean
  /** 切り替え時にシェルへ出すメッセージ */
  switchMessage: string
}

const DEFAULT_LEVEL_CLASSES: Record<LogLevel, string> = {
  INFO: 'text-green-400',
  WARN: 'text-yellow-400',
  ERROR: 'text-red-400',
  DEBUG: 'text-blue-400',
}

export const MODE_THEMES: Record<ThemeMode, ModeTheme> = {
  normal: {
    description: 'いつもの PEBCAK',
    helpDescription: '通常モードに戻す',
    logTitle: 'system.log',
    borderClass: 'border-green-900',
    titleClass: 'text-green-300',
    textClass: 'text-green-300',
    levelClasses: DEFAULT_LEVEL_CLASSES,
    logs: null,
    delayRange: [50, 150],
    switchMessage: '通常モードに戻りました',
  },
  cafe: {
    description: 'カフェでどや顔（まったり琥珀色）',
    helpDescription: '☕ カフェモード（ログが琥珀色に）',
    logTitle: 'cafe.log',
    badge: '☕ CAFE MODE',
    borderClass: 'border-amber-700',
    titleClass: 'text-amber-300',
    textClass: 'text-amber-200',
    levelClasses: {
      INFO: 'text-amber-400',
      WARN: 'text-orange-400',
      ERROR: 'text-rose-400',
      DEBUG: 'text-yellow-600',
    },
    logs: [
      { level: 'INFO', msg: 'Wi-Fi: cafe_free_5G connected (signal: weak)' },
      { level: 'INFO', msg: 'BGM: lo-fi hip hop beats to code to ♪' },
      { level: 'INFO', msg: '電源席: 確保済み 🔌' },
      { level: 'INFO', msg: 'latte art rendering... 🍃 done' },
      { level: 'INFO', msg: 'MacBook のステッカー: 視認性 MAX' },
      { level: 'INFO', msg: 'doya-face: 120% (窓際補正あり)' },
      { level: 'DEBUG', msg: 'typing speed: 打鍵音を 1.5 倍に増幅中' },
      { level: 'DEBUG', msg: 'vim を開いた（閉じ方は未確認）' },
      { level: 'DEBUG', msg: 'ターミナルの黒背景: 映え度 98%' },
      { level: 'WARN', msg: '隣の席: 画面チラ見を検知 👀' },
      { level: 'WARN', msg: 'coffee level: 23% — おかわり推奨' },
      { level: 'WARN', msg: 'ラストオーダーまで 30 分' },
      { level: 'WARN', msg: 'Wi-Fi 制限時間: 残り 12 分' },
      { level: 'ERROR', msg: 'ケーキを頼みすぎた（予算超過）' },
      { level: 'ERROR', msg: '店員さんと目が合った（作業中のふり続行）' },
    ],
    delayRange: [250, 600],
    switchMessage: '☕ cafe モードに切り替えました（system.log が cafe.log に変わります）',
  },
  meeting: {
    description: '会議中でも働いてる感（落ち着いた青）',
    helpDescription: '🎧 会議中モード（ログが青系に）',
    logTitle: 'meeting.log',
    badge: '🎧 IN A MEETING',
    borderClass: 'border-sky-800',
    titleClass: 'text-sky-300',
    textClass: 'text-sky-200',
    levelClasses: {
      INFO: 'text-sky-400',
      WARN: 'text-indigo-300',
      ERROR: 'text-pink-400',
      DEBUG: 'text-slate-400',
    },
    logs: [
      { level: 'INFO', msg: 'Zoom: mic muted 🔇（安心）' },
      { level: 'INFO', msg: 'Calendar: 定例 10:00-10:30（延長中）' },
      { level: 'INFO', msg: '議事録: 「持ち帰って検討します」を記録' },
      { level: 'INFO', msg: 'Jira: PROJ-1234 → In Review' },
      { level: 'INFO', msg: '画面共有: このウィンドウだけ（たぶん）' },
      { level: 'INFO', msg: 'うなずき: 自動送信 3 回目' },
      { level: 'DEBUG', msg: 'カメラ: OFF（背景ぼかしでも足りない日）' },
      { level: 'DEBUG', msg: 'アジェンダ: 7 項目中 1 項目目' },
      { level: 'DEBUG', msg: '「いい質問ですね」スニペット: ready' },
      { level: 'WARN', msg: 'Slack: @channel 未読 42 件' },
      { level: 'WARN', msg: '「〇〇さんはどう思います？」の気配を検知' },
      { level: 'WARN', msg: '次の会議まで 0 分' },
      { level: 'ERROR', msg: 'mic: unmuted のまま独り言（未遂）' },
      { level: 'ERROR', msg: '「その件、ちょっと今いいですか」を受信' },
    ],
    delayRange: [400, 900],
    switchMessage: '🎧 meeting モードに切り替えました（system.log が meeting.log に変わります）',
  },
  panic: {
    description: '本番障害対応中っぽく（赤系・速い流れ）',
    helpDescription: '🚨 障害対応モード（ログが赤系で速く流れる）',
    logTitle: 'incident.log',
    badge: '🚨 INCIDENT',
    borderClass: 'border-red-800',
    titleClass: 'text-red-300',
    textClass: 'text-red-100',
    levelClasses: {
      INFO: 'text-red-300',
      WARN: 'text-orange-400',
      ERROR: 'text-red-500',
      DEBUG: 'text-stone-400',
    },
    logs: [
      { level: 'ERROR', msg: 'PagerDuty: SEV1 発報 — オンコール担当を呼び出し中 📟' },
      { level: 'ERROR', msg: 'Datadog: ダッシュボードが真っ赤' },
      { level: 'ERROR', msg: '5xx rate: 38%（閾値 1%）' },
      { level: 'ERROR', msg: 'p99 latency: 12,400ms' },
      { level: 'ERROR', msg: 'DB connection pool exhausted (100/100)' },
      { level: 'ERROR', msg: '「本番で直接 SQL 叩いた人います？」' },
      { level: 'WARN', msg: 'Slack: @here #incident-war-room に招集' },
      { level: 'WARN', msg: 'Slack: @you「今どういう状況ですか？」(5 件目)' },
      { level: 'WARN', msg: 'rollback: v2.3.1 → v2.3.0 実行中...' },
      { level: 'WARN', msg: 'ステータスページ: 「調査中」に更新' },
      { level: 'WARN', msg: '障害対応ブリッジ: 参加者 14 人（発言者 1 人）' },
      { level: 'WARN', msg: 'エラーバジェット: 残り -12%' },
      { level: 'INFO', msg: 'オンコール: 起床確認 ✅（寝ぐせ付き）' },
      { level: 'INFO', msg: 'kubectl rollout undo deployment/api' },
      { level: 'INFO', msg: 'feature flag: new_checkout → OFF' },
      { level: 'INFO', msg: 'git log: 直前のデプロイは金曜 18:59' },
      { level: 'INFO', msg: 'hotfix: PR #911 LGTM（差分は見てない）' },
      { level: 'DEBUG', msg: 'tail -f error.log | grep -v "known issue"' },
      { level: 'DEBUG', msg: 'ポストモーテムの下書きを開いた（まだ早い）' },
    ],
    delayRange: [30, 100],
    noPulse: true,
    switchMessage: '🚨 panic モードに切り替えました（system.log が incident.log に変わります）',
  },
}

export const THEME_MODES = Object.keys(MODE_THEMES) as ThemeMode[]

function isThemeMode(v: string): v is ThemeMode {
  return (THEME_MODES as string[]).includes(v)
}

// ── 現在のモード（ペインをまたいで共有する小さなストア） ──────────
let currentMode: ThemeMode = 'normal'
const listeners = new Set<() => void>()

export function getThemeMode(): ThemeMode {
  return currentMode
}

export function setThemeMode(mode: ThemeMode): void {
  if (mode === currentMode) return
  currentMode = mode
  listeners.forEach(l => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, getThemeMode, () => 'normal')
}

// ── mode コマンド ─────────────────────────────────────────
function modeList(): string[] {
  return THEME_MODES.map(m => `  ${m === currentMode ? '*' : ' '} ${m.padEnd(8)} — ${MODE_THEMES[m].description}`)
}

/** `mode` / `mode <name>` を処理する。mode コマンドでなければ null を返す */
export function runModeCommand(cmd: string): { lines: string[] } | null {
  const [head, arg, ...rest] = cmd.trim().split(/\s+/)
  if (head !== 'mode') return null

  if (!arg) {
    return {
      lines: [`current mode: ${currentMode}`, ...modeList(), '使い方: mode <name>（mode normal で元に戻る）'],
    }
  }
  if (rest.length > 0 || !isThemeMode(arg)) {
    const name = [arg, ...rest].join(' ')
    // モード名の打ち間違い（mode cafee）には、一覧の前に近いモードを出す
    const hint = didYouMeanLine(suggestCommands(name, THEME_MODES), 'mode ')
    return {
      lines: [`mode: unknown mode '${name}'`, ...(hint ? [hint] : []), ...modeList()],
    }
  }
  if (arg === currentMode) {
    return { lines: [`すでに ${arg} モードです`] }
  }
  setThemeMode(arg)
  const lines = [MODE_THEMES[arg].switchMessage]
  if (arg !== 'normal') lines.push('戻すには: mode normal')
  return { lines }
}
