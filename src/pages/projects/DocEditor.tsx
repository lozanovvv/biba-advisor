// by lozanovvv_
import { ArrowLeft, Download, FilePlus2, FileText, Plus, Send, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Field, Modal, toast } from '../../components/ui'
import { uid } from '../../lib/storage'
import { postWebhook, today, useProject, type Doc, type DocStyle, type Page } from './store'

/** Printable A4-like page used both in the preview and for "Скачать" (print to PDF). */
export function Paper({ doc, page, index, style }: { doc: Doc; page: Page; index: number; style: DocStyle }) {
  // by lozanovvv_
  const last = index === doc.pages.length - 1
  return (
    <div className="paper">
      <div className="ph">
        {style.emblemUrl ? <img src={style.emblemUrl} alt="" /> : <span />}
        <span>{style.motto}</span>
      </div>
      <div className="pt">
        <b>{style.header}</b>
        <small style={{ fontSize: 9, marginTop: 2 }}>{style.subheader}</small>
        <small style={{ marginTop: 6 }}>{doc.title}</small>
        <small>Страница {index + 1}, {doc.code}</small>
        <small>{doc.signers[0]?.date}</small>
      </div>
      {/* by lozanovvv_ */}
      <div className="pc">
        {page.sections.map((s) => (
          <div key={s.id}>
            {s.heading && <h4>{s.heading}</h4>}
            {s.body}
          </div>
        ))}
      </div>
      {last && (
        <div className="pf">
          <div className="seal">{style.sealText}</div>
          <div style={{ textAlign: 'center', whiteSpace: 'pre-line' }}>{style.footer}</div>
          <div className="stack" style={{ gap: 6 }}>
            {doc.signers.map((s, i) => (
              <div key={i} className="sign">
                <i>{s.author}</i>
                {s.position}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
// by lozanovvv_
export default function DocEditorPage() {
  const { docId } = useParams()
  const { project, update } = useProject()
  const nav = useNavigate()
  const [publishing, setPublishing] = useState(false)
  if (!project) return null
  const doc = project.docs.find((d) => d.id === docId)
  if (!doc) {
    return (
      <div className="ws-page">
        <p className="muted">Документ не найден.</p>
        <Link className="btn" to={`/p/${project.id}/board`}>К документообороту</Link>
      </div>
    )
  }

  const set = (patch: Partial<Doc>) =>
    update((p) => ({ ...p, docs: p.docs.map((d) => (d.id === doc.id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d)) }))
  const setPage = (pi: number, page: Page) => set({ pages: doc.pages.map((p, i) => (i === pi ? page : p)) })
  // by lozanovvv_
  const remove = () => {
    if (!confirm(`Удалить документ «${doc.title}»?`)) return
    update((p) => ({ ...p, docs: p.docs.filter((d) => d.id !== doc.id) }), `Удалён документ «${doc.title}»`)
    nav(`/p/${project.id}/board`)
  }

  return (
    <div className="doc-editor" style={{ padding: 0 }}>
      <div className="stack" style={{ gap: 12, minWidth: 0 }}>
        <div className="pane row" style={{ padding: '12px 16px' }}>
          <Link to={`/p/${project.id}/board`} className="btn ghost icon" title="Назад"><ArrowLeft size={16} /></Link>
          <FileText size={18} className="muted" />
          <h2 className="grow">{doc.code}</h2>
          <button className="btn sm" onClick={() => setPublishing(true)}><Send size={14} /> В Discord</button>
          <button className="btn sm icon danger" title="Удалить документ" onClick={remove}><Trash2 size={14} /></button>
        </div>
        {/* by lozanovvv_ */}
        <div className="pane stack" style={{ gap: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 220px', gap: 12 }}>
            <Field label="Название"><input className="input" value={doc.title} onChange={(e) => set({ title: e.target.value })} /></Field>
            <Field label="Код документа"><input className="input" value={doc.code} onChange={(e) => set({ code: e.target.value })} /></Field>
          </div>

          {doc.pages.map((page, pi) => (
            <div key={page.id} className="stack" style={{ gap: 10 }}>
              <div className="row">
                <b className="grow">Страница {pi + 1}</b>
                <button className="btn ghost sm" onClick={() => setPage(pi, { ...page, sections: [...page.sections, { id: uid('s'), heading: '', body: '' }] })}><Plus size={14} /> Добавить секцию</button>
                {doc.pages.length > 1 && (
                  <button className="btn ghost sm icon" title="Удалить страницу" onClick={() => set({ pages: doc.pages.filter((_, i) => i !== pi) })}><Trash2 size={14} /></button>
                )}
              </div>
              {page.sections.map((s, si) => (
                <div key={s.id} className="stack" style={{ gap: 6 }}>
                  <div className="row">
                    <input className="input" style={{ height: 32, background: 'transparent', borderColor: 'transparent', paddingLeft: 0 }} placeholder="Без заголовка" value={s.heading}
                      onChange={(e) => setPage(pi, { ...page, sections: page.sections.map((x, k) => (k === si ? { ...x, heading: e.target.value } : x)) })} />
                    {page.sections.length > 1 && (
                      <button className="btn ghost sm icon" title="Удалить секцию" onClick={() => setPage(pi, { ...page, sections: page.sections.filter((_, k) => k !== si) })}><X size={14} /></button>
                    )}
                  </div>
                  {/* by lozanovvv_ */}
                  <textarea className="textarea" value={s.body} placeholder="Пример содержимого…"
                    onChange={(e) => setPage(pi, { ...page, sections: page.sections.map((x, k) => (k === si ? { ...x, body: e.target.value } : x)) })} />
                </div>
              ))}
            </div>
          ))}

          <button className="btn" style={{ borderStyle: 'dashed', height: 44 }} onClick={() => set({ pages: [...doc.pages, { id: uid('pg'), sections: [{ id: uid('s'), heading: '', body: '' }] }] })}>
            <FilePlus2 size={15} /> Добавить страницу
          </button>

          <div className="stack" style={{ gap: 10 }}>
            <b>Подпись</b>
            {doc.signers.map((s, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
                <Field label="Автор"><input className="input" value={s.author} onChange={(e) => set({ signers: doc.signers.map((x, k) => (k === i ? { ...x, author: e.target.value } : x)) })} /></Field>
                <Field label="Должность"><input className="input" value={s.position} onChange={(e) => set({ signers: doc.signers.map((x, k) => (k === i ? { ...x, position: e.target.value } : x)) })} /></Field>
                <Field label="Дата"><input className="input" value={s.date} onChange={(e) => set({ signers: doc.signers.map((x, k) => (k === i ? { ...x, date: e.target.value } : x)) })} /></Field>
                <button className="btn icon" disabled={doc.signers.length < 2} title="Убрать подписанта" onClick={() => set({ signers: doc.signers.filter((_, k) => k !== i) })}><X size={14} /></button>
              </div>
            ))}
            <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => set({ signers: [...doc.signers, { author: '', position: '', date: today() }] })}><Plus size={14} /> Добавить подписанта</button>
          </div>
        </div>
      </div>
      {/* by lozanovvv_ */}
      <div className="pane preview-pane">
        <div className="row" style={{ marginBottom: 12 }}>
          <h2 className="grow">Превью <span className="small muted" style={{ fontWeight: 400 }}>{doc.pages.length} стр.</span></h2>
          <button className="btn sm" onClick={() => window.print()} title="Сохранить как PDF через печать"><Download size={14} /> Скачать</button>
        </div>
        <div className="print-area">
          {doc.pages.map((p, i) => <Paper key={p.id} doc={doc} page={p} index={i} style={project.style} />)}
        </div>
      </div>

      {publishing && <PublishModal doc={doc} onClose={() => setPublishing(false)} />}
    </div>
  )
}
// by lozanovvv_
function PublishModal({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const { project, update } = useProject()
  const [channelId, setChannelId] = useState(doc.channelId ?? project?.channels[0]?.id ?? '')
  const [busy, setBusy] = useState(false)
  if (!project) return null
  const channel = project.channels.find((c) => c.id === channelId)

  const send = async () => {
    if (!channel) return
    setBusy(true)
    try {
      // by lozanovvv_
      const text = doc.pages.flatMap((p) => p.sections.map((s) => (s.heading ? `**${s.heading}**\n` : '') + s.body)).join('\n\n')
      await postWebhook(channel.webhook, {
        content: channel.message || undefined,
        embeds: [{
          title: `${doc.title} · ${doc.code}`,
          description: text.slice(0, 4000),
          footer: { text: doc.signers.map((s) => `${s.author}${s.position ? ', ' + s.position : ''}`).join(' · ') + ` · ${doc.signers[0]?.date ?? ''}` },
        }],
      })
      update((p) => ({ ...p, docs: p.docs.map((d) => (d.id === doc.id ? { ...d, channelId } : d)) }), `Документ «${doc.title}» опубликован в «${channel.name}»`)
      toast('Опубликовано в Discord')
      onClose()
    } catch (e) {
      // by lozanovvv_
      toast(e instanceof Error ? e.message : 'Ошибка отправки')
    } finally {
      setBusy(false)
    }
  }
  // by lozanovvv_
  return (
    <Modal title="Опубликовать в Discord" sub="Текст документа уйдёт в канал через вебхук" onClose={onClose}
      foot={<><button className="btn" onClick={onClose}>Отмена</button><button className="btn primary" disabled={!channel || busy} onClick={send}>{busy ? 'Отправка…' : 'Опубликовать'}</button></>}>
      {project.channels.length ? (
        <Field label="Канал">
          <select className="select" value={channelId} onChange={(e) => setChannelId(e.target.value)}>
            {project.channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
      ) : (
        <p className="muted">Каналов нет. Добавьте вебхук в <Link to={`/p/${project.id}/settings`} className="link-under">настройках проекта</Link>.</p>
      )}
    </Modal>
  )
}
