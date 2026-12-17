import { describe, expect, it } from 'vitest'

import { NO_ROOT, savedByRoot } from './savedByRoot'

describe('savedByRoot', () => {
  it('groups by root, files the rootless under No root, and shows a duplicate once', () => {
    const groups = savedByRoot([
      { lemma: 'كِتَاب', root: 'كتب' }, { lemma: 'مَكْتَب', root: 'كتب' },
      { lemma: 'صبر', root: '' }, { lemma: 'كِتَاب', root: 'كتب' },
    ])
    expect(groups['كتب'].map((w) => w.lemma)).toEqual(['كِتَاب', 'مَكْتَب'])
    expect(groups[NO_ROOT].map((w) => w.lemma)).toEqual(['صبر'])
  })
})
