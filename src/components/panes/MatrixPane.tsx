'use client'

import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/lib/reducedMotion'

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

// reduced-motion のときに静止画を作るため、最初に何フレーム分を一度に描くか（文字の尾が残った雨の 1 枚）
const STILL_FRAMES = 60

export default function MatrixPane() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // reduced-motion のときは落下させず、静止画を 1 枚だけ描く
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()

    const fontSize = 13
    const cols = Math.floor(canvas.width / fontSize)
    const drops = Array.from({ length: cols }, () => Math.random() * -50)

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.font = `${fontSize}px monospace`

      drops.forEach((y, i) => {
        const headChar = CHARS[Math.floor(Math.random() * CHARS.length)]
        const secondChar = CHARS[Math.floor(Math.random() * CHARS.length)]

        // 2nd char — bright green
        ctx.fillStyle = '#69ff9e'
        ctx.fillText(secondChar, i * fontSize, (y - 1) * fontSize)

        // head char — white, glowing
        ctx.fillStyle = '#ffffff'
        ctx.fillText(headChar, i * fontSize, y * fontSize)

        if (y * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i] += 0.5
      })
    }

    if (reduced) {
      for (let f = 0; f < STILL_FRAMES; f++) draw()
      return
    }
    const interval = setInterval(draw, 50)
    return () => clearInterval(interval)
  }, [reduced])

  return (
    // 装飾なのでスクリーンリーダーには見せない
    <div className="bg-black border border-green-900 relative overflow-hidden" aria-hidden="true">
      <div className="text-green-600 text-[10px] font-mono p-1 absolute top-0 left-0 z-10 bg-black/60">
        ◉ matrix.exe
      </div>
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  )
}
