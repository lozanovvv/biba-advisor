// by lozanovvv_
import { CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Logo, Watermark } from '../../components/ui'
import { decodeForm } from './formLink'
import { postWebhook } from './store'

/** Public page that renders a form from the link and sends answers to Discord. */
export default function FormFillPage() {
  // by lozanovvv_
  const { payload = '' } = useParams()
  const form = decodeForm(payload)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')
  if (!form) return <main className="page"><p className="muted">Ссылка на форму повреждена.</p></main>
  // by lozanovvv_
  const missing = form.q.filter((q) => q.required && q.type !== 'info' && !answers[q.id]?.trim())

  const submit = async () => {
    if (!form.w) {
      setState('done')
      return
    }
    setState('busy')
    try {
      // by lozanovvv_
      const nick = answers[form.q[0]?.id] ?? 'Аноним'
      const fields = form.q.filter((q) => q.type !== 'info').map((q) => ({ name: q.label.slice(0, 256) || '—', value: (answers[q.id] || '—').slice(0, 1024) }))
      await postWebhook(form.w + (form.w.includes('?') ? '&' : '?') + 'wait=true', {
        ...(form.f ? { thread_name: `${form.t}: ${nick}`.slice(0, 100) } : {}),
        embeds: [{ title: form.t, description: `Ответ от **${nick}**`, fields: fields.slice(0, 25), footer: { text: form.n } }],
      })
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка')
      setState('error')
    }
  }
  // by lozanovvv_
  return (
    <main className="page" style={{ maxWidth: 640 }}>
      <div className="row" style={{ marginBottom: 20 }}><Logo /> <span className="muted">{form.n}</span></div>
      {state === 'done' ? (
        <div className="card empty">
          <CheckCircle2 size={36} color="var(--ok)" />
          <h2>Ответ отправлен</h2>
          <p>{form.w ? 'Спасибо! Ответ ушёл руководству.' : 'У этой формы не настроена отправка — ответ никуда не ушёл.'}</p>
        </div>
      ) : (
        <div className="card stack" style={{ gap: 18 }}>
          <h1>{form.t}</h1>
          {form.q.map((q) => (
            <div key={q.id}>
              {q.type === 'info' ? (
                <p className="muted" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{q.label}</p>
              ) : (
                <label className="field">
                  <span className="label">{q.label}{q.required && <span className="danger"> *</span>}</span>
                  {q.type === 'long' ? (
                    <textarea className="textarea" value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                  ) : q.type === 'choice' ? (
                    <select className="select" value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}>
                      <option value="">—</option>
                      {(q.options ?? []).filter(Boolean).map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input className="input" type={q.type === 'number' ? 'number' : 'text'} value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                  )}
                </label>
              )}
            </div>
          ))}
          {/* by lozanovvv_ */}
          {state === 'error' && <p className="danger" style={{ margin: 0 }}>{error}</p>}
          <button className="btn primary" disabled={!!missing.length || state === 'busy'} onClick={submit}>{state === 'busy' ? 'Отправка…' : 'Отправить'}</button>
        </div>
      )}
      <Watermark />
    </main>
  )
}
