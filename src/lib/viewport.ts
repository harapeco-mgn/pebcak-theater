import { useSyncExternalStore } from 'react'

// 画面の幅・見えている範囲を React から読むためのストア（useSyncExternalStore）。
// 幅 640px 未満（Tailwind の sm 未満）はシェルを主役にした 1 カラム表示にする（FourPane / MobilePaneTabs）。
// placeholder のように CSS で切り替えられない文字列も、この判定で出し分ける（GraphPane）

// Tailwind v4 の sm（@media (width >= 40rem)）のちょうど裏返し
const NARROW_QUERY = '(width < 40rem)'

function subscribeNarrow(onChange: () => void): () => void {
  const mql = window.matchMedia(NARROW_QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

/** 幅 640px 未満（sm 未満）なら true。サーバでは false（4 ペイン）とみなす */
export function useIsNarrow(): boolean {
  return useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW_QUERY).matches, () => false)
}

/** いま見えている範囲（visual viewport）。top はレイアウトの viewport の上端からのずれ */
export type ViewportBox = { top: number; height: number }

// getSnapshot は値が同じなら同じオブジェクトを返す必要があるので、前回の値を持っておく
let lastBox: ViewportBox | null = null

function readViewport(): ViewportBox {
  const vv = window.visualViewport
  // ピンチで拡大している間は見えている範囲が小さくなるだけなので、拡大前の値のままにする
  if (vv && Math.abs(vv.scale - 1) > 0.01 && lastBox) return lastBox
  const top = Math.round(vv ? vv.offsetTop : 0)
  const height = Math.round(vv ? vv.height : window.innerHeight)
  if (!lastBox || lastBox.top !== top || lastBox.height !== height) lastBox = { top, height }
  return lastBox
}

function subscribeViewport(onChange: () => void): () => void {
  const vv = window.visualViewport
  if (!vv) {
    window.addEventListener('resize', onChange)
    return () => window.removeEventListener('resize', onChange)
  }
  // ソフトキーボードの表示・iOS Safari のアドレスバーの伸び縮みで resize、キーボード表示時のずれで scroll が来る
  vv.addEventListener('resize', onChange)
  vv.addEventListener('scroll', onChange)
  return () => {
    vv.removeEventListener('resize', onChange)
    vv.removeEventListener('scroll', onChange)
  }
}

/**
 * いま見えている範囲。ソフトキーボードが出ると height が縮む（100vh・100dvh・fixed inset-0 は縮まない）。
 * サーバでは null
 */
export function useVisualViewport(): ViewportBox | null {
  return useSyncExternalStore(subscribeViewport, readViewport, () => null)
}

/** 見えている高さがこれ未満（ソフトキーボード表示中や小さい画面）なら、1 カラム表示でもシェル以外を隠す */
export const COMPACT_HEIGHT = 480
