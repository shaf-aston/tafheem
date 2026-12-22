/** A town map of its places, and a football pitch: drawn in the views of lib/colloquial/placeBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, STROKE, WHITE, mix } from '../artStyle'
import { METAL, WOOD, GRASS, STONE, WALL, WATER, RED, GREEN, YELLOW, ORANGE, BROWN, BLUE_PAIL, GLASS } from './colours'
import { TOWN } from '../../../../../lib/colloquial/placeBoards'
import { Box, Person } from './parts'

// ── A town: eighteen places on three streets, six to a row (TOWN in lib/colloquial/placeBoards.js) ──

// One building: a wall, a flat roof edge and a door, with its sign drawn over it. cx is its centre, b its ground line.
function Place({ cx, b, fill, door = true, children }) {
  return (
    <g>
      <Box x={cx - 31} y={b - 56} width="62" height="56" fill={fill} />
      <Box x={cx - 34} y={b - 60} width="68" height="8" rx="2" fill={mix('--text-faint', 40, fill)} />
      {door && <Box x={cx - 6} y={b - 18} width="12" height="18" rx="2" fill={BROWN} />}
      {children}
    </g>
  )
}

const Awning = ({ cx, b, c }) => (
  <g>
    <path d={`M${cx - 33} ${b - 40} H${cx + 33} L${cx + 29} ${b - 30} H${cx - 29} Z`} fill={c} {...EDGE} />
    <path d={`M${cx - 17} ${b - 40} V${b - 30} M${cx} ${b - 40} V${b - 30} M${cx + 17} ${b - 40} V${b - 30}`} {...STROKE(WHITE, 4)} />
  </g>
)

const Windows = ({ cx, b }) => [-18, 0, 18].map((d) => <rect key={d} x={cx + d - 5} y={b - 46} width="10" height="10" fill={GLASS} />)

const BUILDINGS = {
  hospital: (cx, b) => <Place cx={cx} b={b} fill={WHITE}><path d={`M${cx} ${b - 46} V${b - 28} M${cx - 9} ${b - 37} H${cx + 9}`} {...STROKE(RED, 6)} /></Place>,
  school: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--warn', 45, WHITE)}>
      <path d={`M${cx - 34} ${b - 60} L${cx} ${b - 82} L${cx + 34} ${b - 60} Z`} fill={RED} {...EDGE} />
      <path d={`M${cx} ${b - 82} V${b - 94}`} {...STROKE(METAL, 2)} /><path d={`M${cx} ${b - 94} h10 l-3 4 l3 4 h-10 Z`} fill={RED} />
      <Windows cx={cx} b={b} />
    </Place>
  ),
  bank: (cx, b) => (
    <Place cx={cx} b={b} fill={STONE}>
      <path d={`M${cx - 36} ${b - 60} L${cx} ${b - 80} L${cx + 36} ${b - 60} Z`} fill={WHITE} {...EDGE} />
      {[-22, -8, 8, 22].map((d) => <rect key={d} x={cx + d - 3} y={b - 54} width="6" height="38" fill={WHITE} {...EDGE} />)}
      <circle cx={cx} cy={b - 68} r="4" fill={YELLOW} />
    </Place>
  ),
  restaurant: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--danger', 25, WHITE)}>
      <Awning cx={cx} b={b} c={RED} />
      <circle cx={cx + 20} cy={b - 14} r="7" fill={WHITE} {...EDGE} /><path d={`M${cx - 24} ${b - 22} V${b - 8} M${cx - 28} ${b - 22} V${b - 14}`} {...STROKE(METAL, 2)} />
    </Place>
  ),
  cafe: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--success', 25, WHITE)}>
      <Awning cx={cx} b={b} c={GREEN} />
      <path d={`M${cx + 14} ${b - 22} h12 v8 q0 6 -6 6 q-6 0 -6 -6 Z`} fill={WHITE} {...EDGE} />
      <path d={`M${cx + 18} ${b - 28} q2 -3 0 -5 M${cx + 23} ${b - 28} q2 -3 0 -5`} {...STROKE(METAL, 1.5)} />
    </Place>
  ),
  masjid: (cx, b) => (
    <Place cx={cx} b={b} fill={STONE}>
      <path d={`M${cx - 20} ${b - 60} Q${cx} ${b - 92} ${cx + 20} ${b - 60} Z`} fill={GREEN} {...EDGE} />
      <path d={`M${cx} ${b - 82} V${b - 90}`} {...STROKE(METAL, 2)} />
      <Box x={cx + 22} y={b - 86} width="8" height="30" fill={WHITE} />
      <path d={`M${cx + 22} ${b - 86} L${cx + 26} ${b - 96} L${cx + 30} ${b - 86} Z`} fill={GREEN} />
      <path d={`M${cx - 20} ${b - 42} q4 -8 8 0 v10 h-8 Z M${cx + 6} ${b - 42} q4 -8 8 0 v10 h-8 Z`} fill={BLACK} opacity=".5" />
    </Place>
  ),
  market: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--warn', 20, WHITE)} door={false}>
      <Awning cx={cx} b={b} c={ORANGE} />
      {[-18, 0, 18].map((d) => <Box key={d} x={cx + d - 8} y={b - 20} width="16" height="12" rx="2" fill={WOOD} />)}
      {[-18, 0, 18].map((d, i) => <circle key={d} cx={cx + d} cy={b - 22} r="5" fill={[RED, GREEN, YELLOW][i]} {...EDGE} />)}
    </Place>
  ),
  bakery: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--warn', 30, WHITE)}>
      <Awning cx={cx} b={b} c={mix('--warn', 70, BROWN)} />
      <ellipse cx={cx + 18} cy={b - 14} rx="10" ry="6" fill={mix('--warn', 70, BROWN)} {...EDGE} />
    </Place>
  ),
  pharmacy: (cx, b) => (
    <Place cx={cx} b={b} fill={WHITE}>
      <Box x={cx - 14} y={b - 50} width="28" height="28" rx="4" fill={GREEN} />
      <path d={`M${cx} ${b - 45} V${b - 27} M${cx - 9} ${b - 36} H${cx + 9}`} {...STROKE(WHITE, 5)} />
    </Place>
  ),
  hotel: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--primary', 25, WHITE)}>
      <Box x={cx - 31} y={b - 86} width="62" height="30" fill={mix('--primary', 25, WHITE)} />
      {[-20, -7, 7, 20].map((d) => [b - 80, b - 66].map((y) => <rect key={`${d}${y}`} x={cx + d - 4} y={y} width="8" height="8" fill={GLASS} />))}
      <path d={`M${cx} ${b - 56} l2.5 6 l6 .5 l-5 4 l2 6 l-5.5 -3.5 l-5.5 3.5 l2 -6 l-5 -4 l6 -.5 Z`} fill={YELLOW} />
    </Place>
  ),
  library: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--warn', 30, WOOD)}>
      {[RED, GREEN, YELLOW, BLUE_PAIL, ORANGE].map((c, i) => <rect key={i} x={cx - 22 + i * 9} y={b - 48} width="7" height="26" fill={c} {...EDGE} />)}
    </Place>
  ),
  museum: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--warn', 12, WHITE)}>
      <path d={`M${cx - 36} ${b - 60} L${cx} ${b - 80} L${cx + 36} ${b - 60} Z`} fill={STONE} {...EDGE} />
      {[-22, -8, 8, 22].map((d) => <rect key={d} x={cx + d - 3} y={b - 54} width="6" height="38" fill={WHITE} {...EDGE} />)}
      <path d={`M${cx - 8} ${b - 70} q8 -8 16 0`} {...STROKE(BROWN, 3)} />
    </Place>
  ),
  cinema: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--text-faint', 60, BLACK)}>
      <Box x={cx - 26} y={b - 50} width="52" height="18" rx="3" fill={RED} />
      {[-20, -10, 0, 10, 20].map((d) => <circle key={d} cx={cx + d} cy={b - 41} r="2.5" fill={YELLOW} />)}
      <path d={`M${cx - 16} ${b - 22} h32`} {...STROKE(WHITE, 3)} strokeDasharray="4 3" />
    </Place>
  ),
  'post-office': (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--danger', 45, WHITE)}>
      <Box x={cx - 18} y={b - 48} width="36" height="24" rx="2" fill={WHITE} />
      <path d={`M${cx - 18} ${b - 48} L${cx} ${b - 34} L${cx + 18} ${b - 48}`} {...STROKE(RED, 2)} />
    </Place>
  ),
  'police-station': (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--primary', 50, WHITE)}>
      <path d={`M${cx - 12} ${b - 50} H${cx + 12} V${b - 36} Q${cx + 12} ${b - 26} ${cx} ${b - 22} Q${cx - 12} ${b - 26} ${cx - 12} ${b - 36} Z`} fill={YELLOW} {...EDGE} />
      <path d={`M${cx} ${b - 46} l2 5 l5 .4 l-4 3 l1.5 5 l-4.5 -3 l-4.5 3 l1.5 -5 l-4 -3 l5 -.4 Z`} fill={BLUE_PAIL} />
    </Place>
  ),
  park: (cx, b) => (
    <g>
      <Box x={cx - 33} y={b - 60} width="66" height="60" fill={GRASS} />
      <ellipse cx={cx - 8} cy={b - 12} rx="14" ry="6" fill={WATER} {...EDGE} />
      {[[-18, -34], [10, -42], [22, -26]].map(([dx, dy]) => (
        <g key={dx}><rect x={cx + dx - 2} y={b + dy} width="4" height="14" fill={BROWN} /><circle cx={cx + dx} cy={b + dy - 4} r="11" fill={mix('--success', 70, BLACK)} {...EDGE} /></g>
      ))}
      <path d={`M${cx + 6} ${b - 8} h16 M${cx + 8} ${b - 8} v6 M${cx + 20} ${b - 8} v6`} {...STROKE(WOOD, 3)} />
    </g>
  ),
  station: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--text-faint', 25, WHITE)}>
      <circle cx={cx} cy={b - 74} r="9" fill={WHITE} {...EDGE} /><path d={`M${cx} ${b - 74} V${b - 79} M${cx} ${b - 74} L${cx + 4} ${b - 72}`} {...STROKE(BLACK, 1.5)} />
      <Box x={cx - 26} y={b - 48} width="52" height="20" rx="4" fill={BLUE_PAIL} />
      <rect x={cx - 20} y={b - 44} width="10" height="8" fill={GLASS} /><rect x={cx - 5} y={b - 44} width="10" height="8" fill={GLASS} /><rect x={cx + 10} y={b - 44} width="10" height="8" fill={GLASS} />
      <path d={`M${cx - 30} ${b - 26} H${cx + 30}`} {...STROKE(METAL, 3)} />
    </Place>
  ),
  airport: (cx, b) => (
    <Place cx={cx} b={b} fill={mix('--primary', 12, WHITE)} door={false}>
      <Box x={cx - 7} y={b - 84} width="14" height="28" fill={WHITE} />
      <Box x={cx - 12} y={b - 94} width="24" height="12" rx="3" fill={GLASS} />
      <path d={`M${cx - 26} ${b - 28} Q${cx - 4} ${b - 38} ${cx + 22} ${b - 30} L${cx + 28} ${b - 36} L${cx + 26} ${b - 26} Z`} fill={WHITE} {...EDGE} />
      <path d={`M${cx - 6} ${b - 30} L${cx - 14} ${b - 46} L${cx + 2} ${b - 30} Z`} fill={RED} {...EDGE} />
    </Place>
  ),
}

function Town() {
  return (
    <g>
      <rect width="520" height="340" rx="14" fill={WALL} {...EDGE} />
      {[100, 200].map((y) => <rect key={y} y={y} width="520" height="20" fill={mix('--text-faint', 35)} />)}
      {[110, 210].map((y) => <path key={y} d={`M0 ${y} H520`} {...STROKE(WHITE, 2)} strokeDasharray="10 8" />)}
      {TOWN.map((id, i) => BUILDINGS[id](45 + (i % 6) * 86, 96 + Math.floor(i / 6) * 100))}
    </g>
  )
}

// ── A football pitch: stands, goal, players, referee, coach, the cup and the medal ───────────

function Fan({ x, y, c }) {
  return (
    <g>
      <circle cx={x} cy={y} r="6" fill={mix('--warn', 30, WHITE)} {...EDGE} />
      <Box x={x - 6} y={y + 6} width="12" height="10" rx="3" fill={c} />
    </g>
  )
}

const Shirt = ({ x, y, c, s = 1 }) => <Person x={x} y={y} s={s} cloth={c} />

function Pitch() {
  const home = RED
  const away = BLUE_PAIL
  return (
    <g>
      <rect width="520" height="330" rx="14" fill={mix('--primary', 12, 'var(--surface)')} {...EDGE} />
      {/* The stands, a scoreboard, supporters. */}
      <rect width="520" height="84" rx="14" fill={mix('--text-faint', 40, 'var(--surface)')} />
      <rect y="64" width="520" height="20" fill={mix('--text-faint', 40, 'var(--surface)')} />
      {Array.from({ length: 22 }, (_, i) => <Fan key={i} x={20 + i * 22.5} y={46 + (i % 2) * 4} c={[RED, YELLOW, BLUE_PAIL, GREEN][i % 4]} />)}
      <path d="M64 30 V8 M44 8 H84" {...STROKE(METAL, 3)} /><Box x="38" y="2" width="52" height="8" rx="2" fill={YELLOW} />
      <Box x="226" y="12" width="68" height="28" rx="4" fill={BLACK} />
      <path d="M244 22 v14 M258 22 v14 M270 22 v14" {...STROKE(YELLOW, 4)} opacity=".9" />
      <path d="M418 52 L432 34 M440 52 L448 34" {...STROKE(RED, 3)} />
      <path d="M410 28 h24 l-4 8 l4 8 h-24 Z" fill={RED} {...EDGE} />
      {/* The pitch, its lines, the goal. */}
      <rect y="84" width="520" height="246" fill={mix('--success', 55, 'var(--surface)')} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 130} y="84" width="65" height="246" fill={mix('--success', 12, 'var(--surface)')} opacity=".5" />)}
      <circle cx="250" cy="250" r="30" {...STROKE(WHITE, 2.5)} />
      <path d="M250 84 V330" {...STROKE(WHITE, 2.5)} />
      <path d="M0 150 H64 V260 H0" {...STROKE(WHITE, 2.5)} />
      <path d="M10 180 V232 H46 V180 Z" fill="none" stroke={WHITE} strokeWidth="3" />
      <path d="M12 184 V228 M22 180 V232 M34 180 V232" {...STROKE(WHITE, 1)} opacity=".7" />
      <Shirt x={96} y={186} c={ORANGE} />
      {/* The referee with his whistle, a captain, the lone player with the ball. */}
      <Shirt x={230} y={134} c={YELLOW} />
      <path d="M240 140 L266 148" {...STROKE(mix('--warn', 30, WHITE), 4)} />
      <circle cx="270" cy="150" r="4" fill={METAL} {...EDGE} />
      <Shirt x={400} y={158} c={away} />
      <Box x="392" y="172" width="8" height="5" rx="1" fill={YELLOW} />
      <Shirt x={290} y={176} c={home} />
      <circle cx="322" cy="238" r="9" fill={WHITE} {...EDGE} /><path d="M322 233 l4 3 l-1.5 5 h-5 l-1.5 -5 Z" fill={BLACK} />
      {/* A red team: three together. */}
      {[160, 184, 208].map((x, i) => <Shirt key={x} x={x} y={218 + (i % 2) * 8} c={home} s={0.9} />)}
      {/* The coach on the line with a clipboard. */}
      <path d="M0 296 H520" {...STROKE(WHITE, 2.5)} />
      <Shirt x={130} y={268} c={mix('--text-faint', 50)} s={0.8} />
      <Box x="140" y="284" width="12" height="16" rx="1" fill={WOOD} />
      {/* The podium with the cup and the medal. */}
      <Box x="336" y="304" width="50" height="22" rx="2" fill={WOOD} />
      <path d="M350 300 H372 L368 286 H354 Z M372 290 q10 0 8 -8 M350 290 q-10 0 -8 -8" fill={YELLOW} {...EDGE} />
      <path d="M358 300 v4 M364 300 v4" {...STROKE(YELLOW, 3)} />
      <path d="M432 290 V304 M448 290 V304" {...STROKE(RED, 4)} />
      <circle cx="440" cy="312" r="10" fill={YELLOW} {...EDGE} /><path d="M440 307 l2 4 l4 .5 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 -.5 Z" fill={ORANGE} />
    </g>
  )
}

export default { town: Town, pitch: Pitch }
