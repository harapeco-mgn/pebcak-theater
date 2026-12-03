import { MODE_THEMES, THEME_MODES } from '@/lib/themeMode'

export type CommandResult = {
  lines: string[]
}

const FORTUNES: string[][] = [
  ["Works on my machine. Ship the machine.", "私の環境では動く。その環境ごとリリースしよう。"],
  ["It's not a bug, it's an undocumented feature.", "バグじゃない、ドキュメント化されていない仕様です。"],
  ["99 bugs in the code. Take one down, patch it around. 127 bugs in the code.", "コードに99個のバグ。1つ直したら127個になった。"],
  ["Have you tried turning it off and on again?", "とりあえず再起動してみた？"],
  ["undefined is not a function.", "undefined は関数じゃありません。（JS定番エラー）"],
  ["The code works. I have no idea why.", "コードは動いてる。なぜかは分からないけど。"],
  ["console.log('here') ← me debugging", "console.log('ここ') ← 俺のデバッグ"],
  ["2 hard problems: naming, cache invalidation, and off-by-one errors.", "難しい問題は2つ：命名、キャッシュ、あと1個ずれること。（2つと言いながら3つある）"],
  ["It works on localhost. Ship localhost.", "ローカルでは動く。ローカルをリリースしよう。"],
  ["// TODO: fix before demo  ← it's the demo", "// TODO: デモ前に直す ← これがそのデモ本番"],
  ["Stack Overflow: professional answer copier", "Stack Overflow：プロの回答コピーマシン"],
  ["git commit -m 'fix' -m 'fix2' -m 'ok now it works'", "fix → fix2 → ok now it works のコミット履歴"],
  ["npm install --save sanity  →  Module not found", "正気をインストールしようとしたら見つからなかった"],
  ["Sleep is just a npm cache clear for humans.", "睡眠は人間にとっての npm cache clear"],
  ["First, solve the problem. Then, write the code. Then Google the problem.", "まず問題を解く。次にコードを書く。そして問題を Google する。"],
  ["bundle install → Resolving dependencies... (2 hours later) still resolving", "bundle install → 依存関係を解決中... （2時間後）まだ解決中"],
  ["Forgot rails db:migrate. Production is now on fire.", "rails db:migrate を忘れた。本番が燃えている。"],
  ["N+1 queries: 'why is this so slow?' → 300 SQL queries per page load", "N+1問題：「なんか重い」→ 1ページで300本のクエリが走っていた"],
  ["rails console in production: what could go wrong?", "本番で rails console：何が起きるかわからない（起きた）"],
  ["Gemfile.lock not committed. Works on my machine™.", "Gemfile.lock をコミットし忘れた。私の環境では動く™。"],
  ["rake routes output: 500 lines. Eyes: dead.", "rake routes の出力：500行。目：死亡。"],
  ["Convention over Configuration — but I don't know the convention.", "Convention over Configuration — でも convention を知らない。"],
  ["nil.method_name → NoMethodError. Always nil. It's always nil.", "nil.メソッド名 → NoMethodError。いつも nil。いつも nil。"],
  ["puts debugging: works in Ruby, works in Rails, works in life.", "puts デバッグ：Ruby でも Rails でも、人生でも使える。"],
  ["binding.pry left in production code. Oops.", "binding.pry を本番コードに仕込んだまま push した。やらかした。"],
  ["There are 10 types of people: those who understand binary and those who don't.", "人間には10種類いる：2進数を理解している人と、していない人。"],
  ["Why do programmers prefer dark mode? Because light attracts bugs.", "プログラマーがダークモードを好む理由？明るいとバグが集まるから。"],
  ["A SQL query walks into a bar and asks two tables: 'Can I join you?'", "SQL クエリがバーに入って2つのテーブルに言った：「JOIN してもいい？」"],
  ["なんか動いた。理由は聞かないで。"],
  ["エラーメッセージを読む前に Stack Overflow を開く。"],
  ["「動いてるからいじらない」が最強のアーキテクチャ。"],
  ["コードレビューで「なるほど」と言いながら何も分かっていない。"],
]

export function getFortune(): CommandResult {
  const fortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)]
  return { lines: fortune }
}

// help に載せたコマンド名（Tab 補完の候補の元）。helpLine を通した名前がここに順に溜まる。
// 'twitter / x' のように ' / ' で並べた別名は 1 つずつに分ける。
// help に載せない隠しコマンド（vi・nvim・:q 系・claude など）は候補に出ない
const helpNames: string[] = []

// help の 1 行。コマンド名を 16 桁で揃える（名前が長すぎても説明との間に空白を 1 つは入れる）
const HELP_NAME_WIDTH = 16
function helpLine(name: string, description: string): string {
  helpNames.push(...name.split(' / '))
  return `  ${name.padEnd(HELP_NAME_WIDTH - 1)} — ${description}`
}

// help の `mode <name>` 行は MODE_THEMES から導出する（モードを足せば help に自動で載る）。
// 並びは MODE_THEMES の定義順で、「元に戻す」normal だけ最後に回す。
function modeHelpLines(): string[] {
  const modes = [...THEME_MODES.filter(m => m !== 'normal'), 'normal' as const]
  return modes.map(m => helpLine(`mode ${m}`, MODE_THEMES[m].helpDescription))
}

export const commands: Record<string, CommandResult> = {
  help: {
    lines: [
      // コマンド行はすべて helpLine で桁を揃える(見出し行だけは文字列のまま)
      'Available commands:',
      helpLine('help', 'show this list'),
      helpLine('whoami', 'who are you?'),
      helpLine('skills', 'skill list'),
      helpLine('projects', 'project list'),
      helpLine('resume', 'cat resume.txt'),
      helpLine('uname', 'system info'),
      helpLine('uptime', 'system uptime'),
      helpLine('ps', 'process list'),
      helpLine('fortune', 'words of wisdom'),
      helpLine('cowsay', 'moo'),
      helpLine('sudo', '(try it)'),
      helpLine('git blame', 'whose fault?'),
      helpLine('rm -rf /', 'careful...'),
      helpLine('coffee', '☕ essential'),
      helpLine('npm install', 'added 1337 pkgs'),
      helpLine('deploy', 'ship to prod'),
      helpLine('hack', 'hack the planet'),
      helpLine('time', 'PEBCAK time'),
      helpLine('sl', '🚂 (ls のタイポでも発動)'),
      helpLine('cat', '🐱'),
      helpLine('vim', '抜け出せるかな？'),
      helpLine('matrix', 'doya-face mode'),
      helpLine('mode', '演出モード一覧（今のモードに *）'),
      ...modeHelpLines(),
      helpLine('clear', 'clear terminal'),
      helpLine('twitter / x', 'PEBKAC度をツイート'),
      '── Docker ──────────────────────',
      helpLine('docker ps', 'containers'),
      helpLine('docker images', 'image list'),
      helpLine('docker logs', 'container logs'),
      helpLine('docker stop', 'stop all'),
      helpLine('dcu', 'compose up'),
    ],
  },
  whoami: {
    lines: [
      'guest@cafe-hacker:~$',
      'Name    : （自分の名前）',
      'Role    : RUNTEQ受講生 / エンジニア見習い',
      'Mission : カフェでどや顔',
    ],
  },
  skills: {
    lines: [
      'TypeScript ████████░░ 80%',
      'React      ███████░░░ 70%',
      'Next.js    ██████░░░░ 60%',
      'looking-cool ██████████ 100%',
    ],
  },
  projects: {
    lines: [
      '1. PEBCAK Theater — https://pebcak-theater.vercel.app',
      '   (you are here)',
    ],
  },
  resume: {
    lines: [
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      ' RESUME.txt',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      'Name    : （自分の名前）',
      'Role    : RUNTEQ受講生 / エンジニア見習い',
      'Skills  : TypeScript, React, Next.js',
      '          looking-cool ██████████ 100%',
      'Mission : カフェでどや顔',
      'Status  : 求職中 ☕',
      'Contact : git push && pray',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    ],
  },
  uname: {
    lines: [
      'pebcak-cafe 6.1.0-pebcak-doya #1 SMP PREEMPT_DYNAMIC',
      'Machine  : x86_doya',
      'Arch     : cafe-hacker',
      'OS       : PEBCAK/Linux',
      'Kernel   : Pretend Engineering By Coffee And Keyboard',
    ],
  },
  uptime: {
    lines: [
      ' ∞ days,  caffeinated,  1 user',
      'load average: 0.69, 4.20, 13.37',
      'last reboot  : spilled coffee on keyboard',
      'next reboot  : never (probably)',
    ],
  },
  ps: {
    lines: [
      '  PID TTY      STAT   TIME COMMAND',
      '    1 pts/0    Ss   00:00:01 bash',
      '   42 pts/0    S    00:42:00 cafe.sh',
      '  420 pts/0    R+   09:99:99 npm install',
      '  666 pts/0    Z    ∞:∞:∞   doya-face.exe <zombie>',
      '  777 pts/0    S    00:00:07 chrome (47 tabs)',
      ' 1337 pts/0    S+   00:13:37 pretend-engineer',
    ],
  },
  cowsay: {
    lines: [
      ' _______________________',
      '< PEBCAK THEATER v1.0.0 >',
      ' -----------------------',
      '        \\   ^__^',
      '         \\  (oo)\\_______',
      '            (__)\\       )\\/\\',
      '                ||----w |',
      '                ||     ||',
    ],
  },
  sudo: {
    lines: [
      '[sudo] password for guest: ',
      'Sorry, try again.',
      '[sudo] password for guest: ',
      'Sorry, try again.',
      '[sudo] password for guest: ',
      'sudo: 3 incorrect password attempts',
      'hint: パスワードは "coffee" だよ',
    ],
  },
  'git blame': {
    lines: [
      '^a1b2c3 (you              2024-01-01 03:47:22)  1) // TODO: fix this',
      '^d4e5f6 (you              2024-02-14 02:13:55)  2) const x = x + 1 // ???',
      '^789abc (definitely-you   2024-03-31 04:20:00)  3) // idk why this works',
      '^def012 (you again        2024-04-01 00:00:01)  4) rm -rf node_modules',
      '^c0ffee (future-you       2024-12-31 23:59:59)  5) // past me was an idiot',
      'blame: it was you. it was always you.',
    ],
  },
  'rm -rf /': {
    lines: [
      "rm: cannot remove '/': Operation not permitted",
      "rm: cannot remove '/usr': Permission denied",
      "rm: cannot remove '/home/doya': Absolutely not",
      "rm: cannot remove '/cafe': Over my dead body",
      "rm: cannot remove '/node_modules': ...actually ok",
      'Removing node_modules... done.',
      'Your doya-face has been preserved. ✓',
    ],
  },
}

// help に載っているコマンド名（help の並び順・重複なし）。commands のキーに加えて、
// GraphPane が専用に処理するもの（coffee・deploy・clear など）と `mode <name>`（MODE_THEMES 由来）を含む
export const HELP_COMMAND_NAMES: readonly string[] = [...new Set(helpNames)]

commands['cat resume.txt'] = commands['resume']

commands['cat'] = {
  lines: [
    '   /\\_____/\\',
    '  (  o   o  )',
    '   =( ^ )=',
    '    )     (   ﾆｬｰ',
    '   (_)   (_)',
  ],
}

commands['docker ps'] = {
  lines: [
    'CONTAINER ID   IMAGE            STATUS          PORTS      NAMES',
    'a1b2c3d4e5f6   pebcak:latest    Up 42 minutes   3000/tcp   pebcak-app-1',
    '69420cafebee   postgres:15      Up 3 hours      5432/tcp   pebcak-db-1',
    'deadbeef1337   redis:alpine     Up 1 second     6379/tcp   pebcak-cache-1',
  ],
}

commands['docker ps -a'] = {
  lines: [
    'CONTAINER ID   IMAGE            STATUS                     NAMES',
    'a1b2c3d4e5f6   pebcak:latest    Up 42 minutes              pebcak-app-1',
    '69420cafebee   postgres:15      Up 3 hours                 pebcak-db-1',
    'deadbeef1337   redis:alpine     Up 1 second                pebcak-cache-1',
    'c0ffee000000   node:20-alpine   Exited (1) 2 days ago      npm-install-gone-wrong',
    'badc0de00000   ubuntu:latest    Exited (137) 1 week ago    experiment-do-not-delete',
  ],
}

commands['docker images'] = {
  lines: [
    'REPOSITORY     TAG        IMAGE ID       CREATED        SIZE',
    'pebcak         latest     c0ffeebabe42   2 hours ago    1.21GB',
    'node           20-alpine  1337cafe0000   3 days ago     180MB',
    'postgres       15         abcdef123456   2 weeks ago    379MB',
    'redis          alpine     0123456789ab   1 month ago    29.9MB',
    '<none>         <none>     deadbeef0000   1 month ago    2.3GB',
  ],
}

commands['docker logs'] = {
  lines: [
    'pebcak-app-1  |  ✓ Ready in 1.8s',
    'pebcak-app-1  | GET / 200 in 42ms',
    'pebcak-app-1  | GET /api/coffee 304 in 1ms (cache hit)',
    'pebcak-app-1  | POST /api/deploy 200 in 69420ms',
    'pebcak-app-1  | ERROR: coffee.level = 0 — CRITICAL',
    'pebcak-app-1  | WARN:  doya-face pressure: 9000psi',
    'pebcak-app-1  | INFO:  uptime: ∞',
  ],
}

commands['docker stop'] = {
  lines: [
    'pebcak-app-1',
    'pebcak-db-1',
    'pebcak-cache-1',
    'Containers stopped. Doya mode: suspended.',
    '(run dcu to bring them back)',
  ],
}

// vim: 開いたはいいが終了方法が分からない、の再現。実際には何も開かない
commands['vim'] = {
  lines: [
    '~',
    '~ VIM - Vi IMproved',
    '~ type :q<Enter> to exit',
    '~',
    '-- INSERT --',
    'exit',
    'quit',
    'how do i get out of here',
    '^C',
    'Type :qa! and press <Enter> to abandon all changes and exit Vim',
    ':wq',
    'E32: No file name',
    ':q',
    'E37: No write since last change (add ! to override)',
    '(3 時間後)',
    'Google: "how to exit vim" 約 2,890,000 件',
    '→ 諦めてターミナルごと閉じた。どや顔は維持 ✓',
  ],
}
commands['vi'] = commands['vim']
commands['nvim'] = commands['vim']

// vim の癖でシェルに :q を打ってしまったとき
const vimHabit: CommandResult = {
  lines: ['もう vim の外です。落ち着いて。'],
}
commands[':q'] = vimHabit
commands[':q!'] = vimHabit
commands[':wq'] = vimHabit

commands['claude'] = {
  lines: ['ggrks (ググれカス)'],
}

export const unknownCommand = (cmd: string): CommandResult => ({
  lines: [`zsh: command not found: ${cmd}`, `  → 'help' で使えるコマンド一覧を確認できます`],
})

// commands は素のオブジェクトなので、`constructor` や `__proto__` などの
// プロトタイプ由来の名前を拾わないよう、自前のキーだけを解決対象にする。
// コマンドを引くときは commands[cmd] を直接使わず、必ず findCommand / resolveCommand を通す。
// findCommand: 自前のキーだけを返す(無ければ undefined)。`mode` など別の解決経路を後ろに足したいときに使う。
export function findCommand(cmd: string): CommandResult | undefined {
  return Object.hasOwn(commands, cmd) ? commands[cmd] : undefined
}

// resolveCommand: findCommand に加えて、見つからなければ unknownCommand を返す。
export function resolveCommand(cmd: string): CommandResult {
  return findCommand(cmd) ?? unknownCommand(cmd)
}
