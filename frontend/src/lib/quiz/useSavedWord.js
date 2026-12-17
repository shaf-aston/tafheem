import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { useSavedState } from '../store/stored'
import { allWordsQuery, coverageQuery } from './quizBanks'
import { SAVED_WORDS, savedEntry, tableWordFor } from './savedWords'

/**
 * `{ canSave, saved, inReview, toggle }` for one word `{ lemma, root }` (lib/quiz/savedWords.js).
 * Any word saves; one the quiz table holds also comes back in Review.
 */
export function useSavedWord(word) {
  const lemma = word?.lemma
  const words = useQuery({ ...allWordsQuery, enabled: Boolean(lemma) })
  const covering = useQuery({ ...coverageQuery, enabled: Boolean(lemma) })
  const match = useMemo(
    () => (lemma && words.data && covering.data ? tableWordFor(lemma, words.data, covering.data) : null),
    [lemma, words.data, covering.data],
  )
  const [list, setList] = useSavedState(SAVED_WORDS, [])
  const saved = Boolean(lemma) && list.some((entry) => entry.lemma === lemma)
  const toggle = () => setList((was) => (saved
    ? was.filter((entry) => entry.lemma !== lemma)
    : [...was, savedEntry(word, match)]))
  // Offered once the table has answered, so a quick press never files a Review word as Review-less.
  const ready = Boolean(lemma) && !words.isPending && !covering.isPending
  return { canSave: ready, saved, inReview: Boolean(match), toggle }
}
