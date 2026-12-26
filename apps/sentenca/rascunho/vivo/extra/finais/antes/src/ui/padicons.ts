// OS BOTÕES DO CONTROLE, pixel a pixel (DESIGN.md §222; INTERFACE.md §6 «os botões do controle conectado, no estilo do jogo»).
// 16 × 16, a mesma paleta e a mesma sombra dos ícones do HUD (ui/icons.ts): a pedra escura ('d') com o contorno de ouro velho ('b') e a letra
// ou a marca em ouro ('o'); o que acende (a seta do direcional, o lado do gatilho) em brasa ('r').
// Sem logos de marca: as letras A/B/X/Y pela POSIÇÃO (A = o de baixo; no PlayStation é o ✕), e formas genéricas de ombro, gatilho, direcional,
// analógico, «view» e «menu». Os símbolos do PlayStation (✕ ○ □ △) ficaram de fora de propósito: o X de duas diagonais é a palavra EM VEZ DE e o
// triângulo é o ACENDER (INTERFACE.md §6, as formas proibidas em ícones); a letra dentro do botão redondo é texto, não glifo.
// Gerados aqui mesmo (as formas são poucas e se repetem): cada ícone é uma lista de 16 linhas de 16 letras, como os de icons.ts.
import type { Btn } from '../input/gamepad';

export type PadIcon = Btn | 'dpad' | 'dpadlr' | 'dpadud' | 'ls' | 'rs';

const N = 16;
type Grid = string[][];
const blank = (): Grid => Array.from({ length: N }, () => Array.from({ length: N }, () => '.'));
const toRows = (g: Grid) => g.map((r) => r.join(''));
const put = (g: Grid, x: number, y: number, c: string) => {
  if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c;
};
// desenha uma máscara (linhas de '#') na posição
const stamp = (g: Grid, rows: string[], x0: number, y0: number, c = 'o') => rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== '.' && put(g, x0 + x, y0 + y, c)));

// o botão redondo (A, B, X, Y): um disco de pedra com o aro de ouro velho
const DISC = [
  '.....bbbbbb.....',
  '...bbddddddbb...',
  '..bddddddddddb..',
  '.bddddddddddddb.',
  '.bddddddddddddb.',
  'bddddddddddddddb',
  'bddddddddddddddb',
  'bddddddddddddddb',
  'bddddddddddddddb',
  'bddddddddddddddb',
  'bddddddddddddddb',
  '.bddddddddddddb.',
  '.bddddddddddddb.',
  '..bddddddddddb..',
  '...bbddddddbb...',
  '.....bbbbbb.....',
];
// as letras grandes (5 × 7) e as pequenas (3 × 5)
const BIG: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
};
const SMALL: Record<string, string[]> = {
  L: ['#..', '#..', '#..', '#..', '###'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
};
const fromRows = (rows: string[]): Grid => rows.map((r) => [...r]);

const face = (l: 'A' | 'B' | 'X' | 'Y') => {
  const g = fromRows(DISC);
  stamp(g, BIG[l], 5, 4);
  return toRows(g);
};
// o OMBRO (LB / RB): uma tecla larga e baixa, arredondada em cima, do lado do dedo
const shoulder = (side: 'L' | 'R') => {
  const g = blank();
  const rows = [
    '..bbbbbbbbbbbb..',
    '.bddddddddddddb.',
    'bddddddddddddddb',
    'bddddddddddddddb',
    'bddddddddddddddb',
    'bddddddddddddddb',
    'bddddddddddddddb',
    '.bbbbbbbbbbbbbb.',
  ];
  rows.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && put(g, x, y + 4, c)));
  // a borda mais alta do lado do dedo (onde o ombro encosta no gatilho) acende
  for (let x = side === 'L' ? 2 : 9; x < (side === 'L' ? 7 : 14); x++) put(g, x, 4, 'r');
  stamp(g, SMALL[side], 4, 6);
  stamp(g, SMALL.B, 9, 6);
  return toRows(g);
};
// o GATILHO (LT / RT): a peça alta, de topo redondo, que desce na mão
const trigger = (side: 'L' | 'R') => {
  const rows = [
    '....bbbbbbbb....',
    '...bddddddddb...',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '..bddddddddddb..',
    '...bddddddddb...',
    '....bbbbbbbb....',
    '................',
    '................',
  ];
  const g = fromRows(rows);
  // a ponta de cima acende (é onde o dedo aperta)
  for (let x = 5; x < 11; x++) put(g, x, 1, 'r');
  stamp(g, SMALL[side], 4, 5);
  stamp(g, SMALL.T, 9, 5);
  return toRows(g);
};
// o DIRECIONAL: a cruz de pedra (cheia, com o contorno: um objeto, não a cruz de traços JULGAR) e o braço da vez aceso
const dpad = (lit: ('up' | 'down' | 'left' | 'right')[]) => {
  const g = blank();
  const inArm = (x: number, y: number) => (x >= 5 && x <= 10 && y >= 0 && y <= 15) || (y >= 5 && y <= 10 && x >= 0 && x <= 15);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (!inArm(x, y)) continue;
      const edge = !inArm(x - 1, y) || !inArm(x + 1, y) || !inArm(x, y - 1) || !inArm(x, y + 1) || x === 0 || y === 0 || x === 15 || y === 15;
      put(g, x, y, edge ? 'b' : 'd');
    }
  // o miolo afundado
  for (let y = 7; y <= 8; y++) for (let x = 7; x <= 8; x++) put(g, x, y, 's');
  const arm: Record<string, [number, number, number, number]> = { up: [6, 1, 9, 4], down: [6, 11, 9, 14], left: [1, 6, 4, 9], right: [11, 6, 14, 9] };
  for (const d of lit) {
    const [x0, y0, x1, y1] = arm[d];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(g, x, y, 'r');
  }
  return toRows(g);
};
// o ANALÓGICO: o disco com o aro e o topo côncavo (um anel por dentro), a letra do lado
const stick = (side: 'L' | 'R', press = false) => {
  const g = fromRows(DISC);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5);
      if (d > 4.6 && d < 5.7) put(g, x, y, 's');
    }
  stamp(g, SMALL[side], 6, 5);
  if (press) for (let x = 6; x < 10; x++) put(g, x, 12, 'r'); // (apertar o analógico: a borda de baixo acende)
  return toRows(g);
};
// os botões do meio: VIEW (as duas folhas sobrepostas) e MENU (as três linhas), numa pastilha
const pill = (inner: string[]) => {
  const rows = [
    '................',
    '................',
    '................',
    '...bbbbbbbbbb...',
    '..bddddddddddb..',
    '.bddddddddddddb.',
    '.bddddddddddddb.',
    '.bddddddddddddb.',
    '.bddddddddddddb.',
    '.bddddddddddddb.',
    '.bddddddddddddb.',
    '..bddddddddddb..',
    '...bbbbbbbbbb...',
    '................',
    '................',
    '................',
  ];
  const g = fromRows(rows);
  stamp(g, inner, 4, 5);
  return toRows(g);
};
const VIEW_IN = ['.#####..', '.#...#..', '###.###.', '#.#...#.', '#.#####.', '#...#...', '#####...'];
const MENU_IN = ['........', '.######.', '........', '.######.', '........', '.######.', '........'];

export const PAD_ICONS: Record<PadIcon, string[]> = {
  a: face('A'),
  b: face('B'),
  x: face('X'),
  y: face('Y'),
  lb: shoulder('L'),
  rb: shoulder('R'),
  lt: trigger('L'),
  rt: trigger('R'),
  view: pill(VIEW_IN),
  menu: pill(MENU_IN),
  l3: stick('L', true),
  r3: stick('R', true),
  ls: stick('L'),
  rs: stick('R'),
  up: dpad(['up']),
  down: dpad(['down']),
  left: dpad(['left']),
  right: dpad(['right']),
  dpad: dpad([]),
  dpadlr: dpad(['left', 'right']),
  dpadud: dpad(['up', 'down']),
};
