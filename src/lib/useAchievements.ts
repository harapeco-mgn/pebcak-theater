import { useEffect, useRef } from 'react'
import type { CommandResult } from '@/lib/commands'
import { readSetting, writeSetting, SETTING_KEYS } from '@/lib/storage'
import { getThemeMode } from '@/lib/themeMode'
import { getFontSize } from '@/lib/fontSize'
import { messages } from '@/lib/lang'
import {
  EMPTY_ACHIEVEMENT_STATE,
  achievementListLines,
  achievementNotice,
  applyAchievementFacts,
  hasDidYouMean,
  mergeAchievementStates,
  parseAchievementState,
  serializeAchievementState,
  type AchievementFacts,
  type AchievementState,
} from '@/lib/achievements'

// 実績の保存と通知（副作用の側）。判定は achievements.ts の純関数に任せる。
//
// 状態はストア（useSyncExternalStore）にしない: 実績は画面に常に出すものではなく、読むのは
// 出来事が起きたときと `achievements` を実行したときだけなので、そのつど localStorage を読み書きすれば足りる
// （描画中に読まないので、ハイドレーションの食い違いも起きない）。読むたびに手元の状態と合わせるので、
// 他のタブで解除した実績も消さずに残る。localStorage が使えない（読めない・書けない）ときは手元の状態だけで動き、
// その場では通知するが保存はされない（同じページの中では同じ実績を二度通知しない）

/** このページで解除した実績（localStorage が使えないときの控え。保存値と合わせて使う） */
let memoryState: AchievementState = EMPTY_ACHIEVEMENT_STATE

function loadState(): AchievementState {
  const saved = readSetting(SETTING_KEYS.achievements, parseAchievementState) ?? EMPTY_ACHIEVEMENT_STATE
  return mergeAchievementStates(memoryState, saved)
}

function saveState(state: AchievementState): void {
  memoryState = state
  writeSetting(SETTING_KEYS.achievements, serializeAchievementState(state))
}

/** `achievements` を処理する。achievements コマンドでなければ null を返す（mode・font と同じ経路） */
export function runAchievementsCommand(cmd: string): CommandResult | null {
  const [head, ...rest] = cmd.trim().toLowerCase().split(/\s+/)
  if (head !== 'achievements') return null
  if (rest.length > 0) {
    const m = messages()
    return { lines: [m.achievements.unknown(rest.join(' ')), m.achievements.usage] }
  }
  return { lines: achievementListLines(loadState()) }
}

/** GraphPane で起きた出来事（実績の判定の材料） */
export type AchievementEvent =
  /**
   * 共通の経路（commands・mode・font・achievements・未知のコマンド）で処理したコマンドと、その出力。
   * GraphPane の専用分岐（coffee などの演出・sl・time・twitter など）は今の実績の条件に無いので渡していない。
   * 対象にするときはその分岐からも渡す（演出中に解除したら、通知は演出が終わってから出る）
   */
  | { type: 'command'; cmd: string; lines: readonly string[] }
  | { type: 'shot' }
  | { type: 'interrupt' }

function toFacts(event: AchievementEvent): AchievementFacts {
  if (event.type !== 'command') return event
  return {
    type: 'command',
    cmd: event.cmd,
    didYouMean: hasDidYouMean(event.lines),
    mode: getThemeMode(),
    fontSize: getFontSize(),
  }
}

/**
 * 実績の出来事を受ける関数を返す（GraphPane 用）。新しく解除した実績があれば、通知を 1 行だけ出力に追記する。
 * append は出力欄の末尾 keep 行を残して追記する関数（GraphPane の appendOutput）。
 * 入力できない間（演出中・sl 中 = isInputDisabled）に解除したときは、演出の行に混ざらないよう、
 * 入力できる状態に戻ってから通知する（Esc で中断したときは ^C の次の行に出る）
 */
export function useAchievements(
  append: (keep: number, ...texts: string[]) => void,
  isInputDisabled: boolean,
): (event: AchievementEvent) => void {
  const appendRef = useRef(append)
  const disabledRef = useRef(isInputDisabled)
  const pendingRef = useRef<string[]>([])

  useEffect(() => {
    appendRef.current = append
    disabledRef.current = isInputDisabled
    if (!isInputDisabled && pendingRef.current.length > 0) {
      const lines = pendingRef.current
      pendingRef.current = []
      append(50, ...lines)
    }
  })

  return (event: AchievementEvent) => {
    const before = loadState()
    const { state, unlocked } = applyAchievementFacts(before, toFacts(event), new Date())
    if (state !== before) saveState(state)
    if (unlocked.length === 0) return
    const notice = achievementNotice(unlocked)
    if (disabledRef.current) pendingRef.current.push(notice)
    else appendRef.current(50, notice)
  }
}
