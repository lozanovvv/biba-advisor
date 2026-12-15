// by lozanovvv_
import { ArrowLeft, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { toast } from '../components/ui'
import { articleRef, useServer } from '../lib/laws'
import { copyText } from '../lib/storage'
import type { LawArticle, LawPart } from '../data/types'

export default function LawCodePage() {
  // by lozanovvv_
  const { codeId } = useParams()
  const { pack } = useServer()
  const loc = useLocation()
  const code = pack.codes.find((c) => c.id === codeId)
  const [flash, setFlash] = useState<string | null>(null)

  useEffect(() => {
    const id = decodeURIComponent(loc.hash.replace('#', ''))
    if (!id) return window.scrollTo(0, 0)
    // wait a frame so the articles are in the DOM
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    setFlash(id)
    const t = setTimeout(() => setFlash(null), 2000)
    return () => clearTimeout(t)
  }, [loc.hash, codeId])
  // by lozanovvv_
  if (!code) {
    return (
      <main className="page">
        <p className="muted">Кодекс не найден на сервере «{pack.name}».</p>
        <Link to="/laws" className="btn">К законам</Link>
      </main>
    )
  }

  const copy = async (a: LawArticle, p?: LawPart) => {
    // by lozanovvv_
    const text = `${articleRef(code, a, p)} — ${p?.title ?? a.title}`
    toast((await copyText(text)) ? 'Скопировано: ' + text : 'Не удалось скопировать')
  }

  const chapterAt = (num: string) => code.chapters?.find((ch) => ch.from === num)
  // by lozanovvv_
  return (
    <main className="page wide">
      <Link to="/laws" className="btn ghost sm" style={{ marginBottom: 12 }}><ArrowLeft size={14} /> Все законы</Link>
      <h1 style={{ marginBottom: 20 }}>{code.title}</h1>
      <div className="two-col">
        <nav className="law-toc">
          {code.articles.map((a) => (
            <a key={a.num} href={`#/laws/${code.id}#a-${a.num}`} onClick={(e) => {
              e.preventDefault()
              document.getElementById(`a-${a.num}`)?.scrollIntoView({ behavior: 'smooth' })
            }}>
              {a.num}. {a.title}
            </a>
          ))}
        </nav>
        <div className="law-reader stack">
          {code.articles.map((a) => (
            <div key={a.num} className="stack" style={{ gap: 8 }}>
              {chapterAt(a.num) && <h2 style={{ marginTop: 12 }}>{chapterAt(a.num)!.title}</h2>}
              {/* by lozanovvv_ */}
              <article id={`a-${a.num}`} className={flash === `a-${a.num}` ? 'flash' : ''}>
                <div className="row">
                  <h3 className="grow">Статья {a.num}. {a.title}</h3>
                  <button className="btn ghost sm icon" title="Скопировать ссылку" onClick={() => copy(a)}><Copy size={14} /></button>
                </div>
                {a.text && <p style={{ margin: '6px 0 0' }}>{a.text}</p>}
                {a.punishment && <div className="punish" style={{ marginTop: 6 }}>{a.punishment}</div>}
                {a.parts?.map((p) => (
                  <div key={p.num} className="part">
                    <div className="row">
                      <b className="grow">ч. {p.num}{p.title ? ` — ${p.title}` : ''}</b>
                      <button className="btn ghost sm icon" title="Скопировать" onClick={() => copy(a, p)}><Copy size={13} /></button>
                    </div>
                    {p.text && <div>{p.text}</div>}
                    {p.punishment && <div className="punish">{p.punishment}</div>}
                  </div>
                ))}
                {a.note && <p className="small muted">{a.note}</p>}
              </article>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

