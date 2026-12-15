// by lozanovvv_
import { ChevronRight, Download, History, LayoutTemplate, Send, SlidersHorizontal, Trash2, UserCog, UserPlus, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field, Modal, toast } from '../../components/ui'
import { downloadJson, uid } from '../../lib/storage'
import { Paper } from './DocEditor'
import { newDoc, postWebhook, slugify, useProject, type Channel } from './store'

type Sub = 'main' | 'name' | 'discord' | 'style'

export default function ProjectSettingsPage() {
  // by lozanovvv_
  const { project, update, setProjects } = useProject()
  const [sub, setSub] = useState<Sub>('main')
  const [audit, setAudit] = useState(false)
  const [deputy, setDeputy] = useState('')
  const [channel, setChannel] = useState<Channel | null>(null)
  const nav = useNavigate()
  if (!project) return null

  const back = <button className="btn ghost sm" style={{ marginBottom: 8, paddingLeft: 0 }} onClick={() => setSub('main')}>← Настройки</button>
  // by lozanovvv_
  if (sub === 'name') {
    return (
      <div className="ws-page" style={{ maxWidth: 900 }}>
        {back}
        <h1 style={{ marginBottom: 18 }}>Название и адрес</h1>
        <div className="card stack">
          <Field label="Название"><input className="input" value={project.name} onChange={(e) => update((p) => ({ ...p, name: e.target.value }))} /></Field>
          <Field label="Адрес" hint="Латиница, цифры и дефисы. Используется в коде документов и ссылках">
            <input className="input" value={project.slug} onChange={(e) => update((p) => ({ ...p, slug: slugify(e.target.value) }))} />
          </Field>
        </div>
        <div className="card stack" style={{ marginTop: 14 }}>
          <div>
            <h3>Экспорт проекта</h3>
            <div className="muted">JSON-файл со всеми документами, составом, делами и формами</div>
          </div>
          <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => downloadJson(`${project.slug}.json`, project)}><Download size={14} /> Скачать</button>
        </div>
        {/* by lozanovvv_ */}
        <div className="card stack" style={{ marginTop: 14 }}>
          <div>
            <h3>Удаление проекта</h3>
            <div className="muted">Документы, формы и дела будут безвозвратно удалены</div>
          </div>
          <button className="btn danger" style={{ alignSelf: 'flex-start' }} onClick={() => {
            if (!confirm(`Удалить проект «${project.name}» навсегда?`)) return
            setProjects((all) => all.filter((p) => p.id !== project.id))
            nav('/projects')
          }}>Удалить проект</button>
        </div>
      </div>
    )
  }

  if (sub === 'discord') {
    // by lozanovvv_
    return (
      <div className="ws-page" style={{ maxWidth: 900 }}>
        {back}
        <h1 style={{ marginBottom: 18 }}>Публикация в Discord</h1>
        <div className="card tight">
          <div className="card-row" style={{ alignItems: 'flex-start' }}>
            <span className="avatar" style={{ borderRadius: 10 }}><Send size={15} /></span>
            <div className="grow">
              <b>Каналы</b>
              <div className="small muted">{project.channels.length ? `${project.channels.length} подключено` : 'Каналов нет'}</div>
              <button className="btn sm" style={{ marginTop: 10 }} onClick={() => setChannel({ id: uid('ch'), name: '', webhook: '', message: '' })}>Добавить канал</button>
            </div>
          </div>
          {/* by lozanovvv_ */}
          {project.channels.map((c) => (
            <div key={c.id} className="card-row">
              <span className="grow"><b>{c.name}</b><div className="small faint">{c.webhook.replace(/\/[\w-]+$/, '/••••')}</div></span>
              <button className="btn sm" onClick={async () => {
                try { await postWebhook(c.webhook, { content: `Проверка связи из проекта «${project.name}»` }); toast('Сообщение отправлено') } catch (e) { toast(e instanceof Error ? e.message : 'Ошибка') }
              }}>Проверить</button>
              <button className="btn sm" onClick={() => setChannel(c)}>Изменить</button>
              <button className="btn sm icon" title="Удалить" onClick={() => update((p) => ({ ...p, channels: p.channels.filter((x) => x.id !== c.id) }), `Удалён канал «${c.name}»`)}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        {channel && (
          <Modal title="Добавить канал" sub="Документы публикуются в канал, выбранный на странице документа" onClose={() => setChannel(null)}
            foot={<><button className="btn" onClick={() => setChannel(null)}>Отмена</button><button className="btn primary" disabled={!channel.name.trim() || !channel.webhook.trim()} onClick={() => {
              // by lozanovvv_
              update((p) => ({ ...p, channels: [...p.channels.filter((x) => x.id !== channel.id), channel] }), `Сохранён канал «${channel.name}»`)
              setChannel(null)
            }}>Сохранить</button></>}>
            <Field label="Название" hint="Видно только руководству"><input className="input" autoFocus value={channel.name} placeholder="На одобрение администрации" onChange={(e) => setChannel({ ...channel, name: e.target.value })} /></Field>
            <Field label="URL вебхука" hint="Настройки канала в Discord → Интеграции → Вебхуки"><input className="input" value={channel.webhook} placeholder="https://discord.com/api/webhooks/…" onChange={(e) => setChannel({ ...channel, webhook: e.target.value.trim() })} /></Field>
            <Field label="Текст сообщения" hint="Отправится вместе с документом. Чтобы упомянуть роль, вставьте <@&ID роли>">
              <textarea className="textarea" value={channel.message} placeholder="<@&ID> — опубликован новый документ" onChange={(e) => setChannel({ ...channel, message: e.target.value })} />
            </Field>
          </Modal>
        )}
      </div>
    )
  }
  // by lozanovvv_
  if (sub === 'style') {
    const s = project.style
    const set = (patch: Partial<typeof s>) => update((p) => ({ ...p, style: { ...p.style, ...patch } }))
    const sample = project.docs[0] ?? { ...newDoc(), title: 'Пример документа' }
    return (
      <div className="ws-page">
        {back}
        <h1 style={{ marginBottom: 18 }}>Стиль документов</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, alignItems: 'start' }}>
          <div className="card stack">
            <Field label="Шапка"><input className="input" value={s.header} onChange={(e) => set({ header: e.target.value })} /></Field>
            <Field label="Подзаголовок"><input className="input" value={s.subheader} onChange={(e) => set({ subheader: e.target.value })} /></Field>
            <Field label="Девиз" hint="Мелкий текст справа сверху"><input className="input" value={s.motto} onChange={(e) => set({ motto: e.target.value })} /></Field>
            <Field label="Ссылка на эмблему" hint="PNG/SVG по прямой ссылке. Используйте только изображения, на которые у вас есть права">
              <input className="input" value={s.emblemUrl} placeholder="https://…/emblem.png" onChange={(e) => set({ emblemUrl: e.target.value.trim() })} />
            </Field>
            <Field label="Подвал (адрес)"><textarea className="textarea" style={{ minHeight: 60 }} value={s.footer} onChange={(e) => set({ footer: e.target.value })} /></Field>
            <Field label="Текст печати"><input className="input" value={s.sealText} onChange={(e) => set({ sealText: e.target.value })} /></Field>
          </div>
          <Paper doc={sample} page={sample.pages[0]} index={sample.pages.length - 1} style={s} />
        </div>
      </div>
    )
  }
  // by lozanovvv_
  const Row = (p: { icon: ReactNode; title: string; text?: string; onClick: () => void }) => (
    <button className="card-row" style={{ width: '100%', background: 'none', border: 0, borderTop: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left' }} onClick={p.onClick}>
      <span className="avatar" style={{ borderRadius: 10, width: 32, height: 32 }}>{p.icon}</span>
      <span className="grow"><b>{p.title}</b>{p.text && <div className="small muted">{p.text}</div>}</span>
      <ChevronRight size={16} className="muted" />
    </button>
  )

  return (
    <div className="ws-page" style={{ maxWidth: 1000 }}>
      <h1 style={{ marginBottom: 18 }}>Настройки</h1>
      <div className="stack">
        <div className="card tight">
          <div className="card-row"><UserCog size={16} className="muted" /><h3>Руководство</h3></div>
          <div className="card-row" style={{ borderTop: 0 }}>
            <span className="muted" style={{ width: 160 }}>Лидер</span>
            <input className="input" style={{ maxWidth: 360 }} value={project.leader} onChange={(e) => update((p) => ({ ...p, leader: e.target.value }))} />
          </div>
          {/* by lozanovvv_ */}
          <div className="card-row" style={{ alignItems: 'flex-start' }}>
            <span className="muted" style={{ width: 160, paddingTop: 8 }}>Заместители</span>
            <div className="stack" style={{ gap: 8 }}>
              {!project.deputies.length && <span className="faint" style={{ paddingTop: 8 }}>Нет заместителей</span>}
              {project.deputies.map((d) => (
                <div key={d} className="row"><span className="avatar" style={{ width: 26, height: 26, fontSize: 10 }}>{d.slice(0, 2)}</span>{d}
                  <button className="btn ghost sm icon" title="Убрать" onClick={() => update((p) => ({ ...p, deputies: p.deputies.filter((x) => x !== d) }), `${d} больше не заместитель`)}><X size={13} /></button>
                </div>
              ))}
              <div className="row">
                <input className="input" style={{ width: 220, height: 34 }} placeholder="Ник заместителя" value={deputy} onChange={(e) => setDeputy(e.target.value)} />
                <button className="btn sm" disabled={!deputy.trim()} onClick={() => { update((p) => ({ ...p, deputies: [...p.deputies, deputy.trim()] }), `${deputy.trim()} назначен заместителем`); setDeputy('') }}><UserPlus size={14} /> Добавить заместителя</button>
              </div>
            </div>
          </div>
          <Row icon={<History size={15} />} title="Аудит действий" text={`${project.audit.length} записей`} onClick={() => setAudit(true)} />
        </div>

        <div className="card tight">
          <div className="card-row"><SlidersHorizontal size={16} className="muted" /><h3>Название и адрес</h3></div>
          <Row icon={<SlidersHorizontal size={15} />} title={project.name} text={`/${project.slug}`} onClick={() => setSub('name')} />
        </div>
        <div className="card tight">
          <div className="card-row"><Send size={16} className="muted" /><h3>Публикация в Discord</h3></div>
          <Row icon={<Send size={15} />} title="Каналы" text={project.channels.length ? `${project.channels.length} шт.` : 'Каналов нет'} onClick={() => setSub('discord')} />
        </div>
        <div className="card tight">
          <div className="card-row"><LayoutTemplate size={16} className="muted" /><h3>Стиль документов</h3></div>
          <Row icon={<LayoutTemplate size={15} />} title="Шапка, эмблема и печать" text={project.style.header} onClick={() => setSub('style')} />
        </div>
      </div>
      {/* by lozanovvv_ */}
      {audit && (
        <Modal title="Аудит действий" sub={project.name} onClose={() => setAudit(false)}>
          {project.audit.map((a, i) => (
            <div key={i} className="row" style={{ alignItems: 'flex-start' }}>
              <span className="small faint" style={{ width: 120, flex: 'none' }}>{new Date(a.at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <span>{a.text}</span>
            </div>
          ))}
        </Modal>
      )}
    </div>
  )
}
