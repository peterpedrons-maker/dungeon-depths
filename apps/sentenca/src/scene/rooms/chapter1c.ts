// SALA 14 · A PONTE DE FRASES (nível 6; DESIGN.md §93, §94 e §121; verificador tools/verify_ponte_frases.mjs, projetado pelo enigmista). No lugar
// de O Boato Verdadeiro (FIRE_VERDADE, na reserva), com a mesma porta, «ACENDER VERDADE CONFIRMADO». Ensina VERDADE: «dizer é fazer».
// COMPLETAR A FRASE (§121, 2ª rodada, pedido do Pedro: "falta o puzzle de completar a frase"; "parece que o jogador passa na tentativa e erro").
// O meio da sala é um FOSSO de cinco fileiras. Cada fileira tem UMA frase na parede (as fileiras alternam as paredes), CENTRADA na fileira, com
// uma LACUNA; embaixo dela, três glifos talhados que o jogador já viu, cada um com o seu soquete. Acender um glifo com o Fogo o ESCREVE na lacuna
// (o mesmo glifo acende nela, no tamanho da frase) e a laje da fileira sobe; acender outro glifo da mesma fileira troca; acender o aceso o apaga.
// As CONFIRMADAS são os dados: talhadas com moldura no alto das paredes da entrada, já acesas, com um boato aceso que diz o mesmo que uma delas
// (boato também pode ser verdade). As frases das fileiras são BOATOS: completá-las para ficarem VERDADEIRAS.
// UM JULGAMENTO SÓ: a Casa PESA a ponte quando o jogador pisa na ÚLTIMA fileira com a ponte INTEIRA. Ela treme 0,7 s (igual nos dois casos, e
// SEGURA quem está nela) e decide: todas verdadeiras, as travas assentam, a Casa acende sozinha a frase da porta e a porta abre; qualquer uma
// mentindo, a ponte cede, tudo se apaga, ele cai, fica escuro e volta à entrada.
// O ERRO ENSINA A REGRA, NÃO A RESPOSTA: toda queda é igual («A ponte cedeu · Havia mentira na ponte», e a Casa aponta as confirmadas). Ela não
// diz qual frase mentiu: uma queda só elimina a combinação inteira (3 × 3 × 3 × 3 × 3 = 243; chutar custa ~120 quedas).
// A ABERTURA: a sala começa com a ponte de quem veio antes completa e acesa (uma fileira certa, quatro erradas), que não aceita o fogo; cai na
// última fileira.
// Confirmadas: 1 depois 3, 1 antes 4, 2 depois 4 → 3, 1, 4, 2.
// Solução: «QUATRO DEPOIS UM», «QUATRO DEPOIS TRÊS», «TRÊS ANTES DOIS», «DOIS DEPOIS UM», «UM ANTES QUATRO» (acender DEPOIS, TRÊS, ANTES, DOIS e UM).
import * as THREE from 'three';
import type { FireExtra, FireExtraApi, FireSpec, FireTablet } from './fire';
import { lambert, worldBoxUV } from '../kit';
import type { Box, Rect } from '../types';
import { T } from '../../i18n';

const mkBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  min: new THREE.Vector3(x0, y0, z0),
  max: new THREE.Vector3(x1, y1, z1),
});

// o fosso: da borda da entrada (17,5 m do fundo) à borda da porta (2,5 m do fundo), a sala inteira de largura; cinco fileiras de 3 m (duas lajes
// cada, que sobem juntas)
const PF = { hx: 5.6, z0: -19, h: 3.8, front: 17.5, back: 2.5, depth: 2.6, rows: 5 };
const ROW_L = (PF.front - PF.back) / PF.rows;
const rowDz = (r: number) => PF.front - ROW_L * (r + 0.5);
// [a frase (null = a LACUNA; sempre BOATO), as três opções, a certa (índice)]: a ordem do verificador (ROWS); fileira 0 junto da entrada
const FPF_ROWS: [(string | null)[], string[], number][] = [
  [['n4', null, 'n1', 'boato'], ['antes', 'depois', 'igual'], 1],
  [['n4', 'depois', null, 'boato'], ['n3', 'n2', 'n4'], 0],
  [['n3', null, 'n2', 'boato'], ['depois', 'igual', 'antes'], 2],
  [[null, 'depois', 'n1', 'boato'], ['n3', 'n2', 'n1'], 1],
  [[null, 'antes', 'n4', 'boato'], ['n2', 'n1', 'n4'], 1],
];
// as CONFIRMADAS (os dados do problema) e a demonstração: um boato aceso que diz o mesmo que a 1ª, com as palavras trocadas
const FPF_CONF: string[][] = [
  ['n1', 'depois', 'n3', 'conf'],
  ['n1', 'antes', 'n4', 'conf'],
  ['n2', 'depois', 'n4', 'conf'],
];
const FPF_DEMO = ['n3', 'antes', 'n1', 'boato'];
// a ponte de quem veio antes: o glifo aceso em cada fileira (só a 2ª está certa; "fazer o contrário dela" não resolve)
const FPF_OPENING = [0, 0, 0, 2, 0];
const WEIGH_S = 0.7; // a Casa pesa: o tremor antes do veredito, igual para aguentar e para ceder (a ponte SEGURA quem está nela: a borda da porta fecha)
const CITE_S = 6; // quando a luz volta, a Casa ainda aponta as confirmadas por estes segundos
// LEITURA (pedido do Pedro: "a frase ficava mais adiante do que os pedestais"): a frase de cada fileira e as suas três opções ficam CENTRADAS na
// fileira, no eixo do caminho. A frase alta (2,0 m) e as opções embaixo (1,35 m), cada uma com o soquete à esquerda de quem lê.
const rowWall = (r: number): 'left' | 'right' => (r % 2 === 0 ? 'left' : 'right');
const SENT_SIZE = 0.38; // (0,35 e gasta, a 4 m de lado, sumia na parede: a frase é nítida; o BOATO no fim já diz o que ela é)
const SENT_Y = 2.02;
const OPT_SIZE = 0.33;
const HALF = 0.5; // o brilho das palavras fixas das frases das fileiras
const OPT_Y = 1.35;
const OPT_STEP = 1.0; // entre os centros de duas opções
const OPT_SHIFT = (0.9 * OPT_SIZE + 0.25) / 2; // (o soquete fica à esquerda de cada glifo: desloca o trio para ele ficar centrado, soquetes incluídos)
// o centro da opção k (0 = a da esquerda de quem lê) da fileira r, em distância do fundo. "Direita de quem lê": na parede esquerda, rumo à porta
// (dz diminui); na direita, rumo à entrada. O soquete fica à esquerda de cada glifo: o trio, com os soquetes, fica centrado
const optDz = (r: number, k: number) => rowDz(r) + (rowWall(r) === 'left' ? -1 : 1) * ((k - 1) * OPT_STEP + OPT_SHIFT);
// as opções são frases acendíveis de um glifo só (o construtor cuida da mira, do toque, do soquete e da luz): FPF_ROWS em ordem, três por fileira
const FPF_TABLETS: FireTablet[] = FPF_ROWS.flatMap(([, opts, good], r) =>
  opts.map((w, k): FireTablet => ({ lines: [{ words: [w], good: k === good || undefined }], wall: rowWall(r), dz: optDz(r, k), size: OPT_SIZE, y: OPT_Y, lit: true })),
);
const optLine = (r: number, k: number) => r * 3 + k; // índice em api.lines()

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
  // ── AS CONFIRMADAS (os dados): talhadas com moldura no alto das paredes da entrada, em cima da borda (fora do fosso), já acesas pela Casa. À
  // esquerda a 1ª e, embaixo dela, a demonstração (um boato aceso que diz o mesmo, sem moldura e gasto); à direita as outras duas ──
  const confZ = Z0 + 19.4;
  const board: { ins: ReturnType<typeof kit.inscribe>; at: THREE.Vector3 }[] = [];
  const carve = (words: string[], left: boolean, y: number, plaque: boolean, seed: number) => {
    const ins = kit.inscribe({ words, x: left ? X0 + 0.025 : X1 - 0.025, y, z: confZ, nx: left ? 1 : -1, nz: 0, size: 0.33, age: plaque ? 0.18 : 0.55, seed, plaque });
    for (const pn of ins.panels) pn.fire = 1; // (acesas: a mesma luz dourada das frases acesas)
    board.push({ ins, at: new THREE.Vector3(left ? X0 + 0.3 : X1 - 0.3, y, confZ) });
  };
  carve(FPF_CONF[0], true, 2.2, true, 311);
  carve(FPF_DEMO, true, 1.62, false, 317);
  carve(FPF_CONF[1], false, 2.2, true, 331);
  carve(FPF_CONF[2], false, 1.62, true, 337);
  // ── a CITAÇÃO de longe (cenógrafo, §96): quando a Casa aponta as confirmadas, a parede em volta delas esquenta com uma luz de verdade perto
  // (curta, nunca uma faixa atrás da escrita, §58; força firme 46 para ganhar uma das luzes emprestadas; sem sombra) e a luz corre de novo pelos
  // sulcos delas ──
  const glows = [true, false].map((left) => {
    const em = kit.light(left ? X0 + 1.4 : X1 - 1.4, 2.6, confZ, 0xffc070, 0);
    em.range = 2.6;
    return { em, t: 0, k: 0, at: new THREE.Vector3(left ? X0 + 0.3 : X1 - 0.3, 1.9, confZ) };
  });
  let citeRun = -1; // >= 0: a luz corre de novo pelas confirmadas (segundos desde o começo da corrida)
  const citeConf = (secs: number) => {
    for (const g of glows) g.t = secs;
    citeRun = 0;
  };
  // ── AS LACUNAS: cada frase é talhada com a lacuna lisa (pedra polida emoldurada); em cima da lacuna, um glifo para cada opção, escondido. Acender
  // a opção o mostra ali, aceso: o fogo "escreve" na lacuna ──
  const sentences = FPF_ROWS.map(([words, opts], r) => {
    const left = rowWall(r) === 'left';
    const z = Z0 + rowDz(r);
    const ins = kit.inscribe({ words, x: left ? X0 + 0.025 : X1 - 0.025, y: SENT_Y, z, nx: left ? 1 : -1, nz: 0, size: SENT_SIZE, age: 0.25, seed: 401 + r * 17 });
    // (as palavras fixas da frase ficam a meia luz: de lado, a 4 m, a cal sozinha sumia na parede desta sala escura; a lacuna fica escura, e o glifo
    // escrito nela acende inteiro)
    for (const pn of ins.panels) if (pn.id) pn.fire = HALF;
    const gp = ins.panels.find((pn) => pn.id === null)!.mesh.position;
    const fills = opts.map((w, k) => {
      const f = kit.inscribe({ words: [w], x: gp.x + (left ? 0.006 : -0.006), y: gp.y, z: gp.z, nx: left ? 1 : -1, nz: 0, size: SENT_SIZE, age: 0.18, seed: 431 + r * 17 + k, hidden: true });
      return f;
    });
    if (import.meta.env.DEV) {
      // (a conta de optDz supõe a frase centrada na fileira; confere que o trio de opções ficou embaixo da frase)
      const mid = (optDz(r, 0) + optDz(r, 2)) / 2 - (left ? -OPT_SHIFT : OPT_SHIFT);
      if (Math.abs(mid - rowDz(r)) > 0.02) console.warn('[ponte de frases] opções fora do centro da fileira', r, mid, rowDz(r));
    }
    return { ins, fills, chosen: -1, k: 0 };
  });
  // ── (cenógrafo, §121.3) AS ESTAÇÕES DE LEITURA: cada fileira tem a sua pedra de leitura (laje lisa e escura atrás da frase e das opções), uma
  // capa de pedra lavrada em cima (a laje fica "para dentro", à sombra dela) e um peitoril embaixo, e uma LANTERNA num braço de ferro, posta
  // pela Casa para quem lê. A lanterna fica a 1,62 m da parede, mais alta que a frase (a 1,6 m ou mais de todo glifo, §53): a luz cai de cima e
  // da frente, e o marfim fosco das opções apagadas (que não brilha) passa a ter luz para ser lido; a acesa continua dourada e com bloom.
  // Nada aqui é alvo nem tem colisão do dado (capa e peitoril saem 12 e 6 cm, como as cornijas do kit); nada tapa a linha de quem lê da fileira
  // anterior (a lanterna fica na mesma fileira da frase, 1 m acima dela) ──
  const LAMP_OUT = 1.62;
  const LAMP_Y = 3.0;
  const readLamps: THREE.Vector3[] = [];
  sentences.forEach((S, r) => {
    const left = rowWall(r) === 'left';
    const nx = left ? 1 : -1;
    const wx = left ? X0 : X1;
    const dir = left ? -1 : 1; // a "direita de quem lê", em z (como no construtor)
    // o que a pedra tem de abraçar: a frase e o trio (cada opção: o soquete à esquerda de quem lê, 0,76 m do centro do glifo; a moldura dela,
    // 0,36 m à direita)
    const zs: number[] = [];
    for (const pn of S.ins.panels) {
      const w = (pn.mesh.geometry as THREE.PlaneGeometry).parameters.width;
      zs.push(pn.mesh.position.z - w / 2, pn.mesh.position.z + w / 2);
    }
    for (let k = 0; k < 3; k++) {
      const oz = Z0 + optDz(r, k);
      zs.push(oz - dir * 0.76, oz + dir * 0.36);
    }
    const za = Math.min(...zs) - 0.14;
    const zb = Math.max(...zs) + 0.14;
    const zc = (za + zb) / 2;
    const wz = zb - za;
    const sh = (S.ins.panels[0].mesh.geometry as THREE.PlaneGeometry).parameters.height;
    const y0 = OPT_Y - 0.38; // (embaixo dos soquetes: as mísulas deles assentam no peitoril)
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
    kit.box(0.06, 0.07, wz + 0.1, kit.slab, wx + nx * 0.03, y0 - 0.035, zc, false);
    // a lanterna: uma placa na parede, o braço com o pé de apoio, a corrente curta e a gaiola com a chama
    const ay = 3.42;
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
  const showFill = (r: number, k: number) => {
    const S = sentences[r];
    S.fills.forEach((f, j) => {
      const on = j === k;
      for (const pn of f.panels) {
        pn.mesh.visible = on;
        if (!on) pn.fire = 0;
      }
    });
    S.chosen = k;
    S.k = 0;
    for (const pn of S.ins.panels) if (pn.id) pn.fire = HALF;
  };

  let falling = false; // caiu no fosso: o escuro vem e ele volta à entrada
  let weigh = -1; // >= 0: a Casa está pesando a ponte (o tremor antes do veredito)
  let weighLie = false; // havia frase mentindo quando ela começou a pesar (o fogo fica parado enquanto ela pesa)
  let collapsing = false; // a ponte cedeu: as lajes descem depressa
  // a citação à vista: 1 = a ponte cedeu e o escuro vai vir; 2 = no escuro. Quando a luz volta (o jogador está na entrada), a Casa aponta as
  // confirmadas, por CITE_S, com a legenda, e o dado da mão olha para elas
  let citeBack = 0;
  // o glifo aceso de cada fileira (-1 = a lacuna vazia), lido das frases acendíveis; se duas da mesma fileira acendem, fica a mais nova
  let prevLit: boolean[] = [];
  const readChoices = (L: ReturnType<typeof api.lines>) => {
    FPF_ROWS.forEach(([, opts], r) => {
      const lit = opts.map((_, k) => !!L[optLine(r, k)]?.lit);
      const fresh = lit.findIndex((on, k) => on && !prevLit[optLine(r, k)]);
      let k = sentences[r].chosen;
      if (fresh >= 0) k = fresh;
      else if (k >= 0 && !lit[k]) k = lit.findIndex(Boolean);
      if (k >= 0 && lit.filter(Boolean).length > 1) {
        // (trocou de glifo: o de antes se apaga, a lacuna fica com o novo)
        const off: boolean[] = [];
        lit.forEach((on, j) => on && j !== k && (off[optLine(r, j)] = false));
        api.setLines(off);
        ctx.sfx('burnout');
      }
      if (k !== sentences[r].chosen) showFill(r, k);
    });
    prevLit = api.lines().map((l) => l.lit);
  };
  const lying = () => sentences.some((S, r) => S.chosen !== FPF_ROWS[r][2]);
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
  // A ABERTURA: a ponte de quem veio antes, completa e acesa (uma fileira certa, quatro erradas); aguenta até a última fileira e cai ali. Enquanto
  // ela está em pé, a Casa não aceita o fogo do jogador nas frases (não é a ponte dele: atravesse primeiro)
  const opening = () => {
    const on: boolean[] = [];
    FPF_ROWS.forEach(([, opts], r) => opts.forEach((_, k) => (on[optLine(r, k)] = k === FPF_OPENING[r])));
    api.setLines(on);
    prevLit = api.lines().map((l) => l.lit);
    FPF_OPENING.forEach((k, r) => showFill(r, k));
    for (const c of cells) {
      c.y = 0;
      c.box.max.y = 0;
      c.mesh.position.y = -D / 2;
      shade(c);
    }
    keySnap = true;
    api.holdLines(true);
  };
  opening();
  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__ponteFrases = () => ({
      rows: sentences.map((S) => S.chosen),
      good: FPF_ROWS.map((row) => row[2]),
      y: cells.filter((c) => c.col === 'E').map((c) => +c.y.toFixed(2)),
      lines: api.lines().map((l) => l.lit),
      risen: api.lockRisen(),
      solved: api.solved(),
      falling,
      weigh: +weigh.toFixed(2),
      keys: keyList.map((k) => k.st).join(''),
      // (testes de leitura) onde ficam a frase, a lacuna e as opções de cada fileira, em distância do fundo
      read: sentences.map((S, r) => ({ wall: rowWall(r), row: +rowDz(r).toFixed(2), sent: +(S.ins.center.z - Z0).toFixed(2), gap: +(S.fills[0].center.z - Z0).toFixed(2), opts: [0, 1, 2].map((k) => +optDz(r, k).toFixed(2)) })),
      glows: glows.map((g) => `${g.em.intensity.toFixed(1)}:${g.em.lit.toFixed(1)}`), // (força : luz de verdade que o motor deu)
      gapAt: sentences.map((S) => [S.ins.panels.find((pn) => pn.id === null)!.mesh.position.z, ...S.fills.map((f) => f.panels[0].mesh.position.z)].map((v) => +v.toFixed(3))),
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
      // as lajes: as duas da fileira sobem quando a frase dela está completa (com qualquer glifo: a laje de uma mentira também sobe) e descem
      // quando a lacuna se esvazia; quando a ponte cede, descem todas depressa
      for (const c of cells) {
        const want = sentences[c.row].chosen >= 0 ? 0 : SUNK;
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
      // (numa cena, como a do dado queimando a frase, a Casa espera: ela pesa à vista, depois de a frase acender. Antes, quem acendia uma
      // mentira de pé na última fileira tremia, caía e ia para o escuro com a câmera presa no dado, sem ver a mentira acender)
      const still = ctx.paused();
      // PESAR (o único julgamento, §121): de pé numa laje erguida da ÚLTIMA fileira, com a ponte inteira até ele. O tremor é o mesmo com e sem
      // mentira: o veredito só vem no fim
      if (weigh < 0 && !still && !falling && !collapsing && !api.lockRisen() && under && under.row === PF.rows - 1 && isUp(under) && Math.abs(feet - under.y) < 0.2 && whole(under)) {
        weigh = 0;
        weighLie = lying();
        api.holdLines(true); // (enquanto ela pesa, o fogo não mexe na ponte)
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
          // já se acende). Ela não diz qual frase mentia: aponta as confirmadas, as mesmas em toda queda
          api.failLines(1);
          FPF_ROWS.forEach((_, r) => showFill(r, -1));
          api.holdLines(false); // (a ponte de quem veio antes caiu: daqui em diante o fogo é do jogador)
          citeConf(20);
          citeBack = 1;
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
      if (!falling && feet < -1) {
        falling = true;
        ctx.blackout(2.5, () => {
          collapsing = false;
          ctx.toEntrance();
          falling = false;
        });
      }
      // a luz voltou depois de a ponte ceder: a Casa aponta as confirmadas, à vista ("confira com isto"), e diz o que houve, sem dizer onde
      if (citeBack === 1 && ctx.dark() >= 1) citeBack = 2;
      else if (citeBack === 2 && ctx.dark() < 0.6) {
        citeBack = 0;
        citeConf(CITE_S);
        ctx.caption(T('A ponte cedeu', 'The bridge gave way', 'El puente cedió'), T('Havia mentira na ponte.', 'There was a lie in the bridge.', 'Había una mentira en el puente.'), '#cfc6e8');
        // (cenógrafo) e o dado da mão MOSTRA as confirmadas (a parede mais perto)
        const near = glows.slice().sort((a, b) => a.at.distanceToSquared(p) - b.at.distanceToSquared(p))[0];
        if (near) ctx.dieLook(near.at, CITE_S - 1);
      }
      // a luz corre de novo pelos sulcos das confirmadas enquanto a Casa as aponta (uma corrida a cada 1,6 s; numa cena, ela espera)
      if (citeRun >= 0 && !still) {
        citeRun += dt;
        const pointing = glows.some((g) => g.t > 0);
        const u = pointing ? Math.min(1, (citeRun % 1.6) / 0.9) : 1;
        for (const B of board) for (const pn of B.ins.panels) if (pn.id) pn.fire = u;
        if (!pointing) citeRun = -1;
      }
      // a lacuna: o glifo escolhido acende nela, a luz correndo pelos sulcos como numa frase acesa
      for (const S of sentences) {
        if (S.chosen < 0) continue;
        S.k = Math.min(1, S.k + dt * 1.6);
        for (const pn of S.fills[S.chosen].panels) pn.fire = S.k;
        for (const pn of S.ins.panels) if (pn.id) pn.fire = HALF + (1 - HALF) * S.k; // (completa, a frase inteira acende)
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
      // a parede em volta da frase citada: acende depressa quando a Casa aponta e apaga devagar (firme: uma luz que pulsasse entraria e
      // sairia da vaga do motor e piscaria; quem pulsa é a luz que corre pela frase)
      for (const g of glows) {
        if (g.t > 0 && !still) g.t = Math.max(0, g.t - dt);
        g.k += ((g.t > 0 ? 1 : 0) - g.k) * Math.min(1, dt * (g.t > 0 ? 5 : 1.4));
        g.em.intensity = g.k < 0.02 ? 0 : g.k * 46;
      }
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
      citeRun = -1;
      for (const g of glows) g.t = g.k = g.em.intensity = 0;
      for (const B of board) for (const pn of B.ins.panels) if (pn.id) pn.fire = 1;
      dl.fill(0);
      for (let q = 0; q < DN; q++) dp[q * 3 + 1] = -50;
      opening(); // (recomeçar a sala: de novo a ponte de quem veio antes)
    },
    // salvamento: a sala volta resolvida (o construtor reacende os glifos certos e a frase da porta; as lacunas se escrevem e as lajes ficam em cima)
    skip() {
      FPF_ROWS.forEach((row, r) => showFill(r, row[2]));
      prevLit = api.lines().map((l) => l.lit);
      for (const c of cells) {
        c.y = 0;
        c.box.max.y = c.y;
        c.mesh.position.y = c.y - D / 2;
        shade(c);
      }
      keySnap = true;
      api.holdLines(false);
    },
  };
}

export const FIRE_PONTE_FRASES: FireSpec = {
  name: 'A Ponte de Frases',
  subtitle: T('O que é verdade aguenta.', 'What is true holds.', 'Lo que es verdad aguanta.'),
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
