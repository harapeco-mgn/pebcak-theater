import { useEffect, useSyncExternalStore } from 'react'
import { readSetting, writeSetting, SETTING_KEYS } from '@/lib/storage'
import { DEFAULT_LANG, LANGS, LANG_NAMES, MESSAGES, parseLang, type Lang, type Messages } from '@/lib/i18n'
import type { CommandResult } from '@/lib/commands'

// 表示言語（`lang en` / `lang ja`）。辞書は i18n.ts、ここは現在の言語のストアと lang コマンド。
//
// ── 現在の言語（themeMode.ts のモード・fontSize.ts と同じ形のストア） ──────────
// クライアントで最初に読んだときに保存値（pebcak-theater:lang）を同期的に復元する。サーバでは常に ja（getServerSnapshot も ja）。
// 起動画面（page.tsx）はサーバでも描画されるが、サーバの HTML に出るのはブートログの空の枠だけで、
// 文言を使うスプラッシュはブートログが終わってから（ハイドレーションの後に）クライアントで初めて描く。
// そのため保存値が en でも、ハイドレーションの不一致も、日本語で描いてから英語に変わるちらつきも起きない。
// FourPane 以下は Enter の後にクライアントだけでマウントされるので、最初の描画から保存した言語で出る。
// null は「まだ保存値を読んでいない」。他のタブで変えても追従しない（mode・font と同じ）
let currentLang: Lang | null = null
const listeners = new Set<() => void>()

export function getLang(): Lang {
  if (currentLang === null) {
    if (typeof window === 'undefined') return DEFAULT_LANG
    currentLang = readSetting(SETTING_KEYS.lang, parseLang) ?? DEFAULT_LANG
  }
  return currentLang
}

/** 言語を切り替えて保存する（ja に戻したときも保存する）。保存できなくても切り替えはする */
export function setLang(lang: Lang): void {
  if (lang === getLang()) return
  currentLang = lang
  writeSetting(SETTING_KEYS.lang, lang)
  listeners.forEach(l => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => DEFAULT_LANG)
}

/** 今の言語の辞書（コマンドの処理など、描画の外で使う） */
export function messages(): Messages {
  return MESSAGES[getLang()]
}

/** 今の言語の辞書（コンポーネント用。言語が変わると描き直す） */
export function useMessages(): Messages {
  return MESSAGES[useLang()]
}

/**
 * <html lang> を今の言語に合わせる（スクリーンリーダーの読み方のため）。サーバの HTML は ja のまま（layout.tsx）。
 * ja のまま（既定）なら触らない
 */
export function useDocumentLang(): void {
  const lang = useLang()
  useEffect(() => {
    if (document.documentElement.lang !== lang) document.documentElement.lang = lang
  }, [lang])
}

// ── lang コマンド ─────────────────────────────────────────
function langList(): string[] {
  const current = getLang()
  return LANGS.map(l => `  ${l === current ? '*' : ' '} ${l} — ${LANG_NAMES[l]}`)
}

/**
 * `lang` / `lang <ja|en>` を処理する。lang コマンドでなければ null を返す（mode・font と同じ経路）。
 * 切り替えたときの出力は切り替えた後の言語で出す。出力済みの行は訳し直さない（履歴として元の言語のまま残す）
 */
export function runLangCommand(cmd: string): CommandResult | null {
  const [head, arg, ...rest] = cmd.trim().toLowerCase().split(/\s+/)
  if (head !== 'lang') return null

  if (!arg) {
    const m = messages()
    return { lines: [m.lang.current(getLang()), ...langList(), m.lang.usage] }
  }
  const lang = rest.length === 0 ? parseLang(arg) : undefined
  if (!lang) {
    const m = messages()
    return { lines: [m.lang.unknown([arg, ...rest].join(' ')), ...langList(), m.lang.usage] }
  }
  if (lang === getLang()) return { lines: [MESSAGES[lang].lang.already] }
  setLang(lang)
  return { lines: [MESSAGES[lang].lang.switched] }
}
