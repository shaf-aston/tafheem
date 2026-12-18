// @vitest-environment happy-dom
// The whole app opens with no backend: the shell draws its header, a tab, and
// the offline banner, and moving to another tab shows that tab.
import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'

import { renderScreen } from './render'
import App from '../App'
import home from '../config/home.json'
import { PLAN_KEY } from '../lib/learner/plan'
import { writeRaw } from '../lib/store/stored'

describe('app shell', () => {
  // The first visit's questions are test/onboarding.test.jsx's; here they were skipped.
  beforeEach(() => writeRaw(PLAN_KEY, JSON.stringify({ done: true })))

  it('opens on Home when nothing is saved', async () => {
    renderScreen(<App />)
    expect(await screen.findByRole('heading', { name: home.copy['title-first'] })).toBeTruthy()
  })

  it('opens, says the backend is down, and switches tab', async () => {
    renderScreen(<App />)
    expect(await screen.findByRole('button', { name: 'Search or ask' })).toBeTruthy()
    expect(await screen.findByText(home.copy['offline-title'], {}, { timeout: 3000 })).toBeTruthy()
    // Quiz is not on the default strip: opened from All sections, it joins the strip and stays.
    fireEvent.click(screen.getAllByRole('button', { name: 'All sections' })[0])
    fireEvent.click(within(await screen.findByRole('dialog')).getAllByRole('button', { name: /Quiz/ })[0])
    expect(await screen.findByRole('heading', { name: 'Quiz' }, { timeout: 3000 })).toBeTruthy()
    expect(screen.getAllByRole('tab', { name: /Quiz/ }).length).toBeGreaterThan(0)
  })
})
