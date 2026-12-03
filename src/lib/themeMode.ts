import { useSyncExternalStore } from 'react'
import { didYouMeanLine, suggestCommands } from '@/lib/suggest'
import { readSetting, writeSetting, SETTING_KEYS } from '@/lib/storage'
import { messages } from '@/lib/lang'

// 演出テーマ（mode コマンドで切り替える）。
// モードを足すときは ThemeMode と MODE_THEMES に 1 エントリ追加するだけで済むようにしている。
// （mode の一覧・エラー文言・help のモード行はここから導出される。README のコマンド表だけは手書きなので合わせて更新する）。
// 説明・help の行・切り替えのメッセージの文言は辞書（i18n.ts の modes）に ja・en の両方で足す（足りなければ tsc で落ちる）
export type ThemeMode = 'normal' | 'cafe' | 'meeting' | 'panic'

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

export type ModeTheme = {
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
}

const DEFAULT_LEVEL_CLASSES: Record<LogLevel, string> = {
  INFO: 'text-green-400',
  WARN: 'text-yellow-400',
  ERROR: 'text-red-400',
  DEBUG: 'text-blue-400',
}

export const MODE_THEMES: Record<ThemeMode, ModeTheme> = {
  normal: {
    logTitle: 'system.log',
    borderClass: 'border-green-900',
    titleClass: 'text-green-300',
    textClass: 'text-green-300',
    levelClasses: DEFAULT_LEVEL_CLASSES,
    logs: null,
    delayRange: [50, 150],
  },
  cafe: {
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
  },
  meeting: {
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
  },
  panic: {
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
  },
}

export const THEME_MODES = Object.keys(MODE_THEMES) as ThemeMode[]

// 自前のキーだけをモードとみなす（'constructor' や '__proto__' のような Object のプロトタイプの名前は弾く）
function isThemeMode(v: string): v is ThemeMode {
  return Object.hasOwn(MODE_THEMES, v)
}

/** 保存値（文字列）をモードとして読む。MODE_THEMES に無い値（改ざん・消したモードの名前など）は undefined */
export function parseThemeMode(raw: string): ThemeMode | undefined {
  return isThemeMode(raw) ? raw : undefined
}

export const DEFAULT_THEME_MODE: ThemeMode = 'normal'

// ── 現在のモード（ペインをまたいで共有する小さなストア） ──────────
// 選んだモードは localStorage に保存し、次に開いたときに復元する。
// 復元はクライアントで最初にモードを読んだとき（getThemeMode の初回）に同期的に行う。
// モードを使う画面（FourPane 以下）は Enter / タップの後にクライアントだけでマウントされるので、
// その最初の描画から保存したモードで出る（normal で描いてから切り替わるちらつき・LogPane の区切り線が出ない）。
// サーバでは保存値を読めないので常に normal（getServerSnapshot も normal）。
// null は「まだ保存値を読んでいない」
let currentMode: ThemeMode | null = null
const listeners = new Set<() => void>()

export function getThemeMode(): ThemeMode {
  if (currentMode === null) {
    // サーバでは読み込み済みにしない（ブラウザで最初に読んだときに復元する）
    if (typeof window === 'undefined') return DEFAULT_THEME_MODE
    currentMode = readSetting(SETTING_KEYS.mode, parseThemeMode) ?? DEFAULT_THEME_MODE
  }
  return currentMode
}

/** モードを切り替えて保存する（normal に戻したときも保存する）。保存できなくても切り替えはする */
export function setThemeMode(mode: ThemeMode): void {
  if (mode === getThemeMode()) return
  currentMode = mode
  writeSetting(SETTING_KEYS.mode, mode)
  listeners.forEach(l => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, getThemeMode, () => DEFAULT_THEME_MODE)
}

// ── mode コマンド ─────────────────────────────────────────
function modeList(): string[] {
  const current = getThemeMode()
  const { modes } = messages()
  return THEME_MODES.map(m => `  ${m === current ? '*' : ' '} ${m.padEnd(8)} — ${modes[m].description}`)
}

/** `mode` / `mode <name>` を処理する。mode コマンドでなければ null を返す */
export function runModeCommand(cmd: string): { lines: string[] } | null {
  const [head, arg, ...rest] = cmd.trim().split(/\s+/)
  if (head !== 'mode') return null

  const m = messages()
  if (!arg) {
    return {
      lines: [m.mode.current(getThemeMode()), ...modeList(), m.mode.usage],
    }
  }
  if (rest.length > 0 || !isThemeMode(arg)) {
    const name = [arg, ...rest].join(' ')
    // モード名の打ち間違い（mode cafee）には、一覧の前に近いモードを出す
    const hint = didYouMeanLine(suggestCommands(name, THEME_MODES), 'mode ')
    return {
      lines: [m.mode.unknown(name), ...(hint ? [hint] : []), ...modeList()],
    }
  }
  if (arg === getThemeMode()) {
    return { lines: [m.mode.already(arg)] }
  }
  setThemeMode(arg)
  const lines = [m.modes[arg].switchMessage]
  if (arg !== 'normal') lines.push(m.mode.howToReset)
  return { lines }
}
