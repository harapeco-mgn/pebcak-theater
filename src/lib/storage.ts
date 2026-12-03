// 設定（演出モード・フォントサイズ・表示言語）と実績の解除状況をブラウザの localStorage に保存・復元する。
// localStorage は使えないことがある（サーバ・プライベートモード・容量超過・Cookie を禁止したときに
// window.localStorage の getter 自体が例外を投げるブラウザ）。どの場合も例外を外に出さず、
// 読めなければ undefined（＝呼び出し側の既定値）、書けなければ false を返す。

/** 保存キーの名前空間。同じオリジンの他のアプリのキーとぶつからないようにする */
const KEY_PREFIX = 'pebcak-theater:'

export const SETTING_KEYS = {
  mode: `${KEY_PREFIX}mode`,
  fontSize: `${KEY_PREFIX}fontSize`,
  /** 表示言語（ja / en）。中身は i18n.ts の Lang */
  lang: `${KEY_PREFIX}lang`,
  /** 実績（解除済みの id と日時・体験したモード）の JSON。中身は achievements.ts */
  achievements: `${KEY_PREFIX}achievements`,
} as const

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage ?? null
  } catch {
    return null
  }
}

/**
 * 保存値を読む。保存値が無い・読めない・parse が undefined を返した（不正な値）ときは undefined。
 * parse には保存されている文字列そのままを渡す（改ざんされた値も来るので、parse 側で必ず検証する）
 */
export function readSetting<T>(key: string, parse: (raw: string) => T | undefined): T | undefined {
  try {
    const raw = getStorage()?.getItem(key)
    return raw == null ? undefined : parse(raw)
  } catch {
    return undefined
  }
}

/** 値を保存する。保存できたら true（使えない・容量超過などで失敗したら false。画面の動作は変えない） */
export function writeSetting(key: string, value: string): boolean {
  try {
    const storage = getStorage()
    if (!storage) return false
    storage.setItem(key, value)
    return true
  } catch {
    return false
  }
}
