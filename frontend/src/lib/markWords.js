/**
 * The words of a question found in a quotation, as pieces to mark. Pure.
 *
 * The book keeps its own spelling, so the typed word is matched with any
 * vowel mark or tatweel allowed between its letters and any alef form for
 * alef: صلاة finds الصَّلَاةِ. English words match from a word's start to its
 * end, any case, so debt marks debtor. Words under three letters stay unmarked:
 * "of" in every line is noise, not a find.
 */
import { foldForSearch } from './arabicText'

const MARKS = '[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*'
const ALEF = '[اأإآٱ]'
const MIN_LETTERS = 3

const escape = (letter) => letter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function patternFor(word) {
  if (/[ء-ي]/.test(word)) {
    return [...word].map((l) => (l === 'ا' ? ALEF : escape(l))).join(MARKS) + MARKS
  }
  return `\\b${escape(word)}[a-z']*`
}

/** [{ text, hit }] covering `text` in order; one unmarked piece when nothing matches. */
export function markWords(text, query) {
  const words = [...new Set(foldForSearch(query).split(' '))].filter((w) => w.length >= MIN_LETTERS)
  if (!text || !words.length) return [{ text: text ?? '', hit: false }]

  const found = new RegExp(`(${words.map(patternFor).join('|')})`, 'giu')
  return text
    .split(found)
    .filter(Boolean)
    .map((piece) => ({ text: piece, hit: new RegExp(`^(?:${found.source})$`, 'iu').test(piece) }))
}
