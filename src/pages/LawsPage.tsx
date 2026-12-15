// by lozanovvv_
import { FileText, History, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ServerPicker from '../components/ServerPicker'
import { Modal } from '../components/ui'
import { punishmentSummary, searchPack, useServer } from '../lib/laws'

const EXAMPLES = ['Основания для задержания', 'превышение полномочий', 'кража', '10 ч.2', 'штраф']

export default function LawsPage() {
  // by lozanovvv_
  const { pack } = useServer()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [showLog, setShowLog] = useState(false)
  const hits = useMemo(() => searchPack(pack, q), [pack, q])
  const placeholder = useMemo(() => EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)], [])

  // memo blocks also searchable: "Порядок задержания" etc.
  const memoHits = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 3) return []
    return (pack.memo ?? []).filter((m) => m.title.toLowerCase().includes(s) || m.items.some((i) => i.toLowerCase().includes(s)))
  }, [pack, q])
  // by lozanovvv_
  return (
    <main className="page" style={{ paddingTop: 120 }}>
      <div className="page-head">
        <span>Поиск по законам <ServerPicker /></span>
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

      {q ? (
        <div className="list">
          {memoHits.map((m) => (
            <Link key={m.id} to="/memo" className="hit">
              <div className="code">Памятка</div>
              <div className="num">{m.title}</div>
              <ol className="muted small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {m.items.map((i, k) => <li key={k}>{i}</li>)}
              </ol>
            </Link>
          ))}
          {/* by lozanovvv_ */}
          {hits.map((h, i) => (
            <Link key={i} to={`/laws/${h.code.id}#a-${h.article.num}`} className="hit">
              <div className="code">{h.code.title}</div>
              <div className="num">{h.article.num}{h.part ? ` ч. ${h.part.num}` : ''}</div>
              <div>{h.part?.title ?? h.article.title}</div>
              {h.part?.text && <div className="muted small">{h.part.text}</div>}
              <div className="punish">{h.part?.punishment ?? punishmentSummary(h.article)}</div>
            </Link>
          ))}
          {!hits.length && !memoHits.length && <p className="muted" style={{ textAlign: 'center' }}>Ничего не найдено</p>}
        </div>
      ) : (
        <div className="list">
          {pack.codes.map((c) => (
            <Link key={c.id} to={`/laws/${c.id}`} className="list-item">
              <FileText size={16} /> {c.title}
              <span className="grow" />
              <span className="faint small">{c.articles.length} ст.</span>
            </Link>
          ))}
        </div>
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
