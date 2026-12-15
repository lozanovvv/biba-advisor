// by lozanovvv_
import { Download, FilePlus2, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { Field, Modal, toast } from '../components/ui'
import { BUILTIN_PACKS } from '../data/laws'
import type { CodeKind, LawPack } from '../data/types'
import { parseCodeText, useServer, useUserPacks } from '../lib/laws'
import { downloadJson, pickJsonFile, uid } from '../lib/storage'

const KINDS: { id: CodeKind; name: string }[] = [
  { id: 'criminal', name: 'Уголовный' },
  // by lozanovvv_
  { id: 'admin', name: 'Административный' },
  { id: 'procedural', name: 'Процессуальный' },
  { id: 'constitution', name: 'Конституция' },
  { id: 'traffic', name: 'Дорожный' },
  { id: 'other', name: 'Другое' },
]

function isPack(x: unknown): x is LawPack {
  return !!x && typeof x === 'object' && 'id' in x && 'name' in x && Array.isArray((x as LawPack).codes)
}
// by lozanovvv_
export default function LawsManagePage() {
  const [packs, setPacks] = useUserPacks()
  const { setServerId } = useServer()
  const [newPack, setNewPack] = useState(false)
  const [addCodeTo, setAddCodeTo] = useState<LawPack | null>(null)

  const save = (p: LawPack) => setPacks((all) => [...all.filter((x) => x.id !== p.id), p])

  const importPack = async () => {
    // by lozanovvv_
    try {
      const data = await pickJsonFile()
      if (!isPack(data)) throw new Error('bad')
      save(data)
      setServerId(data.id)
      toast('Пакет «' + data.name + '» импортирован')
    } catch {
      toast('Это не похоже на пакет законов')
    }
  }
  // by lozanovvv_
  return (
    <main className="page">
      <h1>Свои законы</h1>
      <p className="muted">
        Пакеты законов хранятся в этом браузере. Экспортируйте пакет в JSON, чтобы поделиться им или
        предложить его в репозиторий проекта.
      </p>
      <div className="row" style={{ margin: '16px 0' }}>
        <button className="btn primary" onClick={() => setNewPack(true)}><FilePlus2 size={15} /> Новый сервер</button>
        <button className="btn" onClick={importPack}><Upload size={15} /> Импорт JSON</button>
        <button className="btn" onClick={() => downloadJson('demo-laws.json', BUILTIN_PACKS[0])}><Download size={15} /> Пример формата</button>
      </div>

      <div className="stack">
        {!packs.length && <p className="faint">Своих пакетов пока нет.</p>}
        {packs.map((p) => (
          <div key={p.id} className="card tight">
            <div className="card-row">
              <div className="grow">
                <b>{p.name}</b> {p.project && <span className="tag">{p.project}</span>}
                <div className="small muted">{p.codes.length} кодексов · id: {p.id}</div>
              </div>
              {/* by lozanovvv_ */}
              <button className="btn sm" onClick={() => setServerId(p.id)}>Выбрать</button>
              <button className="btn sm" onClick={() => setAddCodeTo(p)}>Добавить кодекс</button>
              <button className="btn sm icon" title="Экспорт" onClick={() => downloadJson(`${p.id}-laws.json`, p)}><Download size={14} /></button>
              <button className="btn sm icon danger" title="Удалить" onClick={() => confirm(`Удалить «${p.name}»?`) && setPacks((all) => all.filter((x) => x.id !== p.id))}><Trash2 size={14} /></button>
            </div>
            {p.codes.map((c) => (
              <div key={c.id} className="card-row small">
                <span className="grow">{c.title} <span className="faint">· {c.articles.length} ст.</span></span>
                <button className="btn ghost sm" onClick={() => save({ ...p, codes: p.codes.filter((x) => x.id !== c.id) })}>Убрать</button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {newPack && <NewPackModal onClose={() => setNewPack(false)} onSave={(p) => { save(p); setServerId(p.id); setNewPack(false) }} />}
      {addCodeTo && <AddCodeModal pack={addCodeTo} onClose={() => setAddCodeTo(null)} onSave={(p) => { save(p); setAddCodeTo(null) }} />}
    </main>
  )
}
// by lozanovvv_
function NewPackModal(props: { onClose: () => void; onSave: (p: LawPack) => void }) {
  const [name, setName] = useState('')
  const [project, setProject] = useState('')
  const [withMemo, setWithMemo] = useState(true)
  return (
    <Modal
      title="Новый сервер"
      sub="Пустой пакет законов. Кодексы добавьте после создания"
      onClose={props.onClose}
      foot={<>
        <button className="btn" onClick={props.onClose}>Отмена</button>
        <button className="btn primary" disabled={!name.trim()} onClick={() => props.onSave({
          // by lozanovvv_
          id: uid('srv-'), name: name.trim(), project: project.trim() || undefined, codes: [],
          memo: withMemo ? BUILTIN_PACKS[0].memo : [], updated: new Date().toISOString().slice(0, 10),
        })}>Создать</button>
      </>}
    >
      <Field label="Название сервера"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Сервер #1" autoFocus /></Field>
      <Field label="Проект" hint="Необязательно"><input className="input" value={project} onChange={(e) => setProject(e.target.value)} placeholder="GTA 5 RP, Majestic, RMRP…" /></Field>
      <label className="row"><input type="checkbox" checked={withMemo} onChange={(e) => setWithMemo(e.target.checked)} /> Добавить стандартные блоки памятки</label>
    </Modal>
  )
}
// by lozanovvv_
function AddCodeModal(props: { pack: LawPack; onClose: () => void; onSave: (p: LawPack) => void }) {
  const [title, setTitle] = useState('')
  const [short, setShort] = useState('')
  const [kind, setKind] = useState<CodeKind>('criminal')
  const [text, setText] = useState('')
  const parsed = parseCodeText(text)
  return (
    <Modal
      large
      title="Добавить кодекс"
      sub="Вставьте текст кодекса — статьи и части распознаются автоматически"
      onClose={props.onClose}
      foot={<>
        <span className="muted small grow">Распознано статей: {parsed.length}</span>
        <button className="btn" onClick={props.onClose}>Отмена</button>
        <button className="btn primary" disabled={!title.trim() || !parsed.length} onClick={() => props.onSave({
          // by lozanovvv_
          ...props.pack,
          codes: [...props.pack.codes, { id: uid('code-'), title: title.trim(), short: short.trim() || undefined, kind, articles: parsed }],
        })}>Добавить</button>
      </>}
    >
      {/* by lozanovvv_ */}
      <div className="grid-3">
        <Field label="Название"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Уголовный кодекс" /></Field>
        <Field label="Сокращение"><input className="input" value={short} onChange={(e) => setShort(e.target.value)} placeholder="УК" /></Field>
        <Field label="Тип">
          <select className="select" value={kind} onChange={(e) => setKind(e.target.value as CodeKind)}>
            {KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Текст" hint="Строки вида «Статья 12. Название», «ч. 1 текст», «Наказание: …»">
        <textarea className="textarea" style={{ minHeight: 260 }} value={text} onChange={(e) => setText(e.target.value)}
          placeholder={'Статья 12. Угроза убийством\nУгроза убийством при наличии оснований опасаться её осуществления.\nНаказание: лишение свободы на 3 года\n\nСтатья 13. Кража\nч. 1 Тайное хищение чужого имущества.\nНаказание: лишение свободы на 2 года'} />
      </Field>
    </Modal>
  )
}
