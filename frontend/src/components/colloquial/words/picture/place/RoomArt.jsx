/** A masjid, a kitchen and a classroom: drawn in the views of lib/colloquial/sceneBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, SKIN, STROKE, WHITE, mix } from '../artStyle'
import { METAL, WOOD, SKY, SAND, WATER, WALL, STONE, RED, GREEN, YELLOW, ORANGE, PURPLE, BROWN, GLASS } from './colours'
import { Box, Person } from './parts'

// ── A masjid: minaret, a cut-away hall, and the door with its shoe rack ─────────

function Masjid() {
  const rug = mix('--danger', 55)
  const books = [GREEN, RED, YELLOW, PURPLE, ORANGE]
  return (
    <g>
      <rect width="420" height="320" rx="14" fill={SKY} {...EDGE} />
      <rect y="298" width="420" height="22" fill={SAND} />
      {/* The minaret, the muezzin at its balcony. */}
      <path d="M18 298 V92 H52 V298 Z" fill={STONE} {...EDGE} />
      <path d="M26 150 V132 Q35 120 44 132 V150 Z M26 220 V202 Q35 190 44 202 V220 Z" fill={BLACK} opacity=".55" />
      <path d="M20 86 V62 H50 V86 Z" fill={STONE} {...EDGE} />
      <circle cx="35" cy="72" r="6" {...SKIN} />
      <Box x="29" y="77" width="12" height="9" fill={WHITE} />
      <Box x="10" y="84" width="50" height="9" rx="3" fill={WOOD} />
      <path d="M18 62 L35 22 L52 62 Z" fill={GREEN} {...EDGE} />
      <path d="M35 22 V10" {...STROKE(METAL, 2.5)} />
      {/* The hall: dome, back wall with the mihrab, carpeted floor. */}
      <path d="M150 104 Q205 36 260 104 Z" fill={GREEN} {...EDGE} />
      <path d="M205 68 V54" {...STROKE(METAL, 2.5)} />
      <Box x="70" y="104" width="280" height="194" rx="4" fill={STONE} />
      <rect x="74" y="122" width="272" height="86" fill={WALL} />
      <rect x="74" y="208" width="272" height="86" fill={mix('--primary', 18, 'var(--surface)')} />
      <path d="M185 208 V152 Q185 128 205 124 Q225 128 225 152 V208 Z" fill={BLACK} opacity=".55" {...EDGE} />
      <path d="M193 208 V154 Q193 138 205 135 Q217 138 217 154 V208 Z" fill={mix('--warn', 35)} />
      {/* The library: a case of books. */}
      <Box x="78" y="126" width="46" height="82" fill={WOOD} />
      {[138, 162, 186].map((y) => <rect key={y} x="82" y={y} width="38" height="20" fill={WALL} />)}
      {[138, 162, 186].map((y) => books.map((c, i) => <rect key={`${y}-${i}`} x={84 + i * 7} y={y + 4} width="5" height="16" fill={c} />))}
      {/* The mushaf open on its stand. */}
      <path d="M144 202 L160 186 M160 202 L144 186" {...STROKE(WOOD, 3)} />
      <path d="M138 184 L152 188 L166 184 V170 L152 174 L138 170 Z" fill={WHITE} {...EDGE} />
      <path d="M152 174 V188" {...STROKE('var(--border-hi)', 1.5)} />
      {/* The pulpit: steps up to a canopied seat. */}
      <path d="M238 208 V190 H250 V178 H262 V166 H284 V208 Z" fill={WOOD} {...EDGE} />
      <path d="M262 166 V142 Q273 128 284 142 V166" fill={mix('--warn', 30, WOOD)} {...EDGE} />
      {/* The preacher in the pulpit's canopy, his khutbah as a speech bubble, and Friday on a wall calendar. */}
      <circle cx="273" cy="150" r="5" {...SKIN} />
      <Box x="265" y="156" width="16" height="12" rx="4" fill={WHITE} />
      <ellipse cx="318" cy="190" rx="20" ry="13" fill={WHITE} {...EDGE} />
      <path d="M300 194 L288 200 L298 186 Z" fill={WHITE} {...EDGE} />
      <path d="M306 186 H330 M306 192 H326 M306 198 H318" {...STROKE('var(--border-hi)', 2)} />
      <Box x="308" y="128" width="28" height="28" rx="3" fill={WHITE} />
      <rect x="308" y="128" width="28" height="8" rx="3" fill={RED} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={312 + c * 8} y={140 + r * 5} width="5" height="3" fill={r === 2 && c === 1 ? GREEN : 'var(--border-hi)'} />))}
      {/* The imam in front, then the row of worshippers behind. */}
      <Box x="188" y="206" width="34" height="8" fill={rug} />
      <Person x={205} y={208} s={0.8} cloth={WHITE} />
      {[145, 180, 215, 250].map((x) => <Person key={x} x={x} y={256} s={0.8} cloth={WHITE} />)}
      <path d="M130 304 V300 H270 V304" {...STROKE('var(--text-dim)', 2)} />
      {/* A prayer mat, and the wudu area with its taps over a trough. */}
      <Box x="272" y="232" width="42" height="64" rx="4" fill={rug} />
      <path d="M279 240 H307 V288 H279 Z M293 246 L286 262 H300 Z" {...STROKE(YELLOW, 1.5)} />
      <Box x="80" y="266" width="46" height="18" rx="5" fill={WATER} />
      {[90, 103, 116].map((x) => <path key={x} d={`M${x} 240 V250 H${x + 4}`} {...STROKE(METAL, 3)} />)}
      <path d="M80 236 H126" {...STROKE(METAL, 4)} />
      {/* The door in the right wall, and the shoe rack outside it. */}
      <path d="M320 298 V232 Q320 214 333 214 Q346 214 346 232 V298 Z" fill={BROWN} {...EDGE} />
      <Box x="358" y="214" width="52" height="82" fill={WOOD} />
      {[246, 272].map((y) => <rect key={y} x="360" y={y} width="48" height="4" fill={BROWN} />)}
      {[[370, 242], [394, 242], [370, 268], [394, 268]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="9" ry="4.5" fill={BLACK} />)}
    </g>
  )
}

// ── A kitchen: fridge, wall units, counter with sink, and a cooker ──────────────

function Kitchen() {
  const unit = mix('--primary', 30, 'var(--surface)')
  const dark = mix('--text-faint', 60, 'var(--surface-hi)')
  return (
    <g>
      <rect width="460" height="330" rx="14" fill={WALL} {...EDGE} />
      <rect y="305" width="460" height="25" fill={mix('--warn', 18, 'var(--surface)')} />
      {/* The fridge, its freezer door above. */}
      <Box x="10" y="46" width="78" height="259" rx="6" fill={WHITE} />
      <path d="M10 140 H88" {...STROKE('var(--border-hi)', 2.5)} />
      <path d="M76 70 V120 M76 156 V230" {...STROKE(METAL, 4)} />
      {/* Wall cupboards, and a rail with the things that hang from it. */}
      <Box x="104" y="18" width="200" height="76" fill={unit} />
      <path d="M204 18 V94" {...STROKE('var(--border-hi)', 2)} />
      <circle cx="196" cy="60" r="3.5" fill={METAL} /><circle cx="212" cy="60" r="3.5" fill={METAL} />
      <path d="M110 118 H404" {...STROKE(METAL, 3)} />
      <path d="M130 118 V134 M130 134 Q118 142 124 156 Q130 164 138 156 Q142 142 130 134" {...STROKE(METAL, 3)} />
      <path d="M176 118 V130" {...STROKE(METAL, 2)} />
      <path d="M164 132 H188 L184 168 H168 Z" fill={METAL} {...EDGE} />
      <path d="M170 140 H182 M170 150 H182 M170 158 H182" {...STROKE(dark, 1.5)} />
      <path d="M226 118 V128" {...STROKE(METAL, 2)} />
      <Box x="210" y="128" width="32" height="46" rx="6" fill={mix('--warn', 40, WOOD)} />
      <circle cx="226" cy="134" r="3" fill={WALL} />
      <path d="M276 118 V128" {...STROKE(METAL, 2)} />
      <path d="M270 130 H282 L283 160 H269 Z" fill={METAL} {...EDGE} />
      <path d="M269 160 H283 L281 176 H271 Z" fill={BROWN} {...EDGE} />
      <path d="M324 118 V130" {...STROKE(METAL, 2)} />
      <path d="M306 168 Q306 130 324 130 Q342 130 342 168 Z" fill={METAL} {...EDGE} />
      <path d="M324 130 V122" {...STROKE(BLACK, 4)} />
      <path d="M376 118 V128" {...STROKE(METAL, 2)} />
      <circle cx="376" cy="148" r="19" fill={mix('--primary', 20, 'transparent')} {...STROKE(METAL, 3)} />
      <path d="M364 138 L388 158 M388 138 L364 158 M376 130 V166 M358 148 H394" {...STROKE(METAL, 1.5)} strokeDasharray="2 4" />
      {/* The apron on its hook at the right. */}
      <path d="M432 24 V34" {...STROKE(METAL, 3)} />
      <path d="M418 34 Q432 24 446 34 L444 60 L452 112 H412 L420 60 Z" fill={mix('--success', 45)} {...EDGE} />
      <Box x="424" y="82" width="16" height="12" rx="2" fill={mix('--success', 30)} />
      {/* The counter: sink and tap, kettle, blender, toaster, microwave. */}
      <Box x="100" y="236" width="244" height="14" rx="2" fill={mix('--text-faint', 40, 'var(--surface)')} />
      <Box x="100" y="250" width="244" height="55" rx="2" fill={unit} />
      <Box x="108" y="256" width="86" height="46" rx="3" fill={mix('--primary', 18, 'var(--surface)')} />
      <path d="M150 256 V302" {...STROKE('var(--border-hi)', 1.5)} />
      <circle cx="134" cy="268" r="3" fill={METAL} /><circle cx="168" cy="268" r="3" fill={METAL} />
      <Box x="106" y="228" width="40" height="8" rx="3" fill={METAL} />
      <path d="M118 228 V206 Q118 196 130 196 H136 V206" {...STROKE(METAL, 5)} />
      <path d="M156 236 Q152 214 166 208 H174 Q188 214 184 236 Z" fill={mix('--primary', 50)} {...EDGE} />
      <path d="M184 222 Q198 222 196 232 M164 208 Q170 198 176 208" {...STROKE(BLACK, 3)} />
      <path d="M204 236 L208 206 H222 L224 236 Z" fill={GLASS} {...EDGE} />
      <Box x="200" y="226" width="28" height="10" rx="3" fill={METAL} />
      <Box x="204" y="200" width="20" height="6" rx="2" fill={BLACK} />
      <Box x="238" y="212" width="38" height="24" rx="6" fill={METAL} />
      <path d="M246 212 V206 M268 212 V206" {...STROKE(BLACK, 3)} />
      <Box x="284" y="198" width="54" height="38" rx="5" fill={dark} />
      <Box x="289" y="203" width="32" height="28" rx="3" fill={mix('--primary', 25, BLACK)} />
      <circle cx="330" cy="210" r="3.2" fill={WHITE} /><circle cx="330" cy="222" r="3.2" fill={WHITE} />
      {/* The cooker: hob with a pot and a frying pan, and the oven below. */}
      <Box x="348" y="206" width="94" height="99" rx="4" fill={WHITE} />
      <Box x="348" y="200" width="94" height="10" rx="3" fill={BLACK} />
      <Box x="356" y="232" width="78" height="62" rx="4" fill={BLACK} />
      <Box x="362" y="238" width="66" height="40" rx="3" fill={mix('--warn', 25, BLACK)} />
      <path d="M358 220 H432" {...STROKE(METAL, 3)} strokeDasharray="3 8" />
      <Box x="352" y="166" width="40" height="34" rx="4" fill={METAL} />
      <path d="M346 174 H352 M392 174 H398" {...STROKE(BLACK, 4)} />
      <ellipse cx="421" cy="194" rx="19" ry="5" fill={BLACK} {...EDGE} />
      <path d="M438 192 L458 180" {...STROKE(BLACK, 4)} />
    </g>
  )
}

// ── A classroom: boards on the wall, a desk, a computer, a globe, and stationery ──

function Classroom() {
  return (
    <g>
      <rect width="440" height="300" rx="14" fill={WALL} {...EDGE} />
      <rect y="206" width="440" height="94" fill={mix('--warn', 16, 'var(--surface)')} />
      {/* The whiteboard and the blackboard. */}
      <Box x="20" y="18" width="162" height="76" rx="4" fill={WHITE} />
      <path d="M36 40 H110 M36 58 H146 M36 76 H92" {...STROKE(mix('--primary', 70), 3)} />
      <path d="M118 84 H138" {...STROKE(RED, 4)} />
      <Box x="196" y="18" width="134" height="76" rx="4" fill={mix('--success', 30, BLACK)} />
      <path d="M212 42 H280 M212 60 H300 M212 76 H260" {...STROKE(WHITE, 2.5)} opacity=".8" />
      {/* The bookcase. */}
      <Box x="352" y="14" width="76" height="190" rx="3" fill={WOOD} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x="357" y={19 + r * 46} width="66" height="40" fill={WALL} />
          {[RED, GREEN, YELLOW, PURPLE, ORANGE, WATER].map((c, i) => <rect key={i} x={360 + i * 10} y={r % 2 ? 29 + r * 46 : 25 + r * 46} width="8" height={r % 2 ? 30 : 34} fill={c} />)}
        </g>
      ))}
      {/* A pupil's desk with an open book and a notebook, and its chair. */}
      <Box x="14" y="168" width="130" height="10" rx="2" fill={WOOD} />
      <path d="M26 178 V206 M132 178 V206" {...STROKE(WOOD, 5)} />
      <path d="M30 168 L50 162 L70 168 V150 L50 144 L30 150 Z" fill={WHITE} {...EDGE} />
      <path d="M50 144 V162" {...STROKE('var(--border-hi)', 1.5)} />
      <Box x="86" y="144" width="34" height="24" rx="2" fill={mix('--success', 60)} />
      <path d="M92 144 V168" {...STROKE(WHITE, 2)} />
      <path d="M152 172 V150 M152 172 H182 M182 172 V206 M152 172 V206" {...STROKE(WOOD, 5)} />
      <Box x="148" y="166" width="38" height="8" rx="2" fill={mix('--warn', 40, WOOD)} />
      {/* The computer's desk: keyboard, mouse, screen. A globe on its stand beyond. */}
      <Box x="200" y="174" width="116" height="9" rx="2" fill={WOOD} />
      <path d="M210 183 V206 M306 183 V206" {...STROKE(WOOD, 5)} />
      <Box x="226" y="124" width="64" height="42" rx="3" fill={BLACK} />
      <path d="M258 166 V174 M244 174 H272" {...STROKE(METAL, 4)} />
      <Box x="214" y="180" width="54" height="8" rx="2" fill={WHITE} />
      <path d="M220 184 H262" {...STROKE('var(--border-hi)', 2)} strokeDasharray="3 3" />
      <ellipse cx="294" cy="180" rx="9" ry="6" fill={WHITE} {...EDGE} />
      <path d="M322 206 V168 H338 V206 M316 206 H344" {...STROKE(METAL, 4)} />
      <circle cx="330" cy="140" r="24" fill={WATER} {...EDGE} />
      <path d="M318 130 Q326 124 330 134 Q322 142 316 138 Z M336 146 Q346 142 346 152 Q340 160 334 154 Z" fill={GREEN} />
      <path d="M312 160 Q330 176 348 160" {...STROKE(METAL, 3)} />
      {/* Stationery laid out on the floor: pen, pencil, eraser, ruler, pencil case, calculator. */}
      <path d="M26 272 L46 254 M26 272 L22 276" {...STROKE(mix('--primary', 70), 6)} />
      <path d="M74 266 H110 L118 262 L110 258 H74 Z" fill={YELLOW} {...EDGE} />
      <path d="M110 258 L118 262 L110 266" fill={mix('--warn', 30, WHITE)} {...EDGE} />
      <Box x="74" y="258" width="8" height="8" rx="1" fill={RED} />
      <Box x="136" y="254" width="30" height="16" rx="3" fill={mix('--primary', 45, WHITE)} />
      <Box x="150" y="254" width="16" height="16" rx="3" fill={mix('--danger', 50, WHITE)} />
      <Box x="184" y="258" width="76" height="14" rx="2" fill={mix('--warn', 30, WHITE)} />
      <path d="M192 258 V264 M204 258 V264 M216 258 V264 M228 258 V264 M240 258 V264 M252 258 V264" {...STROKE(BLACK, 1.5)} />
      <Box x="276" y="252" width="58" height="24" rx="8" fill={mix('--danger', 55)} />
      <path d="M284 264 H326" {...STROKE(WHITE, 2)} strokeDasharray="4 4" />
      <Box x="350" y="236" width="34" height="48" rx="4" fill={BLACK} />
      <Box x="355" y="241" width="24" height="10" rx="2" fill={mix('--success', 40, WHITE)} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={360 + c * 9} cy={259 + r * 8} r="2.5" fill={WHITE} />))}
      {/* The school bag by the bookcase. */}
      <path d="M392 214 Q392 206 404 206 Q416 206 416 214 V262 Q404 270 392 262 Z" fill={mix('--primary', 60)} {...EDGE} />
      <Box x="396" y="236" width="16" height="16" rx="3" fill={mix('--primary', 40, WHITE)} />
      <path d="M398 206 Q404 194 410 206" {...STROKE(BLACK, 3)} />
    </g>
  )
}

export default { masjid: Masjid, kitchen: Kitchen, classroom: Classroom }
