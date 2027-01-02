/**
 * A surah's own page, the step between choosing a surah and reading it:
 * its ayat, where this reader stopped in it, what it opens into. The Quran
 * tab's side of the Item page: it builds the Item (lib/quran/surahItem) from
 * the journey and the words learnt, and the shared frame draws it.
 */
import { useJourney } from '../../lib/nav/journey'
import { shareOf } from '../../lib/quiz/coverage'
import { stoppedIn, surahItem } from '../../lib/quran/surahItem'
import { useSurahShare } from '../../lib/quran/useSurahShare'
import { ItemPage } from '../../stages/read/item-page'

export default function SurahPage({ surah, accent, onOpen, onClose }) {
  const { steps, at } = useJourney()
  const share = useSurahShare(surah)
  const item = surahItem(surah, { stopped: stoppedIn(steps, at, surah), known: share === null ? null : shareOf(share, 'en') })
  return <ItemPage key={surah} item={item} accent={accent} onOpen={onOpen} onClose={onClose} />
}
