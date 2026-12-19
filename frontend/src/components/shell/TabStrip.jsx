/**
 * The row of tabs under the header. Draws the list it is given, decides nothing:
 * which tab is active and what switching does belong to the caller.
 */
import { useLayoutEffect, useRef, useState } from 'react'

import { ahead } from '../../lib/api/warm'
import ArabicText from '../ui/text/ArabicText'
import KeyHint from './KeyHint'

// `hint` puts the moving number-key hint under the strip (Home).
// The first `fixed` tabs always show; the rest wait for md. The open tab always shows.
// `onMove(id, to)` is the reader's own arranging: drag a tab onto another to put it there,
// Alt+arrow on a focused tab for the keyboard, right-click to take it off (to = null).
const tierClass = (i, fixed) => (i < fixed ? '' : 'hidden md:flex')

// The underline's own width in px (styles/components.css .tab-glide); scaleX stretches it to each tab.
const LINE_PX = 100
// A browser with CSS anchor positioning ties the line to the open tab itself
// (components.css @supports), so there is nothing here to measure.
const ANCHORED = globalThis.CSS?.supports?.('anchor-name: --tab-on') ?? false

export default function TabStrip({ tabs, fixed, active, colorOf, onSelect, onMove, onAll, onHover, hint = false }) {
  const list = useRef(null)
  const [dragged, setDragged] = useState(null)
  const [folded, setFolded] = useState(false)
  // The tabs that do not fit below md (tierClass): one "+N" button holds them, in strip order.
  const extra = tabs.filter((tab, i) => i >= fixed && tab.id !== active)
  const line = useRef(null)
  const placed = useRef(false)
  // One underline for the whole strip, gliding to the open tab rather than going
  // out under one and lighting under the next. Measured after layout, and again
  // when the strip rewraps; written straight to its style, so a resize costs no render.
  // Moved and stretched by transform alone (.tab-glide is LINE_PX wide, scaled to the
  // tab), so a glide never lays the page out again. The first placement lands without
  // a glide: measuring draws the line once at the strip's corner, and it used to fly
  // in from there on every page load.
  useLayoutEffect(() => {
    if (ANCHORED) return undefined
    const strip = list.current
    const place = () => {
      const tab = strip?.querySelector('[aria-selected="true"]')
      const el = line.current
      if (!el) return
      el.style.opacity = tab ? '1' : '0'
      if (!tab) return
      const first = !placed.current
      if (first) el.style.transition = 'none'
      el.style.transform = `translate(${tab.offsetLeft + 4}px, ${tab.offsetTop + tab.offsetHeight - 1}px) scaleX(${(tab.offsetWidth - 8) / LINE_PX})`
      if (first) {
        void el.offsetWidth
        el.style.transition = ''
        placed.current = tab.offsetWidth > 0
      }
    }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(strip)
    return () => watch.disconnect()
  }, [active, tabs])
  return (
    // No overflow here on purpose: setting one axis to auto makes the other
    // auto too, and the 1px underline below the strip would then raise a
    // scrollbar. `tabs` is already the strip (lib/nav/recent.js): the reader's
    // own list, capped in config so it fits the row; wrap is only the fallback.
    //
    // The labels are type-body, the same size as the English being read
    // in the panels below.
    //
    // The sections button sits beside the tablist, not in it: a tablist may
    // hold only tabs, and screen readers count its children as tabs.
    <div className="key-hint-host relative flex gap-0.5 sm:gap-1 md:gap-2">
      <div ref={list} className="relative flex flex-1 min-w-0 flex-wrap gap-0.5 sm:gap-1 md:gap-2" role="tablist" aria-label="Tools">
        {tabs.map((tab, i) => {
          const selected = active === tab.id
          const tabAccent = colorOf(tab.id)
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls="tabpanel"
              onClick={() => onSelect(tab.id)}
              {...ahead(() => onHover?.(tab.id))}
              draggable
              onDragStart={(e) => { setDragged(tab.id); e.dataTransfer.effectAllowed = 'move' }}
              onDragEnd={() => setDragged(null)}
              onDragOver={(e) => { if (dragged) e.preventDefault() }}
              onDrop={(e) => { e.preventDefault(); if (dragged && dragged !== tab.id) onMove(dragged, i); setDragged(null) }}
              onContextMenu={(e) => { e.preventDefault(); onMove(tab.id, null) }}
              onKeyDown={(e) => {
                if (!e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
                e.preventDefault()
                onMove(tab.id, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1)))
              }}
              title={`${tab.label} (press ${i + 1}). Drag to move, right-click to remove`}
              style={{
                '--c': tabAccent,
                color: selected ? tabAccent : undefined,
                // Every tab starts from no width and grows into its share,
                // so a half tab really is half of a whole one.
                flex: tab.half ? '0.5 1 0' : '1 1 0',
              }}
              className={`tab-btn relative max-w-[12rem] ${selected ? '' : tierClass(i, fixed)} ${tab.half ? 'min-w-[3rem] sm:min-w-[3.5rem]' : 'min-w-[4.5rem] sm:min-w-[5.5rem]'}
                py-1.5 px-0.5 sm:px-2 type-body font-medium leading-tight flex items-baseline justify-center gap-2 whitespace-nowrap ${selected ? '' : 'tab-idle'} ${dragged === tab.id ? 'opacity-50' : ''}`}
            >
              <span className="sm:hidden">{tab.short}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              {/* Beside the English, and only where there is room for it: stacked
                  under it, the strip was two lines tall and the header 117px of
                  every screen. Narrower, a row of eight tabs side by side ran into
                  one line of words with no gap to read between, so below xl the
                  strip is English alone; each page's own title still carries the Arabic. */}
              <ArabicText size="sm" className="text-[var(--text-faint)] hidden xl:inline leading-tight">
                {tab.arabic}
              </ArabicText>
            </button>
          )
        })}
        {/* The lit underline (see the glide above). Its glow is the shared .glow
            utility, the same recipe as every other glow in the app. */}
        <span ref={line} aria-hidden="true" className="tab-glide glow" style={{ '--c': colorOf(active) }} />
      </div>
      {extra.length > 0 && (
        <div className="relative md:hidden" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFolded(false) }} onKeyDown={(e) => { if (e.key === 'Escape') setFolded(false) }}>
          <button
            type="button"
            onClick={() => setFolded((on) => !on)}
            aria-expanded={folded}
            aria-label={`${extra.length} more tabs`}
            className="tab-btn h-full px-2 type-small font-medium text-[var(--text-dim)] hover:text-[var(--text)]"
          >
            +{extra.length}
          </button>
          {folded && (
            <div className="absolute end-0 top-full mt-1 z-[var(--layer-popover)] min-w-40 p-1 rounded-[var(--radius-md)]
              border border-[var(--border-hi)] bg-[var(--surface-hi)] shadow-[var(--shadow-pop)]">
              {extra.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => { setFolded(false); onSelect(tab.id) }}
                  style={{ '--c': colorOf(tab.id) }}
                  className="w-full flex items-baseline justify-between gap-3 px-3 py-2 rounded-[var(--radius-sm)] type-ui text-[var(--text)] hover:bg-[var(--surface)]"
                >
                  <span>{tab.label}</span>
                  <ArabicText size="sm" className="text-[var(--c)]">{tab.arabic}</ArabicText>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {hint && <KeyHint strip={list} />}
      <button
        type="button"
        onClick={onAll}
        title="All sections"
        aria-label="All sections"
        aria-haspopup="dialog"
        className="tab-btn px-2 sm:px-3 flex items-center gap-1.5 type-small font-medium text-[var(--text-faint)] hover:text-[var(--text)]"
      >
        {/* Named, as the phone's bar names it: a grid of squares alone did not say what it opens. */}
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
        <span aria-hidden="true" className="hidden md:inline">All</span>
      </button>
    </div>
  )
}
