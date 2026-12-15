// by lozanovvv_
import { ArrowUpRight, FileText, History, Search } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CodeReader, Hl, useScrollFade } from '../components/reader'
import ServerPicker from '../components/ServerPicker'
import { Modal } from '../components/ui'
import { punishmentSummary, searchPack, useServer } from '../lib/laws'

const EXAMPLES = ['Основания для задержания', 'превышение полномочий', 'кража', '10 ч.2', 'штраф']
const pickExample = () => EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]

export default function LawsPage() {
  // by lozanovvv_
  const { pack } = useServer()
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const q = params.get('q') ?? ''
  const [showLog, setShowLog] = useState(false)
  const hits = useMemo(() => searchPack(pack, q), [pack, q])
  const [placeholder] = useState(pickExample)
  // which hit is open in the reader; resets when the query changes
  const [pick, setPick] = useState({ q: '', i: 0, n: 0 })
  const sel = pick.q === q ? pick.i : 0
  const cur = hits[sel] ?? hits[0]
  // by lozanovvv_
  const hitsBox = useRef<HTMLDivElement>(null)
  const preview = useRef<HTMLElement>(null)
  useScrollFade(hitsBox, [q, hits.length])
  useScrollFade(preview, [cur?.code.id])

  // memo blocks also searchable: "Порядок задержания" etc.
  const memoHits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 3) return []
    return (pack.memo ?? []).filter((m) => m.title.toLowerCase().includes(s) || m.items.some((i) => i.toLowerCase().includes(s)))
  }, [pack, q])
  // by lozanovvv_
  const open = (i: number) => {
    const h = hits[i]
    if (window.matchMedia('(max-width: 1000px)').matches) {
      nav(`/laws/${h.code.id}?q=${encodeURIComponent(q)}#a-${h.article.num}`)
      return
    }
    setPick((p) => ({ q, i, n: p.n + 1 }))
  }

  const searching = !!q
  return (
    <main className={'page laws' + (searching ? ' searching' : '')}>
      <div className="laws-left">
        <div className="page-head">
          <span>Поиск по законам <ServerPicker /></span>
          {/* by lozanovvv_ */}
          <button className="btn ghost sm" onClick={() => setShowLog(true)}>История изменений <History size={14} /></button>
        </div>
        <div className="search">
          <Search size={17} />
          <input
            className="input"
            autoFocus
            value={q}
            placeholder={placeholder}
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
          />
        </div>
        {/* by lozanovvv_ */}
        {searching ? (
          <div className="list laws-hits fade-edges" ref={hitsBox}>
            {memoHits.map((m) => (
              <Link key={m.id} to="/memo" className="hit">
                <div className="code">Памятка</div>
                <div className="num"><Hl text={m.title} q={q} /></div>
                <ol className="muted small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                  {m.items.map((i, k) => <li key={k}><Hl text={i} q={q} /></li>)}
                </ol>
              </Link>
            ))}
            {/* by lozanovvv_ */}
            {hits.map((h, i) => (
              <button key={i} className={'hit' + (cur === h ? ' on' : '')} onClick={() => open(i)}>
                <div className="code">{h.code.title}</div>
                <div className="num">{h.article.num}{h.part ? ` ч. ${h.part.num}` : ''}</div>
                <div><Hl text={h.part?.title ?? h.article.title} q={q} /></div>
                {h.part?.text && <div className="muted small"><Hl text={h.part.text} q={q} /></div>}
                <div className="punish">{h.part?.punishment ?? punishmentSummary(h.article)}</div>
              </button>
            ))}
            {!hits.length && !memoHits.length && <p className="muted" style={{ textAlign: 'center' }}>Ничего не найдено</p>}
          </div>
        ) : (
          <div className="list">
            {/* by lozanovvv_ */}
            {pack.codes.map((c) => (
              <Link key={c.id} to={`/laws/${c.id}`} className="list-item">
                <FileText size={16} /> {c.title}
                <span className="grow" />
                <span className="faint small">{c.articles.length} ст.</span>
              </Link>
            ))}
          </div>
        )}
      </div>
      {/* by lozanovvv_ */}
      {searching && cur && (
        <section className="laws-preview fade-edges" ref={preview} key={cur.code.id}>
          <div className="row laws-preview-head">
            <h2 className="grow">{cur.code.title}</h2>
            <Link className="btn ghost sm" to={`/laws/${cur.code.id}?q=${encodeURIComponent(q)}#a-${cur.article.num}`}>Открыть <ArrowUpRight size={14} /></Link>
          </div>
          <CodeReader code={cur.code} q={q} target={cur.article.num} scroller={preview} pulse={pick.n} />
        </section>
      )}
      {/* by lozanovvv_ */}
      {showLog && (
        <Modal title="История изменений" sub={pack.name} onClose={() => setShowLog(false)}>
          {(pack.changelog ?? []).length ? (
            pack.changelog!.map((c, i) => (
              <div key={i}>
                <div className="small muted">{c.date}</div>
                <div>{c.text}</div>
              </div>
            ))
          ) : (
            <p className="muted">Изменений пока нет.</p>
          )}
        </Modal>
      )}
    </main>
  )
}
