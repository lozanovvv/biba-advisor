// by lozanovvv_
import { BUILTIN_PACKS } from '../data/laws'
import type { LawArticle, LawCode, LawPack, LawPart } from '../data/types'
import { score, tokens } from './search'
import { readStored, useStored } from './storage'

export function useUserPacks() {
  return useStored<LawPack[]>('lawpacks', [])
}

export function useAllPacks(): LawPack[] {
  // by lozanovvv_
  const [user] = useUserPacks()
  // a user pack with the same id overrides the built-in one
  const ids = new Set(user.map((p) => p.id))
  return [...BUILTIN_PACKS.filter((p) => !ids.has(p.id)), ...user]
}
// by lozanovvv_
export function useServer() {
  const packs = useAllPacks()
  const [serverId, setServerId] = useStored<string>('server', BUILTIN_PACKS[0].id)
  const pack = packs.find((p) => p.id === serverId) ?? packs[0]
  return { pack, packs, serverId: pack.id, setServerId }
}

export function currentServerName() {
  const id = readStored('server', BUILTIN_PACKS[0].id)
  return BUILTIN_PACKS.find((p) => p.id === id)?.name ?? id
}

export type Hit = {
  // by lozanovvv_
  code: LawCode
  article: LawArticle
  part?: LawPart
  score: number
}
// by lozanovvv_
/** Full-text search across all articles and parts of a pack. */
export function searchPack(pack: LawPack, query: string, limit = 60): Hit[] {
  const q = query.trim()
  if (!q) return []
  const qt = tokens(q)
  const numQuery = /^\d+(\.\d+)?(\s*ч\.?\s*\d+)?$/i.test(q)
  const hits: Hit[] = []
  for (const code of pack.codes) {
    for (const article of code.articles) {
      // by lozanovvv_
      if (numQuery) {
        const [num, part] = q.toLowerCase().split(/\s*ч\.?\s*/)
        if (article.num === num) {
          const p = part ? article.parts?.find((x) => x.num === part) : undefined
          hits.push({ code, article, part: p, score: 100 })
        }
        continue
      }
      // by lozanovvv_
      const base = `${article.num} ${article.title} ${article.text ?? ''} ${article.punishment ?? ''}`
      const s = score(base, qt)
      if (s) hits.push({ code, article, score: s + (score(article.title, qt) ? 5 : 0) })
      for (const part of article.parts ?? []) {
        const ps = score(`${base} ${part.title ?? ''} ${part.text ?? ''} ${part.punishment ?? ''}`, qt)
        if (ps && !s) hits.push({ code, article, part, score: ps })
      }
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}

export function articleRef(code: LawCode, article: LawArticle, part?: LawPart) {
  // by lozanovvv_
  const c = code.short ?? code.title
  return `ст. ${article.num}${part ? ` ч. ${part.num}` : ''} ${c}`
}
// by lozanovvv_
export function punishmentSummary(article: LawArticle) {
  if (article.punishment) return article.punishment
  const n = article.parts?.length ?? 0
  if (!n) return ''
  return `${n} ${n === 1 ? 'наказание' : n < 5 ? 'наказания' : 'наказаний'} по частям`
}

/**
 * Parses plain text of a code into articles. Understands lines like
 *   "Статья 12. Название" / "12. Название" / "ч. 1 текст" / "Часть 2. текст"
 *   "Наказание: ..." (applies to the last part or article)
 */
export function parseCodeText(text: string): LawArticle[] {
  // by lozanovvv_
  const out: LawArticle[] = []
  let art: LawArticle | null = null
  let part: LawPart | null = null
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const mArt = line.match(/^(?:статья|ст\.)\s*(\d+(?:\.\d+)*)\.?\s*(.*)$/i) || line.match(/^(\d+(?:\.\d+)*)\.\s+(.+)$/)
    // by lozanovvv_
    const mPart = line.match(/^(?:ч\.|часть)\s*(\d+)\.?\s*(.*)$/i)
    const mPun = line.match(/^(?:наказание|санкция)\s*[:\-–]\s*(.+)$/i)
    if (mArt && !mPart) {
      art = { num: mArt[1], title: mArt[2] || `Статья ${mArt[1]}` }
      part = null
      out.push(art)
    } else if (mPart && art) {
      part = { num: mPart[1], text: mPart[2] }
      art.parts = [...(art.parts ?? []), part]
    } else if (mPun && art) {
      // by lozanovvv_
      if (part) part.punishment = mPun[1]
      else art.punishment = mPun[1]
    } else if (art) {
      if (part) part.text = [part.text, line].filter(Boolean).join(' ')
      else art.text = [art.text, line].filter(Boolean).join(' ')
    }
  }
  return out
}
