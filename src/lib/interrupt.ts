import { useEffect, useRef } from 'react'

// 演出（coffee・deploy・hack・npm install・docker compose up などのアニメーション、sl）の中断。
// 演出は setTimeout の連鎖で 1 行ずつ出力するので、予約した timeout をすべて覚えておき、
// Esc で一括して取り消す。中断したことは出力に「^C」の 1 行で示す（ターミナルの Ctrl+C の表示）

/** 中断したときに出力へ足す行 */
export const INTERRUPT_LINE = '^C'

export type TimedLine = { text: string; delay: number }

/**
 * log の各行を、delay（前の行からの待ち時間 ms）の累積で onLine に渡す。
 * 最後の行から endDelay 後に onEnd を呼ぶ。
 * 戻り値の関数を呼ぶと、まだ実行されていない予約をすべて取り消す（onLine も onEnd も呼ばれなくなる）
 */
export function scheduleTimeline(
  log: readonly TimedLine[],
  onLine: (text: string) => void,
  onEnd: () => void,
  endDelay = 300,
): () => void {
  const ids: ReturnType<typeof setTimeout>[] = []
  let accumulated = 0
  for (const { text, delay } of log) {
    accumulated += delay
    ids.push(setTimeout(() => onLine(text), accumulated))
  }
  ids.push(setTimeout(onEnd, accumulated + endDelay))
  return () => ids.forEach(id => clearTimeout(id))
}

/**
 * active の間だけ、Esc で onInterrupt を呼ぶ。
 * 演出中は入力欄が disabled でフォーカスが無く、キー入力は入力欄の onKeyDown に届かないので window で受ける。
 * 入力欄の onKeyDown（stopPropagation する）より先に受けられるよう capture で登録する。
 * active でない間は登録しないので、通常時の Esc（入力欄）・アイドル中の Esc（useIdle の復帰）とは重ならない
 */
export function useEscapeToInterrupt(active: boolean, onInterrupt: () => void): void {
  const onInterruptRef = useRef(onInterrupt)
  useEffect(() => { onInterruptRef.current = onInterrupt }, [onInterrupt])

  useEffect(() => {
    if (!active) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return
      e.preventDefault()
      onInterruptRef.current()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [active])
}
