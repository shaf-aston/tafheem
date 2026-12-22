/** An airport, a street, a hospital and a tool wall: drawn in the views of lib/colloquial/sceneBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, SKIN, STROKE, WHITE, mix } from '../artStyle'
import { METAL, WOOD, SKY, WALL, RED, GREEN, YELLOW, ORANGE, PURPLE, BROWN, BLUE_PAIL, GLASS } from './colours'
import { Box, Person, Lying } from './parts'

// ── An airport: a board, the desks, a window on the runway, and bags ─────────────

const Plane = ({ x, y, s = 1, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M-34 0 Q-34 -9 -20 -9 H28 Q38 -6 40 0 Q38 6 28 8 H-20 Q-34 8 -34 0 Z" fill={WHITE} {...EDGE} />
    <path d="M-26 -8 L-34 -26 H-26 L-12 -8 Z" fill={RED} {...EDGE} />
    <path d="M-6 4 L-18 22 H-6 L8 4 Z" fill={METAL} {...EDGE} />
    <path d="M30 -4 H36" {...STROKE(BLACK, 3)} />
  </g>
)

function Airport() {
  return (
    <g>
      <rect width="440" height="320" rx="14" fill={WALL} {...EDGE} />
      <rect y="214" width="440" height="106" fill={mix('--text-faint', 22, 'var(--surface)')} />
      {/* The departures board. */}
      <Box x="12" y="16" width="190" height="86" rx="6" fill={BLACK} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M26 ${34 + i * 18} H64 M78 ${34 + i * 18} H140 M156 ${34 + i * 18} H186`} {...STROKE(i === 0 ? YELLOW : WHITE, 4)} />
        </g>
      ))}
      {/* The window on the runway: one plane parked, one climbing away. */}
      <Box x="218" y="14" width="210" height="104" rx="6" fill={mix('--primary', 30, 'var(--surface)')} />
      <rect x="220" y="92" width="206" height="24" fill={mix('--text-faint', 45, 'var(--surface)')} />
      <Plane x={300} y={92} s={0.9} />
      <Plane x={388} y={46} s={0.55} tilt={-22} />
      <path d="M356 70 q-20 12 -44 14" {...STROKE(WHITE, 2)} strokeDasharray="3 5" />
      {/* The check-in desk, the gate, the customs booth and the border barrier. */}
      <Box x="22" y="150" width="104" height="60" rx="4" fill={WOOD} />
      <Box x="16" y="144" width="116" height="12" rx="3" fill={METAL} />
      <Box x="48" y="118" width="40" height="26" rx="3" fill={BLACK} />
      <path d="M142 214 V132 Q142 118 160 118 H182 Q200 118 200 132 V214 Z" fill={mix('--primary', 25, 'var(--surface-hi)')} {...EDGE} />
      <Box x="150" y="104" width="42" height="14" rx="3" fill={GREEN} />
      <path d="M158 111 H184" {...STROKE(WHITE, 3)} />
      <path d="M214 214 V148 H286 V214 Z" fill={mix('--warn', 30, 'var(--surface-hi)')} {...EDGE} />
      <path d="M208 148 H292" {...STROKE(BROWN, 6)} />
      <Box x="226" y="158" width="48" height="26" rx="3" fill={GLASS} />
      <Person x={250} y={166} s={0.5} cloth={mix('--primary', 70)} />
      <path d="M318 214 V150" {...STROKE(METAL, 6)} />
      <path d="M318 160 H424 V172 H318 Z" fill={WHITE} {...EDGE} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${336 + i * 20} 160 L${326 + i * 20} 172 H${338 + i * 20} L${346 + i * 20} 160 Z`} fill={RED} />)}
      {/* A passport, a boarding pass, a suitcase and the baggage belt. */}
      <Box x="28" y="248" width="40" height="52" rx="4" fill={mix('--primary', 65, BLACK)} />
      <circle cx="48" cy="270" r="9" {...STROKE(YELLOW, 2)} />
      <Box x="86" y="254" width="62" height="34" rx="3" fill={WHITE} />
      <path d="M94 264 H132 M94 272 H120 M94 280 H126" {...STROKE('var(--border-hi)', 2)} />
      <rect x="138" y="254" width="6" height="34" fill={YELLOW} />
      <Box x="178" y="252" width="56" height="46" rx="6" fill={ORANGE} />
      <path d="M196 252 V242 H216 V252 M178 270 H234" {...STROKE(BLACK, 3)} />
      <circle cx="188" cy="302" r="4" fill={BLACK} /><circle cx="224" cy="302" r="4" fill={BLACK} />
      <Box x="262" y="262" width="168" height="30" rx="12" fill={mix('--text-faint', 55, BLACK)} />
      <path d="M270 277 H422" {...STROKE(METAL, 2)} strokeDasharray="6 8" />
      <Box x="290" y="238" width="52" height="34" rx="5" fill={PURPLE} />
      <path d="M306 238 V230 H326 V238" {...STROKE(BLACK, 3)} />
      <Box x="368" y="244" width="44" height="28" rx="5" fill={GREEN} />
    </g>
  )
}

// ── A street: skyline above, a pavement and road below, and a big car front on ────

const Wheel = ({ x, y, r = 10 }) => <g><circle cx={x} cy={y} r={r} fill={BLACK} /><circle cx={x} cy={y} r={r / 2.2} fill={METAL} /></g>

function Street() {
  const road = mix('--text-faint', 40, 'var(--surface)')
  return (
    <g>
      <rect width="440" height="330" rx="14" fill={SKY} {...EDGE} />
      {/* The skyline: a building, a tower, a petrol station and a bridge. */}
      <Box x="22" y="40" width="70" height="88" rx="2" fill={mix('--primary', 40, WHITE)} />
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={32 + c * 20} y={50 + r * 26} width="10" height="14" fill={GLASS} />))}
      <path d="M118 128 V60 L130 20 L142 60 V128 Z" fill={mix('--text-faint', 35, WHITE)} {...EDGE} />
      <path d="M130 20 V8" {...STROKE(METAL, 2.5)} />
      <path d="M124 70 H136 M124 90 H136 M124 110 H136" {...STROKE(GLASS, 5)} />
      <path d="M206 128 V92 H264 V128" fill={WHITE} {...EDGE} />
      <Box x="196" y="76" width="78" height="14" rx="3" fill={RED} />
      <path d="M214 92 V128 M256 92 V128" {...STROKE(METAL, 4)} />
      <Box x="230" y="104" width="10" height="24" rx="2" fill={GREEN} />
      <path d="M296 128 V116 Q360 76 424 116 V128" fill={mix('--text-faint', 25, WHITE)} {...EDGE} />
      <path d="M296 112 H424" {...STROKE(METAL, 6)} />
      <path d="M320 112 V126 M344 112 V126 M368 112 V126 M392 112 V126" {...STROKE(METAL, 3)} />
      {/* The pavement with a traffic light; the road with a crossing. */}
      <rect y="128" width="440" height="30" fill={mix('--text-faint', 25, 'var(--surface-hi)')} />
      <path d="M170 158 V96" {...STROKE(METAL, 4)} />
      <Box x="160" y="68" width="20" height="40" rx="4" fill={BLACK} />
      <circle cx="170" cy="78" r="5" fill={RED} /><circle cx="170" cy="89" r="5" fill={YELLOW} /><circle cx="170" cy="100" r="5" fill={GREEN} />
      <rect y="158" width="440" height="82" fill={road} />
      <path d="M0 200 H440" {...STROKE(WHITE, 3)} strokeDasharray="22 16" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="198" y={162 + i * 13} width="30" height="8" fill={WHITE} />)}
      {/* Vehicles on the road: bus, taxi, truck. */}
      <Box x="14" y="166" width="108" height="48" rx="8" fill={YELLOW} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={22 + i * 24} y="172" width="18" height="16" rx="2" fill={GLASS} />)}
      <Wheel x={42} y={216} r={9} /><Wheel x={96} y={216} r={9} />
      <Box x="130" y="184" width="62" height="30" rx="8" fill={YELLOW} />
      <Box x="146" y="172" width="30" height="16" rx="5" fill={YELLOW} />
      <rect x="152" y="176" width="18" height="10" rx="2" fill={GLASS} />
      <Box x="153" y="165" width="16" height="7" rx="2" fill={WHITE} />
      <Wheel x={146} y={216} r={8} /><Wheel x={178} y={216} r={8} />
      <Box x="246" y="168" width="72" height="48" rx="3" fill={mix('--primary', 50, WHITE)} />
      <Box x="320" y="184" width="40" height="32" rx="5" fill={mix('--danger', 60)} />
      <rect x="338" y="189" width="16" height="12" rx="2" fill={GLASS} />
      <Wheel x={264} y={218} r={9} /><Wheel x={298} y={218} r={9} /><Wheel x={340} y={218} r={9} />
      <Box x="372" y="194" width="58" height="22" rx="6" fill={mix('--success', 55)} />
      <Box x="384" y="180" width="34" height="18" rx="6" fill={mix('--success', 55)} />
      <rect x="389" y="184" width="10" height="10" rx="2" fill={GLASS} /><rect x="402" y="184" width="10" height="10" rx="2" fill={GLASS} />
      <Wheel x={388} y={218} r={8} /><Wheel x={416} y={218} r={8} />
      {/* A bicycle and a motorbike on the pavement below. */}
      <circle cx="30" cy="294" r="17" {...STROKE(BLACK, 3)} /><circle cx="86" cy="294" r="17" {...STROKE(BLACK, 3)} />
      <path d="M30 294 L50 270 H72 L86 294 M50 270 L58 294 H30 M72 270 L66 256 H80" {...STROKE(RED, 3)} />
      <path d="M130 292 H176 L172 270 H146 Z" fill={mix('--primary', 60)} {...EDGE} />
      <path d="M176 270 L184 256 H194" {...STROKE(BLACK, 4)} />
      <Box x="140" y="262" width="30" height="8" rx="3" fill={BLACK} />
      <Wheel x={138} y={298} r={12} /><Wheel x={188} y={298} r={12} />
      {/* A car seen from the front: roof, windscreen, bonnet, lights, number plate, wheels. */}
      <path d="M268 262 L286 232 H386 L404 262 Z" fill={mix('--primary', 45)} {...EDGE} />
      <path d="M290 258 L302 238 H370 L382 258 Z" fill={GLASS} {...EDGE} />
      <Box x="244" y="258" width="184" height="46" rx="12" fill={mix('--primary', 45)} />
      <Box x="256" y="268" width="30" height="16" rx="6" fill={YELLOW} />
      <Box x="386" y="268" width="30" height="16" rx="6" fill={YELLOW} />
      <Box x="312" y="286" width="56" height="16" rx="2" fill={WHITE} />
      <path d="M318 294 H362" {...STROKE(BLACK, 3)} strokeDasharray="5 3" />
      <path d="M296 270 H384" {...STROKE(BLACK, 4)} />
      <Box x="248" y="298" width="20" height="26" rx="4" fill={BLACK} />
      <Box x="404" y="298" width="20" height="26" rx="4" fill={BLACK} />
    </g>
  )
}

// ── A hospital: a bed and a patient, the nurse and doctor, a desk, an ambulance ────

function Hospital() {
  const coat = WHITE
  return (
    <g>
      <rect width="520" height="310" rx="14" fill={mix('--primary', 10, 'var(--surface)')} {...EDGE} />
      <rect y="214" width="520" height="96" fill={mix('--text-faint', 25, 'var(--surface)')} />
      {/* The bed, with the patient under a blanket. */}
      <Box x="22" y="176" width="118" height="12" rx="3" fill={METAL} />
      <path d="M26 188 V214 M136 188 V214 M22 160 V200" {...STROKE(METAL, 5)} />
      <Box x="28" y="160" width="106" height="18" rx="6" fill={WHITE} />
      <Lying x={44} y={140} />
      {/* The nurse holding a syringe, and the doctor. */}
      <Person x={176} y={98} cloth={mix('--success', 45, WHITE)} />
      <path d="M190 128 L206 112 M206 112 L216 104" {...STROKE(WHITE, 5)} />
      <path d="M206 108 L222 96 M222 96 L228 90" {...STROKE(METAL, 2)} />
      <path d="M200 114 L216 102" {...STROKE(RED, 4)} />
      <Person x={262} y={98} cloth={coat} />
      <path d="M254 106 Q262 124 270 106" {...STROKE(mix('--primary', 60), 2.5)} />
      {/* The x-ray on its light box, and the medicine on a table. */}
      <Box x="236" y="14" width="72" height="52" rx="4" fill={WHITE} />
      <Box x="242" y="20" width="60" height="40" rx="2" fill={BLACK} />
      <path d="M272 28 V54 M262 34 H282 M264 40 H280 M266 46 H278" {...STROKE(WHITE, 2)} opacity=".85" />
      <circle cx="272" cy="26" r="4" fill={WHITE} opacity=".85" />
      <Box x="170" y="196" width="64" height="8" rx="2" fill={WOOD} />
      <path d="M178 204 V230 M226 204 V230" {...STROKE(WOOD, 4)} />
      <Box x="178" y="168" width="14" height="28" rx="3" fill={mix('--warn', 70)} />
      <Box x="180" y="162" width="10" height="7" rx="2" fill={WHITE} />
      {/* A wall thermometer, a blood pressure gauge, the emergency sign. */}
      <Box x="120" y="30" width="12" height="44" rx="6" fill={WHITE} />
      <path d="M126 36 V66" {...STROKE(RED, 3)} />
      <circle cx="126" cy="70" r="6" fill={RED} />
      <circle cx="180" cy="50" r="15" fill={WHITE} {...EDGE} />
      <path d="M180 50 L188 42" {...STROKE(RED, 2)} />
      <path d="M180 64 Q196 66 202 80" {...STROKE(METAL, 3)} />
      <Box x="448" y="22" width="64" height="32" rx="5" fill={WHITE} />
      <path d="M480 28 V48 M470 38 H490" {...STROKE(RED, 6)} />
      {/* The operating table: surgeon in a mask, patient, lamp. */}
      <path d="M504 60 V134" {...STROKE(METAL, 3)} />
      <path d="M488 146 Q504 128 520 146 Z" fill={mix('--text-faint', 40)} {...EDGE} />
      <Person x={470} y={160} cloth={mix('--success', 55, WHITE)} />
      <Box x="462" y="164" width="16" height="7" rx="2" fill={mix('--primary', 40, WHITE)} />
      <Box x="446" y="214" width="68" height="12" rx="4" fill={METAL} />
      <Box x="452" y="204" width="48" height="10" rx="5" fill={mix('--success', 45, WHITE)} />
      <circle cx="508" cy="204" r="7" {...SKIN} />
      <path d="M456 226 V252 M504 226 V252" {...STROKE(METAL, 4)} />
      {/* A first-aid kit on the floor. */}
      <Box x="386" y="254" width="32" height="26" rx="4" fill={WHITE} />
      <path d="M402 259 V275 M394 267 H410" {...STROKE(RED, 4)} />
      {/* The reception desk. */}
      <Box x="316" y="170" width="112" height="48" rx="4" fill={WOOD} />
      <Box x="310" y="164" width="124" height="10" rx="3" fill={METAL} />
      <Person x={372} y={104} cloth={mix('--primary', 55)} />
      <Box x="352" y="148" width="26" height="16" rx="2" fill={BLACK} />
      {/* The ambulance outside, and a stretcher on wheels. */}
      <Box x="18" y="246" width="128" height="46" rx="6" fill={WHITE} />
      <path d="M146 262 H178 L196 280 V292 H146 Z" fill={WHITE} {...EDGE} />
      <path d="M154 268 H172 L184 280 H154 Z" fill={GLASS} />
      <path d="M62 258 V282 M50 270 H74" {...STROKE(RED, 6)} />
      <path d="M18 284 H196" {...STROKE(RED, 3)} />
      <Box x="94" y="236" width="26" height="8" rx="3" fill={RED} />
      <Wheel x={56} y={294} r={10} /><Wheel x={164} y={294} r={10} />
      <Box x="226" y="258" width="124" height="12" rx="5" fill={WHITE} />
      <Box x="230" y="248" width="40" height="10" rx="5" fill={WHITE} />
      <path d="M240 270 V284 L230 296 M336 270 V284 L346 296 M240 284 H336" {...STROKE(METAL, 4)} />
      <Wheel x={230} y={298} r={7} /><Wheel x={346} y={298} r={7} />
    </g>
  )
}

// ── A tool wall: tools on a pegboard, small things on a bench, a ladder and the floor ─

function Tools() {
  const steel = mix('--text-faint', 55)
  return (
    <g>
      <rect width="420" height="300" rx="14" fill={WALL} {...EDGE} />
      <rect y="214" width="420" height="86" fill={mix('--warn', 16, 'var(--surface)')} />
      <Box x="12" y="12" width="276" height="154" rx="6" fill={mix('--warn', 28, WOOD)} />
      {[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3].map((r) => <circle key={`${c}${r}`} cx={24 + c * 64} cy={24 + r * 38} r="1.8" fill={BLACK} opacity=".4" />))}
      {/* Row one: hammer, saw, screwdriver, paintbrush. */}
      <path d="M40 76 V30" {...STROKE(WOOD, 6)} /><Box x="26" y="22" width="34" height="14" rx="3" fill={steel} />
      <path d="M90 28 H152 L152 52 H90 Z" fill={steel} {...EDGE} />
      <path d="M90 52 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5" {...STROKE(steel, 2)} />
      <Box x="152" y="30" width="16" height="22" rx="4" fill={RED} />
      <path d="M196 30 V70" {...STROKE(steel, 3)} /><Box x="190" y="64" width="12" height="38" rx="5" fill={YELLOW} />
      <path d="M254 28 V54" {...STROKE(METAL, 4)} /><Box x="248" y="54" width="12" height="40" rx="3" fill={mix('--primary', 55)} />
      <path d="M248 54 H260 L258 44 H250 Z" fill={METAL} {...EDGE} />
      {/* Row two: spanner, pliers, drill, measuring tape. */}
      <path d="M32 124 L58 92 M32 124 Q26 134 36 138 Q44 134 40 126" {...STROKE(steel, 7)} />
      <circle cx="62" cy="88" r="9" fill="none" stroke={steel} strokeWidth="6" strokeDasharray="40 12" />
      <path d="M96 98 L112 124 L104 138 M128 98 L112 124 L122 138" {...STROKE(steel, 5)} />
      <path d="M98 138 L104 118 M124 138 L118 118" {...STROKE(RED, 6)} />
      <Box x="162" y="94" width="42" height="18" rx="4" fill={mix('--success', 55)} />
      <Box x="196" y="98" width="20" height="10" rx="2" fill={METAL} />
      <path d="M170 112 L174 138 H186 L184 112 Z" fill={BLACK} {...EDGE} />
      <circle cx="248" cy="118" r="22" fill={YELLOW} {...EDGE} />
      <circle cx="248" cy="118" r="10" fill={WALL} {...EDGE} />
      <path d="M268 126 H286 V136 H264" {...STROKE(YELLOW, 6)} />
      {/* The ladder against the wall on the right. */}
      <path d="M316 16 V292 M376 16 V292" {...STROKE(WOOD, 8)} />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M316 ${40 + i * 30} H376`} {...STROKE(WOOD, 6)} />)}
      {/* The bench with a nail and a screw; on the floor a bucket, broom, mop and toolbox. */}
      <Box x="196" y="190" width="104" height="8" rx="2" fill={WOOD} />
      <path d="M204 198 V214 M292 198 V214" {...STROKE(WOOD, 4)} />
      <path d="M232 176 V186" {...STROKE(steel, 3)} /><Box x="226" y="172" width="12" height="5" rx="2" fill={steel} />
      <path d="M270 172 V186 M264 172 H276" {...STROKE(steel, 3)} />
      <path d="M270 176 l-4 2 M270 181 l4 2" {...STROKE(BLACK, 1.5)} />
      <path d="M24 222 H78 L72 280 H30 Z" fill={BLUE_PAIL} {...EDGE} />
      <path d="M24 222 Q51 200 78 222" {...STROKE(METAL, 3)} />
      <path d="M118 286 L130 196" {...STROKE(WOOD, 5)} />
      <path d="M116 274 L102 290 H134 L140 270 Z" fill={YELLOW} {...EDGE} />
      <path d="M176 286 L184 196" {...STROKE(WOOD, 5)} />
      <path d="M176 270 H210 L208 292 H170 Z" fill={WHITE} {...EDGE} />
      <path d="M180 276 V292 M190 276 V292 M200 276 V292" {...STROKE('var(--border-hi)', 1.5)} />
      <Box x="238" y="246" width="64" height="40" rx="5" fill={RED} />
      <path d="M254 246 V238 H286 V246" {...STROKE(BLACK, 4)} />
      <path d="M238 262 H302" {...STROKE(BLACK, 2)} />
      <Box x="264" y="258" width="12" height="9" rx="2" fill={YELLOW} />
      {/* A hanging bulb, and a wall pipe with a dripping tap. */}
      <path d="M400 0 V26" {...STROKE(BLACK, 2)} /><circle cx="400" cy="36" r="9" fill={YELLOW} {...EDGE} />
      <path d="M400 112 V150" {...STROKE(METAL, 6)} /><Box x="388" y="114" width="24" height="8" rx="2" fill={steel} />
      <path d="M400 114 V104 M394 104 H406" {...STROKE(RED, 3)} />
      <ellipse cx="400" cy="170" rx="3" ry="5" fill={BLUE_PAIL} /><ellipse cx="400" cy="190" rx="3" ry="5" fill={BLUE_PAIL} />
    </g>
  )
}

export default { airport: Airport, street: Street, hospital: Hospital, tools: Tools }
