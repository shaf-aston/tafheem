/** The plain parts the place drawings share: a block, a standing person, a person lying down. */
import { BLACK, EDGE, SKIN, STROKE, WHITE, mix } from '../artStyle'

// A rounded block with the shared edge; the one box every drawing is built from.
export const Box = ({ rx = 3, ...p }) => <rect rx={rx} {...EDGE} {...p} />

// A standing person: head at (x, y), body below, legs to 52 units under the head.
export function Person({ x, y, s = 1, cloth = mix('--primary', 55), apron }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-5 32 V52 M5 32 V52" {...STROKE(BLACK, 5)} />
      <Box x="-10" y="8" width="20" height="26" rx="6" fill={cloth} />
      {apron && <Box x="-7" y="14" width="14" height="20" rx="3" fill={WHITE} />}
      <circle r="8" {...SKIN} />
    </g>
  )
}

// A person laid under a blanket, head to the left.
export const Lying = ({ x, y }) => (
  <g>
    <Box x={x} y={y + 6} width="64" height="16" rx="8" fill={mix('--success', 40)} />
    <circle cx={x - 2} cy={y + 12} r="9" {...SKIN} />
  </g>
)
