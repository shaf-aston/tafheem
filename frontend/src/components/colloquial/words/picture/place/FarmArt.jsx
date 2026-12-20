/** A farm and its animals: drawn in the views of lib/colloquial/sceneBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, STROKE, WHITE, mix } from '../artStyle'
import { WOOD, SKY, GRASS, WATER, RED, YELLOW, ORANGE, BROWN } from './colours'
import { Box, Person } from './parts'

// ── A farm: a stable, a shepherd, and its animals in three rows ─────────────────

// A four-legged animal facing left, about 60 wide, drawn about its body's centre.
function Quad({ x, y, s = 1, coat, neck = 8, ear, horns, hump, mane, wool, beard, legs = 18, snout = 0, tail = 'M24 -6 Q32 4 28 18' }) {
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

// A hen, a rooster or a chick facing left: round body, small head, beak, and the tail that tells them apart.
function Bird({ x, y, kind }) {
  const rooster = kind === 'rooster'
  const chick = kind === 'chick'
  const coat = chick ? YELLOW : rooster ? ORANGE : mix('--warn', 45, BROWN)
  const k = chick ? 0.6 : rooster ? 1.2 : 1
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-4 8 V20 M4 8 V20" {...STROKE(ORANGE, 2.5)} />
      {!chick && <path d={rooster ? 'M10 -2 Q28 -34 20 -6 Q30 -26 16 4 Z' : 'M10 -2 Q22 -14 22 0 Z'} fill={rooster ? mix('--success', 55, BLACK) : coat} {...EDGE} />}
      <ellipse rx="14" ry="11" fill={coat} {...EDGE} />
      <circle cx="-12" cy="-10" r="6.5" fill={coat} {...EDGE} />
      <path d="M-18 -11 L-26 -8 L-18 -6 Z" fill={YELLOW} {...EDGE} />
      {!chick && <path d="M-14 -16 Q-12 -22 -9 -16 Q-6 -22 -4 -15" {...STROKE(RED, 3)} />}
      {!chick && <circle cx="-17" cy="-4" r="2.2" fill={RED} />}
      <circle cx="-13" cy="-11" r="1.3" fill={BLACK} />
    </g>
  )
}

const Duck = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse rx="17" ry="8" cy="10" fill={WATER} opacity=".6" />
    <path d="M-14 4 Q-4 14 16 4 Q18 -8 10 -6 Q-2 -2 -14 4 Z" fill={WHITE} {...EDGE} />
    <path d="M-12 2 Q-16 -4 -12 -12" {...STROKE(WHITE, 8)} />
    <circle cx="-12" cy="-12" r="6" fill={mix('--success', 45)} {...EDGE} />
    <path d="M-18 -12 L-28 -9 L-18 -7 Z" fill={YELLOW} {...EDGE} />
    <circle cx="-13" cy="-13" r="1.2" fill={BLACK} />
  </g>
)

const Cat = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M12 12 Q30 14 26 -4" {...STROKE(ORANGE, 5)} />
    <path d="M-12 14 Q-14 -6 0 -6 Q14 -6 12 14 Z" fill={ORANGE} {...EDGE} />
    <circle cx="0" cy="-12" r="9" fill={ORANGE} {...EDGE} />
    <path d="M-8 -17 L-8 -26 L-1 -20 M8 -17 L8 -26 L1 -20" fill={ORANGE} {...EDGE} />
    <circle cx="-3.5" cy="-12" r="1.3" fill={BLACK} /><circle cx="3.5" cy="-12" r="1.3" fill={BLACK} />
    <path d="M-12 -9 H-20 M12 -9 H20" {...STROKE('var(--border-hi)', 1)} />
  </g>
)

const Rabbit = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="2" cy="6" rx="15" ry="11" fill={WHITE} {...EDGE} />
    <circle cx="20" cy="8" r="4" fill={WHITE} {...EDGE} />
    <circle cx="-12" cy="-8" r="8" fill={WHITE} {...EDGE} />
    <ellipse cx="-14" cy="-26" rx="3.5" ry="11" fill={WHITE} {...EDGE} />
    <ellipse cx="-7" cy="-25" rx="3.5" ry="11" fill={WHITE} {...EDGE} />
    <circle cx="-16" cy="-9" r="1.3" fill={BLACK} />
  </g>
)

function Shepherd({ x, y }) {
  return (
    <g>
      <path d={`M${x + 22} ${y - 6} V${y + 52}`} {...STROKE(WOOD, 4)} />
      <path d={`M${x + 22} ${y - 6} Q${x + 22} ${y - 14} ${x + 15} ${y - 12}`} {...STROKE(WOOD, 4)} />
      <Person x={x} y={y} cloth={mix('--warn', 55, 'var(--surface)')} />
      <path d={`M${x - 11} ${y - 3} Q${x} ${y - 14} ${x + 11} ${y - 3} Z`} fill={BROWN} {...EDGE} />
    </g>
  )
}

function Farm() {
  return (
    <g>
      <rect width="440" height="320" rx="14" fill={SKY} {...EDGE} />
      <path d="M0 150 Q110 110 220 150 T440 140 V320 H0 Z" fill={GRASS} />
      <path d="M0 190 H440 M0 258 H440" {...STROKE('var(--border)', 1.5)} strokeDasharray="4 8" />
      {/* The stable. */}
      <path d="M12 168 V92 L66 58 L120 92 V168 Z" fill={mix('--danger', 45, 'var(--surface)')} {...EDGE} />
      <path d="M40 168 V120 H92 V168 Z" fill={BROWN} {...EDGE} />
      <path d="M40 120 L92 168 M92 120 L40 168" {...STROKE(WOOD, 3)} />
      <Box x="56" y="82" width="20" height="14" fill={BROWN} />
      <Shepherd x={170} y={106} />
      <Quad x={266} y={128} s={1.15} coat={mix('--warn', 40, 'var(--surface-hi)')} hump neck={34} ear="short" />
      <Quad x={372} y={130} s={1.2} coat={BROWN} mane ear="short" neck={22} legs={26} />
      {/* The second row: cow and calf, bull, sheep and lamb, goat, donkey. */}
      <Quad x={56} y={212} coat={WHITE} horns ear="short" />
      <circle cx="44" cy="208" r="6" fill={BLACK} opacity=".7" /><circle cx="70" cy="214" r="7" fill={BLACK} opacity=".7" />
      <Quad x={114} y={232} s={0.6} coat={WHITE} legs={22} neck={10} ear="short" />
      <Quad x={168} y={210} s={1.1} coat={mix('--text-faint', 55, BLACK)} horns ear="short" />
      <Quad x={240} y={214} coat={WHITE} wool ear="short" legs={16} />
      <Quad x={290} y={234} s={0.6} coat={WHITE} wool legs={20} ear="short" />
      <Quad x={338} y={214} s={0.9} coat={mix('--warn', 30, WHITE)} horns beard ear="short" tail="M24 -8 Q30 -14 28 -20" />
      <Quad x={396} y={214} s={0.95} coat={mix('--text-faint', 50)} ear="long" neck={10} legs={20} snout={4} />
      {/* The third row: hen, rooster, chick, duck, dog, cat, rabbit. */}
      <Bird x={40} y={284} kind="hen" />
      <Bird x={96} y={282} kind="rooster" />
      <Bird x={146} y={294} kind="chick" />
      <Duck x={200} y={284} />
      <Quad x={266} y={284} s={0.6} coat={mix('--warn', 55, BROWN)} ear="floppy" neck={8} snout={6} legs={16} tail="M24 -6 Q32 -16 28 -22" />
      <Cat x={326} y={290} />
      <Rabbit x={384} y={292} />
    </g>
  )
}

export default { farm: Farm }
