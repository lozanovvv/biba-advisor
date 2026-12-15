// by lozanovvv_
import { Briefcase, CheckCircle2, Circle, FileText, FolderOpen, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Empty, Field, Modal } from '../../components/ui'
import { usePrefs } from '../../lib/prefs'
import { uid } from '../../lib/storage'
import { useProject, type Case, type CaseTemplate } from './store'

export function TemplateModal(props: { tpl: CaseTemplate; onClose: () => void; onSave: (t: CaseTemplate) => void; onDelete: () => void }) {
  // by lozanovvv_
  const [title, setTitle] = useState(props.tpl.title)
  const [steps, setSteps] = useState(props.tpl.steps.join('\n'))
  const list = steps.split('\n').map((s) => s.trim()).filter(Boolean)
  const isNew = !props.tpl.title
  return (
    <Modal title={isNew ? 'Новый шаблон дела' : 'Шаблон дела'} sub="Состав копирует шаблон себе и ведёт дело по шагам" onClose={props.onClose}
      foot={<>
        {!isNew && <button className="btn danger" onClick={props.onDelete}><Trash2 size={14} /> Удалить</button>}
        <span className="grow" />
        <button className="btn" onClick={props.onClose}>Отмена</button>
        <button className="btn primary" disabled={!title.trim()} onClick={() => props.onSave({ ...props.tpl, title: title.trim(), steps: list })}>Сохранить</button>
      </>}>
      {/* by lozanovvv_ */}
      <Field label="Название"><input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Проверка жалобы" /></Field>
      <Field label="Шаги" hint="Каждый шаг с новой строки">
        <textarea className="textarea" style={{ minHeight: 160 }} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={'Принять жалобу\nЗапросить видеозапись\nВынести решение'} />
      </Field>
    </Modal>
  )
}

export default function CasesPage() {
  // by lozanovvv_
  const { project, update } = useProject()
  const [prefs] = usePrefs()
  const [open, setOpen] = useState<Case | null>(null)
  const [starting, setStarting] = useState(false)
  if (!project) return null
  // by lozanovvv_
  const start = (t: CaseTemplate) => {
    const c: Case = { id: uid('c'), tplId: t.id, title: `${t.title} #${project.cases.length + 1}`, assignee: prefs.nick, status: 'open', done: [], createdAt: new Date().toISOString() }
    update((p) => ({ ...p, cases: [c, ...p.cases] }), `Открыто дело «${c.title}»`)
    setStarting(false)
    setOpen(c)
  }
  const patch = (c: Case) => {
    update((p) => ({ ...p, cases: p.cases.map((x) => (x.id === c.id ? c : x)) }))
    setOpen(c)
  }

  return (
    <div className="ws-page">
      <div className="row">
        <h1 className="grow">Дела</h1>
        {!!project.templates.length && <button className="btn primary" onClick={() => setStarting(true)}><Plus size={15} /> Открыть дело</button>}
      </div>
      <div className="sub">Дела по шаблонам проекта</div>
      {/* by lozanovvv_ */}
      {!project.cases.length ? (
        <Empty icons={<><FileText size={26} /><Briefcase size={34} /><FolderOpen size={26} /></>}
          title={project.templates.length ? 'Дел пока нет' : 'Пока нет делопроизводств в вашем документообороте'}
          text={project.templates.length ? 'Откройте дело по одному из шаблонов' : 'Добавьте на холст шаблон дела — состав сможет копировать его себе и вести дела'}>
          {project.templates.length
            ? <button className="btn primary" onClick={() => setStarting(true)}><Plus size={15} /> Открыть дело</button>
            : <Link className="btn" to="../board"><FileText size={15} /> Открыть документооборот</Link>}
        </Empty>
      ) : (
        <div className="card tight">
          <table className="table">
            <thead><tr><th>Дело</th><th>Ответственный</th><th>Прогресс</th><th>Статус</th></tr></thead>
            <tbody>
              {project.cases.map((c) => {
                // by lozanovvv_
                const tpl = project.templates.find((t) => t.id === c.tplId)
                const total = tpl?.steps.length ?? 0
                return (
                  <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setOpen(c)}>
                    <td><b>{c.title}</b><div className="small muted">{new Date(c.createdAt).toLocaleDateString('ru-RU')}</div></td>
                    <td>{c.assignee}</td>
                    <td className="muted">{c.done.length} / {total}</td>
                    <td><span className="status" style={{ color: c.status === 'open' ? 'var(--ok)' : 'var(--faint)' }}>{c.status === 'open' ? 'Открыто' : 'Закрыто'}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {/* by lozanovvv_ */}
      {starting && (
        <Modal title="Открыть дело" sub="Выберите шаблон" onClose={() => setStarting(false)}>
          <div className="list" style={{ marginTop: 0 }}>
            {project.templates.map((t) => (
              <button key={t.id} className="list-item" onClick={() => start(t)}><Briefcase size={16} /> {t.title} <span className="grow" /><span className="faint small">{t.steps.length} шагов</span></button>
            ))}
          </div>
        </Modal>
      )}

      {open && (() => {
        // by lozanovvv_
        const tpl = project.templates.find((t) => t.id === open.tplId)
        return (
          <Modal title={open.title} sub={`Ответственный: ${open.assignee}`} onClose={() => setOpen(null)}
            foot={<>
              <button className="btn danger" onClick={() => { update((p) => ({ ...p, cases: p.cases.filter((x) => x.id !== open.id) }), `Удалено дело «${open.title}»`); setOpen(null) }}><Trash2 size={14} /></button>
              <span className="grow" />
              <button className="btn" onClick={() => patch({ ...open, status: open.status === 'open' ? 'closed' : 'open' })}>{open.status === 'open' ? 'Закрыть дело' : 'Открыть снова'}</button>
            </>}>
            <Field label="Название"><input className="input" value={open.title} onChange={(e) => patch({ ...open, title: e.target.value })} /></Field>
            <Field label="Ответственный"><input className="input" value={open.assignee} onChange={(e) => patch({ ...open, assignee: e.target.value })} /></Field>
            {/* by lozanovvv_ */}
            <div className="stack" style={{ gap: 4 }}>
              <span className="label">Шаги</span>
              {(tpl?.steps ?? []).map((s, i) => {
                const on = open.done.includes(i)
                return (
                  <button key={i} className="btn ghost" style={{ justifyContent: 'flex-start', height: 'auto', padding: '8px 10px', whiteSpace: 'normal', textAlign: 'left' }}
                    onClick={() => patch({ ...open, done: on ? open.done.filter((x) => x !== i) : [...open.done, i] })}>
                    {on ? <CheckCircle2 size={16} color="var(--ok)" /> : <Circle size={16} className="faint" />}
                    <span style={{ textDecoration: on ? 'line-through' : 'none', color: on ? 'var(--muted)' : undefined }}>{s}</span>
                  </button>
                )
              })}
              {!tpl && <span className="muted small">Шаблон этого дела удалён</span>}
            </div>
          </Modal>
        )
      })()}
    </div>
  )
}
