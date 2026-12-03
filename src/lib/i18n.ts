import type { ThemeMode } from '@/lib/themeMode'
import type { AchievementId } from '@/lib/achievements'

// 画面と出力の文言の辞書（日本語 / 英語）。`lang en` / `lang ja` で切り替える（現在の言語・保存・lang コマンドは lang.ts）。
// コンポーネントや各コマンドの処理には文言を直書きせず、ここに置いて messages() / useMessages() から引く。
//
// - ja が正（型 Messages は ja から作る）。en は `satisfies Messages` で検査するので、キーの過不足・引数の違いは tsc で落ちる
// - 引数付きの文言は関数にする（(name: string) => string など。引数の型も ja と en で一致させる）
// - コマンド名・モード名・実績の id は言語に依存しない（英語のまま）。訳すのは説明と案内だけ
// - 桁揃えは ASCII の部分（help のコマンド名の padEnd など）だけで行う。Geist Mono に CJK は無く幅が揃わないので、
//   訳文の長さで揃えない。幅 390px・12px で 1 行は約 51 桁。en の help・一覧の行は 47 桁以内に収める
//
// 対象外（訳さずに元の言語のまま出すもの）: ブートログ・LogPane / IdleOverlay の演出ログ・CodePane のコード・
// fortune の格言（英日 2 行で表示済み）・twitter の投稿文・出力済みの行（履歴として残し、切り替えても書き換えない）

export type Lang = 'ja' | 'en'

/** 言語の名前は、どの言語の表示中でもその言語自身の表記で出す（英語の表示中でも日本語を見つけられるように） */
export const LANG_NAMES: Readonly<Record<Lang, string>> = { ja: '日本語', en: 'English' }

export const DEFAULT_LANG: Lang = 'ja'

/** 実績 1 件の名前と説明（通知・一覧でそのまま読み上げられる。記号だけの名前にしない） */
type AchievementText = { name: string; description: string }

/** 演出モード 1 件の文言 */
type ModeText = {
  /** mode 一覧に出す説明 */
  description: string
  /** help の `mode <name>` 行に出す説明 */
  helpDescription: string
  /** 切り替え時にシェルへ出すメッセージ */
  switchMessage: string
}

const ja = {
  splash: {
    tagline: 'コーヒー片手に、エンジニアのふりをしよう',
    /**
     * 起動画面の案内。語順が言語で違うので、入力欄の場所（where）・`$`（prompt）・`help`（help）を受け取って並べる。
     * where は幅で出し分ける（640px 未満の 1 カラムでは入力欄は左下ではなく画面の下端）
     */
    guide: <T,>(where: T, prompt: T, help: T): (string | T)[] => ['[Enter] / タップで起動 → ', where, 'の ', prompt, ' にコマンド入力（まずは ', help, '）'],
    whereNarrow: '下',
    whereWide: '左下',
  },
  header: {
    /** ヘッダーの案内（1 カラム / 2×2）。続けて helpHint を出す */
    inputNarrow: '↓ 下の $ に入力',
    inputWide: '↙ 左下の $ に入力',
    helpHint: ' · help で一覧',
  },
  mobileTabs: {
    foldHint: 'もう一度押すと畳む',
    showHint: 'タブで表示',
  },
  shell: {
    welcome: [
      'Welcome, guest@cafe-hacker ☕',
      '↓ 下の $ にコマンドを入力して Enter',
      '  まずは help でコマンド一覧',
    ],
    placeholder: {
      running: 'running...',
      runningEsc: 'running... Esc で中断',
      history: '↑ で履歴 / Tab で補完',
      idle: "type 'help' + Enter",
    },
    doyaDone: 'ナイスPEBCAK！',
    alreadyInMatrix: 'すでに matrix の中にいる 🟩',
    tweeted: (pebkac: number, doya: string) => `PEBKAC度: ${pebkac}% / どや顔時間: ${doya} — ツイート 🐦`,
  },
  help: {
    title: 'Available commands:',
    /** `help` の一覧に出すカテゴリの説明 */
    categories: {
      info: 'me, system & lang',
      fun: 'jokes & AA',
      show: 'animations, shot & 実績',
      mode: '演出モード・文字サイズ',
      docker: 'containers',
    },
    /** 各コマンドの説明（キーは help に出すコマンド名。`mode <name>` の説明は modes の helpDescription） */
    commands: {
      help: 'show this list',
      clear: 'clear terminal',
      'twitter / x': 'PEBKAC度をツイート',
      whoami: 'who are you?',
      skills: 'skill list',
      projects: 'project list',
      resume: 'cat resume.txt',
      uname: 'system info',
      uptime: 'system uptime',
      ps: 'process list',
      time: 'PEBCAK time',
      lang: '表示言語（English / 日本語）',
      fortune: 'words of wisdom',
      cowsay: 'moo',
      cat: '🐱',
      sudo: '(try it)',
      'git blame': 'whose fault?',
      'rm -rf /': 'careful...',
      vim: '抜け出せるかな？',
      matrix: 'doya-face mode',
      coffee: '☕ essential',
      'npm install': 'added 1337 pkgs',
      deploy: 'ship to prod',
      hack: 'hack the planet',
      sl: '🚂 (ls のタイポでも発動)',
      shot: '今の画面を PNG で保存',
      achievements: '実績の一覧（解除状況）',
      mode: '演出モード一覧（今のモードに *）',
      font: '文字サイズ（今の値と使い方）',
      'font +': '文字を大きく',
      'font -': '文字を小さく',
      'font reset': '文字サイズを既定に戻す',
      'docker ps': 'containers',
      'docker images': 'image list',
      'docker logs': 'container logs',
      'docker stop': 'stop all',
      dcu: 'compose up',
    },
  },
  /** 日本語を含むコマンドの出力（英語だけの出力は commands.ts にそのまま置く） */
  output: {
    whoami: ['guest@cafe-hacker:~$', 'Name    : （自分の名前）', 'Role    : RUNTEQ受講生 / エンジニア見習い', 'Mission : カフェでどや顔'],
    resume: {
      name: 'Name    : （自分の名前）',
      role: 'Role    : RUNTEQ受講生 / エンジニア見習い',
      mission: 'Mission : カフェでどや顔',
      status: 'Status  : 求職中 ☕',
    },
    sudoHint: 'hint: パスワードは "coffee" だよ',
    catSays: 'ﾆｬｰ',
    vimEnding: ['(3 時間後)', 'Google: "how to exit vim" 約 2,890,000 件', '→ 諦めてターミナルごと閉じた。どや顔は維持 ✓'],
    vimHabit: 'もう vim の外です。落ち着いて。',
    claude: 'ggrks (ググれカス)',
  },
  unknown: {
    notFound: (cmd: string) => `zsh: command not found: ${cmd}`,
    helpHint: `  → 'help' で使えるコマンド一覧を確認できます`,
  },
  suggest: {
    /** 「もしかして」の行の頭（suggest.ts の isDidYouMeanLine は全言語のこの値で判定する） */
    prefix: '  → もしかして: ',
  },
  mode: {
    current: (mode: string) => `current mode: ${mode}`,
    usage: '使い方: mode <name>（mode normal で元に戻る）',
    unknown: (name: string) => `mode: unknown mode '${name}'`,
    already: (mode: string) => `すでに ${mode} モードです`,
    howToReset: '戻すには: mode normal',
  },
  /** 演出モードごとの文言（モードを足したら ja・en の両方に足す。足りなければ tsc で落ちる） */
  modes: {
    normal: {
      description: 'いつもの PEBCAK',
      helpDescription: '通常モードに戻す',
      switchMessage: '通常モードに戻りました',
    },
    cafe: {
      description: 'カフェでどや顔（まったり琥珀色）',
      helpDescription: '☕ カフェモード（ログが琥珀色に）',
      switchMessage: '☕ cafe モードに切り替えました（system.log が cafe.log に変わります）',
    },
    meeting: {
      description: '会議中でも働いてる感（落ち着いた青）',
      helpDescription: '🎧 会議中モード（ログが青系に）',
      switchMessage: '🎧 meeting モードに切り替えました（system.log が meeting.log に変わります）',
    },
    panic: {
      description: '本番障害対応中っぽく（赤系・速い流れ）',
      helpDescription: '🚨 障害対応モード（ログが赤系で速く流れる）',
      switchMessage: '🚨 panic モードに切り替えました（system.log が incident.log に変わります）',
    },
  } satisfies Record<ThemeMode, ModeText>,
  font: {
    usage: '使い方: font + / font - / font reset',
    status: (size: number, min: number, max: number, def: number) => `font size: ${size}px（${min}〜${max}px、既定 ${def}px）`,
    changed: (size: number) => `font size: ${size}px`,
    atMax: (max: number) => `これ以上大きくできません（最大 ${max}px）`,
    atMin: (min: number) => `これ以上小さくできません（最小 ${min}px）`,
    reset: (def: number) => `font size: ${def}px（既定に戻しました）`,
    unknown: (option: string) => `font: unknown option '${option}'`,
  },
  shot: {
    usage: '使い方: shot（今の画面を PNG で保存）',
    unknown: (option: string) => `shot: unknown option '${option}'`,
    saved: (fileName: string) => `shot: ${fileName} を保存しました`,
    failed: (reason: string) => `shot: 保存に失敗しました (${reason})`,
    busy: 'shot: 前の shot を保存しています。終わってからもう一度どうぞ',
    /** 失敗の理由（shotRender.ts はキーだけを返し、文言はここで引く） */
    reasons: {
      timeout: '時間がかかりすぎたため中止しました',
      loadRenderer: '画像化の処理を読み込めませんでした',
      unexpected: '予期しないエラーが起きました',
      readScreen: '画面を読み取れませんでした',
      readCss: 'ページの見た目（CSS）を読み取れませんでした',
      toImage: '画面を画像にできませんでした',
      tooLarge: 'メモリが足りないか、画面が大きすぎます',
      toPng: 'PNG を作れませんでした',
      download: 'ダウンロードを開始できませんでした',
    },
  },
  achievements: {
    usage: '使い方: achievements（実績の一覧）',
    unknown: (option: string) => `achievements: unknown option '${option}'`,
    /** 一覧の見出し。secretMask は未解除の隠し実績があるときの伏せ字（??? の説明を付ける）。無ければ null */
    summary: (done: number, total: number, secretMask: string | null) => `実績 ${done}/${total} 解除${secretMask ? `（${secretMask} は隠し実績）` : ''}`,
    /** 解除の通知（1 行）。同時に解除した実績はまとめる。出力欄は aria-live なので読み上げても意味が通る文にする */
    notice: (names: readonly string[]) => `🏆 実績解除: ${names.join('、')}（一覧は achievements）`,
    /** 実績ごとの名前と説明（実績を足したら ja・en の両方に足す。足りなければ tsc で落ちる） */
    items: {
      'first-help': { name: 'はじめの一歩', description: 'help を開いた' },
      'did-you-mean': { name: '惜しい！', description: '打ち間違いに「もしかして」が出た' },
      'hidden-command': { name: '隠し扉', description: 'help に無いコマンドを見つけた' },
      'all-modes': { name: '早着替え', description: '演出モードを全部試した' },
      'font-max': { name: '特大フォント', description: '文字サイズを最大にした' },
      'font-min': { name: '極小フォント', description: '文字サイズを最小にした' },
      shot: { name: '記念撮影', description: 'shot で画面を保存した' },
      interrupt: { name: '途中下車', description: '演出を Esc で止めた' },
    } satisfies Record<AchievementId, AchievementText>,
  },
  lang: {
    current: (lang: string) => `current lang: ${lang}`,
    usage: '使い方: lang en / lang ja',
    unknown: (name: string) => `lang: unknown language '${name}'`,
    already: '表示言語はすでに日本語です',
    switched: '表示言語を日本語にしました（英語に戻すには: lang en）',
  },
}

/** 辞書の型。ja から作る（en はこれを満たす必要がある） */
export type Messages = typeof ja

const en = {
  splash: {
    tagline: 'Grab a coffee and pretend to be an engineer',
    guide: <T,>(where: T, prompt: T, help: T): (string | T)[] => ['[Enter] / tap to start → type at the ', prompt, ' ', where, ' (try ', help, ' first)'],
    whereNarrow: 'below',
    whereWide: 'bottom-left',
  },
  header: {
    inputNarrow: '↓ type at $ below',
    inputWide: '↙ type at $ bottom-left',
    helpHint: ' · help for commands',
  },
  mobileTabs: {
    foldHint: 'tap again to fold',
    showHint: 'tap a tab to show',
  },
  shell: {
    welcome: [
      'Welcome, guest@cafe-hacker ☕',
      '↓ type a command at $ below + Enter',
      '  start with help for the list',
    ],
    placeholder: {
      running: 'running...',
      runningEsc: 'running... Esc to stop',
      history: '↑ history / Tab complete',
      idle: "type 'help' + Enter",
    },
    doyaDone: 'Nice PEBCAK!',
    alreadyInMatrix: "You're already in the matrix 🟩",
    tweeted: (pebkac: number, doya: string) => `PEBKAC: ${pebkac}% / doya-face time: ${doya} — tweet 🐦`,
  },
  help: {
    title: 'Available commands:',
    categories: {
      info: 'me, system & lang',
      fun: 'jokes & AA',
      show: 'shows, shot & achievements',
      mode: 'modes & font size',
      docker: 'containers',
    },
    commands: {
      help: 'show this list',
      clear: 'clear terminal',
      'twitter / x': 'tweet your PEBKAC score',
      whoami: 'who are you?',
      skills: 'skill list',
      projects: 'project list',
      resume: 'cat resume.txt',
      uname: 'system info',
      uptime: 'system uptime',
      ps: 'process list',
      time: 'PEBCAK time',
      lang: 'switch language (en / ja)',
      fortune: 'words of wisdom',
      cowsay: 'moo',
      cat: '🐱',
      sudo: '(try it)',
      'git blame': 'whose fault?',
      'rm -rf /': 'careful...',
      vim: 'can you get out?',
      matrix: 'doya-face mode',
      coffee: '☕ essential',
      'npm install': 'added 1337 pkgs',
      deploy: 'ship to prod',
      hack: 'hack the planet',
      sl: '🚂 (also on an ls typo)',
      shot: 'save the screen as PNG',
      achievements: 'list of achievements',
      mode: 'list modes (* = current)',
      font: 'font size (value & usage)',
      'font +': 'bigger text',
      'font -': 'smaller text',
      'font reset': 'default font size',
      'docker ps': 'containers',
      'docker images': 'image list',
      'docker logs': 'container logs',
      'docker stop': 'stop all',
      dcu: 'compose up',
    },
  },
  output: {
    whoami: ['guest@cafe-hacker:~$', 'Name    : (your name here)', 'Role    : RUNTEQ student / junior dev', 'Mission : doya-face at a cafe'],
    resume: {
      name: 'Name    : (your name here)',
      role: 'Role    : RUNTEQ student / junior dev',
      mission: 'Mission : doya-face at a cafe',
      status: 'Status  : job hunting ☕',
    },
    sudoHint: 'hint: the password is "coffee"',
    catSays: 'meow',
    vimEnding: ['(3 hours later)', 'Google: "how to exit vim" about 2,890,000 results', '→ Closed the whole terminal. Doya-face intact ✓'],
    vimHabit: "You're already out of vim. Calm down.",
    claude: 'ggrks (go google it)',
  },
  unknown: {
    notFound: (cmd: string) => `zsh: command not found: ${cmd}`,
    helpHint: `  → type 'help' to see the commands`,
  },
  suggest: {
    prefix: '  → did you mean: ',
  },
  mode: {
    current: (mode: string) => `current mode: ${mode}`,
    usage: 'usage: mode <name> (mode normal to go back)',
    unknown: (name: string) => `mode: unknown mode '${name}'`,
    already: (mode: string) => `Already in ${mode} mode`,
    howToReset: 'to go back: mode normal',
  },
  modes: {
    normal: {
      description: 'the usual PEBCAK',
      helpDescription: 'back to normal mode',
      switchMessage: 'Back to normal mode',
    },
    cafe: {
      description: 'doya-face at a cafe (amber)',
      helpDescription: '☕ cafe mode (amber logs)',
      switchMessage: '☕ cafe mode on (system.log → cafe.log)',
    },
    meeting: {
      description: 'busy in a meeting (calm blue)',
      helpDescription: '🎧 meeting mode (blue logs)',
      switchMessage: '🎧 meeting mode on (system.log → meeting.log)',
    },
    panic: {
      description: 'on-call incident (red, fast)',
      helpDescription: '🚨 incident (fast red logs)',
      switchMessage: '🚨 panic mode on (system.log → incident.log)',
    },
  },
  font: {
    usage: 'usage: font + / font - / font reset',
    status: (size: number, min: number, max: number, def: number) => `font size: ${size}px (${min}-${max}px, default ${def}px)`,
    changed: (size: number) => `font size: ${size}px`,
    atMax: (max: number) => `Can't go any bigger (max ${max}px)`,
    atMin: (min: number) => `Can't go any smaller (min ${min}px)`,
    reset: (def: number) => `font size: ${def}px (back to default)`,
    unknown: (option: string) => `font: unknown option '${option}'`,
  },
  shot: {
    usage: 'usage: shot (save the screen as PNG)',
    unknown: (option: string) => `shot: unknown option '${option}'`,
    saved: (fileName: string) => `shot: saved ${fileName}`,
    failed: (reason: string) => `shot: could not save (${reason})`,
    busy: 'shot: still saving the previous shot. Try again when it is done',
    reasons: {
      timeout: 'it took too long and was cancelled',
      loadRenderer: 'could not load the image renderer',
      unexpected: 'an unexpected error occurred',
      readScreen: 'could not read the screen',
      readCss: 'could not read the page styles (CSS)',
      toImage: 'could not turn the screen into an image',
      tooLarge: 'out of memory, or the screen is too large',
      toPng: 'could not create the PNG',
      download: 'could not start the download',
    },
  },
  achievements: {
    usage: 'usage: achievements (list of achievements)',
    unknown: (option: string) => `achievements: unknown option '${option}'`,
    summary: (done: number, total: number, secretMask: string | null) => `Achievements ${done}/${total} unlocked${secretMask ? ` (${secretMask} = secret)` : ''}`,
    notice: (names: readonly string[]) => `🏆 Unlocked: ${names.join(', ')} (see achievements)`,
    items: {
      'first-help': { name: 'First Steps', description: 'opened help' },
      'did-you-mean': { name: 'So Close!', description: 'got a "did you mean"' },
      'hidden-command': { name: 'Secret Door', description: 'found a command not in help' },
      'all-modes': { name: 'Quick Change', description: 'tried every show mode' },
      'font-max': { name: 'Huge Font', description: 'set the font to max size' },
      'font-min': { name: 'Tiny Font', description: 'set the font to min size' },
      shot: { name: 'Say Cheese', description: 'saved the screen with shot' },
      interrupt: { name: 'Early Exit', description: 'stopped a show with Esc' },
    },
  },
  lang: {
    current: (lang: string) => `current lang: ${lang}`,
    usage: 'usage: lang en / lang ja',
    unknown: (name: string) => `lang: unknown language '${name}'`,
    already: 'The language is already English',
    switched: 'Switched to English (back to Japanese: lang ja)',
  },
} satisfies Messages

/** 言語ごとの辞書。ja と en の型が同じ（キーの過不足・引数の違いが無い）ことを tsc で確かめる */
export const MESSAGES = { ja, en } as const satisfies Record<Lang, Messages>

export const LANGS = Object.keys(MESSAGES) as Lang[]

/** 保存値・入力を言語として読む。自前のキーだけを認める（'constructor' や '__proto__' は弾く）。大文字は認めない */
export function parseLang(raw: string): Lang | undefined {
  return Object.hasOwn(MESSAGES, raw) ? (raw as Lang) : undefined
}

/** shot の失敗の理由（shotRender.ts はこのキーだけを返す） */
export type ShotFailureReason = keyof Messages['shot']['reasons']

/** help の説明を持つコマンド名 */
export type HelpCommandName = keyof Messages['help']['commands']

/** help のカテゴリ名 */
export type HelpCategoryName = keyof Messages['help']['categories']
