// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

import TabStrip from './TabStrip'

const TABS = ['home', 'quran', 'nahw', 'dict', 'daleel', 'quiz'].map((id) => ({ id, label: id, short: id, arabic: '' }))
const strip = (active, onSelect = () => {}) => render(
  <TabStrip tabs={TABS} fixed={4} active={active} colorOf={() => ''} onSelect={onSelect} onMove={() => {}} onAll={() => {}} />)

afterEach(cleanup)

describe('tabs past the fixed four on a narrow screen', () => {
  it('fold into one "+N" button that opens each of them', () => {
    const onSelect = vi.fn()
    strip('home', onSelect)
    fireEvent.click(screen.getByRole('button', { name: '2 more tabs' }))
    fireEvent.click(screen.getByRole('button', { name: /quiz/ }))
    expect(onSelect).toHaveBeenCalledWith('quiz')
  })

  it('leave the open one out of the fold, since it shows on the strip', () => {
    strip('daleel')
    expect(screen.getByRole('button', { name: '1 more tabs' })).toBeTruthy()
  })
})
