// A SALA DE TESTE DA ÁGUA (?vitrine=agua; pedido do Pedro, 20/12; DESIGN.md §237 «A água: a sala de teste»). FORA da lista de salas do jogo: não tem
// puzzle, não é salva, não conta furo. Serve para o Pedro aprovar o visual da água ANTES de ela entrar nas salas do capítulo 4, e para medir o
// celular. Usa o KIT da água (../agua.ts), o mesmo que as salas vão usar.
// O LUGAR (um ensaio da s5 «Onde a Água Cai», docs/cap4/planta.md, em escala menor: o rio a 20 m e não a 24): o templo antigo engolido pela
// caverna. Percorre-se em um minuto, numa linha só:
//  1. a GALERIA de entrada, baixa, de cantaria velha: o teto pinga numa poça (o anel onde cada gota cai; «Embaixo do Rio»), e o caminho passa
//     por dentro dela (o pé espirra e abre o anel); a tocha da parede treme na água;
//  2. a BORDA do abismo: à esquerda, a CACHOEIRA sai de uma fenda alta na rocha, bate no alto de uma parede do templo partida em degraus e cai
//     por cima dela até o rio; o vapor sobe do pé dela, e o FEIXE de um furo no teto atravessa o vapor (as gotículas brilham dentro dele);
//  3. a PONTE: uma coluna tombada por cima do abismo; lá embaixo, o RIO corre (espuma nas pedras e no pé da queda, o brilho do feixe na água)
//     por uma GARGANTA que segue para leste e some por uma boca na rocha, onde há um resto de luz quente (a cidade fica rio abaixo). (A garganta
//     é o que deixa ver o rio da ponte: com o abismo só da largura da sala, a própria coluna tapava o fundo; DESIGN.md §237)
//  4. o PÁTIO do outro lado: o CANAL rente ao chão sai de um bueiro no muro do fundo e vem na direção de quem chega, até cair no abismo por uma
//     bica; duas tochas na beira se espelham nele (no PC em qualidade alta, o reflexo é de verdade: o muro, o arco e a coluna também).
// O CAMINHO DO OLHO: da galeria, o arco da boca enquadra o vapor iluminado; da borda, a queda; da ponte, o rio lá embaixo; do pátio, o canal
// apontando para o bueiro e as duas chamas.
import * as THREE from 'three';
import { Kit } from '../kit';
import { column, flagstones, floorPlane, masonry, reliefMat, ST, stoneBox } from '../arch';
import { THEMES } from '../textures';
import { Batch, wetPatch } from '../peso';
import { mergeInto, rockMass, rockMat, rockSheet, rockTexture } from '../rocha';
import { PALETTES } from '../palettes';
import { PALETTE_CAP4 } from './cap4estilo';
import { fineDust, lightShaft } from '../fx';
import { borrifo, cachoeira, gotejo, passosNaAgua, respingos, superficie, vapor } from '../agua';
import type { Ctx, Rect, Room, Surface } from '../types';
import { T } from '../../i18n';

const GAL = { x0: -2.6, x1: 2.6, z0: -1.6, z1: 4.6, h: 3.4 }; // a galeria de entrada
const ABY = { x0: -7, x1: 7, z0: -16, z1: -4 }; // o abismo (em planta)
const RIO = { y: -20, z0: -15.2, z1: -5.4 }; // o rio, lá embaixo
const PONTE = { r: 0.78, y: -0.7, z0: -3.3, z1: -16.7 }; // a coluna tombada (o eixo, o raio)
const CANAL = { x0: 2.0, x1: 3.2, z0: -28.8, z1: -16, y: -0.3 };
const MURO = -28.2; // o muro do fundo do pátio
const QUEDA = { x: -6.1, y: 4.3, z: -10 }; // a boca da queda grande (a beirada partida da parede do templo)
const FURO = new THREE.Vector3(-2.0, 15.3, -12.6); // o furo no teto
const FEIXE = new THREE.Vector3(-5.0, -20, -9.7); // onde o feixe bate (no rio, junto do pé da queda)
export const AGUA_TONS = ['#1c2e30', '#3a5654', '#7a9692', '#c4dad4'];
const GARGANTA = 17; // (x) o fundo da garganta, onde o rio some
const POCA = { x: -0.55, z: 0.95, rx: 1.25, rz: 1.45 };

// um retângulo deitado com o UV em metros: x = de través (0..largura), y = ao longo (para a espuma da beira e o sentido da corrente)
// (`filas` = fileiras ao longo de z: a lâmina que se arqueia perto da queda precisa delas)
function deitado(x0: number, x1: number, z0: number, z1: number, y: number, along: 'x' | 'z', filas = 1) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, filas);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, along === 'z' ? p.getX(i) - x0 : p.getZ(i) - z0, along === 'z' ? p.getZ(i) : p.getX(i));
  return g;
}

export function buildAguaEstilo(ctx: Ctx): Room {
  void ctx;
  THEMES.troca ??= {
    stone: [[92, 86, 76], [102, 95, 84], [84, 79, 70], [98, 92, 82]],
    mortar: '#100e0c',
    floor: [[82, 77, 68], [92, 86, 76], [74, 70, 62]],
    floorGap: '#0c0b09',
  };
  // (PROPOSTA, só nesta sala de teste) a paleta do capítulo 4 com QUATRO TONS DA ÁGUA: um cinza-esverdeado frio, do fundo à espuma. Sem eles a
  // água caía no verde-cobre dos cristais (saturado demais: lia como cristal) ou no marfim da pedra (lia como areia). São mais frios e mais
  // apagados que o cobre, para os dois não se confundirem
  PALETTES[4] = [...PALETTE_CAP4, ...AGUA_TONS];
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];

  // ══ OS MATERIAIS ══
  const rock = rockMat(rockTexture({ seed: 961, base: ['#1a1917', '#211f1c', '#292622', '#312d28', '#3a352f'], crack: '#050403', cells: 18, strata: 0.9, cracks: 5 }), { bump: 6 });
  const rockWet = rockMat(rockTexture({ seed: 962, base: ['#121413', '#171a18', '#1d201d', '#232622'], crack: '#030404', cells: 20, strata: 0.5, cracks: 4, vein: { color: '#1e4a42', glow: '#2f8c78', n: 1 } }), { bump: 5, glowK: 0.25 });
  // a cantaria do templo antigo: blocos maiores e mais gastos que o resto do jogo (ROTEIRO.md «AS RUÍNAS DO TEMPLO ANTIGO»)
  const velho = reliefMat(masonry({ rows: [34, 50], blocks: [64, 110], seed: 963, theme: 'troca', tint: 0.95, cracks: 0.55 }), 3);
  const molhado = reliefMat(masonry({ rows: [34, 50], blocks: [64, 110], seed: 964, theme: 'troca', tint: 0.75, cracks: 0.6, streaks: 4, wet: 1 }), 3);
  const tambor = reliefMat(masonry({ rows: [128, 128], blocks: [128, 128], vjoint: false, seed: 965, theme: 'troca', tint: 0.9, cracks: 0.7 }), 2.5);
  const lajes = reliefMat(flagstones(966, 'troca'), 4);

  // ══ A ROCHA: as paredes do abismo e do pátio, as faces das duas bordas, o teto (com o furo) e o fundo (as margens do rio) ══
  {
    const sheets: THREE.BufferGeometry[] = [];
    const fenda = (p: THREE.Vector3) => Math.abs(p.z + 10) < 0.75 && Math.abs(p.y - 10.6) < 0.95; // (a fenda alta de onde a água sai)
    const bocaRio = (p: THREE.Vector3) => p.y < RIO.y + 3.4 && p.z < -6.8 && p.z > -13.6; // (a boca escura por onde o rio vai embora)
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const X = V(1, 0, 0);
    const Y = V(0, 1, 0);
    const mZ = V(0, 0, -1);
    sheets.push(rockSheet({ origin: V(-7, -21, -1.4), u: mZ, v: Y, lu: 28.2, lv: 37, cell: 0.8, amp: 0.35, freq: 0.5, seed: 970, skip: fenda }));
    // a leste, a borda de cá e o pátio fecham em x = 7; entre os dois, a GARGANTA continua 10 m (o rio corre à vista da ponte e some no escuro)
    sheets.push(rockSheet({ origin: V(7, -0.3, -1.4), u: mZ, v: Y, lu: 2.6, lv: 16.6, cell: 0.8, amp: 0.3, freq: 0.5, seed: 971, flip: true }));
    sheets.push(rockSheet({ origin: V(7, -0.3, -16), u: mZ, v: Y, lu: 13.6, lv: 16.6, cell: 0.8, amp: 0.3, freq: 0.5, seed: 978, flip: true }));
    sheets.push(rockSheet({ origin: V(GARGANTA, -21, -3.6), u: mZ, v: Y, lu: 12.8, lv: 37, cell: 0.8, amp: 0.4, freq: 0.5, seed: 979, flip: true, skip: bocaRio }));
    // a parede da frente (a da galeria), virada para o abismo, com o vão da galeria
    sheets.push(rockSheet({ origin: V(-7, -0.3, -1.6), u: X, v: Y, lu: 14, lv: 16.6, cell: 0.8, amp: 0.3, freq: 0.5, seed: 972, flip: true, skip: (p) => Math.abs(p.x) < 2.95 && p.y < 3.95, pin: (s, t) => (Math.abs(s - 7) < 3.4 && t < 4.6 ? 0.15 : 1) }));
    sheets.push(rockSheet({ origin: V(-7, -0.3, -29.2), u: X, v: Y, lu: 14, lv: 16.6, cell: 0.8, amp: 0.3, freq: 0.5, seed: 973 }));
    // as faces das bordas, de y 0 até o rio; adiante de x = 7, as paredes da garganta, do rio ao teto (a garganta estreita um pouco no fundo)
    sheets.push(rockSheet({ origin: V(-7, -20.6, -4), u: X, v: Y, lu: 14, lv: 20.6, cell: 0.7, amp: 0.28, freq: 0.6, seed: 974, flip: true, pin: (_s, t) => Math.min(1, (20.6 - t) / 1.2) }));
    sheets.push(rockSheet({ origin: V(-7, -20.6, -16), u: X, v: Y, lu: 14, lv: 20.6, cell: 0.7, amp: 0.28, freq: 0.6, seed: 975, pin: (_s, t) => Math.min(1, (20.6 - t) / 1.2) }));
    const estreita = (s: number) => Math.max(0, s - 6) * 0.07;
    sheets.push(rockSheet({ origin: V(6.8, -20.6, -4), u: X, v: Y, lu: GARGANTA - 6.8, lv: 36.6, cell: 0.9, amp: 0.45, freq: 0.45, seed: 981, flip: true, bulge: (s) => estreita(s) }));
    sheets.push(rockSheet({ origin: V(6.8, -20.6, -16), u: X, v: Y, lu: GARGANTA - 6.8, lv: 36.6, cell: 0.9, amp: 0.45, freq: 0.45, seed: 982, bulge: (s) => estreita(s) }));
    // o teto: abaulado, mais alto no meio; o furo
    sheets.push(rockSheet({ origin: V(-7, 15, -1.4), u: X, v: mZ, lu: GARGANTA + 7, lv: 28.2, cell: 1.1, amp: 0.45, freq: 0.35, seed: 976, flip: true, bulge: (s, t) => -2.2 * Math.sin((Math.PI * s) / (GARGANTA + 7)) * Math.sin((Math.PI * t) / 28.2), skip: (p) => Math.hypot(p.x - FURO.x, p.z - FURO.z) < 1.05 }));
    kit.add(mergeInto(sheets, rock));
    // o fundo: as margens do rio (sobem para as paredes) — a rocha molhada, com o cobre aflorando onde a água passa
    const fundo = rockSheet({
      origin: new THREE.Vector3(-7.2, RIO.y - 0.5, -3.8),
      u: new THREE.Vector3(1, 0, 0),
      v: new THREE.Vector3(0, 0, -1),
      lu: GARGANTA + 7.4,
      lv: 12.4,
      cell: 0.6,
      amp: 0.2,
      freq: 0.8,
      seed: 977,
      bulge: (_s, t) => {
        const z = -3.8 - t;
        return z > RIO.z1 ? (z - RIO.z1) * 1.1 + 0.2 : z < RIO.z0 ? (RIO.z0 - z) * 1.6 + 0.2 : 0;
      },
    });
    const pedras: THREE.BufferGeometry[] = [fundo];
    for (const [x, z, w, h, s] of [[-2.4, -8.4, 1.4, 1.1, 1], [1.6, -11.9, 1.8, 1.3, 2], [4.4, -7.9, 1.2, 0.9, 3], [9.6, -12.2, 1.6, 1.2, 4], [13.2, -8.4, 1.3, 1.0, 7], [-6.0, -6.4, 2.2, 1.8, 5], [-6.2, -13.8, 2.0, 2.0, 6]] as const)
      pedras.push(rockMass({ x, y: RIO.y + h / 2 - 0.45, z, w, h, d: w * 0.9, seed: 980 + s, amp: 0.15, round: 0.5, cell: 0.3 }));
    kit.add(mergeInto(pedras, rockWet));
    // atrás da fenda e da boca do rio: o escuro
    const negro = new THREE.MeshBasicMaterial({ color: 0x010101 });
    for (const [w, h, d, x, y, z] of [[0.4, 2.2, 1.9, -7.7, 10.6, -10], [0.4, 4.4, 8.4, GARGANTA + 0.9, RIO.y + 1, -10.2]] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), negro);
      m.position.set(x, y, z);
      kit.group.add(m);
    }
  }

  // ══ A GALERIA DE ENTRADA: cantaria velha, teto de lajes com vigas, a boca em arco partido ══
  {
    const { x0, x1, z0, z1, h } = GAL;
    B.stone(0.4, h, z1 - z0, velho, x0 - 0.2, h / 2, (z0 + z1) / 2);
    B.stone(0.4, h, z1 - z0, velho, x1 + 0.2, h / 2, (z0 + z1) / 2);
    B.stone(x1 - x0 + 0.8, h, 0.4, velho, 0, h / 2, z1 + 0.2);
    B.stone(x1 - x0 + 0.8, 0.45, z1 - z0 + 0.4, velho, 0, h + 0.22, (z0 + z1) / 2 + 0.2);
    // as vigas de pedra do teto (a do meio rachada: é dela que pinga)
    for (const z of [3.4, 1.1, -1.25]) B.stone(x1 - x0, 0.34, 0.5, velho, 0, h - 0.17, z);
    rects.push([x0 - 0.6, z0 - 0.15, x0, z1 + 0.6], [x1, z0 - 0.15, x1 + 0.6, z1 + 0.6]);
    kit.add(floorPlane(x0, x1, z0 - 2.4, z1, 0, lajes, 2 * ST));
    // a boca: o arco de aduelas, partido do lado direito (duas aduelas caíram e estão no chão da borda)
    const NV = 9;
    for (let k = 0; k < NV; k++) {
      if (k === 6 || k === 7) continue;
      const a = Math.PI - ((k + 0.5) / NV) * Math.PI;
      const R = 2.35;
      const v = stoneBox(0.82, 0.42, 0.55, velho, 0, 0, 0);
      v.position.set(Math.cos(a) * R, 1.0 + Math.sin(a) * R * 0.95, z0 - 0.05);
      v.rotation.z = a - Math.PI / 2;
      B.add(v);
    }
    for (const [x, z, ry] of [[2.0, -2.9, 0.6], [1.3, -3.4, 1.9]] as const) {
      const s = stoneBox(0.8, 0.42, 0.55, velho, 0, 0, 0);
      s.position.set(x, 0.2, z);
      s.rotation.set(0.12, ry, 0.2);
      B.add(s);
      kit.contact(x, z, 1.1, 1.0);
    }
    rects.push([1.0, -3.8, 2.5, -2.5]);
    // a rachadura do teto, por onde a água entra (um risco escuro na viga e na laje), e a pedra úmida em volta
    const crack = new THREE.MeshBasicMaterial({ color: 0x050505 });
    for (const [x, z, w, d, ry] of [[-0.6, 1.1, 1.3, 0.05, 0.3], [-1.15, 1.35, 0.5, 0.04, -0.7], [-0.15, 0.95, 0.5, 0.04, 0.9]] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.01, d), crack);
      m.position.set(x, h - 0.345, z);
      m.rotation.y = ry;
      kit.group.add(m);
    }
    kit.damp(x0 + 0.01, 0.9, 1.3, 1, 0, 2.2);
    kit.moss(x0 + 0.01, 0.35, 0.6, 1, 0, 1.2);
  }
  // a tocha da galeria (na parede oeste, a ~1,9 m da poça: o fogo treme na água)
  kit.torch(GAL.x0, 1.55, 0.15, 1, 0, 0.4);
  const tochaGal = kit.emitters[kit.emitters.length - 1];

  // ══ A BORDA, A MURETA E A PONTE (a coluna tombada) ══
  kit.add(floorPlane(-7.3, -2.6, -4, -1.6, 0, lajes, 2 * ST));
  kit.add(floorPlane(2.6, 7.3, -4, -1.6, 0, lajes, 2 * ST));
  const mureta = (z: number, gaps: [number, number][], seed: number) => {
    let k = seed;
    for (let x = -6.75; x < 6.8; x += 0.75) {
      k++;
      if (gaps.some(([a, b]) => x > a && x < b)) continue;
      if (k % 7 === 3) continue; // (uma pedra que caiu)
      const hh = k % 5 === 1 ? 0.34 : 0.62;
      const s = stoneBox(0.7, hh, 0.42, velho, x, hh / 2, z);
      s.rotation.y = Math.sin(k * 1.7) * 0.05;
      B.add(s);
    }
  };
  mureta(-3.8, [[-1.2, 1.2]], 0);
  mureta(-16.2, [[-1.2, 1.2], [1.6, 3.6]], 3);
  // (o abismo não se pisa: só a ponte; a mureta e a borda seguram quem chega perto)
  rects.push([ABY.x0 - 1, ABY.z0 - 0.45, -0.75, ABY.z1 + 0.45], [0.75, ABY.z0 - 0.45, ABY.x1 + 1, ABY.z1 + 0.45]);
  {
    // os tambores da coluna, um pouco desencontrados (ela caiu inteira e assentou torta), o plinto na borda de cá e o capitel na de lá
    const N = 8;
    const len = (PONTE.z0 - PONTE.z1) / N;
    for (let i = 0; i < N; i++) {
      const g = new THREE.CylinderGeometry(PONTE.r, PONTE.r, len - 0.04, 16, 1);
      const p = g.attributes.position as THREE.BufferAttribute;
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let j = 0; j < p.count; j++) uv.setXY(j, (uv.getX(j) * 2 * Math.PI * PONTE.r) / 2.5, p.getY(j) / 2.5);
      g.rotateX(Math.PI / 2);
      g.rotateZ(Math.sin(i * 2.3) * 0.4);
      const m = new THREE.Mesh(g, tambor);
      m.position.set(Math.sin(i * 1.9) * 0.025, PONTE.y + Math.sin(i * 3.1) * 0.012, PONTE.z0 - (i + 0.5) * len);
      B.add(m);
    }
    B.stone(1.9, 1.9, 0.5, velho, 0, -0.95, PONTE.z0 + 0.3);
    B.stone(2.0, 1.4, 0.6, velho, 0.05, -0.7, PONTE.z1 - 0.25);
    kit.contact(0, -3.0, 1.8, 0.8);
    kit.contact(0, -17.0, 1.8, 0.8);
  }
  const naPonte = (z: number) => z < PONTE.z0 && z > PONTE.z1;
  const topoPonte = (x: number) => PONTE.y + Math.sqrt(Math.max(0, PONTE.r * PONTE.r - x * x));

  // ══ A PAREDE DO TEMPLO PARTIDA, E A CACHOEIRA POR CIMA DELA ══
  {
    const x = -6.55;
    const z0 = -13.6;
    const z1 = -6.4;
    B.stone(0.8, 24.6, z1 - z0, molhado, x, -21 + 12.3, (z0 + z1) / 2);
    // o alto partido em DEGRAUS (blocos faltando; o pixel art): três fiadas, mais baixas no meio, onde a água passa
    const crest = (z: number) => {
      const d = Math.abs(z - QUEDA.z);
      return d < 1.2 ? 0 : d < 1.9 ? 1 : d < 2.6 ? 2 : 3;
    };
    for (let z = z0 + 0.35; z < z1; z += 0.72) {
      const n = crest(z);
      for (let r = 0; r < n; r++) B.stone(0.78, 0.5, 0.7, velho, x + (r % 2 ? 0.03 : -0.02), 3.6 + 0.25 + r * 0.5, z);
    }
    // o resto de um pilar do templo encostado na rocha, em cima (a parede ia mais alto)
    B.stone(0.9, 3.0, 0.9, velho, x - 0.1, 7.2, -6.9);
    B.stone(1.0, 0.3, 1.0, velho, x - 0.1, 8.85, -6.9);
  }
  const beam = { from: FURO.clone(), to: FEIXE.clone(), r: 1.05, color: 0xcfe2de };
  // a queda de cima: da fenda até o alto da parede (curta, estreita)
  const alta = cachoeira(kit, { x: -6.85, y: 10.15, z: QUEDA.z, nx: 1, nz: 0, w: 1.0, wBot: 1.25, yBot: 4.35, v0: 0.5, maxOut: 0.42, seed: 2 });
  // a queda grande: da beirada partida até o rio
  const grande = cachoeira(kit, { x: QUEDA.x, y: QUEDA.y, z: QUEDA.z, nx: 1, nz: 0, w: 2.6, wBot: 4.2, yBot: RIO.y, v0: 1.3, maxOut: 1.5, seed: 5, beam: { ...beam, k: 0.5 } });

  // ══ O FURO NO TETO E O FEIXE: atravessa o vapor e bate na água junto do pé da queda ══
  {
    const ceu = new THREE.Mesh(new THREE.CircleGeometry(1.15, 20), new THREE.MeshBasicMaterial({ color: 0xe6eeea, fog: false }));
    ceu.rotation.x = Math.PI / 2;
    ceu.position.set(FURO.x, 16.3, FURO.z);
    kit.group.add(ceu);
    // o tubo do furo (a rocha em volta da luz)
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 1.6, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x24221f, side: THREE.BackSide }));
    tubo.position.set(FURO.x, 15.5, FURO.z);
    kit.group.add(tubo);
    lightShaft(kit.group, new THREE.Vector3(FURO.x, 15.2, FURO.z), FEIXE, 0.8, 1.25, 0xcfe2de, 0.05);
    // as gotículas no feixe: poucas em cima (pó), muitas embaixo (o vapor da queda)
    fineDust(kit.group, new THREE.Vector3(FURO.x, 15.0, FURO.z), new THREE.Vector3().lerpVectors(FURO, FEIXE, 0.55), 0.8, 1.0, 120, 0xe8f2ee);
    fineDust(kit.group, new THREE.Vector3().lerpVectors(FURO, FEIXE, 0.5), FEIXE, 1.0, 1.35, 320, 0xf2fbf6);
    kit.light(FEIXE.x + 0.4, RIO.y + 1.6, FEIXE.z, 0xc8e0dc, 30); // (o feixe acende o rio e o pé da queda)
    kit.light(-2.9, 2.2, -11.6, 0xbcd6d2, 7); // (o meio do feixe, na altura da ponte: a coluna pega um fio de luz fria)
    kit.light(-4.6, 1.0, -10, 0x9ec0bc, 12); // (a queda devolve a luz do feixe: a parede partida e a rocha molhada em volta dela aparecem)
    kit.light(15, RIO.y + 5, -10, 0x7fa09a, 14); // (a garganta: um resto de luz fria rio abaixo, para as paredes dela terem forma)
  }

  // ══ O FIM DA GARGANTA: por onde o rio vai embora, longe, um resto de luz quente (a cidade dos ecos fica rio abaixo: docs/cap4/planta.md,
  // «o caminho da água»). O rio espelha essa luz num caminho que treme até a boca ══
  const longe = kit.light(GARGANTA - 1.2, RIO.y + 2.2, -10.2, 0xffa860, 22);
  kit.flameGlow(GARGANTA - 0.4, RIO.y + 1.5, -10.2, 5.5, 0xff9a50);
  // ══ O RIO, lá embaixo: corre para leste e some na boca escura; a espuma nas pedras e no pé das quedas ══
  const rio = superficie(kit, {
    geo: deitado(-7.4, GARGANTA + 1, RIO.z0, RIO.z1, RIO.y, 'x'),
    flow: [1.7, 0],
    turb: 1.0,
    scale: 0.6,
    foam: 0.2,
    edgeFoam: 0.7,
    width: RIO.z1 - RIO.z0,
    deep: 0x0c1617,
    lit: 0x243a3a,
    env: 0x1c2e30,
    foamColor: 0xc4dad4,
    beam: { x: FEIXE.x, z: FEIXE.z, r: 2.4, k: 0.6, color: 0xcfe2de },
    rocks: [[-2.4, -8.4, 0.7], [1.6, -11.9, 0.85], [4.4, -7.9, 0.55], [9.6, -12.2, 0.75], [13.2, -8.4, 0.6], [2.6, -14.9, 0.45]],
    source: [grande.pe.x, grande.pe.z, 2.3, 1.1],
    flames: [longe],
    flameColor: 0xffa860,
    sonda: { at: new THREE.Vector3(0.5, RIO.y + 0.6, -10), box: [-7, RIO.y, -16, GARGANTA, 15, -4], perto: 30, k: 1.3 },
  });
  // o vapor (do pé da queda, subindo até perto da ponte) e o borrifo
  const vp = vapor(kit, { x: grande.pe.x + 0.4, y: RIO.y - 0.5, z: grande.pe.z, r: 2.1, rise: 17, n: 13, size: [3.2, 8.5], rate: 0.035, color: 0x7a9692, k: 0.62, beam });
  const vp2 = vapor(kit, { x: 8, y: RIO.y - 0.3, z: -10, r: 8, rise: 6, n: 7, size: [3, 6], rate: 0.025, color: 0x3a5654, k: 0.4 });
  const br = borrifo(kit, { x: grande.pe.x, y: RIO.y + 0.02, z: grande.pe.z, r: 1.5, n: 70, up: 3.6 });
  const br2 = borrifo(kit, { x: -6.42, y: 4.36, z: QUEDA.z, r: 0.5, n: 16, up: 1.6 });

  // ══ O PÁTIO DO OUTRO LADO: lajes, a coluna de pé, o toco, o muro do fundo com o bueiro, o pilar da tocha ══
  kit.add(floorPlane(-7.3, CANAL.x0 - 0.1, MURO, -16, 0, lajes, 2 * ST));
  kit.add(floorPlane(CANAL.x1 + 0.1, 7.3, MURO, -16, 0, lajes, 2 * ST));
  {
    const c = column(-3.7, -24.2, 6.2, tambor, velho, 0.4);
    c.group.traverse((o) => (o as THREE.Mesh).isMesh && B.add(o as THREE.Mesh));
    rects.push([-4.3, -24.8, -3.1, -23.6]);
    kit.contact(-3.7, -24.2, 1.6, 1.6);
    // o toco de outra, partido, e o tambor que caiu dela
    const toco = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 1.7, 14), tambor);
    toco.position.set(-5.4, 0.85, -19.6);
    B.add(toco);
    B.stone(1.05, 0.22, 1.05, velho, -5.4, 0.11, -19.6);
    const caido = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 14), tambor);
    caido.rotation.set(Math.PI / 2, 0, 0.9);
    caido.position.set(-4.4, 0.4, -18.2);
    B.add(caido);
    rects.push([-6.0, -20.2, -4.8, -19.0], [-5.0, -18.9, -3.8, -17.5]);
    kit.contact(-5.4, -19.6, 1.3, 1.3);
    kit.contact(-4.4, -18.2, 1.3, 1.0);
  }
  {
    // o muro do fundo: cantaria velha até 5,5 m, com o BUEIRO em arco por onde o canal nasce; por cima, a rocha
    const H = 5.6;
    B.stone(CANAL.x0 - 0.1 + 7.3, H, 0.8, velho, (-7.3 + CANAL.x0 - 0.1) / 2, H / 2 - 0.6, MURO - 0.4);
    B.stone(7.3 - CANAL.x1 - 0.1, H, 0.8, velho, (CANAL.x1 + 0.1 + 7.3) / 2, H / 2 - 0.6, MURO - 0.4);
    B.stone(CANAL.x1 - CANAL.x0 + 0.2, H - 1.05, 0.8, velho, (CANAL.x0 + CANAL.x1) / 2, 1.05 + (H - 1.05) / 2 - 0.6, MURO - 0.4);
    // as aduelas do bueiro
    for (let k = 0; k < 5; k++) {
      const a = Math.PI - ((k + 0.5) / 5) * Math.PI;
      const v = stoneBox(0.42, 0.26, 0.86, velho, 0, 0, 0);
      v.position.set((CANAL.x0 + CANAL.x1) / 2 + Math.cos(a) * 0.72, 0.28 + Math.sin(a) * 0.62, MURO - 0.38);
      v.rotation.z = a - Math.PI / 2;
      B.add(v);
    }
    const negro = new THREE.Mesh(new THREE.BoxGeometry(CANAL.x1 - CANAL.x0, 1.3, 0.2), new THREE.MeshBasicMaterial({ color: 0x020202 }));
    negro.position.set((CANAL.x0 + CANAL.x1) / 2, 0.2, MURO - 0.75);
    kit.group.add(negro);
    // uma arcada cega no muro (o templo tinha portas aqui), uma delas desabada em degraus
    for (const ax of [-4.6, -1.2]) {
      B.stone(0.5, 3.4, 0.3, velho, ax - 1.1, 1.7, MURO + 0.12);
      B.stone(0.5, 3.4, 0.3, velho, ax + 1.1, 1.7, MURO + 0.12);
      B.stone(2.7, 0.45, 0.32, velho, ax, 3.6, MURO + 0.12);
    }
    rects.push([-7.5, MURO - 1, 7.5, MURO + 0.4]);
  }
  // o pilar da tocha, na beira do canal, e a tocha do muro, do outro lado do bueiro
  B.stone(0.6, 2.7, 0.6, velho, 4.25, 1.35, -22.2);
  rects.push([3.9, -22.55, 4.6, -21.85]);
  kit.contact(4.25, -22.2, 1.0, 1.0);
  kit.torch(3.95, 1.75, -22.2, -1, 0, 1.7);
  const tochaA = kit.emitters[kit.emitters.length - 1];
  kit.torch(4.6, 1.75, MURO, 0, 1, 2.9);
  const tochaB = kit.emitters[kit.emitters.length - 1];

  // ══ O CANAL: o leito de pedra (as paredes e a capa da beira) e a água que corre na direção de quem chega ══
  {
    const len = CANAL.z1 - CANAL.z0;
    const zc = (CANAL.z0 + CANAL.z1) / 2;
    B.stone(0.12, 0.9, len, velho, CANAL.x0 - 0.06, -0.45, zc);
    B.stone(0.12, 0.9, len, velho, CANAL.x1 + 0.06, -0.45, zc);
    // a capa da beira (pedra lavrada, um dedo acima das lajes) e a bica partida onde ele cai no abismo
    for (const x of [CANAL.x0 - 0.1, CANAL.x1 + 0.1]) B.stone(0.24, 0.07, len - 0.6, kit.slab, x, 0.035, zc + 0.3);
    B.stone(1.5, 0.2, 0.5, velho, (CANAL.x0 + CANAL.x1) / 2, -0.42, -16.05);
    rects.push([CANAL.x0 - 0.12, MURO - 1, CANAL.x1 + 0.12, -15.8]);
  }
  const canal = superficie(kit, {
    geo: deitado(CANAL.x0, CANAL.x1, CANAL.z0, CANAL.z1, CANAL.y, 'z', 64),
    // (v3) a água sente a queda nos últimos 2,4 m: acelera, estica, encrespa e se arqueia 9 cm até a quina, onde a bica começa
    borda: { x: (CANAL.x0 + CANAL.x1) / 2, z: CANAL.z1, len: 2.4, desce: 0.09 },
    flow: [0, 1.15],
    turb: 0.55,
    scale: 1.25,
    foam: 0.02,
    edgeFoam: 0.45,
    width: CANAL.x1 - CANAL.x0,
    deep: 0x080e0e,
    lit: 0x14211f,
    env: 0x1c2e30,
    flames: [tochaA, tochaB],
    mirror: { center: new THREE.Vector3((CANAL.x0 + CANAL.x1) / 2, CANAL.y, -22), alcance: 18 },
    sonda: { at: new THREE.Vector3((CANAL.x0 + CANAL.x1) / 2, 0.35, -22), box: [-7, CANAL.y, MURO, 7, 7, -16], perto: 16 },
  });
  // a bica: o canal cai no abismo (a mesma queda, pequena)
  // (a boca da bica é a quina do canal: a lâmina, já arqueada, dobra a borda inteira e cai num jorro só, com corpo)
  const bica = cachoeira(kit, { x: (CANAL.x0 + CANAL.x1) / 2, y: CANAL.y - 0.09, z: CANAL.z1, nx: 0, nz: 1, w: 1.14, wBot: 1.7, yBot: RIO.y, v0: 1.5, maxOut: 1.5, seed: 9, jorros: 1, crista: 0.18, espessura: 0.45 });
  const br3 = borrifo(kit, { x: bica.pe.x, y: RIO.y + 0.02, z: bica.pe.z, r: 0.5, n: 14, up: 1.8 });

  // ══ A POÇA DA GALERIA (o caminho passa por dentro) e as gotas do teto ══
  const poca = (() => {
    const sh = new THREE.Shape();
    const N = 26;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const wob = 1 + 0.14 * Math.sin(a * 2 + 1.3) + 0.09 * Math.sin(a * 3 + 0.4) + 0.05 * Math.sin(a * 5 + 2.2);
      const px = Math.cos(a) * POCA.rx * wob;
      const pz = Math.sin(a) * POCA.rz * wob;
      if (i === 0) sh.moveTo(px, pz);
      else sh.lineTo(px, pz);
    }
    const g = new THREE.ShapeGeometry(sh);
    g.rotateX(Math.PI / 2); // (x, y) da forma → (x, 0, y): o desenho deitado
    g.translate(POCA.x, 0.022, POCA.z);
    // (o ShapeGeometry vira para baixo ao deitar assim: refaz a ordem para a face olhar para cima)
    const idx = g.index!;
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i + 1);
      idx.setX(i + 1, idx.getX(i + 2));
      idx.setX(i + 2, a);
    }
    g.computeVertexNormals();
    return superficie(kit, {
      geo: g,
      flow: [0, 0],
      turb: 0.07,
      scale: 1.7,
      deep: 0x050606,
      lit: 0x0c0f0e,
      env: 0x2a2420,
      flames: [tochaGal],
      f0: 0.22,
      opacidade: 0.55,
      mirror: { center: new THREE.Vector3(POCA.x, 0.022, POCA.z), alcance: 9 },
      sonda: { at: new THREE.Vector3(POCA.x, 0.3, POCA.z), box: [GAL.x0, 0, GAL.z0 - 2.4, GAL.x1, GAL.h - 0.34, GAL.z1], perto: 9 },
    });
  })();
  wetPatch(kit, POCA.x, 0, POCA.z, POCA.rx * 1.55, POCA.rz * 1.7, 7);
  const dentroPoca = (x: number, z: number) => ((x - POCA.x) / POCA.rx) ** 2 + ((z - POCA.z) / POCA.rz) ** 2 < 0.86;
  const spl = respingos(kit, 48);
  const gotas = gotejo(
    kit,
    poca,
    [
      { x: -0.85, z: 0.95, yTop: GAL.h - 0.35, yBot: 0.022, period: 2.3 },
      { x: -0.2, z: 1.3, yTop: GAL.h - 0.35, yBot: 0.022, period: 3.4, phase: 1.1 },
      { x: -1.3, z: 1.4, yTop: GAL.h - 0.35, yBot: 0.022, period: 4.7, phase: 2.6 },
    ],
    spl,
  );
  const onStep = passosNaAgua([{ surf: poca, y: 0.022, dentro: dentroPoca }], spl);


  // ══ O DESGASTE: o caminho gasto na galeria e no pátio; a umidade no pé das paredes perto da água ══
  kit.wear([[0, 4.2], [0, -1.6], [0, -3.4]], 1.2);
  kit.wear([[0, -17.2], [0.9, -22], [1.2, -27]], 1.1);
  kit.damp(CANAL.x0 - 0.6, 0.6, MURO + 0.02, 0, 1, 1.6);

  // (só em desenvolvimento, para as capturas e a medida) um passo na água sem andar: `__agua.passo(x, z)` (de onde vem o pé: 0,5 m para trás
  // em z); `__agua.ver(false)` esconde toda a água (as superfícies, as quedas, o vapor, o borrifo): para medir quanto ela custa
  const aguaObjs = (): THREE.Object3D[] => [rio.mesh, canal.mesh, poca.mesh, alta.mesh, grande.mesh, bica.mesh, vp.pts, vp2.pts, br.pts, br2.pts, br3.pts, spl.pts, gotas.pts];
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__agua = {
      passo: (x: number, z: number) => (onStep('stone', x, z + 0.5), onStep('water', x, z)),
      ver: (v: boolean) => aguaObjs().forEach((o) => (o.visible = v)),
    };

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  const surfaceAt = (x: number, z: number): Surface => (dentroPoca(x, z) ? 'water' : kit.surfaceAt(x, z));
  return {
    chapter: 4,
    name: 'Teste · A água', // i18n-ok (vitrine, fora do jogo)
    subtitle: T('A água.', 'The water.', 'El agua.'),
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: MURO,
    entranceZ: GAL.z1,
    start: new THREE.Vector3(0, 0, 3.8),
    startYaw: 0,
    fog: { color: '#040606', near: 16, far: 40 },
    ambient: { color: 0x3a4240, intensity: 1.0 },
    // o VAPOR DO ABISMO (a névoa do ar, no pós-processo, só dentro da caixa do abismo): mais densa embaixo, perto da água
    haze: { box: [-7, -21, -16, GARGANTA, 15, -4], dens: [0.0012, 0, 1, 0.0005, 5.5], H: 15, lo: new THREE.Color(0x52625f), hi: new THREE.Color(0x1c2624), k: () => 1.2 },
    boxes: [...kit.boxes],
    sockets: [],
    ambience: { size: 1.0, drips: [{ x: -0.85, y: 0, z: 0.95 }, { x: -0.2, y: 0, z: 1.3 }] },
    rects: () => [...rects, ...kit.rects],
    surfaceAt,
    onStep,
    clampPlayer(p) {
      p.x = Math.max(-6.6, Math.min(6.6, p.x));
      p.z = Math.max(MURO + 0.5, Math.min(GAL.z1 - 0.35, p.z));
      if (p.z > GAL.z0 - 0.1) p.x = Math.max(GAL.x0 + 0.3, Math.min(GAL.x1 - 0.3, p.x));
    },
    clampDie(p, vel, e, R) {
      const f = naPonte(p.z) && Math.abs(p.x) < PONTE.r ? topoPonte(p.x) : p.z < ABY.z1 && p.z > ABY.z0 ? RIO.y : 0;
      if (p.y < f + R) {
        p.y = f + R;
        if (vel.y < 0) vel.y = -vel.y * e;
      }
    },
    groundY: (x, z) => (z < ABY.z1 && z > ABY.z0 ? (Math.abs(x) < PONTE.r ? topoPonte(x) : RIO.y) : 0),
    dieFloor: (x, z) => (z < ABY.z1 && z > ABY.z0 ? (Math.abs(x) < PONTE.r ? topoPonte(x) : RIO.y) : 0),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      rio.update();
      canal.update();
      poca.update();
      gotas.update(t);
      spl.update(Math.min(dt, 0.05));
      grande.update();
      vp.update();
      vp2.update();
      br.update();
      br2.update();
      br3.update();
      for (const f of upd) f(dt, t);
    },
    reset() {},
    dispose() {
      canal.dispose();
    },
  };
}
