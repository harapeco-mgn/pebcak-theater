// シェルの出力欄のスクロール位置。
// 演出（coffee・deploy などのアニメーション）は流れてくる行を追いかけたいので常に末尾へ。
// それ以外（help・vim などの一括出力）は末尾に合わせるのが基本だが、出力が見える範囲より長いと
// 先頭（`$ <コマンド>` の行）が上に押し出されて読めなくなるので、そのときは先頭を上端に合わせる
// （続きはスクロールで読む）。スマホ（iPhone 13 の Safari で 390x664）では出力欄が 7 行ほどしか無い

export type OutputScroll = {
  /** 出力欄の見えている高さ（clientHeight） */
  viewportHeight: number
  /** 出力欄の中身全体の高さ（scrollHeight） */
  contentHeight: number
  /** 最新の `$ <コマンド>` 行の、中身の上端からの位置。その行が無ければ null */
  headTop: number | null
  /** 末尾を追いかける（演出中） */
  followTail: boolean
}

/** 出力欄に設定する scrollTop を返す */
export function outputScrollTop({ viewportHeight, contentHeight, headTop, followTail }: OutputScroll): number {
  const bottom = Math.max(0, contentHeight - viewportHeight)
  if (followTail || headTop === null) return bottom
  // 末尾に合わせても先頭が見えるなら末尾、見えなくなるなら先頭を上端に
  return Math.min(bottom, Math.max(0, headTop))
}

/**
 * 出力欄 box を、最新の出力が読める位置までスクロールする（DOM を測って outputScrollTop に渡す）。
 * `$ <コマンド>` の行には data-prompt 属性を付けておくこと（GraphPane）
 */
export function scrollToLatestOutput(box: HTMLElement, followTail: boolean): void {
  const heads = box.querySelectorAll<HTMLElement>('[data-prompt]')
  const head = heads.length > 0 ? heads[heads.length - 1] : null
  // 先頭行を上端に合わせたときも、1 行目と同じだけ上の余白（padding-top）を残す
  const headTop = head
    ? head.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop + box.scrollTop
      - parseFloat(getComputedStyle(box).paddingTop)
    : null
  box.scrollTop = outputScrollTop({
    viewportHeight: box.clientHeight,
    contentHeight: box.scrollHeight,
    headTop,
    followTail,
  })
}
