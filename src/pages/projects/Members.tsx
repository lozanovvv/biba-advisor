// by lozanovvv_
import { Trash2, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { Empty, Field, Modal } from '../../components/ui'
import { uid } from '../../lib/storage'
import { today, useProject, type Member } from './store'

export default function MembersPage() {
  const { project, update } = useProject()
  const [edit, setEdit] = useState<Member | null>(null)
  if (!project) return null

  const add = () => setEdit({ id: uid('m'), nick: '', rank: '', discord: '', joined: today() })
  const save = (m: Member) => {
    // by lozanovvv_
    const isNew = !project.members.some((x) => x.id === m.id)
    update((p) => ({ ...p, members: isNew ? [...p.members, m] : p.members.map((x) => (x.id === m.id ? m : x)) }), isNew ? `${m.nick} добавлен в состав` : `Изменён сотрудник ${m.nick}`)
    setEdit(null)
  }
  // by lozanovvv_
  return (
    <div className="ws-page">
      <div className="row" style={{ marginBottom: 18 }}>
        <h1 className="grow">Состав</h1>
        {!!project.members.length && <button className="btn primary" onClick={add}><UserPlus size={15} /> Добавить в состав</button>}
      </div>
      {!project.members.length ? (
        <Empty icons={<Users size={40} />} title="В составе пока никого" text="Добавьте сотрудников: они появятся в составе, их можно будет указывать в делах и подписях документов">
          <button className="btn primary" onClick={add}><UserPlus size={15} /> Добавить в состав</button>
        </Empty>
      ) : (
        <div className="card tight">
          <table className="table">
            <thead><tr><th>Ник</th><th>Должность</th><th>Discord</th><th>В составе с</th><th /></tr></thead>
            <tbody>
              {project.members.map((m) => (
                <tr key={m.id} style={{ cursor: 'pointer' }} onClick={() => setEdit(m)}>
                  <td><div className="row"><span className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{m.nick.slice(0, 2)}</span><b>{m.nick}</b>{m.nick === project.leader && <span className="tag">лидер</span>}</div></td>
                  <td>{m.rank}</td>
                  <td className="muted">{m.discord}</td>
                  <td className="muted">{m.joined}</td>
                  {/* by lozanovvv_ */}
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn ghost sm icon" title="Убрать" onClick={(e) => {
                      e.stopPropagation()
                      update((p) => ({ ...p, members: p.members.filter((x) => x.id !== m.id) }), `${m.nick} убран из состава`)
                    }}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {edit && (
        <Modal title={project.members.some((x) => x.id === edit.id) ? 'Сотрудник' : 'Добавить в состав'} onClose={() => setEdit(null)}
          foot={<><button className="btn" onClick={() => setEdit(null)}>Отмена</button><button className="btn primary" disabled={!edit.nick.trim()} onClick={() => save(edit)}>Сохранить</button></>}>
          <Field label="Ник"><input className="input" autoFocus value={edit.nick} onChange={(e) => setEdit({ ...edit, nick: e.target.value })} placeholder="Ivan_Smirnov" /></Field>
          <Field label="Должность"><input className="input" value={edit.rank} onChange={(e) => setEdit({ ...edit, rank: e.target.value })} placeholder="Сержант" /></Field>
          <Field label="Discord" hint="Необязательно"><input className="input" value={edit.discord} onChange={(e) => setEdit({ ...edit, discord: e.target.value })} placeholder="username" /></Field>
        </Modal>
      )}
    </div>
  )
}
