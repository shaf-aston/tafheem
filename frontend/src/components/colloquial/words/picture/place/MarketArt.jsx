/** A market stall: drawn in the views of lib/colloquial/sceneBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, STROKE, WHITE, mix } from '../artStyle'
import { METAL, WOOD, SKY, SAND, RED, GREEN, YELLOW, ORANGE, PURPLE, BROWN } from './colours'
import { Box, Person } from './parts'

// ── A market stall: three shelves of crates, a scale, a basket, a bag and two people ─

// One crate's produce, drawn about (0, 0), roughly 44 wide and 30 tall.
const THREE = [[-12, 5], [12, 5], [0, -7]]
const Heap = ({ at = THREE, rx = 9, ry = rx, fill, top }) => (
  <g>
    {at.map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={fill} {...EDGE} />)}
    {top && at.map(([x, y]) => <path key={`t${x}${y}`} d={`M${x - 3} ${y - ry} h6`} {...STROKE(top, 3)} />)}
  </g>
)
const Long = ({ fill, rx = 17, ry = 5, tilt = 0 }) => (
  <g transform={`rotate(${tilt})`}>
    {[-9, 0, 9].map((y) => <ellipse key={y} cx="0" cy={y} rx={rx} ry={ry} fill={fill} {...EDGE} />)}
  </g>
)

const PRODUCE = {
  tomato: () => <Heap fill={RED} top={GREEN} />,
  cucumber: () => <Long fill={mix('--success', 80)} />,
  onion: () => <Heap fill={mix('--danger', 30, WHITE)} top={BROWN} />,
  garlic: () => <Heap fill={WHITE} rx="8" ry="10" top={BROWN} />,
  potato: () => <Heap fill={mix('--warn', 45, BROWN)} rx="11" ry="8" />,
  carrot: () => (
    <g>
      {[-14, -5, 4, 13].map((x) => <path key={x} d={`M${x - 4} -10 H${x + 4} L${x + 1} 14 Z`} fill={ORANGE} {...EDGE} />)}
      {[-14, -5, 4, 13].map((x) => <path key={`g${x}`} d={`M${x} -10 V-17`} {...STROKE(GREEN, 4)} />)}
    </g>
  ),
  aubergine: () => (
    <g>
      {[-9, 9].map((x) => <path key={x} d={`M${x - 7} -10 Q${x - 11} 14 ${x} 14 Q${x + 11} 14 ${x + 7} -10 Z`} fill={PURPLE} {...EDGE} />)}
      {[-9, 9].map((x) => <path key={`c${x}`} d={`M${x - 7} -10 H${x + 7}`} {...STROKE(GREEN, 4)} />)}
    </g>
  ),
  'bell-pepper': () => (
    <g>
      {[[-13, RED], [0, YELLOW], [13, GREEN]].map(([x, c]) => <path key={x} d={`M${x - 8} -6 Q${x - 8} -12 ${x} -8 Q${x + 8} -12 ${x + 8} -6 V8 Q${x + 8} 14 ${x} 14 Q${x - 8} 14 ${x - 8} 8 Z`} fill={c} {...EDGE} />)}
    </g>
  ),
  lettuce: () => <Heap at={[[-10, 4], [10, 4], [0, -6]]} rx="12" ry="10" fill={mix('--success', 45, WHITE)} />,
  cabbage: () => (
    <g>
      <circle cy="-1" r="15" fill={mix('--success', 50, WHITE)} {...EDGE} />
      <path d="M-12 -4 Q0 4 12 -4 M-8 -11 Q0 -2 8 -11" {...STROKE('var(--border-hi)', 1.5)} />
    </g>
  ),
  lemon: () => <Heap fill={YELLOW} rx="10" ry="7" />,
  apple: () => <Heap fill={RED} rx="10" top={GREEN} />,
  banana: () => (
    <g>
      <path d="M-18 -4 Q0 16 18 -8" {...STROKE(BLACK, 11)} />
      <path d="M-18 -4 Q0 16 18 -8" {...STROKE(YELLOW, 8)} />
      <path d="M-16 -12 Q0 6 16 -16" {...STROKE(BLACK, 11)} />
      <path d="M-16 -12 Q0 6 16 -16" {...STROKE(YELLOW, 8)} />
    </g>
  ),
  'orange-fruit': () => <Heap fill={ORANGE} />,
  grapes: () => <Heap at={[[-8, -8], [8, -8], [-12, 2], [0, 2], [12, 2], [-6, 12], [6, 12]]} rx="6" fill={PURPLE} />,
  watermelon: () => (
    <g>
      <path d="M-18 -8 H18 A18 18 0 0 1 -18 -8 Z" fill={GREEN} {...EDGE} />
      <path d="M-14 -8 H14 A14 14 0 0 1 -14 -8 Z" fill={RED} />
      {[-8, 0, 8].map((x) => <circle key={x} cx={x} cy="-1" r="1.6" fill={BLACK} />)}
    </g>
  ),
  fig: () => (
    <g>
      {[-12, 0, 12].map((x) => <path key={x} d={`M${x - 7} 8 Q${x - 8} -4 ${x} -10 Q${x + 8} -4 ${x + 7} 8 Q${x} 13 ${x - 7} 8 Z`} fill={PURPLE} {...EDGE} />)}
    </g>
  ),
  pomegranate: () => (
    <g>
      <Heap at={[[-10, 4], [10, 4]]} rx="11" fill={mix('--danger', 85)} />
      {[-10, 10].map((x) => <path key={x} d={`M${x - 5} -7 L${x - 3} -11 L${x} -8 L${x + 3} -11 L${x + 5} -7`} {...STROKE(mix('--danger', 85), 2)} />)}
    </g>
  ),
}
// Left to right, top shelf to bottom: the same list is SHELVES in lib/colloquial/placeBoards.js.
const SHELVES = [
  ['tomato', 'cucumber', 'onion', 'garlic', 'potato', 'carrot'],
  ['aubergine', 'bell-pepper', 'lettuce', 'cabbage', 'lemon', 'apple'],
  ['banana', 'orange-fruit', 'grapes', 'watermelon', 'fig', 'pomegranate'],
]

function Market() {
  return (
    <g>
      <rect width="440" height="330" rx="14" fill={SKY} {...EDGE} />
      <rect y="288" width="440" height="42" fill={SAND} />
      {/* The stall: posts, an awning, and a plank under each shelf of crates. */}
      <path d="M16 56 V290 M384 56 V290" {...STROKE(WOOD, 6)} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${14 + i * 62} 14 H${76 + i * 62} L${70 + i * 62} 52 Q${45 + i * 62} 62 ${20 + i * 62} 52 Z`} fill={i % 2 ? WHITE : RED} {...EDGE} />)}
      {SHELVES.map((row, r) => {
        const y = 112 + r * 60
        return (
          <g key={r}>
            <rect x="16" y={y + 28} width="368" height="6" fill={WOOD} {...EDGE} />
            {row.map((id, i) => (
              <g key={id} transform={`translate(${52 + i * 62} ${y - 6})`}>
                <g transform="translate(0 4)">{PRODUCE[id]()}</g>
                <Box x="-26" y="10" width="52" height="24" fill={mix('--warn', 30, WOOD)} />
                <path d="M-26 22 H26" {...STROKE(BROWN, 1.5)} />
              </g>
            ))}
          </g>
        )
      })}
      {/* A basket of fruit, a balance scale, a paper bag on the ground. */}
      <path d="M32 292 H90 L84 316 H38 Z" fill={mix('--warn', 55, WOOD)} {...EDGE} />
      <path d="M40 298 H82 M38 306 H84" {...STROKE(BROWN, 1.5)} />
      <path d="M38 292 Q61 266 84 292" {...STROKE(BROWN, 3)} />
      <Heap at={[[48, 288], [62, 284], [76, 288]]} rx="8" fill={RED} />
      <path d="M170 316 H210 M190 316 V282 M158 292 H222" {...STROKE(METAL, 4)} />
      <path d="M158 292 L148 312 H168 Z M222 292 L212 312 H232 Z" fill={WHITE} {...EDGE} />
      <circle cx="190" cy="280" r="6" fill={YELLOW} {...EDGE} />
      <path d="M258 296 L268 288 H304 L314 296 V318 H258 Z" fill={mix('--warn', 35, WHITE)} {...EDGE} />
      <path d="M268 288 L286 302 L304 288" {...STROKE('var(--border-hi)', 1.5)} />
      {/* The seller at the right of the stall, a customer with a bag beyond the posts. */}
      <Person x={408} y={104} s={1.1} cloth={RED} apron />
      <Person x={408} y={216} s={1.1} cloth={mix('--success', 55)} />
      <path d="M394 246 L388 264 H408 L406 246" fill={mix('--warn', 35, WHITE)} {...EDGE} />
    </g>
  )
}

export default { market: Market }
