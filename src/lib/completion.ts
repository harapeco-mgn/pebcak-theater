import { HELP_COMMAND_NAMES } from '@/lib/commands'

// Tab 補完。候補は help に載っているコマンド名（HELP_COMMAND_NAMES）から導出し、ここでは一覧を持たない。
// コマンドや mode を足して help に載れば、補完の候補にも自動で入る

export type Completion =
  /** 前方一致する候補が無い（入力は変えない） */
  | { kind: 'none' }
  /** 候補が 1 つに決まった。input はそのコマンド名 */
  | { kind: 'complete'; input: string }
  /** 候補が複数。input は候補の共通部分、candidates は help の並び順の候補 */
  | { kind: 'ambiguous'; input: string; candidates: string[] }

function commonPrefix(words: readonly string[]): string {
  let prefix = words[0] ?? ''
  for (const w of words) {
    while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1)
  }
  return prefix
}

/**
 * 入力途中の文字列を補完する。
 * Enter と同じく小文字で照合する（先頭の空白は無視。`docker ` のような末尾の空白は区切りとして残す）。
 * 空の入力は補完しない。
 */
export function completeCommand(input: string, candidates: readonly string[] = HELP_COMMAND_NAMES): Completion {
  const typed = input.trimStart().toLowerCase()
  if (!typed) return { kind: 'none' }

  const matches = candidates.filter(c => c.startsWith(typed))
  if (matches.length === 0) return { kind: 'none' }
  if (matches.length === 1) return { kind: 'complete', input: matches[0] }
  return { kind: 'ambiguous', input: commonPrefix(matches), candidates: matches }
}
