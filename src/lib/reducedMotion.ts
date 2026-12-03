import { useSyncExternalStore } from 'react'

// OS・ブラウザの「視差効果を減らす / アニメーションを減らす」設定（prefers-reduced-motion: reduce）。
// 点滅（animate-pulse）は CSS 側で各要素に motion-reduce:animate-none を付けて止める。
// ここは JS で動かしている「動き」（matrix の canvas・コードのタイピング・ログの流れ・スムーススクロール）を
// 止める／遅くするための判定。演出コマンド（coffee・deploy・sl 等）は、打った本人が見たいものなので止めない

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** reduced-motion のとき、流れ続けるログ（LogPane）の間隔を何倍に延ばすか */
export const REDUCED_MOTION_LOG_SLOWDOWN = 10

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

/** いま reduced-motion なら true（イベントハンドラなど、フックを使えない場所から読む用） */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** reduced-motion なら true。設定を途中で変えても追従する。サーバでは false（動きあり）とみなす */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false)
}
