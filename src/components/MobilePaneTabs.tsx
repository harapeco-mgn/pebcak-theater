'use client'

import { useState } from 'react'
import CodePane from './panes/CodePane'
import LogPane from './panes/LogPane'
import MatrixPane from './panes/MatrixPane'
import { COMPACT_HEIGHT, useVisualViewport } from '@/lib/viewport'
import { useMessages } from '@/lib/lang'

// 幅 640px 未満の 1 カラム表示で、シェル（GraphPane）の上に置く小さな表示枠。
// コード・ログ・matrix のうち 1 つをタブで選んで出す。選択中のタブをもう一度押すと枠を畳み、シェルだけにする。
// ソフトキーボード表示中など見えている高さが COMPACT_HEIGHT 未満のときは、タブごと隠してシェルに場所を譲る
// （隠すのは中身だけ。外枠まで display: none にすると、FourPane のグリッドでシェルが 1 行目（auto）に入って縮む）。
// タブのボタンは入力欄からフォーカスを奪わない（tabIndex={-1} と mousedown の preventDefault）。
// 入力欄にフォーカスが無いときに押しても、入力欄へフォーカスを移さない（ソフトキーボードを勝手に出さない）

const TABS = [
  { id: 'log', label: 'log' },
  { id: 'code', label: 'code' },
  { id: 'matrix', label: 'matrix' },
] as const

type TabId = (typeof TABS)[number]['id']

export default function MobilePaneTabs() {
  const [tab, setTab] = useState<TabId | null>('log')
  const viewport = useVisualViewport()
  const m = useMessages()
  const compact = viewport !== null && viewport.height < COMPACT_HEIGHT
  // 選んでいる表示枠のクラス。それ以外（と compact の間）は隠す
  const panel = (id: TabId) => (tab === id && !compact ? 'grid grid-cols-1 grid-rows-1 h-36' : 'hidden')

  return (
    <div className={compact ? '' : 'flex flex-col min-h-0 border-b border-green-900'} data-mobile-tabs="">
      <div className={compact ? 'hidden' : 'flex items-center gap-1 px-2 py-1 font-mono text-[10px] bg-black flex-shrink-0'}>
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            tabIndex={-1}
            aria-pressed={tab === t.id}
            onMouseDown={e => e.preventDefault()}
            onClick={() => setTab(cur => (cur === t.id ? null : t.id))}
            className={
              tab === t.id
                ? 'px-2 py-0.5 border border-green-500 bg-green-950/60 text-green-300 touch-manipulation'
                : 'px-2 py-0.5 border border-green-900 text-green-700 touch-manipulation'
            }
          >
            {t.label}
          </button>
        ))}
        <span className="ml-auto text-green-800">{tab ? m.mobileTabs.foldHint : m.mobileTabs.showHint}</span>
      </div>
      {/* ログとコードは隠している間も動かし続ける（ログの流れ・mode 切替の区切り線を保つ）。
          matrix の canvas は表示した時点の大きさで描くので、選んだときにだけ作る */}
      <div className={panel('log')} data-tab-panel="log">
        <LogPane />
      </div>
      <div className={panel('code')} data-tab-panel="code">
        <CodePane />
      </div>
      {tab === 'matrix' && (
        <div className={panel('matrix')} data-tab-panel="matrix">
          <MatrixPane />
        </div>
      )}
    </div>
  )
}
