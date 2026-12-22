/** The plain parts the place drawings share: a block, people standing, sitting and lying, a four-legged animal. */
import { BLACK, EDGE, SKIN, STROKE, WHITE, mix } from '../artStyle'
import { BROWN } from './colours'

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

// A person sitting cross-legged: head at (x, y), body below, folded legs at the bottom.
export const Seated = ({ x, y, s = 1, cloth = mix('--primary', 55) }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cy="38" rx="18" ry="6" fill={cloth} {...EDGE} />
    <Box x="-9" y="8" width="18" height="28" rx="7" fill={cloth} />
    <circle r="8" {...SKIN} />
  </g>
)

// A four-legged animal facing left, about 60 wide, drawn about its body's centre; `children` are drawn on the body, under the head.
export function Quad({ x, y, s = 1, coat, neck = 8, ear, horns, hump, mane, wool, beard, legs = 18, snout = 0, tail = 'M24 -6 Q32 4 28 18', children }) {
  const hx = -26 - neck * 0.3
  const hy = -8 - neck
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={tail} {...STROKE(BLACK, 3)} />
      <path d={`M-17 5 V${8 + legs} M-9 6 V${8 + legs} M9 6 V${8 + legs} M17 5 V${8 + legs}`} {...STROKE(BLACK, 4.5)} />
      {hump && <ellipse cx="2" cy="-14" rx="10" ry="9" fill={coat} {...EDGE} />}
      <path d={`M-16 -6 L${hx + 4} ${hy + 2}`} {...STROKE(coat, 14)} />
      <ellipse cx="0" cy="0" rx="26" ry="14" fill={coat} {...EDGE} />
      {wool && [[-14, -8], [0, -12], [14, -8], [-8, 6], [10, 6], [-20, 2], [20, 2]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="9" fill={WHITE} {...EDGE} />)}
      {children}
      {mane && <path d={`M-18 -12 Q-10 -20 ${hx + 2} ${hy - 4}`} {...STROKE(BLACK, 5)} />}
      <ellipse cx={hx - snout / 2} cy={hy} rx={9 + snout / 2} ry="6.5" transform={`rotate(-20 ${hx} ${hy})`} fill={wool ? mix('--text-faint', 50) : coat} {...EDGE} />
      {ear === 'long' && <ellipse cx={hx + 6} cy={hy - 12} rx="3.5" ry="11" transform={`rotate(25 ${hx + 6} ${hy - 6})`} fill={coat} {...EDGE} />}
      {ear === 'floppy' && <ellipse cx={hx + 5} cy={hy + 1} rx="4" ry="8" transform={`rotate(-15 ${hx + 5} ${hy})`} fill={BROWN} {...EDGE} />}
      {(ear === 'short' || horns) && <ellipse cx={hx + 5} cy={hy - 6} rx="3" ry="5" fill={coat} {...EDGE} />}
      {horns && <path d={`M${hx + 2} ${hy - 7} Q${hx - 4} ${hy - 18} ${hx + 6} ${hy - 20}`} {...STROKE(WHITE, 3)} />}
      {beard && <path d={`M${hx - 8} ${hy + 4} l-2 9 l6 -5`} fill={coat} {...EDGE} />}
      <circle cx={hx - 2} cy={hy - 1} r="1.6" fill={BLACK} />
    </g>
  )
}
