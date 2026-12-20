// O KIT DAS SALAS DO CAPÍTULO 4 (a Troca; docs/cap4/planta.md, docs/cap4/arte.md): os materiais do templo engolido pela caverna (a rocha com o
// veio de cobre, a pedra lavrada gasta, as lajes, o ferro) e as peças que as salas da Troca repetem: o bloco de rocha com um NICHO (o berço de
// uma casa na parede), a PEDRA QUADRADA solta, o TAMBOR redondo e os COLARES (o encaixe à vista que diz o que cabe: quadrado, redondo, argola).
// É o graybox legível das salas 1 e 2 (DESIGN.md §240): o fino é do `cenografo` (o colar se lendo de longe é regra: o colar diz o que cabe).
import * as THREE from 'three';
import { THEMES } from '../textures';
import { flagstones, masonry, reliefMat, ST } from '../arch';
import { rockMass, rockMat, rockTexture } from '../rocha';
import type { Batch } from '../peso';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Box, Rect } from '../types';

export interface C4Mats {
  rock: THREE.MeshLambertMaterial; // a rocha da caverna (as paredes e o teto: sem o veio, que repetido a cada 2,4 m numa parede inteira virava chuva riscada)
  rockVein: THREE.MeshLambertMaterial; // a rocha com o veio de cobre que brilha um pouco no escuro (as massas soltas: o penedo, as pontas do teto)
  rockFloor: THREE.MeshLambertMaterial;
  dressed: THREE.MeshLambertMaterial; // a pedra lavrada do templo
  slabs: THREE.MeshLambertMaterial; // as lajes do tablado
  stone: THREE.MeshLambertMaterial; // as pedras soltas (as coisas das casas): um tom mais claro, para se lerem contra a rocha
  collar: THREE.MeshLambertMaterial; // o colar dos encaixes (a pedra clara e gasta do templo)
  iron: THREE.MeshLambertMaterial;
  chain: THREE.MeshLambertMaterial;
  wood: THREE.MeshLambertMaterial; // (o veio ao longo de u: tábuas e travessas deitadas em x ou z)
  woodV: THREE.MeshLambertMaterial; // (o veio ao longo de v: postes em pé)
  dark: THREE.MeshBasicMaterial; // o fundo escuro de um vão (o fundo do nicho vazio, o buraco)
}
let mats: C4Mats | null = null;
export function c4Mats(): C4Mats {
  // a pedra do capítulo (a mesma do quadro de estilo, rooms/cap4estilo.ts; `??=`: quem chegar antes, registra). A paleta do 4 já está em
  // `PALETTES[4]` (palettes.ts, desde a viagem, DESIGN.md §239)
  THEMES.troca ??= {
    stone: [[92, 86, 76], [102, 95, 84], [84, 79, 70], [98, 92, 82]],
    mortar: '#100e0c',
    floor: [[82, 77, 68], [92, 86, 76], [74, 70, 62]],
    floorGap: '#0c0b09',
  };
  if (mats) return mats;
  const rockT = rockTexture({ seed: 4101, base: ['#1c1a17', '#23211d', '#2b2823', '#34302a', '#3d3831'], crack: '#050403', cells: 18, strata: 0.8, cracks: 5, vein: { color: '#2a6a5c', glow: '#5fd0b0', n: 1 } });
  const bareT = rockTexture({ seed: 4107, base: ['#1c1a17', '#23211d', '#2b2823', '#34302a', '#3d3831'], crack: '#050403', cells: 18, strata: 0.8, cracks: 5 });
  const floorT = rockTexture({ seed: 4102, base: ['#22201c', '#292620', '#302c26', '#37332c'], crack: '#060504', cells: 22, strata: 0.3, cracks: 3 });
  mats = {
    rock: rockMat(bareT, { bump: 6 }),
    rockVein: rockMat(rockT, { bump: 6, glowK: 0.35 }),
    rockFloor: rockMat(floorT, { bump: 4 }),
    dressed: reliefMat(masonry({ rows: [22, 32], blocks: [40, 76], seed: 4103, theme: 'troca', tint: 1.0, cracks: 0.35 }), 3),
    slabs: reliefMat(flagstones(4104, 'troca'), 4),
    // (cenógrafo, §247) a pedra das COISAS: a face de um bloco lavrado e gasto, SEM juntas (cada pedra é um bloco), em metros como as paredes
    // (`blocoGeo`, `caixaM`), sem a pátina do pé da parede (a mesma pedra tem de se ler igual em qualquer casa, no chão ou a 7 m)
    stone: pedraMat(),
    collar: reliefMat(masonry({ rows: [24, 32], blocks: [48, 64], seed: 4106, theme: 'troca', tint: 1.45, cracks: 0.2 }), 2),
    iron: new THREE.MeshLambertMaterial({ color: 0x3e3a36 }),
    chain: new THREE.MeshLambertMaterial({ color: 0x5e5850 }),
    // (§247) a madeira da obra com o veio: `wood` com o veio ao longo de u (tábuas, travessas deitadas), `woodV` ao longo de v (postes em pé)
    wood: madeiraMat(false),
    woodV: madeiraMat(true),
    dark: new THREE.MeshBasicMaterial({ color: 0x050504 }),
  };
  return mats;
}

// UM BLOCO SÓLIDO (rocha até o teto, um muro): a malha, a caixa do dado e o obstáculo do jogador. `rect: false` = só o dado (no alto)
export function solido(B: Batch, mat: THREE.Material, boxes: Box[], rects: Rect[], x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: { rect?: boolean } = {}) {
  if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3 || z1 - z0 < 1e-3) return;
  B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
  if (o.rect !== false && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
}

// UM BLOCO DE ROCHA COM UM NICHO numa face (o berço de uma casa): o bloco x0..x1 × z0..z1 (do chão ao teto `H`), menos o nicho n (x0..x1 ×
// z0..z1, do chão até `h`), que encosta numa face do bloco. Monta-se em pedaços: as duas fatias dos lados do nicho, as duas da frente e de trás e
// o teto do nicho
// (`y0`: o pé do bloco, quando ele desce abaixo do chão, como a parede de um fosso)
export function rochaComNicho(B: Batch, mat: THREE.Material, boxes: Box[], rects: Rect[], b: { x0: number; z0: number; x1: number; z1: number }, H: number, n?: { x0: number; z0: number; x1: number; z1: number; h: number }, y0 = 0) {
  if (!n) return solido(B, mat, boxes, rects, b.x0, y0, b.z0, b.x1, H, b.z1);
  solido(B, mat, boxes, rects, b.x0, y0, b.z0, n.x0, H, b.z1);
  solido(B, mat, boxes, rects, n.x1, y0, b.z0, b.x1, H, b.z1);
  solido(B, mat, boxes, rects, n.x0, y0, b.z0, n.x1, H, n.z0);
  solido(B, mat, boxes, rects, n.x0, y0, n.z1, n.x1, H, b.z1);
  if (y0 < 0) solido(B, mat, boxes, rects, n.x0, y0, n.z0, n.x1, 0, n.z1, { rect: false });
  solido(B, mat, boxes, rects, n.x0, n.h, n.z0, n.x1, H, n.z1, { rect: false });
  // (o jogador não entra no nicho: ele é da pedra; o dado entra)
  rects.push([n.x0, n.z0, n.x1, n.z1]);
}

// O COLAR QUADRADO de um nicho na parede: a moldura de pedra clara em volta da boca (o lintel e as ombreiras), virada para `nx, nz`, e o fundo
// escuro (o vazio se lê como vazio). `w` = a largura da boca, `h` = a altura; o meio da boca no chão em (x, z)
export function colarNicho(B: Batch, M: C4Mats, g: THREE.Group, x: number, z: number, nx: number, nz: number, w: number, h: number, fundo: number, boxes?: Box[], rects?: Rect[]) {
  const t = 0.14; // a largura da moldura
  const s = 0.06; // o quanto ela sai da parede
  const along = (a: number) => [x + -nz * a, z + nx * a] as const; // ao longo da parede (à direita de quem olha de frente)
  const off = (d: number) => [nx * d, nz * d] as const;
  const piece = (a0: number, a1: number, y0: number, y1: number) => {
    const [ax, az] = along((a0 + a1) / 2);
    const [ox, oz] = off(s / 2);
    const len = a1 - a0;
    const wX = Math.abs(nz) > 0.5 ? len : s;
    const wZ = Math.abs(nz) > 0.5 ? s : len;
    B.stone(wX, y1 - y0, wZ, M.collar, ax + ox, (y0 + y1) / 2, az + oz);
    // (a moldura sai 6 cm da rocha: o dado e o jogador batem nela)
    const [x0, x1, z0, z1] = [ax + ox - wX / 2, ax + ox + wX / 2, az + oz - wZ / 2, az + oz + wZ / 2];
    boxes?.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
    if (y0 < 1.8) rects?.push([x0, z0, x1, z1, y1, y0 > 0.3 ? y0 : undefined]);
  };
  piece(-w / 2 - t, -w / 2, 0, h + t);
  piece(w / 2, w / 2 + t, 0, h + t);
  piece(-w / 2, w / 2, h, h + t);
  // o fundo escuro do nicho
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.dark);
  bk.position.set(x - nx * (fundo - 0.01), h / 2, z - nz * (fundo - 0.01));
  bk.rotation.y = Math.atan2(nx, nz);
  bk.userData.noPlan = true;
  g.add(bk);
}

// O COLAR QUADRADO no chão (o encaixe de uma pedra num tablado ou numa fenda): o meio-fio baixo em volta de um quadrado de lado `L`
export function colarChao(B: Batch, M: C4Mats, x: number, z: number, L: number, y = 0) {
  const t = 0.12;
  const hh = 0.1;
  B.stone(L + 2 * t, hh, t, M.collar, x, y + hh / 2, z - L / 2 - t / 2);
  B.stone(L + 2 * t, hh, t, M.collar, x, y + hh / 2, z + L / 2 + t / 2);
  B.stone(t, hh, L, M.collar, x - L / 2 - t / 2, y + hh / 2, z);
  B.stone(t, hh, L, M.collar, x + L / 2 + t / 2, y + hh / 2, z);
}

// O COLAR REDONDO no chão (a base de uma coluna): o anel de pedra em volta de um círculo de raio `r`
export function colarRedondo(g: THREE.Group, M: C4Mats, x: number, z: number, r: number, y = 0) {
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.14, r + 0.16, 0.12, 20, 1, true), M.collar);
  ring.position.set(x, y + 0.06, z);
  g.add(ring);
  const top = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.14, 20), M.collar);
  top.rotation.x = -Math.PI / 2;
  top.position.set(x, y + 0.12, z);
  g.add(top);
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(r, 20), M.dark);
  fundo.rotation.x = -Math.PI / 2;
  fundo.position.set(x, y + 0.004, z);
  fundo.userData.noPlan = true;
  g.add(fundo);
  return [ring, top];
}

// A PEDRA QUADRADA solta (a coisa de uma casa de colar quadrado): um bloco de pedra lavrada gasta, de lado `L`, com as arestas chanfradas e uma
// ou duas quinas lascadas (§247: antes, um cubo liso com quatro tampinhas escuras nas quinas de cima). O meio do grupo é o meio da pedra
export function pedraQuadrada(M: C4Mats, L: number, seed: number) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(blocoGeo(L, L, L, seed), M.stone);
  core.castShadow = true;
  g.add(core);
  return g;
}

// A PEDRA DE ARGOLA (a coisa que pende de um gancho, §247): o bloco chanfrado e, no alto, o GRAMPO de ferro chumbado na pedra (a chapa e os dois
// pés) com a ARGOLA passada nele; a argola fica no plano xy do grupo (o gancho entra nela de frente). A pedra pende 0,1 m abaixo do ponto da
// argola (y 0), como antes: as caixas das salas não mudam. `w, h, d` = o bloco
export function pedraArgola(M: C4Mats, iron: THREE.Material, w: number, h: number, d: number, seed: number) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(blocoGeo(w, h, d, seed), M.stone);
  s.position.y = -0.1 - h / 2;
  s.castShadow = true;
  g.add(s);
  const ferro: THREE.BufferGeometry[] = [];
  // o grampo: a chapa deitada no alto da pedra e os dois pés que entram nela (o chumbo)
  ferro.push(new THREE.BoxGeometry(0.17, 0.022, 0.09).translate(0, -0.089, 0));
  for (const sx of [-1, 1]) ferro.push(new THREE.BoxGeometry(0.03, 0.05, 0.05).translate(sx * 0.07, -0.1, 0));
  // a argola: passa pelo grampo (a metade de baixo entra na chapa)
  ferro.push(new THREE.TorusGeometry(0.062, 0.017, 5, 10).translate(0, -0.045, 0));
  const m = new THREE.Mesh(junta(ferro), iron);
  m.castShadow = true;
  g.add(m);
  return g;
}
const junta = (gs: THREE.BufferGeometry[]) => {
  const n = gs.map((x) => {
    const y = x.index ? x.toNonIndexed() : x;
    for (const k of Object.keys(y.attributes)) if (!['position', 'normal', 'uv'].includes(k)) y.deleteAttribute(k);
    return y;
  });
  const out = mergeGeometries(n)!;
  gs.forEach((x) => x.dispose());
  return out;
};

// ══ AS SUPERFÍCIES EM METROS (cenógrafo, §247) ══
// Toda peça solta (pedras, lascas, blocos caídos, tambores, fustes) usa a mesma régua das paredes: a textura repete a cada `ST` (2,4 m, 128 px).
// Antes, a BoxGeometry e o cilindro levavam o ladrilho inteiro em cada face: numa lasca de 20 cm a cantaria ficava dez vezes menor (ruído) e num
// fuste deitado de 7 m, esticada três vezes.

// uma CAIXA com o UV em metros (cada face pela posição dela no bloco; `seed` desloca o desenho, para duas lascas não serem a mesma)
export function caixaM(w: number, h: number, d: number, seed = 0) {
  const geo = new THREE.BoxGeometry(w, h, d);
  uvMetros(geo, seed);
  return geo;
}
// o UV em metros de qualquer geometria de faces planas (pela normal de cada vértice: a face olha em x, y ou z)
export function uvMetros(geo: THREE.BufferGeometry, seed = 0) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const ou = ((seed * 0.6180339) % 1) * 7;
  const ov = ((seed * 0.4142135) % 1) * 7;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    let u: number;
    let v: number;
    if (ay >= ax && ay >= az) [u, v] = [x, -z];
    else if (ax >= az) [u, v] = [n.getX(i) > 0 ? -z : z, y];
    else [u, v] = [n.getZ(i) > 0 ? x : -x, y];
    uv.setXY(i, u / ST + ou, v / ST + ov);
  }
  uv.needsUpdate = true;
  return geo;
}
// o UV em metros de um CILINDRO (ou cone) de raio médio `r` e comprimento `len`: u ao redor (o ladrilho inteiro dá a volta, para não ter
// costura), v ao longo
export function uvCilindro(geo: THREE.BufferGeometry, r: number, len: number, seed = 0) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const voltas = Math.max(1, Math.round((2 * Math.PI * r) / ST));
  const ov = ((seed * 0.4142135) % 1) * 7;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * voltas, (uv.getY(i) * len) / ST + ov);
  uv.needsUpdate = true;
  return geo;
}
// UM BLOCO CHANFRADO (w × h × d, o meio na origem): as doze arestas com um chanfro de ~3 cm (a luz pega a quina: a pedra se lê como bloco, não
// como caixa), uma ou duas arestas em pé mais lascadas; o UV em metros
export function blocoGeo(w: number, h: number, d: number, seed = 0) {
  const b = Math.min(0.035, Math.min(w, h, d) * 0.1);
  const r = (k: number) => Math.abs(Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
  // (a seção é a planta do bloco, w × d; a extrusão é a altura h, depois de girada: as quinas lascadas ficam nas arestas em pé)
  const hw = w / 2 - b;
  const hh = d / 2 - b;
  // as quinas da seção (as arestas em pé): o chanfro comum, e uma lascada (maior) de vez em quando
  const c = [0, 1, 2, 3].map((k) => (r(k) < 0.3 ? Math.min(hw, hh) * (0.25 + r(k + 9) * 0.2) : b * 0.9));
  const sh = new THREE.Shape();
  sh.moveTo(-hw + c[0], -hh);
  sh.lineTo(hw - c[1], -hh);
  sh.lineTo(hw, -hh + c[1]);
  sh.lineTo(hw, hh - c[2]);
  sh.lineTo(hw - c[2], hh);
  sh.lineTo(-hw + c[3], hh);
  sh.lineTo(-hw, hh - c[3]);
  sh.lineTo(-hw, -hh + c[0]);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 1 });
  geo.translate(0, 0, -(h - 2 * b) / 2);
  geo.rotateX(Math.PI / 2);
  const g2 = geo.index ? geo.toNonIndexed() : geo;
  if (g2 !== geo) geo.dispose();
  g2.computeVertexNormals();
  return uvMetros(g2, seed);
}

// ══ AS PEÇAS DA RUÍNA (cenógrafo, 20/12; DESIGN.md §241): o templo antigo engolido pela caverna. Tudo na pedra lavrada ESCURA (`dressed`) ou na
// rocha: a pedra clara (`stone`) é só das coisas das casas e o tom claro (`collar`) só dos colares. Nada de decoração redonda solta (o tambor é
// coisa de casa), nada pendurado (no capítulo 4, o que pende de um gancho é casa) ══

// UMA PILASTRA encostada na parede (a face da parede em (x, z), virada para nx, nz): a base mais larga, o fuste e o capitel; `quebra` = a
// altura em que ela parou (a parte de cima caiu: o topo fica em degrau). Sem colisão (rente à parede: a sala põe o obstáculo se precisar)
export function pilastra(B: Batch, M: C4Mats, x: number, z: number, nx: number, nz: number, h: number, o: { w?: number; prof?: number; quebra?: number; boxes?: Box[] } = {}) {
  const w = o.w ?? 0.62;
  const pf = o.prof ?? 0.2;
  const along = Math.abs(nz) > 0.5; // (a parede corre em x)
  if (o.boxes) {
    // (a caixa do dado: o fuste inteiro, com a saliência da base; o capitel fica no alto)
    const hw = (w + 0.18) / 2;
    const d = pf + 0.1;
    const [ax0, ax1] = along ? [x - hw, x + hw] : [Math.min(x, x + nx * d), Math.max(x, x + nx * d)];
    const [az0, az1] = along ? [Math.min(z, z + nz * d), Math.max(z, z + nz * d)] : [z - hw, z + hw];
    o.boxes.push({ min: new THREE.Vector3(ax0, 0, az0), max: new THREE.Vector3(ax1, Math.min(h, o.quebra ?? h) + 0.3, az1) });
  }
  const box = (ww: number, hh: number, dd: number, y: number, out: number) => {
    const sx = along ? ww : dd;
    const sz = along ? dd : ww;
    B.stone(sx, hh, sz, M.dressed, x + nx * (out + dd / 2 - 0.01), y + hh / 2, z + nz * (out + dd / 2 - 0.01));
  };
  const top = Math.min(h, o.quebra ?? h);
  box(w + 0.18, 0.32, pf + 0.1, 0, 0); // a base
  box(w + 0.08, 0.1, pf + 0.05, 0.32, 0); // o toro da base
  if (top > 0.6) box(w, top - 0.42 - (top < h ? 0 : 0.38), pf, 0.42, 0); // o fuste
  if (top >= h) {
    box(w + 0.1, 0.14, pf + 0.06, h - 0.38, 0); // o colarinho
    box(w + 0.24, 0.24, pf + 0.14, h - 0.24, 0); // o ábaco
  } else {
    // (quebrada: um toco de fuste mais curto de um lado, a quebra em degrau)
    box(w * 0.55, 0.3, pf, top, 0);
  }
}

// ENTULHO: lascas de pedra lavrada caídas (pequenas, ≤ 0,4 m, giradas, meio enterradas), num retângulo; nunca no caminho (a sala escolhe onde)
export function entulho(B: Batch, mat: THREE.Material, seed: number, x0: number, z0: number, x1: number, z1: number, n: number, y = 0) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let i = 0; i < n; i++) {
    const w = 0.14 + r() * 0.26;
    const h = 0.08 + r() * 0.16;
    const d = 0.12 + r() * 0.22;
    const m = new THREE.Mesh(caixaM(w, h, d, seed + i), mat);
    m.position.set(x0 + r() * (x1 - x0), y + h * 0.3, z0 + r() * (z1 - z0));
    m.rotation.set((r() - 0.5) * 0.5, r() * Math.PI, (r() - 0.5) * 0.5);
    B.add(m);
  }
}

// O TOPO PARTIDO de um muro de cantaria (o pixel art das ruínas: as pedras faltando em DEGRAUS): fiadas de blocos de `fiada` m de altura, de
// x0 a x1 (ou z0 a z1, `eixo`), a partir de `y0`; em cada coluna de blocos o muro acaba numa altura (a função `alto(t)` dá quantas fiadas, t de 0 a
// 1 ao longo do muro). As juntas desencontradas fiada a fiada. Só a malha (a colisão é da sala)
export function topoPartido(B: Batch, mat: THREE.Material, o: { eixo: 'x' | 'z'; a0: number; a1: number; c: number; prof: number; y0: number; fiada?: number; bloco?: number; alto: (t: number) => number }) {
  const f = o.fiada ?? 0.45;
  const b = o.bloco ?? 0.9;
  const L = o.a1 - o.a0;
  const nc = Math.max(1, Math.round(L / (b / 2)));
  const passo = L / nc; // (meias-pedras: a junta desencontra de uma fiada para a outra)
  const altura = Array.from({ length: nc }, (_, i) => Math.max(0, Math.round(o.alto((i + 0.5) / nc))));
  const maxF = Math.max(0, ...altura);
  for (let k = 0; k < maxF; k++) {
    const off = k % 2;
    let i = off ? -1 : 0;
    while (i < nc) {
      const i0 = Math.max(0, i);
      const i1 = Math.min(nc, i + 2);
      // a pedra existe se as duas meias-colunas dela chegam a esta fiada; se só uma chega, meia pedra
      let a = i0;
      let e = i1;
      while (a < e && altura[a] <= k) a++;
      while (e > a && altura[e - 1] <= k) e--;
      if (e > a) {
        const ca = o.a0 + (a + e) / 2 * passo;
        const len = (e - a) * passo - 0.02;
        const y = o.y0 + k * f + f / 2;
        if (o.eixo === 'x') B.stone(len, f - 0.02, o.prof, mat, ca, y, o.c);
        else B.stone(o.prof, f - 0.02, len, mat, o.c, y, ca);
      }
      i += 2;
    }
  }
}

// a lâmina de água deitada (para `superficie`, agua.ts): o uv em metros (x de través, y ao longo)
export function aguaDeitada(x0: number, x1: number, z0: number, z1: number, y: number) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) - z0, p.getX(i));
  return g;
}

// uma POÇA rasa no chão (para `superficie`): uma elipse de borda irregular, deitada, com o uv em metros
export function aguaPoca(x: number, z: number, rx: number, rz: number, y: number, seed: number) {
  const N = 18;
  const pos: number[] = [x, y, z];
  const uv: number[] = [0, 0];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = 0.82 + 0.18 * Math.sin(a * 3 + seed) * Math.cos(a * 2 - seed * 0.7);
    const px = x + Math.cos(a) * rx * k;
    const pz = z + Math.sin(a) * rz * k;
    pos.push(px, y, pz);
    uv.push(px - x, pz - z);
  }
  const idx: number[] = [];
  for (let i = 0; i < N; i++) idx.push(0, 1 + ((i + 1) % N), 1 + i);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// UMA PONTA DE ROCHA que desce do teto (onde a água pinga): só a malha, sem colisão (fica no alto, longe dos arremessos)
export function estalactite(x: number, z: number, topo: number, h: number, seed: number, w = 0.6) {
  return rockMass({ x, y: topo - h / 2 + 0.1, z, w, h, d: w * 0.9, seed, amp: 0.08, round: 0.65, cell: 0.22 });
}

// O TAMBOR de coluna (a coisa redonda): o perfil torneado (as bordas chanfradas, o anel de cima um dedo para dentro: o assento do tambor
// seguinte), na pedra das coisas, o UV em metros (§247: antes, um cilindro liso com a cantaria esticada)
export function tambor(M: C4Mats, r: number, h: number) {
  const g = new THREE.Group();
  const b = 0.035;
  const pf = [
    new THREE.Vector2(0.001, -h / 2),
    new THREE.Vector2(r - b, -h / 2),
    new THREE.Vector2(r, -h / 2 + b),
    new THREE.Vector2(r, h / 2 - 0.1),
    new THREE.Vector2(r - 0.02, h / 2 - 0.08),
    new THREE.Vector2(r - 0.02, h / 2 - b),
    new THREE.Vector2(r - 0.02 - b, h / 2),
    new THREE.Vector2(0.001, h / 2),
  ];
  const geo = new THREE.LatheGeometry(pf, 16);
  const c = new THREE.Mesh(uvCilindro(geo, r, h + 2 * r), M.stone);
  c.castShadow = true;
  g.add(c);
  return g;
}

// ══ AS TEXTURAS DAS COISAS (cenógrafo, §247) ══
const rngK = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
};
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
// um par cor + relevo (128 px = `ST`), desenhado pixel a pixel por `px(x, y) => [r, g, b, altura]`
function texPar(px: (x: number, y: number) => [number, number, number, number]) {
  const S = 128;
  const c = new Uint8ClampedArray(S * S * 4);
  const hb = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const [r, g, b, h] = px(x, y);
      const i = (y * S + x) * 4;
      c[i] = r;
      c[i + 1] = g;
      c[i + 2] = b;
      c[i + 3] = 255;
      hb[i] = hb[i + 1] = hb[i + 2] = Math.round(Math.max(0, Math.min(1, h)) * 255);
      hb[i + 3] = 255;
    }
  const mk = (d: Uint8ClampedArray, srgb: boolean) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    cv.getContext('2d')!.putImageData(new ImageData(d as unknown as Uint8ClampedArray<ArrayBuffer>, S, S), 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestMipmapNearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  return { map: mk(c, true), bump: mk(hb, false) };
}
// ruído de valor periódico (128 px), suave
function ruido(r: () => number, n: number) {
  const g = Array.from({ length: n * n }, () => r());
  const at = (i: number, j: number) => g[((j + n) % n) * n + ((i + n) % n)];
  return (x: number, y: number) => {
    const fx = (x / 128) * n;
    const fy = (y / 128) * n;
    const i = Math.floor(fx);
    const j = Math.floor(fy);
    const u = fx - i;
    const v = fy - j;
    const su = u * u * (3 - 2 * u);
    const sv = v * v * (3 - 2 * v);
    return (at(i, j) * (1 - su) + at(i + 1, j) * su) * (1 - sv) + (at(i, j + 1) * (1 - su) + at(i + 1, j + 1) * su) * sv;
  };
}
// A PEDRA DAS COISAS: a face lavrada e gasta de um bloco claro (o tom das pedras do capítulo, um degrau acima da cantaria). Manchas de tom
// chapadas com o pontilhado ordenado entre elas (o pintor, não o ruído), as marcas do ponteiro em fileiras tortas, os poros, duas ou três
// trincas finas e uns veios mais claros. Sem junta nenhuma
function pedraMat() {
  const r = rngK(4105);
  const larga = ruido(r, 4);
  const media = ruido(r, 9);
  const base: [number, number, number] = [122, 114, 101];
  const H = new Float32Array(128 * 128);
  const K = new Float32Array(128 * 128).fill(1);
  // as marcas do ponteiro: risquinhos curtos em diagonal, em fileiras
  for (let row = 0; row < 128; row += 5) {
    for (let x = (row * 7) % 6; x < 128; x += 4 + Math.floor(r() * 4)) {
      if (r() < 0.45) continue;
      const y = row + Math.floor(r() * 3);
      for (let k = 0; k < 2; k++) {
        const i = ((y + k) & 127) * 128 + ((x + k) & 127);
        K[i] *= 0.9;
        H[i] -= 0.08;
      }
    }
  }
  // os poros e as lascas pequenas
  for (let k = 0; k < 140; k++) {
    const x = Math.floor(r() * 128);
    const y = Math.floor(r() * 128);
    const big = r() < 0.15;
    for (let dy = 0; dy < (big ? 2 : 1); dy++)
      for (let dx = 0; dx < (big ? 2 : 1); dx++) {
        const i = ((y + dy) & 127) * 128 + ((x + dx) & 127);
        K[i] *= 0.74;
        H[i] -= 0.18;
      }
  }
  // as trincas finas (andam e tremem)
  for (let k = 0; k < 3; k++) {
    let x = r() * 128;
    let y = r() * 128;
    const a = r() * Math.PI;
    for (let i = 0; i < 18 + r() * 26; i++) {
      const j = (Math.round(y) & 127) * 128 + (Math.round(x) & 127);
      K[j] *= 0.62;
      H[j] -= 0.3;
      x += Math.cos(a) + (r() - 0.5) * 0.8;
      y += Math.sin(a) + (r() - 0.5) * 0.8;
    }
  }
  // os veios claros (a pedra de outra camada)
  for (let k = 0; k < 2; k++) {
    let y = r() * 128;
    for (let x = 0; x < 128; x++) {
      y += (r() - 0.5) * 0.9 + 0.15;
      if (r() < 0.25) continue;
      const j = (Math.round(y) & 127) * 128 + x;
      K[j] *= 1.12;
    }
  }
  const t = texPar((x, y) => {
    const i = y * 128 + x;
    // o tom em degraus: a mancha larga (outra cor da pedra) e a média (o gasto), quantizadas com o pontilhado
    const m = larga(x, y) * 0.65 + media(x, y) * 0.35;
    const k0 = 0.84 + m * 0.3;
    const q = Math.floor(k0 / 0.055 + BAY4[(y & 3) * 4 + (x & 3)]) * 0.055;
    const k = q * K[i] * (0.98 + r() * 0.04);
    return [base[0] * k, base[1] * k, base[2] * k * 0.98, 0.7 + (m - 0.5) * 0.25 + H[i]];
  });
  const m = new THREE.MeshLambertMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 2.2 });
  return m;
}
// A MADEIRA DA OBRA: tábuas velhas de pinho escuro, o veio em fios ondulados, um nó aqui e ali, as bordas das tábuas mais escuras (a terra e a
// mão), a cal que respingou. `vertical`: o veio ao longo de v (postes)
function madeiraMat(vertical: boolean) {
  const r = rngK(vertical ? 4207 : 4206);
  const tons: [number, number, number][] = [[78, 60, 44], [70, 53, 38], [86, 66, 47], [64, 49, 36]];
  const larg = 16; // (a tábua: 16 px = 0,3 m)
  const nos = Array.from({ length: 5 }, () => ({ x: r() * 128, y: r() * 128, r: 1.5 + r() * 2 }));
  const fase = Array.from({ length: 8 }, () => r() * 6);
  const t = texPar((x0, y0) => {
    // (u ao longo do veio, w de través)
    const [u, w] = vertical ? [y0, x0] : [x0, y0];
    const tab = Math.floor(w / larg);
    const ww = w % larg;
    const c = tons[tab % tons.length];
    let k = 1;
    // o veio: fios que ondulam ao longo da tábua
    const v = Math.sin((ww + 2.2 * Math.sin(u * 0.07 + fase[tab % 8])) * 1.4 + fase[(tab + 3) % 8]);
    if (v > 0.72) k *= 0.82;
    else if (v < -0.85) k *= 1.08;
    // os nós
    for (const n of nos) {
      const dx = (vertical ? x0 : x0) - n.x;
      const dy = y0 - n.y;
      const d = Math.hypot(dx, dy * 0.6);
      if (d < n.r) k *= 0.62;
      else if (d < n.r + 1.2) k *= 0.85;
    }
    let h = 0.65 + (v > 0.72 ? -0.06 : 0);
    // a borda da tábua (a fresta entre uma e outra)
    if (ww === 0) {
      k *= 0.45;
      h = 0.2;
    } else if (ww === 1 || ww === larg - 1) k *= 0.82;
    // a ponta da tábua (cada uma termina num lugar)
    if ((u + tab * 37) % 96 === 0) {
      k *= 0.5;
      h = 0.25;
    }
    k *= 0.96 + r() * 0.06;
    const q = Math.floor(k / 0.06 + BAY4[(y0 & 3) * 4 + (x0 & 3)]) * 0.06;
    return [c[0] * q, c[1] * q, c[2] * q, h];
  });
  return new THREE.MeshLambertMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.6 });
}
