// by lozanovvv_
import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useServer } from '../lib/laws'
import { Modal } from './ui'

/** Underlined server name that opens a picker. */
export default function ServerPicker() {
  const { pack, packs, setServerId } = useServer()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="link-under" onClick={() => setOpen(true)}>{pack.name}</button>
      {open && (
        <Modal title="Сервер" sub="Законы и памятка показываются для выбранного сервера" onClose={() => setOpen(false)}>
          <div className="list" style={{ marginTop: 0 }}>
            {packs.map((p) => (
              <button key={p.id} className="list-item" onClick={() => { setServerId(p.id); setOpen(false) }}>
                <span className="grow">
                  {p.name} {p.project && <span className="tag">{p.project}</span>}
                </span>
                {/* by lozanovvv_ */}
                {p.id === pack.id && <Check size={16} />}
              </button>
            ))}
          </div>
          <Link to="/laws/manage" className="btn" onClick={() => setOpen(false)}>Добавить свой сервер</Link>
        </Modal>
      )}
    </>
  )
}
