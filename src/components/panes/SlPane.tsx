'use client'

import { useEffect, useRef } from 'react'

const SMOKE: string[][] = [
  [
    '      (  ) (  )(  )  (   )  ',
    '       (    )  (  ) (    )  ',
    '        )  (    )  (   )    ',
  ],
  [
    '       (   ) (   )  (  )    ',
    '      (  (  )  (  )   ) (   ',
    '       )   ) (    ) (   )   ',
  ],
]

const LOCO: string[] = [
  '      ====        ________                ___________',
  '  _D _|  |_______/        \\__I_I_____===__|_________/',
  '   |(_)---  |   H\\________/ |   |        =|___ ___|',
  '   /     |  |   H  |  |     |   |         ||_| |_||',
  '  |      |  |   H  |__--------------------|[ ] |__|',
  '  | ________|___H__/__|_____/[][]~\\_______|       |',
  '  |/ |   |-----------I_____I [][] []  D   |=======|',
  '__/ =| o |=-~~\\  /~~\\  /~~\\  /~~\\ ____Y___________|',
  ' |/-=|___|=    ||    ||    ||    |_____/~\\___/     ',
  '  \\_/      \\O=====O=====O=====O_/      \\_/         ',
]

type Props = { onDone: () => void }

export default function SlPane({ onDone }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone }, [onDone])

  useEffect(() => {
    const locoWidth = 660
    let x = window.innerWidth
    let rafId: number
    let tick = 0

    const buildFrame = (smokeIdx: number) =>
      [...SMOKE[smokeIdx], ...LOCO].join('\n')

    if (preRef.current) preRef.current.textContent = buildFrame(0)

    const animate = () => {
      x -= 5
      tick++

      if (wrapRef.current) {
        wrapRef.current.style.transform = `translateX(${x}px)`
      }
      if (tick % 12 === 0 && preRef.current) {
        preRef.current.textContent = buildFrame(Math.floor(tick / 12) % SMOKE.length)
      }

      if (x < -locoWidth) {
        onDoneRef.current()
        return
      }
      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden flex items-center">
      <div ref={wrapRef}>
        <pre ref={preRef} className="font-mono text-green-400 text-sm leading-snug" />
      </div>
    </div>
  )
}
