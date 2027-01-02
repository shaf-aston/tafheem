// @vitest-environment happy-dom
// The Item page draws whatever Item it is given and hands every tap back as the
// item's own target: it knows no tab.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

import { ItemPage } from '..'

const item = {
  id: 'books/1',
  title: { en: 'A book', ar: 'كتاب' },
  facts: [{ label: 'Chapters', value: 3 }],
  start: { label: 'Begin', open: 'start' },
  gets: [{ id: 'read', label: 'Read', say: 'All of it', open: 'read' }],
  parts: { label: 'Chapters', list: [
    { id: '1', label: '1', name: 'Chapter 1, reached', done: true, open: 'part-1' },
    { id: '2', label: '2', name: 'Chapter 2', done: false, open: 'part-2' },
  ] },
  next: [{ id: 'books/2', title: { en: 'Another', ar: 'آخر' }, say: '5 chapters', open: 'next' }],
}

describe('ItemPage', () => {
  afterEach(cleanup)
  it('draws the item and hands each tap back as its target', () => {
    const onOpen = vi.fn()
    render(<ItemPage item={item} accent="#0a7" onOpen={onOpen} />)
    expect(screen.getByRole('heading', { name: 'A book' })).toBeTruthy()
    expect(screen.getByText('Chapters', { selector: 'li' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Begin/ }))
    fireEvent.click(screen.getByRole('button', { name: /All of it/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Chapter 2' }))
    fireEvent.click(screen.getByRole('button', { name: /Another/ }))
    expect(onOpen.mock.calls.map(([target]) => target)).toEqual(['start', 'read', 'part-2', 'next'])
  })

  it('marks the parts reached and leaves out the close button when nothing closes it', () => {
    render(<ItemPage item={item} accent="#0a7" onOpen={() => {}} />)
    expect(screen.getByRole('button', { name: 'Chapter 1, reached' }).dataset.done).toBe('true')
    expect(screen.getByRole('button', { name: 'Chapter 2' }).dataset.done).toBeUndefined()
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
  })
})
