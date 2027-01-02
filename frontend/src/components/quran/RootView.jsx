/**
 * A root's places in the Qur'an: the words built from it, the ways to it in
 * other tabs, and every ayah it occurs in, each a few words either side.
 */
import ArabicText from '../ui/text/ArabicText'
import Disclosure from '../ui/overlays/Disclosure'
import RootActions from '../ui/buttons/RootActions'
import SourceBadge from '../ui/feedback/SourceBadge'

// `folded` shuts everything under the "appears N times" line, for a root that
// comes along with a word search rather than being the thing asked for.
// A root's place as a few words either side of it, the word itself marked: fifty rows of the
// same word alone could not be told apart. Older answers carry no ayah, and show the word.
const AROUND = 4
function InContext({ place }) {
  const words = place.ayah_text ? place.ayah_text.split(' ') : []
  const at = place.word - 1
  if (!words[at]) return <ArabicText className="text-[var(--text)]">{place.arabic}</ArabicText>
  const from = Math.max(0, at - AROUND)
  const to = Math.min(words.length, at + AROUND + 1)
  return (
    <ArabicText className="text-[var(--text-dim)] min-w-0">
      {from > 0 && '… '}
      {words.slice(from, at).join(' ')}{' '}
      <mark className="bg-transparent text-[var(--c)] font-semibold">{words[at]}</mark>{' '}
      {words.slice(at + 1, to).join(' ')}
      {to < words.length && ' …'}
    </ArabicText>
  )
}

export default function RootView({ data, accent, onGo, onOpenAyah, onClose, folded = false }) {
  const shown = data.occurrences.length

  const title = (
    <div className="flex items-baseline gap-3 flex-wrap">
      <ArabicText size="lg" className="text-[var(--text)]">{data.root}</ArabicText>
      <span className="type-body text-[var(--text-dim)]">
        appears <strong className="text-[var(--text)] tabular-nums">{data.total}</strong> times in the Qur&rsquo;an
      </span>
    </div>
  )

  const body = (
    <div className="space-y-4">
      {folded ? (
        <SourceBadge source={data.source} />
      ) : (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {title}
          <div className="flex items-center gap-2">
            <SourceBadge source={data.source} />
            <button
              type="button"
              onClick={onClose}
              className="type-small text-[var(--text-faint)] hover:text-[var(--text)] underline underline-offset-2"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {data.forms.length > 0 && (
        <div className="space-y-1.5">
          <p className="type-small text-[var(--text-faint)]">Words built from it, commonest first</p>
          <div className="flex flex-wrap gap-1.5">
            {data.forms.map((f) => (
              <span
                key={`${f.lemma}-${f.pos}`}
                className="flex items-center gap-1.5 type-small px-2.5 py-1 rounded-full
                  bg-[var(--surface)] border border-[var(--border)]"
              >
                <ArabicText className="text-[var(--text)]">{f.lemma}</ArabicText>
                <span className="text-[var(--text-faint)] tabular-nums">{f.uses}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <RootActions root={data.root} onGo={onGo} exclude="quran" />

      <div className="space-y-1.5">
        {/* Say plainly when the list is cut short, rather than letting a capped
            list read as the whole story. */}
        <p className="type-small text-[var(--text-faint)]">
          {shown < data.total
            ? `First ${shown} of ${data.total} places, pick one to open it`
            : `All ${shown} places, pick one to open it`}
        </p>
        <div className="grid gap-1.5">
          {data.occurrences.map((o, i) => (
            <button
              key={`${o.surah}:${o.ayah}:${i}`}
              type="button"
              onClick={() => onOpenAyah(o)}
              style={{ '--c': accent }}
              className="flex items-center justify-between gap-2 text-left px-3 py-2
                rounded-[var(--radius-md)] bg-[var(--surface)] border border-[var(--border)]
                hover:border-[var(--c)] transition-colors"
            >
              <InContext place={o} />
              <span className="type-tiny text-[var(--text-faint)] font-mono shrink-0">
                {o.surah}:{o.ayah}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return folded ? (
    <Disclosure label={title} className="rise-in">{body}</Disclosure>
  ) : (
    <div className="rise-in">{body}</div>
  )
}
