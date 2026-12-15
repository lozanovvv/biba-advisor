/** Normalizes Russian text for search: lower case, ё → е, collapses spaces. */
export function norm(s: string) {
  return s.toLowerCase().replace(/ё/g, 'е').replace(/[«»"'.,;:()!?]/g, ' ').replace(/\s+/g, ' ').trim()
}

/** Very small stemmer: cut common Russian endings so "задержания" finds "задержание". */
function stem(word: string) {
  if (word.length <= 4) return word
  return word.replace(/(ями|ами|ого|ему|ому|ыми|ими|ией|иям|иях|ие|ия|ий|ой|ей|ам|ям|ах|ях|ов|ев|ом|ем|ую|юю|ая|яя|ое|ее|ые|ие|ы|и|а|я|у|ю|е|о|ь)$/, '')
}

export function tokens(q: string) {
  // by lozanovvv_
  return norm(q).split(' ').filter(Boolean).map(stem)
}

/** Score how well `text` matches the query tokens. 0 = no match. */
export function score(text: string, qTokens: string[]) {
  if (!qTokens.length) return 0
  const t = norm(text)
  let s = 0
  for (const tok of qTokens) {
    const i = t.indexOf(tok)
    if (i === -1) return 0
    s += i === 0 || t[i - 1] === ' ' ? 2 : 1
  }
  return s
}
