// by lozanovvv_
import type { Question } from './store'

/** Everything the public form page needs, packed into the link itself (no server). */
export type FormPayload = { t: string; n: string; q: Question[]; w?: string; f?: boolean }

export function encodeForm(p: FormPayload) {
  const bytes = new TextEncoder().encode(JSON.stringify(p))
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
// by lozanovvv_
export function decodeForm(s: string): FormPayload | null {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as FormPayload
  } catch {
    return null
  }
}

export function formUrl(p: FormPayload) {
  // by lozanovvv_
  return `${location.origin}${location.pathname}#/form/${encodeForm(p)}`
}
