// A Placa que Julga — sala de TESTE (?lab=1) com as três ferramentas ao mesmo tempo: Fogo, Peso e giz.
// Os dados vêm de lab.json (verificado por `tools/verify_lab.mjs`: solução única, nenhuma pista descartável).
//
// Cinco braseiros (UM a CINCO). A porta diz «ACENDER TRÊS BRASEIRO PLACA»: acenda TRÊS e depois pese a placa. Mas QUAIS três? As frases
// das paredes são condições lógicas (SE a ENTÃO b · SE a ENTÃO NÃO b · a E b), cada uma com a marca CONFIRMADO ou BOATO, e a lei da casa
// diz que exatamente DOIS dos boatos são verdadeiros. A placa é o juiz: ela avalia o conjunto de chamas acesas; se estiver errado, ABAFA o
// fogo (apaga tudo e deixa os braseiros frios um tempo). Uma das frases confirmadas está num tablete LISO: só aparece esfregando o giz nele.
import data from './lab.json';
import { buildFireRoom, type FireExtraApi, type FireLine, type FireSpec, type FireTablet } from './fire';
import { makeCloth } from '../firegrid';
import { lambert } from '../kit';
import { mkBox } from './shell';
import type { Ctx, Room } from '../types';

interface Clue {
  t: string;
  a: number;
  b: number;
  giz?: boolean;
}
const words = (c: Clue, mark: 'conf' | 'boato'): string[] => {
  const a = `n${c.a}`;
  const b = `n${c.b}`;
  if (c.t === 'se') return ['se', a, 'seguir', b, mark];
  if (c.t === 'nao_juntos') return ['se', a, 'seguir', 'atravessar', b, mark];
  return [a, 'e', b, mark];
};

// todas as palavras usadas na sala (a sala de teste já as deixa no diário como "avistadas")
export const LAB_WORDS = [
  'acender',
  'brasa',
  'placa',
  'se',
  'seguir',
  'atravessar',
  'e',
  'conf',
  'boato',
  'igual',
  'verdade',
  'n1',
  'n2',
  'n3',
  'n4',
  'n5',
];

export function buildLab(ctx: Ctx): Room {
  const C = data.confirmadas as Clue[];
  const B = data.boatos as Clue[];
  const ln = (c: Clue, mark: 'conf' | 'boato'): FireLine => ({ words: words(c, mark), worn: mark === 'boato', rub: !!c.giz });
  // dois parágrafos, um em cada parede (frases completas, uma embaixo da outra, lidas de cima para baixo); confirmadas e boatos misturados
  const tablets: FireTablet[] = [
    { lines: [ln(C[0], 'conf'), ln(B[0], 'boato'), ln(C[2], 'conf')], wall: 'left', dz: 12, size: 0.4 },
    { lines: [ln(B[1], 'boato'), ln(B[2], 'boato')], wall: 'right', dz: 13, size: 0.4 },
    { lines: [ln(C[1], 'conf'), ln(B[3], 'boato')], wall: 'right', dz: 6, size: 0.4 }, // a 1ª linha é lisa: só aparece esfregando o giz
    // a lei da casa: «DOIS BOATO = VERDADE» (exatamente dois boatos são verdadeiros)
    {
      words: ['n2', 'boato', 'igual', 'verdade'],
      wall: 'backR',
      seal: true,
      size: 0.4,
    },
  ];
  const spec: FireSpec = {
    name: data.nome,
    subtitle: 'Cinco braseiros, uma placa e muitas frases.',
    hx: 6.2,
    z0: -16,
    h: 4,
    theme: 'crypt',
    braziers: [
      { x: -3.4, dz: 12.5, mark: 'n1' },
      { x: 3.4, dz: 12.5, mark: 'n2' },
      { x: -3.4, dz: 8, mark: 'n3' },
      { x: 3.4, dz: 8, mark: 'n4' },
      { x: 0, dz: 10.2, mark: 'n5' },
    ],
    plate: { x: 0, dz: 4.2 },
    rule: { kind: 'commit', lit: data.solucao.map((n) => n - 1), penalty: 6 },
    words: ['acender', 'n3', 'brasa', 'placa', 'conf'],
    tablets,
    fog: { color: '#0a0a11', near: 5, far: 30 },
    ambient: { color: 0x7a78b8, intensity: 1.9 },
    extra: beamCloth,
  };
  return buildFireRoom(ctx, spec);
}

// (DESIGN.md §151, só nesta sala de teste) um pano SOLTO pendurado numa viga de parede a parede, sem nada atrás: balança para os dois lados com
// o ar da sala e quando o jogador passa embaixo; o dado de Fogo o queima como os outros. Para ver a física dos panos longe de uma parede.
function beamCloth(api: FireExtraApi) {
  const { kit, ctx, X0, X1, Z0, boxes } = api;
  const z = Z0 + 6;
  const BY = 3.42;
  kit.box(X1 - X0, 0.2, 0.22, lambert(null, 0x4a3424), (X0 + X1) / 2, BY, z);
  boxes.push(mkBox(X0, BY - 0.1, z - 0.11, X1, BY + 0.1, z + 0.11)); // (a viga segura o dado: §124)
  for (const x of [-0.75, 0.75]) kit.box(0.03, 0.12, 0.03, lambert(null, 0x2a282e), x, BY - 0.15, z); // os ganchos da vara
  const c = makeCloth(kit, ctx, { x: 0, y: BY - 0.22 - 0.62, z: z - 0.06, nx: 0, nz: 1, words: ['acender', 'brasa'], size: 0.34, color: '#5a4280', tall: 0.25, key: 'labpano', free: 0.6, wind: 0.3 });
  return {
    update(dt: number, t: number) {
      c.update(dt, t);
      if (c.k >= 1 && ctx.player.pos.z > Z0 + 14) c.restore(); // (volta quando o jogador vai até a entrada)
    },
    reset: () => c.restore(),
  };
}
