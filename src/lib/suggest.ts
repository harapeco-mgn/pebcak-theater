// 打ち間違いへの「もしかして」候補。純関数だけを置き、候補の一覧はここでは持たない
// （未知コマンドは help.ts の HELP_COMMAND_NAMES、mode の引数は THEME_MODES を呼び出し側が渡す）。
// 候補の探索は配列の走査だけで行い、オブジェクトのキー引きをしないので、constructor や __proto__ を入力しても落ちない。

import { LANGS, MESSAGES } from '@/lib/i18n'
import { messages } from '@/lib/lang'

/** 候補として出す最大件数 */
export const MAX_SUGGESTIONS = 3

/**
 * 2 つの文字列の距離（Damerau-Levenshtein の制限版 = OSA）。挿入・削除・置換・隣り合う 2 文字の入れ替えをそれぞれ 1 と数える。
 * 'hlep' → 'help' は入れ替え 1 回で 1。比較はコードポイント単位（絵文字や日本語を 1 文字として数える）。
 */
export function editDistance(a: string, b: string): number {
  const s = Array.from(a)
  const t = Array.from(b)
  // d[i][j] = s の先頭 i 文字と t の先頭 j 文字の距離
  const d: number[][] = Array.from({ length: s.length + 1 }, (_, i) =>
    Array.from({ length: t.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && s[i - 1] === t[j - 2] && s[i - 2] === t[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      }
    }
  }
  return d[s.length][t.length]
}

/**
 * 候補として認める距離の上限。入力と候補の短いほうの長さで決める。
 * 2 文字以下（ls・ps・x・sl など）は 1 文字違うだけで別物になるので候補にしない（l → ls、p → ps を出さない）。
 * 3〜4 文字は 1（hlep → help、cta → cat）、5 文字以上は 2（docker pss → docker ps、cowsya → cowsay）。
 */
export function maxDistanceFor(length: number): number {
  if (length <= 2) return 0
  if (length <= 4) return 1
  return 2
}

/**
 * 入力に近い候補を、近い順に最大 MAX_SUGGESTIONS 件返す。同じ距離なら辞書順（コード単位の比較）。
 * 複数語のコマンド（'docker ps'・'help info'）も空白を含めた文字列全体で比べる（'dokcer ps' → 'docker ps'）。
 * 入力は前後の空白を除いて小文字で比べる。入力と一致する候補（距離 0）は返さない。近いものが無ければ空配列。
 */
export function suggestCommands(input: string, candidates: readonly string[]): string[] {
  const typed = input.trim().toLowerCase()
  if (!typed) return []
  const typedLength = Array.from(typed).length

  const scored: { name: string; distance: number }[] = []
  for (const name of candidates) {
    const nameLength = Array.from(name).length
    const limit = maxDistanceFor(Math.min(typedLength, nameLength))
    // 長さの差だけで上限を超えるものは距離を計算しない（長い入力でも重くならない）
    if (limit === 0 || Math.abs(typedLength - nameLength) > limit) continue
    const distance = editDistance(typed, name)
    if (distance > 0 && distance <= limit) scored.push({ name, distance })
  }

  return [...new Set(
    scored
      .sort((a, b) => a.distance - b.distance || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
      .map(s => s.name),
  )].slice(0, MAX_SUGGESTIONS)
}

/** 候補を今の言語の 1 行の案内にする（例: '  → もしかして: help'）。候補が無ければ null */
export function didYouMeanLine(suggestions: readonly string[], prefix = ''): string | null {
  if (suggestions.length === 0) return null
  return `${messages().suggest.prefix}${suggestions.map(s => prefix + s).join(', ')}`
}

/** didYouMeanLine が作った行か（実績「もしかして」を見た、の判定に使う）。どの言語の行でも true（言語に依存しない） */
export function isDidYouMeanLine(line: string): boolean {
  return LANGS.some(lang => line.startsWith(MESSAGES[lang].suggest.prefix))
}
