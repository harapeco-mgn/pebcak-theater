'use client'

import { useEffect, useRef } from 'react'

const SMOKE: string[][] = [
  [
    '        (  ) (  )(  )  (   )        ',
    '         (    )  (  ) (    )        ',
    '          )  (    )  (   )          ',
  ],
  [
    '         (   ) (   )  (  )          ',
    '        (  (  )  (  )   ) (         ',
    '         )   ) (    ) (   )         ',
  ],
  [
    '      CHOO  CHOO !!                 ',
    '         (  )(   ) (  )             ',
    '          )  (  )  (  )             ',
  ],
]

const SPARKS: string[] = [
  '  *    .    *    .    *    .    *    .    *    .    *    .    *    .    *    .    *    .    *    .    *   ',
  '   .    *    .    *    .    *    .    *    .    *    .    *    .    *    .    *    .    *    .    *    .  ',
  '  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  . *  ',
]

const LOCO_RAW: string[] = [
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

// 52 chars wide
const WIN = '| [ == ][ == ][ == ][ == ][ == ][ == ][ == ][ == ] |'

function makeCar(l1: string, l2: string, l3: string): string[] {
  const W = 52
  const c = (s: string) => {
    const pad = W - 2 - s.length
    const lp = Math.floor(pad / 2)
    return '|' + ' '.repeat(lp) + s + ' '.repeat(pad - lp) + '|'
  }
  return [
    ' ' + '_'.repeat(W - 2) + ' ',
    '|' + ' '.repeat(W - 2) + '|',
    WIN,
    '|' + ' '.repeat(W - 2) + '|',
    c(l1),
    c(l2),
    c(l3),
    WIN,
    '|' + '_'.repeat(W - 2) + '|',
    '     O' + ' '.repeat(W - 12) + 'O     ',
  ]
}

const CARS = [
  makeCar('PEBCAK EXPRESS', '[ Doya Face: ACTIVE ]', '>>> press F to pay respects <<<'),
  makeCar('CAFE HACKER', 'npm i --save sanity', 'Module not found: sanity'),
  makeCar('node_modules/', '2,847 packages installed', '(do not open this folder)'),
  makeCar('git blame: YOU', 'it was YOU. always YOU.', "there's no escaping it"),
]

type Props = { onDone: () => void }

export default function SlPane({ onDone }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone }, [onDone])

  useEffect(() => {
    const LW = Math.max(...LOCO_RAW.map(l => l.length))
    const LOCO = LOCO_RAW.map(l => l.padEnd(LW))

    const buildFrame = (t: number) => {
      const smokeIdx = Math.floor(t / 18) % SMOKE.length
      const sparkIdx = Math.floor(t / 4) % SPARKS.length
      return [
        ...SMOKE[smokeIdx],
        ...LOCO.map((locoLine, i) => locoLine + CARS.map(c => c[i]).join('')),
        SPARKS[sparkIdx],
      ].join('\n')
    }

    if (preRef.current) preRef.current.textContent = buildFrame(0)

    let x = window.innerWidth
    let trainPx = 3500
    let rafId: number
    let tick = 0

    // measure actual rendered width after first paint
    rafId = requestAnimationFrame(() => {
      trainPx = (preRef.current?.scrollWidth ?? 3500) + 200

      const animate = () => {
        x -= 8
        tick++
        if (wrapRef.current) wrapRef.current.style.transform = `translateX(${x}px)`
        if (tick % 3 === 0 && preRef.current) preRef.current.textContent = buildFrame(tick)
        if (x < -trainPx) { onDoneRef.current(); return }
        rafId = requestAnimationFrame(animate)
      }
      animate()
    })

    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden flex items-center">
      <div ref={wrapRef}>
        <pre ref={preRef} className="font-mono text-lg leading-snug text-green-400" />
      </div>
    </div>
  )
}
