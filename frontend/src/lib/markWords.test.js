import { describe, expect, it } from 'vitest'

import { markWords } from './markWords'

const marked = (text, query) => markWords(text, query).filter((p) => p.hit).map((p) => p.text)

describe('markWords', () => {
  it('finds a bare typed word inside the vowelled book text', () => {
    expect(marked('وَأَقِيمُوا الصَّلَاةَ', 'الصلاة')).toEqual(['الصَّلَاةَ'])
  })

  it('reads any alef form as alef', () => {
    expect(marked('إِنَّ الإِنسَانَ', 'الانسان')).toEqual(['الإِنسَانَ'])
  })

  it('marks English from the word start, any case', () => {
    expect(marked('Debt and the debtor', 'debt')).toEqual(['Debt', 'debtor'])
  })

  it('leaves short words and no match as one plain piece', () => {
    expect(markWords('of the people', 'of')).toEqual([{ text: 'of the people', hit: false }])
    expect(markWords('patience', 'mining')).toEqual([{ text: 'patience', hit: false }])
  })

  it('keeps every letter of the text, in order', () => {
    const text = 'He who eases a debtor, Allah eases him'
    expect(markWords(text, 'eases debtor').map((p) => p.text).join('')).toBe(text)
  })

  it('treats a word typed twice as one word', () => {
    expect(marked('patience', 'patience patience')).toEqual(['patience'])
  })
})
