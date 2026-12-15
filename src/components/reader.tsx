// by lozanovvv_
import { Copy } from 'lucide-react'
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import type { LawArticle, LawCode, LawPart } from '../data/types'
import { articleRef } from '../lib/laws'
import { copyText } from '../lib/storage'
import { tokens } from '../lib/search'
import { toast } from './ui'

/** Builds one regexp that finds every word starting with a query stem. */
function matcher(q: string) {
  // by lozanovvv_
  const stems = tokens(q).filter((t) => t.length >= 2)
  if (!stems.length) return null
  const esc = stems.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/е/g, '[её]'))
  return new RegExp(`(${esc.join('|')})[а-яёa-z0-9]*`, 'gi')
}

/** Text with the query words marked. */
export function Hl({ text, q }: { text?: string; q: string }) {
  const re = useMemo(() => matcher(q), [q])
  if (!text) return null
  if (!re) return <>{text}</>
  const out: ReactNode[] = []
  let last = 0
  // by lozanovvv_
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0
    if (i > last) out.push(text.slice(last, i))
    out.push(<mark key={i}>{m[0]}</mark>)
    last = i + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return <>{out}</>
}
// by lozanovvv_
/**
 * Fades the top/bottom edge of a scroll box only when there is more content
 * that way. Sets --fade-top / --fade-bottom on the element.
 */
export function useScrollFade<T extends HTMLElement>(ref: RefObject<T | null>, deps: unknown[] = []) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const upd = () => {
      // by lozanovvv_
      const top = el.scrollTop > 2
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 2
      el.style.setProperty('--fade-top', top ? '36px' : '0px')
      el.style.setProperty('--fade-bottom', bottom ? '36px' : '0px')
    }
    upd()
    el.addEventListener('scroll', upd, { passive: true })
    const ro = new ResizeObserver(upd)
    ro.observe(el)
    return () => {
      // by lozanovvv_
      el.removeEventListener('scroll', upd)
      ro.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
// by lozanovvv_
type ReaderProps = {
  code: LawCode
  q?: string
  /** article number to scroll to and flash */
  target?: string
  /** scroll container; the window when absent */
  scroller?: RefObject<HTMLElement | null>
  /** changes on every pick so the same article can flash again */
  pulse?: number
}

/** All articles of one code, with copy buttons and optional highlighting. */
export function CodeReader({ code, q = '', target, scroller, pulse }: ReaderProps) {
  // by lozanovvv_
  const root = useRef<HTMLDivElement>(null)
  // by lozanovvv_
  useEffect(() => {
    if (!target) return
    // next frame: the parent's scroll box ref is attached after our effects run
    const timer = setTimeout(() => {
      const el = root.current?.querySelector<HTMLElement>(`#a-${CSS.escape(target)}`)
      if (!el) return
      const box = scroller?.current
      if (box) {
        const head = box.querySelector<HTMLElement>('.laws-preview-head')?.offsetHeight ?? 0
        const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - head - 8
        box.scrollTo({ top, behavior: 'smooth' })
      } else if (!scroller) {
        // by lozanovvv_
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      root.current?.querySelectorAll('article.flash').forEach((x) => x.classList.remove('flash'))
      void el.offsetWidth // restart the animation
      el.classList.add('flash')
    })
    return () => clearTimeout(timer)
  }, [target, code.id, pulse, scroller])

  const copy = async (a: LawArticle, p?: LawPart) => {
    // by lozanovvv_
    const text = `${articleRef(code, a, p)} — ${p?.title ?? a.title}`
    toast((await copyText(text)) ? 'Скопировано: ' + text : 'Не удалось скопировать')
  }
  // by lozanovvv_
  const chapterAt = (num: string) => code.chapters?.find((ch) => ch.from === num)

  return (
    <div className="law-reader stack" ref={root}>
      {code.articles.map((a) => (
        <div key={a.num} className="stack" style={{ gap: 8 }}>
          {chapterAt(a.num) && <h2 style={{ marginTop: 12 }}>{chapterAt(a.num)!.title}</h2>}
          <article id={`a-${a.num}`}>
            <div className="row">
              {/* by lozanovvv_ */}
              <h3 className="grow">Статья {a.num}. <Hl text={a.title} q={q} /></h3>
              <button className="btn ghost sm icon" title="Скопировать ссылку" onClick={() => copy(a)}><Copy size={14} /></button>
            </div>
            {a.text && <p style={{ margin: '6px 0 0' }}><Hl text={a.text} q={q} /></p>}
            {a.punishment && <div className="punish" style={{ marginTop: 6 }}><Hl text={a.punishment} q={q} /></div>}
            {a.parts?.map((p) => (
              <div key={p.num} className="part">
                <div className="row">
                  <b className="grow">ч. {p.num}{p.title ? ' — ' : ''}<Hl text={p.title} q={q} /></b>
                  <button className="btn ghost sm icon" title="Скопировать" onClick={() => copy(a, p)}><Copy size={13} /></button>
                </div>
                {/* by lozanovvv_ */}
                {p.text && <div><Hl text={p.text} q={q} /></div>}
                {p.punishment && <div className="punish"><Hl text={p.punishment} q={q} /></div>}
              </div>
            ))}
            {a.note && <p className="small muted">{a.note}</p>}
          </article>
        </div>
      ))}
    </div>
  )
}
