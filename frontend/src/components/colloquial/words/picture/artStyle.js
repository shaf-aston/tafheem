// The plain shapes the board drawings share: soft fills and lines in theme colours, so they read in light and dark.
export const SOFT = { fill: 'var(--surface-hi)', stroke: 'var(--border-hi)', strokeWidth: 1.5 }
export const LINE = { fill: 'none', stroke: 'var(--border-hi)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const FAINT = { fill: 'var(--text-faint)' }
export const LABEL = { fill: 'var(--text-dim)', textAnchor: 'middle', fontFamily: 'inherit' }
// The thing being placed in a position panel: one colour, so the eye finds it at once.
export const BALL = { fill: 'var(--warn)', stroke: 'color-mix(in oklab, var(--warn) 60%, black)', strokeWidth: 1 }

// The plain parts the thing and place drawings share (ThingArt.jsx, PlaceArt.jsx): a skin tone, an edge, a mix of a theme colour.
export const SKIN = { fill: 'var(--surface-hi)', stroke: 'var(--border-hi)', strokeWidth: 2 }
export const mix = (token, pct, base = 'var(--surface-hi)') => `color-mix(in oklab, var(${token}) ${pct}%, ${base})`
export const EDGE = { stroke: 'var(--border-hi)', strokeWidth: 1.5, strokeLinejoin: 'round', strokeLinecap: 'round' }
export const WHITE = 'color-mix(in oklab, white 90%, var(--surface-hi))'
export const BLACK = 'color-mix(in oklab, black 78%, var(--surface-hi))'
export const STROKE = (c, w) => ({ fill: 'none', stroke: c, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' })
