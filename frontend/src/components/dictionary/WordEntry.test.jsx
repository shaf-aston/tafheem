// @vitest-environment happy-dom
// The Dictionary's answer card bookmarks its word, root and all, for Review.
import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'

import { renderScreen } from '../../test/render'
import { readSavedWords } from '../../lib/quiz/savedWords'
import WordEntry from './WordEntry'

const ROUTES = { 'GET /progress/review': { items: [] }, 'GET /progress/summary': { items: [] } }

describe('Save from the Dictionary', () => {
  beforeEach(() => localStorage.clear())

  it('saves the word of a dictionary answer with its root', async () => {
    const data = { query: 'أول', lang: 'ar', source: {}, results: [{ arabic: 'أَوَّل', root: 'أول', definitions: ['first'] }] }
    renderScreen(<WordEntry data={data} accent="#000" onGo={() => {}} onLookup={() => {}} />, { routes: ROUTES })
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(readSavedWords()).toEqual([{ key: 'first', lemma: 'أَوَّل', root: 'أول' }])
  })
})
