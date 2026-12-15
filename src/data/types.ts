// by lozanovvv_
/** One part ("часть") of an article. */
export type LawPart = {
  num: string
  title?: string
  text?: string
  punishment?: string
}

/** One article of a code. Either has its own punishment or a list of parts. */
export type LawArticle = {
  // by lozanovvv_
  num: string
  title: string
  text?: string
  punishment?: string
  parts?: LawPart[]
  note?: string
}
// by lozanovvv_
export type CodeKind = 'constitution' | 'criminal' | 'admin' | 'procedural' | 'traffic' | 'other'

export type LawCode = {
  id: string
  title: string
  short?: string
  kind: CodeKind
  chapters?: { title: string; from: string }[]
  articles: LawArticle[]
}

/** A free-form block of the faction memo, e.g. "Порядок задержания". */
export type MemoBlock = {
  // by lozanovvv_
  id: string
  title: string
  items: string[]
}
// by lozanovvv_
export type LawPack = {
  id: string
  name: string
  project?: string
  updated?: string
  codes: LawCode[]
  memo?: MemoBlock[]
  changelog?: { date: string; text: string }[]
}

export type Faction = {
  // by lozanovvv_
  id: string
  name: string
  /** Codes shown as columns, in order. */
  codes: CodeKind[] | string[]
  /** Memo blocks ids to show in the last column. */
  memo: string[]
}
