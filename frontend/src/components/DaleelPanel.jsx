/**
 * Daleel: find the passage that says it, in the books themselves.
 *
 * One box, asked in Arabic or in English, searched across every installed book
 * at once. It quotes; it does not rule. Every hit carries the book it came
 * from, where in that book it sits, and how the match was made, because a
 * passage without its place is an assertion rather than evidence.
 *
 * Which books are searched is a filter on the answer, not a different
 * question: narrowing re-asks the same question straight away rather than
 * leaving passages on screen from books the reader has just excluded.
 */
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { daleelBooksQuery, findDaleel } from '../api'
import { isArabic } from '../lib/arabicText'
import { useSavedState } from '../lib/stored'
import { sourcesFor, useSources } from '../lib/useSources'
import { useSearch } from '../lib/useSearch'
import { LANE, LANE_TIDY_LABEL, LANE_TIDY_TITLE, useLaneTidy } from '../lib/useLaneTidy'

import ArabicText from './ui/ArabicText'
import BookPicker from './daleel/BookPicker'
import ContextSheet from './daleel/ContextSheet'
import PassageText from './daleel/PassageText'
import SavedPassages from './daleel/SavedPassages'
import { SAVED_KEY, citeOf } from './daleel/cite'
import CopyButton from './ui/CopyButton'
import SheetLink from './ui/SheetLink'
import SmallButton from './ui/SmallButton'
import Subsection from './ui/Subsection'
import EmptyState from './ui/EmptyState'
import IndexNotBuilt from './ui/IndexNotBuilt'
import FlagButton from './ui/FlagButton'
import MicButton from './ui/MicButton'
import PlaceLinks from './ui/PlaceLinks'
import ErrorAlert from './ui/ErrorAlert'
import RecentRow from './ui/RecentRow'
import { GoButton } from './ui/RootActions'
import SearchBox from './ui/SearchBox'
import SectionHeader from './ui/SectionHeader'
import { AnalyzerSkeleton } from './ui/Skeleton'
import SourceBadge from './ui/SourceBadge'

/**
 * How a hit was made, said in the reader's words beside it.
 *
 * An exact hit says nothing: it is what was asked for. The other three are the
 * search quietly widening the question, and a reader who typed one word and is
 * shown another needs to be told which liberty was taken.
 */
// Weak matches named on the no-answer screen, as the PBS's no-answer response (1.4.2) has it.
const CLOSEST = 2

const MATCH_NOTE = {
  loose: 'close spelling',
  root: 'same root',
  related: 'related word',
}

export default function DaleelPanel({ accent, incoming, arrival, onGo, onVisit }) {
  const [laneTidy, setLaneTidy] = useLaneTidy()
  const [chosen, setChosen] = useState([])
  // The passage open in its book's context, or null.
  const [reading, setReading] = useState(null)
  const [saved, setSaved] = useSavedState(SAVED_KEY, [])
  const isSaved = (hit) => saved.some((h) => h.id === hit.id)
  const toggleSave = (hit) => setSaved((all) => (all.some((h) => h.id === hit.id)
    ? all.filter((h) => h.id !== hit.id)
    : [...all, hit]))

  // A question that came back is a place reached: Recent, the trail, and the
  // address bar all record it. Which books were searched is not in it; that is
  // a filter on the answer, not a different question. See lib/journey.js.
  // An arriving question (another tab, the back arrow) is asked of every book.
  const { query, setQuery, history, mutation, submit: ask, clear, shown: data } = useSearch({
    historyKey: 'daleel-history', ask: findDaleel, onVisit, incoming, arrival,
  })

  // The list of books to offer. Asked for once and kept: it changes only when
  // the index is rebuilt, which cannot happen while the page is open.
  const { data: catalogue = [] } = useQuery(daleelBooksQuery)

  // No language is sent: one request reads the Arabic and the English index
  // together, which is what makes the single box honest.
  const submit = (given, books = chosen) => ask(given, { books })

  // Changing which books are searched re-asks the same question straight away.
  // Leaving the old results on screen under a new filter would show passages
  // from books the reader had just excluded, which is the one thing this
  // control must never do. The books are passed rather than read back, because
  // the state has not settled by the time this runs.
  const narrow = (books) => {
    setChosen(books)
    if (mutation.data || mutation.isError) submit(undefined, books)
  }

  // The books come in one order every time, taken from sources.json rather
  // than from how well this particular search happened to go. A page whose
  // sections move around between searches cannot be learned.
  const { sources } = useSources()
  // Stale results under a spinner is a state a reader has no way to name; the
  // skeleton fully replaces them instead of sitting on top, except through a
  // return (lib/useSearch).
  // Only passages covering enough of the question are offered as answers
  // (search.share_of). When none does, the closest two are shown as just that.
  const answers = data?.hits?.filter((hit) => hit.answers) ?? []
  const closest = answers.length ? [] : (data?.hits ?? []).slice(0, CLOSEST)
  const books = groupByBook(answers, sourcesFor(sources, 'daleel'))
  const passageCount = answers.length
  const bookCount = books.length

  return (
    <div className="panel">
      <SectionHeader tab="daleel"
        subtitle="Searchable in Arabic or in English. It quotes the books; it does not rule."
      />

      {/* Every recent question, whichever language it was asked in, each chip
          set in its own script. They used to be split into two lists by the
          toggle above, so half of them were hidden at any one time. */}
      <RecentRow
        items={history.map((h) => h.q)}
        accent={accent}
        onPick={submit}
      />

      <div className="space-y-3">
        {/* The same field as the Dictionary and the Quran tabs, down to the
            keycap and the microphone: three tabs that take a question should
            not take it three different ways. See ui/SearchBox. */}
        <SearchBox
          id="daleel-input"
          label="Arabic or English"
          hint="Enter to search, or say it"
          placeholder="Search الصبر or patience"
          value={query}
          onChange={setQuery}
          onSubmit={submit}
          onClear={clear}
          busy={mutation.isPending}
          accent={accent}
        >
          {/* Speaking a phrase, not an ayah: Daleel searches whatever words come
              back, so it asks only for those and never for a list of ayahs. */}
          <MicButton
            onHeard={({ text }) => { setQuery(text); mutation.reset() }}
            accent={accent}
            title="Say what you are looking for"
          />
        </SearchBox>

        {/* Below the search box, not above: most searches want the whole
            library, so the box that everyone uses leads and the filter, which
            is the occasional case, folds under it. See daleel/BookPicker. */}
        <BookPicker
          books={catalogue}
          onChange={narrow}
          accent={accent}
          sourceLabel={(key) => sources.find((s) => s.key === key)?.label ?? key}
        />
      </div>

      <PlaceLinks query={query} onGo={onGo} accent={accent} />

      {mutation.isError && (
        <ErrorAlert title="Search failed" error={mutation.error} fallback="Could not reach the backend." onRetry={() => submit()} />
      )}

      {data?.ready === false && <IndexNotBuilt command="python backend/scripts/build_daleel_index.py" />}

      {/* With a filter on, the sentence has to name the limit. "Nothing in the
          books" while nine books out of ten were excluded is a claim about the
          whole library that the search never made. */}
      {/* The no-answer state is an answer in its own right: Daleel only quotes,
          so where the books are silent it says so rather than offering a guess. */}
      {data?.ready !== false && data && answers.length === 0 && (
        <EmptyState>
          {data.books?.length
            ? `Nothing in ${data.books.length === 1 ? 'that book' : 'those books'}`
              + ` answers “${data.query}”.`
              + ' The rest of the library has not been searched.'
            : `No passage in ${catalogue.length ? `these ${catalogue.length}` : 'these'} books answers “${data.query}”.`}
          {' '}Daleel quotes the books and never guesses; for a ruling, ask a qualified scholar.
        </EmptyState>
      )}

      {closest.length > 0 && (
        <Subsection title="Closest, but not an answer">
          <ul className="space-y-2">
            {closest.map((hit) => (
              <li key={hit.id}>
                <SheetLink accent={accent} onClick={() => setReading(hit)}>{citeOf(hit)}</SheetLink>
              </li>
            ))}
          </ul>
        </Subsection>
      )}


      {/* The live region is this one sentence, not the whole results block: with
          the block itself announced, every passage in it got read aloud. */}
      <p className="sr-only" role="status" aria-live="polite">
        {data ? `${passageCount} passages in ${bookCount} books` : ''}
      </p>

      {mutation.isPending && !data && <AnalyzerSkeleton />}

      <div className="space-y-5">
      {books.map(([label, hits]) => {
        const isLane = label === LANE
        return (
        <section key={label} className="space-y-3">
          <div className="flex items-center gap-3">
            <SourceBadge source={hits[0].source} />
            <span className="type-small text-[var(--text-faint)] tabular-nums">
              {hits.length}
            </span>
            {/* Only Lane carries the scholar's marks, so only his row has the switch. */}
            {isLane && (
              <div className="ms-auto">
                <FlagButton value={laneTidy} onChange={setLaneTidy} accent={accent} title={LANE_TIDY_TITLE}>
                  {LANE_TIDY_LABEL}
                </FlagButton>
              </div>
            )}
          </div>

          <ul className="space-y-3">
            {hits.map((hit) => (
              <li key={`${label}-${hit.locator}`}>
                <Quotation
                  hit={hit} query={data.query} onGo={onGo} accent={accent} tidy={isLane && laneTidy}
                  onRead={() => setReading(hit)} saved={isSaved(hit)} onSave={() => toggleSave(hit)}
                />
              </li>
            ))}
          </ul>
        </section>
        )
      })}
      </div>

      {/* Below the results, always: the tab re-asks the last question on arrival,
          so a list shown only on an empty page would never be seen. */}
      <SavedPassages onOpen={setReading} />

      {reading && (
        <ContextSheet hit={reading} query={data?.query ?? ''} accent={accent} onClose={() => setReading(null)} />
      )}
    </div>
  )
}

/**
 * One passage, exactly as its book has it.
 *
 * The Arabic is first and large because it is the thing that was asked for.
 * The address sits quietly at the foot: a quotation with no address is a
 * rumour, but it is not what the eye should land on first.
 */
function Quotation({ hit, query, onGo, accent, tidy, onRead, saved, onSave }) {
  const note = MATCH_NOTE[hit.match]

  return (
    <article
      // The accent is set here, not inherited: it was read off the search box,
      // which is a different subtree, so the hover below resolved to nothing.
      style={{ '--c': accent }}
      className="rounded-[var(--radius-lg)] bg-[var(--surface)] border border-[var(--border)]
        p-5 space-y-3"
    >
      {hit.arabic && <PassageText text={hit.arabic} query={query} accent={accent} tidy={tidy} arabic />}

      {hit.english && <PassageText text={hit.english} query={query} accent={accent} tidy={tidy} />}

      <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
        {/* A dictionary entry is cited by the word itself, which is already the
            quotation above. Printing it again in a mono face said nothing and
            set the same Arabic twice in two different types. */}
        <Locator text={hit.locator === hit.arabic ? '' : hit.locator} />

        <div className="flex items-center gap-3">
          {/* Set apart from the quiet metadata beside it. This is the one line
              that stops a probable typo-fix from reading as a clean find, and
              in the same grey as the citation it was indistinguishable from
              filler. */}
          {note && (
            <span
              className="type-small px-2 py-0.5 rounded-full border"
              style={{
                color: 'var(--warn)',
                borderColor: 'var(--warn-edge)',
              }}
            >
              {note}
            </span>
          )}
          <SmallButton onClick={onRead}>In context</SmallButton>
          <CopyButton text={citeOf(hit)} label="Copy citation" small />
          <SmallButton onClick={onSave} aria-pressed={saved}>{saved ? '✓ Saved' : 'Save'}</SmallButton>
          {onGo && isAyah(hit.locator) && (
            <GoButton onClick={() => onGo('quran', hit.locator)} style={{ '--c': accent }}>
              Open the ayah
            </GoButton>
          )}
        </div>
      </div>
    </article>
  )
}

/**
 * Hits grouped by book, books in the order sources.json lists them.
 *
 * The order is fixed rather than by how well each book scored, because the two
 * differ and the fixed one is the useful one. On a misspelling every book can
 * match about equally well, and ordering by score put a dictionary idiom above
 * al-Fatihah purely because it was the shorter line.
 */
function groupByBook(hits, order) {
  const books = new Map()
  for (const hit of hits) {
    const key = hit.source?.key ?? 'unknown'
    if (!books.has(key)) books.set(key, [])
    books.get(key).push(hit)
  }

  const rank = new Map(order.map((source, n) => [source.key, n]))
  return [...books.entries()].sort(
    ([a], [b]) => (rank.get(a) ?? 99) - (rank.get(b) ?? 99),
  )
}

/** "2:255" is somewhere the Quran tab can open; "§1.4.4" and a root are not. */
const isAyah = (locator) => /^\d+:\d+$/.test(locator)

/**
 * Where a passage came from. An ayah reference like 2:45 is a number and reads
 * well in the mono face; a book citation is Arabic, and the mono face has no
 * Arabic in it, so the browser substituted letter by letter and the word came
 * out unjoined. Arabic also has to be marked rtl or a page number lands on the
 * wrong side of its ص.
 */
function Locator({ text }) {
  if (!text) return <span />
  if (isArabic(text)) {
    return (
      <ArabicText size="tiny" className="arabic-inline text-[var(--text-faint)]">
        {text}
      </ArabicText>
    )
  }
  return <span className="type-small text-[var(--text-faint)] font-mono">{text}</span>
}
