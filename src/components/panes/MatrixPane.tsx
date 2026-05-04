'use client'

import { useEffect, useRef } from 'react'

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export default function MatrixPane() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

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

    const interval = setInterval(draw, 50)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-black border border-green-900 relative overflow-hidden">
      <div className="text-green-600 text-[10px] font-mono p-1 absolute top-0 left-0 z-10 bg-black/60">
        ◉ matrix.exe
      </div>
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  )
}
