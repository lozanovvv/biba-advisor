// by lozanovvv_
import { ArrowUpRight, Copy, Heart, ListChecks, Plus, Settings, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ServerPicker from '../components/ServerPicker'
import { Field, Modal, toast } from '../components/ui'
import { FACTIONS } from '../data/factions'
import type { LawArticle, LawCode, LawPart, MemoBlock } from '../data/types'
import { articleRef, useServer } from '../lib/laws'
import { score, tokens } from '../lib/search'
import { copyText, uid, useStored } from '../lib/storage'

type MemoSettings = { faction: string; codes: string[] | null; blocks: string[] | null }
const DEFAULT_SETTINGS: MemoSettings = { faction: 'police', codes: null, blocks: null }

export default function MemoPage() {
  // by lozanovvv_
  const { pack } = useServer()
  const [settings, setSettings] = useStored<MemoSettings>(`memo-settings:${pack.id}`, DEFAULT_SETTINGS)
  const [favs, setFavs] = useStored<string[]>(`memo-favs:${pack.id}`, [])
  const [custom, setCustom] = useStored<MemoBlock[]>(`memo-custom:${pack.id}`, [])
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'all' | 'fav'>('all')
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [editBlock, setEditBlock] = useState<MemoBlock | null>(null)
  // by lozanovvv_
  const faction = FACTIONS.find((f) => f.id === settings.faction) ?? FACTIONS[0]
  const columns: LawCode[] = useMemo(() => {
    if (settings.codes) return settings.codes.map((id) => pack.codes.find((c) => c.id === id)).filter(Boolean) as LawCode[]
    return faction.kinds.map((k) => pack.codes.find((c) => c.kind === k)).filter(Boolean) as LawCode[]
  }, [pack, settings.codes, faction])

  const allBlocks = [...(pack.memo ?? []), ...custom]
  const blocks = settings.blocks
    ? allBlocks.filter((b) => settings.blocks!.includes(b.id) || custom.includes(b))
    : faction.memo.length
      ? allBlocks.filter((b) => faction.memo.includes(b.id) || custom.includes(b))
      : allBlocks

  const qt = tokens(q)
  const key = (c: LawCode, a: LawArticle, p?: LawPart) => `${c.id}:${a.num}${p ? ':' + p.num : ''}`
  const visible = (c: LawCode, a: LawArticle, p?: LawPart) => {
    // by lozanovvv_
    if (tab === 'fav' && !favs.includes(key(c, a, p)) && !(p == null && a.parts?.some((x) => favs.includes(key(c, a, x))))) return false
    if (!qt.length) return true
    return score(`${a.num} ${a.title} ${a.text ?? ''} ${a.punishment ?? ''} ${p?.title ?? ''} ${p?.text ?? ''} ${p?.punishment ?? ''}`, qt) > 0
  }
  // by lozanovvv_
  const toggleFav = (k: string) => setFavs((f) => (f.includes(k) ? f.filter((x) => x !== k) : [...f, k]))
  const copy = async (c: LawCode, a: LawArticle, p?: LawPart) => {
    const text = `${articleRef(c, a, p)} — ${p?.title ?? a.title}${p?.punishment ?? a.punishment ? ` (${p?.punishment ?? a.punishment})` : ''}`
    toast((await copyText(text)) ? 'Скопировано в буфер' : 'Не удалось скопировать')
  }

  // a plain render function (not a component) so rows keep their DOM between renders
  const row = ({ c, a, p, sub }: { c: LawCode; a: LawArticle; p?: LawPart; sub?: boolean }) => {
    const k = key(c, a, p)
    const pun = p ? p.punishment : a.punishment
    const title = p?.title ?? (p ? p.text : a.title)
    const body = p ? (p.title ? p.text : undefined) : a.text
    const isOpen = openKey === k
    const toggle = () => setOpenKey(isOpen ? null : k)
    // by lozanovvv_
    return (
      <div key={k} className={'memo-art' + (sub ? ' sub' : '') + (isOpen ? ' open' : '')} role="button" tabIndex={0} aria-expanded={isOpen} onClick={toggle} onKeyDown={(e) => e.key === 'Enter' && toggle()}>
        <span className="n">{a.num}{p ? ` ч.${p.num}` : ''}</span>
        <span>
          <div className="t">{title}</div>
          {pun && <div className="p">{pun}</div>}
        </span>
        <button className={'fav-btn' + (favs.includes(k) ? ' on' : '')} title="В избранное" onClick={(e) => { e.stopPropagation(); toggleFav(k) }}>
          <Heart size={15} fill={favs.includes(k) ? 'currentColor' : 'none'} />
        </button>
        {/* by lozanovvv_ */}
        <div className="memo-more">
          <div>
            {body && <p>{body}</p>}
            {a.note && !p && <p className="faint">{a.note}</p>}
            <button className="btn sm" tabIndex={isOpen ? 0 : -1} onClick={(e) => { e.stopPropagation(); copy(c, a, p) }}><Copy size={13} /> Скопировать</button>
          </div>
        </div>
      </div>
    )
  }
  // by lozanovvv_
  return (
    <main className="page full" style={{ paddingTop: 80 }}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div className="page-head">
          <span>Памятка фракции <b style={{ color: 'var(--text)' }}>{faction.name}</b> · <ServerPicker /></span>
          <button className="btn ghost sm" onClick={() => setShowSettings(true)}>Настройки <Settings size={14} /></button>
        </div>
        <input className="input" style={{ height: 52, borderRadius: 12, background: 'var(--card)' }} placeholder="Поиск по памятке…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="segmented slide" style={{ marginTop: 10, ['--seg-i' as string]: tab === 'all' ? 0 : 1, ['--seg-n' as string]: 2 }}>
          <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}><ListChecks size={15} /> Все статьи</button>
          <button className={tab === 'fav' ? 'on' : ''} onClick={() => setTab('fav')}><Heart size={15} /> Избранные {favs.length ? `· ${favs.length}` : ''}</button>
        </div>
      </div>

      <div className="memo-grid">
        {columns.map((c) => (
          <section key={c.id} className="memo-col">
            <h2><Link to={`/laws/${c.id}`}>{c.title} <ArrowUpRight size={13} className="faint" /></Link></h2>
            {c.articles.map((a) => {
              // by lozanovvv_
              if (!a.parts?.length) return visible(c, a) ? row({ c, a }) : null
              const parts = a.parts.filter((p) => visible(c, a, p))
              if (!parts.length) return null
              // by lozanovvv_
              return (
                <div key={a.num}>
                  <div className="memo-art" style={{ cursor: 'default', gridTemplateColumns: 'auto 1fr' }}>
                    <span className="n">{a.num}</span>
                    <span className="t">{a.title}</span>
                  </div>
                  {parts.map((p) => row({ c, a, p, sub: true }))}
                </div>
              )
            })}
          </section>
        ))}

        <section className="memo-col">
          <h2>Процедуры</h2>
          {blocks.map((b) => (
            <div key={b.id} className="card memo-block">
              <div className="row" style={{ justifyContent: 'center' }}>
                <h3 style={{ marginBottom: 0 }}>{b.title}</h3>
                {custom.includes(b) && <button className="btn ghost sm" onClick={() => setEditBlock(b)}>изм.</button>}
              </div>
              <ol style={{ marginTop: 10 }}>
                {b.items.map((it, i) => (
                  <li key={i} style={{ cursor: 'pointer' }} onClick={async () => toast((await copyText(it)) ? 'Строка скопирована' : 'Не удалось скопировать')}>{it}</li>
                ))}
              </ol>
            </div>
          ))}
          <button className="btn" style={{ width: '100%' }} onClick={() => setEditBlock({ id: uid('memo-'), title: '', items: [] })}><Plus size={15} /> Свой блок</button>
        </section>
      </div>
      {/* by lozanovvv_ */}
      {showSettings && (
        <Modal title="Настройки памятки" sub={`Сервер: ${pack.name}`} onClose={() => setShowSettings(false)}
          foot={<>
            <button className="btn" onClick={() => setSettings({ ...DEFAULT_SETTINGS, faction: settings.faction })}>Сбросить столбцы</button>
            <button className="btn primary" onClick={() => setShowSettings(false)}>Готово</button>
          </>}>
          <Field label="Фракция" hint="Определяет, какие кодексы и процедуры показать по умолчанию">
            <div className="chips">
              {FACTIONS.map((f) => (
                <button key={f.id} className={'chip' + (f.id === faction.id ? ' on' : '')} onClick={() => setSettings({ faction: f.id, codes: null, blocks: null })}>{f.name}</button>
              ))}
            </div>
          </Field>
          <Field label="Кодексы в столбцах">
            <div className="chips">
              {pack.codes.map((c) => {
                // by lozanovvv_
                const on = columns.includes(c)
                const ids = columns.map((x) => x.id)
                return <button key={c.id} className={'chip' + (on ? ' on' : '')} onClick={() => setSettings({ ...settings, codes: on ? ids.filter((x) => x !== c.id) : [...ids, c.id] })}>{c.short ?? c.title}</button>
              })}
            </div>
          </Field>
          {/* by lozanovvv_ */}
          <Field label="Процедуры">
            <div className="chips">
              {(pack.memo ?? []).map((b) => {
                const on = blocks.includes(b)
                const ids = blocks.filter((x) => !custom.includes(x)).map((x) => x.id)
                return <button key={b.id} className={'chip' + (on ? ' on' : '')} onClick={() => setSettings({ ...settings, blocks: on ? ids.filter((x) => x !== b.id) : [...ids, b.id] })}>{b.title}</button>
              })}
            </div>
          </Field>
        </Modal>
      )}

      {editBlock && (
        <BlockModal block={editBlock} onClose={() => setEditBlock(null)}
          onDelete={() => { setCustom((c) => c.filter((x) => x.id !== editBlock.id)); setEditBlock(null) }}
          onSave={(b) => { setCustom((c) => [...c.filter((x) => x.id !== b.id), b]); setEditBlock(null) }} />
      )}
    </main>
  )
}
// by lozanovvv_
function BlockModal(props: { block: MemoBlock; onClose: () => void; onSave: (b: MemoBlock) => void; onDelete: () => void }) {
  const [title, setTitle] = useState(props.block.title)
  const [text, setText] = useState(props.block.items.join('\n'))
  const items = text.split('\n').map((s) => s.trim()).filter(Boolean)
  return (
    <Modal title={props.block.title ? 'Изменить блок' : 'Новый блок памятки'} onClose={props.onClose}
      foot={<>
        {props.block.title && <button className="btn danger" onClick={props.onDelete}><Trash2 size={14} /> Удалить</button>}
        <span className="grow" />
        <button className="btn" onClick={props.onClose}>Отмена</button>
        <button className="btn primary" disabled={!title.trim() || !items.length} onClick={() => props.onSave({ ...props.block, title: title.trim(), items })}>Сохранить</button>
      </>}>
      <Field label="Заголовок"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Порядок обыска" autoFocus /></Field>
      <Field label="Пункты" hint="Каждый пункт с новой строки. Нажатие на пункт в памятке копирует его">
        <textarea className="textarea" style={{ minHeight: 180 }} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
    </Modal>
  )
}
