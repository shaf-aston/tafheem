import { describe, expect, it } from 'vitest'

import { citeOf } from './cite'

describe('citeOf', () => {
  it('names a classical book once, its locator already opening with the title', () => {
    expect(citeOf({ book: 'شرح قطر الندى', locator: 'شرح قطر الندى · المفعول · ج1 ص142' })).toBe('شرح قطر الندى · المفعول · ج1 ص142')
  })
  it('puts the source before a bare ayah number', () => {
    expect(citeOf({ book: '', source: { label: 'Quranic Arabic Corpus' }, locator: '1:2' })).toBe('Quranic Arabic Corpus, 1:2')
  })
})
