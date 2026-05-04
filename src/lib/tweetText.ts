const COMMENTS = [
  'npm install 中に悟りを開いた',
  'git blame したら全部自分だった',
  'Stack Overflow の回答を理解せずコピペした',
  '「動いてるからいい」を3回唱えた',
  'console.log だけでデバッグを完走した',
  '本番環境で直接修正した（バレてない）',
  'PR レビューを LGTM だけで返した',
  '型定義に any を 7 箇所使った',
  'TODO コメントを 12 個追加して帰った',
  'エラーメッセージを読まずに検索した',
  'git push --force を「とりあえず」でやった',
  'node_modules を消したら直った',
  'セミコロンを付けたら直った（理由不明）',
  'コーヒー5杯目でバグが消えた',
  'リロードしたら直った（コード変えてない）',
]

function pebkacLevel(score: number): string {
  if (score >= 80) return 'PEBKAC神 👑'
  if (score >= 60) return '中級PEBKACエンジニア 🧑‍💻'
  if (score >= 40) return '見習いPEBCAK ☕'
  return 'もしかして本物のエンジニア...? 👀'
}

export function buildTweetText(pebkac: number, doya: string): string {
  const comment = COMMENTS[Math.floor(Math.random() * COMMENTS.length)]
  const level = pebkacLevel(pebkac)
  return [
    '☕ 本日のPEBKAC診断 ☕',
    '',
    `PEBKAC度: ${pebkac}%  ${level}`,
    `どや顔時間: ${doya}`,
    '',
    `「${comment}」`,
    '',
    '#PretendEngineeringByCoffeeAndKeyboard',
    'https://pebcak-theater.vercel.app',
  ].join('\n')
}
