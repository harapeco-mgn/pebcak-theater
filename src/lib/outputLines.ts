// シェルの出力欄（GraphPane）の行。
// 出力欄は aria-live（role="log"）なので、追加された行だけがスクリーンリーダーに読まれるよう、
// 各行に変わらない id を持たせて React の key にする。index を key にすると、古い行を捨てた
// （slice した）ときに全行の文字が入れ替わり、出力欄全体が読み直される

export type OutputLine = { id: number; text: string }

/** 文字列の配列から出力行を作る（id は 0 から） */
export function toOutputLines(texts: string[]): OutputLine[] {
  return texts.map((text, id) => ({ id, text }))
}

/**
 * prev の末尾 keep 行を残し、texts を追記した新しい配列を返す。
 * 新しい行の id は prev の最後の id の続き（prev が空なら 0 から）
 */
export function appendLines(prev: OutputLine[], keep: number, texts: string[]): OutputLine[] {
  const start = prev.length > 0 ? prev[prev.length - 1].id + 1 : 0
  return [...prev.slice(-keep), ...texts.map((text, i) => ({ id: start + i, text }))]
}
