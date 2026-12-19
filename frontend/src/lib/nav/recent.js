/**
 * The tab strip, and which tabs stay alive. App sees only useStrip and keepRecent.
 *
 * The strip is the reader's own list of tab ids, in their order, saved as plain text
 * ("home,quran,dict,nahw"). A first visit gets the default list (tabs.js FIXED). A tab
 * opened joins the end and stays; the reader drags a tab to move it and right-clicks
 * to take it off. Nothing moves by itself, so a tab is always where the hand expects it.
 * It used to fill itself from the tabs opened most, and an opened tab left again as
 * soon as another was chosen, which no reader could change.
 */
import { useCallback, useEffect, useMemo } from 'react'

import config from '../../config/session.json'
import { useRemembered } from '../store/useRemembered'

const STRIP_KEY = 'strip-tabs'
const MAX = config['strip-max-tabs']

/** Saved text back to the list: unknown tabs and repeats dropped, at most MAX; empty starts again from `seed`. */
export function readStrip(text, tabs, seed) {
  const ids = String(text ?? '').split(',').filter((id) => tabs.some((tab) => tab.id === id))
  const kept = [...new Set(ids)].slice(0, MAX)
  return kept.length ? kept : seed
}

/** Put `id` at place `to`, or take it off when `to` is null. Never fewer than one, never more than MAX. */
export function moveStrip(strip, id, to) {
  const rest = strip.filter((one) => one !== id)
  if (to === null) return rest.length ? rest : strip
  if (!strip.includes(id) && strip.length >= MAX) return strip
  rest.splice(Math.min(to, rest.length), 0, id)
  return rest
}

/** The list, then `active` after it while it is open and the list is full. */
export function stripOf(tabs, ids, active) {
  const shown = tabs.some((t) => t.id === active) && !ids.includes(active) ? [...ids, active] : ids
  return shown.map((id) => tabs.find((t) => t.id === id))
}

/** [strip tabs, move, saved ids]: the reader's list, `active` joining its end when opened. */
export function useStrip(tabs, seed, active) {
  const [saved, save] = useRemembered(STRIP_KEY)
  const ids = useMemo(() => readStrip(saved, tabs, seed), [saved, tabs, seed])
  const move = useCallback((id, to) => save(moveStrip(ids, id, to).join(',')), [ids, save])
  useEffect(() => {
    if (tabs.some((t) => t.id === active) && !ids.includes(active)) move(active, ids.length)
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps -- only an arrival adds a tab
  const strip = useMemo(() => stripOf(tabs, ids, active), [tabs, ids, active])
  return [strip, move, ids]
}

/** The tabs kept alive: `id` last, the oldest dropped past `max`. Pure, so it can be tested. */
export const keepRecent = (alive, id, max) => [...alive.filter((t) => t !== id), id].slice(-max)
