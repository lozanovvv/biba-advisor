// by lozanovvv_
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

let pushToast: ((text: string) => void) | null = null

/** Show a short message at the bottom of the screen. */
export function toast(text: string) {
  pushToast?.(text)
}

export function ToastHost() {
  // by lozanovvv_
  const [text, setText] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    let timer = 0
    let gone = 0
    pushToast = (t) => {
      setText(t)
      setLeaving(false)
      clearTimeout(timer)
      clearTimeout(gone)
      // slide out first, then unmount
      timer = window.setTimeout(() => setLeaving(true), 1800)
      gone = window.setTimeout(() => setText(null), 2050)
    }
    return () => {
      // by lozanovvv_
      pushToast = null
    }
  }, [])
  return text ? <div className={'toast' + (leaving ? ' leaving' : '')} key={text}>{text}</div> : null
}
// by lozanovvv_
export function Modal(props: { title: string; sub?: string; onClose: () => void; children: ReactNode; foot?: ReactNode; large?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && props.onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return createPortal(
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && props.onClose()}>
      <div className={'modal' + (props.large ? ' lg' : '')}>
        <h2>{props.title}</h2>
        {props.sub && <p className="muted" style={{ margin: '4px 0 18px' }}>{props.sub}</p>}
        <div className="stack" style={{ marginTop: props.sub ? 0 : 16 }}>{props.children}</div>
        {props.foot && <div className="modal-foot">{props.foot}</div>}
      </div>
    </div>,
    // by lozanovvv_
    document.body,
  )
}
// by lozanovvv_
export function Switch(props: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.on}
      aria-label={props.label}
      className={'switch' + (props.on ? ' on' : '')}
      onClick={() => props.onChange(!props.on)}
    />
  )
}

export function Field(props: { label: string; hint?: string; children: ReactNode }) {
  // by lozanovvv_
  return (
    <label className="field">
      <span className="label">{props.label}</span>
      {props.children}
      {props.hint && <div className="hint">{props.hint}</div>}
    </label>
  )
}
// by lozanovvv_
export function Empty(props: { icons?: ReactNode; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="card empty">
      {props.icons && <div className="icons">{props.icons}</div>}
      <h3>{props.title}</h3>
      {props.text && <p>{props.text}</p>}
      {props.children}
    </div>
  )
}

export function Logo({ size = 30 }: { size?: number }) {
  // by lozanovvv_
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="14" fill="var(--card-2)" stroke="var(--border-2)" />
      <path d="M18 14h17c7 0 11 4 11 9.5 0 3.6-2 6.3-5 7.5 3.9 1 6.5 4 6.5 8.4C47.5 46 43 50 35.5 50H18z" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="3" fill="var(--accent)" />
    </svg>
  )
}
// by lozanovvv_
const BULB_COLORS = ['#e05a5a', '#e7c873', '#4cc38a', '#5a8fe0', '#c9c9d1']

export function Garland() {
  const bulbs = Array.from({ length: 42 }, (_, i) => {
    const c = BULB_COLORS[i % BULB_COLORS.length]
    return <i key={i} style={{ background: c, boxShadow: `0 0 8px ${c}`, animationDelay: `${(i % 7) * 0.3}s` }} />
  })
  return <div className="garland" aria-hidden>{bulbs}</div>
}

export function Watermark() {
  return <div className="watermark">by lozanovvv_</div>
}
