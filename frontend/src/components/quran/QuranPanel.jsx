/**
 * Finding an ayah: by its reference, by its Arabic text, or by a root and every
 * place that root occurs.
 *
 * Finding only. What is found opens in QuranReader: an ayah opens its whole
 * surah, scrolled to it, with the ayah studied beside it.
 *
 * The grammar shown there is read from the hand-tagged Quranic Arabic Corpus,
 * not worked out on the fly, so each word's root, case and verb pattern are the
 * ones a scholar assigned. That is also what makes the root links possible: the
 * same root travels to the conjugator and the dictionary.
 */
import { useState } from 'react'
import { useMutation } from '../../lib/api/useMutation'

import { getQuranRoot, searchQuran } from '../../api'
import { AYAH_REF, isAyah, placeName, surahOf } from '../../lib/quran/surahRef'
import { useArrival, useArrivalEffect } from '../../lib/nav/useArrival'
import { useHistory } from '../../lib/nav/useHistory'
import { isArabic } from '../../lib/text/arabicText'

import QuranSeal from './QuranSeal'
import EmptyState from '../ui/feedback/EmptyState'
import ErrorAlert from '../ui/feedback/ErrorAlert'
import QuranReader from './QuranReader'
import RootView from './RootView'
import SurahPage from './SurahPage'
import QuranOpening from './QuranOpening'
import QuranPlacePicker from './QuranPlacePicker'
import QuranSearchBar from './QuranSearchBar'
import QuestionForm from '../ui/inputs/QuestionForm'
import SectionHeader from '../ui/display/SectionHeader'
import SourceBadge from '../ui/feedback/SourceBadge'
import ArabicText from '../ui/text/ArabicText'
import RecentRow from '../ui/inputs/RecentRow'
import { AnalyzerSkeleton } from '../ui/feedback/Skeleton'
import { CorrectedNote } from '../ui/feedback/StatusNote'

export default function QuranPanel({ accent, incoming, arrival, onGo, onVisit }) {
  // What arrived from another tab, if it was a place; anything else is a root. A bare
  // surah number (/quran/2: a surah opened to read, or a link someone typed) opens that
  // surah to read, as it was left; it was once looked up as a root and left the tab empty.
  const address = AYAH_REF.exec(incoming ?? '')
  const arrived = address
    ? { surah: Number(address[1]), ayah: Number(address[2]) }
    : surahOf(incoming) && { surah: surahOf(incoming), ayah: null }

  // The one box: a place or the words. What it is read as is lib/quranIntent's.
  const [query, setQuery] = useState('')
  // The line last acted on. While the box still holds it, its answer is on
  // screen and the lines under the box (what Enter will do, the near misses)
  // have nothing left to say; typing brings them back.
  const [asked, setAsked] = useState(null)
  // Whether the matches (searched or heard) are on screen: opening an ayah or
  // a surah puts them away.
  const [showMatches, setShowMatches] = useState(false)
  // The ayahs a recitation might have been. Kept apart from the typed search's
  // results because they are a different claim: a search found these words, a
  // recitation was guessed at twice over, once by the listening and once by the
  // matching. Only one of the two lists is ever on screen.
  const [heard, setHeard] = useState(null)
  // The place open in the reader, a surah or an ayah in it, or null for none.
  // The picker follows it too.
  const [at, setAt] = useState(arrived)
  // The surah whose own page is open (SurahPage), or null. Choosing a surah
  // opens its page; Start on it opens the reader. An ayah asked for, or a
  // surah arriving from a link, still opens the reader straight away.
  const [about, setAbout] = useState(null)

  const { history: recent, push: remember } = useHistory('quran-history')

  // An ayah opened is a place reached, written the way every other tab writes
  // one, so the trail and the back arrow can carry it. See lib/nav/journey.js.
  // Only an ayah asked for and really there: one played or scrolled past is not a visit.
  const visit = (place) => {
    if (!isAyah(place)) return
    remember(place)
    onVisit?.(`${place.surah}:${place.ayah}`)
  }
  const search = useMutation({ mutationFn: searchQuran })
  const rootLookup = useMutation({ mutationFn: getQuranRoot })
  // The root behind a single searched word; a 404 just means there is none to show.
  const wordRoot = useMutation({ mutationFn: getQuranRoot })

  // Two different things can arrive and they are told apart by their shape,
  // because they were not before: Daleel hands over an ayah address like "1:3",
  // the Dictionary hands over a root, and every arrival was looked up as a
  // root. An ayah address is not a root, so "Open the ayah" answered "the root
  // does not occur in the Qur'an" for an ayah sitting in the Qur'an.
  const { mutate: lookupRoot } = rootLookup

  // The page follows an arrival during the render. App no longer remounts this
  // panel for one, that remount faded the whole page back in and read as a
  // flash (see lib/nav/useArrival), and what the last arrival left open is not
  // about this one: a surah left open for reading would sit on top of the ayah
  // just asked for, and a list of heard ayahs would sit under it.
  // `arrived` above is the ayah address this word parses into, if any; this is
  // whether it has just come in.
  const { arrived: justCame } = useArrival(arrival)
  // One with nothing (back to the tab's top page, the Qur'an chosen again) is the surah list.
  if (justCame) {
    setHeard(null)
    if (arrived || !incoming) setShowMatches(false)
    setAt(arrived)
    setAbout(null)
    if (!incoming) {
      setQuery('')
      setAsked(null)
    }
  }

  useArrivalEffect(arrival, () => {
    if (!incoming) {
      search.reset()
      rootLookup.reset()
      wordRoot.reset()
      return
    }
    if (arrived) visit(arrived)
    else lookupRoot(incoming)
  })
  const runSearch = (text = query.trim()) => {
    setHeard(null)
    if (!text) return
    setAsked(text)
    setShowMatches(true)
    search.mutate(text)
    wordRoot.reset()
    if (!/\s/.test(text) && isArabic(text) && !AYAH_REF.test(text)) wordRoot.mutate(text)
  }

  // What came back from the microphone: the words go in the box so they can be
  // corrected and searched normally, and the ayahs are offered to tap. Shaped
  // like a search result so the same list draws them, rather than a second list
  // that would have to be kept looking like the first one.
  const onHeard = ({ text, ayahs }) => {
    setQuery(text || '')
    search.reset()
    setShowMatches(true)
    setHeard(
      (ayahs || []).map((hit) => ({
        surah: hit.surah,
        ayah: hit.ayah,
        arabic_text: hit.arabic,
        source: { key: 'recitation', label: 'Heard on this machine', confidence: 'guessed' },
      })),
    )
  }
  // A surah opened to read is a place too, so back returns to it and the address can be kept.
  const readSurah = (n) => {
    setShowMatches(false)
    setAbout(null)
    setAt({ surah: n, ayah: null })
    onVisit?.(String(n))
  }
  // A surah chosen by name: its own page first, the reader shut under it.
  const showSurah = (n) => {
    setShowMatches(false)
    setAt(null)
    setAbout(n)
  }

  const openResult = (place) => {
    setShowMatches(false)
    setAbout(null)
    setAt(place)
    visit(place)
  }
  // What the surah's page asks for (the targets are lib/quran/surahItem's).
  const openTarget = (target) => {
    if (target.item) showSurah(target.item)
    else if (target.tab) onGo?.(target.tab, target.place)
    else if (target.read.ayah) openResult(target.read)
    else readSurah(target.read.surah)
  }
  // The reader moving itself: a surah stepped to, an ayah tapped or shut.
  const onPlace = (place) => (place.ayah ? openResult(place) : setAt(place))

  const busy = search.isPending
  // Nothing in hand: no place open, no matches, no root. The tab then opens on
  // today's ayah and where the reader stopped, under the ways to find one.
  const idle = !at && !about && !showMatches && !rootLookup.data

  return (
    <div className="panel panel-search">
      <SectionHeader tab="quran" nameOf={placeName} />

      <QuestionForm>
      <QuranSearchBar
        value={query}
        onChange={setQuery}
        onClear={() => { setQuery(''); setHeard(null); search.reset(); wordRoot.reset() }}
        onOpen={(m, a) => {
          setAsked(query)
          if (a === null) showSurah(m.n)
          else openResult({ surah: m.n, ayah: a })
        }}
        answered={query === asked}
        onSearch={runSearch}
        onHeard={onHeard}
        busy={busy}
        accent={accent}
      />

      {/* Recent is a way in; with a place open the picker below already says
          where the reader is, so the row steps aside. Under the box, as on the
          other search tabs. */}
      {!at && <RecentRow
        items={recent.map((h) => `${h.surah}:${h.ayah}`)}
        accent={accent}
        onPick={(item) => {
          const [s, a] = item.split(':')
          openResult({ surah: Number(s), ayah: Number(a) })
        }}
        mono
      />}

      <QuranPlacePicker
        accent={accent}
        surah={at?.surah ?? about}
        ayah={at?.ayah ?? null}
        onReadSurah={showSurah}
        onOpenAyah={(surah, ayah) => openResult({ surah, ayah })}
      />
      </QuestionForm>

      {/* Today's ayah and where the reader stopped, under the ways to find one: the
          box sat 590px down under it, below the fold on a phone. */}
      {idle && <QuranOpening accent={accent} onOpen={openResult} />}

      {search.isError && (
        // A search that cannot reach Quran.com falls back to the local index
        // and never errors here, so this means the app's own backend did not answer.
        <ErrorAlert
          title="Lookup failed"
          error={search.error}
          fallback="Could not reach the server."
          onRetry={() => runSearch()}
        />
      )}

      {rootLookup.isError && (
        <ErrorAlert title="Root not found" error={rootLookup.error} fallback="That root does not occur in the Qur’an." />
      )}
      {rootLookup.data && !rootLookup.isPending && (
        <RootView
          data={rootLookup.data}
          accent={accent}
          onGo={onGo}
          onOpenAyah={openResult}
          onClose={() => rootLookup.reset()}
        />
      )}

      {/* Search matches sit directly under the box, and only until one is
          opened: drawn after the opened ayah they were nine screens down the
          page, and pressing Search looked like it had done nothing. The opened
          ayah stays put underneath, since a new search is not closing it. */}
      {showMatches && (
        heard ? (
          <SearchResults results={heard} onSelect={openResult} accent={accent} />
        ) : search.data ? (
          <div aria-busy={search.isPending} className={`space-y-3 transition-opacity ${search.isPending ? 'opacity-60' : ''}`}>
            <CorrectedNote corrected={search.data.corrected} />
            {wordRoot.data && (
              <RootView data={wordRoot.data} accent={accent} onGo={onGo} onOpenAyah={openResult} folded />
            )}
            <SearchResults results={search.data.hits} onSelect={openResult} accent={accent} />
          </div>
        ) : (
          search.isPending && <AnalyzerSkeleton />
        )
      )}
      {/* Last, so the matches above stay directly under the box. */}
      {about && <SurahPage surah={about} accent={accent} onOpen={openTarget} onClose={() => setAbout(null)} />}
      {at && (
        <QuranReader place={at} accent={accent} onGo={onGo} onPlace={onPlace} onClose={() => setAt(null)} onAbout={showSurah} />
      )}
      {/* Fixed behind the page; last so the panel's gap between blocks never
          lands above the title. */}
      <QuranSeal wide={Boolean(search.data || at || about || rootLookup.data)} />
    </div>
  )
}

function SearchResults({ results, onSelect, accent }) {
  if (results.length === 0) {
    return (
      <EmptyState>Nothing matched. Try fewer words, or no diacritics.</EmptyState>
    )
  }

  // Which text answered. Search has two: the hand-tagged corpus on this machine
  // and Quran.com over the network, and they are not the same book. One badge
  // per distinct source, so a reader is never left to assume.
  const sources = []
  for (const r of results) {
    if (r.source && !sources.some((s) => s.key === r.source.key)) sources.push(r.source)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="text-[var(--text-dim)] type-body">{results.length} matches, pick one to open it</p>
        {sources.map((source) => (
          <SourceBadge key={source.key} source={source} />
        ))}
      </div>
      {results.map((r, i) => (
        <button
          key={`${r.surah}:${r.ayah}`}
          type="button"
          onClick={() => onSelect(r)}
          style={{ '--i': i, '--c': accent }}
          className="rise-in w-full text-left p-4 rounded-[var(--radius-md)]
            bg-[var(--surface)] border border-[var(--border)]
            hover:border-[var(--c)] transition-colors"
        >
          <div className="text-[var(--text-faint)] type-small mb-1 font-mono">{r.surah}:{r.ayah}</div>
          <ArabicText as="div" className="text-right text-[var(--text)]">{r.arabic_text}</ArabicText>
        </button>
      ))}
    </div>
  )
}
