import { describe, expect, it } from 'vitest'

import { exportNotes, importNotes } from './notes'

const a = { id: 'a', page: 3, y: 0.2, text: 'first' }
const b = { id: 'b', page: 9, y: 0.7, text: 'second' }

describe('notes file', () => {
  it('round-trips into another browser, a held note taking the file text once', () => {
    const file = exportNotes('book.pdf', [a, b, { ...a, text: 'edited' }])
    expect(importNotes([a], file, 'book.pdf')).toEqual([{ ...a, text: 'edited' }, b])
  })
  it('refuses a file with any bad note, keeping nothing of it', () => {
    expect(() => importNotes([a], JSON.stringify({ book: 'book.pdf', notes: [b, { id: 'c', page: 0, y: 2, text: '' }] }))).toThrow()
    expect(() => importNotes([a], 'not json', 'book.pdf')).toThrow()
    expect(() => importNotes([a], exportNotes('other.pdf', [b]), 'book.pdf')).toThrow()
  })
})
