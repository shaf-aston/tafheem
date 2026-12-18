import { describe, expect, it } from 'vitest'

import { keepRecent, moveStrip, readStrip, stripOf } from './recent'
import config from '../../config/session.json'

const TABS = ['home', 'quran', 'nahw', 'sarf', 'dict', 'daleel', 'mem', 'quiz', 'grow', 'hadith', 'colloq', 'dawah'].map((id) => ({ id }))
const SEED = ['home', 'quran', 'nahw', 'dict']
const MAX = config['strip-max-tabs']

describe('the reader\'s own strip', () => {
  it('starts as the default four, and as them again when the saved list is empty or broken', () => {
    expect(readStrip('', TABS, SEED)).toEqual(SEED)
    expect(readStrip('gone,,nope', TABS, SEED)).toEqual(SEED)
  })

  it('reads back the saved order, dropping unknown tabs and repeats', () => {
    expect(readStrip('dict,gone,quran,dict', TABS, SEED)).toEqual(['dict', 'quran'])
  })

  it('keeps an opened tab at the end, and moves one dragged onto another', () => {
    const opened = moveStrip(SEED, 'daleel', SEED.length)
    expect(opened).toEqual(['home', 'quran', 'nahw', 'dict', 'daleel'])
    expect(moveStrip(opened, 'daleel', 1)).toEqual(['home', 'daleel', 'quran', 'nahw', 'dict'])
  })

  it('takes a tab off, but never the last one', () => {
    expect(moveStrip(SEED, 'nahw', null)).toEqual(['home', 'quran', 'dict'])
    expect(moveStrip(['home'], 'home', null)).toEqual(['home'])
  })

  it('does not grow past its cap; the open tab then shows after it while open', () => {
    const full = TABS.slice(0, MAX).map((t) => t.id)
    const extra = TABS[MAX].id
    expect(moveStrip(full, extra, MAX)).toEqual(full)
    expect(stripOf(TABS, full, extra).map((t) => t.id)).toEqual([...full, extra])
    expect(stripOf(TABS, full, full[0]).map((t) => t.id)).toEqual(full)
  })
})

describe('the tabs kept alive', () => {
  it('keeps the newest, the oldest dropped past the cap', () => {
    expect(keepRecent(['a', 'b', 'c'], 'a', 3)).toEqual(['b', 'c', 'a'])
    expect(keepRecent(['a', 'b', 'c'], 'd', 3)).toEqual(['b', 'c', 'd'])
  })
})
