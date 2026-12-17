// @vitest-environment happy-dom
// A source you can open is a button; machine-made content looks different from checked content.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import SourceBadge from './SourceBadge'

afterEach(cleanup)

const lane = { key: 'lane', label: "Lane's Lexicon", confidence: 'verified', detail: 'A classical dictionary.' }
const machine = { key: 'ai', label: 'AI explanation', confidence: 'guessed', detail: 'Written by a model.' }

describe('SourceBadge', () => {
  it('is plain text without onOpen, and a button that opens the original with it', () => {
    const { rerender } = render(<SourceBadge source={lane} />)
    expect(screen.queryByRole('button')).toBeNull()
    const onOpen = vi.fn()
    rerender(<SourceBadge source={lane} onOpen={onOpen} />)
    fireEvent.click(screen.getByRole('button', { name: /A classical dictionary/ }))
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it('outlines machine-made content dashed and checked content solid', () => {
    const { container, rerender } = render(<SourceBadge source={machine} />)
    expect(container.firstChild.className).toContain('border-dashed')
    rerender(<SourceBadge source={lane} />)
    expect(container.firstChild.className).not.toContain('border-dashed')
  })
})
