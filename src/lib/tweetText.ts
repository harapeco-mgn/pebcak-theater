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
  'rails db:migrate を忘れて本番が燃えた',
  'binding.pry を本番に仕込んだまま push した',
  'N+1 クエリを300本走らせながらどや顔した',
  'Gemfile.lock をコミットせずに「なんか動いた」',
  'bundle install が終わる前に眠った',
  'rake routes の出力を全部読んだふりをした',
  '「なるほど」と言いながらコードレビューで何も分かっていなかった',
  'git stash を3段積んで全部忘れた',
  'ブランチ名を main にして push した（force 付き）',
  'エラーを握りつぶして「とりあえず動いた」にした',
  '変数名を x にして翌日自分で読めなかった',
  'カフェのフリー Wi-Fi でデプロイした',
  'スタバでターミナルを開いて横目で見られた',
  'タスクが増えるたびにコーヒーを淹れて現実逃避した',
  '「後でリファクタする」と言いながら3ヶ月経った',
  'コメントアウトしたコードを消せずにいる',
  'テストを書かずに「動作確認済み」と PR に書いた',
  'docker compose up が終わる前にコードを書き始めた',
  'ログを tail -f しながらどや顔した',
  '環境変数を .env に書いて git add した（直後に気づいた）',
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
