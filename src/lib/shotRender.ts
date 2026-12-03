import { SHOT_OVERLAY_ATTR, type ShotSnapshot } from '@/lib/shot'
import type { ShotFailureReason } from '@/lib/i18n'

// `shot` の画像化と保存。shot.ts から動的 import で読み込む（`shot` を使うまでダウンロードしない）。
//
// 方式: 依存ライブラリを使わず、SVG の <foreignObject> に画面の複製（HTML）とページの CSS を入れて <img> で描き、
// canvas に写して PNG にする。matrix の canvas は SVG に入れず、写しを同じ位置に直接描き、その上に重なる見出し
// （matrix.exe）だけをもう一度 SVG で描き直す（3 層）。ブラウザ自身のレンダラで描くので、Tailwind の CSS 変数・oklch の色・メディアクエリ
// （sm: の 1 カラム切替、prefers-reduced-motion）・::placeholder もページと同じように効く。
// SVG を画像として読むときは外部のリソースを読まないので、フォント（Geist Mono）は自分のオリジンから取って
// data URL に埋め込む。外部オリジンのフォントは取りに行かない（ページの外へ通信しない）。

/** 失敗の理由はキーで返す（文言は shot.ts が今の言語の辞書から引く） */
export type RenderResult = { ok: true } | { ok: false; reason: ShotFailureReason }

/** 失敗の理由を持たせる例外（出力にはこの理由だけを出す） */
class ShotError extends Error {
  constructor(readonly reason: ShotFailureReason) {
    super(reason)
  }
}

/** fn を実行し、失敗したら reason を理由にする */
async function step<T>(reason: ShotFailureReason, fn: () => T | Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (e) {
    throw e instanceof ShotError ? e : new ShotError(reason)
  }
}

// canvas の上限。iOS Safari は面積 16,777,216 px（4096x4096）、各ブラウザの一辺はおおむね 16384 px 以上
const MAX_CANVAS_AREA = 16_777_216
const MAX_CANVAS_SIDE = 16_384
// 高精細の画面でも 2 倍までにする（ファイルが大きくなりすぎない）
const MAX_SCALE = 2

/** snapshot を PNG にして fileName で保存する。中止（signal）されたら保存しない。例外は投げない */
export async function renderAndSave(snapshot: ShotSnapshot, fileName: string, signal: AbortSignal): Promise<RenderResult> {
  try {
    const css = await step('readCss', collectCss)
    const page = await step('toImage', () => loadImage(buildSvg(snapshot, css, false)))
    const overlay = snapshot.hasOverlay && snapshot.canvases.length > 0
      ? await step('toImage', () => loadImage(buildSvg(snapshot, css, true)))
      : null
    const canvas = await step('tooLarge', () => draw(snapshot, page, overlay))
    const blob = await step('toPng', () => toPngBlob(canvas))
    if (signal.aborted) return { ok: false, reason: 'timeout' }
    await step('download', () => download(blob, fileName))
    return { ok: true }
  } catch (e) {
    return { ok: false, reason: e instanceof ShotError ? e.reason : 'unexpected' }
  }
}

// ── CSS ──────────────────────────────────────────────

// 埋め込んだフォント（URL → data URL）。2 回目以降の shot では取り直さない
const fontCache = new Map<string, Promise<string | null>>()

/** ページの CSS をすべて文字列にする。@font-face の url() は同じオリジンのものだけ data URL に置き換える */
async function collectCss(): Promise<string> {
  const parts: string[] = []
  for (const sheet of [...document.styleSheets]) {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      // 別オリジンの CSS は読めない（このアプリには無い）
      continue
    }
    const base = sheet.href ?? document.baseURI
    for (const rule of [...rules]) {
      if (rule instanceof CSSFontFaceRule) {
        const inlined = await inlineFontFace(rule.cssText, base)
        if (inlined) parts.push(inlined)
      } else {
        parts.push(rule.cssText)
      }
    }
  }
  return parts.join('\n')
}

/** @font-face の url() を data URL にする。同じオリジン以外の URL を含む、または取れなければ null（その書体は使わない） */
async function inlineFontFace(cssText: string, base: string): Promise<string | null> {
  const urls = [...cssText.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)]
  let out = cssText
  for (const [whole, , raw] of urls) {
    if (raw.startsWith('data:')) continue
    const url = new URL(raw, base)
    if (url.origin !== location.origin) return null
    const data = await fetchAsDataUrl(url.href)
    if (!data) return null
    out = out.replace(whole, `url("${data}")`)
  }
  return out
}

function fetchAsDataUrl(href: string): Promise<string | null> {
  let cached = fontCache.get(href)
  if (!cached) {
    cached = (async () => {
      try {
        const res = await fetch(href)
        if (!res.ok) return null
        return await blobToDataUrl(await res.blob())
      } catch {
        return null
      }
    })()
    fontCache.set(href, cached)
  }
  return cached
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

// ── SVG → 画像 → canvas → PNG ──────────────────────────────

/**
 * 画面の複製と CSS を foreignObject に入れた SVG（文字列）。
 * overlayOnly のときは canvas に重なる要素（data-shot-overlay）だけを描き、ほかは visibility: hidden にする（背景も描かない）
 */
function buildSvg(s: ShotSnapshot, css: string, overlayOnly: boolean): string {
  // <html> と <body> の代わりの箱。html の class（フォント変数）と body の背景・文字色・フォント・行の高さを持たせる
  // （SVG の中では html / body のセレクタが当たらない。:root は <svg> に当たるので CSS 変数はそのまま効く）
  const page = document.createElement('div')
  page.className = s.htmlClass
  page.lang = s.lang
  Object.assign(page.style, {
    width: `${s.width}px`, height: `${s.height}px`, margin: '0', overflow: 'hidden',
    background: s.background, color: s.color, fontFamily: s.fontFamily, fontSize: s.fontSize, lineHeight: s.lineHeight,
  })
  const style = document.createElement('style')
  style.textContent = overlayOnly ? `${css}\n[${SHOT_OVERLAY_ATTR}] { visibility: visible !important; }` : css
  if (overlayOnly) page.style.visibility = 'hidden'
  page.append(style, overlayOnly ? s.clone.cloneNode(true) : s.clone)
  // XMLSerializer で XHTML にする（CSS の < や & もエスケープされる）
  const html = new XMLSerializer().serializeToString(page)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" height="${s.height}" viewBox="0 0 ${s.width} ${s.height}">`
    + `<foreignObject x="0" y="0" width="100%" height="100%">${html}</foreignObject></svg>`
}

async function loadImage(svg: string): Promise<HTMLImageElement> {
  const img = new Image()
  img.decoding = 'sync'
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error('image load failed'))
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
  await img.decode().catch(() => {})
  return img
}

/** 画面（SVG）→ canvas の写し → canvas に重なる見出し（SVG）の順に重ねて描く */
function draw(s: ShotSnapshot, page: HTMLImageElement, overlay: HTMLImageElement | null): HTMLCanvasElement {
  const scale = Math.min(
    Math.max(1, s.pixelRatio),
    MAX_SCALE,
    Math.sqrt(MAX_CANVAS_AREA / (s.width * s.height)),
    MAX_CANVAS_SIDE / s.width,
    MAX_CANVAS_SIDE / s.height,
  )
  if (!(scale > 0) || s.width <= 0 || s.height <= 0) throw new Error('bad size')
  const canvas = document.createElement('canvas')
  canvas.width = Math.floor(s.width * scale)
  canvas.height = Math.floor(s.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no 2d context')
  ctx.fillStyle = s.background
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(page, 0, 0, canvas.width, canvas.height)
  for (const c of s.canvases) {
    ctx.drawImage(c.image, c.x * scale, c.y * scale, c.width * scale, c.height * scale)
  }
  if (overlay) ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height)
  return canvas
}

function toPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // toBlob は描けなかったとき（メモリ不足・canvas が大きすぎる）に null を渡す。画像の書き出しが禁止されていれば例外
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('toBlob returned null'))), 'image/png')
  })
}

// ── 保存 ──────────────────────────────────────────────

/**
 * <a download> のクリックで保存する（ブラウザのダウンロードとして扱われる）。
 * ブラウザの設定でダウンロードがブロックされた場合は、ページからは検知できない
 */
function download(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.style.display = 'none'
  document.body.append(a)
  try {
    a.click()
  } finally {
    a.remove()
    // クリック直後に取り消すとダウンロードが始まらないブラウザがあるので、少し待ってから解放する
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }
}
