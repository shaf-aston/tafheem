import { describe, expect, it } from 'vitest'

import { stoppedIn, surahItem } from './surahItem'

describe('surahItem', () => {
  it('builds al-Fatihah with every ayah, Start at the top and the next two surahs', () => {
    const item = surahItem(1)
    expect(item.id).toBe('quran/1')
    expect(item.title).toEqual({ en: 'Al-Fatihah', ar: 'الفاتحة' })
    expect(item.facts).toEqual([{ label: 'Ayat', value: 7 }])
    expect(item.start).toEqual({ label: 'Start reading', open: { read: { surah: 1, ayah: null } } })
    expect(item.parts.list).toHaveLength(7)
    expect(item.parts.list.some((part) => part.done)).toBe(false)
    expect(item.next.map((n) => n.id)).toEqual(['quran/2', 'quran/3'])
    expect(item.next[0].open).toEqual({ item: 2 })
  })

  it('continues where the reader stopped and marks the ayat reached', () => {
    const item = surahItem(2, { stopped: 5, known: '40' })
    expect(item.start).toEqual({ label: 'Continue at ayah 5', open: { read: { surah: 2, ayah: 5 } } })
    expect(item.parts.list.filter((part) => part.done)).toHaveLength(5)
    expect(item.parts.list[4].name).toBe('Ayah 5, reached')
    expect(item.facts[1]).toEqual({ label: 'Words you know', value: '40%' })
  })

  it('sends Practise to Memorise at the first line and Understand to ayah 1', () => {
    const gets = Object.fromEntries(surahItem(3).gets.map((get) => [get.id, get.open]))
    expect(gets.practise).toEqual({ tab: 'memorise', place: '3:1' })
    expect(gets.understand).toEqual({ read: { surah: 3, ayah: 1 } })
    expect(gets.read).toEqual({ read: { surah: 3, ayah: null } })
  })

  it('offers nothing after the last surah', () => {
    expect(surahItem(114).next).toEqual([])
    expect(surahItem(113).next.map((n) => n.id)).toEqual(['quran/114'])
  })
})

describe('stoppedIn', () => {
  const steps = [
    { tab: 'quran', value: '2:7' },
    { tab: 'dict', value: 'حمد' },
    { tab: 'quran', value: '1:3' },
    { tab: 'quran', value: '2:9' },
  ]
  it('finds the last ayah reached in that surah, at or before where the journey is', () => {
    expect(stoppedIn(steps, 3, 2)).toBe(9)
    expect(stoppedIn(steps, 2, 2)).toBe(7)
    expect(stoppedIn(steps, 3, 1)).toBe(3)
    expect(stoppedIn(steps, 3, 5)).toBe(null)
  })
})
