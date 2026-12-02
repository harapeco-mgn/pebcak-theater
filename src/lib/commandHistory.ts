// コマンド履歴（↑ / ↓ で呼び出す）。状態の更新はすべて純関数で、新しい状態を返す。
// 永続化はしない（リロードで消える）

/** 保存する履歴の最大件数（古いものから捨てる） */
export const HISTORY_LIMIT = 50

export type CommandHistory = {
  /** 実行したコマンド（古い順） */
  readonly entries: readonly string[]
  /** ↑ / ↓ で今表示している entries の位置。null は履歴を辿っていない状態 */
  readonly cursor: number | null
  /** 履歴を辿り始める前に入力欄にあった文字（↓ で最後まで戻ったときに復元する） */
  readonly draft: string
}

export const EMPTY_HISTORY: CommandHistory = { entries: [], cursor: null, draft: '' }

/** ↑ / ↓ の結果。input は入力欄に入れる文字列 */
export type HistoryMove = { history: CommandHistory; input: string }

/**
 * 実行したコマンドを記録し、辿っている途中の状態をリセットする。
 * 空のコマンドは記録しない。直前と同じコマンドは 1 件にまとめる。
 */
export function recordCommand(history: CommandHistory, cmd: string, limit = HISTORY_LIMIT): CommandHistory {
  const { entries } = history
  const next = !cmd || entries[entries.length - 1] === cmd ? entries : [...entries, cmd].slice(-limit)
  return { entries: next, cursor: null, draft: '' }
}

/** ↑: 1 つ古いコマンドへ。履歴が無い・最も古いところにいるときは null（何もしない） */
export function historyPrev(history: CommandHistory, currentInput: string): HistoryMove | null {
  const { entries, cursor } = history
  if (entries.length === 0) return null
  if (cursor === null) {
    // 辿り始め: 入力途中の文字を退避して、最新のコマンドを出す
    const last = entries.length - 1
    return { history: { entries, cursor: last, draft: currentInput }, input: entries[last] }
  }
  if (cursor === 0) return null
  return { history: { ...history, cursor: cursor - 1 }, input: entries[cursor - 1] }
}

/** ↓: 1 つ新しいコマンドへ。最新より先は退避しておいた入力途中の文字に戻る。辿っていなければ null */
export function historyNext(history: CommandHistory): HistoryMove | null {
  const { entries, cursor, draft } = history
  if (cursor === null) return null
  if (cursor < entries.length - 1) {
    return { history: { ...history, cursor: cursor + 1 }, input: entries[cursor + 1] }
  }
  return { history: { entries, cursor: null, draft: '' }, input: draft }
}

/**
 * 入力欄を手で編集したら、辿っている途中の状態をやめる（編集後の文字が次の ↑ で退避される）。
 * 辿っていなければ同じオブジェクトを返す（再描画を増やさない）
 */
export function stopBrowsing(history: CommandHistory): CommandHistory {
  return history.cursor === null ? history : { entries: history.entries, cursor: null, draft: '' }
}
