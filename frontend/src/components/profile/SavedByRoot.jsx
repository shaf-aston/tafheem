/**
 * Everything saved (words, starred hadith, Daleel passages) in one list grouped
 * by Arabic root (lib/store/savedByRoot). Read-only: removing stays where each
 * thing was saved.
 */
import { useSavedState } from '../../lib/store/stored'
import { NO_ROOT, savedByRoot } from '../../lib/store/savedByRoot'
import { SAVED_WORDS } from '../../lib/quiz/savedWords'
import { SAVED_KEY, citeOf, openingOf } from '../daleel/cite'
import { favoriteKey, useHadithFavorites } from '../hadith/favorites/useHadithFavorites'
import ArabicText from '../ui/text/ArabicText'

const KIND = { word: 'Word', hadith: 'Hadith', passage: 'Passage' }

const labelOf = ({ kind, item }) => (kind === 'word' ? item.lemma : kind === 'hadith' ? item.cite : openingOf(item))

export default function SavedByRoot() {
  const [words] = useSavedState(SAVED_WORDS, [])
  const [passages] = useSavedState(SAVED_KEY, [])
  const { favorites } = useHadithFavorites()
  const groups = Object.entries(savedByRoot({ words, hadith: favorites, passages, hadithKey: favoriteKey }))
    .sort(([a], [b]) => (a === NO_ROOT) - (b === NO_ROOT))
  if (!groups.length) return null

  return (
    <section aria-label="Saved by root" className="space-y-2">
      <h3 className="eyebrow">Saved, by root</h3>
      {groups.map(([root, entries]) => (
        <div key={root} className="space-y-1">
          {root === NO_ROOT
            ? <div className="type-small text-[var(--text-faint)]">{root}</div>
            : <ArabicText size="tiny" className="block text-[var(--text-dim)]">{root}</ArabicText>}
          <ul className="space-y-1">
            {entries.map((e) => (
              <li key={`${e.kind}:${e.id}`} className="type-small text-[var(--text-dim)]">
                <span className="text-[var(--text-faint)]">{KIND[e.kind]} · </span>
                {e.kind === 'passage' ? `${citeOf(e.item)} ` : ''}
                <ArabicText size="tiny">{labelOf(e)}</ArabicText>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
