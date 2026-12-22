/** Wild animals at a zoo, and birds, insects and sea life: drawn in the views of lib/colloquial/placeBoards.js, shown by PlaceArt.jsx. */
import { BLACK, EDGE, STROKE, WHITE, mix } from '../artStyle'
import { WOOD, SKY, GRASS, SAND, WATER, RED, GREEN, YELLOW, ORANGE, PURPLE, BROWN, METAL } from './colours'
import { Box, Quad } from './parts'

// ── A zoo: a gate and three rows of wild animals ────────────────────────────────

const GREY = mix('--text-faint', 60, WHITE)
const TAWNY = mix('--warn', 60, mix('--danger', 40))
const STRIPES = [-18, -10, -2, 6, 14, 20].map((x) => <path key={x} d={`M${x} -12 L${x + 3} 12`} {...STROKE(BLACK, 3)} />)
const SPOTS = [[-14, -4], [-4, 6], [6, -6], [14, 4], [-18, 6], [0, -10]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill={BLACK} />)

const Monkey = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M10 14 Q34 18 30 -10" {...STROKE(BROWN, 4)} />
    <ellipse cy="6" rx="13" ry="16" fill={BROWN} {...EDGE} />
    <ellipse cy="10" rx="8" ry="10" fill={mix('--warn', 40, WHITE)} />
    <path d="M-10 -2 L-20 14 M10 -2 L18 12" {...STROKE(BROWN, 5)} />
    <circle cy="-16" r="10" fill={BROWN} {...EDGE} />
    <circle cx="-9" cy="-17" r="4" fill={BROWN} {...EDGE} /><circle cx="9" cy="-17" r="4" fill={BROWN} {...EDGE} />
    <ellipse cy="-13" rx="6" ry="5" fill={mix('--warn', 40, WHITE)} />
    <circle cx="-2.5" cy="-16" r="1.3" fill={BLACK} /><circle cx="2.5" cy="-16" r="1.3" fill={BLACK} />
    <path d="M-8 22 L-12 30 M8 22 L12 30" {...STROKE(BROWN, 5)} />
  </g>
)

const Kangaroo = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M10 18 Q34 22 40 34" {...STROKE(TAWNY, 7)} />
    <ellipse cx="2" cy="6" rx="14" ry="22" transform="rotate(-12)" fill={TAWNY} {...EDGE} />
    <path d="M-4 22 L10 34 H-6 M8 26 L22 34" {...STROKE(TAWNY, 7)} />
    <path d="M-6 -6 L-12 6" {...STROKE(TAWNY, 4)} />
    <path d="M-6 6 Q2 12 8 6" {...STROKE(mix('--warn', 35, WHITE), 4)} />
    <ellipse cx="-6" cy="-26" rx="8" ry="7" fill={TAWNY} {...EDGE} />
    <ellipse cx="-14" cy="-24" rx="5" ry="4" fill={TAWNY} {...EDGE} />
    <ellipse cx="-4" cy="-38" rx="3" ry="8" fill={TAWNY} {...EDGE} />
    <circle cx="-8" cy="-27" r="1.4" fill={BLACK} />
  </g>
)

const Snake = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-34 8 Q-24 -10 -12 6 T12 6 T34 -6" {...STROKE(GREEN, 9)} />
    <path d="M-34 8 Q-24 -10 -12 6 T12 6 T34 -6" {...STROKE(YELLOW, 2)} strokeDasharray="1 7" />
    <ellipse cx="38" cy="-9" rx="9" ry="6" fill={GREEN} {...EDGE} />
    <circle cx="40" cy="-11" r="1.4" fill={BLACK} />
    <path d="M46 -8 L54 -8 L58 -12 M54 -8 L58 -4" {...STROKE(RED, 1.5)} />
  </g>
)

const Crocodile = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M30 0 Q52 -2 56 10 Q40 8 30 8 Z" fill={mix('--success', 60, BLACK)} {...EDGE} />
    <path d="M-30 -2 H30 Q34 6 30 10 H-30 Z" fill={mix('--success', 60, BLACK)} {...EDGE} />
    <path d="M-24 10 V18 M-8 10 V18 M12 10 V18 M24 10 V18" {...STROKE(mix('--success', 60, BLACK), 5)} />
    <path d="M-30 -2 L-56 2 L-56 8 L-30 10 Z" fill={mix('--success', 60, BLACK)} {...EDGE} />
    <path d="M-54 8 l3 -4 l3 4 l3 -4 l3 4 l3 -4 l3 4" {...STROKE(WHITE, 1.5)} />
    <circle cx="-34" cy="-5" r="3.5" fill={mix('--success', 60, BLACK)} {...EDGE} /><circle cx="-34" cy="-5" r="1.2" fill={YELLOW} />
    <path d="M-16 -4 l4 -4 l4 4 M-2 -4 l4 -4 l4 4 M12 -4 l4 -4 l4 4" {...STROKE(BLACK, 1.5)} />
  </g>
)

function Zoo() {
  return (
    <g>
      <rect width="540" height="340" rx="14" fill={SKY} {...EDGE} />
      <path d="M0 96 Q130 70 270 96 T540 90 V340 H0 Z" fill={GRASS} />
      {/* The gate. */}
      <path d="M472 78 V30 M524 78 V30" {...STROKE(WOOD, 7)} />
      <Box x="466" y="14" width="64" height="20" rx="5" fill={YELLOW} />
      <path d="M498 18 q-4 4 0 8 q4 4 8 0" {...STROKE(BROWN, 2.5)} />
      <circle cx="488" cy="24" r="3" fill={BROWN} /><circle cx="498" cy="22" r="3" fill={BROWN} /><circle cx="508" cy="24" r="3" fill={BROWN} />
      {/* Back row: giraffe, elephant, zebra, rhinoceros, hippopotamus. */}
      <Quad x={84} y={128} coat={mix('--warn', 60, WHITE)} neck={46} legs={32} ear="short" snout={2} tail="M24 -6 Q30 8 26 20">
        <path d="M-24 -22 L-18 -12 M-30 -38 L-24 -30" {...STROKE(BROWN, 5)} />{SPOTS}
      </Quad>
      <Quad x={204} y={124} s={1.45} coat={GREY} neck={6} legs={14} snout={4} ear="short" tail="M24 -2 Q30 8 26 16">
        <circle cx="-18" cy="-6" r="11" fill={mix('--text-faint', 50, WHITE)} {...EDGE} />
        <path d="M-36 -10 Q-52 4 -44 24" {...STROKE(GREY, 8)} /><path d="M-34 -6 Q-44 -2 -40 8" {...STROKE(WHITE, 3)} />
      </Quad>
      <Quad x={322} y={122} s={1.1} coat={WHITE} neck={14} legs={22} ear="short">{STRIPES}</Quad>
      <Quad x={400} y={126} s={1.2} coat={mix('--text-faint', 70)} neck={4} snout={8} legs={12} ear="short">
        <path d="M-36 -14 L-42 -30 L-30 -18 Z" fill={WHITE} {...EDGE} />
      </Quad>
      <Quad x={506} y={140} s={1.1} coat={mix('--danger', 35, mix('--text-faint', 60))} neck={2} snout={14} legs={8} ear="short" />
      {/* Middle row: lion, lioness, tiger, cheetah, wolf, bear. */}
      <Quad x={60} y={220} coat={TAWNY} neck={8} ear="short" tail="M24 -6 Q36 -2 32 14"><circle cx="-28" cy="-16" r="16" fill={BROWN} {...EDGE} /></Quad>
      <Quad x={150} y={222} coat={TAWNY} neck={8} ear="short" tail="M24 -6 Q36 -2 32 14" />
      <Quad x={240} y={220} coat={ORANGE} neck={8} ear="short" tail="M24 -6 Q36 -4 34 10">{STRIPES}</Quad>
      <Quad x={332} y={220} coat={mix('--warn', 45, WHITE)} neck={12} legs={22} ear="short" tail="M24 -6 Q40 -2 38 12">{SPOTS}</Quad>
      <Quad x={422} y={222} coat={mix('--text-faint', 55)} neck={6} snout={8} ear="short" tail="M24 -4 Q36 8 30 20" />
      <Quad x={504} y={224} s={1.05} coat={BROWN} neck={2} snout={2} legs={10} ear="short" />
      {/* Front row: fox, deer, monkey, kangaroo, snake, crocodile. */}
      <Quad x={58} y={310} s={0.8} coat={ORANGE} neck={6} snout={5} ear="long" legs={14} tail="M24 0 Q36 4 34 12">
        <ellipse cx="38" cy="4" rx="13" ry="6" transform="rotate(20 38 4)" fill={ORANGE} {...EDGE} /><circle cx="48" cy="8" r="4" fill={WHITE} />
      </Quad>
      <Quad x={150} y={304} s={0.9} coat={mix('--warn', 50, BROWN)} neck={20} legs={26} ear="short" tail="M24 -8 Q30 -12 28 -18">
        <path d="M-34 -34 L-32 -50 M-33 -44 L-41 -52 M-33 -44 L-25 -50" {...STROKE(BROWN, 2.5)} />
      </Quad>
      <Monkey x={226} y={292} />
      <Kangaroo x={296} y={296} />
      <Snake x={376} y={306} />
      <g transform="translate(490 306) scale(0.8)"><Crocodile x={0} y={0} /></g>
    </g>
  )
}

// ── Birds, insects and sea life: a branch and the sky above, the sea below ──────

const Bird = ({ x, y, s = 1, coat }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-3 8 V14 M3 8 V14" {...STROKE(ORANGE, 2)} />
    <ellipse rx="9" ry="7" fill={coat} {...EDGE} />
    <circle cx="-8" cy="-5" r="5" fill={coat} {...EDGE} />
    <path d="M-13 -5 L-18 -3 L-13 -2 Z" fill={YELLOW} {...EDGE} />
    <circle cx="-9" cy="-6" r="1" fill={BLACK} />
    <path d="M8 2 L16 8 L6 6 Z" fill={coat} {...EDGE} />
  </g>
)

const Eagle = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-44 -6 Q-24 -22 -6 -4 L6 -4 Q24 -22 44 -6 Q24 4 8 6 H-8 Q-24 4 -44 -6 Z" fill={BROWN} {...EDGE} />
    <path d="M-34 -6 L-40 4 M-24 -4 L-28 6 M24 -4 L28 6 M34 -6 L40 4" {...STROKE(BLACK, 1.5)} />
    <path d="M-8 4 H8 L10 20 H-10 Z" fill={BROWN} {...EDGE} />
    <circle cy="-6" r="6" fill={WHITE} {...EDGE} />
    <path d="M-3 -6 L-11 -3 L-3 -1 Z" fill={YELLOW} {...EDGE} />
  </g>
)

const Owl = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cy="2" rx="13" ry="18" fill={mix('--warn', 45, BROWN)} {...EDGE} />
    <ellipse cy="8" rx="8" ry="10" fill={mix('--warn', 30, WHITE)} />
    <path d="M-12 -12 L-14 -24 L-4 -16 M12 -12 L14 -24 L4 -16" fill={mix('--warn', 45, BROWN)} {...EDGE} />
    <circle cx="-5.5" cy="-8" r="5.5" fill={WHITE} {...EDGE} /><circle cx="5.5" cy="-8" r="5.5" fill={WHITE} {...EDGE} />
    <circle cx="-5.5" cy="-8" r="2.4" fill={BLACK} /><circle cx="5.5" cy="-8" r="2.4" fill={BLACK} />
    <path d="M-2 -3 L0 1 L2 -3 Z" fill={YELLOW} {...EDGE} />
  </g>
)

const Butterfly = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="-9" cy="-5" rx="9" ry="7" fill={PURPLE} {...EDGE} /><ellipse cx="9" cy="-5" rx="9" ry="7" fill={PURPLE} {...EDGE} />
    <ellipse cx="-7" cy="6" rx="6" ry="5" fill={ORANGE} {...EDGE} /><ellipse cx="7" cy="6" rx="6" ry="5" fill={ORANGE} {...EDGE} />
    <path d="M0 -10 V10 M0 -10 L-4 -16 M0 -10 L4 -16" {...STROKE(BLACK, 2)} />
  </g>
)

const Bee = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="-3" cy="-8" rx="6" ry="4" transform="rotate(-30 -3 -8)" fill={WHITE} {...EDGE} opacity=".9" />
    <ellipse cx="5" cy="-8" rx="6" ry="4" transform="rotate(30 5 -8)" fill={WHITE} {...EDGE} opacity=".9" />
    <ellipse rx="12" ry="8" fill={YELLOW} {...EDGE} />
    <path d="M-3 -7 V7 M4 -7 V7" {...STROKE(BLACK, 3)} />
    <circle cx="-13" cy="-1" r="4" fill={BLACK} />
  </g>
)

const Whale = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-58 4 Q-52 -26 -10 -26 Q36 -26 50 -2 L66 -18 L68 8 L50 4 Q30 26 -10 24 Q-50 24 -58 4 Z" fill={mix('--primary', 55, mix('--text-faint', 50))} {...EDGE} />
    <path d="M-52 8 Q-10 18 40 6" {...STROKE(WHITE, 5)} />
    <circle cx="-40" cy="-4" r="2.2" fill={BLACK} />
    <path d="M-30 -26 V-38 M-30 -38 q-8 -4 -12 2 M-30 -38 q8 -4 12 2" {...STROKE(WATER, 3)} />
  </g>
)

const Dolphin = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-18)`}>
    <path d="M-34 0 Q-26 -16 0 -14 Q24 -12 34 4 L46 -8 L46 14 L34 8 Q14 18 -8 12 Q-26 10 -34 0 Z" fill={mix('--primary', 40, GREY)} {...EDGE} />
    <path d="M-34 0 L-48 -2 L-34 4 Z" fill={mix('--primary', 40, GREY)} {...EDGE} />
    <path d="M-2 -14 L6 -26 L10 -12 Z" fill={mix('--primary', 40, GREY)} {...EDGE} />
    <circle cx="-22" cy="-3" r="1.6" fill={BLACK} />
  </g>
)

const Shark = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-46 4 Q-30 -14 6 -12 Q34 -10 44 -2 L58 -16 L56 16 L44 6 Q20 18 -12 14 Q-38 12 -46 4 Z" fill={mix('--text-faint', 50, mix('--primary', 30))} {...EDGE} />
    <path d="M-8 -12 L2 -34 L14 -10 Z" fill={mix('--text-faint', 50, mix('--primary', 30))} {...EDGE} />
    <path d="M-46 4 Q-30 12 -10 12" {...STROKE(WHITE, 4)} />
    <path d="M-36 6 l3 5 l3 -5 M-28 7 l3 5 l3 -5" {...STROKE(WHITE, 1.5)} />
    <circle cx="-32" cy="-2" r="1.8" fill={BLACK} />
  </g>
)

const Jellyfish = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 0 Q-16 -22 0 -22 Q16 -22 16 0 Z" fill={mix('--danger', 40, WHITE)} {...EDGE} />
    <path d="M-10 2 Q-14 14 -8 24 M-3 2 Q0 16 -4 28 M4 2 Q8 14 3 26 M11 2 Q14 12 10 22" {...STROKE(mix('--danger', 40, WHITE), 2.5)} />
  </g>
)

const Turtle = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-12 8 L-20 18 M10 8 L18 18 M-18 -2 L-30 -4" {...STROKE(GREEN, 6)} />
    <ellipse rx="22" ry="14" fill={mix('--success', 55, BROWN)} {...EDGE} />
    <path d="M-10 -10 L-4 0 L-10 10 M4 -12 L8 0 L4 12 M-4 0 H8" {...STROKE(mix('--success', 55, BLACK), 1.5)} />
    <ellipse cx="-28" cy="-4" rx="7" ry="5" fill={GREEN} {...EDGE} /><circle cx="-30" cy="-5" r="1.3" fill={BLACK} />
  </g>
)

const Octopus = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 8 Q-28 14 -22 26 M-8 10 Q-12 24 -6 30 M4 10 Q8 24 2 30 M14 8 Q26 14 20 26" {...STROKE(PURPLE, 6)} />
    <ellipse cy="-6" rx="17" ry="16" fill={PURPLE} {...EDGE} />
    <circle cx="-6" cy="-4" r="3.5" fill={WHITE} /><circle cx="6" cy="-4" r="3.5" fill={WHITE} />
    <circle cx="-6" cy="-4" r="1.5" fill={BLACK} /><circle cx="6" cy="-4" r="1.5" fill={BLACK} />
  </g>
)

const Crab = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-14 4 L-24 12 M-8 8 L-14 16 M8 8 L14 16 M14 4 L24 12" {...STROKE(RED, 3)} />
    <path d="M-12 -6 L-22 -20 M12 -6 L22 -20" {...STROKE(RED, 3)} />
    <circle cx="-22" cy="-22" r="5" fill={RED} {...EDGE} /><circle cx="22" cy="-22" r="5" fill={RED} {...EDGE} />
    <ellipse rx="16" ry="10" fill={RED} {...EDGE} />
    <circle cx="-5" cy="-3" r="1.8" fill={BLACK} /><circle cx="5" cy="-3" r="1.8" fill={BLACK} />
  </g>
)

const Coral = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 12 V-14 M0 0 L-14 -14 M0 -4 L14 -20 M-14 -14 L-14 -26 M14 -20 L22 -30 M14 -20 L8 -32" {...STROKE(mix('--danger', 60, ORANGE), 6)} />
  </g>
)

const Pearl = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-18 4 Q-18 -16 0 -16 Q18 -16 18 4 Z" fill={mix('--text-faint', 40, WHITE)} {...EDGE} />
    <path d="M-18 4 Q0 20 18 4 Z" fill={mix('--text-faint', 55, WHITE)} {...EDGE} />
    <circle cy="2" r="5.5" fill={WHITE} {...EDGE} />
  </g>
)

const Conch = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 8 Q-18 -10 0 -12 Q16 -10 14 6 Q4 12 -16 8 Z" fill={mix('--danger', 25, WHITE)} {...EDGE} />
    <path d="M-6 -4 Q2 -8 8 -2 M-8 2 Q2 -2 10 4" {...STROKE(mix('--danger', 50, WHITE), 1.8)} />
    <path d="M-16 8 L-24 12 L-14 12 Z" fill={mix('--danger', 25, WHITE)} {...EDGE} />
  </g>
)

function Sealife() {
  return (
    <g>
      <rect width="520" height="340" rx="14" fill={SKY} {...EDGE} />
      <rect y="150" width="520" height="190" fill={WATER} />
      <path d="M0 150 H520" {...STROKE('var(--border-hi)', 2)} />
      <path d="M0 300 Q130 284 260 300 T520 296 V340 H0 Z" fill={SAND} />
      <path d="M20 170 q6 -4 12 0 t12 0 M300 160 q6 -4 12 0 t12 0" {...STROKE(WHITE, 2)} />
      {/* The branch with an owl, a parrot, a nest and an egg. */}
      <path d="M0 86 H196" {...STROKE(WOOD, 8)} />
      <Owl x={36} y={62} />
      <Bird x={96} y={72} s={1.4} coat={GREEN} />
      <path d="M96 60 q4 -8 10 -2" {...STROKE(RED, 5)} />
      <path d="M142 80 Q160 94 178 80 Q172 70 160 70 Q148 70 142 80 Z" fill={mix('--warn', 45, BROWN)} {...EDGE} />
      <ellipse cx="160" cy="70" rx="5" ry="6.5" fill={WHITE} {...EDGE} />
      {/* In the air: eagle, gull, a small bird, butterfly, bee. */}
      <Eagle x={300} y={50} />
      <Bird x={410} y={84} s={1.3} coat={WHITE} />
      <Bird x={230} y={112} coat={mix('--warn', 40, BROWN)} />
      <Butterfly x={450} y={30} />
      <Bee x={350} y={112} />
      {/* In the sea. */}
      <Whale x={96} y={222} />
      <Dolphin x={236} y={186} />
      <Shark x={392} y={210} />
      <Jellyfish x={476} y={166} />
      <Turtle x={180} y={274} />
      <Octopus x={322} y={256} />
      <Crab x={62} y={312} />
      <Coral x={252} y={310} />
      <Pearl x={400} y={314} />
      <Conch x={470} y={312} />
    </g>
  )
}

export default { zoo: Zoo, sealife: Sealife }
