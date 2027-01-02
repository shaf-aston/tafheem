// @vitest-environment happy-dom
// A surah's own page inside the Quran tab: the reader's name opens it, it
// continues where the journey says the reader stopped, and Start reads.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'

import { renderScreen } from '../../test/render'
import QuranPanel from './QuranPanel'

const journey = vi.hoisted(() => ({ steps: [], at: -1 }))
vi.mock('../../lib/nav/journey', async (actual) => ({ ...(await actual()), useJourney: () => journey }))

const ROUTES = {
  'GET /quran/surah/1': {
    name_ar: 'الفاتحة', ayah_count: 2,
    ayahs: [{ ayah: 1, arabic: 'بِسْمِ ٱللَّهِ', english: 'In the name' }, { ayah: 2, arabic: 'ٱلْحَمْدُ لِلَّهِ', english: 'Praise' }],
  },
  'GET /quran/editions': [{ id: 'saheeh-en', short: 'Saheeh' }],
  'GET /quran/editions/surah/1': { ayahs: { 1: 'saheeh 1:1', 2: 'saheeh 1:2' } },
}

const panel = (onGo = () => {}) => <QuranPanel accent="#0a7" incoming="1" arrival={1} onGo={onGo} onVisit={() => {}} />

describe('a surah’s own page', () => {
  afterEach(() => Object.assign(journey, { steps: [], at: -1 }))

  it('opens from the reader’s name and reads again from Start', async () => {
    renderScreen(panel(), { routes: ROUTES })
    fireEvent.click(await screen.findByRole('button', { name: /About this surah/ }))

    expect(screen.getByRole('heading', { name: 'Al-Fatihah' })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: /^Ayah \d+$/ })).toHaveLength(7)

    fireEvent.click(screen.getByRole('button', { name: /Start reading/ }))
    expect(await screen.findByRole('button', { name: /saheeh 1:2/ })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Al-Fatihah' })).toBeNull()
  })

  it('continues where the reader stopped and sends Practise to Memorise', async () => {
    Object.assign(journey, { steps: [{ tab: 'quran', value: '1:4' }], at: 0 })
    const onGo = vi.fn()
    renderScreen(panel(onGo), { routes: ROUTES })
    fireEvent.click(await screen.findByRole('button', { name: /About this surah/ }))

    expect(screen.getByRole('button', { name: /Continue at ayah 4/ })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: /reached$/ })).toHaveLength(4)

    fireEvent.click(screen.getByRole('button', { name: /Memorise it/ }))
    expect(onGo).toHaveBeenCalledWith('memorise', '1:1')
  })
})
