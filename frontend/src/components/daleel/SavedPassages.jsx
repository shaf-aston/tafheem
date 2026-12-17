/**
 * The passages a reader kept, each with its citation and the opening of its
 * text, under the results.
 *
 * What is kept is the passage as the search returned it, not a pointer to fetch
 * later: a saved quotation must read the same after the index is rebuilt.
 */
import { mostlyArabic } from '../../lib/arabicText'
import { useSavedState } from '../../lib/stored'
import ArabicText from '../ui/ArabicText'
import SmallButton from '../ui/SmallButton'
import Subsection from '../ui/Subsection'
import { SAVED_KEY, citeOf } from './cite'

const OPENING_CHARS = 70
const opening = (text) => (text.length > OPENING_CHARS ? `${text.slice(0, OPENING_CHARS)}…` : text)

export default function SavedPassages({ onOpen }) {
  const [saved, setSaved] = useSavedState(SAVED_KEY, [])
  if (!saved.length) return null

  return (
    <Subsection title={`Saved passages · ${saved.length}`}>
      <ul className="space-y-2">
        {saved.map((hit) => {
          const text = hit.arabic || hit.english
          return (
            <li key={hit.id} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpen(hit)}
                className="press tap flex-1 min-w-0 text-start space-y-1"
              >
                <span className="block type-small text-[var(--text-faint)]">{citeOf(hit)}</span>
                {mostlyArabic(text) ? (
                  <ArabicText size="tiny" className="block truncate text-[var(--text-dim)]">{opening(text)}</ArabicText>
                ) : (
                  <span className="block truncate type-small text-[var(--text-dim)]">{opening(text)}</span>
                )}
              </button>
              <SmallButton
                aria-label={`Remove ${citeOf(hit)}`}
                onClick={() => setSaved((all) => all.filter((h) => h.id !== hit.id))}
              >
                Remove
              </SmallButton>
            </li>
          )
        })}
      </ul>
    </Subsection>
  )
}
