/**
 * Saved words: from the Qur'an reader or a Daleel search (components/grammar/SaveWord.jsx).
 *
 * Kept on the learner's shelf under progressKey, so an account carries them to
 * any device and Start over forgets them with the rest of the record. A saved
 * word is saved as a word of the quiz table, found by its lemma, so Review asks
 * it like any other and the store files the answer under its meaningKey. It
 * waits in Review until the store calls it known; from then on the store's own
 * spacing brings it back, as for every word.
 */
import { progressKey, readSaved } from '../store/stored'
import { bareForm, hasDiacritics } from '../text/arabicText'

export const SAVED_WORDS = progressKey('saved-words')

/** Every saved word, oldest first: `{ key, lemma, root }`; key is null for a word Review cannot ask. */
export const readSavedWords = () => readSaved(SAVED_WORDS, [])

/**
 * The table word a word is, by its lemma, or null: a particle the lists leave
 * out cannot be asked. Compared normalised, since a shadda and its vowel are
 * written in either order. A lemma typed without vowels (a Daleel search) is
 * matched by its letters, but only when one lemma alone has them: never a guess.
 */
export function tableWordFor(lemma, words, coverage) {
  const wanted = lemma?.normalize()
  let at = wanted ? coverage.lemmas.findIndex((one) => one.normalize() === wanted) : -1
  if (at < 0 && wanted && !hasDiacritics(wanted)) {
    const bare = bareForm(wanted)
    const same = coverage.lemmas.flatMap((one, i) => (bareForm(one) === bare ? [i] : []))
    if (same.length === 1) [at] = same
  }
  return at < 0 ? null : words.find((word) => word.lemmas?.includes(at)) ?? null
}

/** The saved entry for a word and the table word it is, if any. */
export const savedEntry = (word, match) => ({ key: match?.meaningKey ?? null, lemma: word.lemma, root: word.root ?? '' })

/**
 * The saved words Review asks besides what the store says is due: any the
 * store does not call known yet, each once, and none already in `due`.
 */
export function savedToAsk(saved, summary, due) {
  const known = new Set(summary.filter((row) => row.known).map((row) => row.item))
  const owed = new Set(due)
  return [...new Set(saved.map((entry) => entry.key))].filter((key) => key && !known.has(key) && !owed.has(key))
}
