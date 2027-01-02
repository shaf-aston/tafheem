/**
 * A surah as an Item: the one shape every tab gives the Item page
 * (stages/read/item-page, shape in its index.js; docs/blueprint.md).
 *
 * Pure: a surah number and what is known about this reader in, an Item out.
 * Every `open` is a target the Quran tab acts on (QuranPanel's openTarget):
 *   { read: { surah, ayah } }   the reader, at an ayah or at the top (ayah null)
 *   { tab: 'memorise', place }  another tab
 *   { item: n }                 another surah's page
 * Words: config/quran.json `surah-page`.
 */
import surahs from './surahs.json'
import { AYAH_REF, LAST_SURAH } from './surahRef'
import QURAN from '../../config/quran.json'

const WORDS = QURAN['surah-page']
const fill = (text, n) => text.replace('{n}', n)

/** The ayah of surah `n` the reader last reached, at or before where the journey is, or null. */
export function stoppedIn(steps, at, n) {
  for (let index = at; index >= 0; index -= 1) {
    const step = steps[index]
    const ref = step?.tab === 'quran' && AYAH_REF.exec(step.value ?? '')
    if (ref && Number(ref[1]) === n) return Number(ref[2])
  }
  return null
}

/** Surah `n` as an Item. `stopped`: the ayah last reached in it, or null. `known`: "42" (% of its words), or null. */
export function surahItem(n, { stopped = null, known = null } = {}) {
  const surah = surahs[n - 1]
  const after = surahs.slice(n, Math.min(n + WORDS.next, LAST_SURAH))
  return {
    id: `quran/${n}`,
    title: { en: surah.en, ar: surah.ar },
    facts: [
      { label: WORDS.facts.ayahs, value: surah.ayahs },
      ...(known === null ? [] : [{ label: WORDS.facts.known, value: `${known}%` }]),
    ],
    start: stopped
      ? { label: fill(WORDS.continue, stopped), open: { read: { surah: n, ayah: stopped } } }
      : { label: WORDS.start, open: { read: { surah: n, ayah: null } } },
    gets: WORDS.gets.map((get) => ({
      ...get,
      open: get.id === 'practise' ? { tab: 'memorise', place: `${n}:1` }
        : { read: { surah: n, ayah: get.id === 'understand' ? 1 : null } },
    })),
    parts: {
      label: WORDS.parts,
      list: Array.from({ length: surah.ayahs }, (_, i) => {
        const ayah = i + 1
        const done = stopped !== null && ayah <= stopped
        return { id: `${n}:${ayah}`, label: String(ayah), name: fill(WORDS[done ? 'ayah-reached' : 'ayah'], ayah), done, open: { read: { surah: n, ayah } } }
      }),
    },
    next: after.map((s) => ({ id: `quran/${s.n}`, title: { en: s.en, ar: s.ar }, say: fill(WORDS['next-say'], s.ayahs), open: { item: s.n } })),
  }
}
