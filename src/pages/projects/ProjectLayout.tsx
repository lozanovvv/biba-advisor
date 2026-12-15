// by lozanovvv_
import { ArrowLeft, Briefcase, ClipboardList, Files, LayoutGrid, Settings, Users } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Watermark } from '../../components/ui'
import { usePrefs } from '../../lib/prefs'
import { useProject } from './store'

export default function ProjectLayout() {
  const { project } = useProject()
  const [prefs] = usePrefs()
  if (!project) {
    // by lozanovvv_
    return (
      <main className="page">
        <p className="muted">Проект не найден. Возможно, он создан в другом браузере.</p>
        <Link className="btn" to="/projects">К проектам</Link>
      </main>
    )
  }
  // by lozanovvv_
  const items = [
    { to: '', end: true, icon: <LayoutGrid size={16} />, label: 'Главная' },
    { to: 'board', icon: <Files size={16} />, label: 'Документооборот' },
    { to: 'members', icon: <Users size={16} />, label: 'Состав' },
    { to: 'cases', icon: <Briefcase size={16} />, label: 'Дела' },
    { to: 'forms', icon: <ClipboardList size={16} />, label: 'Формы' },
    { to: 'settings', icon: <Settings size={16} />, label: 'Настройки' },
  ]
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link to="/projects" className="back"><ArrowLeft size={13} /> Мои проекты</Link>
        <div className="proj">
          <div>
            <b style={{ fontSize: 15 }}>{project.name}</b>
            <div className="small muted">Личный проект</div>
          </div>
          <Users size={28} className="faint" />
        </div>
        {/* by lozanovvv_ */}
        <nav>
          {items.map((i) => (
            <NavLink key={i.label} to={i.to} end={i.end}>{i.icon} {i.label}</NavLink>
          ))}
        </nav>
        <Link to="/profile" className="me">
          <div className="avatar">{prefs.nick.slice(0, 2)}</div>
          <div>
            <b>{prefs.nick}</b>
            <div className="small muted">Профиль</div>
          </div>
        </Link>
      </aside>
      <div className="ws-main">
        <Outlet />
      </div>
      <Watermark />
    </div>
  )
}
