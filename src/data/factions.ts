// by lozanovvv_
import type { CodeKind } from './types'

export type FactionPreset = {
  id: string
  name: string
  /** Which code kinds go to the memo columns, in order. */
  kinds: CodeKind[]
  /** Memo block ids for the procedure column (empty = all). */
  memo: string[]
}

export const FACTIONS: FactionPreset[] = [
  { id: 'police', name: 'Полиция / шериф', kinds: ['criminal', 'admin'], memo: ['arrest-order', 'arrest-grounds', 'rights', 'traffic-stop'] },
  // by lozanovvv_
  { id: 'traffic', name: 'ДПС / дорожная полиция', kinds: ['admin', 'traffic'], memo: ['traffic-stop', 'arrest-grounds'] },
  { id: 'fib', name: 'Спецслужба (ФСБ / FIB)', kinds: ['criminal', 'procedural'], memo: ['arrest-order', 'rights'] },
  // by lozanovvv_
  { id: 'army', name: 'Армия / нацгвардия', kinds: ['criminal', 'admin'], memo: ['arrest-grounds'] },
  { id: 'prosecutor', name: 'Прокуратура / суд', kinds: ['criminal', 'procedural', 'constitution'], memo: [] },
  { id: 'lawyer', name: 'Адвокатура', kinds: ['criminal', 'procedural', 'constitution'], memo: ['rights'] },
  { id: 'ems', name: 'Медики (EMS)', kinds: ['admin', 'other'], memo: [] },
]
