import { describe, expect, it } from 'vitest'

import { quranPreloadScript } from './preloadFont'

describe('quranPreloadScript', () => {
  const bundle = { 'assets/scheherazade-new-arabic-400-normal-Qq1.woff2': {}, 'assets/scheherazade-new-latin-400-normal-x.woff2': {} }

  it('adds the Qur\'an face\'s link on its tabs only', () => {
    const script = quranPreloadScript(bundle)
    expect(script).toContain('href="/assets/scheherazade-new-arabic-400-normal-Qq1.woff2"')
    expect(script).not.toContain('latin')
    const tabs = new Function('location', `return ${script.match(/if \((\/.*\/)\.test/)[1]}`)
    const on = tabs()
    expect(['/mem/4:106', '/memorise', '/quran/2:255'].every((path) => on.test(path))).toBe(true)
    expect(['/home', '/similar/x', '/memo'].some((path) => on.test(path))).toBe(false)
  })

  it('nothing when the face is not built', () => {
    expect(quranPreloadScript({})).toBe('')
  })
})
