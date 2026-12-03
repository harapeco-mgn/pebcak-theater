import type { CommandResult } from '@/lib/commands'
import { THEME_MODES } from '@/lib/themeMode'
import type { HelpCategoryName, HelpCommandName, Messages } from '@/lib/i18n'

// help の中身。シェル領域は 11 行ほど（デスクトップ 1280x720）しか見えないので、`help` はカテゴリの一覧だけを出し、
// 各カテゴリのコマンドは `help <カテゴリ>` で出す。どの出力も `$ help ...` の行を含めて 10 行以内に収める
// （カテゴリが長くなったら分ける）。それより狭い画面では、出力の先頭から見えるよう outputScroll.ts がスクロールを合わせる。
// help の各行と Tab 補完の候補（HELP_COMMAND_NAMES）は、どちらもこのファイルのデータから導出する（説明の文言は i18n.ts の辞書）。
// コマンドを help に載せる（= 補完の候補にも入れる）ときは、どこかのカテゴリの entries に 1 行足し、辞書の help.commands に説明を足す。
// ここに無いコマンド（vi・nvim・:q 系・claude など）は隠しコマンドとして help にも候補にも出ない

/** help の 1 項目。名前は ' / ' で別名を並べられる（'twitter / x'）。説明は言語ごとに辞書（i18n.ts）から引く */
type HelpEntry = readonly [name: string, description: (m: Messages) => string]

type HelpCategory = {
  /** `help <name>` の <name>（`help` の一覧に出す説明は辞書の help.categories） */
  name: HelpCategoryName
  entries: readonly HelpEntry[]
}

/** 辞書の help.commands に説明があるコマンド（名前は言語に依存しない） */
function entry(name: HelpCommandName): HelpEntry {
  return [name, m => m.help.commands[name]]
}

// `mode <name>` の項目は MODE_THEMES から導出する（モードを足せば help に自動で載る。説明は辞書の modes）。
// 並びは MODE_THEMES の定義順で、「元に戻す」normal だけ最後に回す。
function modeEntries(): HelpEntry[] {
  const modes = [...THEME_MODES.filter(m => m !== 'normal'), 'normal' as const]
  return modes.map(mode => [`mode ${mode}`, m => m.modes[mode].helpDescription])
}

const HELP_CATEGORIES: readonly HelpCategory[] = [
  {
    // `$ help info` を含めて 10 行ちょうど。足すときは別のカテゴリに入れる
    name: 'info',
    entries: [
      entry('whoami'),
      entry('skills'),
      entry('projects'),
      entry('resume'),
      entry('uname'),
      entry('uptime'),
      entry('ps'),
      entry('time'),
      entry('lang'),
    ],
  },
  {
    name: 'fun',
    entries: [
      entry('fortune'),
      entry('cowsay'),
      entry('cat'),
      entry('sudo'),
      entry('git blame'),
      entry('rm -rf /'),
      entry('vim'),
      entry('matrix'),
    ],
  },
  {
    // `$ help show` を含めて 8 行
    name: 'show',
    entries: [
      entry('coffee'),
      entry('npm install'),
      entry('deploy'),
      entry('hack'),
      entry('sl'),
      entry('shot'),
      entry('achievements'),
    ],
  },
  {
    // 見た目の設定（演出モードとシェルの文字サイズ）。どちらも localStorage に保存され、次に開いたときに復元される。
    // `$ help mode` を含めて 10 行ちょうど。モードを足すとあふれるので、そのときは font を別カテゴリに分ける
    name: 'mode',
    entries: [
      entry('mode'),
      ...modeEntries(),
      entry('font'),
      entry('font +'),
      entry('font -'),
      entry('font reset'),
    ],
  },
  {
    name: 'docker',
    entries: [
      entry('docker ps'),
      entry('docker images'),
      entry('docker logs'),
      entry('docker stop'),
      entry('dcu'),
    ],
  },
]

// `help` の一覧。help 自身・各カテゴリ・カテゴリに属さない基本コマンドを並べる
const HELP_SUMMARY: readonly HelpEntry[] = [
  entry('help'),
  ...HELP_CATEGORIES.map((c): HelpEntry => [`help ${c.name}`, m => m.help.categories[c.name]]),
  entry('clear'),
  entry('twitter / x'),
]

// help の 1 行。コマンド名を 16 桁で揃える（名前が長すぎても説明との間に空白を 1 つは入れる）。
// 揃えるのは ASCII のコマンド名の部分だけなので、説明の言語・長さが変わっても「—」の位置は揃う
const HELP_NAME_WIDTH = 16
function helpLine([name, description]: HelpEntry, m: Messages): string {
  return `  ${name.padEnd(HELP_NAME_WIDTH - 1)} — ${description(m)}`
}

/** `help` と `help <カテゴリ>` の出力（実行したときの言語の辞書で作る）。commands にそのまま混ぜる */
export const HELP_COMMANDS: Record<string, (m: Messages) => CommandResult> = {
  // 見出し行だけは文字列のまま、項目の行はすべて helpLine で桁を揃える
  help: m => ({ lines: [m.help.title, ...HELP_SUMMARY.map(e => helpLine(e, m))] }),
  ...Object.fromEntries(
    HELP_CATEGORIES.map(c => [`help ${c.name}`, (m: Messages) => ({ lines: c.entries.map(e => helpLine(e, m)) })]),
  ),
}

/**
 * help に載っているコマンド名（Tab 補完の候補の元）。並びは `help` の一覧 → 各カテゴリの順で、重複なし。
 * commands のキーに加えて、GraphPane が専用に処理するもの（coffee・deploy・clear など）、
 * `mode <name>`（MODE_THEMES 由来）、`help <カテゴリ>`、mode・font・lang のように別の経路で処理するものを含む。
 * 'twitter / x' は別名ごとに分ける。コマンド名は言語に依存しない（表示言語を切り替えても変わらない）
 */
export const HELP_COMMAND_NAMES: readonly string[] = [
  ...new Set(
    [...HELP_SUMMARY, ...HELP_CATEGORIES.flatMap(c => c.entries)].flatMap(([name]) => name.split(' / ')),
  ),
]
