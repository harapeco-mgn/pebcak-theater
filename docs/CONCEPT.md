# PEBCAK Theater — コンセプト仕様書

## バクロニム

| 略称 | 本来の意味（IT界隈ジョーク） | このアプリでの再定義 |
| ---- | ---- | ---- |
| **PEBCAK** | Problem Exists Between Chair And Keyboard | **Pretend Engineering By Coffee And Keyboard** |

両方の意味が同時に成立している。このアプリのバグはすべて PEBCAK が原因である（仕様）。

---

## MVP 構成（3フェーズ）

### MVP-1: 疑似ターミナル画面（コア）

**見た目**
- 黒背景 (`bg-black`)、緑文字 (`text-green-400`)、等幅 (`font-mono`)
- 全画面表示
- 画面下部に常駐フッター: `PEBCAK v1.0.0 — Pretend Engineering By Coffee And Keyboard`

**起動演出（Boot Log）**
- ページロード直後に Linux 風のブートログを 2〜3 秒流す
- プロンプト解放前にユーザー操作を無効化

```
[  0.000000] Linux version 6.1.0-pebcak (pebcak@cafe) (gcc 12.2.0)
[  0.012453] Initializing Coffee subsystem... OK
[  0.045821] Keyboard: detected mechanical switches
[  0.089234] Loading PEBCAK kernel module...
[  0.124567] PEBCAK: Pretend Engineering By Coffee And Keyboard
[  0.156789] WARNING: Actual engineering not detected
[  0.198234] System ready. Engage doya-face protocol.
```

**コマンド仕様**

| コマンド | 応答内容 |
| -------- | -------- |
| `help` | コマンド一覧を表示 |
| `whoami` | 作者のプロフィール |
| `skills` | スキル一覧 |
| `projects` | 作品一覧（リンク付き）|
| `clear` | 画面の履歴をクリア |
| `deploy` | MVP-2 の演出を起動 |
| `matrix` | MVP-3 の 4 ペインモードを起動 |
| 未定義コマンド | `zsh: command not found: <入力値>` |

---

### MVP-2: deploy コマンドのフェイクログ演出

`deploy` 入力後、1 行ずつ Vercel 風ログを出力。約 30 秒で完結。

```
▶ Deploying to PEBCAK Theater...
  ✓ Uploading source code (1.2s)
  ✓ Building (8.4s)
  ✓ Running type checks (2.1s)

WARNING: Actual engineering not detected

  ✓ Pretending to optimize (3.7s)
  ✓ 1 passed (but they were all mocked)

✅ Deployed to production
   https://pebcak-theater.vercel.app

   Time to doya-face: 28.3s
```

---

### MVP-3: 4 ペイン作業中モード（matrix コマンドで起動）

`matrix` コマンドで全画面が 4 分割される。`q` または `Esc` で閉じる。

```
┌──────────────┬──────────────┐
│ 左上         │ 右上         │
│ 自動タイプ   │ ランダムログ │
│ コードスニペ │ スクロール   │
├──────────────┼──────────────┤
│ 左下         │ 右下         │
│ CPU/メモリ   │ Matrix レイン│
│ グラフ(ASCII)│ カタカナ・英字│
└──────────────┴──────────────┘
```

| ペイン | 内容 | 実装 |
| ------ | ---- | ---- |
| 左上 | コードを 1 文字ずつ表示 | `useEffect` + `setTimeout` |
| 右上 | ランダムログ行を定期追加 | `setInterval`（50〜100ms） |
| 左下 | ASCII 折れ線グラフ | `setInterval`（1 秒ごと） |
| 右下 | カタカナ・英字が縦に流れる | `<canvas>` または CSS animation |

---

## ファイル構成

```
src/
├── app/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Terminal.tsx
│   ├── FourPane.tsx
│   └── panes/
│       ├── CodePane.tsx
│       ├── LogPane.tsx
│       ├── GraphPane.tsx
│       └── MatrixPane.tsx
└── lib/
    ├── bootLog.ts
    ├── commands.ts
    └── deployLog.ts
```
