// A GANGORRA (docs/cap2/puzzles.md §1.2 e §1.5; DESIGN.md §131): uma calha de pedra num eixo, entre dois braseiros, com óleo dentro. Serve às
// salas 6 (As Gangorras) e 16 (O Fio Pesado). A regra é uma só e não muda no capítulo:
//  - a ponta mais PESADA desce; o óleo escorre para a ponta BAIXA e o fogo desce com ele (é a canaleta do Fio de Fogo, com o sentido que vira);
//  - vazia ou IGUAL, FICA como está (as pontas descansam em batentes: é a diferença para a balança, que tem o eixo em cima e volta ao meio). O
//    IGUAL talhado nas bochechas do eixo acende enquanto ela segura sozinha, como o da roda no Contrapeso;
//  - a que PENDE tem uma pedra PEQUENA (1) presa numa ponta: o dado de Peso (2) na outra a vira, e recolhido ela volta;
//  - a Casa NÃO PESA GENTE; o dado só pesa com a face 2 e parado (com outra face, «Leve demais»); perto do eixo (`morto`) ele não vira nada;
//  - virar leva `vira` s (a calha bate no batente: `heavyDrag`) e o óleo leva `oleo` s para escorrer até a ponta nova. Só então ela está
//    ASSENTADA e carrega fogo. Cada calha tem UMA carga de óleo (a sala decide, com `spend`, quando ela se gasta).
// O fogo: a sala põe a calha na `FireGrid` como uma aresta (`edge`), cujas pontas `a`/`b` a sala acerta a cada quadro pelo sentido assentado
// (`low()`); o desenho da queima (`edge.vis`) corre da ponta alta para a baixa.
// Coordenadas LOCAIS da sala; a calha vai da ponta `a` (perto do braseiro `ia`) à ponta `b` (perto do `ib`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lambert, type Kit } from './kit';
import { burntTexture, type GridEdge } from './firegrid';
import { smokePoints } from './fx';
import type { Batch, PesoMats } from './peso';
import type { Ctx, Rect } from './types';
import type { Inscription } from './inscription';
import { T } from '../i18n';
import { DURO } from './plan'; // (L2, DESIGN.md §159: com as leis novas, sem «Leve demais»)

export interface GangorraOpts {
  a: [number, number]; // o centro do braseiro da ponta a (x, z)
  b: [number, number];
  ia: number; // as casas da grade (para a FireGrid)
  ib: number;
  tipo: 'IGUAL' | 'PENDE';
  baixa: number; // a casa da ponta que começa BAIXA (na que pende, a da pedra)
  folga: number; // do centro do braseiro à ponta da calha
  largura: number;
  eixo: number; // a altura do eixo
  ponta: number; // quanto a ponta sobe ou desce do meio (m)
  morto: number; // a meia zona do eixo em que o dado não vira nada
  vira: number; // s, de um batente ao outro
  oleo: number; // s, o óleo de uma ponta à outra
  seed?: number;
  statics?: Batch; // (a arte) o lote em que entra a estrutura parada (o pé, as bochechas, o eixo, os batentes); a sala o marca fora da colisão
}
export interface Gangorra {
  readonly o: GangorraOpts;
  readonly edge: GridEdge;
  readonly tau: number; // -1 = a ponta a embaixo .. +1 = a ponta b embaixo
  low(): number | null; // a casa da ponta baixa, se ela está ASSENTADA (no batente e com o óleo já lá); senão null
  moved(): boolean; // já saiu do sentido em que começou
  dieOn(): boolean; // o dado (qualquer face) parado nela
  top(x: number, z: number): number | null; // o alto da calha nesse ponto (o chão do dado), ou null fora dela
  rects(): Rect[];
  update(dt: number, t: number, quiet: boolean): void;
  spend(node: number): void; // a poça da ponta `node` queima ali (o fogo não sobe) e a calha fica gasta
  reset(): void; // (o escuro: volta ao começo na hora, óleo novo)
  force(baixa: number): void; // (salvamento: a sala resolvida)
  aimPoint(side: number): THREE.Vector3; // (testes) um ponto em cima da calha, a meio caminho entre o eixo e a ponta da casa `side`
}

const BEAM_H = 0.16;

// ── A ARTE (cenógrafo, DESIGN.md §131.1) ─────────────────────────────────────────────────────────────────────────────────────────────────
// O vocabulário do capítulo (as bandejas da balança, §127.1): o que se move é ESCURO com a BORDA CLARA, o que pesa é a PEDRA AFERIDA (lisa e
// clara). A calha: o corpo de pedra escura, as duas bordas de pedra aferida (de longe, duas linhas claras que mostram a inclinação), o sulco
// escuro com os chevrons claros e grossos para a ponta baixa, e o ÓLEO, que enche a ponta baixa até a borda (por cima das bordas claras: a ponta
// baixa é a ponta ESCURA, de qualquer lado e de longe). A estrutura parada (o pé, as bochechas com a capa, o eixo, os batentes com a chapa de
// ferro batida) é escura e vai para o lote da sala (`statics`). Embaixo, a mancha do óleo que pingou das duas pontas (a calha virou muitas vezes).
// A POÇA QUE QUEIMA («o fogo parou aqui»): a poça pega num clarão baixo e largo com a luz, vira carvão, e a BRASA fica na borda de cima da poça
// (a linha onde o fogo parou) por uns segundos, com a fumaça subindo dali. O resto da calha fica LIMPO: o fogo não subiu (escurecer o sulco
// inteiro dizia o contrário, que o fogo tinha passado por ela).
const PALE = 0xa2aca4; // a pedra aferida (a dos pesos da balança, um tom abaixo: a 0,5 m, a tocha a estourava)
type Cv = [HTMLCanvasElement, CanvasRenderingContext2D];
function cv(w: number, h: number): Cv {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}
function tx(c: HTMLCanvasElement, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = repeat ? THREE.NearestMipmapNearestFilter : THREE.NearestFilter;
  t.generateMipmaps = repeat;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return s / 4294967296;
  };
}
// o sulco da calha: a pedra LIMPA (o óleo escorreu dali), clara, com os chevrons talhados e escuros, grossos (2 px, de borda a borda), para +x;
// 40 cm por ladrilho. É o contrário da canaleta fixa (o sulco escuro, sempre com óleo): na calha, a parte alta fica clara e a ponta baixa
// PRETA de óleo, e de longe se vê qual é a ponta baixa (uma barra clara com uma ponta escura)
let grooveC: HTMLCanvasElement | null = null;
function calhaGroove() {
  if (!grooveC) {
    const r = rnd(4401);
    const [c, g] = cv(32, 16);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 32; x++) {
        const v = r();
        // (um cinza MÉDIO: mais claro, a luz do braseiro aceso ao lado o pintava de laranja e a calha que não queimou lia como queimada)
        g.fillStyle = y === 0 || y === 15 ? '#2e2b28' : y === 1 || y === 14 ? '#46433f' : v < 0.08 ? '#55524d' : v < 0.85 ? '#66635d' : '#706d66';
        g.fillRect(x, y, 1, 1);
      }
    for (let k = 0; k < 6; k++) {
      g.fillStyle = '#26201c';
      g.fillRect(9 + k, 2 + k, 3, 1);
      g.fillRect(9 + k, 13 - k, 3, 1);
      g.fillStyle = '#86837c'; // (a quina de baixo do talho pega a luz)
      g.fillRect(12 + k, 2 + k, 1, 1);
      g.fillRect(12 + k, 13 - k, 1, 1);
    }
    grooveC = c;
  }
  return tx(grooveC, true);
}
// o óleo: preto-castanho, liso, com o fio claro do reflexo (o brilho de verdade vem da luz: Phong)
let oilT: THREE.CanvasTexture | null = null;
function oilTexture() {
  if (oilT) return oilT;
  const r = rnd(4411);
  const [c, g] = cv(32, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 32; x++) {
      const v = r();
      // (a borda de cima, a do eixo, é recortada: o óleo acaba numa franja, não numa régua)
      const edge = x < 2 + ((y * 7) % 3);
      g.fillStyle = edge ? (v < 0.5 ? '#1c140e' : '#140e0a') : v < 0.1 ? '#18110c' : '#0e0907';
      g.fillRect(x, y, 1, 1);
    }
  // (o reflexo é FRIO: um fio laranja no óleo, debaixo da tocha, lia como brasa, que é a marca de «acendível», peso.ts)
  g.fillStyle = '#7e8a94';
  g.fillRect(8, 5, 14, 1);
  g.fillRect(12, 6, 5, 1);
  g.fillStyle = '#3a4248';
  g.fillRect(20, 10, 7, 1);
  oilT = tx(c);
  return oilT;
}
// o carvão da poça que queimou: preto, com cinza clara em pontos (o que sobra do óleo)
let scorchT: THREE.CanvasTexture | null = null;
function scorchTexture() {
  if (scorchT) return scorchT;
  const r = rnd(4423);
  const [c, g] = cv(32, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 32; x++) {
      const v = r();
      g.fillStyle = v < 0.05 ? '#6a625a' : v < 0.14 ? '#3c3632' : v < 0.5 ? '#0c0908' : '#070505';
      g.fillRect(x, y, 1, 1);
    }
  scorchT = tx(c);
  return scorchT;
}
// a BRASA da poça que queimou: na borda de cima (u = 0, a do eixo), uma linha cheia e torta; para a ponta, pontos esparsos (luz somada)
let emberT: THREE.CanvasTexture | null = null;
function emberTexture() {
  if (emberT) return emberT;
  const r = rnd(4447);
  const [c, g] = cv(32, 16);
  g.fillStyle = '#000000';
  g.fillRect(0, 0, 32, 16);
  let x = 2;
  for (let y = 0; y < 16; y++) {
    if (r() < 0.4) x = Math.max(1, Math.min(4, x + (r() < 0.5 ? -1 : 1)));
    g.fillStyle = '#ff7a2a';
    g.fillRect(x - 1, y, 4, 1);
    g.fillStyle = '#ffd070';
    g.fillRect(x, y, 2, 1);
  }
  for (let i = 0; i < 22; i++) {
    const px = 5 + Math.floor(r() * r() * 26);
    g.fillStyle = r() < 0.3 ? '#ffb048' : '#a8441a';
    g.fillRect(px, Math.floor(r() * 16), 1, 1);
  }
  emberT = tx(c);
  return emberT;
}
// a mancha do óleo no chão, embaixo da calha: comprida, rala no meio e mais escura nas duas pontas, onde pinga (alfa)
let stainM: THREE.MeshBasicMaterial | null = null;
function stainMat() {
  if (stainM) return stainM;
  const r = rnd(4463);
  const W = 64;
  const H = 16;
  const [c, g] = cv(W, H);
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W - 0.5;
      const v = (y + 0.5) / H - 0.5;
      const d = Math.hypot(u / 0.5, v / 0.5);
      const ends = Math.exp(-((Math.abs(u) - 0.4) ** 2) / 0.006) * Math.max(0, 1 - Math.abs(v) * 2.4);
      const k = Math.max(0, Math.min(1, (1 - d) * 1.4)) * 0.45 + ends * 0.5 + (r() - 0.5) * 0.08;
      const o = (y * W + x) * 4;
      img.data[o] = 10;
      img.data[o + 1] = 8;
      img.data[o + 2] = 6;
      img.data[o + 3] = Math.round(Math.max(0, Math.min(0.8, k)) * 255);
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  stainM = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  return stainM;
}
const mats = new WeakMap<PesoMats, { body: THREE.MeshLambertMaterial; foot: THREE.MeshLambertMaterial; pale: THREE.MeshLambertMaterial }>();
function calhaMats(M: PesoMats) {
  let m = mats.get(M);
  if (!m) {
    const body = M.dressed.clone();
    body.color.setHex(0x6a6864); // (a pedra escura: o que se move é escuro, a borda clara)
    const foot = M.dressed.clone();
    foot.color.setHex(0x7a7672);
    m = { body, foot, pale: lambert(null, PALE) };
    mats.set(M, m);
  }
  return m;
}
const piece = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => geo.translate(x, y, z);
// uma malha só com várias caixas do mesmo material (as peças que andam juntas: um desenho por material)
function merged(geos: THREE.BufferGeometry[], mat: THREE.Material) {
  const list = geos.map((g) => {
    let gg = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k);
    if (!gg.attributes.uv) gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2));
    return gg;
  });
  const out = new THREE.Mesh(mergeGeometries(list)!, mat);
  list.forEach((g) => g.dispose());
  return out;
}

export function makeGangorra(kit: Kit, ctx: Ctx, M: PesoMats, o: GangorraOpts): Gangorra {
  const [ax, az] = o.a;
  const [bx, bz] = o.b;
  const D = Math.hypot(bx - ax, bz - az);
  const ux = (bx - ax) / D;
  const uz = (bz - az) / D;
  const L = D - 2 * o.folga;
  const H = L / 2;
  const mx = (ax + bx) / 2;
  const mz = (az + bz) / 2;
  const W = o.largura;
  const theta = Math.asin(o.ponta / H);
  const sideOf = (node: number) => (node === o.ia ? -1 : 1);
  const tau0 = sideOf(o.baixa);
  // local da calha: s ao longo (de a para b), t de lado
  const sOf = (x: number, z: number) => (x - mx) * ux + (z - mz) * uz;
  const tOf = (x: number, z: number) => -(x - mx) * uz + (z - mz) * ux;
  const CM = calhaMats(M);

  // ── o desenho: a estrutura parada (o pé, as bochechas, o eixo, os batentes), a calha (vira), a pedra presa (na que pende) ──
  const G0 = new THREE.Group();
  G0.position.set(mx, 0, mz);
  G0.rotation.y = Math.atan2(-uz, ux); // (o x local aponta de a para b)
  kit.group.add(G0);
  const tag = (m: THREE.Mesh) => {
    // (a calha e as peças dela andam: a colisão é da sala, pelos `rects` em pedaços e pelo chão do dado `top`, DESIGN.md §124)
    m.userData.noCollide = true;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  // a estrutura parada: com `statics`, entra no lote da sala (a sala a marca fora da colisão: ela fica dentro dos `rects` e embaixo do `top`
  // da calha); sem, fica no grupo da gangorra, peça por peça
  const S = new THREE.Group();
  S.position.copy(G0.position);
  S.rotation.copy(G0.rotation);
  const fixed = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => S.add(tag(new THREE.Mesh(piece(geo, x, y, z), mat)));
  // o pé: a laje de pedra lavrada em que as bochechas assentam
  fixed(new THREE.BoxGeometry(0.56, 0.05, W + 0.46), CM.foot, 0, 0.025, 0);
  const cheekH = o.eixo + 0.14;
  for (const sz of [-1, 1]) {
    fixed(new THREE.BoxGeometry(0.42, cheekH, 0.12), M.dressed, 0, cheekH / 2, sz * (W / 2 + 0.08));
    // a capa da bochecha (um dedo mais larga) e a porca na ponta do eixo (a face de fora é do IGUAL: nada de chapa por cima dele)
    fixed(new THREE.BoxGeometry(0.46, 0.04, 0.15), CM.foot, 0, cheekH + 0.02, sz * (W / 2 + 0.08));
    fixed(new THREE.BoxGeometry(0.06, 0.06, 0.03), M.iron, 0, o.eixo, sz * (W / 2 + 0.14 + 0.03));
  }
  fixed(new THREE.CylinderGeometry(0.045, 0.045, W + 0.3, 8).rotateX(Math.PI / 2), M.iron, 0, o.eixo, 0);
  // os batentes: dois tocos de pedra escura embaixo das pontas (é neles que ela descansa: por isso fica), com a chapa de ferro batida em cima
  for (const sx of [-1, 1]) {
    const hh = o.eixo - o.ponta - 0.02;
    fixed(new THREE.BoxGeometry(0.2, hh - 0.015, W * 0.7), CM.body, sx * (H - 0.18), (hh - 0.015) / 2, 0);
    fixed(new THREE.BoxGeometry(0.22, 0.015, W * 0.7 + 0.02), M.ironDark, sx * (H - 0.18), hh - 0.0075, 0);
  }
  if (o.statics) o.statics.addGroup(S);
  else kit.group.add(S);
  // a mancha do óleo no chão, embaixo da calha (as duas pontas pingaram: a calha virou muitas vezes); juntada às outras no `kit.bake`
  {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(L + 0.5, W + 0.5).rotateX(-Math.PI / 2), stainMat());
    st.position.set(mx, 0.004, mz);
    st.rotation.y = G0.rotation.y;
    st.renderOrder = 1;
    st.userData.merge = true;
    st.userData.noShadow = true;
    kit.group.add(st);
  }
  const GB = new THREE.Group();
  GB.position.set(0, o.eixo, 0);
  G0.add(GB);
  // o corpo (pedra escura) e as duas bordas (pedra aferida): duas malhas
  const beam = tag(new THREE.Mesh(new THREE.BoxGeometry(L, BEAM_H, W).translate(0, BEAM_H / 2, 0), CM.body));
  GB.add(beam);
  kit.surfaces.push(beam); // (a mira do posicionar)
  const lips = tag(merged([-1, 1].map((sz) => new THREE.BoxGeometry(L, 0.05, 0.06).translate(0, BEAM_H + 0.025, sz * (W / 2 - 0.03))), CM.pale));
  GB.add(lips);
  kit.surfaces.push(lips);
  const gt = calhaGroove();
  const grooveMat = new THREE.MeshLambertMaterial({ map: gt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
  const groove = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.08, W - 0.12).rotateX(-Math.PI / 2), grooveMat);
  groove.position.set(0, BEAM_H + 0.004, 0);
  GB.add(groove);
  // o óleo: enche a ponta baixa até a borda, por cima das bordas claras (anda de uma ponta à outra quando a calha vira)
  const OIL = Math.min(0.62, L * 0.36);
  const oilMat = new THREE.MeshPhongMaterial({ map: oilTexture(), color: 0xffffff, specular: 0x34404a, shininess: 60, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });
  const oilM = new THREE.Mesh(new THREE.PlaneGeometry(OIL, W).rotateX(-Math.PI / 2), oilMat);
  GB.add(oilM);
  // a brasa da poça que queimou (luz somada, por cima do carvão)
  const emberMat = new THREE.MeshBasicMaterial({ map: emberTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -7 });
  const ember = new THREE.Mesh(new THREE.PlaneGeometry(OIL, W - 0.04).rotateX(-Math.PI / 2), emberMat);
  ember.position.y = 0.002;
  ember.visible = false;
  oilM.add(ember);
  // a queima: o sulco escurece da ponta alta para a baixa, com a frente de fogo e a luz andando (como `makeFloorChannel`); por cima do óleo e
  // na altura das bordas (do chão, um sulco no fundo da calha não se via)
  const bt = burntTexture().clone();
  bt.needsUpdate = true;
  bt.repeat.set((L - 0.08) / 0.32, 1);
  const burnMat = new THREE.MeshBasicMaterial({ map: bt, fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 });
  const burnGeo = new THREE.PlaneGeometry(1, W - 0.2).rotateX(-Math.PI / 2);
  burnGeo.translate(0.5, 0, 0);
  const burn = new THREE.Mesh(burnGeo, burnMat);
  burn.visible = false;
  GB.add(burn);
  const front = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  front.scale.set(0.42, 0.36, 1);
  front.center.set(0.5, 0);
  front.visible = false;
  kit.group.add(front);
  const lamp = kit.light(mx, 0.6, mz, 0xff7a2e, 0);
  // a pedra presa (só na que pende): um PEQUENO de pedra aferida, lisa e clara, numa SAPATA de ferro chumbada no fundo da calha, com as orelhas
  // dos lados (a face de frente fica lisa: uma cinta no meio a fazia ler como duas pedrinhas, §127.1)
  if (o.tipo === 'PENDE') {
    const ps = sideOf(o.baixa) * (H - 0.24);
    const peb = tag(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.3).translate(ps, BEAM_H + 0.035 + 0.13, 0), CM.pale));
    GB.add(peb);
    const iron: THREE.BufferGeometry[] = [new THREE.BoxGeometry(0.34, 0.035, 0.34).translate(ps, BEAM_H + 0.0175, 0)];
    for (const sz of [-1, 1]) iron.push(new THREE.BoxGeometry(0.06, 0.09, 0.03).translate(ps, BEAM_H + 0.07, sz * 0.165)); // (as orelhas, sobre as bordas)
    for (const sx of [-1, 1]) iron.push(new THREE.BoxGeometry(0.035, 0.03, 0.035).translate(ps + sx * 0.14, BEAM_H + 0.05, 0)); // (os chumbadores)
    GB.add(tag(merged(iron, M.ironDark)));
  }
  // o IGUAL nas bochechas (as duas faces de fora), na que é IGUAL
  const iguais: Inscription[] = [];
  if (o.tipo === 'IGUAL') {
    for (const sz of [-1, 1]) {
      const nxw = -uz * sz;
      const nzw = ux * sz;
      const off = W / 2 + 0.14 + 0.005;
      iguais.push(kit.inscribe({ words: ['igual'], x: mx + nxw * off, y: o.eixo * 0.55, z: mz + nzw * off, nx: nxw, nz: nzw, size: 0.2, age: 0.25, seed: (o.seed ?? 600) + (sz > 0 ? 1 : 0) }));
    }
  }
  // a chama que queima a poça na ponta (o fogo chegou por baixo e não sobe): baixa e LARGA, da largura da calha (um fogo de poça, não de tocha)
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  flare.center.set(0.5, 0);
  flare.visible = false;
  kit.group.add(flare);
  let smoke: THREE.Points | null = null; // (a fumaça da poça queimada: feita na 1ª vez)

  // ── o estado ──
  let tau = tau0;
  let oil = tau0; // onde está o óleo (-1 na ponta a, +1 na b)
  let started = false; // (já virou alguma vez desde o começo: o IGUAL acende quando ela segura sozinha)
  let spent = false;
  let flareT = -1;
  let flareSide = 1;
  let runSide = 0; // a ponta baixa da queima que está correndo (fixa durante a corrida)
  let glow = 0;
  let told = false;
  const topAt = (s: number) => o.eixo + BEAM_H - (tau * s * o.ponta) / H;
  const dieS = () => sOf(ctx.die.pos.x, ctx.die.pos.z);
  const on = () => {
    const d = ctx.die;
    if (d.state !== 'rest' && d.state !== 'placing') return false;
    const s = sOf(d.pos.x, d.pos.z);
    const t = tOf(d.pos.x, d.pos.z);
    return Math.abs(s) <= H + 0.06 && Math.abs(t) <= W / 2 + 0.14 && d.pos.y < topAt(s) + d.R + 0.2;
  };
  const edge: GridEdge = { a: o.baixa === o.ia ? o.ib : o.ia, b: o.baixa, vis: undefined };
  const worldAt = (s: number, y: number, out: THREE.Vector3) => out.set(mx + ux * s, y, mz + uz * s);
  const tmp = new THREE.Vector3();
  edge.vis = {
    set(k, burnt) {
      if (k > 0.001 && !runSide) runSide = sideOf(edge.b);
      const sgn = runSide || 1;
      const len = (L - 0.08) * Math.max(0.0001, k);
      burn.visible = k > 0.001;
      burn.scale.set(len, 1, 1);
      // (da ponta alta para a baixa: a ponta alta é -sgn·H)
      burn.position.set(-sgn * (H - 0.04), BEAM_H + 0.054, 0);
      burn.rotation.y = sgn > 0 ? 0 : Math.PI;
      burnMat.color.setScalar(burnt ? 0.7 : 1);
      front.visible = k > 0.001 && k < 1;
      const s = -sgn * (H - 0.04) + sgn * len;
      worldAt(s, topAt(s) + 0.02, front.position);
      front.material.map = kit.frame(performance.now() / 110);
      worldAt(s, topAt(s) + 0.45, tmp);
      lamp.pos.copy(tmp);
      lamp.intensity = front.visible ? 16 : 0;
      if (k <= 0.001) runSide = 0;
    },
  };
  let charred = false; // (a poça queimou: carvão no lugar do óleo)
  const setVisual = () => {
    GB.rotation.z = -tau * theta;
    const dir = tau >= 0 ? 1 : -1;
    gt.repeat.set((dir * (L - 0.08)) / 0.4, 1);
    const so = oil * (H - 0.04 - OIL / 2);
    oilM.position.set(so, BEAM_H + 0.052, 0);
    if (oilMat.map !== (charred ? scorchTexture() : oilTexture())) {
      oilMat.map = charred ? scorchTexture() : oilTexture();
      oilMat.specular.setHex(charred ? 0x000000 : 0x34404a);
      oilMat.needsUpdate = true;
    }
    oilMat.color.setScalar(spent && !charred ? 0.55 : 1);
  };
  setVisual();
  const self: Gangorra = {
    o,
    edge,
    get tau() {
      return tau;
    },
    low: () => (Math.abs(tau) === 1 && oil === tau ? (tau > 0 ? o.ib : o.ia) : null),
    moved: () => started,
    dieOn: () => on(),
    top(x, z) {
      const s = sOf(x, z);
      if (Math.abs(s) > H + 0.05 || Math.abs(tOf(x, z)) > W / 2 + 0.12) return null;
      return topAt(Math.max(-H, Math.min(H, s)));
    },
    rects() {
      const out: Rect[] = [];
      const n = Math.max(2, Math.ceil(L / 0.3));
      for (let k = 0; k <= n; k++) {
        const s = -H + (L * k) / n;
        const x = mx + ux * s;
        const z = mz + uz * s;
        out.push([x - 0.24, z - 0.24, x + 0.24, z + 0.24, 0.75]);
      }
      return out;
    },
    update(dt, t, quiet) {
      // o que pesa em cada ponta: a pedra presa e o dado de Peso parado (fora da zona do eixo)
      let ma = o.tipo === 'PENDE' && sideOf(o.baixa) < 0 ? 1 : 0;
      let mb = o.tipo === 'PENDE' && sideOf(o.baixa) > 0 ? 1 : 0;
      const here = on() && ctx.die.state === 'rest';
      if (here && ctx.die.face === 2) {
        const s = dieS();
        if (s < -o.morto) ma += 2;
        else if (s > o.morto) mb += 2;
      }
      if (here && ctx.die.face !== 2 && !told && !quiet) {
        told = true;
        if (!DURO) ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado vira a calha.', 'Only the heavy die tips the trough.', 'Solo el dado pesado inclina la canaleta.'), '#d9a066');
      }
      if (!here) told = false;
      // para onde ela vai: o mais pesado desce; IGUAL, fica (no meio do caminho, cai para o lado em que já está inclinada)
      const want = mb > ma ? 1 : ma > mb ? -1 : tau > 0 ? 1 : tau < 0 ? -1 : 0;
      const prev = tau;
      if (want !== 0 && tau !== want) {
        tau = want > 0 ? Math.min(1, tau + (2 * dt) / o.vira) : Math.max(-1, tau - (2 * dt) / o.vira);
        // (som, DESIGN.md §180) a pedra raspa no eixo quando ela sai do batente e bate seco no outro (era a pedra arrastando inteira, 2,6 s,
        // tocada só no fim)
        if (Math.abs(prev) === 1 && Math.abs(tau) < 1) ctx.sfx('troughTip');
        if (Math.abs(tau) === 1 && Math.abs(prev) < 1) ctx.sfx('troughStop'); // (bate no batente)
      }
      if (tau !== tau0) started = true;
      // o óleo só escorre com a calha no batente
      if (Math.abs(tau) === 1 && oil !== tau) oil = tau > 0 ? Math.min(1, oil + (2 * dt) / o.oleo) : Math.max(-1, oil - (2 * dt) / o.oleo);
      // o dado parado nela anda com ela
      if (here) ctx.die.pos.y = topAt(Math.max(-H, Math.min(H, dieS()))) + ctx.die.R;
      // o IGUAL acende enquanto ela segura sozinha, virada
      const hold = o.tipo === 'IGUAL' && started && Math.abs(tau) === 1 && !(here && ctx.die.face === 2);
      glow += ((hold ? 1 : 0) - glow) * Math.min(1, dt * 3);
      for (const ins of iguais) for (const p of ins.panels) p.fire = glow;
      // a poça queimando na ponta: o clarão (1,2 s, com a luz), a brasa na borda de cima da poça (a linha onde o fogo parou) e a fumaça
      if (flareT >= 0) {
        flareT += dt;
        const k = flareT < 0.15 ? flareT / 0.15 : Math.max(0, 1 - (flareT - 0.15) / 1.05);
        flare.visible = k > 0.02;
        const s = flareSide * (H - 0.04 - OIL / 2);
        worldAt(s, topAt(s) + 0.05, flare.position);
        flare.scale.set(0.95 * k + 0.05, 0.5 * k + 0.05, 1); // (baixa e larga: um fogo de poça, que não se confunde com a chama alta do braseiro)
        flare.material.map = kit.frame(t * 10 + mx);
        // a brasa: acende com o clarão e se apaga devagar, tremendo (6 s)
        const e = flareT < 0.25 ? flareT / 0.25 : Math.max(0, 1 - (flareT - 0.25) / 5.75);
        ember.visible = e > 0.01;
        emberMat.opacity = e * (0.75 + 0.25 * Math.sin(t * 9 + mx * 3) * Math.sin(t * 5.3));
        worldAt(s, topAt(s) + 0.4, lamp.pos);
        lamp.intensity = 24 * k + 3.5 * e;
        if (smoke) {
          smoke.visible = flareT > 0.3 && flareT < 6;
          (smoke.material as THREE.ShaderMaterial).uniforms.uK.value = Math.min(1, (flareT - 0.3) * 2) * Math.max(0, 1 - (flareT - 2.5) / 3.5);
        }
        if (flareT > 6) {
          flareT = -1;
          flare.visible = false;
          ember.visible = false;
          lamp.intensity = 0;
          if (smoke) smoke.visible = false;
        }
      }
      setVisual();
    },
    spend(node) {
      if (spent) return;
      spent = true;
      flareSide = sideOf(node);
      // (só há o que queimar se o óleo está daquele lado: a poça da ponta baixa)
      if (Math.sign(oil) === flareSide) {
        flareT = 0;
        charred = true;
        // a brasa fica na borda de cima da poça (u = 0 da textura, do lado do eixo)
        ember.scale.x = flareSide > 0 ? 1 : -1;
        const sp = flareSide * (H - 0.04 - OIL / 2);
        if (!smoke) {
          const wp = worldAt(sp, topAt(sp) + 0.1, new THREE.Vector3());
          smoke = smokePoints(kit.group, [{ x: wp.x, y: wp.y, z: wp.z, nx: 0, nz: 0 }], 6);
          smoke.userData.noCollide = true;
        }
        smoke.visible = false;
      }
      setVisual();
    },
    reset() {
      tau = oil = tau0;
      started = false;
      spent = false;
      charred = false;
      flareT = -1;
      flare.visible = false;
      ember.visible = false;
      lamp.intensity = 0;
      if (smoke) smoke.visible = false;
      runSide = 0;
      glow = 0;
      edge.a = o.baixa === o.ia ? o.ib : o.ia;
      edge.b = o.baixa;
      edge.vis!.set(0, false);
      setVisual();
    },
    force(baixa) {
      tau = oil = sideOf(baixa);
      started = tau !== tau0;
      setVisual();
    },
    aimPoint(side) {
      const sgn = sideOf(side);
      const s = sgn * (o.morto + (H - o.morto) / 2);
      return worldAt(s, topAt(s), new THREE.Vector3());
    },
  };
  return self;
}

