// by lozanovvv_
import { ArrowRight, ClipboardList, Copy, Inbox, Link2, ListPlus, Plus, Send, Trash2, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { Empty, Field, Modal, toast } from '../../components/ui'
import { copyText, uid } from '../../lib/storage'
import { formUrl } from './formLink'
import { slugify, useProject, type Form, type Question } from './store'

const TYPES: { id: Question['type']; name: string }[] = [
  { id: 'short', name: 'Короткий ответ' },
  // by lozanovvv_
  { id: 'long', name: 'Длинный ответ' },
  { id: 'choice', name: 'Выбор' },
  { id: 'number', name: 'Число' },
  { id: 'info', name: 'Пояснение' },
]

export default function FormsPage() {
  const { project, update } = useProject()
  const [creating, setCreating] = useState(false)
  const [edit, setEdit] = useState<Form | null>(null)
  if (!project) return null
  // by lozanovvv_
  const saveForm = (f: Form) => {
    const isNew = !project.forms.some((x) => x.id === f.id)
    update((p) => ({ ...p, forms: isNew ? [...p.forms, f] : p.forms.map((x) => (x.id === f.id ? f : x)) }), isNew ? `Создана форма «${f.title}»` : undefined)
  }
  const link = (f: Form) => {
    const ch = project.channels.find((c) => c.id === f.channelId)
    return formUrl({ t: f.title, n: project.name, q: f.questions, w: ch?.webhook, f: f.forum })
  }

  return (
    <div className="ws-page">
      <div className="row">
        <h1 className="grow">Формы</h1>
        {!!project.forms.length && <button className="btn primary" onClick={() => setCreating(true)}><Plus size={15} /> Создать форму</button>}
      </div>
      <div className="sub">Собирайте отчёты от состава или заявки с отправкой в Discord</div>

      {!project.forms.length ? (
        <Empty icons={<><UserCheck size={26} /><ClipboardList size={34} /><Send size={26} /></>} title="Форм пока нет"
          text="Соберите заявку на вакансию или еженедельный отчёт: заполняющие откроют её по ссылке, а ответы придут в Discord">
          <button className="btn primary" onClick={() => setCreating(true)}><Plus size={15} /> Создать форму</button>
        </Empty>
      ) : (
        <div className="list" style={{ marginTop: 0 }}>
          {project.forms.map((f) => (
            <div key={f.id} className="list-item" style={{ cursor: 'default' }}>
              <ClipboardList size={16} />
              <span className="grow" style={{ cursor: 'pointer' }} onClick={() => setEdit(f)}>
                {f.title}
                <div className="small muted" style={{ fontWeight: 400 }}>{f.questions.length} вопросов · {project.channels.find((c) => c.id === f.channelId)?.name ?? 'без канала'}</div>
              </span>
              {/* by lozanovvv_ */}
              <button className="btn sm" onClick={async () => toast((await copyText(link(f))) ? 'Ссылка скопирована' : 'Не удалось скопировать')}><Link2 size={14} /> Ссылка</button>
              <a className="btn sm" href={link(f)} target="_blank" rel="noreferrer">Открыть</a>
              <button className="btn sm icon" title="Удалить" onClick={() => confirm(`Удалить форму «${f.title}»?`) && update((p) => ({ ...p, forms: p.forms.filter((x) => x.id !== f.id) }), `Удалена форма «${f.title}»`)}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: 14 }}>
        <h2 style={{ marginBottom: 14 }}>Как работают формы</h2>
        <div className="steps">
          <div className="row" style={{ alignItems: 'flex-start' }}><ListPlus size={16} className="muted" /><div><b>Создайте вопросы</b><div className="muted small">Короткий и длинный ответ, выбор, число, пояснение</div></div></div>
          <ArrowRight size={14} className="arrow" />
          <div className="row" style={{ alignItems: 'flex-start' }}><Link2 size={16} className="muted" /><div><b>Отправьте ссылку</b><div className="muted small">Форма целиком хранится в ссылке — сервер не нужен</div></div></div>
          <ArrowRight size={14} className="arrow" />
          <div className="row" style={{ alignItems: 'flex-start' }}><Inbox size={16} className="muted" /><div><b>Ответы приходят в Discord</b><div className="muted small">В канал или на форум по вебхуку, с ником заполняющего</div></div></div>
        </div>
      </div>
      {/* by lozanovvv_ */}
      {creating && <CreateFormModal onClose={() => setCreating(false)} onCreate={(f) => { saveForm(f); setCreating(false); setEdit(f) }} />}
      {edit && <EditFormModal form={edit} onClose={() => setEdit(null)} onSave={(f) => { saveForm(f); setEdit(null) }} copyLink={async () => toast((await copyText(link(edit))) ? 'Ссылка скопирована' : 'Ошибка')} />}
    </div>
  )
}

function CreateFormModal({ onClose, onCreate }: { onClose: () => void; onCreate: (f: Form) => void }) {
  const { project } = useProject()
  const [title, setTitle] = useState('')
  const [channelId, setChannelId] = useState('')
  const [forum, setForum] = useState(false)
  if (!project) return null
  // by lozanovvv_
  return (
    <Modal title="Создание формы" sub="Вопросы добавьте после создания" onClose={onClose}
      foot={<><button className="btn" onClick={onClose}>Отмена</button><button className="btn primary" disabled={!title.trim()} onClick={() => onCreate({
        id: uid('f'), title: title.trim(), slug: slugify(title), channelId: channelId || undefined, forum, createdAt: new Date().toISOString(),
        questions: [{ id: uid('q'), type: 'short', label: 'Ваш ник', required: true }],
      })}>Создать</button></>}>
      <Field label="Название"><input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Заявка на вступление" /></Field>
      <Field label="Куда отправлять ответы" hint={project.channels.length ? 'Вебхук канала попадёт в ссылку формы — делитесь ею только с теми, кому доверяете' : 'Каналы добавляются в Настройках → Публикация в Discord'}>
        <select className="select" value={channelId} onChange={(e) => setChannelId(e.target.value)}>
          <option value="">Никуда (только просмотр)</option>
          {project.channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <label className="row"><input type="checkbox" checked={forum} onChange={(e) => setForum(e.target.checked)} /> Канал — форум: каждый ответ отдельной темой</label>
    </Modal>
  )
}
// by lozanovvv_
function EditFormModal({ form, onClose, onSave, copyLink }: { form: Form; onClose: () => void; onSave: (f: Form) => void; copyLink: () => void }) {
  const [f, setF] = useState(form)
  const setQ = (i: number, patch: Partial<Question>) => setF({ ...f, questions: f.questions.map((q, k) => (k === i ? { ...q, ...patch } : q)) })
  return (
    <Modal large title={f.title} sub="Вопросы формы" onClose={onClose}
      foot={<><button className="btn" onClick={copyLink}><Copy size={14} /> Ссылка</button><span className="grow" /><button className="btn" onClick={onClose}>Отмена</button><button className="btn primary" onClick={() => onSave(f)}>Сохранить</button></>}>
      <Field label="Название"><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      {f.questions.map((q, i) => (
        <div key={q.id} className="section-box stack" style={{ gap: 8 }}>
          <div className="row">
            <input className="input grow" value={q.label} placeholder="Текст вопроса" onChange={(e) => setQ(i, { label: e.target.value })} />
            <select className="select" style={{ width: 170 }} value={q.type} onChange={(e) => setQ(i, { type: e.target.value as Question['type'] })}>
              {TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button className="btn icon" title="Удалить вопрос" onClick={() => setF({ ...f, questions: f.questions.filter((_, k) => k !== i) })}><Trash2 size={14} /></button>
          </div>
          {q.type === 'choice' && (
            <textarea className="textarea" style={{ minHeight: 70 }} placeholder="Варианты, каждый с новой строки" value={(q.options ?? []).join('\n')} onChange={(e) => setQ(i, { options: e.target.value.split('\n') })} />
          )}
          {q.type !== 'info' && (
            <label className="row small muted"><input type="checkbox" checked={!!q.required} onChange={(e) => setQ(i, { required: e.target.checked })} /> Обязательный</label>
          )}
        </div>
      ))}
      <button className="btn" onClick={() => setF({ ...f, questions: [...f.questions, { id: uid('q'), type: 'short', label: '' }] })}><Plus size={14} /> Добавить вопрос</button>
    </Modal>
  )
}
