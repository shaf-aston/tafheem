/** Land and sky, and a beach: drawn in the views of lib/colloquial/sceneBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, STROKE, WHITE, mix } from '../artStyle'
import { WOOD, SKY, GRASS, SAND, WATER, RED, GREEN, YELLOW, ORANGE, BROWN } from './colours'
import { Box, Person } from './parts'

// ── Land and sky: from a desert and a mountain to the sea, left to right ─────────

const Palm = ({ x, y, h = 40 }) => (
  <g>
    <path d={`M${x} ${y} Q${x + 4} ${y - h / 2} ${x} ${y - h}`} {...STROKE(BROWN, 4)} />
    <path d={`M${x} ${y - h} q-16 -2 -20 10 M${x} ${y - h} q16 -2 20 10 M${x} ${y - h} q-10 -12 -22 -6 M${x} ${y - h} q10 -12 22 -6`} {...STROKE(GREEN, 4)} />
  </g>
)
const Pine = ({ x, y, h = 36 }) => (
  <g>
    <path d={`M${x} ${y - h} L${x + h / 3} ${y} H${x - h / 3} Z`} fill={mix('--success', 70, BLACK)} {...EDGE} />
    <rect x={x - 2} y={y} width="4" height="6" fill={BROWN} />
  </g>
)

function Landscape() {
  return (
    <g>
      <rect width="480" height="340" rx="14" fill={SKY} {...EDGE} />
      {/* Sun, moon, a star, a cloud, a rainbow. */}
      <circle cx="50" cy="72" r="16" fill={YELLOW} {...EDGE} />
      <path d="M50 46 V38 M50 98 V106 M24 72 H16 M76 72 H84 M32 54 L26 48 M68 90 L74 96 M68 54 L74 48 M32 90 L26 96" {...STROKE(YELLOW, 3)} />
      <circle cx="112" cy="72" r="16" fill={mix('--warn', 30, WHITE)} {...EDGE} />
      <circle cx="120" cy="67" r="14" fill={SKY} />
      <path d="M170 60 l4 10 l11 1 l-8 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8 -7 l11 -1 Z" fill={YELLOW} {...EDGE} />
      <path d="M216 76 Q216 62 230 64 Q236 52 250 60 Q266 56 266 72 Q270 80 258 82 H222 Q210 82 216 76 Z" fill={WHITE} {...EDGE} />
      {[[75, RED], [67, ORANGE], [59, YELLOW], [51, GREEN], [43, WATER]].map(([r, c]) => <path key={r} d={`M${325 - r} 158 A${r} ${r} 0 0 1 ${325 + r} 158`} {...STROKE(c, 8)} />)}
      {/* The mountain with its cave, the volcano and the valley between. */}
      <path d="M0 210 L62 96 L130 210 Z" fill={mix('--text-faint', 45, WHITE)} {...EDGE} />
      <path d="M62 96 L48 122 L58 120 L66 132 L74 118 L82 124 Z" fill={WHITE} {...EDGE} />
      <path d="M26 210 Q26 184 42 184 Q58 184 58 210 Z" fill={BLACK} />
      <path d="M150 210 L186 118 H204 L240 210 Z" fill={mix('--danger', 25, BROWN)} {...EDGE} />
      <path d="M186 118 Q195 126 204 118" fill={RED} {...EDGE} />
      <path d="M190 116 Q184 100 196 90 Q204 80 198 68" {...STROKE(mix('--text-faint', 50), 7)} opacity=".7" />
      {/* Hills and a forest, a cliff with a waterfall, a lake and a river. */}
      <path d="M240 210 Q290 140 340 190 Q370 160 400 210 Z" fill={GRASS} {...EDGE} />
      <rect x="0" y="210" width="480" height="130" fill={GRASS} />
      <path d="M0 210 H480" {...STROKE('var(--border-hi)', 1.5)} />
      {[[262, 244], [280, 232], [298, 246], [316, 230], [334, 244], [350, 232]].map(([x, y]) => <Pine key={x} x={x} y={y} />)}
      <path d="M182 272 V212 L196 200 L212 206 L232 196 L250 208 L258 218 V272 Z" fill={mix('--text-faint', 40, BROWN)} {...EDGE} />
      <path d="M186 226 H254 M184 246 H256" {...STROKE(mix('--text-faint', 55, BLACK), 1.5)} opacity=".5" />
      <path d="M206 204 H232 L238 262 H200 Z" fill={WATER} />
      <path d="M212 206 L210 264 M222 206 L224 264 M230 208 L232 260" {...STROKE(WHITE, 4)} />
      <ellipse cx="220" cy="270" rx="26" ry="6" fill={WHITE} opacity=".85" />
      <path d="M180 272 Q250 262 330 290 Q410 320 420 340 H180 Z" fill={WATER} {...EDGE} />
      <ellipse cx="240" cy="304" rx="52" ry="22" fill={WATER} {...EDGE} />
      <path d="M296 306 Q340 296 370 316 Q394 332 396 340" {...STROKE(WATER, 14)} />
      {/* A desert with dunes and an oasis. */}
      <path d="M0 226 Q40 214 90 232 Q140 250 170 240 V340 H0 Z" fill={SAND} {...EDGE} />
      <path d="M0 262 Q50 244 110 270 M0 300 Q60 284 130 304" {...STROKE(mix('--warn', 45, SAND), 2)} />
      <ellipse cx="116" cy="300" rx="26" ry="11" fill={WATER} {...EDGE} />
      <Palm x={100} y={296} h={36} /><Palm x={134} y={298} h={30} />
      {/* The coast, the sea to its right and its horizon, an island and a rock. */}
      <path d="M392 150 Q380 200 396 240 Q410 280 396 340 H420 L420 150 Z" fill={SAND} {...EDGE} />
      <path d="M404 150 H480 V340 H410 Q424 280 410 240 Q398 200 404 150 Z" fill={WATER} />
      <path d="M404 150 H480" {...STROKE('var(--border-hi)', 2.5)} />
      <path d="M416 190 q6 -5 12 0 t12 0 M440 262 q6 -5 12 0 t12 0" {...STROKE(WHITE, 2)} />
      <path d="M426 244 Q436 224 456 228 Q472 232 474 244 Z" fill={SAND} {...EDGE} />
      <Palm x={452} y={232} h={22} />
      <path d="M438 322 Q440 296 454 292 Q470 296 472 322 Z" fill={mix('--text-faint', 55)} {...EDGE} />
    </g>
  )
}

// ── A beach: sea, sand, a boat and a lifeguard's tower ──────────────────────────

function Beach() {
  return (
    <g>
      <rect width="400" height="300" rx="14" fill={SKY} {...EDGE} />
      <circle cx="52" cy="48" r="20" fill={YELLOW} {...EDGE} />
      <path d="M0 96 H400 V196 H0 Z" fill={WATER} />
      <path d="M0 96 H400" {...STROKE('var(--border-hi)', 2)} />
      <path d="M0 196 Q60 184 120 196 T240 196 T400 196 V300 H0 Z" fill={SAND} {...EDGE} />
      {/* A boat on the water. */}
      <path d="M262 140 H334 L322 158 H274 Z" fill={RED} {...EDGE} />
      <path d="M298 138 V94 M298 98 L330 134 H298 Z" fill={WHITE} {...EDGE} />
      {/* A wave breaking, a shell, a sandcastle, a sunscreen bottle on a towel. */}
      <path d="M146 188 Q150 156 178 156 Q200 158 198 176 Q188 166 176 172 Q172 182 182 188 Z" fill={WHITE} {...EDGE} />
      <path d="M156 186 H208" {...STROKE(WHITE, 4)} />
      <path d="M156 282 Q150 266 164 262 Q176 258 180 270 Q184 282 170 286 Z" fill={mix('--danger', 25, WHITE)} {...EDGE} />
      <path d="M164 266 L168 282 M172 264 L172 284" {...STROKE('var(--border-hi)', 1.2)} />
      <path d="M212 284 V256 H224 V246 H234 V256 H246 V246 H256 V256 H268 V284 Z" fill={mix('--warn', 55, SAND)} {...EDGE} />
      <path d="M232 284 Q232 268 240 268 Q248 268 248 284 Z" fill={BROWN} />
      <path d="M232 246 V232 L246 238 L232 244" fill={RED} {...EDGE} />
      <Box x="28" y="246" width="82" height="42" rx="4" fill={mix('--primary', 40)} />
      <path d="M44 246 V288 M60 246 V288 M76 246 V288 M92 246 V288" {...STROKE(WHITE, 4)} opacity=".6" />
      <Box x="58" y="256" width="16" height="26" rx="4" fill={YELLOW} />
      <Box x="62" y="248" width="8" height="8" rx="2" fill={RED} />
      {/* A sunshade, and the lifeguard's tower with its guard. */}
      <path d="M118 270 V212" {...STROKE(WOOD, 4)} />
      <path d="M72 218 Q118 164 164 218 Z" fill={RED} {...EDGE} />
      <path d="M118 218 L96 202 M118 218 L140 202" {...STROKE(WHITE, 4)} />
      <path d="M298 290 L304 238 M358 290 L352 238" {...STROKE(WOOD, 5)} />
      <Box x="292" y="206" width="72" height="34" rx="4" fill={WHITE} />
      <path d="M288 206 L328 182 L368 206 Z" fill={RED} {...EDGE} />
      <Person x={328} y={216} s={0.5} cloth={RED} />
      <path d="M306 240 H350" {...STROKE(WOOD, 4)} />
    </g>
  )
}

export default { landscape: Landscape, beach: Beach }
