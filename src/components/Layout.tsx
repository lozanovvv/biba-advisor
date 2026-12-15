// by lozanovvv_
import { BookOpen, FolderKanban, MoreVertical, NotebookTabs, Scale, Settings2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useServer } from '../lib/laws'
import { usePrefs } from '../lib/prefs'
import { Garland, Logo, Watermark } from './ui'

export default function Layout() {
  const [prefs] = usePrefs()
  const { pack } = useServer()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const loc = useLocation()

  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    // by lozanovvv_
    const close = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  // by lozanovvv_
  return (
    <>
      {prefs.garland && <Garland />}
      <header className="topbar" style={{ paddingTop: prefs.garland ? 30 : 14 }}>
        <Link to="/" className="brand">
          <Logo /> Biba Advisor
        </Link>
        <nav className="nav">
          <NavLink to="/laws"><Scale size={15} /> Законы</NavLink>
          <NavLink to="/memo"><NotebookTabs size={15} /> Памятка</NavLink>
          <NavLink to="/projects"><FolderKanban size={15} /> Проекты</NavLink>
          <div style={{ position: 'relative' }} ref={menuRef}>
            <button aria-label="Ещё" onClick={() => setOpen((v) => !v)}><MoreVertical size={15} /></button>
            {open && (
              <div className="menu">
                <Link to="/laws/manage">
                  <BookOpen size={16} />
                  <span>Свои законы<small>Импорт и редактирование пакетов</small></span>
                </Link>
                <Link to="/profile">
                  <Settings2 size={16} />
                  <span>Настройки<small>Тема, гирлянда, резервная копия</small></span>
                </Link>
              </div>
            )}
          </div>
        </nav>
        {/* by lozanovvv_ */}
        <Link to="/profile" className="user-box">
          <div>
            <div style={{ fontWeight: 650 }}>{prefs.nick}</div>
            <div className="small muted">{pack.name}</div>
          </div>
          <div className="avatar">{prefs.nick.slice(0, 2)}</div>
        </Link>
      </header>
      <Outlet />
      <Watermark />
    </>
  )
}
