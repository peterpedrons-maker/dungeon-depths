// SALA 14 · A PONTE DE FRASES (nível 7; DESIGN.md §93, §94 e §121; verificador tools/verify_ponte_frases.mjs, projetado pelo enigmista). No lugar
// de O Boato Verdadeiro (FIRE_VERDADE, na reserva), com a mesma porta, «ACENDER VERDADE CONFIRMADO». Ensina VERDADE: «dizer é fazer».
// A PONTE QUE SE ACENDE (§121.4, o conceito I, escolhido pelo Pedro): as frases falam dos BRASEIROS ACESOS da sala, e completá-las ACENDE braseiros.
// O meio da sala é um FOSSO de cinco fileiras. Cada fileira tem UMA frase (BOATO) na parede, centrada na fileira (as fileiras alternam as paredes),
// com uma ou duas LACUNAS:
//  · a de NÚMERO se completa com glifos acendíveis (UM, DOIS, TRÊS, QUATRO, TODOS), centrados embaixo dela;
//  · a de TAMANHO se completa com um PAR DE BRASEIROS de verdade, numa bancada embaixo dela: um GRANDE e um PEQUENO, com o glifo talhado na coluna.
//    Acender um escreve a palavra na lacuna E acende aquele braseiro; acender o outro do par troca (o primeiro se apaga).
// A laje da fileira sobe quando todas as lacunas dela estão preenchidas (com qualquer escolha). «ACENDER n s BRASEIRO» é verdade se há
// exatamente n braseiros acesos do tamanho s na sala; «ACENDER TODOS s BRASEIRO», se todos os braseiros do tamanho s estão acesos. Contam os da
// Casa (na borda da entrada, um GRANDE aceso; na borda da porta, um GRANDE e um PEQUENO FRIOS, que não acendem) e os pares (o que ficou apagado
// também é braseiro). A frase muda o que ela conta: quem conta só os braseiros da Casa não acha resposta nenhuma (o verificador prova).
// UM JULGAMENTO SÓ: a Casa PESA a ponte quando o jogador pisa na ÚLTIMA fileira com a ponte INTEIRA; tudo verdadeiro, ela acende sozinha a frase da
// porta; qualquer frase mentindo, a ponte cede, tudo o que ele acendeu se apaga, ele cai, escuro, volta à entrada. A queda é sempre igual («A ponte
// cedeu · Havia mentira na ponte») e não diz qual frase mentia; quando a luz volta, a Casa aponta os braseiros dela.
// A ABERTURA: a ponte de quem veio antes, completa, com os braseiros que as frases dela acenderam (ela contou só o GRANDE da Casa e escreveu UM
// GRANDE, e cada GRANDE que escreveu acendeu mais um); não aceita o fogo; cai na última fileira e os braseiros dela se apagam com ela.
// Solução: f0 DOIS + PEQUENO, f1 TRÊS, f2 PEQUENO, f3 TRÊS + GRANDE, f4 TRÊS + GRANDE (GRANDE acesos: o da Casa e os de f3 e f4 = 3; PEQUENO: os
// de f0 e f2 = 2).
import * as THREE from 'three';
import type { FireExtra, FireExtraApi, FireSpec, FireTablet } from './fire';
import { lambert, worldBoxUV } from '../kit';
import { makeBrazier, type Brazier } from '../brazier';
import type { Box, Rect } from '../types';
import { T } from '../../i18n';
import { glyphsOf } from '../../story/lexicon';
import { DURO } from '../plan';

const mkBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  min: new THREE.Vector3(x0, y0, z0),
  max: new THREE.Vector3(x1, y1, z1),
});

// o fosso: da borda da entrada (17,5 m do fundo) à borda da porta (2,5 m do fundo), a sala inteira de largura; cinco fileiras de 3 m (duas lajes
// cada, que sobem juntas)
const PF = { hx: 5.6, z0: -19, h: 3.8, front: 17.5, back: 2.5, depth: 2.6, rows: 5 };
const ROW_L = (PF.front - PF.back) / PF.rows;
const rowDz = (r: number) => PF.front - ROW_L * (r + 0.5);
type Size = 'G' | 'P';
// [a frase (null = LACUNA; a 2ª palavra é o número, a 3ª o tamanho; sempre BOATO), as opções da lacuna de número, a certa (índice; -1 = sem
// lacuna de número), o tamanho certo (null = sem lacuna de tamanho)]: a ordem do verificador (ROWS); fileira 0 junto da entrada
const FPF_ROWS: [(string | null)[], string[], number, Size | null][] = [
  [['acender', null, null, 'brasa', 'boato'], ['n2', 'n4', 'todos'], 0, 'P'],
  [['acender', null, 'grande', 'brasa', 'boato'], ['n1', 'n3', 'todos'], 1, null],
  [['acender', 'n2', null, 'brasa', 'boato'], [], -1, 'P'],
  [['acender', null, null, 'brasa', 'boato'], ['n3', 'n1', 'todos'], 0, 'G'],
  [['acender', null, null, 'brasa', 'boato'], ['n1', 'n3', 'n4'], 1, 'G'],
];
// os braseiros da Casa (fixos): o aceso da borda da entrada e os frios da borda da porta
const FPF_HOUSE: { lit: Size[]; cold: Size[] } = { lit: ['G'], cold: ['G', 'P'] };
// a ponte de quem veio antes: [o número aceso (índice; -1 = sem lacuna), o braseiro aceso (null = sem lacuna)]. Ela contou só o GRANDE da Casa:
// escreveu UM GRANDE (e TODOS GRANDE, e DOIS GRANDE), e cada GRANDE que escreveu acendeu mais um. Duas de oito lacunas batem com a solução
const FPF_OPENING: [number, Size | null][] = [
  [2, 'G'],
  [0, null],
  [-1, 'G'],
  [1, 'G'],
  [0, 'G'],
];
const NUM: Record<string, number | 'T'> = { n1: 1, n2: 2, n3: 3, n4: 4, todos: 'T' };
const WEIGH_S = 0.7; // a Casa pesa: o tremor antes do veredito, igual para aguentar e para ceder (a ponte SEGURA quem está nela: a borda da porta fecha)
const CITE_S = 6; // quando a luz volta, a Casa ainda aponta os braseiros dela por estes segundos
const hasNum = (r: number) => FPF_ROWS[r][0][1] === null;
const hasSize = (r: number) => FPF_ROWS[r][0][2] === null;
// LEITURA (pedido do Pedro): a frase de cada fileira fica CENTRADA na fileira; cada grupo de opções fica centrado embaixo da SUA lacuna. A frase no
// alto (2,55 m), os glifos de número a 1,9 m (0,4 m: o UM e o DOIS se leem no celular), e o par de braseiros embaixo, numa bancada baixa, com as
// chamas bem abaixo do peitoril dos glifos (o GRANDE termina a ~1,1 m; o peitoril fica a ~1,5 m)
// (§121.4: a fileira 0 fica na parede DIREITA: o trio de números corre para a esquerda de quem lê, e na parede esquerda ele passaria da beira
// do fosso, junto da tocha da entrada; na direita, quem chega perto da tocha é só a ponta da frase, e na última fileira o trio corre para a porta)
const rowWall = (r: number): 'left' | 'right' => (r % 2 === 0 ? 'right' : 'left');
const SENT_SIZE = 0.38;
const SENT_Y = 2.55;
const OPT_SIZE = 0.4;
const OPT_Y = 1.9; // (alto: a luz do braseiro GRANDE aceso, embaixo, avermelhava o glifo apagado logo acima e ele parecia aceso; a mira vai até 2,0 m)
const HALF = 0.5; // o brilho das palavras fixas das frases das fileiras
const OPT_STEP = 1.15; // entre os centros de dois glifos de número (com o soquete de cada um à esquerda de quem lê)
const OPT_SHIFT = (0.9 * OPT_SIZE + 0.25) / 2; // (desloca o trio para ele ficar centrado na lacuna, soquetes incluídos)
const BENCH_Y = 0.15; // o tampo da bancada dos braseiros-opção (a laje erguida fica em 0)
const BR: Record<Size, { s: number; du: number }> = { G: { s: 0.55, du: -0.45 }, P: { s: 0.4, du: 0.45 } }; // tamanho e lugar no par (GRANDE à esquerda de quem lê)
const BR_OUT = 0.6; // o centro dos braseiros-opção, da parede para dentro
// a posição de uma palavra ao longo da frase, a partir do centro, no sentido de quem lê (as mesmas larguras de inscription.ts: n símbolos + 0,29;
// 0,55 entre palavras)
const wordU = (words: (string | null)[], k: number) => {
  const ws = words.map((w) => ((w ? Math.max(1, glyphsOf(w).length) : 1) + 0.2917) * SENT_SIZE);
  const tot = ws.reduce((a, b) => a + b, 0) + 0.55 * SENT_SIZE * (ws.length - 1);
  return -tot / 2 + ws.slice(0, k).reduce((a, b) => a + b + 0.55 * SENT_SIZE, 0) + ws[k] / 2;
};
// "direita de quem lê": na parede esquerda, rumo à porta (dz diminui); na direita, rumo à entrada
const uDz = (r: number, u: number) => rowDz(r) + (rowWall(r) === 'left' ? -1 : 1) * u;
const optDz = (r: number, k: number) => uDz(r, wordU(FPF_ROWS[r][0], 1) + (k - 1) * OPT_STEP + OPT_SHIFT);
const brDz = (r: number, sz: Size) => uDz(r, wordU(FPF_ROWS[r][0], 2) + BR[sz].du);
// os glifos de número são frases acendíveis de um glifo só (o construtor cuida da mira, do toque, do soquete e da luz)
const OPT_FIRST: number[] = [];
const FPF_TABLETS: FireTablet[] = [];
FPF_ROWS.forEach(([, opts, good], r) => {
  OPT_FIRST.push(FPF_TABLETS.length);
  if (hasNum(r)) opts.forEach((w, k) => FPF_TABLETS.push({ lines: [{ words: [w], good: k === good || undefined }], wall: rowWall(r), dz: optDz(r, k), size: OPT_SIZE, y: OPT_Y, lit: true }));
});
const optLine = (r: number, k: number) => OPT_FIRST[r] + k; // índice em api.lines()

// a quina das lajes (um aro claro com a sombra do chanfro por dentro; o meio é vazado), em pixels grossos: 5,5 × 3 m em 88 × 48
let rimTex: THREE.CanvasTexture | null = null;
function slabRimTexture() {
  if (rimTex) return rimTex;
  const W = 88;
  const H = 48;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const frame = (o: number, t: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(o, o, W - 2 * o, t);
    g.fillRect(o, H - o - t, W - 2 * o, t);
    g.fillRect(o, o, t, H - 2 * o);
    g.fillRect(W - o - t, o, t, H - 2 * o);
  };
  frame(0, 2, '#a29c92');
  frame(2, 1, '#7c766e');
  frame(3, 1, '#3a3430');
  // lascas na quina (gasta onde se pisa)
  for (const [x, y] of [[9, 0], [30, 1], [61, 0], [0, 14], [87, 32], [44, 47], [72, 46], [1, 37]] as [number, number][]) {
    g.fillStyle = '#6e645a';
    g.fillRect(x, y, 2, 1);
  }
  rimTex = new THREE.CanvasTexture(c);
  rimTex.magFilter = rimTex.minFilter = THREE.NearestFilter;
  rimTex.colorSpace = THREE.SRGBColorSpace;
  return rimTex;
}

// (cenógrafo, §121.3) A PEDRA DE LEITURA de cada fileira: uma laje lisa e ESCURA embutida no tijolo, atrás da frase e das três opções. O tijolo
// (juntas claras e escuras a cada 25 cm) brigava com os glifos, que são traços; na pedra lisa e escura, a cal da frase, a lacuna (pedra polida,
// mais clara) e o marfim fosco das opções apagadas se leem de longe e de lado. Pixels grossos, a 32 por metro (como o resto da pedra): o tom
// varia em manchas largas, a junta em volta é escura, a beirada de baixo pega a luz (a laje fica um dedo para dentro da parede, embaixo da capa)
// e há uma ou duas lascas e um fio de rachadura. Nada de marcas (riscos de contagem são números neste puzzle)
function readStoneTexture(wm: number, hm: number, seed: number) {
  const PX = 32;
  const W = Math.round(wm * PX);
  const H = Math.round(hm * PX);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const img = g.createImageData(W, H);
  // manchas largas (a pedra não é chapada)
  const blobs = Array.from({ length: 7 }, () => [r() * W, r() * H, 10 + r() * 22, r() < 0.5 ? -1 : 1] as const);
  const put = (x: number, y: number, rgb: [number, number, number], k: number) => {
    const q = (y * W + x) * 4;
    img.data[q] = Math.min(255, rgb[0] * k);
    img.data[q + 1] = Math.min(255, rgb[1] * k);
    img.data[q + 2] = Math.min(255, rgb[2] * k);
    img.data[q + 3] = 255;
  };
  const base: [number, number, number] = [44, 42, 50]; // (fria e escura: sob a lanterna quente ela não pode virar marrom, senão o marfim fosco parece aceso)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let k = 0.94 + r() * 0.07;
      for (const [bx, by, br, sg] of blobs) {
        const d = Math.hypot(x - bx, (y - by) * 1.4) / br;
        if (d < 1) k += sg * 0.06 * (1 - d);
      }
      put(x, y, base, k);
    }
  // a junta em volta (escura), a sombra da capa no alto e a beirada de baixo, que pega a luz
  for (let x = 0; x < W; x++) {
    put(x, 0, base, 0.3);
    put(x, 1, base, 0.62);
    put(x, 2, base, 0.82);
    put(x, H - 1, base, 0.3);
    put(x, H - 2, base, 1.38);
  }
  for (let y = 0; y < H; y++) {
    put(0, y, base, 0.3);
    put(W - 1, y, base, 0.3);
    put(1, y, base, 0.78);
    put(W - 2, y, base, 0.78);
  }
  // lascas nas quinas de baixo (onde se encosta) e um fio de rachadura descendo de cima
  for (const [x, y] of [[2, H - 3], [3, H - 3], [W - 4, H - 3], [W - 3, H - 4]] as [number, number][]) put(x, y, base, 1.25);
  let cx = Math.floor(W * (0.15 + r() * 0.7));
  for (let y = 2; y < H * 0.35; y++) {
    if (r() < 0.8) put(cx, y, base, 0.55);
    cx += r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0;
    cx = Math.max(2, Math.min(W - 3, cx));
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// (cenógrafo) A TRAVA: um grampo de bronze em cauda de andorinha, a peça que os pedreiros embutem atravessando a junta de dois blocos. Deitado
// no tampo, com o eixo comprido em x; o tampo dele fica 6 mm acima da laje (lê-se por cima da quina clara), claro onde se pisa e escuro dos lados
function keyGeometry() {
  const L = 0.46; // comprimento (atravessa a junta)
  const E = 0.11; // meia largura nas pontas
  const W = 0.05; // meia largura na cintura (sobre a junta)
  const s = new THREE.Shape();
  s.moveTo(-L / 2, -E);
  s.lineTo(0, -W);
  s.lineTo(L / 2, -E);
  s.lineTo(L / 2, E);
  s.lineTo(0, W);
  s.lineTo(-L / 2, E);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  g.rotateX(Math.PI / 2); // a extrusão desce: o tampo fica em y = 0
  g.translate(0, 0.006, 0);
  const nrm = g.attributes.normal;
  const col = new Float32Array(nrm.count * 3);
  for (let q = 0; q < nrm.count; q++) col.fill(nrm.getY(q) > 0.5 ? 1 : 0.5, q * 3, q * 3 + 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function ponteFrasesExtra(api: FireExtraApi): FireExtra {
  const { kit, ctx, X0, X1, Z0, boxes } = api;
  const D = PF.depth;
  const gz1 = Z0 + PF.front; // a borda da entrada
  const gz0 = Z0 + PF.back; // a borda da porta
  const SUNK = -D + 0.06; // a laje afundada: um palmo acima do fundo (vê-se o contorno de cada uma)
  // (cenógrafo) cada laje tem os seus materiais: a face de cima escurece quando ela está lá embaixo (no escuro do fosso) e clareia conforme
  // sobe para a luz, e os lados escurecem para baixo, como as paredes do fosso. Antes, a laje afundada tinha a mesma cor do chão das bordas e,
  // da entrada, o fosso parecia só um piso mais escuro.
  const cells = FPF_ROWS.flatMap((_, r) => (['E', 'D'] as const).map((col) => [col, r] as const)).map(([col, row], i) => {
    const x0 = col === 'E' ? X0 : 0;
    const x1 = col === 'E' ? 0 : X1;
    const z1 = gz1 - ROW_L * row;
    const z0 = z1 - ROW_L;
    const w = x1 - x0 - 0.06;
    const d = z1 - z0 - 0.06;
    const geo = new THREE.BoxGeometry(w, D, d);
    worldBoxUV(geo, (x0 + x1) / 2, -D / 2, (z0 + z1) / 2); // (a pedra em metros, como nas caixas do kit; a textura sobe junto com a laje)
    const pos = geo.attributes.position;
    const col3 = new Float32Array(pos.count * 3);
    for (let q = 0; q < pos.count; q++) {
      const k = (pos.getY(q) + D / 2) / D; // 1 no tampo, 0 no pé
      const v = 0.16 + 0.84 * k * k;
      col3[q * 3] = col3[q * 3 + 1] = col3[q * 3 + 2] = v;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col3, 3));
    const side = kit.stone.clone();
    side.vertexColors = true;
    const topMat = kit.slab.clone();
    topMat.vertexColors = true;
    const mesh = new THREE.Mesh(geo, [side, side, topMat, side, side, side]);
    mesh.position.set((x0 + x1) / 2, SUNK - D / 2, (z0 + z1) / 2);
    mesh.userData.noPlan = true; // (a laje afundada passa do fundo do fosso: não conta na planta da sala)
    kit.add(mesh);
    // a quina lavrada em volta do tampo: cada laje é UM bloco (lê-se qual é qual, lá embaixo ou em cima) e a beirada dela, de longe, é uma
    // linha clara que diz onde o chão acaba
    const rimMat = new THREE.MeshLambertMaterial({ map: slabRimTexture(), transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(w, d), rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = D / 2 + 0.004;
    mesh.add(rim);
    const box = mkBox(x0, -D, z0, x1, SUNK, z1);
    boxes.push(box);
    return { i, col, row, x0, x1, z0, z1, y: SUNK, mesh, box, upSnd: false, side, topMat, rimMat };
  });
  // o quanto de luz chega no tampo: no fundo, pouco; na altura do chão, toda (a laje "sobe para a luz")
  const shade = (c: (typeof cells)[number]) => {
    const k = Math.max(0, Math.min(1, (c.y - SUNK) / -SUNK));
    const v = 0.3 + 0.7 * k * k;
    c.topMat.color.setScalar(v);
    c.rimMat.color.setScalar(v);
    c.side.color.setScalar(0.55 + 0.45 * k);
  };
  cells.forEach(shade);
  // a BORDA dos dois patamares: uma capa de pedra lavrada clara, com a face descendo uns palmos para dentro do fosso (a linha clara da beirada,
  // com o escuro embaixo, é o que o olho lê como "aqui o chão acaba")
  for (const [z, s] of [[gz1, 1], [gz0, -1]] as [number, number][]) kit.box(X1 - X0, 0.26, 0.38, kit.slab, 0, -0.124, z + s * 0.17, false);
  const cellAt = (x: number, z: number) => {
    if (z > gz1 || z < gz0) return null;
    const row = Math.max(0, Math.min(PF.rows - 1, Math.floor((gz1 - z) / ROW_L)));
    return cells.find((c) => c.row === row && (x < 0 ? c.col === 'E' : c.col === 'D')) ?? null;
  };
  // luz: lampiões de ferro pendurados no meio da sala, sobre as costuras das fileiras, entre as duas colunas (longe das frases das paredes)
  const iron = lambert(null, 0x26242a);
  const lamps: THREE.Sprite[] = [];
  const lampEms: ReturnType<typeof kit.light>[] = [];
  for (let k = 1; k < PF.rows; k++) {
    const z = gz1 - ROW_L * k;
    // (cenógrafo: com a abóbada, DESIGN.md §100, a corrente sobe até a casca, que no meio fica `VR` acima do teto de antes)
    const VR = Math.max(0.9, Math.min(1.9, PF.hx * 0.28));
    kit.box(0.03, 0.7 + VR, 0.03, iron, 0, PF.h - 0.35 + VR / 2, z, false);
    kit.box(0.3, 0.06, 0.3, iron, 0, PF.h - 0.72, z, false);
    kit.box(0.24, 0.05, 0.24, iron, 0, PF.h - 1.08, z, false);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.box(0.025, 0.36, 0.025, iron, sx * 0.12, PF.h - 0.9, z + sz * 0.12, false);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    f.scale.set(0.26, 0.3, 1);
    f.position.set(0, PF.h - 0.92, z);
    kit.group.add(f);
    lamps.push(f);
    const em = kit.light(0, PF.h - 0.95, z, 0xffa860, 30);
    // (cenógrafo, medido; DESIGN.md §96) os quatro podem ganhar sombra. O motor tem um número fixo de luzes com sombra por opção (Altas 4,
    // Médias 2) e as dá às chamas marcadas mais perto: o custo é o da opção. Nas Médias (o padrão do celular) não se mede diferença; nas
    // Altas, andando na ponte, os mapas dos lampiões se refazem a cada passo (~+15% no quadro contra nenhum lampião com sombra), e dois em
    // vez de quatro não economizam nada (os dois mapas por quadro se refazem do mesmo jeito). Sem sombra nenhuma, a ponte perderia a sombra
    // do jogador e a das lajes no fosso
    em.shadow = true;
    lampEms.push(em);
  }
  // (no fundo do fosso, as brasas velhas nas frestas são o chão do buraco, no construtor: fire.ts, `floorGap`; sem luz própria, o fundo fica
  // escuro e a profundidade se lê pela luz que some)

  // ── (cenógrafo) AS TRAVAS: a ponte é UMA PEÇA SÓ, e isso se vê. Em cada junta entre duas lajes erguidas assenta um grampo de bronze em cauda de andorinha: dois em cada junta entre fileiras, dois na junta do meio. Ele desce
  // na junta quando as duas lajes chegam em cima; sai quando uma desce (a frase apagada); no tremor, chacoalha e range; quando a ponte
  // cede, todos saltam e caem no fosso. Uma malha só para todos (InstancedMesh) ──
  type Cell = (typeof cells)[number];
  type KeySt = 'off' | 'in' | 'on' | 'out' | 'fly';
  const keyList: { a: Cell; b: Cell; x: number; z: number; ry: number; st: KeySt; t: number; p: THREE.Vector3; v: THREE.Vector3; rx: number; rz: number; spin: number }[] = [];
  for (const a of cells)
    for (const b of cells) {
      if (a.i >= b.i) continue;
      const mk = (x: number, z: number, ry: number) => keyList.push({ a, b, x, z, ry, st: 'off', t: 0, p: new THREE.Vector3(x, 0, z), v: new THREE.Vector3(), rx: 0, rz: 0, spin: 0 });
      if (a.col === b.col && Math.abs(a.row - b.row) === 1) {
        const z = gz1 - ROW_L * Math.max(a.row, b.row); // a junta entre as duas fileiras
        const xe = a.col === 'E' ? X0 : X1;
        for (const u of [1 / 3, 2 / 3]) mk(xe * u, z, Math.PI / 2);
      } else if (a.row === b.row && a.col !== b.col) {
        const zc = (a.z0 + a.z1) / 2; // a junta do meio, em x = 0
        for (const u of [-0.75, 0.75]) mk(0, zc + u, 0);
      }
    }
  // (bronze escuro: contra a quina clara das lajes ele se lê como metal embutido, e não como um remendo de madeira; o recuo de profundidade
  // ganha da quina, que é um plano por cima do tampo)
  const keyMat = new THREE.MeshLambertMaterial({ color: 0x5a4228, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  const keyMesh = new THREE.InstancedMesh(keyGeometry(), keyMat, keyList.length);
  keyMesh.frustumCulled = false;
  keyMesh.userData.noShadow = true; // (rentes ao chão: sombra nenhuma valeria o custo)
  keyMesh.userData.noPlan = true;
  kit.group.add(keyMesh);
  const keyCol = new THREE.Color();
  const keyM = new THREE.Matrix4();
  const keyQ = new THREE.Quaternion();
  const keyE = new THREE.Euler();
  const keyS = new THREE.Vector3();
  let keySnap = true; // (a abertura, recomeçar, o salvamento: as travas já no lugar, sem animação)
  // ── o PÓ das juntas: no tremor ele sobe das juntas travadas e escorre da beirada da borda da porta para o fosso; quando a ponte cede, uma
  // nuvem. Pontos pequenos cor de pedra (nunca a cor das brasas), um desenho só ──
  const DN = 160;
  const dp = new Float32Array(DN * 3);
  const dv = new Float32Array(DN * 3);
  const dl = new Float32Array(DN);
  for (let q = 0; q < DN; q++) dp[q * 3 + 1] = -50;
  const dustGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0x9a8a72, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.85, depthWrite: false });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  dust.userData.noPlan = true;
  kit.group.add(dust);
  let dustNext = 0;
  const puff = (x: number, y: number, z: number, spread: number, up: number) => {
    const q = dustNext++ % DN;
    dp[q * 3] = x + (Math.random() - 0.5) * spread;
    dp[q * 3 + 1] = y;
    dp[q * 3 + 2] = z + (Math.random() - 0.5) * spread;
    dv[q * 3] = (Math.random() - 0.5) * 0.35;
    dv[q * 3 + 1] = up * (0.5 + Math.random() * 0.6);
    dv[q * 3 + 2] = (Math.random() - 0.5) * 0.35;
    dl[q] = 0.6 + Math.random() * 0.6;
  };
  // ── OS BRASEIROS DA CASA (os dados, que se OLHAM): na borda da entrada, um GRANDE aceso (fixo); na borda da porta, um GRANDE e um PEQUENO
  // FRIOS (cinza, sem brasa: não acendem; o dado de Fogo que chega neles levanta cinza e a Casa recusa). Cada um com o glifo do tamanho talhado
  // na coluna, virado para quem chega. Os tamanhos são os mesmos dos pares das fileiras (o grande e o pequeno se comparam de longe) ──
  const brLabel = (word: string, x: number, y0: number, z: number, s: number, nx: number, nz: number, seed: number) =>
    kit.inscribe({ words: [word], x: x + nx * 0.25 * s, y: y0 + 0.45 * s, z: z + nz * 0.25 * s, nx, nz, size: 0.28, age: 0.12, frame: true, seed });
  type HouseBr = { b: Brazier; size: Size; cold: boolean; at: THREE.Vector3; ash: number };
  const house: HouseBr[] = [];
  const addHouse = (size: Size, cold: boolean, x: number, z: number, nx: number, nz: number, seed: number) => {
    const b = makeBrazier(kit, ctx, x, z, !cold, BR[size].s, 0, 0.9);
    b.socket.autoAim = false; // (§184: os da Casa se contam; os frios não acendem)
    boxes.push(...b.boxes);
    brLabel(size === 'G' ? 'grande' : 'pequeno', x, 0, z, BR[size].s, nx, nz, seed);
    house.push({ b, size, cold, at: new THREE.Vector3(x, 0.9 * BR[size].s, z), ash: 0 });
  };
  // (o aceso fica à beira do fosso, à esquerda do caminho: quem chega olhando a ponte o vê; o glifo dele olha para a entrada)
  FPF_HOUSE.lit.forEach((sz, k) => addHouse(sz, false, -2.6 - k * 1.2, Z0 + 18.4, 0, 1, 601 + k));
  FPF_HOUSE.cold.forEach((sz, k) => addHouse(sz, true, k % 2 ? X1 - 2.6 : X0 + 2.6, Z0 + 1.2, 0, 1, 611 + k)); // (longe das paredes: as opções da última fileira não se misturam com eles)
  // a CITAÇÃO, depois da queda: a Casa aponta os braseiros dela por `secs` (o aceso cresce e solta brasas; os frios soltam cinza)
  let pointT = 0;
  const pointHouse = (secs: number) => (pointT = secs);
  // ── AS LACUNAS: cada frase é talhada com as lacunas lisas (pedra polida emoldurada); em cima de cada lacuna, um glifo para cada opção, escondido.
  // Acender a opção o mostra ali, aceso: o fogo "escreve" na lacuna ──
  type Row = {
    ins: ReturnType<typeof kit.inscribe>;
    numFills: ReturnType<typeof kit.inscribe>[];
    sizeFills: Partial<Record<Size, ReturnType<typeof kit.inscribe>>>;
    pair: Partial<Record<Size, Brazier>>;
    num: number; // o glifo de número aceso (-1 = lacuna vazia)
    size: Size | null; // o braseiro aceso (null = lacuna vazia)
    k: number; // a luz da frase completa subindo
    off: number; // (a queda) o par se apaga daqui a `off` segundos
  };
  const fillAt = (gp: THREE.Vector3, left: boolean, w: string, seed: number) =>
    kit.inscribe({ words: [w], x: gp.x + (left ? 0.006 : -0.006), y: gp.y, z: gp.z, nx: left ? 1 : -1, nz: 0, size: SENT_SIZE, age: 0.18, seed, hidden: true });
  const sentences: Row[] = FPF_ROWS.map(([words, opts], r) => {
    const left = rowWall(r) === 'left';
    const z = Z0 + rowDz(r);
    const ins = kit.inscribe({ words, x: left ? X0 + 0.025 : X1 - 0.025, y: SENT_Y, z, nx: left ? 1 : -1, nz: 0, size: SENT_SIZE, age: 0.25, seed: 401 + r * 17 });
    // (as palavras fixas ficam a meia luz: de lado, a 4 m, a cal sozinha sumia na parede desta sala escura; completa, a frase inteira acende)
    for (const pn of ins.panels) if (pn.id) pn.fire = HALF;
    const numFills = hasNum(r) ? opts.map((w, k) => fillAt(ins.panels[1].mesh.position, left, w, 431 + r * 17 + k)) : [];
    const sizeFills: Row['sizeFills'] = hasSize(r) ? { G: fillAt(ins.panels[2].mesh.position, left, 'grande', 441 + r * 17), P: fillAt(ins.panels[2].mesh.position, left, 'pequeno', 442 + r * 17) } : {};
    if (import.meta.env.DEV) {
      // (a conta de optDz/brDz supõe as mesmas larguras da inscrição: confere que cada grupo ficou centrado embaixo da sua lacuna)
      for (const [j, want] of [[1, hasNum(r) ? (optDz(r, 0) + optDz(r, 2)) / 2 - (left ? -1 : 1) * OPT_SHIFT : NaN], [2, hasSize(r) ? (brDz(r, 'G') + brDz(r, 'P')) / 2 : NaN]] as [number, number][])
        if (!Number.isNaN(want) && Math.abs(Z0 + want - ins.panels[j].mesh.position.z) > 0.02) console.warn('[ponte de frases] opções fora da lacuna', r, j, want, ins.panels[j].mesh.position.z - Z0);
    }
    return { ins, numFills, sizeFills, pair: {}, num: -1, size: null, k: 0, off: 0 };
  });
  // ── OS PARES DE BRASEIROS (a lacuna de TAMANHO): uma bancada baixa de pedra lavrada presa na parede, embaixo da lacuna (com duas mísulas que
  // descem pela parede do fosso: com a laje embaixo, ela fica pendurada; com a laje em cima, é um degrau à beira da parede), e nela um braseiro
  // GRANDE e um PEQUENO, com o glifo do tamanho na coluna, virado para dentro da sala. As chamas ficam abaixo do peitoril dos glifos de número ──
  const benches: [number, number, number, number][] = [];
  sentences.forEach((S, r) => {
    if (!hasSize(r)) return;
    const left = rowWall(r) === 'left';
    const nx = left ? 1 : -1;
    const wx = left ? X0 : X1;
    const zs = (['G', 'P'] as Size[]).map((sz) => Z0 + brDz(r, sz));
    const za = Math.min(...zs) - 0.45;
    const zb = Math.max(...zs) + 0.45;
    const dep = 0.9;
    kit.box(dep, 0.13, zb - za, kit.slab, wx + (nx * dep) / 2, BENCH_Y - 0.065, (za + zb) / 2, false);
    for (const e of [za + 0.18, zb - 0.18]) kit.box(0.5, 0.7, 0.16, kit.stone, wx + nx * 0.25, BENCH_Y - 0.13 - 0.35, e, false); // (as mísulas)
    boxes.push(mkBox(Math.min(wx, wx + nx * dep), BENCH_Y - 0.13, za, Math.max(wx, wx + nx * dep), BENCH_Y, zb));
    benches.push([Math.min(wx, wx + nx * dep), za, Math.max(wx, wx + nx * dep), zb]);
    (['G', 'P'] as Size[]).forEach((sz, k) => {
      const x = wx + nx * BR_OUT;
      const z = Z0 + brDz(r, sz);
      const b = makeBrazier(kit, ctx, x, z, false, BR[sz].s, BENCH_Y, 0.5, 0.3); // (luz a 30%: ela tingia de laranja os glifos apagados logo acima)
      boxes.push(...b.boxes);
      brLabel(sz === 'G' ? 'grande' : 'pequeno', x, BENCH_Y, z, BR[sz].s, nx, 0, 451 + r * 17 + k);
      S.pair[sz] = b;
    });
  });
  // ── (cenógrafo, §121.3) AS ESTAÇÕES DE LEITURA: cada fileira tem a sua pedra de leitura (laje lisa e escura atrás da frase e das opções), uma
  // capa de pedra lavrada em cima (a laje fica "para dentro", à sombra dela) e um peitoril embaixo, e uma LANTERNA num braço de ferro, posta
  // pela Casa para quem lê. A lanterna fica a 1,62 m da parede, mais alta que a frase (a 1,6 m ou mais de todo glifo, §53): a luz cai de cima e
  // da frente, e o marfim fosco das opções apagadas (que não brilha) passa a ter luz para ser lido; a acesa continua dourada e com bloom.
  // Nada aqui é alvo nem tem colisão do dado (capa e peitoril saem 12 e 6 cm, como as cornijas do kit); nada tapa a linha de quem lê da fileira
  // anterior (a lanterna fica na mesma fileira da frase, 1 m acima dela) ──
  const LAMP_OUT = 1.8; // (§121.4: a frase subiu para 2,55 m; a lanterna se afasta da parede, para ficar a 1,6 m ou mais dela sem passar do teto)
  const LAMP_Y = 3.35;
  const readLamps: THREE.Vector3[] = [];
  sentences.forEach((S, r) => {
    const left = rowWall(r) === 'left';
    const nx = left ? 1 : -1;
    const wx = left ? X0 : X1;
    const dir = left ? -1 : 1; // a "direita de quem lê", em z (como no construtor)
    // o que a pedra tem de abraçar: a frase, o trio de números (cada glifo com o soquete à esquerda de quem lê e a moldura à direita) e a bancada
    // do par de braseiros (§121.4: cada fileira tem o seu conjunto de lacunas)
    const zs: number[] = [];
    for (const pn of S.ins.panels) {
      const w = (pn.mesh.geometry as THREE.PlaneGeometry).parameters.width;
      zs.push(pn.mesh.position.z - w / 2, pn.mesh.position.z + w / 2);
    }
    const gw = (1.2917 * OPT_SIZE) / 2;
    if (hasNum(r))
      for (let k = 0; k < 3; k++) {
        const oz = Z0 + optDz(r, k);
        zs.push(oz - dir * (gw + 0.9 * OPT_SIZE + 0.25), oz + dir * (gw + 0.1));
      }
    if (hasSize(r)) for (const sz of ['G', 'P'] as Size[]) zs.push(Z0 + brDz(r, sz) - 0.45, Z0 + brDz(r, sz) + 0.45);
    const za = Math.min(...zs) - 0.14;
    const zb = Math.max(...zs) + 0.14;
    const zc = (za + zb) / 2;
    const wz = zb - za;
    const sh = (S.ins.panels[0].mesh.geometry as THREE.PlaneGeometry).parameters.height;
    const sill = OPT_Y - 0.38; // (embaixo dos soquetes: as mísulas deles assentam no peitoril)
    const y0 = hasSize(r) ? BENCH_Y : sill; // (com o par de braseiros, a pedra desce até a bancada: as chamas ficam contra a pedra escura)
    const y1 = SENT_Y + sh / 2 + 0.1;
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(wz, y1 - y0),
      new THREE.MeshLambertMaterial({ map: readStoneTexture(wz, y1 - y0, 7001 + r * 97), polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -1 }),
    );
    panel.position.set(wx + nx * 0.01, (y0 + y1) / 2, zc);
    panel.rotation.y = left ? Math.PI / 2 : -Math.PI / 2;
    panel.userData.noPlan = true;
    kit.add(panel);
    // a capa (com duas mísulas nas pontas) e o peitoril, de pedra lavrada clara: a moldura é de ARQUITETURA, longe da escrita (não é o fio de
    // cal das confirmadas, §53)
    kit.box(0.12, 0.13, wz + 0.26, kit.slab, wx + nx * 0.06, y1 + 0.065, zc, false);
    for (const e of [za + 0.07, zb - 0.07]) kit.box(0.09, 0.16, 0.12, kit.slab, wx + nx * 0.045, y1 - 0.08, e, false);
    if (hasNum(r)) kit.box(0.06, 0.07, wz + 0.1, kit.slab, wx + nx * 0.03, sill - 0.035, zc, false);
    // a lanterna: uma placa na parede, o braço com o pé de apoio, a corrente curta e a gaiola com a chama
    const ay = LAMP_Y + 0.37;
    const lx = wx + nx * LAMP_OUT;
    const lz = Z0 + rowDz(r);
    kit.box(0.04, 0.26, 0.14, iron, wx + nx * 0.02, ay - 0.05, lz, false);
    kit.box(LAMP_OUT + 0.03, 0.045, 0.045, iron, wx + (nx * (LAMP_OUT + 0.03)) / 2, ay, lz, false);
    kit.box(0.04, 0.42, 0.04, iron, wx + nx * 0.05, ay - 0.3, lz, false); // (o pé do braço, rente à parede)
    kit.box(0.34, 0.04, 0.04, iron, wx + nx * 0.2, ay - 0.16, lz, false); // (a escora)
    kit.box(0.025, 0.2, 0.025, iron, lx, ay - 0.12, lz, false);
    kit.box(0.2, 0.05, 0.2, iron, lx, LAMP_Y + 0.17, lz, false);
    kit.box(0.16, 0.04, 0.16, iron, lx, LAMP_Y - 0.16, lz, false);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kit.box(0.022, 0.3, 0.022, iron, lx + sx * 0.075, LAMP_Y, lz + sz * 0.075, false);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    f.scale.set(0.2, 0.24, 1);
    f.position.set(lx, LAMP_Y - 0.02, lz);
    kit.group.add(f);
    lamps.push(f);
    const em = kit.light(lx, LAMP_Y, lz, 0xffd8a8, 13); // (quente, mas menos alaranjada que o fogo: o marfim apagado fica marfim, não dourado)
    em.range = 4.2; // (curta: acende a pedra de leitura e o caminho embaixo, não a ponte toda)
    readLamps.push(new THREE.Vector3(lx, LAMP_Y, lz));
    kit.keepClear.push([new THREE.Vector3(lx, LAMP_Y, lz), 1.8]); // (nenhuma tocha de enfeite vem para perto)
  });
  if (import.meta.env.DEV) {
    // (a regra das chamas perto da escrita, §53: a lanterna a 1,6 m ou mais de todo glifo da sala, e acima dele)
    for (const L of readLamps)
      for (const ins of kit.inscriptions)
        for (const pn of ins.panels) {
          const d = pn.mesh.position.distanceTo(L) - (pn.mesh.geometry as THREE.PlaneGeometry).parameters.height / 2;
          if (d < 1.6 || pn.mesh.position.y > L.y) console.warn('[ponte de frases] lanterna de leitura perto de escrita', L.toArray(), pn.id, d.toFixed(2));
        }
  }
  // escrever na lacuna: o glifo escolhido aparece nela (aceso), os outros somem; a frase volta à meia luz até ficar completa
  const showNum = (r: number, k: number) => {
    const S = sentences[r];
    S.numFills.forEach((f, j) => {
      for (const pn of f.panels) {
        pn.mesh.visible = j === k;
        if (j !== k) pn.fire = 0;
      }
    });
    S.num = k;
    S.k = 0;
    for (const pn of S.ins.panels) if (pn.id) pn.fire = HALF;
  };
  // o tamanho: acende o braseiro dele e apaga o outro do par (`quiet`: sem som, na abertura e no salvamento)
  const setSize = (r: number, sz: Size | null, quiet = false) => {
    const S = sentences[r];
    for (const k of ['G', 'P'] as Size[]) {
      const on = k === sz;
      S.pair[k]?.light(on, quiet || (!on && !S.pair[k]?.lit));
      const f = S.sizeFills[k];
      if (f)
        for (const pn of f.panels) {
          pn.mesh.visible = on;
          if (!on) pn.fire = 0;
        }
    }
    S.size = sz;
    S.k = 0;
    for (const pn of S.ins.panels) if (pn.id) pn.fire = HALF;
  };
  const complete = (r: number) => (!hasNum(r) || sentences[r].num >= 0) && (!hasSize(r) || sentences[r].size !== null);

  let falling = false; // caiu no fosso: o escuro vem e ele volta à entrada
  let weigh = -1; // >= 0: a Casa está pesando a ponte (o tremor antes do veredito)
  let weighLie = false; // havia frase mentindo quando ela começou a pesar (o fogo fica parado enquanto ela pesa)
  let collapsing = false; // a ponte cedeu: as lajes descem depressa
  let held = false; // o fogo não mexe na ponte (a de quem veio antes; a Casa pesando)
  let brCold = 0; // (depois da queda) os braseiros-opção recusam o fogo por um instante, como as frases (failLines)
  const hold = (on: boolean) => {
    held = on;
    api.holdLines(on);
  };
  // a citação à vista: 1 = a ponte cedeu e o escuro vai vir; 2 = no escuro. Quando a luz volta (o jogador está na entrada), a Casa aponta os
  // braseiros dela, com a legenda, e o dado da mão olha para eles
  let citeBack = 0;
  // o glifo de número aceso de cada fileira, lido das frases acendíveis; se dois da mesma fileira acendem, fica o mais novo
  let prevLit: boolean[] = [];
  const readChoices = (L: ReturnType<typeof api.lines>) => {
    FPF_ROWS.forEach(([, opts], r) => {
      if (!hasNum(r)) return;
      const lit = opts.map((_, k) => !!L[optLine(r, k)]?.lit);
      const fresh = lit.findIndex((on, k) => on && !prevLit[optLine(r, k)]);
      let k = sentences[r].num;
      if (fresh >= 0) k = fresh;
      else if (k >= 0 && !lit[k]) k = lit.findIndex(Boolean);
      if (k >= 0 && lit.filter(Boolean).length > 1) {
        // (trocou de glifo: o de antes se apaga, a lacuna fica com o novo)
        const off: boolean[] = [];
        lit.forEach((on, j) => on && j !== k && (off[optLine(r, j)] = false));
        api.setLines(off);
        ctx.sfx('burnout');
      }
      if (k !== sentences[r].num) showNum(r, k);
    });
    prevLit = api.lines().map((l) => l.lit);
  };
  // A CONTAGEM que a Casa julga (a mesma do verificador): os braseiros acesos de um tamanho, e quantos braseiros desse tamanho existem (os frios e o
  // do par que ficou apagado também são braseiros: por isso TODOS nunca fecha)
  const litCount = (sz: Size) => house.filter((h) => h.size === sz && h.b.lit).length + sentences.filter((S) => S.pair[sz]?.lit).length;
  const allCount = (sz: Size) => house.filter((h) => h.size === sz).length + sentences.filter((S) => S.pair[sz]).length;
  const sentenceTrue = (r: number) => {
    const [words, opts] = FPF_ROWS[r];
    const S = sentences[r];
    const nw = hasNum(r) ? opts[S.num] : words[1];
    const sz: Size | null = hasSize(r) ? S.size : words[2] === 'grande' ? 'G' : 'P';
    if (!nw || !sz) return false;
    const n = NUM[nw];
    return n === 'T' ? litCount(sz) === allCount(sz) : litCount(sz) === n;
  };
  const lying = () => FPF_ROWS.some((_, r) => !sentenceTrue(r));
  // A PONTE INTEIRA: lajes erguidas (lá em cima) ligando a borda da entrada até a laje `to`, sem diagonal. A Casa só pesa uma ponte inteira (as
  // cinco frases completas)
  const isUp = (c: (typeof cells)[number]) => c.y > -0.05;
  const whole = (to: (typeof cells)[number]) => {
    const seen = new Set<number>();
    const q = cells.filter((c) => c.row === 0 && isUp(c));
    while (q.length) {
      const c = q.pop()!;
      if (seen.has(c.i)) continue;
      seen.add(c.i);
      if (c === to) return true;
      for (const n of cells)
        if (!seen.has(n.i) && isUp(n) && ((n.row === c.row && n.col !== c.col) || (n.col === c.col && Math.abs(n.row - c.row) === 1))) q.push(n);
    }
    return false;
  };
  // A ABERTURA: a ponte de quem veio antes, completa e acesa, com os braseiros que as frases dela acenderam; aguenta até a última fileira e cai
  // ali, e os braseiros dela se apagam com as lajes. Enquanto ela está em pé, a Casa não aceita o fogo do jogador (atravesse primeiro)
  const opening = () => {
    const on: boolean[] = [];
    FPF_ROWS.forEach(([, opts], r) => opts.forEach((_, k) => (on[optLine(r, k)] = k === FPF_OPENING[r][0])));
    api.setLines(on);
    prevLit = api.lines().map((l) => l.lit);
    FPF_OPENING.forEach(([n, sz], r) => {
      if (hasNum(r)) showNum(r, n);
      if (hasSize(r)) setSize(r, sz, true);
      sentences[r].off = 0;
    });
    for (const c of cells) {
      c.y = 0;
      c.box.max.y = 0;
      c.mesh.position.y = -D / 2;
      shade(c);
    }
    keySnap = true;
    brCold = 0;
    hold(true);
  };
  opening();
  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__ponteFrases = () => ({
      rows: sentences.map((S) => [S.num, S.size]),
      good: FPF_ROWS.map((row) => [row[2], row[3]]),
      truth: FPF_ROWS.map((_, r) => sentenceTrue(r)),
      lit: { G: litCount('G'), P: litCount('P') },
      y: cells.filter((c) => c.col === 'E').map((c) => +c.y.toFixed(2)),
      lines: api.lines().map((l) => l.lit),
      risen: api.lockRisen(),
      solved: api.solved(),
      falling,
      held,
      weigh: +weigh.toFixed(2),
      keys: keyList.map((k) => k.st).join(''),
      // (testes) onde fica cada braseiro-opção (coordenadas da sala) e onde ficam a frase, as lacunas e as opções de cada fileira (distância do fundo)
      pairs: sentences.map((S) => (['G', 'P'] as Size[]).map((sz) => (S.pair[sz] ? S.pair[sz]!.bowl.toArray().map((v) => +v.toFixed(2)) : null))),
      house: house.map((h) => ({ size: h.size, cold: h.cold, lit: h.b.lit, at: h.b.bowl.toArray().map((v) => +v.toFixed(2)) })),
      read: sentences.map((S, r) => ({
        wall: rowWall(r),
        row: +rowDz(r).toFixed(2),
        sent: +(S.ins.center.z - Z0).toFixed(2),
        numGap: +(S.ins.panels[1].mesh.position.z - Z0).toFixed(2),
        sizeGap: +(S.ins.panels[2].mesh.position.z - Z0).toFixed(2),
        opts: hasNum(r) ? [0, 1, 2].map((k) => +optDz(r, k).toFixed(2)) : [],
        brs: hasSize(r) ? (['G', 'P'] as Size[]).map((sz) => +brDz(r, sz).toFixed(2)) : [],
      })),
    });
    // (testes) quais lampiões podem ganhar sombra (para medir o custo): uma lista de 0/1, do 1º (junto da entrada) ao 4º
    (globalThis as Record<string, unknown>).__pfLamps = (on: number[]) => lampEms.forEach((e, k) => (e.shadow = !!on[k]));
  }
  return {
    update(dt, t) {
      for (const [k, f] of lamps.entries()) f.material.map = kit.frame(t * 8 + k * 3);
      if (api.lockRisen() && !api.solved()) api.markSolved();
      const L = api.lines();
      readChoices(L);
      const still = ctx.paused();
      // OS PARES (a lacuna de tamanho): o dado de Fogo que chega num braseiro apagado do par o acende, escreve o tamanho na lacuna e apaga o
      // outro do par. Na ponte de quem veio antes e enquanto a Casa pesa, nada; logo depois da queda, um instante de frio (como as frases)
      if (brCold > 0 && !still) brCold -= dt;
      sentences.forEach((S, r) => {
        for (const sz of ['G', 'P'] as Size[]) {
          const b = S.pair[sz];
          if (!b) continue;
          // (a chama dos pares fica a 80%: inteira, o brilho e o ar quente subiam até os glifos de número logo acima; o GRANDE e o PEQUENO
          // continuam diferentes pelo tamanho do braseiro)
          if (b.lit) b.flameK = 0.8;
          b.update(t);
          if (!held && brCold <= 0 && !api.lockRisen() && !still && b.touched()) setSize(r, sz);
        }
        // a queda: o par se apaga em cascata, fileira por fileira, junto com as lajes (o fogo era da frase)
        if (S.off > 0 && !still) {
          S.off -= dt;
          if (S.off <= 0) {
            setSize(r, null, true);
            if (S.pair.G) for (let q = 0; q < 6; q++) puff(S.pair.G.bowl.x, S.pair.G.bowl.y, (S.pair.G.bowl.z + S.pair.P!.bowl.z) / 2, 0.8, 0.6);
            ctx.sfx('burnout');
          }
        }
      });
      // OS BRASEIROS DA CASA: o aceso fica aceso; o frio não acende (o dado de Fogo que chega nele levanta cinza e a Casa recusa). Quando a Casa
      // os aponta (depois da queda), o aceso cresce e os frios soltam cinza
      if (pointT > 0 && !still) pointT -= dt;
      for (const h of house) {
        h.b.update(t);
        if (h.ash > 0) h.ash -= dt;
        if (h.cold && h.ash <= 0 && h.b.touched()) {
          h.ash = 1.2;
          for (let q = 0; q < 14; q++) puff(h.b.bowl.x, h.b.bowl.y + 0.05, h.b.bowl.z, 0.4, 1.2);
          ctx.sfx('burnout');
          ctx.dieReact('shake');
        }
        if (!h.cold) h.b.flameK = pointT > 0 ? 1.35 + 0.25 * Math.sin(t * 5) : 1;
        else if (pointT > 0 && Math.random() < dt * 3) puff(h.b.bowl.x, h.b.bowl.y + 0.05, h.b.bowl.z, 0.4, 0.8);
      }
      // as lajes: as duas da fileira sobem quando a frase dela está completa (com qualquer escolha: a laje de uma mentira também sobe) e descem
      // quando uma lacuna se esvazia; quando a ponte cede, descem todas depressa
      for (const c of cells) {
        const want = complete(c.row) ? 0 : SUNK;
        if (want > c.y) {
          if (!c.upSnd) {
            ctx.sfx('bridgeRise'); // (o arrasto da laje subindo, sem o baque e sem o violoncelo do pilar: a laje de uma mentira também sobe)
            c.upSnd = true;
          }
          c.y = Math.min(want, c.y + dt * 1.7);
        } else if (want < c.y) {
          c.upSnd = false;
          c.y = Math.max(want, c.y - dt * (collapsing ? 6 : 2.4));
        }
        // o tremor: a Casa pesa a ponte inteira (todas as lajes erguidas tremem juntas)
        const shake = weigh >= 0 && c.y > SUNK + 0.2;
        const jx = shake ? Math.sin(t * 61 + c.i) * 0.025 : 0;
        const jz = shake ? Math.cos(t * 53 + c.i) * 0.025 : 0;
        c.mesh.position.set((c.x0 + c.x1) / 2 + jx, c.y - D / 2, (c.z0 + c.z1) / 2 + jz);
        c.box.max.y = c.y;
        shade(c);
      }
      const p = ctx.player.pos;
      const feet = ctx.feetY();
      const under = cellAt(p.x, p.z);
      // (numa cena, como a do dado queimando a frase, a Casa espera: ela pesa à vista, depois de a frase acender)
      // PESAR (o único julgamento, §121): de pé numa laje erguida da ÚLTIMA fileira, com a ponte inteira até ele. O tremor é o mesmo com e sem
      // mentira: o veredito só vem no fim
      if (weigh < 0 && !still && !falling && !collapsing && !api.lockRisen() && under && under.row === PF.rows - 1 && isUp(under) && Math.abs(feet - under.y) < 0.2 && whole(under)) {
        weigh = 0;
        weighLie = lying();
        hold(true); // (enquanto ela pesa, o fogo não mexe na ponte)
        ctx.sfx('bridgeHold'); // (as travas mordem e a pedra range nas juntas: a ponte prende o pé, até o veredito em t = WEIGH_S)
        ctx.dieReact('shake'); // (o dado da mão treme junto)
      }
      if (weigh >= 0 && !still) {
        weigh += dt;
        // (cenógrafo) A PONTE PRENDE O PÉ: o chão treme cada vez mais e o passo quase não sai (a borda da porta já não recebe ninguém, rects())
        ctx.shake(0.35 + 0.65 * Math.min(1, weigh / WEIGH_S), 0.12, 0.8);
        if (weigh > WEIGH_S && !weighLie) {
          // AGUENTOU: as travas assentam de vez, a Casa acende a frase da porta (o veredito) e a porta abre
          weigh = -1;
          ctx.sfx('bridgeLock');
          api.accept();
        } else if (weigh > WEIGH_S) {
          weigh = -1;
          // CEDEU: a Casa apaga tudo o que ele acendeu e esvazia as lacunas (o frio só cobre a queda: o relógio dele para no escuro, e na volta
          // já se acende). Os braseiros dos pares se apagam em cascata com as lajes. Ela não diz qual frase mentia
          api.failLines(1);
          FPF_ROWS.forEach((_, r) => {
            if (hasNum(r)) showNum(r, -1);
            if (sentences[r].size) sentences[r].off = 0.12 + 0.14 * r;
          });
          hold(false); // (a ponte de quem veio antes caiu: daqui em diante o fogo é do jogador)
          brCold = 1.2;
          citeBack = DURO ? 0 : 1; // (L2, DESIGN.md §159: com as leis novas a Casa não aponta os braseiros dela depois da queda)
          collapsing = true;
          ctx.shake(1.6, 0.3, 0.8); // (o tranco: ela cedeu)
          ctx.sfx('bridgeBreak'); // (as travas estalam e soltam, as lajes raspam e batem no fundo do fosso, o entulho e as travas assentam)
          // as travas saltam das juntas e caem no fosso; uma nuvem de pó sobe de todas as juntas
          for (const k of keyList) {
            if (k.st !== 'on' && k.st !== 'in') continue;
            k.st = 'fly';
            // (um pulo curto: as lajes já descem a 6 m/s, e a trava que fica no ar um instante é o que se vê soltar)
            k.v.set((Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.6, (Math.random() - 0.5) * 0.6);
            k.spin = (Math.random() - 0.5) * 9;
            for (let q = 0; q < 4; q++) puff(k.p.x, 0.02, k.p.z, 0.7, 0.9);
          }
          for (let q = 0; q < 24; q++) puff(X0 + Math.random() * (X1 - X0), 0.0, gz0 + 0.06, 0.1, -0.6);
        }
      }
      // caiu no fosso (a ponte cedeu, ou ele andou para fora de uma laje): o escuro, e ele volta à entrada
      if (!falling && feet < -1 && ctx.here()) { // (só com o jogador nesta sala: as vizinhas também rodam o `update`)
        falling = true;
        if (DURO && collapsing)
          // (L3, DESIGN.md §159) a ponte cedeu: a queda É o julgamento. A recusa: o escuro, a sala volta ao começo, ele volta à entrada, a mensagem
          ctx.recusa({ entrada: true });
        else
          ctx.blackout(2.5, () => {
            collapsing = false;
            ctx.toEntrance();
            falling = false;
          });
      }
      // a luz voltou depois de a ponte ceder: a Casa aponta os braseiros dela, à vista ("conte isto"), e diz o que houve, sem dizer onde
      if (citeBack === 1 && ctx.dark() >= 1) citeBack = 2;
      else if (citeBack === 2 && ctx.dark() < 0.6) {
        citeBack = 0;
        pointHouse(CITE_S);
        ctx.caption(T('Alguma frase mentia.', 'One of the lines lied.', 'Alguna frase mentía.'), '', '#cfc6e8'); // (sem linha de baixo, de propósito: o App esconde a vazia)
        // (cenógrafo) e o dado da mão MOSTRA o braseiro da Casa mais perto
        const near = house.slice().sort((a, b) => a.at.distanceToSquared(p) - b.at.distanceToSquared(p))[0];
        if (near) ctx.dieLook(near.b.bowl, CITE_S - 1);
      }
      // as lacunas: o glifo escrito acende nelas, a luz correndo pelos sulcos como numa frase acesa; completa, a frase inteira acende
      for (const [r, S] of sentences.entries()) {
        if (S.num < 0 && !S.size) continue;
        S.k = Math.min(1, S.k + dt * 1.6);
        if (S.num >= 0) for (const pn of S.numFills[S.num].panels) pn.fire = S.k;
        if (S.size) for (const pn of S.sizeFills[S.size]!.panels) pn.fire = S.k;
        const all = complete(r) ? S.k : 0;
        for (const pn of S.ins.panels) if (pn.id) pn.fire = HALF + (1 - HALF) * all;
      }
      const dk = 1 - 0.92 * ctx.dark(); // (no escuro da Casa o pó e o brilho das travas apagam como o resto)
      // as travas: descem na junta quando as duas lajes chegam em cima, saem quando uma desce, chacoalham no tremor, voam quando a ponte cede
      const wk = weigh >= 0 ? 0.4 + 0.6 * Math.min(1, weigh / WEIGH_S) : 0;
      let lockSnd = false; // (várias travas assentando no mesmo quadro: um som só)
      keyList.forEach((k, n) => {
        const up = k.a.y > -0.03 && k.b.y > -0.03 && !collapsing;
        const top = Math.max(k.a.y, k.b.y);
        if (keySnap) k.st = up ? 'on' : 'off';
        else if (k.st === 'off' && up) {
          k.st = 'in';
          k.t = 0;
        } else if ((k.st === 'on' || k.st === 'in') && !up) {
          k.st = 'out';
          k.t = 0;
        }
        let y = top;
        let s = 1;
        let glint = 0;
        if (k.st !== 'fly') k.rx = k.rz = 0;
        if (k.st === 'off') s = 0;
        else if (k.st === 'in') {
          // assenta na junta, de cima, depressa (um "clac"; a 1ª vez que duas lajes se travam)
          k.t += dt;
          const u = Math.min(1, k.t / 0.22);
          y = top + 0.14 * (1 - u) * (1 - u);
          if (u >= 1) {
            k.st = 'on';
            if (!lockSnd) ctx.sfx('bridgeLock'); // (a trava assenta: a pedra encaixa e o grampo fecha)
            lockSnd = true;
          }
        } else if (k.st === 'out') {
          k.t += dt;
          const u = Math.min(1, k.t / 0.25);
          y = top + 0.1 * u;
          s = 1 - u;
          if (u >= 1) k.st = 'off';
        } else if (k.st === 'on' && wk > 0) {
          // o tremor: chacoalha na junta e range (um lampejo pálido de metal forçado, nunca a cor das brasas)
          y = top + Math.abs(Math.sin(t * 83 + n * 1.7)) * 0.012 * wk;
          k.rz = Math.sin(t * 71 + n) * 0.06 * wk;
          glint = Math.max(0, Math.sin(t * 29 + n * 2.3)) ** 4 * wk;
        }
        if (k.st === 'fly') {
          k.v.y -= 9.8 * dt;
          k.p.addScaledVector(k.v, dt);
          k.rx += k.spin * dt;
          k.rz += k.spin * 0.6 * dt;
          if (k.p.y < -D + 0.35) {
            k.st = 'off'; // (o tinido das travas no fundo já está no fim de 'bridgeBreak')
            s = 0;
          }
          keyE.set(k.rx, k.ry, k.rz);
        } else {
          const sh = k.st === 'on' && wk > 0;
          k.p.set(k.x + (sh ? Math.sin(t * 61 + n) * 0.02 : 0), y, k.z + (sh ? Math.cos(t * 53 + n) * 0.02 : 0));
          keyE.set(0, k.ry, k.rz);
        }
        keyQ.setFromEuler(keyE);
        keyS.setScalar(Math.max(0.0001, s));
        keyM.compose(k.p, keyQ, keyS);
        keyMesh.setMatrixAt(n, keyM);
        keyCol.setScalar(1 + 0.45 * glint);
        keyMesh.setColorAt(n, keyCol);
      });
      keySnap = false;
      keyMesh.instanceMatrix.needsUpdate = true;
      if (keyMesh.instanceColor) keyMesh.instanceColor.needsUpdate = true;
      // o pó: no tremor, sobe das juntas travadas e escorre da beirada da borda da porta para o fosso
      if (wk > 0 && !still) {
        const on = keyList.filter((k) => k.st === 'on');
        for (let q = 0; q < 3; q++) {
          const k = on[Math.floor(Math.random() * on.length)];
          if (k) puff(k.p.x, 0.02, k.p.z, 0.8, 0.5);
        }
        if (Math.random() < 0.6) puff(X0 + Math.random() * (X1 - X0), 0, gz0 + 0.05, 0.1, -0.4);
      }
      for (let q = 0; q < DN; q++) {
        if (dl[q] <= 0) continue;
        dl[q] -= dt;
        if (dl[q] <= 0) {
          dp[q * 3 + 1] = -50;
          continue;
        }
        const drag = Math.max(0, 1 - dt * 1.6);
        dv[q * 3] *= drag;
        dv[q * 3 + 2] *= drag;
        dv[q * 3 + 1] -= 1.6 * dt;
        dp[q * 3] += dv[q * 3] * dt;
        dp[q * 3 + 1] += dv[q * 3 + 1] * dt;
        dp[q * 3 + 2] += dv[q * 3 + 2] * dt;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dustMat.opacity = 0.85 * dk;
    },
    // o chão: as bordas no nível da sala; no fosso, o tampo da laje daquele ponto (afundada = o fundo)
    floorY(x, z) {
      const c = cellAt(x, z);
      return c ? c.y : 0;
    },
    dieFloor(_x, z) {
      return z <= gz1 && z >= gz0 ? -D : 0; // (as lajes são caixas: o dado bate nelas e pousa em cima)
    },
    clampDie(p, v, e, R) {
      if (p.y > -0.02) return;
      // dentro do fosso: as paredes da borda da entrada e da borda da porta
      if (p.z > gz1 - R) {
        p.z = gz1 - R;
        if (v.z > 0) v.z = -v.z * e;
      } else if (p.z < gz0 + R) {
        p.z = gz0 + R;
        if (v.z < 0) v.z = -v.z * e;
      }
    },
    // quem está no fundo não sobe para as bordas nem para uma laje alta (sobe-se só por cima)
    rects() {
      const r: Rect[] = [
        [X0, gz1, X1, Z0 + 21.5, 0],
        [X0, Z0 - 0.5, X1, gz0, 0],
      ];
      for (const c of cells) if (c.y > SUNK + 0.2) r.push([c.x0, c.z0, c.x1, c.z1, c.y]);
      // as bancadas dos pares e os braseiros (da Casa e dos pares) barram o passo
      for (const bn of benches) r.push(bn);
      for (const h of house) r.push(h.b.rect);
      for (const S of sentences) for (const sz of ['G', 'P'] as Size[]) if (S.pair[sz]) r.push(S.pair[sz]!.rect);
      // enquanto a Casa pesa (e até ele cair), a ponte SEGURA quem está nela: a borda da porta não o recebe. Sem isto, quem andava pela última
      // fileira chegava à borda antes de a ponte ceder (3 m em 0,7 s; a abertura não derrubava ninguém) e, da borda, pôr um pé na fileira e
      // voltar dizia de graça se havia mentira acesa: o oráculo de pisar, de novo
      if (weigh >= 0 || collapsing) r.push([X0, Z0 - 0.5, X1, gz0, 99]);
      return r;
    },
    reset() {
      falling = false;
      weigh = -1;
      weighLie = false;
      collapsing = false;
      citeBack = 0;
      pointT = 0;
      dl.fill(0);
      for (let q = 0; q < DN; q++) dp[q * 3 + 1] = -50;
      opening(); // (recomeçar a sala: de novo a ponte de quem veio antes)
    },
    // (L3) a recusa: as lacunas vazias, os pares apagados, as lajes no fundo; a ponte de quem veio antes NÃO volta (ela é a abertura)
    recomecar() {
      falling = false;
      weigh = -1;
      weighLie = false;
      collapsing = false;
      citeBack = 0;
      pointT = 0;
      brCold = 0;
      FPF_ROWS.forEach((_, r) => {
        if (hasNum(r)) showNum(r, -1);
        if (hasSize(r)) setSize(r, null, true);
        sentences[r].off = 0;
      });
      hold(false);
      prevLit = api.lines().map((l) => l.lit);
    },
    // (as lacunas do JOGADOR: enquanto a ponte de quem veio antes está em pé, nenhuma)
    estado: () => ({ num: sentences.map((S) => (held ? -1 : S.num)), tam: sentences.map((S) => (held ? null : S.size)) }),
    // salvamento: a sala volta resolvida (o construtor reacende os glifos certos e a frase da porta; os pares certos acendem, as lacunas se
    // escrevem e as lajes ficam em cima)
    skip() {
      FPF_ROWS.forEach((row, r) => {
        if (hasNum(r)) showNum(r, row[2]);
        if (hasSize(r)) setSize(r, row[3], true);
        sentences[r].off = 0;
      });
      prevLit = api.lines().map((l) => l.lit);
      for (const c of cells) {
        c.y = 0;
        c.box.max.y = c.y;
        c.mesh.position.y = c.y - D / 2;
        shade(c);
      }
      keySnap = true;
      hold(false);
    },
  };
}

export const FIRE_PONTE_FRASES: FireSpec = {
  name: 'A Ponte de Frases',
  subtitle: T('Embaixo, nada.', 'Below, nothing.', 'Abajo, nada.'), // (§164: a antiga era a regra da sala)
  hx: PF.hx,
  z0: PF.z0,
  h: PF.h,
  vault: true, // (cenógrafo, DESIGN.md §100)
  braziers: [],
  rule: { kind: 'custom', lamps: 1 },
  // (§121) um julgamento só: a SALA julga quando a ponte inteira é pesada na última fileira; a frase da porta é o veredito, a Casa a acende
  lock: { judge: 'room', judged: [T('A Casa leu', 'The House read it', 'La Casa lo leyó'), T('A porta acordou.', 'The door woke up.', 'La puerta despertó.')] },
  words: ['acender', 'verdade', 'conf'],
  tablets: FPF_TABLETS,
  floorGap: { x0: -PF.hx, x1: PF.hx, dz0: PF.back, dz1: PF.front, depth: PF.depth },
  torches: 'few',
  extra: ponteFrasesExtra,
  fog: { color: '#0a0a11', near: 5, far: 28 },
  ambient: { color: 0x7a78b8, intensity: 1.9 },
};
