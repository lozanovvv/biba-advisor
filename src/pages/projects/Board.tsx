// by lozanovvv_
import { Briefcase, FileText, Focus, Pencil, StickyNote, ZoomIn, ZoomOut } from 'lucide-react'
import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { uid } from '../../lib/storage'
import { usePrefs } from '../../lib/prefs'
import { newDoc, useProject, type CaseTemplate } from './store'
import { TemplateModal } from './Cases'

type Kind = 'doc' | 'note' | 'tpl'
type Drag = { kind: Kind; id: string; startX: number; startY: number; ox: number; oy: number; moved: boolean } | null
type Pan = { startX: number; startY: number; ox: number; oy: number } | null

/** Infinite canvas with documents, notes and case templates. */
export default function Board({ compact = false }: { compact?: boolean }) {
  // by lozanovvv_
  const { project, update } = useProject()
  const [prefs] = usePrefs()
  const nav = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ x: 0, y: 0, zoom: compact ? 0.45 : 1 })
  const [drag, setDrag] = useState<Drag>(null)
  const [pan, setPan] = useState<Pan>(null)
  const [live, setLive] = useState<{ id: string; x: number; y: number } | null>(null)
  const [editTpl, setEditTpl] = useState<CaseTemplate | null>(null)
  const [editing, setEditing] = useState(!compact)
  if (!project) return null
  // by lozanovvv_
  const items = [
    ...project.docs.map((d) => ({ kind: 'doc' as Kind, id: d.id, x: d.x, y: d.y, title: d.title, label: 'Документ' })),
    ...project.templates.map((t) => ({ kind: 'tpl' as Kind, id: t.id, x: t.x, y: t.y, title: t.title, label: 'Шаблон дела' })),
    ...project.notes.map((n) => ({ kind: 'note' as Kind, id: n.id, x: n.x, y: n.y, title: n.text, label: 'Заметка' })),
  ]

  /** Center of the visible area in board coordinates, for new items. */
  const center = () => {
    const r = ref.current?.getBoundingClientRect()
    const w = r?.width ?? 800
    const h = r?.height ?? 600
    return { x: Math.round((w / 2 - view.x) / view.zoom - 150 + Math.random() * 40), y: Math.round((h / 2 - view.y) / view.zoom - 50 + Math.random() * 40) }
  }

  const fit = () => {
    // by lozanovvv_
    const r = ref.current?.getBoundingClientRect()
    if (!r || !items.length) return setView({ x: 0, y: 0, zoom: 1 })
    const minX = Math.min(...items.map((i) => i.x)), maxX = Math.max(...items.map((i) => i.x + 300))
    const minY = Math.min(...items.map((i) => i.y)), maxY = Math.max(...items.map((i) => i.y + 110))
    const zoom = Math.min(1.2, Math.max(0.2, Math.min(r.width / (maxX - minX + 120), r.height / (maxY - minY + 160))))
    setView({ zoom, x: r.width / 2 - ((minX + maxX) / 2) * zoom, y: r.height / 2 - ((minY + maxY) / 2) * zoom })
  }
  // by lozanovvv_
  const move = (kind: Kind, id: string, x: number, y: number) =>
    update((p) => ({
      ...p,
      docs: kind === 'doc' ? p.docs.map((d) => (d.id === id ? { ...d, x, y } : d)) : p.docs,
      notes: kind === 'note' ? p.notes.map((n) => (n.id === id ? { ...n, x, y } : n)) : p.notes,
      templates: kind === 'tpl' ? p.templates.map((t) => (t.id === id ? { ...t, x, y } : t)) : p.templates,
    }))

  const onNodeDown = (e: RPointerEvent, kind: Kind, id: string, x: number, y: number) => {
    // by lozanovvv_
    if (!editing || (e.target as HTMLElement).closest('textarea,button')) return
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({ kind, id, startX: e.clientX, startY: e.clientY, ox: x, oy: y, moved: false })
  }

  const onMove = (e: RPointerEvent) => {
    if (drag) {
      const dx = (e.clientX - drag.startX) / view.zoom
      const dy = (e.clientY - drag.startY) / view.zoom
      if (!drag.moved && Math.hypot(dx, dy) > 4) setDrag({ ...drag, moved: true })
      setLive({ id: drag.id, x: Math.round(drag.ox + dx), y: Math.round(drag.oy + dy) })
    } else if (pan) {
      // by lozanovvv_
      setView((v) => ({ ...v, x: pan.ox + e.clientX - pan.startX, y: pan.oy + e.clientY - pan.startY }))
    }
  }
  // by lozanovvv_
  const onUp = () => {
    if (drag) {
      if (drag.moved && live) move(drag.kind, drag.id, live.x, live.y)
      else open(drag.kind, drag.id)
    }
    setDrag(null)
    setPan(null)
    setLive(null)
  }

  const open = (kind: Kind, id: string) => {
    // by lozanovvv_
    if (kind === 'doc') nav(`/p/${project.id}/doc/${id}`)
    if (kind === 'tpl') setEditTpl(project.templates.find((t) => t.id === id) ?? null)
  }

  const zoomBy = (k: number) => setView((v) => {
    const r = ref.current?.getBoundingClientRect()
    const cx = (r?.width ?? 0) / 2, cy = (r?.height ?? 0) / 2
    const zoom = Math.min(2, Math.max(0.2, v.zoom * k))
    return { zoom, x: cx - ((cx - v.x) / v.zoom) * zoom, y: cy - ((cy - v.y) / v.zoom) * zoom }
  })
  // by lozanovvv_
  const addDoc = () => {
    const c = center()
    const d = newDoc(c.x, c.y, prefs.nick)
    d.code = `DOC-${String(project.docs.length + 1).padStart(4, '0')}`
    update((p) => ({ ...p, docs: [...p.docs, d] }), `Создан документ «${d.title}»`)
  }
  const addNote = () => {
    const c = center()
    update((p) => ({ ...p, notes: [...p.notes, { id: uid('n'), text: '', ...c }] }))
  }
  const addTpl = () => {
    // by lozanovvv_
    const c = center()
    setEditTpl({ id: uid('t'), title: '', steps: [], ...c })
  }

  return (
    <div
      ref={ref}
      className={'board' + (compact ? '' : ' full')}
      style={compact ? { height: 360 } : undefined}
      onPointerDown={(e) => {
        // by lozanovvv_
        if ((compact && !editing) || (e.target as HTMLElement).closest('.node')) return
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        setPan({ startX: e.clientX, startY: e.clientY, ox: view.x, oy: view.y })
      }}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onWheel={(e) => !compact && zoomBy(e.deltaY < 0 ? 1.1 : 0.9)}
    >
      {/* by lozanovvv_ */}
      <div className="board-layer" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
        {items.map((it) => {
          const pos = live?.id === it.id ? live : it
          return (
            <div
              key={it.id}
              className={'node' + (it.kind === 'note' ? ' note' : '')}
              style={{ left: pos.x, top: pos.y }}
              onPointerDown={(e) => onNodeDown(e, it.kind, it.id, it.x, it.y)}
              onClick={() => !editing && open(it.kind, it.id)}
            >
              <div className="kind">
                {it.kind === 'doc' ? <FileText size={14} /> : it.kind === 'tpl' ? <Briefcase size={14} /> : <StickyNote size={14} />}
                {it.label}
              </div>
              {it.kind === 'note' && editing && (
                <button className="btn ghost sm icon" style={{ position: 'absolute', top: 6, right: 6, width: 26, height: 26 }} title="Удалить заметку"
                  onClick={() => update((p) => ({ ...p, notes: p.notes.filter((n) => n.id !== it.id) }))}>×</button>
              )}
              {it.kind === 'note' ? (
                <textarea
                  value={it.title}
                  placeholder="Текст заметки…"
                  readOnly={!editing}
                  onChange={(e) => update((p) => ({ ...p, notes: p.notes.map((n) => (n.id === it.id ? { ...n, text: e.target.value } : n)) }))}
                />
              ) : (
                <div className="title">{it.title || 'Без названия'}</div>
              )}
            </div>
          )
        })}
      </div>
      {/* by lozanovvv_ */}
      {!items.length && (
        <div className="empty" style={{ position: 'absolute', inset: 0, background: 'none', pointerEvents: 'none', justifyContent: 'center' }}>
          <FileText size={30} className="faint" />
          <h3>Холст пуст</h3>
          <p>Добавьте документ, заметку или шаблон дела</p>
        </div>
      )}

      {!compact && (
        <div className="board-tools" onPointerDown={(e) => e.stopPropagation()}>
          <button className="btn icon" title="Показать всё" onClick={fit}><Focus size={15} /></button>
          <button className="btn icon" title="Приблизить" onClick={() => zoomBy(1.2)}><ZoomIn size={15} /></button>
          <button className="btn icon" title="Отдалить" onClick={() => zoomBy(1 / 1.2)}><ZoomOut size={15} /></button>
        </div>
      )}
      <div className="board-actions" onPointerDown={(e) => e.stopPropagation()}>
        {editing ? (
          <>
            <button className="btn sm" onClick={addDoc}><FileText size={14} /> Добавить документ</button>
            <button className="btn sm" onClick={addNote}><StickyNote size={14} /> Добавить заметку</button>
            <button className="btn sm" onClick={addTpl}><Briefcase size={14} /> Добавить дело</button>
            {compact && <button className="btn sm" onClick={() => setEditing(false)}>Готово</button>}
          </>
        ) : (
          <button className="btn sm" onClick={() => setEditing(true)}><Pencil size={14} /> В редактирование</button>
        )}
      </div>
      {/* by lozanovvv_ */}
      {editTpl && (
        <TemplateModal
          tpl={editTpl}
          onClose={() => setEditTpl(null)}
          onDelete={() => { update((p) => ({ ...p, templates: p.templates.filter((t) => t.id !== editTpl.id) }), `Удалён шаблон дела «${editTpl.title}»`); setEditTpl(null) }}
          onSave={(t) => {
            update((p) => ({ ...p, templates: [...p.templates.filter((x) => x.id !== t.id), t] }), `Сохранён шаблон дела «${t.title}»`)
            setEditTpl(null)
          }}
        />
      )}
    </div>
  )
}
