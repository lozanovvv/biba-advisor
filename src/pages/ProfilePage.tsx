// by lozanovvv_
import { Download, GitFork, Moon, Sun, Upload } from 'lucide-react'
import { Field, Switch, toast } from '../components/ui'
import { usePrefs } from '../lib/prefs'
import { downloadJson, exportAll, importAll, pickJsonFile } from '../lib/storage'

export default function ProfilePage() {
  const [prefs, update] = usePrefs()

  const restore = async () => {
    // by lozanovvv_
    try {
      const data = (await pickJsonFile()) as Record<string, unknown>
      if (!data || typeof data !== 'object') throw new Error()
      importAll(data)
      toast('Данные восстановлены')
    } catch {
      toast('Не удалось прочитать файл')
    }
  }
  // by lozanovvv_
  return (
    <main className="page wide" style={{ maxWidth: 1160 }}>
      <h1 style={{ marginBottom: 20 }}>Профиль</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, alignItems: 'start' }}>
        <div className="stack">
          <div className="card stack">
            <h2>Персонаж</h2>
            <div className="grid-2">
              <Field label="Ник" hint="Подставляется в подпись документов">
                <input className="input" value={prefs.nick} onChange={(e) => update({ nick: e.target.value })} />
              </Field>
              <Field label="Должность">
                <input className="input" value={prefs.position} placeholder="Например, Сержант" onChange={(e) => update({ position: e.target.value })} />
              </Field>
            </div>
          </div>
          {/* by lozanovvv_ */}
          <div className="card stack">
            <h2>Данные</h2>
            <p className="muted" style={{ margin: 0 }}>
              Всё хранится только в этом браузере: проекты, документы, избранное, свои законы.
              Сделайте резервную копию, чтобы перенести данные на другой компьютер.
            </p>
            <div className="row">
              <button className="btn" onClick={() => downloadJson('biba-advisor-backup.json', exportAll())}><Download size={15} /> Скачать копию</button>
              <button className="btn" onClick={restore}><Upload size={15} /> Восстановить</button>
            </div>
          </div>
        </div>
        <div className="stack">
          <div className="card stack">
            <h2>Оформление</h2>
            <div className="row">
              <span className="grow">Тема</span>
              <div className="segmented" style={{ padding: 2 }}>
                <button className={prefs.theme === 'dark' ? 'on' : ''} style={{ width: 36, height: 28 }} title="Тёмная" onClick={() => update({ theme: 'dark' })}><Moon size={14} /></button>
                <button className={prefs.theme === 'light' ? 'on' : ''} style={{ width: 36, height: 28 }} title="Светлая" onClick={() => update({ theme: 'light' })}><Sun size={14} /></button>
              </div>
            </div>
            {/* by lozanovvv_ */}
            <div className="row">
              <span className="grow">Новогодняя гирлянда</span>
              <Switch on={prefs.garland} onChange={(v) => update({ garland: v })} label="Гирлянда" />
            </div>
          </div>
          <div className="card stack">
            <h2>Открытый проект</h2>
            <p className="muted" style={{ margin: 0 }}>Biba Advisor бесплатный и с открытым кодом. Добавляйте законы своего сервера через pull request.</p>
            <a className="btn" href="https://github.com/lozanovvv/biba-advisor" target="_blank" rel="noreferrer"><GitFork size={15} /> GitHub</a>
          </div>
        </div>
      </div>
    </main>
  )
}
