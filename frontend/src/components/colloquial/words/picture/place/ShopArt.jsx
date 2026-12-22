/** A bakery beside a butcher, an open mouth at the dentist, and a hotel lobby: drawn in the views of lib/colloquial/placeBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, SKIN, STROKE, WHITE, mix } from '../artStyle'
import { METAL, WOOD, SAND, WALL, STONE, RED, GREEN, YELLOW, ORANGE, BROWN, WATER, GLASS } from './colours'
import { Box, Person } from './parts'

// ── A bakery on the left, a butcher on the right ────────────────────────────────

const CRUST = mix('--warn', 70, BROWN)
const MEAT = mix('--danger', 75, WHITE)

function Bakery() {
  return (
    <g>
      <rect width="520" height="340" rx="14" fill={mix('--warn', 12, 'var(--surface)')} {...EDGE} />
      <rect x="262" width="258" height="340" rx="0" fill={mix('--danger', 8, 'var(--surface)')} />
      <path d="M262 0 V340" {...STROKE('var(--border-hi)', 3)} />
      <rect y="304" width="520" height="36" fill={STONE} />
      {/* Signs. */}
      <Box x="84" y="14" width="92" height="30" rx="6" fill={YELLOW} />
      <path d="M100 32 Q130 18 160 32 Q130 40 100 32 Z" fill={CRUST} {...EDGE} />
      <Box x="350" y="14" width="92" height="30" rx="6" fill={RED} />
      <path d="M372 30 H420" {...STROKE(WHITE, 4)} />
      {/* The oven and the baker. */}
      <Box x="12" y="80" width="60" height="96" rx="6" fill={mix('--text-faint', 60, BLACK)} />
      <path d="M22 130 Q42 98 62 130 V168 H22 Z" fill={BLACK} />
      <path d="M32 168 Q42 132 52 168 Z" fill={ORANGE} /><path d="M38 168 Q42 148 46 168 Z" fill={YELLOW} />
      <Person x={118} y={104} s={1.1} cloth={WHITE} />
      <Box x="104" y="84" width="28" height="12" rx="5" fill={WHITE} />
      {/* The counter and what sits on it: round bread, pita, a rolled thin bread, a long loaf. */}
      <Box x="12" y="238" width="236" height="14" rx="3" fill={WOOD} />
      <Box x="16" y="252" width="228" height="50" rx="3" fill={GLASS} />
      <ellipse cx="50" cy="228" rx="22" ry="12" fill={CRUST} {...EDGE} />
      <path d="M38 224 Q50 218 62 224" {...STROKE(mix('--warn', 40, WHITE), 2)} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx="105" cy={232 - i * 5} rx="22" ry="5" fill={mix('--warn', 30, WHITE)} {...EDGE} />)}
      <path d="M142 232 H180" {...STROKE(mix('--warn', 25, WHITE), 14)} />
      <path d="M142 232 H180" {...STROKE(mix('--warn', 45, WHITE), 8)} />
      <path d="M194 228 Q222 214 244 224" {...STROKE(CRUST, 14)} />
      <path d="M204 224 l6 -4 M216 220 l6 -4 M228 220 l6 -2" {...STROKE(mix('--warn', 40, WHITE), 2)} />
      {/* In the glass case: a pastry and biscuits. */}
      <path d="M52 288 Q70 266 90 288 Q70 280 52 288 Z" fill={CRUST} {...EDGE} />
      <path d="M58 284 Q70 272 84 284" {...STROKE(mix('--warn', 40, WHITE), 2)} />
      {[[128, 284], [144, 276], [160, 286]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" fill={mix('--warn', 55, WHITE)} {...EDGE} />)}
      {/* The butcher: carcasses on hooks, then the butcher himself. */}
      <path d="M282 56 H508" {...STROKE(METAL, 4)} />
      <path d="M306 56 V74 M366 56 V70 M426 56 V74" {...STROKE(METAL, 3)} />
      <ellipse cx="306" cy="108" rx="16" ry="34" fill={MEAT} {...EDGE} />
      <path d="M296 84 Q306 100 316 84 M296 108 H316 M298 130 H314" {...STROKE(WHITE, 2)} />
      <path d="M342 70 H392 L398 148 H338 Z" fill={mix('--danger', 70)} {...EDGE} />
      <path d="M348 84 H388 M346 104 H390 M344 124 H392" {...STROKE(WHITE, 2.5)} />
      <ellipse cx="426" cy="96" rx="14" ry="19" fill={mix('--warn', 45, WHITE)} {...EDGE} />
      <path d="M420 112 L414 134 M432 112 L438 134" {...STROKE(mix('--warn', 45, WHITE), 5)} />
      <path d="M416 82 q-10 -8 -6 -18" {...STROKE(mix('--warn', 45, WHITE), 4)} />
      <Person x={488} y={112} s={1.1} cloth={WHITE} />
      <path d="M476 118 H500 V158 H476 Z" fill={WHITE} {...EDGE} />
      <path d="M498 150 L512 130" {...STROKE(METAL, 4)} />
      {/* The counter: fish on ice, minced meat, kofta, a bone; below, a steak and the weight. */}
      <Box x="272" y="238" width="236" height="14" rx="3" fill={WOOD} />
      <Box x="276" y="252" width="228" height="50" rx="3" fill={GLASS} />
      <Box x="278" y="218" width="40" height="20" rx="3" fill={mix('--primary', 25, WHITE)} />
      <path d="M284 228 Q298 218 312 226 Q298 236 284 228 Z M312 226 L320 220 V232 Z" fill={mix('--text-faint', 40, WHITE)} {...EDGE} />
      <Box x="328" y="222" width="46" height="16" rx="4" fill={WHITE} />
      <path d="M332 222 Q350 202 370 222 Z" fill={mix('--danger', 55)} {...EDGE} />
      {[386, 398, 410, 422].map((x) => <path key={x} d={`M${x} 232 q10 -6 18 -2`} {...STROKE(mix('--danger', 50, BROWN), 7)} />)}
      <path d="M386 224 L428 236" {...STROKE(METAL, 1.5)} />
      <path d="M440 228 H470 M440 232 a5 5 0 1 1 -2 -6 M470 228 a5 5 0 1 0 2 -6" {...STROKE(WHITE, 7)} />
      <path d="M296 292 Q312 270 342 276 Q356 290 332 298 Q310 300 296 292 Z" fill={MEAT} {...EDGE} />
      <Box x="404" y="272" width="30" height="24" rx="3" fill={METAL} />
      <path d="M412 282 H426 M419 282 V290" {...STROKE(BLACK, 3)} />
    </g>
  )
}

// ── An open mouth at the dentist ─────────────────────────────────────────────

const TOOTH = mix('--warn', 6, WHITE)
const Tooth = ({ x, y, w = 36, h = 46, flip, children }) => (
  <g>
    <path d={flip ? `M${x - w / 2} ${y - h / 2} H${x + w / 2} V${y + h / 2 - 12} Q${x} ${y + h / 2 + 4} ${x - w / 2} ${y + h / 2 - 12} Z` : `M${x - w / 2} ${y + h / 2} H${x + w / 2} V${y - h / 2 + 12} Q${x} ${y - h / 2 - 4} ${x - w / 2} ${y - h / 2 + 12} Z`} fill={TOOTH} {...EDGE} />
    {children}
  </g>
)

function Dentist() {
  const pink = mix('--danger', 45, WHITE)
  return (
    <g>
      <rect width="480" height="320" rx="14" fill={WALL} {...EDGE} />
      {/* The lips, the gums, the tongue. */}
      <ellipse cx="190" cy="158" rx="164" ry="122" fill={mix('--danger', 55)} {...EDGE} />
      <ellipse cx="190" cy="158" rx="140" ry="98" fill={mix('--danger', 40, BLACK)} />
      <path d="M62 84 Q190 28 318 84 V110 H62 Z" fill={pink} {...EDGE} />
      <path d="M62 232 Q190 288 318 232 V206 H62 Z" fill={pink} {...EDGE} />
      <ellipse cx="190" cy="186" rx="76" ry="38" fill={mix('--danger', 70)} {...EDGE} />
      <path d="M190 160 V206" {...STROKE(mix('--danger', 40, BLACK), 2)} />
      {/* Upper teeth: a molar, an incisor, a plain tooth, a cavity, a filling, another. */}
      <Tooth x={75} y={104} w={44} h={50} />
      <Tooth x={120} y={104} />
      <Tooth x={165} y={104} />
      <Tooth x={210} y={104}><path d="M200 100 Q210 90 220 100 Q222 112 210 114 Q198 112 200 100 Z" fill={BLACK} /></Tooth>
      <Tooth x={255} y={104}><path d="M244 96 H266 V110 H244 Z" fill={METAL} {...EDGE} /></Tooth>
      <Tooth x={300} y={104} />
      {/* Lower teeth: braces on the left, plain on the right. */}
      {[90, 135, 180, 225, 270].map((x) => <Tooth key={x} x={x} y={214} w={38} h={44} flip />)}
      <path d="M78 214 H196" {...STROKE(METAL, 3)} />
      {[90, 135, 180].map((x) => <Box key={x} x={x - 6} y="208" width="12" height="12" rx="2" fill={METAL} />)}
      {/* The dentist, the film and the tray: syringe, pliers holding a tooth. */}
      <Person x={420} y={160} s={1.2} cloth={mix('--success', 45, WHITE)} />
      <Box x="406" y="168" width="28" height="12" rx="3" fill={mix('--primary', 40, WHITE)} />
      <path d="M400 168 H440" {...STROKE(BLACK, 1)} />
      <Box x="392" y="22" width="76" height="62" rx="4" fill={WHITE} />
      <Box x="398" y="28" width="64" height="50" rx="2" fill={BLACK} />
      <path d="M412 62 V44 H424 V62 M436 62 V44 H448 V62" {...STROKE(WHITE, 3)} opacity=".85" />
      <Box x="330" y="240" width="140" height="56" rx="6" fill={METAL} />
      <path d="M390 258 H446 M446 258 L452 254 M392 266 H420" {...STROKE(WHITE, 4)} />
      <path d="M392 258 V252 M392 258 H398" {...STROKE(RED, 3)} />
      <path d="M348 252 L368 272 M352 248 L372 268" {...STROKE(BLACK, 3)} />
      <path d="M352 248 q-6 -12 8 -10 q6 6 -2 12 Z" fill={TOOTH} {...EDGE} />
    </g>
  )
}

// ── A hotel lobby: reception, the lift, a room with a bed and a bathroom, a pool ──────────

function Hotel() {
  return (
    <g>
      <rect width="480" height="330" rx="14" fill={WALL} {...EDGE} />
      <rect y="236" width="480" height="94" fill={STONE} />
      <Box x="196" y="8" width="88" height="34" rx="6" fill={mix('--primary', 55)} />
      <path d="M240 14 l3 8 l8 0 l-6 5 l2 8 l-7 -5 l-7 5 l2 -8 l-6 -5 l8 0 Z" fill={YELLOW} />
      {/* Reception: key board, price board, desk, receptionist, passport. */}
      <Box x="20" y="96" width="46" height="46" rx="3" fill={WOOD} />
      {[28, 40, 52].map((x) => <path key={x} d={`M${x} 104 V126 M${x - 3} 126 h6`} {...STROKE(YELLOW, 2.5)} />)}
      <Box x="112" y="76" width="50" height="46" rx="3" fill={WHITE} />
      <path d="M120 90 H154 M120 102 H154 M120 114 H146" {...STROKE('var(--border-hi)', 2)} />
      <Person x={86} y={134} cloth={mix('--primary', 50)} />
      <Box x="20" y="184" width="150" height="50" rx="4" fill={WOOD} />
      <Box x="14" y="178" width="162" height="10" rx="3" fill={METAL} />
      <Box x="124" y="166" width="16" height="12" rx="2" fill={mix('--primary', 70, BLACK)} />
      <circle cx="132" cy="172" r="3" fill={YELLOW} />
      {/* The lift. */}
      <Box x="196" y="76" width="64" height="160" rx="4" fill={METAL} />
      <path d="M228 76 V236" {...STROKE('var(--border-hi)', 2.5)} />
      <Box x="214" y="58" width="28" height="14" rx="3" fill={BLACK} />
      <path d="M222 68 L228 62 L234 68" {...STROKE(GREEN, 2)} />
      {/* The room: door, bed with a breakfast tray, a window on the night, the bathroom door. */}
      <Box x="278" y="70" width="192" height="166" rx="4" fill={mix('--primary', 14, 'var(--surface)')} />
      <Box x="284" y="150" width="28" height="86" rx="3" fill={BROWN} />
      <rect x="290" y="158" width="16" height="10" fill={YELLOW} />
      <Box x="336" y="82" width="64" height="54" rx="3" fill={mix('--primary', 70, BLACK)} />
      <path d="M368 82 V136 M336 109 H400" {...STROKE('var(--border-hi)', 2)} />
      <path d="M352 96 A9 9 0 1 0 352 114 A7 7 0 1 1 352 96 Z" fill={YELLOW} />
      <path d="M384 92 l2 5 l5 0 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 l5 0 Z" fill={YELLOW} />
      <Box x="318" y="196" width="120" height="28" rx="6" fill={WHITE} />
      <Box x="318" y="204" width="120" height="14" rx="4" fill={mix('--primary', 45)} />
      <Box x="322" y="188" width="30" height="12" rx="6" fill={WHITE} /><Box x="356" y="188" width="30" height="12" rx="6" fill={WHITE} />
      <path d="M326 224 V236 M430 224 V236" {...STROKE(WOOD, 5)} />
      <Box x="388" y="188" width="44" height="8" rx="2" fill={METAL} />
      <ellipse cx="400" cy="186" rx="9" ry="3" fill={CRUST} {...EDGE} /><circle cx="420" cy="184" r="5" fill={WHITE} {...EDGE} />
      <Box x="436" y="140" width="30" height="96" rx="3" fill={mix('--primary', 30, WHITE)} />
      <path d="M451 160 a7 7 0 1 0 0.1 0 M444 192 H458 V214 H444 Z" {...STROKE(mix('--primary', 70), 2)} />
      {/* Luggage on a trolley, a room-service trolley, the pool. */}
      <path d="M20 296 H92 M30 296 V252" {...STROKE(METAL, 4)} />
      <Box x="26" y="262" width="34" height="34" rx="4" fill={ORANGE} />
      <Box x="56" y="272" width="30" height="24" rx="4" fill={mix('--primary', 60)} />
      <circle cx="30" cy="304" r="6" fill={BLACK} /><circle cx="84" cy="304" r="6" fill={BLACK} />
      <Box x="226" y="272" width="64" height="8" rx="2" fill={METAL} />
      <path d="M234 280 V306 M282 280 V306" {...STROKE(METAL, 4)} />
      <path d="M244 272 Q258 248 272 272 Z" fill={METAL} {...EDGE} />
      <circle cx="258" cy="248" r="3" fill={METAL} />
      <Box x="316" y="262" width="150" height="56" rx="8" fill={WATER} />
      <path d="M330 284 q8 -5 16 0 t16 0 M380 296 q8 -5 16 0 t16 0" {...STROKE(WHITE, 2)} />
      <path d="M330 262 V250 M340 262 V250" {...STROKE(METAL, 3)} />
    </g>
  )
}

export default { bakery: Bakery, dentist: Dentist, hotel: Hotel }
