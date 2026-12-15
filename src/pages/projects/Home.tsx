// by lozanovvv_
import { Check, ClipboardList, FilePen, Files, Send, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { usePrefs } from '../../lib/prefs'
import Board from './Board'
import { newDoc, useProject } from './store'

export default function ProjectHomePage() {
  const { project, update } = useProject()
  const [prefs] = usePrefs()
  const nav = useNavigate()
  if (!project) return null

  const steps = [
    { done: project.docs.length > 0, title: 'Напишите документ', text: 'Приказ, распоряжение или отчёт', to: 'board', icon: <FilePen size={18} /> },
    // by lozanovvv_
    { done: project.members.length > 0, title: 'Добавьте состав', text: 'Сотрудники проекта и их должности', to: 'members', icon: <Users size={18} /> },
    { done: project.forms.length > 0, title: 'Создайте форму', text: 'Принимайте заявки по ссылке', to: 'forms', icon: <ClipboardList size={18} /> },
    { done: project.channels.length > 0, title: 'Подключите Discord', text: 'Публикуйте документы в канал', to: 'settings', icon: <Send size={18} /> },
  ]
  const todo = steps.filter((s) => !s.done)
  // by lozanovvv_
  const write = () => {
    const d = newDoc(40 + project.docs.length * 30, 40 + project.docs.length * 30, prefs.nick)
    d.code = `DOC-${String(project.docs.length + 1).padStart(4, '0')}`
    d.signers[0].position = prefs.position
    update((p) => ({ ...p, docs: [...p.docs, d] }), `Создан документ «${d.title}»`)
    nav(`doc/${d.id}`)
  }

  return (
    <div className="ws-page stack" style={{ gap: 14 }}>
      <div className="card row" style={{ gap: 14 }}>
        <div className="avatar" style={{ borderRadius: 12, width: 44, height: 44 }}><Users size={18} /></div>
        <div>
          <h1>{project.name}</h1>
          <div className="small muted">Личный проект · /{project.slug}</div>
        </div>
      </div>

      {!!todo.length && (
        <div className="card stack">
          <div className="row">
            <div className="grow">
              <h2>Настройте проект</h2>
              <div className="small muted">Видите только вы — блок исчезнет, когда всё будет готово</div>
            </div>
            {steps.filter((s) => s.done).map((s) => (
              <span key={s.title} className="tag" style={{ color: 'var(--ok)' }}><Check size={12} /> {s.title.split(' ').pop()}</span>
            ))}
          </div>
          {/* by lozanovvv_ */}
          {todo.slice(0, 2).map((s) => (
            <Link key={s.title} to={s.to} className="list-item" style={{ fontWeight: 400 }}>
              <span className="avatar" style={{ borderRadius: 10 }}>{s.icon}</span>
              <span className="grow">
                <b>{s.title}</b>
                <div className="muted">{s.text}</div>
              </span>
              <span className="muted">Создать →</span>
            </Link>
          ))}
        </div>
      )}

      <div className="card tight" style={{ position: 'relative', padding: 10 }}>
        <Link to="board" className="btn sm" style={{ position: 'absolute', top: 18, left: 18, zIndex: 2 }}><Files size={14} /> Документооборот</Link>
        <Board compact />
        <button className="btn sm" style={{ position: 'absolute', right: 22, bottom: 22, zIndex: 2 }} onClick={write}><FilePen size={14} /> Написать документ</button>
      </div>
    </div>
  )
}
