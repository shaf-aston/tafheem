import { describe, expect, it } from 'vitest'

import { savedEntry, savedToAsk, tableWordFor } from './savedWords'

const COVERAGE = { lemmas: ['كِتَاب', 'أَوَّل', 'مِن', 'عِلْم', 'عَلَم'] }
const WORDS = [
  { ar: 'كِتَاب', en: 'book', meaningKey: 'book', lemmas: [0] },
  { ar: 'أَوَّل', en: 'first', meaningKey: 'first', lemmas: [1] },
]

describe('saved words', () => {
  it('finds the table word by lemma, and none for a lemma the lists leave out', () => {
    expect(tableWordFor('أَوَّل', WORDS, COVERAGE).meaningKey).toBe('first')
    expect(tableWordFor('مِن', WORDS, COVERAGE)).toBeNull()
    expect(tableWordFor(undefined, WORDS, COVERAGE)).toBeNull()
    // Typed bare: matched by letters only when one lemma alone has them.
    expect(tableWordFor('كتاب', WORDS, COVERAGE).meaningKey).toBe('book')
    expect(tableWordFor('علم', WORDS, COVERAGE)).toBeNull()
  })

  it('saves any word, with a Review key only when the table holds it', () => {
    const word = { lemma: 'أَوَّل', root: 'أول', position: '57:3:1' }
    expect(savedEntry(word, WORDS[1])).toEqual({ key: 'first', lemma: 'أَوَّل', root: 'أول' })
    expect(savedEntry({ lemma: 'صبر' }, null)).toEqual({ key: null, lemma: 'صبر', root: '' })
  })

  it('asks a saved word until the store calls it known, never twice beside what is due', () => {
    const saved = [{ key: 'first' }, { key: 'book' }, { key: 'first' }, { key: 'old' }, { key: null }]
    const summary = [{ item: 'book', known: true }, { item: 'old', known: false }]
    expect(savedToAsk(saved, summary, [])).toEqual(['first', 'old'])
    expect(savedToAsk(saved, summary, ['old'])).toEqual(['first'])
  })
})
