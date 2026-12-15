import { useCallback, useSyncExternalStore } from 'react'

const PREFIX = 'biba:'
const listeners = new Map<string, Set<() => void>>()
const cache = new Map<string, unknown>()

function emit(key: string) {
  listeners.get(key)?.forEach((fn) => fn())
}

export function readStored<T>(key: string, fallback: T): T {
  // by lozanovvv_
  if (cache.has(key)) return cache.get(key) as T
  let value = fallback
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw != null) value = JSON.parse(raw) as T
  } catch {
    value = fallback
  }
  cache.set(key, value)
  return value
}

export function writeStored<T>(key: string, value: T) {
  // by lozanovvv_
  cache.set(key, value)
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // quota exceeded or private mode: keep the in-memory value
  }
  emit(key)
}

function subscribe(key: string, fn: () => void) {
  // by lozanovvv_
  if (!listeners.has(key)) listeners.set(key, new Set())
  listeners.get(key)!.add(fn)
  return () => listeners.get(key)!.delete(fn)
}

/** useState that persists to localStorage and syncs between components. */
export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    (fn) => subscribe(key, fn),
    () => readStored(key, fallback),
  )
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      // by lozanovvv_
      const prev = readStored(key, fallback)
      const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next
      writeStored(key, v)
    },
    // fallback is intentionally not a dependency: it only seeds the first read
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  return [value, set] as const
}

/** Dump every key of the app (for backup / moving to another browser). */
export function exportAll(): Record<string, unknown> {
  // by lozanovvv_
  const out: Record<string, unknown> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k) || 'null')
  }
  return out
}

export function importAll(data: Record<string, unknown>) {
  for (const [k, v] of Object.entries(data)) writeStored(k, v)
}

export function uid(prefix = '') {
  // by lozanovvv_
  return prefix + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
}

export function downloadJson(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function pickJsonFile(): Promise<unknown> {
  // by lozanovvv_
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return reject(new Error('no file'))
      file.text().then((t) => resolve(JSON.parse(t)), reject)
    }
    input.click()
  })
}

export async function copyText(text: string) {
  // by lozanovvv_
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
