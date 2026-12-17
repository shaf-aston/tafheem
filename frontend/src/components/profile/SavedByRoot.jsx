/**
 * Every saved word, grouped by Arabic root (lib/store/savedByRoot): the one
 * place a word Review cannot ask still shows. Read-only: unsaving stays on the
 * word's own Save button.
 */
import { useSavedState } from '../../lib/store/stored'
import { NO_ROOT, savedByRoot } from '../../lib/store/savedByRoot'
import { SAVED_WORDS } from '../../lib/quiz/savedWords'
import ArabicText from '../ui/text/ArabicText'

export default function SavedByRoot() {
  const [words] = useSavedState(SAVED_WORDS, [])
  const groups = Object.entries(savedByRoot(words))
    .sort(([a], [b]) => (a === NO_ROOT) - (b === NO_ROOT))
  if (!groups.length) return null

  return (
    <section aria-label="Saved words" className="space-y-2">
      <h3 className="eyebrow">Saved words, by root</h3>
      {groups.map(([root, list]) => (
        <div key={root} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {root === NO_ROOT
            ? <span className="type-small text-[var(--text-faint)]">{root}</span>
            : <ArabicText size="tiny" className="text-[var(--text-faint)]">{root}</ArabicText>}
          {list.map((word) => <ArabicText key={word.lemma} size="tiny" className="text-[var(--text-dim)]">{word.lemma}</ArabicText>)}
        </div>
      ))}
    </section>
  )
}
