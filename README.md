# PEBCAK Theater
## Pretend Engineering By Coffee And Keyboard

> コーヒー片手に、エンジニアのふりをしよう

---

## なにこれ

画面は黒背景＋緑文字の疑似ターミナル。Linux 起動ログが流れ、コマンドを叩くとそれっぽい応答が返る。`deploy` でフェイクデプロイログが流れ、`matrix` で 4 分割の作業中モードに突入する。

実際は何もしていない。**それが本質。**

---

## 主なコマンド

| コマンド | 動作 |
| -------- | ---- |
| `help` | コマンド一覧 |
| `whoami` | 自己紹介 |
| `skills` | スキル一覧 |
| `projects` | 作品一覧 |
| `deploy` | フェイクデプロイ演出（約 30 秒） |
| `matrix` | 4 ペイン作業中モード（`Esc` or `q` で閉じる） |
| `clear` | 画面クリア |

---

## 技術スタック

| カテゴリ | 技術 |
| -------- | ---- |
| フレームワーク | Next.js 16 (App Router) |
| UI | React 19 / TypeScript / Tailwind CSS v4 |
| デプロイ | Vercel |
| 開発環境 | Docker Compose |

---

## セットアップ

```bash
git clone https://github.com/harapeco-mgn/pebcak-theater.git
cd pebcak-theater

# git hooks を有効化（必須）
git config core.hooksPath .githooks
chmod +x .githooks/pre-push
```

## 開発サーバの起動

```bash
docker compose up
# → http://localhost:3000
```

初回起動時は自動で `npm ci` が実行される。

---

## Vercel デプロイ

1. [vercel.com](https://vercel.com) にログイン
2. **Add New → Project** から `harapeco-mgn/pebcak-theater` をインポート
3. Framework Preset: **Next.js**（自動検出）
4. 環境変数なし → **Deploy** をクリック

---

## ⚠️ セキュリティ脆弱性について

このアプリの最大のセキュリティ脆弱性は **PEBCAK** です。

**PEBCAK** とは「Problem Exists Between Chair And Keyboard」の略。  
つまり、問題はキーボードと椅子の間（＝**あなた**）にある、という IT 用語です。

### 既知の PEBCAK 脆弱性（CVE-2024-DOYA）

| 脆弱性 | 重大度 |
| ------ | ------ |
| カフェで起動したまま離席する | CRITICAL |
| 「エンジニアっぽい画面」を見せたくて不審者扱いされる | HIGH |
| `twitter` コマンドで PEBKAC度を全世界に晒す | HIGH |
| `coffee` コマンドを押すたびに本物のコーヒーを注文する | MEDIUM |
| `rm -rf /` を本番サーバーで試そうとする | CRITICAL |
| matrix モードに入ったきり出られないことに気づかない | LOW |
| `git blame` で自分が犯人だと知って凹む | MEDIUM |

**CVE 番号**: CVE-2024-PEBCAK-DOYA  
**影響範囲**: カフェ全域、特にオシャレ系コワーキングスペース  
**パッチ**: コーヒーを飲んで落ち着く。それでも直らなければ `fortune` を叩く。
