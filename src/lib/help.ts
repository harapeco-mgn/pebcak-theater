import type { CommandResult } from '@/lib/commands'
import { MODE_THEMES, THEME_MODES } from '@/lib/themeMode'

// help の中身。シェル領域は 11 行ほど（デスクトップ 1280x720）しか見えないので、`help` はカテゴリの一覧だけを出し、
// 各カテゴリのコマンドは `help <カテゴリ>` で出す。どの出力も `$ help ...` の行を含めて 10 行以内に収める
// （カテゴリが長くなったら分ける）。それより狭い画面では、出力の先頭から見えるよう outputScroll.ts がスクロールを合わせる。
// help の各行と Tab 補完の候補（HELP_COMMAND_NAMES）は、どちらもこのファイルのデータから導出する。
// コマンドを help に載せる（= 補完の候補にも入れる）ときは、どこかのカテゴリの entries に 1 行足す。
// ここに無いコマンド（vi・nvim・:q 系・claude など）は隠しコマンドとして help にも候補にも出ない

/** help の 1 項目。名前は ' / ' で別名を並べられる（'twitter / x'） */
type HelpEntry = readonly [name: string, description: string]

type HelpCategory = {
  /** `help <name>` の <name> */
  name: string
  /** `help` の一覧に出す説明 */
  summary: string
  entries: readonly HelpEntry[]
}

// `mode <name>` の項目は MODE_THEMES から導出する（モードを足せば help に自動で載る）。
// 並びは MODE_THEMES の定義順で、「元に戻す」normal だけ最後に回す。
function modeEntries(): HelpEntry[] {
  const modes = [...THEME_MODES.filter(m => m !== 'normal'), 'normal' as const]
  return modes.map(m => [`mode ${m}`, MODE_THEMES[m].helpDescription])
}

const HELP_CATEGORIES: readonly HelpCategory[] = [
  {
    name: 'info',
    summary: 'me & system',
    entries: [
      ['whoami', 'who are you?'],
      ['skills', 'skill list'],
      ['projects', 'project list'],
      ['resume', 'cat resume.txt'],
      ['uname', 'system info'],
      ['uptime', 'system uptime'],
      ['ps', 'process list'],
      ['time', 'PEBCAK time'],
    ],
  },
  {
    name: 'fun',
    summary: 'jokes & AA',
    entries: [
      ['fortune', 'words of wisdom'],
      ['cowsay', 'moo'],
      ['cat', '🐱'],
      ['sudo', '(try it)'],
      ['git blame', 'whose fault?'],
      ['rm -rf /', 'careful...'],
      ['vim', '抜け出せるかな？'],
      ['matrix', 'doya-face mode'],
    ],
  },
  {
    // `$ help show` を含めて 8 行
    name: 'show',
    summary: 'animations, shot & 実績',
    entries: [
      ['coffee', '☕ essential'],
      ['npm install', 'added 1337 pkgs'],
      ['deploy', 'ship to prod'],
      ['hack', 'hack the planet'],
      ['sl', '🚂 (ls のタイポでも発動)'],
      ['shot', '今の画面を PNG で保存'],
      ['achievements', '実績の一覧（解除状況）'],
    ],
  },
  {
    // 見た目の設定（演出モードとシェルの文字サイズ）。どちらも localStorage に保存され、次に開いたときに復元される。
    // `$ help mode` を含めて 10 行ちょうど。モードを足すとあふれるので、そのときは font を別カテゴリに分ける
    name: 'mode',
    summary: '演出モード・文字サイズ',
    entries: [
      ['mode', '演出モード一覧（今のモードに *）'],
      ...modeEntries(),
      ['font', '文字サイズ（今の値と使い方）'],
      ['font +', '文字を大きく'],
      ['font -', '文字を小さく'],
      ['font reset', '文字サイズを既定に戻す'],
    ],
  },
  {
    name: 'docker',
    summary: 'containers',
    entries: [
      ['docker ps', 'containers'],
      ['docker images', 'image list'],
      ['docker logs', 'container logs'],
      ['docker stop', 'stop all'],
      ['dcu', 'compose up'],
    ],
  },
]

// `help` の一覧。help 自身・各カテゴリ・カテゴリに属さない基本コマンドを並べる
const HELP_SUMMARY: readonly HelpEntry[] = [
  ['help', 'show this list'],
  ...HELP_CATEGORIES.map((c): HelpEntry => [`help ${c.name}`, c.summary]),
  ['clear', 'clear terminal'],
  ['twitter / x', 'PEBKAC度をツイート'],
]

// help の 1 行。コマンド名を 16 桁で揃える（名前が長すぎても説明との間に空白を 1 つは入れる）
const HELP_NAME_WIDTH = 16
function helpLine([name, description]: HelpEntry): string {
  return `  ${name.padEnd(HELP_NAME_WIDTH - 1)} — ${description}`
}

/** `help` と `help <カテゴリ>` の出力。commands にそのまま混ぜる */
export const HELP_COMMANDS: Record<string, CommandResult> = {
  // 見出し行だけは文字列のまま、項目の行はすべて helpLine で桁を揃える
  help: { lines: ['Available commands:', ...HELP_SUMMARY.map(helpLine)] },
  ...Object.fromEntries(HELP_CATEGORIES.map(c => [`help ${c.name}`, { lines: c.entries.map(helpLine) }])),
}

/**
 * help に載っているコマンド名（Tab 補完の候補の元）。並びは `help` の一覧 → 各カテゴリの順で、重複なし。
 * commands のキーに加えて、GraphPane が専用に処理するもの（coffee・deploy・clear など）、
 * `mode <name>`（MODE_THEMES 由来）、`help <カテゴリ>` を含む。'twitter / x' は別名ごとに分ける
 */
export const HELP_COMMAND_NAMES: readonly string[] = [
  ...new Set(
    [...HELP_SUMMARY, ...HELP_CATEGORIES.flatMap(c => c.entries)].flatMap(([name]) => name.split(' / ')),
  ),
]
