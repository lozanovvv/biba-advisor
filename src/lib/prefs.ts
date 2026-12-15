// by lozanovvv_
import { useEffect } from 'react'
import { useStored } from './storage'

export type Prefs = {
  theme: 'dark' | 'light'
  garland: boolean
  nick: string
  position: string
}

const DEFAULT: Prefs = { theme: 'dark', garland: true, nick: 'Гость', position: '' }

export function usePrefs() {
  // by lozanovvv_
  const [prefs, setPrefs] = useStored<Prefs>('prefs', DEFAULT)
  const merged = { ...DEFAULT, ...prefs }
  const update = (patch: Partial<Prefs>) => setPrefs((p) => ({ ...DEFAULT, ...p, ...patch }))
  return [merged, update] as const
}
// by lozanovvv_
/** Applies the theme to <html data-theme>. */
export function useApplyTheme() {
  const [prefs] = usePrefs()
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
  }, [prefs.theme])
}
