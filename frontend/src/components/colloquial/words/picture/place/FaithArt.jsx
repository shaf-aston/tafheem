/** Inside a masjid, close up: wudu at the taps and a study circle. Drawn in the views of lib/colloquial/placeBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, SKIN, STROKE, WHITE, mix } from '../artStyle'
import { METAL, WOOD, WALL, STONE, RED, GREEN, YELLOW, ORANGE, PURPLE, BROWN, WATER, BLUE_PAIL } from './colours'
import { Box, Person, Seated } from './parts'

// ── Wudu: a man washing at a tap, the trough, a shoe rack and a bench with his things ──

function Wudu() {
  const thobe = WHITE
  return (
    <g>
      <rect width="380" height="300" rx="14" fill={WALL} {...EDGE} />
      <rect y="216" width="380" height="84" fill={STONE} />
      <path d="M0 60 H380 M0 120 H380 M0 180 H380" {...STROKE('var(--border)', 1)} />
      {/* The shoe rack with a pair on it, and a pair on the floor. */}
      <Box x="22" y="172" width="54" height="64" fill={WOOD} />
      <rect x="24" y="200" width="50" height="4" fill={BROWN} />
      {[[38, 192], [62, 192]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="9" ry="4.5" fill={BLACK} />)}
      {[[38, 262], [62, 262]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="9" ry="4.5" fill={BLACK} />)}
      {/* The tap on its pipe, and the trough under it. */}
      <path d="M196 20 V90 Q196 96 202 96" {...STROKE(METAL, 6)} />
      <path d="M200 100 Q198 118 204 140" {...STROKE(WATER, 5)} />
      <Box x="196" y="204" width="64" height="16" rx="5" fill={WATER} />
      <path d="M204 170 Q206 190 212 204" {...STROKE(WATER, 3)} opacity=".7" />
      {/* The man: legs and feet, his thobe, the arm held up in the water, the arm hanging with its elbow dripping. */}
      <path d="M124 186 V214 M138 186 V214" {...STROKE(BLACK, 6)} />
      <ellipse cx="121" cy="217" rx="8" ry="4" {...SKIN} /><ellipse cx="141" cy="217" rx="8" ry="4" {...SKIN} />
      <Box x="108" y="142" width="44" height="52" rx="12" fill={thobe} />
      <path d="M114 152 L100 172 L106 196" {...STROKE(thobe, 9)} />
      <path d="M146 152 L170 160 L192 144" {...STROKE(thobe, 9)} />
      <circle cx="106" cy="198" r="5" {...SKIN} /><circle cx="194" cy="142" r="5.5" {...SKIN} />
      <path d="M100 176 V186" {...STROKE(WATER, 2.5)} />
      <circle cx="130" cy="128" r="14" {...SKIN} />
      <path d="M118 120 Q130 108 142 120" {...STROKE(BLACK, 5)} />
      <circle cx="125" cy="128" r="1.6" fill={BLACK} /><circle cx="135" cy="128" r="1.6" fill={BLACK} />
      {/* A coat on a peg, and a bench with a bag and a phone. */}
      <path d="M296 60 H350" {...STROKE(WOOD, 4)} />
      <path d="M322 60 V68 M322 68 L304 78 V132 H340 V78 Z" fill={mix('--primary', 30, WHITE)} {...EDGE} />
      <path d="M322 68 V132" {...STROKE('var(--border-hi)', 1.5)} />
      <Box x="290" y="196" width="84" height="12" rx="3" fill={WOOD} />
      <path d="M298 208 V232 M366 208 V232" {...STROKE(WOOD, 5)} />
      <Box x="300" y="170" width="34" height="26" rx="5" fill={mix('--primary', 55)} />
      <path d="M308 170 Q317 156 326 170" {...STROKE(BLACK, 3)} />
      <Box x="344" y="176" width="16" height="20" rx="3" fill={BLACK} />
      <rect x="347" y="179" width="10" height="13" fill={mix('--primary', 40, WHITE)} />
    </g>
  )
}

// ── A study circle: a sheikh with the mushaf on its stand, students on the rug, a blackboard ─────

function Halaqa() {
  const rug = mix('--danger', 55)
  const books = [GREEN, RED, YELLOW, PURPLE, ORANGE]
  return (
    <g>
      <rect width="440" height="300" rx="14" fill={WALL} {...EDGE} />
      <rect y="206" width="440" height="94" fill={STONE} />
      {/* The library, the timetable, the Qur'an on its shelf, the blackboard. */}
      <Box x="12" y="28" width="54" height="146" fill={WOOD} />
      {[40, 78, 116].map((y) => <rect key={y} x="16" y={y} width="46" height="32" fill={WALL} />)}
      {[40, 78, 116].map((y) => books.map((c, i) => <rect key={`${y}-${i}`} x={19 + i * 8.5} y={y + 6} width="6" height="26" fill={c} />))}
      <Box x="84" y="34" width="64" height="52" fill={WHITE} />
      <path d="M84 48 H148 M84 62 H148 M84 74 H148 M104 34 V86 M126 34 V86" {...STROKE('var(--border-hi)', 1.2)} />
      {[[88, 51], [108, 65], [130, 51], [108, 77]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="14" height="9" fill={mix('--primary', 45)} />)}
      <path d="M176 76 H252" {...STROKE(WOOD, 5)} />
      <Box x="188" y="42" width="30" height="34" fill={GREEN} />
      <path d="M194 52 H212 M194 59 H212" {...STROKE(YELLOW, 2)} />
      <Box x="220" y="52" width="24" height="24" fill={mix('--warn', 55)} />
      <Box x="268" y="30" width="100" height="74" rx="4" fill={mix('--success', 55, BLACK)} />
      <path d="M278 50 H330 M278 66 H350 M278 82 H318" {...STROKE(WHITE, 3)} />
      <path d="M268 104 V110 H368 V104" {...STROKE(WOOD, 3)} />
      {/* The teacher beside it, a pointer in his hand. */}
      <path d="M378 128 L346 92" {...STROKE(WOOD, 3)} />
      <Person x={400} y={120} cloth={mix('--primary', 40, WHITE)} />
      {/* The round rug, the sheikh, the mushaf on its rehal, then the students and a child. */}
      <ellipse cx="220" cy="240" rx="196" ry="50" fill={rug} {...EDGE} />
      <ellipse cx="220" cy="240" rx="176" ry="40" fill="none" stroke={YELLOW} strokeWidth="1.5" strokeDasharray="5 5" />
      <Seated x={190} y={168} cloth={WHITE} />
      <g transform="translate(0 24)">
        <path d="M236 186 L250 170 M264 186 L250 170" {...STROKE(WOOD, 3)} />
        <path d="M232 168 L250 172 L268 168 V154 L250 158 L232 154 Z" fill={WHITE} {...EDGE} />
        <path d="M250 158 V172" {...STROKE('var(--border-hi)', 1.5)} />
      </g>
      <Seated x={110} y={200} s={0.9} cloth={mix('--success', 45, WHITE)} />
      <Seated x={160} y={228} s={0.6} cloth={mix('--warn', 55)} />
      <Seated x={290} y={206} s={0.9} cloth={mix('--primary', 50)} />
      <Seated x={338} y={216} s={0.9} cloth={mix('--danger', 45, WHITE)} />
      <path d="M296 192 V174" {...STROKE(SKIN.fill, 5)} />
      <circle cx="296" cy="172" r="4" {...SKIN} />
      <ellipse cx="310" cy="158" rx="14" ry="11" fill={WHITE} {...EDGE} />
      <path d="M303 152 Q303 146 310 146 Q317 146 317 152 Q317 157 310 158 V161 M310 165 V166" {...STROKE(BLUE_PAIL, 2.5)} />
    </g>
  )
}

export default { wudu: Wudu, halaqa: Halaqa }
