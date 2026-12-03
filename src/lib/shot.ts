import { useRef } from 'react'
import { flushSync } from 'react-dom'
import type { CommandResult } from '@/lib/commands'
import type { ShotFailureReason } from '@/lib/i18n'
import { messages } from '@/lib/lang'

// `shot` コマンド: 今の画面（FourPane の外枠 = <main> の中身）を PNG にして保存する。
// すべてブラウザ内で完結する（外部のサービスや自前のサーバへ画面の内容を送らない。新規の npm 依存も無い）。
//
// 流れ:
// 1. Enter の時点で、入力欄を空にした画面を DOM のまま複製する（takeShotSnapshot。同期処理）。
//    複製してしまえば、画像化の途中でシェルに出力が増えても、ログが流れても、写る内容は変わらない
// 2. 画像化と保存（shotRender.ts）は `shot` を使ったときだけ動的 import で読み込む（初期ロードの JS を増やさない）
// 3. 結果（保存したファイル名 or 失敗の理由）を 1 行だけ出力に追記する。出力欄は aria-live なので読み上げられる
//
// 写るのは DOM だけ（ブラウザの URL バー・タブ・OS の通知などは写らない）。画面に出ているのは
// ゲスト名（guest@cafe-hacker）・時刻・コマンドの出力だけで、入力欄の文字は写さない（空にしてから写す）。
// `shot` の行（`$ shot` と結果）も写らない（写したあとに出力する）。
// 演出中・sl 中は入力欄が disabled なので、そもそも実行できない

/** 画像化を待つ上限。これを過ぎたら失敗として出力し、後から画像ができても保存しない */
const SHOT_TIMEOUT_MS = 20_000

/** 失敗の出力（読み上げられても意味が通る文にする。結果を出す時点の言語で） */
export function shotFailureLine(reason: ShotFailureReason): string {
  const { shot } = messages()
  return shot.failed(shot.reasons[reason])
}

/** 保存するファイル名（ローカル時刻）。例: pebcak-theater-20261203-153012.png */
export function shotFileName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  const date = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}`
  const time = `${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`
  return `pebcak-theater-${date}-${time}.png`
}

/**
 * `shot` の解釈。shot コマンドでなければ null、引数付き（shot shell など）は使い方を返す、`shot` だけなら 'run'。
 * 範囲の指定（シェルだけ等）は持たない（常に画面全体）
 */
export function parseShotCommand(cmd: string): 'run' | CommandResult | null {
  const [head, ...rest] = cmd.trim().toLowerCase().split(/\s+/)
  if (head !== 'shot') return null
  if (rest.length === 0) return 'run'
  const { shot } = messages()
  return { lines: [shot.unknown(rest.join(' ')), shot.usage] }
}

// ── 画面の複製（同期） ─────────────────────────────────────

/** canvas の中身の写し（画像化のときに、写す範囲の左上からの位置 x, y に width x height で描く。単位は CSS px） */
export type ShotCanvas = { image: HTMLCanvasElement; x: number; y: number; width: number; height: number }

/** 画像化に渡す、ある瞬間の画面の複製 */
export type ShotSnapshot = {
  /** <main> の複製。canvas は同じ大きさの空の箱に置き換え、スクロール位置と入力欄の文字を反映済み */
  clone: HTMLElement
  /** canvas（matrix の文字の雨）の中身の写し。SVG の中には入れず、画像化のときに上から描く */
  canvases: ShotCanvas[]
  /** canvas の上に重なっている要素（matrix.exe の見出し）があるか。あれば複製の側に data-shot-overlay を付けてある */
  hasOverlay: boolean
  /** 写す範囲の大きさ（CSS px） */
  width: number
  height: number
  /** <html> の class（next/font のフォント変数 --font-geist-mono はここに付く）と lang */
  htmlClass: string
  lang: string
  /** <body> の背景・文字色・フォント（globals.css の body {} の値） */
  background: string
  color: string
  fontFamily: string
  /** <body> の文字の大きさと行の高さ（行の高さは倍率。Tailwind の preflight が html に付ける line-height: 1.5） */
  fontSize: string
  lineHeight: string
  /** 端末の画素密度（高精細の画面ではその分大きく描く） */
  pixelRatio: number
}

/** 複製の中で canvas に重なる要素に付ける属性（画像化の 2 回目の描画で、これだけを canvas の上に描き直す） */
export const SHOT_OVERLAY_ATTR = 'data-shot-overlay'

/**
 * root の今の見た目を複製する。cloneNode では写らないものをここで補う:
 * - canvas（matrix の文字の雨）の中身 → 別の canvas に写しておき、複製の側は同じ大きさの空の箱にする。
 *   SVG の中に画像として入れると、Safari は入れ子の画像のデコードを待たずに描くため、初回は matrix が空になる
 * - スクロール位置（出力欄・ログ）→ 子要素を相対配置でずらす（複製は描画されていないので scrollTop を設定できない）
 * - 入力欄 → 空にする（打ちかけの文字を写さない）
 * - 外枠の fixed 配置・visual viewport に合わせた top/height → 画像の左上に置いた同じ大きさの箱にする
 */
export function takeShotSnapshot(root: HTMLElement): ShotSnapshot {
  const rect = root.getBoundingClientRect()
  const width = Math.round(rect.width)
  const height = Math.round(rect.height)
  const clone = root.cloneNode(true) as HTMLElement
  const originals = [...root.querySelectorAll<HTMLElement>('*')]
  const copies = [...clone.querySelectorAll<HTMLElement>('*')]

  const canvasEls = originals.filter((el): el is HTMLCanvasElement => el instanceof HTMLCanvasElement)
  const canvases: ShotCanvas[] = []
  for (const c of canvasEls) {
    const r = c.getBoundingClientRect()
    const image = copyCanvas(c)
    if (image) canvases.push({ image, x: r.left - rect.left, y: r.top - rect.top, width: r.width, height: r.height })
  }

  let hasOverlay = false
  originals.forEach((el, i) => {
    const copy = copies[i]
    if (el.scrollTop !== 0 || el.scrollLeft !== 0) shiftChildren(el, copy)
    if (el instanceof HTMLCanvasElement) {
      copy.replaceWith(placeholderFor(el))
    } else if (canvasEls.some(c => isOverlay(el, c))) {
      copy.setAttribute(SHOT_OVERLAY_ATTR, '')
      hasOverlay = true
    }
  })
  clone.querySelectorAll('input, textarea').forEach(field => {
    field.setAttribute('value', '')
    field.textContent = ''
  })
  Object.assign(clone.style, {
    position: 'relative', inset: 'auto', top: '0', left: '0', bottom: 'auto', right: 'auto',
    width: `${width}px`, height: `${height}px`,
  })

  const body = getComputedStyle(document.body)
  return {
    clone,
    canvases,
    hasOverlay,
    width,
    height,
    htmlClass: document.documentElement.className,
    lang: document.documentElement.lang,
    background: body.backgroundColor,
    color: body.color,
    fontFamily: body.fontFamily,
    fontSize: body.fontSize,
    // getComputedStyle は倍率（1.5）を px に直して返すので、倍率に戻す（子が px のまま受け継ぐと文字の大きさに追従しない）
    lineHeight: body.lineHeight === 'normal' ? 'normal' : String(parseFloat(body.lineHeight) / parseFloat(body.fontSize)),
    pixelRatio: window.devicePixelRatio || 1,
  }
}

/** スクロールしている要素 el の複製 copy の子を、スクロール量だけ上（左）にずらす */
function shiftChildren(el: HTMLElement, copy: HTMLElement): void {
  const children = [...el.children] as HTMLElement[]
  const copied = [...copy.children] as HTMLElement[]
  children.forEach((child, i) => {
    const cs = getComputedStyle(child)
    // absolute / fixed / sticky の子は動かさない（このアプリのスクロール欄には無い）
    if (cs.position !== 'static' && cs.position !== 'relative') return
    const top = cs.position === 'relative' ? parseFloat(cs.top) || 0 : 0
    const left = cs.position === 'relative' ? parseFloat(cs.left) || 0 : 0
    Object.assign(copied[i].style, {
      position: 'relative',
      top: `${top - el.scrollTop}px`,
      left: `${left - el.scrollLeft}px`,
    })
  })
}

/** canvas の今の中身を別の canvas に写す（同期）。写せなければ null（その部分は背景のまま） */
function copyCanvas(canvas: HTMLCanvasElement): HTMLCanvasElement | null {
  if (canvas.width === 0 || canvas.height === 0) return null
  const copy = document.createElement('canvas')
  copy.width = canvas.width
  copy.height = canvas.height
  const ctx = copy.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(canvas, 0, 0)
  return copy
}

/** canvas の代わりに置く、同じ class・大きさ・表示形式の空の箱 */
function placeholderFor(canvas: HTMLCanvasElement): HTMLElement {
  const box = document.createElement('div')
  box.className = canvas.className
  box.style.cssText = canvas.style.cssText
  const display = getComputedStyle(canvas).display
  box.style.display = display === 'inline' ? 'inline-block' : display
  box.style.width = `${canvas.clientWidth}px`
  box.style.height = `${canvas.clientHeight}px`
  return box
}

/** el が canvas の上に重なって描かれている要素か（配置された要素で、canvas を含まず、矩形が重なる） */
function isOverlay(el: HTMLElement, canvas: HTMLCanvasElement): boolean {
  if (el.contains(canvas) || getComputedStyle(el).position === 'static') return false
  const a = el.getBoundingClientRect()
  const b = canvas.getBoundingClientRect()
  return a.width > 0 && a.height > 0 && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

// ── 画像化と保存（非同期） ──────────────────────────────────

/** snapshot を PNG にして保存し、出力に出す 1 行と保存できたか（ok）を返す。失敗しても例外は投げない */
async function saveShot(snapshot: ShotSnapshot, fileName: string): Promise<{ line: string; ok: boolean }> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const failed = (reason: ShotFailureReason) => ({ line: shotFailureLine(reason), ok: false })
  const timeout = new Promise<{ line: string; ok: boolean }>(resolve => {
    timer = setTimeout(() => {
      // 後から画像ができても保存しないよう、画像化の側に中止を伝える
      controller.abort()
      resolve(failed('timeout'))
    }, SHOT_TIMEOUT_MS)
  })
  const work = (async () => {
    let render: typeof import('@/lib/shotRender')
    try {
      render = await import('@/lib/shotRender')
    } catch {
      return failed('loadRenderer')
    }
    const result = await render.renderAndSave(snapshot, fileName, controller.signal)
    return result.ok ? { line: messages().shot.saved(fileName), ok: true } : failed(result.reason)
  })().catch(() => failed('unexpected'))
  try {
    return await Promise.race([work, timeout])
  } finally {
    clearTimeout(timer)
  }
}

/**
 * `shot` を処理する関数を返す（GraphPane 用）。shot コマンドだったら処理して true、そうでなければ false。
 * append は出力欄の末尾 keep 行を残して追記する関数（GraphPane の appendOutput）。
 * getRoot は写す範囲（FourPane の <main>）を返す。
 * onSaved は保存できたときに、結果の行を出力した後で呼ぶ（実績の判定用）。
 * 呼ぶ前に入力欄を空にする setState を済ませておくこと（ここで flushSync して、空になった画面を写す）
 */
export function useShotCommand(
  append: (keep: number, ...texts: string[]) => void,
  getRoot: () => HTMLElement | null,
  onSaved?: () => void,
): (cmd: string) => boolean {
  // 画像化の最中か。二重に実行させない（入力は止めない。画面は複製済みなので、続けて打ったコマンドは写らない）
  const busyRef = useRef(false)

  return (cmd: string) => {
    const parsed = parseShotCommand(cmd)
    if (parsed === null) return false
    if (parsed !== 'run') { append(30, `$ ${cmd}`, ...parsed.lines); return true }
    if (busyRef.current) {
      append(30, `$ ${cmd}`, messages().shot.busy)
      return true
    }

    // 入力欄を空にした状態（Enter で積まれた setState）を DOM に反映してから写す
    flushSync(() => {})
    const root = getRoot()
    let snapshot: ShotSnapshot
    try {
      if (!root) throw new Error('no root')
      snapshot = takeShotSnapshot(root)
    } catch {
      append(30, `$ ${cmd}`, shotFailureLine('readScreen'))
      return true
    }

    append(30, `$ ${cmd}`)
    busyRef.current = true
    void saveShot(snapshot, shotFileName(new Date())).then(({ line, ok }) => {
      busyRef.current = false
      append(50, line)
      if (ok) onSaved?.()
    })
    return true
  }
}
