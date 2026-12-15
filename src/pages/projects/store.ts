// by lozanovvv_
import { useParams } from 'react-router-dom'
import { uid, useStored } from '../../lib/storage'

export type Member = { id: string; nick: string; rank: string; discord?: string; joined: string }
export type Section = { id: string; heading: string; body: string }
export type Page = { id: string; sections: Section[] }
export type Signer = { author: string; position: string; date: string }
export type Doc = {
  id: string
  title: string
  code: string
  pages: Page[]
  signers: Signer[]
  channelId?: string
  x: number
  y: number
  updatedAt: string
}
// by lozanovvv_
export type Note = { id: string; text: string; x: number; y: number }
export type CaseTemplate = { id: string; title: string; steps: string[]; x: number; y: number }
export type Case = {
  id: string
  tplId: string
  title: string
  assignee: string
  status: 'open' | 'closed'
  done: number[]
  createdAt: string
}
export type Question = { id: string; type: 'short' | 'long' | 'choice' | 'number' | 'info'; label: string; options?: string[]; required?: boolean }
export type Form = { id: string; title: string; slug: string; questions: Question[]; channelId?: string; forum: boolean; createdAt: string }
export type Channel = { id: string; name: string; webhook: string; message: string }
export type DocStyle = { header: string; subheader: string; motto: string; emblemUrl: string; footer: string; sealText: string }
export type AuditEntry = { at: string; text: string }
// by lozanovvv_
export type Project = {
  id: string
  name: string
  slug: string
  createdAt: string
  leader: string
  deputies: string[]
  members: Member[]
  docs: Doc[]
  notes: Note[]
  templates: CaseTemplate[]
  cases: Case[]
  forms: Form[]
  channels: Channel[]
  style: DocStyle
  audit: AuditEntry[]
}

export const today = () => new Date().toLocaleDateString('ru-RU')
// by lozanovvv_
export function slugify(s: string) {
  const map: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y', э: 'e', ю: 'yu', я: 'ya' }
  return s.toLowerCase().split('').map((c) => map[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
}

export function newDoc(x = 0, y = 0, author = ''): Doc {
  return {
    id: uid('d'), title: 'Новый документ', code: 'DOC-0001', x, y, updatedAt: new Date().toISOString(),
    pages: [{ id: uid('pg'), sections: [{ id: uid('s'), heading: '', body: 'Текст документа…' }] }],
    // by lozanovvv_
    signers: [{ author, position: '', date: today() }],
  }
}
// by lozanovvv_
export function newProject(name: string, leader: string): Project {
  return {
    id: uid('p'), name, slug: slugify(name) || 'project', createdAt: new Date().toISOString(), leader, deputies: [],
    members: [], docs: [], notes: [], templates: [], cases: [], forms: [], channels: [],
    style: { header: name.toUpperCase(), subheader: 'Внутренний документ', motto: '', emblemUrl: '', footer: 'Штат, г. Лос-Сантос', sealText: name },
    audit: [{ at: new Date().toISOString(), text: 'Проект создан' }],
  }
}

export function useProjects() {
  // by lozanovvv_
  return useStored<Project[]>('projects', [])
}
// by lozanovvv_
/** Current project from the URL plus an updater that also writes to the audit log. */
export function useProject() {
  const { projectId } = useParams()
  const [projects, setProjects] = useProjects()
  const project = projects.find((p) => p.id === projectId)
  const update = (fn: (p: Project) => Project, audit?: string) =>
    setProjects((all) =>
      all.map((p) => {
        if (p.id !== projectId) return p
        const next = fn(p)
        return audit ? { ...next, audit: [{ at: new Date().toISOString(), text: audit }, ...next.audit].slice(0, 200) } : next
      }),
    )
  return { project, update, projects, setProjects }
}

/** Send a message to a Discord channel via its webhook. */
export async function postWebhook(url: string, body: Record<string, unknown>) {
  // by lozanovvv_
  if (!/^https:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/webhooks\//.test(url)) throw new Error('Неверный адрес вебхука')
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!res.ok) throw new Error(`Discord ответил ${res.status}`)
}
