import { describe, expect, it } from 'vitest'

import { favoriteKey as hadithKey } from '../../components/hadith/favorites/useHadithFavorites'
import { NO_ROOT, savedByRoot } from './savedByRoot'

describe('savedByRoot', () => {
  it('groups the three stores by root and files the rootless under No root', () => {
    const groups = savedByRoot({
      words: [{ key: 'w1', lemma: 'كِتَاب', root: 'كتب' }],
      hadith: [{ collection: 'bukhari', number: 1, arabic: 'x', root: 'كتب' }, { collection: 'muslim', number: 2, arabic: 'y' }],
      passages: [{ id: 'p1', arabic: 'z' }],
      hadithKey,
    })
    expect(groups['كتب'].map((e) => e.kind)).toEqual(['word', 'hadith'])
    expect(groups[NO_ROOT].map((e) => e.kind)).toEqual(['hadith', 'passage'])
  })

  it('files a hadith and a passage saved with a root under it', () => {
    const groups = savedByRoot({
      hadith: [{ collection: 'bukhari', number: 3, root: 'نور' }],
      passages: [{ id: 'p2', root: 'نور' }],
      hadithKey,
    })
    expect(groups['نور'].map((e) => e.kind)).toEqual(['hadith', 'passage'])
    expect(groups[NO_ROOT]).toBeUndefined()
  })

  it('shows an exact duplicate saved twice once', () => {
    const groups = savedByRoot({
      words: [{ key: 'w1', root: 'كتب' }, { key: 'w1', root: 'كتب' }],
      hadith: [{ collection: 'bukhari', number: 1 }, { collection: 'bukhari', number: 1 }],
      hadithKey,
    })
    expect(groups['كتب']).toHaveLength(1)
    expect(groups[NO_ROOT]).toHaveLength(1)
  })
})
