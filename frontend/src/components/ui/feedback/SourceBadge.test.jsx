// @vitest-environment happy-dom
// Machine-made content looks different from checked content.
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import SourceBadge from './SourceBadge'

afterEach(cleanup)

const lane = { key: 'lane', label: "Lane's Lexicon", confidence: 'verified' }
const machine = { key: 'ai', label: 'AI explanation', confidence: 'guessed' }

describe('SourceBadge', () => {
  it('outlines machine-made content dashed and checked content solid', () => {
    const { container, rerender } = render(<SourceBadge source={machine} />)
    expect(container.firstChild.className).toContain('border-dashed')
    rerender(<SourceBadge source={lane} />)
    expect(container.firstChild.className).not.toContain('border-dashed')
  })
})
