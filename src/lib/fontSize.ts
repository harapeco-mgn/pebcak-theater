import { useSyncExternalStore } from 'react'
import { readSetting, writeSetting, SETTING_KEYS } from '@/lib/storage'
import type { CommandResult } from '@/lib/commands'

// シェル（左下の出力欄と入力欄）の文字サイズ。`font +` / `font -` / `font reset` で変え、localStorage に保存する。
// 効かせる先は GraphPane が CSS 変数 --shell-font-size で受け取る出力欄と入力欄だけ
// （ペインの見出し・CPU などの数値・他のペインは固定のまま。幅 640px 未満の入力欄は iOS のズーム防止で 16px 固定）。
//
// 範囲は 10〜16px（既定 12px = 以前の text-xs、1px 刻み = 既定から -2〜+4 段）。
// - 下限 10px: 画面で最も小さい文字（ペインの見出しの text-[10px]）と同じ。これより小さいと読めない
// - 上限 16px: 本文の既定（text-base）で、幅 640px 未満の入力欄と同じ大きさ。
//   幅 390px の 1 カラムではシェルの中身が約 372px = Geist Mono 16px で 38 桁。help の「—」の列（18 桁目）と
//   cowsay（28 桁）は折り返さない（日本語の長い説明は 12px でも折り返していて、16px では増えるが、折り返すのは説明の部分だけ）。
//   1280x720 では見える行が約 11 → 約 8 行に減り、help の 1 カテゴリ（`$ help ...` を含めて最大 10 行）は
//   先頭から表示されて末尾の 2 行がスクロールになる。これより大きいと help を 1 画面で読む設計から離れすぎる

export const FONT_SIZE_DEFAULT = 12
export const FONT_SIZE_MIN = 10
export const FONT_SIZE_MAX = 16
export const FONT_SIZE_STEP = 1

/** 保存値（文字列）をフォントサイズ（px）として読む。整数の表記で範囲内のときだけ採用し、それ以外は undefined */
export function parseFontSize(raw: string): number | undefined {
  if (!/^\d{1,3}$/.test(raw)) return undefined
  const n = Number(raw)
  return n >= FONT_SIZE_MIN && n <= FONT_SIZE_MAX ? n : undefined
}

// ── 現在のフォントサイズ（themeMode.ts のモードと同じ形のストア） ──────────
// クライアントで最初に読んだときに保存値を同期的に復元する。サーバでは常に既定値。null は「まだ読んでいない」
let currentSize: number | null = null
const listeners = new Set<() => void>()

export function getFontSize(): number {
  if (currentSize === null) {
    if (typeof window === 'undefined') return FONT_SIZE_DEFAULT
    currentSize = readSetting(SETTING_KEYS.fontSize, parseFontSize) ?? FONT_SIZE_DEFAULT
  }
  return currentSize
}

/** フォントサイズを変えて保存する（既定に戻したときも保存する）。範囲外の値は範囲に収める */
export function setFontSize(size: number): void {
  const next = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(size)))
  if (next === getFontSize()) return
  currentSize = next
  writeSetting(SETTING_KEYS.fontSize, String(next))
  listeners.forEach(l => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useFontSize(): number {
  return useSyncExternalStore(subscribe, getFontSize, () => FONT_SIZE_DEFAULT)
}

// ── font コマンド ─────────────────────────────────────────
const USAGE = '使い方: font + / font - / font reset'
const RANGE = `${FONT_SIZE_MIN}〜${FONT_SIZE_MAX}px、既定 ${FONT_SIZE_DEFAULT}px`

/** `font` / `font +` / `font -` / `font reset` を処理する。font コマンドでなければ null を返す */
export function runFontCommand(cmd: string): CommandResult | null {
  const [head, arg, ...rest] = cmd.trim().toLowerCase().split(/\s+/)
  if (head !== 'font') return null

  const size = getFontSize()
  if (!arg) {
    return { lines: [`font size: ${size}px（${RANGE}）`, USAGE] }
  }
  if (rest.length === 0 && arg === '+') {
    if (size >= FONT_SIZE_MAX) return { lines: [`これ以上大きくできません（最大 ${FONT_SIZE_MAX}px）`] }
    setFontSize(size + FONT_SIZE_STEP)
    return { lines: [`font size: ${getFontSize()}px`] }
  }
  if (rest.length === 0 && arg === '-') {
    if (size <= FONT_SIZE_MIN) return { lines: [`これ以上小さくできません（最小 ${FONT_SIZE_MIN}px）`] }
    setFontSize(size - FONT_SIZE_STEP)
    return { lines: [`font size: ${getFontSize()}px`] }
  }
  if (rest.length === 0 && arg === 'reset') {
    setFontSize(FONT_SIZE_DEFAULT)
    return { lines: [`font size: ${FONT_SIZE_DEFAULT}px（既定に戻しました）`] }
  }
  return { lines: [`font: unknown option '${[arg, ...rest].join(' ')}'`, USAGE] }
}
