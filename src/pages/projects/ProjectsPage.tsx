// by lozanovvv_
import { FolderPlus, Upload, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Empty, Field, Modal, toast } from '../../components/ui'
import { usePrefs } from '../../lib/prefs'
import { pickJsonFile, uid } from '../../lib/storage'
import { newProject, useProjects, type Project } from './store'

export default function ProjectsPage() {
  // by lozanovvv_
  const [projects, setProjects] = useProjects()
  const [prefs] = usePrefs()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const nav = useNavigate()

  const create = () => {
    const p = newProject(name.trim(), prefs.nick)
    setProjects((all) => [...all, p])
    nav(`/p/${p.id}`)
  }
  // by lozanovvv_
  const importProject = async () => {
    try {
      const data = (await pickJsonFile()) as Project
      if (!data?.name || !Array.isArray(data.docs)) throw new Error()
      const p = { ...data, id: uid('p') }
      setProjects((all) => [...all, p])
      toast('Проект импортирован')
    } catch {
      toast('Файл не похож на экспорт проекта')
    }
  }

  return (
    <main className="page">
      <div className="row" style={{ marginBottom: 6 }}>
        <h1 className="grow">Мои проекты</h1>
        <button className="btn" onClick={importProject}><Upload size={15} /> Импорт</button>
        <button className="btn primary" onClick={() => setCreating(true)}><FolderPlus size={15} /> Новый проект</button>
      </div>
      <p className="muted" style={{ marginTop: 0 }}>Личный проект — пространство семьи, отдела или фракции: документы, состав, дела и формы.</p>
      {/* by lozanovvv_ */}
      {projects.length ? (
        <div className="list">
          {projects.map((p) => (
            <Link key={p.id} to={`/p/${p.id}`} className="list-item">
              <Users size={16} />
              <span className="grow">
                {p.name}
                <div className="small muted" style={{ fontWeight: 400 }}>{p.docs.length} документов · {p.members.length} в составе</div>
              </span>
              <span className="faint small">/{p.slug}</span>
            </Link>
          ))}
        </div>
      ) : (
        <Empty icons={<Users size={36} />} title="Проектов пока нет" text="Создайте проект для своей семьи, отдела или фракции — внутри будут документооборот, состав, дела и формы.">
          <button className="btn primary" onClick={() => setCreating(true)}><FolderPlus size={15} /> Создать проект</button>
        </Empty>
      )}

      {creating && (
        <Modal title="Новый проект" sub="Название можно поменять в настройках" onClose={() => setCreating(false)}
          foot={<><button className="btn" onClick={() => setCreating(false)}>Отмена</button><button className="btn primary" disabled={!name.trim()} onClick={create}>Создать</button></>}>
          <Field label="Название"><input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && name.trim() && create()} placeholder="Например, Silent Family" /></Field>
        </Modal>
      )}
    </main>
  )
}
