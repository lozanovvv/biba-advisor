// by lozanovvv_
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { CodeReader, useScrollFade } from '../components/reader'
import { useServer } from '../lib/laws'

export default function LawCodePage() {
  // by lozanovvv_
  const { codeId } = useParams()
  const { pack } = useServer()
  const loc = useLocation()
  const [params] = useSearchParams()
  const code = pack.codes.find((c) => c.id === codeId)
  const toc = useRef<HTMLElement>(null)
  useScrollFade(toc, [codeId])

  const target = decodeURIComponent(loc.hash.replace('#', '')).replace(/^a-/, '') || undefined
  useEffect(() => {
    // by lozanovvv_
    if (!target) window.scrollTo(0, 0)
  }, [target, codeId])
  // by lozanovvv_
  if (!code) {
    return (
      <main className="page">
        <p className="muted">Кодекс не найден на сервере «{pack.name}».</p>
        <Link to="/laws" className="btn">К законам</Link>
      </main>
    )
  }
  // by lozanovvv_
  return (
    <main className="page wide">
      <Link to="/laws" className="btn ghost sm" style={{ marginBottom: 12 }}><ArrowLeft size={14} /> Все законы</Link>
      <h1 style={{ marginBottom: 20 }}>{code.title}</h1>
      <div className="two-col">
        <nav className="law-toc fade-edges" ref={toc}>
          {code.articles.map((a) => (
            <a key={a.num} href={`#/laws/${code.id}#a-${a.num}`} onClick={(e) => {
              e.preventDefault()
              document.getElementById(`a-${a.num}`)?.scrollIntoView({ behavior: 'smooth' })
            }}>
              {/* by lozanovvv_ */}
              {a.num}. {a.title}
            </a>
          ))}
        </nav>
        <CodeReader code={code} q={params.get('q') ?? ''} target={target} />
      </div>
    </main>
  )
}
