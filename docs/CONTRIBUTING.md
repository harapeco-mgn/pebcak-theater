# 開発ワークフロー

## セットアップ（初回のみ）

```bash
git clone https://github.com/harapeco-mgn/pebcak-theater.git
cd pebcak-theater

# git hooks を有効化（必須）
git config core.hooksPath .githooks
chmod +x .githooks/pre-push
```

## 基本フロー

```
Issue 起票 → ブランチ作成 → 実装 → push → PR 作成 → CI 緑 → squash merge → ブランチ削除
```

**Issue を立てずに作業しない。main へ直接 push しない。**

### 1. Issue を起票する

GitHub の Issue テンプレートを使って起票する（`feature` / `bug` / `chore`）。

### 2. ブランチを切る

```bash
git checkout main && git pull
git checkout -b <type>/<issue番号>-<kebab-名前>
```

**ブランチ命名規則：**

| prefix | 用途 |
|--------|------|
| `feat/<issue>-<name>` | 機能追加 |
| `fix/<issue>-<name>` | バグ修正 |
| `docs/<issue>-<name>` | ドキュメント |
| `chore/<issue>-<name>` | 設定・依存・雑務 |
| `refactor/<issue>-<name>` | 挙動を変えないリファクタ |

例: `feat/6-boot-log`, `fix/13-matrix-pane-leak`

### 3. 実装する

1 Issue = 1 ファイル（または密結合の 1 機能）を目安にする。

### 4. コミットする

**Conventional Commits 形式に従う：**

```
<type>: <subject>

[body（任意）]

[footer: Closes #N]
```

type: `feat` / `fix` / `docs` / `chore` / `refactor` / `test` / `style`

**禁止事項：**
- `Co-Authored-By: Claude ...` などの AI 帰属情報を含めない
- `🤖 Generated with Claude Code` などの AI ツール名を含めない
- コミットメッセージ・PR・Issue は人間が書いたものとして読める内容にする

### 5. PR を作成する

```bash
git push -u origin <branch>
gh pr create --fill
```

PR 本文には `Closes #<issue番号>` を必ず記載する（Issue が自動 close される）。

### 6. CI を確認する

PR に対して自動で lint + typecheck が実行される。緑になるまで待つ。

### 7. squash merge する

**マージ戦略は squash のみ。** マージ後はリモートブランチが自動削除される。

### 8. ローカルブランチを削除する

```bash
git checkout main && git pull
git branch -d <branch>
git fetch -p
```

---

## 開発コマンド

```bash
# 開発サーバ起動（Docker 推奨）
docker compose up

# コマンド単体実行
docker compose run --rm app npm run lint
docker compose run --rm app npx tsc --noEmit

# ホストで実行（Node 環境がある場合）
npm run lint
npx tsc --noEmit
```

---

## CI

PR ごとに GitHub Actions で以下を自動実行する：

1. `npm ci`
2. `npm run lint`
3. `npx tsc --noEmit`

CI が通らない限りマージしない。

> **補足**: `npm run build` は Next.js 16.2.4 + Docker ビルド環境で `/_global-error` のプリレンダリングが失敗する既知の問題があるため CI から除外している。Vercel デプロイ時にビルドを確認する。
