/**
 * One side of a passage, cut to a few lines when it runs long, with the
 * question's words marked.
 *
 * Ibn Kathir's entries are whole pages, and set beside an ayah of six words
 * they turned the results into one card and a wall. The cut is not a
 * shortening: the whole passage is a press away (ui/ShowRest measures the
 * overflow, so a passage that fits grows no button). Both sides fold, because
 * the Arabic commentaries average a printed page each too.
 *
 * Marking never changes a letter: lib/markWords returns the text in pieces and
 * the pieces join back to exactly what the book says.
 */
import { markWords } from '../../lib/markWords'
import { mostlyArabic } from '../../lib/arabicText'
import { plainEntry } from '../../lib/laneEntry'

import ArabicText from '../ui/ArabicText'
import ShowRest from '../ui/ShowRest'

export default function PassageText({ text, query = '', accent, tidy = false, arabic = false }) {
  // A dictionary entry arrives with the marks its own dump wrote into it; every
  // other book passes through untouched.
  const said = plainEntry(text, { tidy })
  const pieces = markWords(said, query).map((piece, n) => (piece.hit ? (
    // Colour and an underline, so the word is found without seeing colour.
    <mark key={n} className="bg-transparent underline underline-offset-4 decoration-2" style={{ color: accent }}>
      {piece.text}
    </mark>
  ) : piece.text))

  return (
    <ShowRest lines={4} accent={accent}>
      {arabic && mostlyArabic(said) ? (
        <ArabicText size="lg" className="block leading-loose whitespace-pre-line">{pieces}</ArabicText>
      ) : (
        <p className="type-body text-[var(--text-dim)] leading-relaxed whitespace-pre-line">{pieces}</p>
      )}
    </ShowRest>
  )
}
