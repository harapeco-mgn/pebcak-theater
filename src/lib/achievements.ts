import { findCommand } from '@/lib/commands'
import { HELP_COMMAND_NAMES } from '@/lib/help'
import { isDidYouMeanLine } from '@/lib/suggest'
import { THEME_MODES, parseThemeMode, type ThemeMode } from '@/lib/themeMode'
import { FONT_SIZE_MAX, FONT_SIZE_MIN } from '@/lib/fontSize'
import { messages } from '@/lib/lang'
import type { Messages } from '@/lib/i18n'

// 実績（アチーブメント）。定義はデータとしてここに置き、`achievements` の一覧・解除の判定・保存値の検証は
// すべてこの定義から導出する（実績を足すときは AchievementId と ACHIEVEMENTS に 1 件足し、名前と説明を辞書
// i18n.ts の achievements.items に ja・en の両方で足す。足りなければ tsc で落ちる）。
// id・条件・件数は言語に依存しない（保存値の検証も id だけで行う）。名前と説明だけを表示のときに今の言語の辞書から引く。
// このファイルは純関数だけを置く。保存（localStorage）と出力への通知は useAchievements.ts が受け持つ。
//
// 実績の数は 8 個まで: `achievements` の出力は `$ achievements` + 見出し + 1 行 1 実績 なので、
// 8 個で 10 行ちょうど（help と同じく 1 画面＝10 行以内の方針）。9 個以上にするときは、一覧を
// サマリーと詳細（`achievements all` など）に分ける。

/** 解除の条件の種類。判定は judge() の 1 か所 */
export type AchievementCondition =
  /** names のどれかを実行した（Enter で確定した入力が完全に一致） */
  | { type: 'command'; names: readonly string[] }
  /** help に載っていない有効なコマンド（commands のキーで HELP_COMMAND_NAMES に無いもの）を実行した */
  | { type: 'hiddenCommand' }
  /** 打ち間違いに「もしかして」の候補が出た（未知のコマンド・未知のモード） */
  | { type: 'didYouMean' }
  /** 演出モードを全種類（THEME_MODES）体験した。normal もコマンドを 1 度使えば体験済み */
  | { type: 'allModes' }
  /** シェルの文字サイズが最大・最小になった */
  | { type: 'fontSize'; edge: 'max' | 'min' }
  /** shot で画面を保存できた */
  | { type: 'shot' }
  /** 演出（coffee・deploy・sl など）を Esc で中断した */
  | { type: 'interrupt' }

/** 実績の id（保存値に入る。言語に依存しない） */
export type AchievementId =
  | 'first-help'
  | 'did-you-mean'
  | 'hidden-command'
  | 'all-modes'
  | 'font-max'
  | 'font-min'
  | 'shot'
  | 'interrupt'

export type Achievement = {
  /** 名前と説明は辞書（i18n.ts の achievements.items[id]）にある */
  id: AchievementId
  condition: AchievementCondition
  /** 隠し実績。未解除の間は一覧で名前と説明を ??? にする（ネタバレ防止） */
  secret?: boolean
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'first-help', condition: { type: 'command', names: ['help'] } },
  { id: 'did-you-mean', condition: { type: 'didYouMean' } },
  { id: 'hidden-command', condition: { type: 'hiddenCommand' }, secret: true },
  { id: 'all-modes', condition: { type: 'allModes' } },
  { id: 'font-max', condition: { type: 'fontSize', edge: 'max' } },
  { id: 'font-min', condition: { type: 'fontSize', edge: 'min' } },
  { id: 'shot', condition: { type: 'shot' } },
  { id: 'interrupt', condition: { type: 'interrupt' } },
]

/** 実績の名前と説明（m の言語で）。通知・一覧でそのまま読み上げられる（aria-live） */
export function achievementText(a: Achievement, m: Messages = messages()): { name: string; description: string } {
  return m.achievements.items[a.id]
}

// ── 状態（保存する中身） ──────────────────────────────────

/** 解除済みの実績 1 件。at は解除した日時（ISO 8601） */
export type UnlockedAchievement = { id: AchievementId; at: string }

export type AchievementState = {
  /** 解除済みの実績（解除した順、id の重複なし） */
  unlocked: readonly UnlockedAchievement[]
  /** 体験した演出モード（全モード体験の判定用。重複なし） */
  modes: readonly ThemeMode[]
}

export const EMPTY_ACHIEVEMENT_STATE: AchievementState = { unlocked: [], modes: [] }

// id の照合は定義の配列の走査で行う（オブジェクトのキー引きをしないので、'constructor' や '__proto__' は一致しない）
function isKnownId(id: string): id is AchievementId {
  return ACHIEVEMENTS.some(a => a.id === id)
}

function isUnlocked(state: AchievementState, id: string): boolean {
  return state.unlocked.some(u => u.id === id)
}

/**
 * 保存値（JSON 文字列）を状態として読む。壊れた JSON・形の違う値は undefined（＝未解除から始める）。
 * 形が合っていても、未知の id・日時でない at・重複した id・未知のモードはその要素だけ捨てる
 */
export function parseAchievementState(raw: string): AchievementState | undefined {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined
  const rawUnlocked: unknown = Object.hasOwn(data, 'unlocked') ? (data as { unlocked: unknown }).unlocked : []
  const rawModes: unknown = Object.hasOwn(data, 'modes') ? (data as { modes: unknown }).modes : []

  const unlocked: UnlockedAchievement[] = []
  for (const item of Array.isArray(rawUnlocked) ? rawUnlocked : []) {
    if (typeof item !== 'object' || item === null) continue
    const id: unknown = Object.hasOwn(item, 'id') ? (item as { id: unknown }).id : undefined
    const at: unknown = Object.hasOwn(item, 'at') ? (item as { at: unknown }).at : undefined
    if (typeof id !== 'string' || typeof at !== 'string') continue
    if (!isKnownId(id) || Number.isNaN(Date.parse(at)) || unlocked.some(u => u.id === id)) continue
    unlocked.push({ id, at })
  }

  const modes: ThemeMode[] = []
  for (const m of Array.isArray(rawModes) ? rawModes : []) {
    const mode = typeof m === 'string' ? parseThemeMode(m) : undefined
    if (mode && !modes.includes(mode)) modes.push(mode)
  }
  return { unlocked, modes }
}

export function serializeAchievementState(state: AchievementState): string {
  return JSON.stringify({ unlocked: state.unlocked, modes: state.modes })
}

/**
 * 2 つの状態を合わせる（解除済み・体験したモードの和。同じ id は a の日時を残す）。
 * 他のタブで解除した実績を消さないよう、保存値と手元の状態を合わせてから書く
 */
export function mergeAchievementStates(a: AchievementState, b: AchievementState): AchievementState {
  const unlocked = [...a.unlocked, ...b.unlocked.filter(u => !isUnlocked(a, u.id))]
  const modes = [...a.modes, ...b.modes.filter(m => !a.modes.includes(m))]
  if (unlocked.length === a.unlocked.length && modes.length === a.modes.length) return a
  return { unlocked, modes }
}

// ── 解除の判定 ─────────────────────────────────────────

/** 判定に使う事実（GraphPane の出来事を、useAchievements.ts がこの形に直して渡す） */
export type AchievementFacts =
  | {
      type: 'command'
      /** Enter で確定した入力（小文字・前後の空白なし） */
      cmd: string
      /** 出力に「もしかして」が出たか */
      didYouMean: boolean
      /** コマンドを処理した後の演出モード・文字サイズ */
      mode: ThemeMode
      fontSize: number
    }
  | { type: 'shot' }
  | { type: 'interrupt' }

/**
 * help に載っていない有効なコマンドか。commands のキー（findCommand）で、HELP_COMMAND_NAMES に無いもの
 * （vi・nvim・:q 系・claude・docker ps -a・cat resume.txt）。隠しコマンドの一覧は手で持たない。
 * GraphPane が専用に処理する別名（ls・tweet・npm i・docker compose up）は commands のキーではないので含まない
 */
export function isHiddenCommand(cmd: string): boolean {
  return findCommand(cmd) !== undefined && !HELP_COMMAND_NAMES.includes(cmd)
}

/** 出力の行に「もしかして」があるか */
export function hasDidYouMean(lines: readonly string[]): boolean {
  return lines.some(isDidYouMeanLine)
}

function judge(condition: AchievementCondition, facts: AchievementFacts, modes: readonly ThemeMode[]): boolean {
  switch (condition.type) {
    case 'command':
      return facts.type === 'command' && condition.names.includes(facts.cmd)
    case 'hiddenCommand':
      return facts.type === 'command' && isHiddenCommand(facts.cmd)
    case 'didYouMean':
      return facts.type === 'command' && facts.didYouMean
    case 'allModes':
      return THEME_MODES.every(m => modes.includes(m))
    case 'fontSize':
      return facts.type === 'command' && facts.fontSize === (condition.edge === 'max' ? FONT_SIZE_MAX : FONT_SIZE_MIN)
    case 'shot':
    case 'interrupt':
      return facts.type === condition.type
  }
}

/**
 * 出来事を状態に反映し、新しく解除した実績（定義の順）を返す。
 * 解除済みの実績は二度と返さない。何も変わらなければ state をそのまま返す（保存を省ける）
 */
export function applyAchievementFacts(
  state: AchievementState,
  facts: AchievementFacts,
  now: Date,
): { state: AchievementState; unlocked: Achievement[] } {
  const modes = facts.type === 'command' && !state.modes.includes(facts.mode) ? [...state.modes, facts.mode] : state.modes
  const unlocked = ACHIEVEMENTS.filter(a => !isUnlocked(state, a.id) && judge(a.condition, facts, modes))
  if (unlocked.length === 0 && modes === state.modes) return { state, unlocked }
  const at = now.toISOString()
  return {
    state: { unlocked: [...state.unlocked, ...unlocked.map(a => ({ id: a.id, at }))], modes },
    unlocked,
  }
}

// ── 出力 ──────────────────────────────────────────────

/**
 * 解除の通知（1 行。解除したときの言語で）。同時に解除した実績は 1 行にまとめる。出力欄は aria-live なので、
 * 読み上げても意味が通る文にする（「🏆」は「トロフィー」と読まれる）
 */
export function achievementNotice(unlocked: readonly Achievement[], m: Messages = messages()): string {
  return m.achievements.notice(unlocked.map(a => achievementText(a, m).name))
}

const SECRET_MASK = '???'

/**
 * `achievements` の出力（見出し + 1 行 1 実績。行数は言語に依存しない）。未解除の隠し実績は名前と説明を ??? にする。
 * 印は ASCII の [x] / [ ] で揃える（名前・説明は日本語だと幅が揃わないので、どの言語でも桁は揃えない）
 */
export function achievementListLines(state: AchievementState, m: Messages = messages()): string[] {
  const done = ACHIEVEMENTS.filter(a => isUnlocked(state, a.id)).length
  const hasHidden = ACHIEVEMENTS.some(a => a.secret && !isUnlocked(state, a.id))
  return [
    m.achievements.summary(done, ACHIEVEMENTS.length, hasHidden ? SECRET_MASK : null),
    ...ACHIEVEMENTS.map(a => {
      const unlocked = isUnlocked(state, a.id)
      const masked = a.secret && !unlocked
      const { name, description } = achievementText(a, m)
      return `  ${unlocked ? '[x]' : '[ ]'} ${masked ? SECRET_MASK : name} — ${masked ? SECRET_MASK : description}`
    }),
  ]
}
