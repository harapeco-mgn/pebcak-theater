'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * 無操作が timeoutMs 続いたら true を返す。
 * - キー入力・マウス操作（移動/クリック/ホイール）・タッチでリセットされる
 * - enabled が false の間はタイマーを止め、常に false を返す（演出中に割り込まない）
 * - アイドル中に押されたキー／クリックは「復帰」にだけ使い、入力欄などには渡さない
 */
export function useIdle(timeoutMs: number, enabled: boolean): boolean {
  const [idle, setIdle] = useState(false)
  const idleRef = useRef(false)

  useEffect(() => {
    if (!enabled) return

    const setIdleBoth = (v: boolean) => { idleRef.current = v; setIdle(v) }

    let timer = setTimeout(() => setIdleBoth(true), timeoutMs)
    const restart = () => {
      clearTimeout(timer)
      timer = setTimeout(() => setIdleBoth(true), timeoutMs)
    }
    // アイドル中の操作は復帰のみに使い、下の要素へは伝えない
    const wakeAndSwallow = (e: Event) => {
      if (idleRef.current) {
        e.preventDefault()
        e.stopPropagation()
        setIdleBoth(false)
      }
      restart()
    }
    const wake = () => {
      if (idleRef.current) setIdleBoth(false)
      restart()
    }
    // オーバーレイ表示などのレイアウト変化でブラウザが出す「動いていない」mousemove は無視する
    const onMouseMove = (e: MouseEvent) => {
      if (e.movementX === 0 && e.movementY === 0) return
      wake()
    }

    // 入力欄の onKeyDown が stopPropagation するため capture で拾う
    const capture = { capture: true } as const
    const passive = { capture: true, passive: true } as const
    window.addEventListener('keydown', wakeAndSwallow, capture)
    window.addEventListener('mousedown', wakeAndSwallow, capture)
    window.addEventListener('mousemove', onMouseMove, passive)
    window.addEventListener('wheel', wake, passive)
    window.addEventListener('touchstart', wake, passive)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', wakeAndSwallow, capture)
      window.removeEventListener('mousedown', wakeAndSwallow, capture)
      window.removeEventListener('mousemove', onMouseMove, passive)
      window.removeEventListener('wheel', wake, passive)
      window.removeEventListener('touchstart', wake, passive)
      idleRef.current = false
      setIdle(false)
    }
  }, [enabled, timeoutMs])

  return enabled && idle
}
