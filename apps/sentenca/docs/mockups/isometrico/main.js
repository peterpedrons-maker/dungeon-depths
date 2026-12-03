// MOCKUP ISOMÉTRICO v2: a praça de uma cidade dos Contáveis no auge (docs/mundo/MUNDO.md), ao ar livre, no alto de um morro, no fim da tarde.
// No centro a praça de lance (mesa de pedra, o dado); em volta, casas de teto plano com a abertura para o céu (§28); a lei talhada em ouro
// (verdade), os boatos a giz no muro da sombra; um elevador de contrapeso que leva ao telhado; a Casa ao longe, um cubo escuro no horizonte.
// Os Contáveis vivem: escrevem, talham, lançam, carregam água, olham o céu. No fim cai a Noite das Constelações. Só um estudo visual.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brickTexture, floorTexture, slabTexture, woodTexture, phraseTexture, writingTexture, starTexture, setLexicon, dieFace, glyphsOf, drawGlyph, canvas, toTexture, rng } from './tex.js';
import { loadScribe } from './rig.js';
import { makeFigure } from './npc.js';
import { Sound, toWav } from './audio.js';

const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto');
const CAM_AT = Q.get('camat')?.split(',').map(Number); // (depuração) a câmera fixa num ponto
const PIX_H = Number(Q.get('pix') ?? 240); // a altura da imagem interna (pixels de verdade)
let VIEW_H = Number(Q.get('view') ?? 12); // quantos metros cabem na altura da tela

setLexicon(await (await fetch('../../../src/story/lexicon.json')).json());

// ── renderizador, alvos de baixa resolução ──
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = false;
document.body.appendChild(renderer.domElement);
let W = 400, H = PIX_H;
const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType });
rt.depthTexture = new THREE.DepthTexture(W, H);
const rtPost = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

const scene = new THREE.Scene();
const FOG_DAY = new THREE.Color('#e4b490'), FOG_NIGHT = new THREE.Color('#1c2438');
const FOG = FOG_DAY.clone();
scene.fog = new THREE.Fog(FOG, 50, 95);

// câmera: ortográfica, guinada de 45°, mergulho de 35° (a vista de Diablo)
const YAW = THREE.MathUtils.degToRad(45);
const PITCH = THREE.MathUtils.degToRad(35);
const CAM_D = 40;
const camDir = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));
const NEAR = 1, FAR = 120;
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, NEAR, FAR);
// coordenadas da tela no chão: u = para a direita da tela, v = para o fundo (noroeste)
const toU = (x, z) => (x - z) * Math.SQRT1_2;
const toV = (x, z) => -(x + z) * Math.SQRT1_2;

// ── luz: sol baixo e quente do sudoeste (sombras compridas), céu de preenchimento; de noite o mesmo sol vira a luz fria das estrelas ──
const hemi = new THREE.HemisphereLight('#c0a8b8', '#d09a70', 1.2);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffc890', 2.7);
const SUN_OFF = new THREE.Vector3(-6.5, 7.5, 9.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);

// ── materiais ──
const M_PER_TILE = 1.2;
const rep = 1 / M_PER_TILE;
const T = {
  wall: brickTexture([rep, rep], 'sol', 11),
  wall2: brickTexture([rep, rep], 'ocre', 23),
  floorBig: floorTexture([1 / 8, 1 / 8], 'sol', 5, 8),
  floorLow: floorTexture([1, 1], 'ocre', 9),
  slab: slabTexture([1, 1], 'sol', 29),
  slab2: slabTexture([1, 1], 'ocre', 31),
  roof: floorTexture([1, 1], 'sol', 17),
  wood: woodTexture([1, 1]),
};
const lam = (o) => new THREE.MeshLambertMaterial(o);
const M = {
  wall: lam({ map: T.wall }),
  wall2: lam({ map: T.wall2 }),
  slab: lam({ map: T.slab }),
  slab2: lam({ map: T.slab2 }),
  roof: lam({ map: T.roof }),
  wood: lam({ map: T.wood }),
  dark: lam({ color: '#2a1c1e' }),
  rope: lam({ color: '#8c6a40' }),
  cloth: lam({ color: '#c4a6a0', side: THREE.DoubleSide }),
  clay: lam({ color: '#a05030', flatShading: true }),
};
// caixa com UV em metros (a textura não estica)
function boxGeo(w, h, d, tile = M_PER_TILE) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [su, sv] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h];
    uv.setXY(i, (uv.getX(i) * su) / tile, (uv.getY(i) * sv) / tile);
  }
  return g;
}
// o que é dinâmico vira malha própria; o que não se mexe vai para um balde por material e sai numa malha só (uma chamada por material)
function box(w, h, d, mat, x, y, z, { cast = true, recv = true, tile } = {}) {
  const m = new THREE.Mesh(boxGeo(w, h, d, tile), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = recv;
  scene.add(m);
  return m;
}
const buckets = new Map();
function addGeo(g, mat, cast = true) {
  const key = mat.uuid + (cast ? 'c' : 'n');
  let b = buckets.get(key);
  if (!b) buckets.set(key, (b = { mat, cast, geos: [] }));
  g = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  b.geos.push(g);
}
function sbox(w, h, d, mat, x, y, z, { cast = true, rotY = 0, tile } = {}) {
  const g = boxGeo(w, h, d, tile);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  addGeo(g, mat, cast);
}
function flushStatic() {
  for (const b of buckets.values()) {
    const m = new THREE.Mesh(mergeGeometries(b.geos, false), b.mat);
    m.castShadow = b.cast;
    m.receiveShadow = true;
    scene.add(m);
  }
  buckets.clear();
}
// colisão: caixas com a altura do topo (o chão de cada ponto é o maior topo embaixo dele)
const solids = [];
const solid = (x0, x1, z0, z1, top) => {
  const s = { x0, x1, z0, z1, top };
  solids.push(s);
  return s;
};
const R = 0.28;
function groundAt(x, z, r = R) {
  let h = -3;
  for (const s of solids) if (x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) h = Math.max(h, s.top);
  return h;
}

// ── O CHÃO: a praça e a rua no alto do morro; a cidade de baixo ao sul e a leste; ao norte e a oeste o morro acaba (o vale e o horizonte) ──
const PX0 = -27, PX1 = 12.5, PZ0 = -16.5, PZ1 = 12.5; // o platô
const LOW = -3; // a cidade de baixo
function plane(x0, x1, z0, z1, y, mat, tile = M_PER_TILE) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  addGeo(g, mat, false);
}
plane(PX0, PX1, PZ0, PZ1, 0, lam({ map: T.floorBig }));
solid(PX0, PX1, PZ0, PZ1, 0);
const lowMat = lam({ map: T.floorLow });
plane(-45, 70, PZ1, 70, LOW, lowMat, 2.4);
plane(PX1, 70, -45, PZ1, LOW, lowMat, 2.4);
// o muro de arrimo do platô (as faces que a câmera vê: sul e leste) e o parapeito em cima, com a escada que desce ao sul
const STAIR = { x0: 1.4, x1: 3.4 };
sbox(PX1 - PX0, -LOW, 0.5, M.wall, (PX0 + PX1) / 2, LOW / 2, PZ1 + 0.25);
sbox(0.5, -LOW, PZ1 - PZ0, M.wall, PX1 + 0.25, LOW / 2, (PZ0 + PZ1) / 2);
for (const [x0, x1] of [[PX0, -3.95], [-3.05, STAIR.x0], [STAIR.x1, PX1]]) sbox(x1 - x0, 0.45, 0.35, M.slab, (x0 + x1) / 2, 0.225, PZ1 - 0.17);
sbox(0.35, 0.45, PZ1 - PZ0 - 10, M.slab, PX1 - 0.17, 0.225, (PZ0 + 10 + PZ1) / 2);
solid(PX0, STAIR.x0, PZ1 - 0.35, PZ1 + 9, 99);
solid(STAIR.x1, PX1 + 9, PZ1 - 0.35, PZ1 + 9, 99);
solid(PX1 - 0.35, PX1 + 9, PZ0, PZ1 + 9, 99);
// a escada que desce para a cidade de baixo
for (let i = 0; i < 8; i++) {
  const y = -0.375 * (i + 1);
  sbox(STAIR.x1 - STAIR.x0, 0.375, 0.5, M.slab, (STAIR.x0 + STAIR.x1) / 2, y + 0.1875, PZ1 + 0.25 + i * 0.5);
}
sbox(0.3, 3, 4.2, M.wall2, STAIR.x0 - 0.15, -1.5, PZ1 + 2.1);

// ── AS CASAS: teto plano, platibanda baixa, a abertura no teto para ver o céu (MUNDO.md §28), portas e janelas escuras nas faces que se veem ──
const doorM = lam({ color: '#3a2a28' });
function house(x0, x1, z0, z1, h, { mat = M.wall, base = 0, door = null, win = true, opening = true, openAt = null, gapS = null, seed = 1, cast = true, collide = true, stair = null } = {}) {
  const r = rng(seed);
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  sbox(w, h, d, mat, cx, base + h / 2, cz, { cast });
  // o teto (a laje clara) e a platibanda em volta
  sbox(w - 0.3, 0.04, d - 0.3, M.roof, cx, base + h + 0.02, cz, { cast: false });
  const ph = 0.28, pt = 0.18;
  if (gapS) {
    // a platibanda do sul com um vão (onde a plataforma encosta)
    for (const [a, b] of [[x0 - 0.06, gapS[0]], [gapS[1], x1 + 0.06]]) sbox(b - a, ph, pt, M.slab, (a + b) / 2, base + h + ph / 2, z1 - pt / 2 + 0.06, { cast });
  } else sbox(w + 0.12, ph, pt, M.slab, cx, base + h + ph / 2, z1 - pt / 2 + 0.06, { cast });
  sbox(w + 0.12, ph, pt, M.slab, cx, base + h + ph / 2, z0 + pt / 2 - 0.06, { cast });
  sbox(pt, ph, d, M.slab, x1 - pt / 2 + 0.06, base + h + ph / 2, cz, { cast });
  sbox(pt, ph, d, M.slab, x0 + pt / 2 - 0.06, base + h + ph / 2, cz, { cast });
  // a abertura no teto: o escuro de dentro e o aro de pedra
  if (opening && w > 2.4 && d > 2.4) {
    let ox = cx + (r() - 0.5) * (w - 2.2) * 0.6, oz = cz + (r() - 0.5) * (d - 2.2) * 0.6;
    if (openAt) [ox, oz] = openAt;
    sbox(1.0, 0.03, 1.0, M.dark, ox, base + h + 0.05, oz, { cast: false });
    for (const [dx, dz, ww, dd] of [[0, 0.56, 1.24, 0.12], [0, -0.56, 1.24, 0.12], [0.56, 0, 0.12, 1.0], [-0.56, 0, 0.12, 1.0]]) sbox(ww, 0.1, dd, M.slab2, ox + dx, base + h + 0.07, oz + dz, { cast: false });
    if (collide && base === 0) solid(ox - 0.6, ox + 0.6, oz - 0.6, oz + 0.6, 99);
  }
  // janelas pequenas e altas nas faces sul (+z) e leste (+x)
  if (win) {
    const nz = Math.max(1, Math.floor(w / 1.8));
    for (let i = 0; i < nz; i++) if (r() < 0.7) sbox(0.42, 0.55, 0.06, M.dark, x0 + (i + 0.5) * (w / nz), base + h * 0.68, z1 + 0.02, { cast: false });
    const nx = Math.max(1, Math.floor(d / 1.8));
    for (let i = 0; i < nx; i++) if (r() < 0.6) sbox(0.06, 0.55, 0.42, M.dark, x1 + 0.02, base + h * 0.68, z0 + (i + 0.5) * (d / nx), { cast: false });
  }
  // a porta: o vão escuro, a soleira e a verga de pedra
  if (door) {
    const { face, at, w: dw = 0.95 } = door;
    if (face === 'z') {
      sbox(dw, 1.95, 0.08, doorM, at, base + 0.975, z1 + 0.03, { cast: false });
      sbox(dw + 0.36, 0.22, 0.2, M.slab2, at, base + 2.06, z1 + 0.08);
      sbox(dw + 0.2, 0.08, 0.35, M.slab, at, base + 0.04, z1 + 0.17, { cast: false });
    } else {
      sbox(0.08, 1.95, dw, doorM, x1 + 0.03, base + 0.975, at, { cast: false });
      sbox(0.2, 0.22, dw + 0.36, M.slab2, x1 + 0.08, base + 2.06, at);
      sbox(0.35, 0.08, dw + 0.2, M.slab, x1 + 0.17, base + 0.04, at, { cast: false });
    }
  }
  // uma escada de fora até o teto (casas de teto plano se usam por cima)
  if (stair) {
    const { face, from, dir = 1 } = stair;
    const n = Math.round(h / 0.3);
    for (let i = 0; i < n; i++) {
      const yy = (i + 1) * 0.3;
      if (face === 'x') sbox(0.7, yy, 0.32, M.slab, x1 + 0.35, base + yy / 2, from + dir * i * 0.32);
      else sbox(0.32, yy, 0.7, M.slab, from + dir * i * 0.32, base + yy / 2, z1 + 0.35);
    }
  }
  if (collide) solid(x0, x1, z0, z1, base + h);
}
// a fileira do norte (as fachadas ao sol, viradas para a praça)
house(-16.5, -12.5, PZ0, -12.5, 3.4, { mat: M.wall2, seed: 2 });
house(-12.5, -8.0, PZ0, -12.5, 3.0, { seed: 3, door: { face: 'z', at: -9.6 } }); // a casa da família
house(-8.0, -1.4, PZ0, -12.5, 3.9, { mat: M.wall, seed: 4, win: false, opening: true }); // a casa da lei (a fonte embaixo)
house(-1.4, 3.0, PZ0, -12.5, 3.2, { mat: M.wall2, seed: 5, door: { face: 'z', at: 1.9 } }); // o leitor do céu mora em cima
house(3.0, 6.6, PZ0, -12.5, 3.0, { seed: 6, win: false }); // a fachada que o canteiro talha
house(6.6, 8.6, PZ0, -12.5, 2.6, { mat: M.wall2, seed: 14, opening: false });
house(8.6, PX1, PZ0, -10.5, 3.2, { mat: M.wall2, seed: 7, door: { face: 'x', at: -12.2 }, openAt: [11.3, -14.6], gapS: [9.4, 11.3], win: false }); // a casa do telhado (o elevador encosta na frente)
// a fileira do oeste (as fachadas na sombra: o muro dos boatos)
house(-16.5, -12.5, -12.5, -6.2, 3.2, { seed: 8, win: false });
house(-16.5, -12.5, -6.2, 0.6, 2.8, { mat: M.wall2, seed: 9, win: false });
house(-16.5, -12.5, 0.6, 5.0, 3.0, { seed: 10, door: { face: 'x', at: 3.6 }, stair: { face: 'x', from: 0.9, dir: 1 } });
// a rua que chega do oeste, entre casas
house(-27, -21.5, 1.0, 5.0, 3.0, { mat: M.wall2, seed: 11, door: { face: 'z', at: -23.5 } });
house(-21.5, -16.5, 1.0, 5.0, 2.7, { seed: 12, door: { face: 'z', at: -19.0 } });
// a cidade de baixo: as casas descem o morro, os tetos ficam abaixo da praça (a câmera vê por cima deles, com as aberturas no teto)
{
  const r = rng(71);
  for (let i = 0; i < 36; i++) {
    const side = i % 2;
    const x = side ? 14 + r() * 26 : -26 + r() * 52;
    const z = side ? -30 + r() * 46 : 14 + r() * 22;
    const w = 2.6 + r() * 2.6, d = 2.6 + r() * 2.6;
    if (!side && x > STAIR.x0 - 3 && x < STAIR.x1 + 3 && z < 19) continue;
    const base = LOW - (side ? (x - 14) * 0.06 : (z - 14) * 0.08);
    house(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 2.2 + r() * 0.8, { mat: r() < 0.5 ? M.wall : M.wall2, base, seed: 100 + i, cast: false, collide: false });
  }
}

// ── FRASES: a pedra talhada é verdade; o giz é boato (MUNDO.md §10) ──
const PPM = 22; // pixels de glifo por metro (perto da densidade da tela)
const truthMats = [];
function phraseMesh(tex, w, h, pos, rotY, emissive) {
  const mat = lam({ map: tex, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / PPM, h / PPM), mat);
  m.position.copy(pos);
  m.rotation.y = rotY;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
function phrase(lines, opts, pos, rotY, emissive) {
  const { tex, w, h } = phraseTexture(lines, opts);
  const m = phraseMesh(tex, w, h, pos, rotY, emissive);
  if (opts.mode === 'talhado') truthMats.push(m.material);
  return m;
}
const ZN = -12.5; // a linha das fachadas do norte
const XW = -12.5; // a linha das fachadas do oeste
// a lei da cidade, talhada grande na casa da lei, em cima da fonte: JULGAR IGUAL LANÇAR
phrase([['lei', 'julgar', 'igual', 'lancar']], { cell: 26, gap: 7, mode: 'talhado' }, new THREE.Vector3(-4.7, 2.85, ZN + 0.012), 0, 0.42);
// verdades menores: VERDADE PEDRA na porta do leitor do céu; um nome talhado (quem morre tem o nome na pedra, §12)
phrase([['verdade', 'pedra']], { cell: 13, gap: 5, mode: 'talhado', seed: 4 }, new THREE.Vector3(0.2, 2.45, ZN + 0.012), 0, 0.42);
phrase([['nome', 'n4', 'n2']], { cell: 11, gap: 4, mode: 'talhado', seed: 6 }, new THREE.Vector3(-14.5, 2.2, ZN + 0.012), 0, 0.42);
// no muro do oeste, na sombra, o GIZ: ALGUÉM ACENDER CASA (o boato), na altura da mão
phrase([['alguem', 'acender', 'casa']], { cell: 19, gap: 6, mode: 'giz', seed: 8 }, new THREE.Vector3(XW + 0.012, 1.75, -8.9), Math.PI / 2, 0.3);
phrase([['boato', 'perg']], { cell: 13, gap: 4, mode: 'giz', seed: 12 }, new THREE.Vector3(XW + 0.012, 1.15, -6.9), Math.PI / 2, 0.3);
phrase([['eu', 'dar', 'n3', 'perg']], { cell: 12, gap: 4, mode: 'giz', seed: 15 }, new THREE.Vector3(XW + 0.012, 2.2, -10.9), Math.PI / 2, 0.3).material.opacity = 0.45;
phrase([['amigo', 'bom']], { cell: 11, gap: 4, mode: 'giz', seed: 19 }, new THREE.Vector3(XW + 0.012, 1.0, 2.0), Math.PI / 2, 0.3).material.opacity = 0.6;

// as frases que se escrevem diante do jogador: o giz do escritor (boato novo) e o cinzel do canteiro (verdade)
const WRITE = { z: -2.6, y: 1.55 };
const wTex = writingTexture([['eu', 'dar', 'n3', 'agua', 'perg']], { cell: 18, gap: 6, mode: 'giz', seed: 21 });
const wMesh = phraseMesh(wTex.tex, wTex.w, wTex.h, new THREE.Vector3(XW + 0.014, WRITE.y, WRITE.z), Math.PI / 2, 0.3);
const wAt = (n) => {
  const [px, py] = wTex.at(n);
  return new THREE.Vector3(XW + 0.03, WRITE.y + (0.5 - py / wTex.h) * (wTex.h / PPM), WRITE.z - (px / wTex.w - 0.5) * (wTex.w / PPM));
};
const CARVE = { x: 4.8, y: 1.7 };
const cTex = writingTexture([['agua', 'caminho', 'novo', 'conf']], { cell: 19, gap: 7, mode: 'talhado', seed: 5 });
const cMesh = phraseMesh(cTex.tex, cTex.w, cTex.h, new THREE.Vector3(CARVE.x, CARVE.y, ZN + 0.014), 0, 0.42);
const cAt = (n) => {
  const [px, py] = cTex.at(n);
  return new THREE.Vector3(CARVE.x + (px / cTex.w - 0.5) * (cTex.w / PPM), CARVE.y + (0.5 - py / cTex.h) * (cTex.h / PPM), ZN + 0.03);
};

// ── a FONTE e o canal d'água (a engenharia da água), com duas pontes e a cascata que cai para a cidade de baixo ──
const CH_X = -3.5;
const water = [];
const sparkleMats = [];
function sparkleMat(w, h) {
  // o brilho do sol na água: pixels que acendem e somem (um sorteio por pixel e por instante)
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 1 }, uRes: { value: new THREE.Vector2(w * 22, h * 22) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uK; uniform vec2 uRes; varying vec2 vUv;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
      void main(){ vec2 c = floor(vUv * uRes); float f = floor(uT * 7.0); float s = h(vec3(c, f)); float a = step(0.988, s) * uK;
        if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.85, 1.0, 1.0), vec3(1.0, 0.95, 0.7), h(vec3(c, 3.0))), 0.9); }`,
    transparent: true,
    depthWrite: false,
  });
  sparkleMats.push(m);
  return m;
}
const waterTex = (() => {
  const { c, ctx } = canvas(16, 32);
  const r = rng(3);
  ctx.fillStyle = '#1f7a90';
  ctx.fillRect(0, 0, 16, 32);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = r() < 0.5 ? '#2ab8d6' : '#123a4a';
    ctx.fillRect(Math.floor(r() * 16), Math.floor(r() * 32), 1 + Math.floor(r() * 3), 1);
  }
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = '#d8ffff';
    ctx.fillRect(Math.floor(r() * 16), Math.floor(r() * 32), 2, 1);
  }
  return c;
})();
function waterPlane(w, h, x, y, z, { vertical = false, speed = 0.35, rep = [1, 1], emiss = 0.25 } = {}) {
  const t = toTexture(waterTex, rep);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emiss }));
  if (!vertical) m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  m.receiveShadow = true;
  scene.add(m);
  water.push({ t, speed });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sparkleMat(w, h));
  if (!vertical) s.rotation.x = -Math.PI / 2;
  s.position.set(x, y + 0.004, z + (vertical ? 0.01 : 0));
  scene.add(s);
  return m;
}
{
  sbox(1.0, 0.5, 0.35, M.slab, CH_X, 1.35, ZN + 0.17); // a bica
  sbox(0.25, 0.12, 0.45, M.slab, CH_X, 1.12, ZN + 0.38);
  sbox(2.0, 0.55, 1.2, M.slab, CH_X, 0.275, ZN + 0.6); // a bacia
  solid(CH_X - 1, CH_X + 1, ZN, ZN + 1.2, 0.55);
  const z0 = ZN + 1.2, z1 = PZ1;
  sbox(0.3, 0.2, z1 - z0, M.slab, CH_X - 0.45, 0.1, (z0 + z1) / 2, { cast: false });
  sbox(0.3, 0.2, z1 - z0, M.slab, CH_X + 0.45, 0.1, (z0 + z1) / 2, { cast: false });
  solid(CH_X - 0.6, CH_X + 0.6, z0, z1, 0.3);
  waterPlane(0.6, z1 - z0, CH_X, 0.06, (z0 + z1) / 2, { rep: [1, (z1 - z0) / 1.2] });
  waterPlane(1.7, 0.9, CH_X, 0.56, ZN + 0.62, { rep: [1.6, 1], speed: 0.2 });
  const fall = waterPlane(0.16, 0.55, CH_X, 0.85, ZN + 0.58, { vertical: true, rep: [0.3, 1], speed: 1.2, emiss: 0.4 });
  fall.material.transparent = true;
  fall.material.opacity = 0.85;
  // a cascata: o canal passa sob o parapeito e cai pela face do muro de arrimo
  waterPlane(0.55, -LOW, CH_X, LOW / 2, PZ1 + 0.52, { vertical: true, rep: [1, 2.5], speed: 1.6, emiss: 0.35 });
  waterPlane(1.6, 1.2, CH_X, LOW + 0.03, PZ1 + 1.3, { rep: [1.4, 1], speed: 0.4 });
  // as pontes: lajes sobre o canal
  for (const bz of [-4.6, 8.4]) {
    sbox(1.6, 0.14, 1.3, M.slab2, CH_X, 0.24, bz);
    solid(CH_X - 0.8, CH_X + 0.8, bz - 0.65, bz + 0.65, 0.31);
  }
}

// ── a PRAÇA DE LANCE: a mesa de pedra ao ar livre, sob o céu, com o dado (MUNDO.md §10, §14) ──
const TABLE_Y = 1.15;
let dieMesh, confGlyph, slate;
{
  const stoneT = slabTexture([1, 1], 'sol', 41);
  const sm = lam({ map: stoneT });
  for (const [r0, r1, h, y] of [[2.3, 2.35, 0.16, 0.08], [0.55, 0.75, 0.8, 0.56], [1.15, 1.05, 0.2, 1.05]]) {
    const g = new THREE.CylinderGeometry(r0, r1, h, 8);
    g.translate(0, y, 0);
    addGeo(g, sm);
  }
  solid(-2.3, 2.3, -2.3, 2.3, 0.16);
  solid(-1.15, 1.15, -1.15, 1.15, 99);
  // o glifo CONFIRMADO talhado no meio do tampo: escuro; acende quando o dado confirma
  const { c, ctx } = canvas(40);
  const gt = toTexture(c, null, false);
  confGlyph = {
    draw(on) {
      ctx.clearRect(0, 0, 40, 40);
      ctx.fillStyle = 'rgba(90,60,40,0.3)';
      ctx.fillRect(4, 4, 32, 32);
      for (const g of glyphsOf('conf')) {
        drawGlyph(ctx, g, 21, 21, 38, '#5a3a22', 1);
        drawGlyph(ctx, g, 20, 20, 38, on ? '#fff3a8' : '#a87a28', on ? 1 : 0);
      }
      gt.needsUpdate = true;
    },
    mat: lam({ map: gt, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: gt, emissiveIntensity: 0.15, polygonOffset: true, polygonOffsetFactor: -2 }),
  };
  confGlyph.draw(false);
  const cg = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2), confGlyph.mat);
  cg.position.set(-0.05, TABLE_Y + 0.002, -0.05);
  cg.rotation.y = Math.PI / 4;
  scene.add(cg);
  // a lousa com a frase a confirmar: CASA NOVO BOM ? (a PERGUNTA vira CONFIRMADO quando o dado fala)
  const S = canvas(64, 20);
  const st = toTexture(S.c, null, false);
  slate = {
    draw(conf, glow = 0) {
      const x = S.ctx;
      x.fillStyle = '#2c2a3e';
      x.fillRect(0, 0, 64, 20);
      x.fillStyle = '#403e56';
      x.fillRect(0, 0, 64, 1);
      const words = ['casa', 'novo', 'bom', conf ? 'conf' : 'perg'];
      const gs = words.flatMap(glyphsOf);
      gs.forEach((g, i) => {
        const last = i === gs.length - 1;
        drawGlyph(x, g, 7 + i * 10, 10, 11, last && conf ? (glow > 0.5 ? '#fff3a8' : '#f0d880') : '#fbf6ea');
      });
      st.needsUpdate = true;
    },
    mat: lam({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.2 }),
  };
  slate.draw(false);
  const sl = new THREE.Mesh(boxGeo(0.9, 0.03, 0.28), [M.dark, M.dark, slate.mat, M.dark, M.dark, M.dark]);
  sl.material[2].map.repeat.set(1, 1);
  sl.geometry.attributes.uv.array.fill(0);
  {
    // a face de cima recebe a lousa inteira
    const g = sl.geometry;
    const uv = g.attributes.uv;
    const n = g.attributes.normal;
    const p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) if (n.getY(i) > 0.5) uv.setXY(i, p.getX(i) / 0.9 + 0.5, -p.getZ(i) / 0.28 + 0.5);
  }
  sl.position.set(0.5, TABLE_Y + 0.015, 0.5);
  sl.rotation.y = -0.75;
  sl.receiveShadow = true;
  scene.add(sl);
  const mats = [3, 4, 5, 2, 1, 6].map((n) => lam({ map: dieFace(n), emissive: 0xffffff, emissiveMap: dieFace(n), emissiveIntensity: 0.15 }));
  dieMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), mats);
  dieMesh.position.set(0.35, TABLE_Y + 0.17, -0.3);
  dieMesh.castShadow = true;
  scene.add(dieMesh);
}
const glowRing = (() => {
  // o brilho macio no tampo quando confirma (um disco de luz no pixel)
  const { c, ctx } = canvas(32);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x - 15.5, y - 15.5) / 16;
      if (d < 1) {
        ctx.fillStyle = `rgba(255,224,140,${(0.55 * (1 - d) ** 1.5).toFixed(3)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: toTexture(c, null, false), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false }));
  m.position.set(0, TABLE_Y + 0.01, 0);
  scene.add(m);
  return m;
})();
const confLight = new THREE.PointLight('#ffd890', 0, 6, 1.5);
confLight.position.set(0, TABLE_Y + 0.8, 0);
scene.add(confLight);

// ── os BRASEIROS da praça (o fogo do fim de tarde; na Noite das Constelações a cidade apaga todo fogo, §21) ──
const fires = [];
function brazier(x, z) {
  sbox(0.5, 0.95, 0.5, M.slab, x, 0.475, z);
  const bowl = new THREE.CylinderGeometry(0.42, 0.26, 0.26, 8);
  bowl.translate(x, 1.08, z);
  addGeo(bowl, M.slab2);
  solid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, 99);
  const coal = box(0.5, 0.04, 0.5, lam({ color: '#5a1a10', emissive: '#a8321a', emissiveIntensity: 0.8 }), x, 1.2, z, { cast: false });
  const fl = [];
  const cols = ['#ff5a1f', '#ffb02e', '#fff3a8'];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: cols[i % 3], fog: false }));
    scene.add(m);
    fl.push(m);
  }
  const light = new THREE.PointLight('#ff9a40', 2.2, 7, 1.3);
  light.position.set(x, 1.7, z);
  scene.add(light);
  const f = { x, z, fl, coal, light, on: 1, out: false, emberT: 0 };
  fires.push(f);
  return f;
}
brazier(-2.0, 2.25);
brazier(2.25, -2.0);

// ── o ELEVADOR DE CONTRAPESO (os engenheiros do peso, §10): a plataforma de pedra num poço, a alavanca na própria plataforma, o pórtico de
// madeira com as roldanas e a pedra do contrapeso que desce enquanto a plataforma sobe até o telhado ──
const ROOF_H = 3.2;
const LIFT = { x0: 9.5, x1: 11.2, z0: -10.45, z1: -8.75, h: 0.04 };
const LIFT_C = new THREE.Vector3((LIFT.x0 + LIFT.x1) / 2, 0, (LIFT.z0 + LIFT.z1) / 2);
const platS = solid(LIFT.x0, LIFT.x1, LIFT.z0, LIFT.z1, LIFT.h);
const platMesh = box(LIFT.x1 - LIFT.x0, 3.6, LIFT.z1 - LIFT.z0, M.slab2, LIFT_C.x, -1.8 + LIFT.h, LIFT_C.z);
sbox(LIFT.x1 - LIFT.x0 + 0.3, 0.03, LIFT.z1 - LIFT.z0 + 0.3, M.dark, LIFT_C.x, 0.004, LIFT_C.z, { cast: false }); // a fresta do poço
// o glifo ABRIR que acende (no marco da alavanca e no meio da plataforma)
function glyphTile(id, px = 20) {
  const { c, ctx } = canvas(px);
  const t = toTexture(c, null, false);
  const draw = (on) => {
    ctx.clearRect(0, 0, px, px);
    ctx.fillStyle = 'rgba(80,50,30,0.35)';
    ctx.fillRect(0, 0, px, px);
    for (const g of glyphsOf(id)) {
      drawGlyph(ctx, g, px / 2 + 1, px / 2 + 1, px * 0.95, '#5a3a22', 1);
      drawGlyph(ctx, g, px / 2, px / 2, px * 0.95, on ? '#fff3a8' : '#d4ac4e');
    }
    t.needsUpdate = true;
  };
  draw(false);
  return { t, draw };
}
const platGlyph = glyphTile('abrir', 22);
const platGM = lam({ map: platGlyph.t, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: platGlyph.t, emissiveIntensity: 0.2, polygonOffset: true, polygonOffsetFactor: -2 });
const platTop = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), platGM);
platTop.position.y = 1.802;
platMesh.add(platTop);
// o marco da alavanca, preso na quina da frente da plataforma (sobe com ela)
const mechGlyph = glyphTile('abrir', 16);
const mechGM = lam({ map: mechGlyph.t, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: mechGlyph.t, emissiveIntensity: 0.35 });
const LEVER_L = new THREE.Vector3(LIFT.x0 + 0.22 - LIFT_C.x, 0, LIFT.z1 - 0.22 - LIFT_C.z); // relativo ao centro da plataforma
const lever = new THREE.Group();
{
  const post = new THREE.Mesh(boxGeo(0.34, 0.85, 0.34), M.slab);
  post.position.set(LEVER_L.x, 1.8 + 0.425, LEVER_L.z);
  post.castShadow = post.receiveShadow = true;
  platMesh.add(post);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), mechGM);
  p.position.set(LEVER_L.x, 1.8 + 0.5, LEVER_L.z + 0.172);
  platMesh.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.07), lam({ color: '#a06a3c' }));
  arm.position.y = 0.3;
  arm.castShadow = true;
  const knob = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), M.slab2);
  knob.position.y = 0.6;
  lever.add(arm, knob);
  lever.position.set(LEVER_L.x, 1.8 + 0.85, LEVER_L.z);
  lever.rotation.x = -0.6;
  platMesh.add(lever);
}
// o pórtico, as roldanas, a pedra do contrapeso, as cordas
const GZ = -10.32;
const PUL = [LIFT.x0 + 0.25, LIFT.x1 - 0.25, 11.9]; // as roldanas: duas da plataforma, uma do contrapeso
const pulleys = [];
{
  sbox(0.2, 6.0, 0.2, M.wood, 9.3, 3.0, GZ);
  sbox(0.2, 6.0, 0.2, M.wood, 12.3, 3.0, GZ);
  sbox(3.2, 0.2, 0.24, M.wood, 10.8, 5.9, GZ);
  solid(9.2, 9.4, GZ - 0.1, GZ + 0.1, 99);
  solid(11.5, 12.5, -10.5, -9.6, 99);
  for (const px of PUL) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 10).rotateZ(Math.PI / 2), M.wood);
    p.position.set(px, 5.62, GZ);
    p.castShadow = true;
    scene.add(p);
    pulleys.push(p);
  }
}
const weight = box(0.55, 0.8, 0.45, M.slab2, PUL[2], 4.4, GZ + 0.3);
const ropes = [];
for (let i = 0; i < 3; i++) ropes.push(box(0.035, 1, 0.035, M.rope, 0, 0, 0, { recv: false }));
function setRope(m, x, z, yTop, yBot) {
  m.position.set(x, (yTop + yBot) / 2, z);
  m.scale.y = Math.max(0.01, yTop - yBot);
}

// ── objetos: bancos, a mesa da família, jarros (instanciados), cestos, a balança, plantas, a oliveira ──
const swayers = [];
function bench(x, z, along, len, h = 0.45) {
  const [w, d] = along === 'z' ? [0.5, len] : [len, 0.5];
  sbox(w, 0.1, d, M.slab, x, h, z);
  for (const s of [-1, 1]) {
    const o = (len / 2 - 0.3) * s;
    sbox(along === 'z' ? 0.4 : 0.2, h - 0.05, along === 'z' ? 0.2 : 0.4, M.slab2, x + (along === 'z' ? 0 : o), (h - 0.05) / 2, z + (along === 'z' ? o : 0));
  }
  solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 0.05);
}
// a mesa da família, na frente de casa (todos escrevem uns para os outros, §12)
const FAM = { x: -9.6, z: -9.95 };
{
  sbox(1.6, 0.08, 0.85, M.wood, FAM.x, 0.74, FAM.z);
  for (const [dx, dz] of [[-0.68, -0.32], [0.68, -0.32], [-0.68, 0.32], [0.68, 0.32]]) sbox(0.08, 0.7, 0.08, M.wood, FAM.x + dx, 0.35, FAM.z + dz);
  solid(FAM.x - 0.8, FAM.x + 0.8, FAM.z - 0.43, FAM.z + 0.43, 99);
  bench(FAM.x, FAM.z - 0.75, 'x', 1.5);
  bench(FAM.x, FAM.z + 0.75, 'x', 1.5, 0.32);
  sbox(0.4, 0.45, 0.4, M.slab, FAM.x - 1.15, 0.225, FAM.z);
  // um pano esticado em cima da porta (sombra para a mesa)
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), M.cloth);
  cloth.rotation.x = -Math.PI / 2 + 0.25;
  cloth.position.set(FAM.x, 2.55, ZN + 0.55);
  scene.add(cloth);
  for (const dx of [-1.05, 1.05]) sbox(0.06, 2.4, 0.06, M.wood, FAM.x + dx, 1.2, ZN + 1.15);
  swayers.push((t) => (cloth.rotation.x = -Math.PI / 2 + 0.25 + Math.sin(t * 2.1) * 0.025));
}
bench(XW + 0.4, -6.9, 'z', 1.6);
bench(-6.4, PZ1 - 0.75, 'x', 2.0);
bench(5.0, PZ1 - 0.75, 'x', 2.2);
bench(-1.0, 4.3, 'x', 1.8);
// pedaços de giz no banco do muro dos boatos
const chalkM = lam({ color: '#f4f0e6', emissive: '#f4f0e6', emissiveIntensity: 0.2 });
for (const [dz, ry] of [[-0.3, 0.3], [0.15, 1.2], [0.35, -0.4]]) sbox(0.1, 0.05, 0.05, chalkM, XW + 0.45, 0.525, -6.9 + dz, { rotY: ry, cast: false });
// JARROS: uma geometria, muitas instâncias
const jarGeo = (() => {
  const pts = [];
  for (const [r, y] of [[0, 0], [0.16, 0.02], [0.24, 0.2], [0.26, 0.38], [0.18, 0.56], [0.1, 0.62], [0.13, 0.7]]) pts.push(new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 8);
})();
{
  const J = [[XW + 0.45, 4.8, 1], [XW + 0.4, 5.35, 0.8], [XW + 0.85, 5.1, 0.65], [CH_X - 1.0, ZN + 0.5, 0.9], [CH_X + 1.25, ZN + 0.45, 0.75], [8.2, -6.0, 0.9], [8.25, -5.45, 0.7], [-14.0, 5.6, 0.85], [-20.2, 5.5, 0.9], [-1.0 + 0.3, ZN + 0.4, 0.7]];
  const im = new THREE.InstancedMesh(jarGeo, M.clay, J.length);
  const m4 = new THREE.Matrix4();
  J.forEach(([x, z, s], i) => {
    im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i, 0)), new THREE.Vector3(s, s, s)));
    solid(x - 0.25 * s, x + 0.25 * s, z - 0.25 * s, z + 0.25 * s, 0.7 * s);
  });
  im.castShadow = im.receiveShadow = true;
  scene.add(im);
  // cestos de fruta e de grão (instanciados também)
  const B = [[-6.8, PZ1 - 1.4, '#c88a4c'], [-6.2, PZ1 - 1.5, '#8e9a58'], [9.6, 2.2, '#c88a4c'], [10.1, 2.6, '#a8321a'], [-11.9, 6.1, '#e8b878']];
  const bg = new THREE.CylinderGeometry(0.25, 0.2, 0.25, 7);
  bg.translate(0, 0.125, 0);
  const ib = new THREE.InstancedMesh(bg, lam({ map: T.wood }), B.length);
  const fg = new THREE.DodecahedronGeometry(0.2, 0);
  fg.scale(1, 0.5, 1);
  fg.translate(0, 0.27, 0);
  const iff = new THREE.InstancedMesh(fg, lam({ color: '#ffffff', flatShading: true }), B.length);
  B.forEach(([x, z, c], i) => {
    m4.makeTranslation(x, 0, z);
    ib.setMatrixAt(i, m4);
    iff.setMatrixAt(i, m4);
    iff.setColorAt(i, new THREE.Color(c));
    solid(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 0.4);
  });
  ib.castShadow = iff.castShadow = true;
  ib.receiveShadow = iff.receiveShadow = true;
  scene.add(ib, iff);
}
// a BALANÇA do mercado (os engenheiros do peso)
{
  const bx = 9.8, bz = 4.2;
  sbox(0.8, 0.3, 0.8, M.slab, bx, 0.15, bz);
  sbox(0.16, 2.0, 0.16, M.wood, bx, 1.2, bz);
  solid(bx - 0.4, bx + 0.4, bz - 0.4, bz + 0.4, 99);
  const balance = new THREE.Group();
  balance.position.set(bx, 2.15, bz);
  scene.add(balance);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.1), M.wood);
  beam.castShadow = true;
  balance.add(beam);
  const pans = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.x = s * 0.95;
    balance.add(pivot);
    for (const a of [0, 2.1, 4.2]) {
      const rope = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.8, 0.02), M.rope);
      rope.position.set(Math.cos(a) * 0.18, -0.4, Math.sin(a) * 0.18);
      pivot.add(rope);
    }
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.08, 8), lam({ color: '#a87a28' }));
    pan.position.y = -0.82;
    pan.castShadow = true;
    pivot.add(pan);
    pans.push(pivot);
  }
  const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), M.slab);
  st.position.set(0, -0.72, 0);
  pans[0].add(st);
  const fruit = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), lam({ color: '#c88a4c' }));
  fruit.position.set(0, -0.7, 0);
  pans[1].add(fruit);
  swayers.push((t) => {
    balance.rotation.z = 0.1 + Math.sin(t * 0.9) * 0.035;
    for (const p of pans) p.rotation.z = -balance.rotation.z;
  });
}
// plantas em vasos de pedra e uma oliveira
const leafM = lam({ color: '#6a7a40', flatShading: true });
const leafM2 = lam({ color: '#8e9a58', flatShading: true });
const twigM = lam({ color: '#a08a50' });
function shrub(x, z, seed, potH = 0.5) {
  const r = rng(seed);
  sbox(0.9, potH, 0.9, M.slab, x, potH / 2, z);
  sbox(0.76, 0.03, 0.76, lam({ color: '#5a4030' }), x, potH + 0.01, z, { cast: false });
  solid(x - 0.45, x + 0.45, z - 0.45, z + 0.45, 99);
  const g = new THREE.Group();
  g.position.set(x, potH, z);
  scene.add(g);
  for (let i = 0; i < 8; i++) {
    const h = 0.4 + r() * 0.5;
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.04), twigM);
    tw.geometry.translate(0, h / 2, 0);
    tw.rotation.set((r() - 0.5) * 1.1, r() * 6, (r() - 0.5) * 1.1);
    g.add(tw);
  }
  for (let i = 0; i < 5; i++) {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + r() * 0.14, 0), r() < 0.5 ? leafM : leafM2);
    l.position.set((r() - 0.5) * 0.5, 0.3 + r() * 0.45, (r() - 0.5) * 0.5);
    l.castShadow = true;
    g.add(l);
  }
  const ph = r() * 6;
  swayers.push((t) => {
    g.rotation.z = Math.sin(t * 1.3 + ph) * 0.05;
    g.rotation.x = Math.sin(t * 1.1 + ph * 2) * 0.03;
  });
}
shrub(-13.4, 11.4, 3);
shrub(11.6, 11.4, 5);
shrub(-7.4, ZN + 0.55, 9);
shrub(-0.4, ZN + 0.55, 10);
shrub(-26.0, 5.6, 13);
function olive(tx, tz, seed) {
  const bed = new THREE.CylinderGeometry(0.95, 1.0, 0.45, 10);
  bed.translate(tx, 0.225, tz);
  addGeo(bed, M.slab);
  solid(tx - 0.9, tx + 0.9, tz - 0.9, tz + 0.9, 99);
  sbox(1.5, 0.02, 1.5, lam({ color: '#5a4030' }), tx, 0.45, tz, { cast: false });
  const trunkM = lam({ color: '#6a5a48', flatShading: true });
  const tree = new THREE.Group();
  tree.position.set(tx, 0.45, tz);
  scene.add(tree);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 1.6, 6), trunkM);
  t1.position.set(0.05, 0.8, 0);
  t1.rotation.z = -0.15;
  t1.castShadow = true;
  tree.add(t1);
  const crown = new THREE.Group();
  tree.add(crown);
  const r = rng(seed);
  const om = [lam({ color: '#5e7068', flatShading: true }), lam({ color: '#7f958c', flatShading: true }), lam({ color: '#4a5a30', flatShading: true })];
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 + r() * 0.3, 0), om[i % 3]);
    l.position.set((r() - 0.5) * 1.8, 1.9 + r() * 0.8, (r() - 0.5) * 1.6);
    l.scale.y = 0.65;
    l.castShadow = true;
    crown.add(l);
  }
  const ph = r() * 5;
  swayers.push((t) => {
    crown.rotation.z = Math.sin(t * 0.8 + ph) * 0.025;
    crown.position.x = Math.sin(t * 0.8 + ph) * 0.04;
  });
  return { x: tx, z: tz };
}
const OLIVES = [olive(6.2, 6.8, 5), olive(-7.6, 10.4, 8)];
flushStatic();

// ── PARTÍCULAS: um só sistema de pontos (pó de giz, lascas de pedra, faíscas de ouro, brasas, folhas, fumaça, respingos), 1-3 px na tela ──
const NP = 900;
const part = {
  pos: new Float32Array(NP * 3), vel: new Float32Array(NP * 3), col: new Float32Array(NP * 3), alpha: new Float32Array(NP), size: new Float32Array(NP),
  life: new Float32Array(NP), max: new Float32Array(NP), grav: new Float32Array(NP), drag: new Float32Array(NP), flags: new Uint8Array(NP), a0: new Float32Array(NP), s0: new Float32Array(NP), i: 0,
};
const partGeo = new THREE.BufferGeometry();
partGeo.setAttribute('position', new THREE.BufferAttribute(part.pos, 3));
partGeo.setAttribute('color', new THREE.BufferAttribute(part.col, 3));
partGeo.setAttribute('alpha', new THREE.BufferAttribute(part.alpha, 1));
partGeo.setAttribute('psize', new THREE.BufferAttribute(part.size, 1));
const partMat = new THREE.ShaderMaterial({
  vertexShader: `attribute float alpha; attribute float psize; attribute vec3 color; varying float vA; varying vec3 vC;
    void main(){ vA = alpha; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize; }`,
  fragmentShader: `varying float vA; varying vec3 vC; void main(){ if (vA < 0.02) discard; gl_FragColor = vec4(vC, vA); }`,
  transparent: true,
  depthWrite: false,
});
const partPts = new THREE.Points(partGeo, partMat);
partPts.frustumCulled = false;
scene.add(partPts);
const _c = new THREE.Color();
// flags: 1 = quica no chão, 2 = tremula (folha), 4 = cresce (fumaça)
function emit(x, y, z, vx, vy, vz, color, { life = 1, size = 1, grav = 0, drag = 0.5, flags = 0, alpha = 1 } = {}) {
  const i = part.i++ % NP;
  part.pos.set([x, y, z], i * 3);
  part.vel.set([vx, vy, vz], i * 3);
  _c.set(color);
  part.col.set([_c.r, _c.g, _c.b], i * 3);
  part.life[i] = part.max[i] = life;
  part.size[i] = part.s0[i] = size;
  part.grav[i] = grav;
  part.drag[i] = drag;
  part.flags[i] = flags;
  part.alpha[i] = part.a0[i] = alpha;
}
const prand = rng(999); // as partículas têm o seu próprio sorteio (o resto da cena não depende delas)
const pr = (a = -1, b = 1) => a + (b - a) * prand();
function updateParticles(dt, t) {
  const p = part;
  for (let i = 0; i < NP; i++) {
    if (p.life[i] <= 0) {
      p.alpha[i] = 0;
      continue;
    }
    p.life[i] -= dt;
    const k = i * 3;
    p.vel[k + 1] -= p.grav[i] * dt;
    const dr = 1 - p.drag[i] * dt;
    p.vel[k] *= dr;
    p.vel[k + 1] *= p.grav[i] ? 1 : dr;
    p.vel[k + 2] *= dr;
    if (p.flags[i] & 2) {
      p.vel[k] += Math.sin(t * 3 + i) * dt * 0.8;
      p.vel[k + 1] += Math.cos(t * 2.3 + i * 1.7) * dt * 0.5;
    }
    p.pos[k] += p.vel[k] * dt;
    p.pos[k + 1] += p.vel[k + 1] * dt;
    p.pos[k + 2] += p.vel[k + 2] * dt;
    if (p.flags[i] & 1) {
      const g = groundAt(p.pos[k], p.pos[k + 2], 0) + 0.01;
      if (p.pos[k + 1] < g && p.vel[k + 1] < 0) {
        p.pos[k + 1] = g;
        p.vel[k + 1] *= -0.3;
        p.vel[k] *= 0.5;
        p.vel[k + 2] *= 0.5;
      }
    }
    const u = p.life[i] / p.max[i];
    p.alpha[i] = p.a0[i] * Math.min(1, u * 3) * Math.min(1, (1 - u) * 12 + 0.3);
    if (p.flags[i] & 4) p.size[i] = p.s0[i] * (1 + (1 - u) * 1.5);
  }
  partGeo.attributes.position.needsUpdate = true;
  partGeo.attributes.color.needsUpdate = true;
  partGeo.attributes.alpha.needsUpdate = true;
  partGeo.attributes.psize.needsUpdate = true;
}
const chalkDust = (v, n = 1) => {
  for (let i = 0; i < n; i++) emit(v.x + pr(0, 0.04), v.y + pr(-0.02, 0.02), v.z + pr(-0.03, 0.03), pr(0.02, 0.15), pr(-0.1, 0.05), pr(-0.05, 0.05), '#fbf6ea', { life: pr(0.6, 1.4), grav: 0.6, drag: 2, alpha: 0.85 });
};
const stoneChips = (v, n = 5) => {
  for (let i = 0; i < n; i++) emit(v.x, v.y, v.z + 0.03, pr(-0.9, 0.9), pr(0.3, 1.5), pr(0.4, 1.4), prand() < 0.5 ? '#e4ceac' : '#bca282', { life: pr(0.6, 1.1), grav: 9, drag: 0.4, flags: 1 });
  emit(v.x, v.y, v.z + 0.05, pr(-0.2, 0.2), pr(0.05, 0.2), pr(0.1, 0.3), '#fae9cc', { life: 0.8, size: 2, drag: 2, alpha: 0.5, flags: 4 });
};
const goldSparks = (v, n = 18) => {
  for (let i = 0; i < n; i++) {
    const a = prand() * Math.PI * 2, r = pr(0.05, 0.45);
    emit(v.x + Math.cos(a) * r, v.y + 0.05, v.z + Math.sin(a) * r, Math.cos(a) * 0.15, pr(0.35, 0.9), Math.sin(a) * 0.15, prand() < 0.5 ? '#fff3a8' : '#f0d880', { life: pr(1.2, 2.2), drag: 0.8, alpha: 0.95 });
  }
};
const puff = (x, y, z, n = 4, spread = 1) => {
  for (let i = 0; i < n; i++) {
    const a = prand() * Math.PI * 2;
    emit(x + Math.cos(a) * 0.15, y + 0.05, z + Math.sin(a) * 0.15, Math.cos(a) * 0.6 * spread, pr(0.3, 0.6), Math.sin(a) * 0.6 * spread, '#e8d4b4', { life: 0.6, size: 2, drag: 2.5, alpha: 0.7, flags: 4 });
  }
};

// ── PÁSSAROS: um bando que cruza o céu (com sombra no chão) e uns pousados na platibanda da casa da lei ──
const birdM = lam({ color: '#3a2a28' });
const birdM2 = lam({ color: '#5a4540' });
function makeBird() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.26), birdM);
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), birdM2);
  head.position.set(0, 0.06, 0.14);
  g.add(head);
  const wings = [];
  for (const s of [-1, 1]) {
    const pv = new THREE.Group();
    pv.position.x = s * 0.05;
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.14), birdM2);
    w.position.x = s * 0.14;
    w.castShadow = true;
    pv.add(w);
    g.add(pv);
    wings.push(pv);
  }
  scene.add(g);
  return { g, wings, head };
}
const flock = Array.from({ length: 5 }, (_, i) => ({ ...makeBird(), off: [[0, 0], [0.9, -0.7], [-0.8, -0.9], [1.7, -1.5], [-1.6, -1.6]][i], ph: i * 1.3 }));
const perched = Array.from({ length: 3 }, (_, i) => ({ ...makeBird(), x: -6.6 + i * 1.7, z: ZN + 0.12, ph: i * 2.1 }));
function updateBirds(t) {
  // o bando: atravessa a praça na diagonal da tela a cada 15 s, do sudoeste para o nordeste, alto
  const P = 15, tau = (t + 9) % P, u = tau / 9;
  for (const b of flock) {
    const vis = u < 1;
    b.g.visible = vis;
    if (!vis) continue;
    const x = -26 + u * 44 + b.off[0], z = 12 - u * 30 + b.off[1], y = 7.5 + Math.sin(u * 3 + b.ph) * 0.4;
    b.g.position.set(x, y, z);
    b.g.rotation.y = Math.atan2(44, -30);
    const f = Math.sin(t * 14 + b.ph * 3) * 0.7;
    b.wings[0].rotation.z = f;
    b.wings[1].rotation.z = -f;
  }
  // os pousados: bicam, viram a cabeça, às vezes abrem a asa
  for (const b of perched) {
    const h = 3.9 + 0.28 + 0.045;
    const hop = Math.max(0, Math.sin(t * 0.7 + b.ph * 3) - 0.97) * 6;
    b.g.position.set(b.x + Math.sin(t * 0.3 + b.ph) * 0.15, h + hop * 0.12, b.z);
    b.g.rotation.y = 0.6 + Math.sin(t * 0.5 + b.ph) * 1.2;
    b.head.position.y = 0.06 - Math.max(0, Math.sin(t * 2.3 + b.ph * 5)) * 0.06;
    const f = hop > 0 ? Math.sin(t * 20) * 0.8 : 0.0;
    b.wings[0].rotation.z = f;
    b.wings[1].rotation.z = -f;
  }
}

// a fumaça das cozinhas lá embaixo (dia do Fogo: cozinhar é cumprir uma frase)
const SMOKES = [new THREE.Vector3(-8.5, LOW + 2.5, 18), new THREE.Vector3(19, LOW + 2.0, -4)];
// sombra de contato no pé do Escrivão
const blob = (() => {
  const { c, ctx } = canvas(16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - 7.5, y - 7.5) / 8;
      if (d < 1) {
        ctx.fillStyle = `rgba(30,18,20,${(0.7 * (1 - d * d)).toFixed(3)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: toTexture(c, null, false), transparent: true, depthWrite: false }));
  scene.add(m);
  return m;
})();

// ── O CÉU E O LONGE (desenhados na tela, atrás de tudo): o gradiente da tarde, as mesas de pedra no horizonte, o vale na névoa e A CASA, um
// cubo escuro do tamanho de um mundo lá longe (o horizonte é preso ao mundo: mexe com a câmera como uma coisa a ~14 m atrás da praça).
// De noite: as estrelas, e nelas alguns glifos (a escrita veio das constelações, MUNDO.md §8).
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    uHy: { value: 0.5 }, uCx: { value: 0 }, uMy: { value: 0.1 }, uMx: { value: 0.1 }, uU: { value: 0 }, uDusk: { value: 0 }, uNight: { value: 0 }, uT: { value: 0 },
    uRes: { value: new THREE.Vector2(W, H) }, tStars: { value: starTexture(256, 160, [{ id: 'luz', x: 60, y: 40, s: 70 }, { id: 'alguem', x: 170, y: 30, s: 60 }, { id: 'tempo', x: 210, y: 90, s: 64 }, { id: 'vida', x: 100, y: 110, s: 60 }], 9) },
    uFog0: { value: FOG },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform float uHy, uCx, uMy, uMx, uU, uDusk, uNight, uT; uniform vec2 uRes; uniform sampler2D tStars; uniform vec3 uFog0;
    varying vec2 vUv;
    // as cores daqui são sRGB (como as da paleta); a névoa da cena chega linear e sai linear no fim
    #define uFog pow(uFog0, vec3(1.0 / 2.2))
    float h1(float n){ return fract(sin(n * 91.345) * 43758.5453); }
    void main(){
      vec2 p = vUv * 2.0 - 1.0;
      float m = (p.y - uHy) / uMy;           // metros (de tela) acima do horizonte
      float xm = p.x / uMx + uU;             // metros na horizontal, presos ao mundo
      float a = clamp(m / 10.0, 0.0, 1.0);
      vec3 dLow = mix(vec3(0.941, 0.784, 0.565), vec3(1.0, 0.69, 0.43), uDusk);
      vec3 dMid = mix(vec3(0.769, 0.518, 0.471), vec3(0.66, 0.36, 0.42), uDusk);
      vec3 dTop = mix(vec3(0.353, 0.431, 0.596), vec3(0.24, 0.30, 0.46), uDusk);
      vec3 day = mix(mix(dLow, dMid, smoothstep(0.0, 0.4, a)), dTop, smoothstep(0.4, 1.0, a));
      vec3 nig = mix(mix(vec3(0.17, 0.23, 0.35), vec3(0.11, 0.14, 0.22), smoothstep(0.0, 0.35, a)), vec3(0.04, 0.035, 0.07), smoothstep(0.35, 1.0, a));
      vec3 col = mix(day, nig, uNight);
      // as estrelas (presas à tela: estão no infinito) e o seu cintilar
      vec2 sp = floor(vUv * uRes);
      vec3 st = texture2D(tStars, vec2((sp.x + 0.5) / 256.0, 1.0 + (sp.y - uRes.y + 0.5) / 160.0)).rgb;
      float tw = 0.65 + 0.35 * sin(uT * 2.7 + h1(sp.x * 7.0 + sp.y * 131.0) * 40.0);
      col += st * tw * smoothstep(0.35, 1.0, uNight) * smoothstep(0.5, 3.0, m);
      // as mesas de pedra no horizonte (chapadas de topo reto)
      float cellW = 9.0;
      float id = floor(xm / cellW), fx = fract(xm / cellW);
      float hm = h1(id) > 0.45 ? (0.35 + h1(id + 7.0) * 0.6) * smoothstep(0.0, 0.08, fx) * smoothstep(1.0, 0.85 - h1(id + 3.0) * 0.4, fx) : 0.0;
      hm = max(hm, 0.12 + 0.12 * h1(floor(xm / 2.5)));
      vec3 mesa = mix(mix(vec3(0.78, 0.55, 0.50), vec3(0.62, 0.40, 0.42), uDusk), vec3(0.11, 0.12, 0.2), uNight);
      if (m < hm) col = mesa;
      // o vale, embaixo do horizonte: a névoa
      if (m < 0.0) {
        // o vale: camadas de morros cada vez mais perto (mais escuras), na névoa
        col = mix(uFog, uFog * 0.8, clamp(-m / 8.0, 0.0, 1.0));
        for (int k = 1; k <= 3; k++) {
          float fk = float(k);
          float rid = -1.1 * fk + 0.35 * sin(xm * (0.21 + 0.07 * fk) + fk * 2.0) + 0.2 * sin(xm * 0.53 + fk);
          if (m < rid) col = mix(uFog, mix(vec3(0.55, 0.36, 0.32), vec3(0.06, 0.07, 0.12), uNight), 0.18 + 0.14 * fk);
        }
      }
      // A CASA: um cubo escuro sobre o horizonte (duas faces e o topo, vistos da mesma câmera)
      float dx = (p.x - uCx) / uMx;
      float w = 2.0, T = 2.5, B = -1.0;
      float sl = 0.574;
      vec3 casa = vec3(-1.0);
      if (abs(dx) < w) {
        float yTop = T + abs(dx) * sl, yBot = B + abs(dx) * sl;
        if (m > yBot && m < yTop) casa = dx < 0.0 ? vec3(0.17, 0.16, 0.24) : vec3(0.11, 0.105, 0.15);
        // o topo (losango)
        if (m >= yTop && m < T + (2.0 * w - abs(dx)) * sl) casa = vec3(0.25, 0.24, 0.34);
        // a quina acesa pelo poente
        if (dx < 0.0 && dx > -0.12 && m > yBot && m < yTop) casa = mix(vec3(0.55, 0.38, 0.40), vec3(0.17, 0.16, 0.24), uNight);
      }
      if (casa.x >= 0.0) col = mix(casa, uFog, (1.0 - uNight) * 0.22 + 0.04) * mix(1.0, 0.6, uNight);
      // o morro mais perto passa na frente do pé da Casa
      float rid1 = -0.9 + 0.3 * sin(xm * 0.37 + 1.0) + 0.15 * sin(xm * 0.9);
      if (m < rid1) col = mix(uFog, mix(vec3(0.55, 0.36, 0.32), vec3(0.06, 0.07, 0.12), uNight), 0.5) * mix(1.0, 0.8, 1.0 - uNight);
      gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
    }`,
  depthTest: false,
  depthWrite: false,
});
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const skyScene = new THREE.Scene();
{
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
  q.frustumCulled = false;
  skyScene.add(q);
}
const HORIZON_V = 14; // onde o horizonte "fica" (atrás do morro)
const CASA_U = 21; // a Casa, um pouco à esquerda do telhado do elevador

// ── pós-processo (de apps/sentenca/src/scene/engine/post.ts): paleta fixa por tabela 3D, contorno pela profundidade, pontilhado ──
const PALETTE = [
  '#000000', '#0b0912', '#1c1b26', '#2c2a3e', '#403e56', '#55536e', '#6e6c8a', '#8e8ca8',
  '#1d1816', '#3a2a28', '#5a4540', '#7a5e54', '#9c7d6c', '#b89a84', '#c2a48e',
  '#4a3a44', '#6a5462', '#8a6e78', '#a88a8c', '#c4a6a0',
  '#2a180e', '#4a2c1c', '#6a4028', '#8c5a38', '#a05030', '#b07a4c', '#c88a4c', '#d8a070', '#e8b878', '#f0c890', '#ffe0b0',
  '#d6bc9c', '#e4ceac', '#f0dcbc', '#fae9cc', '#fff4e0',
  '#a08668', '#ae9474', '#bca282', '#c8b08c', '#9a7a70', '#b09088',
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8',
  '#123a4a', '#1f7a90', '#2ab8d6', '#d8ffff',
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  '#4a1020', '#a02840',
  '#2c3a24', '#4a5a30', '#6a7a40', '#8e9a58', '#a08a50',
  '#4a3a7a', '#7a5ab0', '#b18cff',
  '#1c2438', '#2c3a58', '#3e4e76', '#5a6e98', '#8098c0', '#aabcdc',
  '#8c5a6a', '#c48478', '#e8a890',
  '#5e7068', '#7f958c', '#e9f0e6', '#ffffff',
];
function buildLut(pal) {
  const pv = pal.map((h) => {
    const n = parseInt(h.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  });
  const L = 48;
  const d = new Uint8Array(L * L * L * 4);
  for (let bz = 0; bz < L; bz++)
    for (let gy = 0; gy < L; gy++)
      for (let rx = 0; rx < L; rx++) {
        const cr = (rx + 0.5) / L, cg = (gy + 0.5) / L, cb = (bz + 0.5) / L;
        let best = 0, bd = 1e9;
        for (let i = 0; i < pv.length; i++) {
          const p = pv[i];
          const dd = (cr - p[0]) ** 2 * 0.6 + (cg - p[1]) ** 2 + (cb - p[2]) ** 2 * 0.45;
          if (dd < bd) (bd = dd), (best = i);
        }
        const o = ((bz * L + gy) * L + rx) * 4;
        d[o] = Math.round(pv[best][0] * 255);
        d[o + 1] = Math.round(pv[best][1] * 255);
        d[o + 2] = Math.round(pv[best][2] * 255);
        d[o + 3] = 255;
      }
  const t = new THREE.Data3DTexture(d, L, L, L);
  t.format = THREE.RGBAFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
const postMat = new THREE.ShaderMaterial({
  uniforms: {
    tRoom: { value: rt.texture },
    tDepth: { value: rt.depthTexture },
    tLut: { value: Q.has('nolut') ? null : buildLut(PALETTE) },
    uRes: { value: new THREE.Vector2(W, H) },
    uNear: { value: NEAR },
    uFar: { value: FAR },
    uLut: { value: Q.has('nolut') ? 0 : 1 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tRoom; uniform sampler2D tDepth; uniform highp sampler3D tLut;
    uniform vec2 uRes; uniform float uNear; uniform float uFar; uniform float uLut;
    varying vec2 vUv;
    vec3 shoulder(vec3 c){ const float K = 0.7; vec3 x = max(c - K, 0.0); return min(c, vec3(K)) + (1.0 - K) * x / (x + 0.2); }
    float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
    float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }
    // câmera ortográfica: a profundidade já é linear (metros)
    float Z(vec2 uv){ return uNear + texture2D(tDepth, uv).r * (uFar - uNear); }
    void main(){
      vec2 o = 1.0 / uRes;
      vec3 c = texture2D(tRoom, vUv).rgb;
      float zc = Z(vUv);
      // o contorno: só do lado de LÁ da borda (o pixel mais longe que os vizinhos), como em Sentença
      float lx = 2.0 * zc - Z(vUv - vec2(o.x, 0.0)) - Z(vUv + vec2(o.x, 0.0));
      float ly = 2.0 * zc - Z(vUv - vec2(0.0, o.y)) - Z(vUv + vec2(0.0, o.y));
      float edge = step(0.35, max(lx, ly)) * step(zc, uFar - 2.0);
      // brilho barato
      vec3 glow = vec3(0.0);
      for (int k = 0; k < 8; k++) { float a = float(k) * 0.7853982; glow += max(texture2D(tRoom, vUv + vec2(cos(a), sin(a)) * o * 2.0).rgb - 0.8, 0.0); }
      c += glow * 0.1;
      c = shoulder(c);
      c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
      c *= mix(1.0, 0.45, edge);
      c += (bayer4(floor(vUv * uRes)) - 0.47) * 0.03;
      c = clamp(c, 0.0, 1.0);
      gl_FragColor = vec4(uLut > 0.5 ? texture(tLut, c).rgb : c, 1.0);
    }`,
  depthTest: false,
  depthWrite: false,
});
const postScene = new THREE.Scene();
{
  const pq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
  pq.frustumCulled = false;
  postScene.add(pq);
}
const blitMat = new THREE.ShaderMaterial({
  uniforms: { tSrc: { value: rtPost.texture } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }',
  depthTest: false,
  depthWrite: false,
});
const blitScene = new THREE.Scene();
{
  const bq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blitMat);
  bq.frustumCulled = false;
  blitScene.add(bq);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, true);
  H = PIX_H;
  W = Math.round((PIX_H * w) / h);
  rt.setSize(W, H);
  rtPost.setSize(W, H);
  postMat.uniforms.uRes.value.set(W, H);
  skyMat.uniforms.uRes.value.set(W, H);
  setView(VIEW_H);
}
function setView(v) {
  VIEW_H = v;
  const a = W / H;
  cam.left = (-VIEW_H * a) / 2;
  cam.right = (VIEW_H * a) / 2;
  cam.top = VIEW_H / 2;
  cam.bottom = -VIEW_H / 2;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ── O SOM ──
let snd = null, offline = false, audioT0 = 0;
const at = () => (offline ? simT - audioT0 : snd.ctx.currentTime + 0.02);
const sfx = (name, o) => snd && snd.one(name, at(), o);
function startLoops(s, t) {
  // o vento (sempre, baixo), a água do canal (no ponto do canal mais perto do ouvido), a cascata, o fogo dos braseiros
  s.loop('wind', t, { vol: () => 0.3 * (1 - 0.4 * NIGHT), lp: 1400 });
  s.loop('wind', t, { vol: () => 0.12, rate: 0.62, lp: 500, offset: 7 });
  s.loop('c2_trickle', t, { vol: () => 0.55, pos: () => ({ x: CH_X, y: 0, z: THREE.MathUtils.clamp(s.L.z, ZN + 1, PZ1) }), ref: 3.5, lp: 3200 });
  s.loop('c2_trickle', t, { vol: () => 0.7, pos: () => ({ x: CH_X, y: -1.5, z: PZ1 + 0.6 }), ref: 4, rate: 0.85, offset: 5 });
  s.loop('c2_trickle', t, { vol: () => 0.45, pos: () => ({ x: CH_X, y: 0.8, z: ZN + 0.6 }), ref: 3, rate: 1.15, offset: 9 });
  for (const f of fires) s.loop('fire', t, { vol: () => 0.5 * f.on, pos: () => ({ x: f.x, y: 1.2, z: f.z }), ref: 3, offset: f.x * 3 });
}
async function startAudio() {
  if (snd || offline) return;
  const ctx = new AudioContext();
  const s = new Sound(ctx);
  await s.load();
  snd = s;
  startLoops(s, ctx.currentTime);
  document.getElementById('hint').textContent += ' · som ligado';
}
addEventListener('pointerdown', startAudio);
addEventListener('keydown', startAudio);

// ── OS CONTÁVEIS ──
const npcs = [];
let NIGHT = 0; // 0 = fim de tarde, 1 = a Noite das Constelações
const look = (n) => THREE.MathUtils.smoothstep(NIGHT, 0.25, 0.7) * n;
function addNpc(cfg, update) {
  const f = makeFigure(cfg);
  scene.add(f.root);
  const n = { f, update, st: {}, pos: f.root.position, yaw: 0 };
  npcs.push(n);
  return n;
}
const yawTo = (from, x, z) => Math.atan2(x - from.x, z - from.z);
// um caminho com paradas, como função do tempo (determinístico): [{ p: [x, z], wait }]
function pathWalker(pts, speed) {
  const seg = [];
  let t = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    if (a.wait) seg.push({ t0: t, t1: (t += a.wait), a: a.p, b: a.p, wait: true });
    const d = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
    if (d > 0.01) seg.push({ t0: t, t1: (t += d / speed), a: a.p, b: b.p, d0: 0 });
  }
  let dist = 0;
  for (const s of seg) {
    s.d0 = dist;
    if (!s.wait) dist += Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
  }
  const period = t;
  return (time) => {
    const tt = ((time % period) + period) % period;
    const s = seg.find((s) => tt >= s.t0 && tt < s.t1) ?? seg[0];
    const k = (tt - s.t0) / (s.t1 - s.t0);
    const x = s.a[0] + (s.b[0] - s.a[0]) * k, z = s.a[1] + (s.b[1] - s.a[1]) * k;
    const yaw = Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    const segLen = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
    return { x, z, yaw: s.wait ? null : yaw, moving: !s.wait, dist: s.d0 + segLen * k, seg: s, k, tt, period };
  };
}
const TUNIC = { linho: '#e4ceac', ocre: '#c88a4c', barro: '#a05030', anil: '#4a3a7a', mar: '#1f7a90', oliva: '#6a7a40', rosa: '#8c5a6a', creme: '#f0dcbc' };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// 1. O ESCRITOR: um adulto escreve um boato novo a giz no muro da sombra (EU DAR TRÊS ÁGUA ?, uma promessa: §19), traço a traço;
// o braço segue o giz, o pó cai, e a "voz" dele é o som do giz
addNpc({ age: 'adult', tunic: TUNIC.anil, trim: '#d4ac4e', seed: 31 }, (n, t, dt) => {
  const s = n.st;
  if (s.n == null) Object.assign(s, { n: wTex.total * 0.18, mode: 'write', wait: 0, scr: 0, gi: 0 });
  const RATE = 26;
  if (NIGHT > 0.4) s.mode = s.mode === 'write' ? 'rest' : s.mode;
  else if (s.mode === 'rest') s.mode = 'write';
  if (s.mode === 'write') {
    if (s.wait > 0) s.wait -= dt;
    else {
      const before = s.n;
      s.n = Math.min(wTex.total, s.n + RATE * dt);
      const gs = wTex.glyphStarts;
      const nextG = gs.find((g) => g > before && g <= s.n);
      if (nextG != null) (s.n = nextG), (s.wait = 0.75); // entre um glifo e outro, a mão sobe e ele olha
      if ((s.scr -= dt) <= 0 && s.n > before) {
        s.scr = 0.16 + (s.n % 3) * 0.03;
        const p = wAt(s.n);
        sfx(s.n % 2 ? 'chalk1' : 'chalk2', { vol: 0.75, rate: 0.9 + ((s.n * 7) % 5) * 0.06, pos: p, ref: 4, offset: (s.n * 0.13) % 0.35, dur: 0.18 });
      }
      if (Math.floor(s.n) % 4 === 0 && s.n > before) chalkDust(wAt(s.n), 1);
      if (s.n >= wTex.total) (s.mode = 'look'), (s.wait = 3.5);
    }
    wTex.reveal(s.n);
  } else if (s.mode === 'look') {
    if ((s.wait -= dt) <= 0) (s.mode = 'erase'), (s.wait = 1.6), sfx('erase', { vol: 0.6, pos: wAt(wTex.total / 2), ref: 4 });
  } else if (s.mode === 'erase') {
    s.wait -= dt;
    wMesh.material.opacity = Math.max(0, s.wait / 1.6);
    if (s.wait <= 0) (s.n = 0), wTex.reveal(0), (wMesh.material.opacity = 1), (s.mode = 'write');
  }
  // o corpo acompanha o glifo da vez, um passo para o lado
  const hand = wAt(s.n);
  const gz = hand.z + 0.28;
  s.z = s.z == null ? gz : s.z + (gz - s.z) * (1 - Math.exp(-dt * 1.5));
  const moving = Math.abs(gz - s.z) > 0.06;
  s.ph = (s.ph ?? 0) + (moving ? dt * 7 : 0);
  n.pos.set(XW + 0.68, 0, s.z);
  n.f.root.rotation.y = -Math.PI / 2;
  const writing = s.mode === 'write' && s.wait <= 0;
  const erasing = s.mode === 'erase';
  const tgt = writing ? hand : erasing ? v3(XW + 0.05, WRITE.y + Math.sin(t * 9) * 0.12, WRITE.z + Math.sin(t * 5) * 0.5) : v3(XW + 0.35, 1.25, s.z - 0.15);
  n.f.pose({ t, walk: s.ph, amt: moving ? 0.5 : 0, armR: { target: tgt, pole: v3(-0.8, -0.3, -0.3), w: 1 }, armL: { x: 0.1, z: 0.12, el: -0.5 }, headYaw: s.mode === 'look' ? 0.15 : 0, headPitch: 0.05, lookUp: look(1) }, dt);
});

// 2. O CANTEIRO: talha uma verdade nova na fachada (ÁGUA CAMINHO NOVO, CONFIRMADO), o cinzel na esquerda, o maço na direita; a cada golpe
// a pedra cede um pouco, salta lasca, e o glifo pronto brilha um instante
const chisel = box(0.03, 0.03, 0.2, lam({ color: '#6e6c8a' }), 0, 0, 0, { recv: false });
const mallet = new THREE.Group();
{
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.1), M.wood);
  const hn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.22), lam({ color: '#a06a3c' }));
  hn.position.z = -0.1;
  hd.castShadow = true;
  mallet.add(hd, hn);
  scene.add(mallet);
}
addNpc({ age: 'adult', tunic: TUNIC.barro, trim: '#e4ceac', seed: 47 }, (n, t, dt) => {
  const s = n.st;
  if (s.n == null) Object.assign(s, { n: cTex.total * 0.5, hitT: 0, pause: 0, glow: 0, mode: 'carve', ph: 0 });
  const PER = 0.55; // um golpe a cada 0,55 s
  if (NIGHT > 0.4) s.mode = 'rest';
  else if (s.mode === 'rest') s.mode = 'carve';
  let swing = 0;
  if (s.mode === 'carve') {
    if (s.pause > 0) s.pause -= dt;
    else {
      s.hitT += dt;
      swing = s.hitT / PER;
      if (s.hitT >= PER) {
        s.hitT -= PER;
        const before = s.n;
        s.n = Math.min(cTex.total, s.n + 6);
        const p = cAt(s.n);
        stoneChips(p, 4);
        sfx('latch', { vol: 0.55, rate: 1.35 + ((s.n * 3) % 4) * 0.04, pos: p, ref: 4.5, hp: 600 });
        sfx('bounce4', { vol: 0.35, rate: 1.7, pos: p, ref: 4.5 });
        const gs = cTex.glyphStarts;
        if (gs.find((g) => g > before && g <= s.n) || s.n >= cTex.total) {
          s.glow = 1;
          s.pause = 1.1;
          goldSparks(p, 6);
        }
        if (s.n >= cTex.total) (s.mode = 'admire'), (s.pause = 5);
      }
    }
  } else if (s.mode === 'admire') {
    s.pause -= dt;
    if (s.pause <= 0) (s.n = 0), cTex.reveal(0), (s.mode = 'carve');
  }
  cTex.reveal(s.n);
  s.glow = Math.max(0, s.glow - dt * 0.8);
  cMesh.material.emissiveIntensity = 0.42 + s.glow * 1.1;
  const p = cAt(s.n);
  const gx = Math.min(p.x, CARVE.x + 1.6) - 0.15;
  s.x = s.x == null ? gx : s.x + (gx - s.x) * (1 - Math.exp(-dt * 1.2));
  const moving = Math.abs(gx - s.x) > 0.06;
  s.ph += moving ? dt * 7 : 0;
  n.pos.set(s.x, 0, ZN + 0.62);
  n.f.root.rotation.y = Math.PI;
  const tip = v3(p.x, p.y, ZN + 0.03);
  const butt = v3(p.x + 0.04, p.y - 0.03, ZN + 0.23);
  const carving = s.mode === 'carve';
  // o maço: sobe devagar e desce rápido no cabo do cinzel
  const k = carving && s.pause <= 0 ? (swing < 0.8 ? swing / 0.8 : 1 - (swing - 0.8) / 0.2) : 0.3;
  const up = v3(butt.x - 0.12, butt.y + 0.38 * k, butt.z + 0.2 * k);
  n.f.pose({ t, walk: s.ph, amt: moving ? 0.5 : 0, lean: 0.08, armL: carving ? { target: butt, pole: v3(0.8, -0.3, -0.2), w: 1 } : { x: 0, z: 0.1 }, armR: carving ? { target: up, pole: v3(-0.8, -0.2, -0.3), w: 1 } : { x: 0.1, z: 0.1 }, headPitch: 0.15, lookUp: look(1) }, dt);
  chisel.visible = mallet.visible = carving;
  if (carving) {
    chisel.position.copy(tip).lerp(butt, 0.5);
    chisel.lookAt(butt);
    n.f.armR.hand.getWorldPosition(mallet.position);
    mallet.position.y -= 0.06;
    mallet.rotation.set(-0.4 - k * 0.6, 0.2, 0);
  }
});

// 3. A PRAÇA DE LANCE: o velho (o juiz, que não julga: lança, §14) pega o dado, sacode, lança sobre a mesa; o dado quica, rola e pousa; a
// PERGUNTA da lousa vira CONFIRMADO e o glifo do tampo acende. Três assistem.
const THROW_P = 26, THROW_OFF = 10.6; // o lance acontece em τ = 4,1 (no vídeo, t ≈ 14,7 s)
const die = { st: 'rest', p: dieMesh.position.clone(), v: v3(0, 0, 0), w: v3(0, 0, 0), bounces: 0, conf: 0, snapT: 0 };
const _q = new THREE.Quaternion(), _qs = new THREE.Quaternion(), _ax = new THREE.Vector3();
const UPV = v3(0, 1, 0);
function snapQuat(q, out) {
  // o lado do dado mais virado para cima vai para cima de vez
  let best = null, bd = -2;
  for (const a of [v3(1, 0, 0), v3(-1, 0, 0), v3(0, 1, 0), v3(0, -1, 0), v3(0, 0, 1), v3(0, 0, -1)]) {
    a.applyQuaternion(q);
    if (a.y > bd) (bd = a.y), (best = a);
  }
  return out.setFromUnitVectors(best, UPV).multiply(q);
}
const elder = addNpc({ age: 'elder', tunic: TUNIC.creme, trim: '#a87a28', seed: 59 }, (n, t, dt) => {
  const tau = (((t - THROW_OFF) % THROW_P) + THROW_P) % THROW_P;
  n.pos.set(0.35, 0.16, -1.72);
  n.f.root.rotation.y = 0.1;
  const handPos = new THREE.Vector3();
  n.f.armR.hand.getWorldPosition(handPos);
  let armR = { x: 0.1, z: 0.1 }, armL = { x: 0.15, z: 0.1, el: -0.6 };
  const restP = v3(0.32, TABLE_Y + 0.17, -0.38);
  if (tau < 0.2 && die.st !== 'rest' && die.st !== 'held') die.st = 'rest';
  if (tau < 1.6) {
    // estende a mão ao dado e pega
    const k = THREE.MathUtils.smoothstep(tau, 0.2, 1.0);
    armR = { target: v3(restP.x, restP.y + 0.08, restP.z), w: k, pole: v3(-0.8, 0, -0.5) };
    if (tau > 1.0 && die.st === 'rest') die.st = 'held';
  } else if (tau < 3.6) {
    // segura junto ao peito, a outra mão por cima (sacode devagar)
    const sh = Math.sin(tau * 14) * 0.03 * (tau > 2.4 ? 1 : 0);
    armR = { target: v3(0.32 + sh, 1.35, -1.38), w: 1, pole: v3(-0.8, -0.2, -0.5) };
    armL = { target: v3(0.38, 1.42, -1.36), w: 1, pole: v3(0.8, -0.2, -0.5) };
    if (Math.abs(tau - 2.7) < dt / 2 || Math.abs(tau - 3.2) < dt / 2) sfx('put1', { vol: 0.25, rate: 1.6, pos: n.pos, ref: 4 });
  } else if (tau < 4.1) {
    // o braço sobe para trás
    const k = (tau - 3.6) / 0.5;
    armR = { target: v3(0.45, 1.35 + 0.45 * k, -1.55 - 0.2 * k), w: 1, pole: v3(-0.8, -0.2, -0.5) };
  } else if (tau < 4.45) {
    // e solta, para a frente
    const k = (tau - 4.1) / 0.35;
    armR = { target: v3(0.35, 1.8 - 0.5 * k, -1.75 + 0.75 * k), w: 1, pole: v3(-0.8, -0.2, -0.5) };
    if (die.st === 'held') {
      die.st = 'fly';
      die.p.copy(handPos);
      // voa até o meio da mesa em 0,42 s
      const land = v3(-0.1, TABLE_Y + 0.17, 0.15), T = 0.42;
      die.v.set((land.x - die.p.x) / T, (land.y - die.p.y) / T + 0.5 * 9.8 * T, (land.z - die.p.z) / T);
      die.w.set(11, 4, -7);
      die.bounces = 0;
      sfx('throw1', { vol: 0.55, pos: handPos, ref: 4 });
    }
  } else if (tau > 6.4 && tau < 8.8) {
    // o velho abre a mão para a mesa: está confirmado
    armR = { x: -0.9, z: 0.15, el: -0.3 };
  }
  if (die.st === 'held') die.p.copy(handPos).add(v3(0, -0.02, 0.08));
  const watchDie = Math.atan2(die.p.x - n.pos.x, die.p.z - n.pos.z) - 0.1;
  n.f.pose({ t, armR, armL, headYaw: THREE.MathUtils.clamp(watchDie, -0.8, 0.8), headPitch: 0.35, lookUp: look(1) }, dt);
  if (tau > THROW_P - 2 && die.conf > 0) (die.conf = 0), slate.draw(false), confGlyph.draw(false);
});
function updateDie(dt, t) {
  if (die.st === 'fly' || die.st === 'roll') {
    die.v.y -= 9.8 * dt;
    die.p.addScaledVector(die.v, dt);
    const floor = TABLE_Y + 0.17;
    // o dado não sai da mesa (a borda tem um rebordo)
    const rr = Math.hypot(die.p.x, die.p.z);
    if (die.p.y < floor + 0.3 && rr > 0.78) {
      die.p.x *= 0.78 / rr;
      die.p.z *= 0.78 / rr;
      die.v.x *= -0.3;
      die.v.z *= -0.3;
    }
    if (die.p.y < floor) {
      die.p.y = floor;
      if (die.v.y < -0.8 && die.bounces < 3) {
        die.bounces++;
        die.v.y *= -0.38;
        die.v.x *= 0.35;
        die.v.z *= 0.35;
        die.w.multiplyScalar(0.6);
        sfx(['bounce1', 'bounce2', 'bounce3'][die.bounces - 1], { vol: 0.8 / die.bounces, rate: 1.25, pos: die.p, ref: 4 });
        if (die.bounces === 1) sfx('put2', { vol: 0.7, rate: 1.0, pos: die.p, ref: 4 });
      } else if (die.st === 'fly') {
        die.st = 'roll';
        die.v.y = 0;
        sfx('roll', { vol: 0.5, rate: 1.9, pos: die.p, ref: 4, dur: 0.45, fadeOut: 0.25 });
      } else die.v.y = 0;
    }
    if (die.st === 'roll') {
      die.v.multiplyScalar(1 - dt * 9);
      die.w.multiplyScalar(1 - dt * 9);
      if (die.v.length() < 0.08) {
        die.st = 'snap';
        die.snapT = 0;
        snapQuat(dieMesh.quaternion, _qs);
        _q.copy(dieMesh.quaternion);
      }
    }
    _ax.copy(die.w);
    const ang = _ax.length() * dt;
    if (ang > 0) dieMesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(_ax.normalize(), ang));
  } else if (die.st === 'snap') {
    die.snapT += dt;
    dieMesh.quaternion.slerpQuaternions(_q, _qs, Math.min(1, die.snapT / 0.22));
    if (die.snapT >= 0.22) {
      die.st = 'still';
      die.confT = 0;
      sfx('put1', { vol: 0.8, rate: 0.95, pos: die.p, ref: 4 });
    }
  } else if (die.st === 'still' && die.confT != null) {
    die.confT += dt;
    if (die.confT > 0.45 && die.conf === 0) {
      // CONFIRMADO
      die.conf = 1;
      die.glow = 1;
      slate.draw(true, 1);
      confGlyph.draw(true);
      goldSparks(v3(0, TABLE_Y, 0), 24);
      sfx('plate2', { vol: 0.8, rate: 0.8, pos: v3(0, 1, 0), ref: 5 });
      sfx('locked', { vol: 0.55, rate: 0.85, pos: v3(0, 1, 0), ref: 5 });
      sfx('gong', { vol: 0.16, rate: 0.6, pos: v3(0, 1, 0), ref: 8, lp: 1800 });
    }
  }
  if (die.st === 'rest' || die.st === 'still') {
    if (die.st === 'rest') die.p.set(0.32, TABLE_Y + 0.17, -0.38);
  }
  dieMesh.position.copy(die.p);
  die.glow = Math.max(0, (die.glow ?? 0) - dt * 0.35);
  const g = die.glow;
  confGlyph.mat.emissiveIntensity = 0.15 + (die.conf ? 0.5 : 0) + g * 1.6;
  slate.mat.emissiveIntensity = 0.2 + g * 0.8;
  glowRing.material.opacity = g * 0.9;
  confLight.intensity = g * 3.5;
  if (g > 0.3 && prand() < g * 0.3) goldSparks(v3(0, TABLE_Y, 0), 1);
}
// os que assistem ao lance: olham o dado; quando ele confirma, levantam a mão (vista e aceita)
for (const [x, z, age, tunic, seed, delay] of [[1.62, -0.7, 'adult', TUNIC.oliva, 71, 0.2], [-1.55, -0.95, 'adult', TUNIC.rosa, 73, 0.45], [0.75, 1.62, 'child', TUNIC.ocre, 75, 0.1]]) {
  addNpc({ age, tunic, seed, trim: '#e4ceac' }, (n, t, dt) => {
    n.pos.set(x, 0.16, z);
    n.f.root.rotation.y = Math.atan2(-x, -z);
    const yaw = Math.atan2(die.p.x - x, die.p.z - z) - n.f.root.rotation.y;
    const conf = die.conf && die.confT != null ? THREE.MathUtils.smoothstep(die.confT - delay, 0.5, 1.0) * (1 - THREE.MathUtils.smoothstep(die.confT - delay, 3.2, 4.0)) : 0;
    n.f.pose({ t, headYaw: THREE.MathUtils.clamp(((yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -0.9, 0.9), headPitch: age === 'child' ? 0.05 : 0.3, armR: { x: -2.3 * conf, z: 0.15, el: -0.4 * conf }, lookUp: look(1) }, dt);
  });
}

// 4. A CRIANÇA QUE JOGA DADO no chão (só criança pode jogar por diversão, §30): senta, joga, olha, pega de volta
const kidDie = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), [3, 4, 5, 2, 1, 6].map((k) => lam({ map: dieFace(k) })));
kidDie.castShadow = true;
scene.add(kidDie);
const KID = { x: -8.7, z: 5.5, yaw: 0.75 };
addNpc({ age: 'child', tunic: TUNIC.mar, trim: '#f0d880', seed: 83 }, (n, t, dt) => {
  const s = n.st;
  const P = 3.4, tau = t % P;
  n.pos.set(KID.x, 0, KID.z);
  n.f.root.rotation.y = KID.yaw;
  const fwd = v3(Math.sin(KID.yaw), 0, Math.cos(KID.yaw));
  const side = v3(Math.cos(KID.yaw), 0, -Math.sin(KID.yaw));
  const hand = new THREE.Vector3();
  n.f.armR.hand.getWorldPosition(hand);
  const spot = v3(KID.x, 0.055, KID.z).addScaledVector(fwd, 0.55 + ((Math.floor(t / P) * 37) % 5) * 0.04).addScaledVector(side, -0.12);
  let armR, lean = 0;
  if (tau < 0.5) {
    armR = { target: v3(KID.x, 0.55, KID.z).addScaledVector(fwd, 0.1).addScaledVector(side, -0.18 + tau * 0.1), w: 1 };
    s.p = hand.clone().add(v3(0, -0.03, 0));
    s.flying = false;
  } else if (tau < 1.4) {
    armR = { x: -1.2, z: 0.2, el: -0.2 };
    const k = (tau - 0.5) / 0.9;
    // três quiques cada vez menores
    const seg = k < 0.5 ? [0, 0.5, 0.35] : k < 0.8 ? [0.5, 0.8, 0.12] : [0.8, 1, 0.04];
    const u = (k - seg[0]) / (seg[1] - seg[0]);
    const from = s.p0 ?? (s.p0 = hand.clone());
    const pos = from.clone().lerp(spot, Math.min(1, k * 1.2));
    pos.y = (k < 0.5 ? from.y * (1 - u) + 0.055 * u : 0.055) + Math.sin(Math.PI * u) * seg[2];
    s.p = pos;
    const b = Math.floor(k / 0.5 + (k > 0.8 ? 1 : 0));
    if (b !== s.lastB) {
      s.lastB = b;
      if (k > 0.05) sfx(['bounce2', 'bounce3', 'bounce4'][Math.min(2, b)], { vol: 0.35, rate: 1.8, pos: spot, ref: 3 });
    }
    kidDie.rotation.set(t * 9, t * 6, 0);
    s.rot = kidDie.rotation.clone();
  } else {
    s.p0 = null;
    s.lastB = -1;
    s.p = spot;
    lean = tau < 2.6 ? 0.35 : 0.5;
    armR = tau < 2.6 ? { x: 0.2, z: 0.1 } : { target: spot.clone().add(v3(0, 0.06, 0)), w: THREE.MathUtils.smoothstep(tau, 2.6, 3.0), pole: v3(-0.6, 0.2, -0.4) };
    if (s.rot) kidDie.rotation.set(Math.round(s.rot.x / (Math.PI / 2)) * (Math.PI / 2), s.rot.y, Math.round(s.rot.z / (Math.PI / 2)) * (Math.PI / 2));
  }
  kidDie.position.copy(s.p ?? spot);
  n.f.pose({ t, sit: 1, ground: true, lean, armR, armL: { x: -0.3, z: 0.4, el: -0.3 }, headPitch: 0.45 - lean * 0.3, lookUp: look(1) }, dt);
});

// 5. A FAMÍLIA à mesa, escrevendo uns para os outros (amar é escrever o padrão do outro ao lado do seu, §12). O filho herda pedaços do padrão
// dos dois mais velhos: a família se vê no corpo.
const famSlates = [];
function smallSlate(x, z, rot, words, seed) {
  const w = writingTexture([words], { cell: 9, gap: 3, pad: 3, mode: 'giz', seed });
  const g = new THREE.PlaneGeometry(w.w / 26, w.h / 26).rotateX(-Math.PI / 2);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w.w / 26 + 0.06, w.h / 26 + 0.06).rotateX(-Math.PI / 2), M.dark);
  back.position.set(x, 0.785, z);
  back.rotation.y = rot;
  scene.add(back);
  const m = new THREE.Mesh(g, lam({ map: w.tex, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: w.tex, emissiveIntensity: 0.3 }));
  m.position.set(x, 0.79, z);
  m.rotation.y = rot;
  scene.add(m);
  const s = { w, m, x, z, rot, n: 0 };
  famSlates.push(s);
  return s;
}
const slA = smallSlate(FAM.x + 0.2, FAM.z - 0.15, 0, ['pai', 'amigo'], 41);
const slB = smallSlate(FAM.x - 0.5, FAM.z + 0.05, Math.PI / 2, ['filho', 'bom'], 43);
const famA = makeFigure({ age: 'adult', seed: 91 });
const famB = makeFigure({ age: 'elder', seed: 93 });
const inherit = { head: [...famA.cells.head.slice(0, 2), ...famB.cells.head.slice(0, 1)], arm: famA.cells.arm.slice(0, 1) };
const slateHand = (sl) => {
  const [px, py] = sl.w.at(sl.n);
  const lx = (px / sl.w.w - 0.5) * (sl.w.w / 26), lz = (py / sl.w.h - 0.5) * (sl.w.h / 26);
  const c = Math.cos(sl.rot), s = Math.sin(sl.rot);
  return v3(sl.x + lx * c + lz * s, 0.8, sl.z - lx * s + lz * c);
};
const famTurn = (t) => Math.floor(t / 4.2) % 2; // quem escreve agora (0 = o pai, 1 = o avô)
function familyWriter(sl, mine) {
  return (n, t, dt) => {
    const turn = famTurn(t) === mine && NIGHT < 0.4;
    if (turn) {
      const before = sl.n;
      sl.n += dt * 10;
      if (sl.n >= sl.w.total) sl.n = 0;
      sl.w.reveal(sl.n);
      if (Math.floor(sl.n / 4) !== Math.floor(before / 4)) sfx('chalk2', { vol: 0.45, rate: 1.25, pos: slateHand(sl), ref: 3, offset: (sl.n * 0.07) % 0.4, dur: 0.12 });
    }
    return turn;
  };
}
{
  const wA = familyWriter(slA, 0), wB = familyWriter(slB, 1);
  const a = { f: famA, update: null, st: {}, pos: famA.root.position };
  scene.add(famA.root, famB.root);
  a.update = (n, t, dt) => {
    const turn = wA(n, t, dt);
    n.pos.set(FAM.x + 0.2, 0, FAM.z - 0.82);
    n.f.root.rotation.y = 0;
    n.f.pose({ t, sit: 1, seatH: 0.5, lean: turn ? 0.3 : 0.05, armR: turn ? { target: slateHand(slA), w: 1, pole: v3(-0.8, -0.2, -0.3) } : { x: -0.9, z: 0.1, el: -0.9 }, armL: { x: -0.7, z: 0.1, el: -1.1 }, headPitch: turn ? 0.5 : 0.1, headYaw: turn ? 0 : -0.7, lookUp: look(1) }, dt);
  };
  npcs.push(a);
  const b = { f: famB, update: null, st: {}, pos: famB.root.position };
  b.update = (n, t, dt) => {
    const turn = wB(n, t, dt);
    n.pos.set(FAM.x - 1.15, 0, FAM.z);
    n.f.root.rotation.y = Math.PI / 2;
    n.f.pose({ t, sit: 1, seatH: 0.45, lean: turn ? 0.25 : 0, armR: turn ? { target: slateHand(slB), w: 1, pole: v3(-0.8, -0.2, -0.3) } : { x: -0.8, z: 0.1, el: -1.0 }, armL: { x: -0.8, z: 0.1, el: -1.0 }, headPitch: turn ? 0.5 : 0.1, headYaw: turn ? 0 : 0.6, lookUp: look(1) }, dt);
  };
  npcs.push(b);
  // o filho, de costas para nós, olha quem escreve
  addNpc({ age: 'child', tunic: TUNIC.linho, trim: '#a02840', seed: 95, inherit }, (n, t, dt) => {
    n.pos.set(FAM.x + 0.05, 0, FAM.z + 0.78);
    n.f.root.rotation.y = Math.PI;
    const who = famTurn(t);
    n.f.pose({ t, sit: 1, seatH: 0.34, lean: 0.15, armR: { x: -1.1, z: 0.1, el: -1.2 }, armL: { x: -1.1, z: 0.1, el: -1.2 }, headYaw: who ? -0.7 : 0.25, headPitch: 0.25, lookUp: look(1) }, dt);
  });
}

// 6. QUEM CARREGA ÁGUA: o jarro no ombro, desce o canal até a fonte, enche, volta
const carryJar = new THREE.Mesh(jarGeo, M.clay);
carryJar.castShadow = true;
carryJar.scale.setScalar(0.62);
scene.add(carryJar);
const waterPath = pathWalker([{ p: [-4.55, 10.8], wait: 2.0 }, { p: [-4.55, ZN + 1.55], wait: 3.0 }], 1.05);
addNpc({ age: 'adult', tunic: TUNIC.ocre, trim: '#4a3a7a', seed: 101 }, (n, t, dt) => {
  const s = n.st;
  const w = waterPath(t + 6);
  n.pos.set(w.x, 0, w.z);
  if (w.yaw != null) s.yaw = w.yaw;
  n.f.root.rotation.y = s.yaw ?? Math.PI;
  const atFountain = !w.moving && w.z < 0;
  // no ombro esquerdo; na fonte, desce o jarro até a bica
  const fill = atFountain ? Math.sin(Math.PI * Math.min(1, w.k)) : 0;
  const jl = v3(0.22, 1.5 - fill * 0.5, 0.05 + fill * 0.35);
  n.f.root.updateMatrixWorld(true);
  const jw = n.f.root.localToWorld(jl.clone());
  carryJar.position.copy(jw);
  carryJar.rotation.set(0, 0, -0.35 + fill * 0.35);
  n.f.pose({ t, walk: w.dist * 5.5, amt: w.moving && NIGHT < 0.5 ? 1 : 0, armL: { target: jw.clone().add(v3(0, 0.18, 0)), w: 1, pole: v3(0.8, -0.4, -0.2) }, lookUp: look(1) }, dt);
  if (w.moving && Math.floor(w.dist / 0.62) !== s.lastStep) {
    s.lastStep = Math.floor(w.dist / 0.62);
    sfx(s.lastStep % 2 ? 'step_stone_l' : 'step_stone_r', { vol: 0.3, rate: 1.1, pos: n.pos, ref: 3 });
  }
  if (atFountain && w.k > 0.3 && w.k < 0.7 && (s.splash = (s.splash ?? 0) + dt) > 0.05) {
    s.splash = 0;
    emit(CH_X + pr(-0.1, 0.1), 0.75, ZN + 0.6, pr(-0.3, 0.3), pr(0.3, 0.8), pr(-0.1, 0.3), '#d8ffff', { life: 0.4, grav: 6, alpha: 0.8 });
  }
});

// 7. O LEITOR DO CÉU, no telhado: olha para cima, aponta (no fim da tarde já lê as primeiras estrelas)
addNpc({ age: 'elder', tunic: TUNIC.anil, trim: '#f0d880', seed: 111 }, (n, t, dt) => {
  n.pos.set(0.5, 3.2 + 0.02, -14.0);
  n.f.root.rotation.y = -0.35;
  const point = (Math.sin(t * 0.45) > 0.55 ? 1 : 0) || NIGHT > 0.5;
  n.f.pose({ t, armR: point ? { target: n.f.root.localToWorld(v3(-0.25, 2.6, 0.9)), w: 1, pole: v3(-0.8, -0.2, -0.3) } : { x: 0.1, z: 0.1 }, armL: { x: -0.2, z: 0.25, el: -1.2 }, lookUp: 0.75 + 0.25 * NIGHT, headYaw: Math.sin(t * 0.3) * 0.3 }, dt);
});

// 8. QUEM PASSA: sobe a escada da cidade de baixo com um cesto na cabeça, atravessa a praça e volta
const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.18, 7), lam({ map: T.wood }));
basket.castShadow = true;
scene.add(basket);
const walkPath = pathWalker([{ p: [2.4, 14.5], wait: 0 }, { p: [2.4, 11.3] }, { p: [6.3, 4.5] }, { p: [10.2, -1.8], wait: 2.5 }, { p: [6.3, 4.5] }, { p: [2.4, 11.3] }], 0.95);
addNpc({ age: 'adult', tunic: TUNIC.rosa, trim: '#e4ceac', seed: 121, scale: 0.97 }, (n, t, dt) => {
  const s = n.st;
  const w = walkPath(t + 4);
  // a escada desce: no pé dela ele está mais embaixo
  const y = w.z > PZ1 ? Math.max(LOW, -(w.z - PZ1) * 0.75) : 0;
  n.pos.set(w.x, y, w.z);
  if (w.yaw != null) s.yaw = w.yaw;
  n.f.root.rotation.y = s.yaw ?? 0;
  n.f.root.updateMatrixWorld(true);
  const top = n.f.root.localToWorld(v3(0, 1.82, 0));
  basket.position.copy(top);
  n.f.pose({ t, walk: w.dist * 5.6, amt: w.moving && NIGHT < 0.5 ? 1 : 0, armL: { target: top.clone().add(v3(0, 0.05, 0)), w: 1, pole: v3(0.8, -0.3, 0) }, lookUp: look(1) }, dt);
});

// (depuração) ?lineup: uma criança, um adulto e um velho em fila, de frente para a câmera
if (Q.has('lineup'))
  ['child', 'adult', 'elder'].forEach((age, i) => {
    const f = makeFigure({ age, tunic: [TUNIC.mar, TUNIC.linho, TUNIC.anil][i], seed: 200 + i });
    f.root.position.set(-1 + i * 1.0, 0, 6 - i * 1.0);
    f.root.rotation.y = Math.PI / 4;
    scene.add(f.root);
    npcs.push({ f, update: (n, t, dt) => n.f.pose({ t, armR: i === 1 ? { x: -1.2, z: 0.1 } : undefined }, dt), st: {} });
  });

// ── o Escrivão ──
const hero = await loadScribe('../../../public/models/escrivao.glb');
scene.add(hero.group);
const P = { pos: new THREE.Vector3(-15.4, 0, 8.4), vy: 0, yaw: Math.PI / 2, grounded: true, speed: 0, reach: 0, stepD: 0, foot: 0 };
const WALK = AUTO ? 2.3 : 1.75, RUN = 4.4, JUMP_V = 5.2, GRAV = 13, STEP_UP = 0.42;

// ── entrada (teclado) ──
const keys = new Set();
let wantPress = false, wantJump = false, nightWanted = Q.has('night') ? 1 : 0, zoomWanted = 0;
addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyE') wantPress = true;
  if (e.code === 'Space') wantJump = true;
  if (e.code === 'KeyN') nightWanted = nightWanted ? 0 : 1;
  if (e.code === 'KeyZ') zoomWanted = zoomWanted ? 0 : 1;
});
addEventListener('keyup', (e) => keys.delete(e.code));

// ── o elevador ──
const mech = { up: false, pressT: -1, k: 0, from: 0, to: 0 };
function leverWorld() {
  return v3(LIFT_C.x + LEVER_L.x, LIFT.h + 0.95, LIFT_C.z + LEVER_L.z);
}
function tryPress() {
  const onPlat = P.pos.x > LIFT.x0 - 0.1 && P.pos.x < LIFT.x1 + 0.1 && P.pos.z > LIFT.z0 - 0.1 && P.pos.z < LIFT.z1 + 0.1;
  const lw = leverWorld();
  if (onPlat && P.grounded && (mech.pressT < 0 || mech.pressT > 3.4)) {
    mech.pressT = 0;
    mech.from = mech.k;
    mech.to = mech.k > 0.5 ? 0 : 1;
    P.yaw = Math.atan2(lw.x - P.pos.x, lw.z - P.pos.z);
  }
}

// ── o roteiro automático (o vídeo): chega pela rua, passa pela criança e pelo escritor, atravessa a ponte, assiste ao lance, passa pelo
// canteiro, sobe na plataforma, puxa a alavanca, sobe ao telhado e olha a Casa no horizonte enquanto cai a noite ──
const SCRIPT = [
  { wait: 0.4 },
  { to: [-10.8, 7.0] },
  { to: [-10.4, -1.1] },
  { face: [-12.5, -2.4] },
  { wait: 0.9 },
  { to: [-7.4, -4.4] },
  { to: [-3.5, -4.6] },
  { to: [-2.6, -2.2] },
  { to: [-2.55, 0.05] },
  { face: [0, 0] },
  { until: 17.9 },
  { to: [-1.9, -3.0] },
  { to: [1.0, -5.6] },
  { to: [3.6, -9.6] },
  { to: [6.4, -9.0] },
  { to: [8.7, -9.6] },
  { to: [10.4, -9.6] },
  { face: () => leverWorld() },
  { wait: 0.25 },
  { press: true },
  { wait: 3.6 },
  { to: [10.4, -11.3] },
  { to: [10.0, -12.6] },
  { face: [7.6, -15.0] },
  { cam: true },
  { wait: 9 },
];
const auto = { i: 0, t: 0, cam: 0 };
function autopilot(dt) {
  const s = SCRIPT[auto.i];
  const out = { move: new THREE.Vector2(), run: false, jump: false };
  if (!s) return out;
  auto.t += dt;
  const next = () => {
    auto.i++;
    auto.t = 0;
  };
  if (s.wait != null) {
    if (auto.t >= s.wait) next();
  } else if (s.until != null) {
    if (simT >= s.until) next();
  } else if (s.cam) {
    auto.cam = 1;
    auto.camT0 = simT;
    next();
  } else if (s.face) {
    const f = typeof s.face === 'function' ? s.face() : { x: s.face[0], z: s.face[1] };
    const fx = f.x ?? f[0], fz = f.z ?? f[1];
    P.yaw = lerpAngle(P.yaw, Math.atan2(fx - P.pos.x, fz - P.pos.z), 1 - Math.exp(-dt * 10));
    if (auto.t > 0.35) next();
  } else if (s.press) {
    wantPress = true;
    next();
  } else if (s.to) {
    const dx = s.to[0] - P.pos.x, dz = s.to[1] - P.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.18) next();
    else {
      out.move.set(dx / d, dz / d);
      out.run = !!s.run;
      const nx = SCRIPT[auto.i + 1];
      if (nx && !nx.to && d < 0.6) out.move.multiplyScalar(Math.max(0.35, d / 0.6));
    }
  }
  return out;
}
function lerpAngle(a, b, k) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

// ── o dia que acaba: o sol desce e esquenta; no roteiro, a noite cai no fim; à mão, N liga e desliga a noite ──
const NIGHT_T0 = 29.0, NIGHT_T1 = 32.5;
const SUN_DAY = new THREE.Color('#ffc890'), SUN_DUSK = new THREE.Color('#ff9a5a'), MOON = new THREE.Color('#8098c0');
const HEMI_SKY = new THREE.Color('#c0a8b8'), HEMI_GND = new THREE.Color('#d09a70'), HEMI_NSKY = new THREE.Color('#3e4e76'), HEMI_NGND = new THREE.Color('#1c2438');
let DUSK = 0;
function updateDay(dt) {
  if (AUTO) {
    DUSK = THREE.MathUtils.smoothstep(simT, 0, NIGHT_T0) * 0.75;
    NIGHT = THREE.MathUtils.smoothstep(simT, NIGHT_T0, NIGHT_T1);
  } else {
    NIGHT += (nightWanted - NIGHT) * (1 - Math.exp(-dt * 0.6));
    DUSK = 0.35 + 0.4 * NIGHT;
  }
  const n = NIGHT;
  sun.color.copy(SUN_DAY).lerp(SUN_DUSK, DUSK).lerp(MOON, THREE.MathUtils.smoothstep(n, 0.3, 0.8));
  sun.intensity = THREE.MathUtils.lerp(2.7 - 0.5 * DUSK, 0.75, THREE.MathUtils.smoothstep(n, 0, 0.6));
  SUN_OFF.set(-6.5 - 2.5 * DUSK + 3 * n, 7.5 - 2.2 * DUSK + 4 * n, 9.5 - 1.5 * DUSK - 4 * n);
  hemi.color.copy(HEMI_SKY).lerp(HEMI_NSKY, n);
  hemi.groundColor.copy(HEMI_GND).lerp(HEMI_NGND, n);
  hemi.intensity = THREE.MathUtils.lerp(1.2, 0.9, n);
  FOG.copy(FOG_DAY).lerp(new THREE.Color('#e89a7a'), DUSK * 0.5).lerp(FOG_NIGHT, n);
  skyMat.uniforms.uDusk.value = DUSK;
  skyMat.uniforms.uNight.value = n;
  // os pontos dos Contáveis brilham na noite (as estrelas deles na pele); as verdades talhadas também
  const glow = 0.45 + 0.85 * THREE.MathUtils.smoothstep(n, 0.4, 1);
  for (const c of npcs) c.f.setGlow(glow);
  for (const m of truthMats) m.emissiveIntensity = 0.42 + 0.4 * n;
  for (const m of sparkleMats) m.uniforms.uK.value = 1 - n * 0.85;
  // a cidade apaga todo fogo, um braseiro de cada vez
  fires.forEach((f, i) => {
    const want = n > 0.12 + i * 0.18 ? 0 : 1;
    if (want === 0 && !f.out) {
      f.out = true;
      sfx('burnout', { vol: 0.8, pos: v3(f.x, 1.2, f.z), ref: 5 });
      for (let k = 0; k < 10; k++) emit(f.x + pr(-0.15, 0.15), 1.3, f.z + pr(-0.15, 0.15), pr(-0.1, 0.1), pr(0.4, 0.8), pr(-0.1, 0.1), '#a08668', { life: pr(1.5, 2.5), size: 2, drag: 0.4, alpha: 0.6, flags: 4 });
    }
    if (want === 1) f.out = false;
    f.on += ((f.out ? 0 : 1) - f.on) * (1 - Math.exp(-dt * (f.out ? 5 : 2)));
  });
}

// ── simulação (passo fixo: o mesmo resultado no vídeo, nas fotos e no som) ──
const camT = new THREE.Vector3(-14, 0.9, 7.5);
let simT = 0;
let wasRunning = 0, audioTick = 0, gustT = 4;
function step(dt) {
  simT += dt;
  let move = new THREE.Vector2(), run = false, jump = false;
  if (AUTO) ({ move, run, jump } = autopilot(dt));
  else {
    const f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
    const r = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const fw = new THREE.Vector2(-Math.sin(YAW), -Math.cos(YAW));
    const rt2 = new THREE.Vector2(Math.cos(YAW), -Math.sin(YAW));
    move.addScaledVector(fw, f).addScaledVector(rt2, r);
    if (move.lengthSq() > 1) move.normalize();
    run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    jump = wantJump;
  }
  wantJump = false;
  if (wantPress) tryPress();
  wantPress = false;
  updateDay(dt);
  if (snd) snd.L = { x: camT.x, y: camT.y, z: camT.z };
  // o elevador
  if (mech.pressT >= 0) mech.pressT += dt;
  const busy = mech.pressT >= 0 && mech.pressT < 3.3;
  if (busy) move.set(0, 0);
  const target = move.length() * (run ? RUN : WALK);
  P.speed += (target - P.speed) * (1 - Math.exp(-dt * (target > P.speed ? 8 : 12)));
  if (move.lengthSq() > 0.001) P.yaw = lerpAngle(P.yaw, Math.atan2(move.x, move.y), 1 - Math.exp(-dt * 12));
  const vx = Math.sin(P.yaw) * P.speed, vz = Math.cos(P.yaw) * P.speed;
  if (jump && P.grounded) {
    P.vy = JUMP_V;
    P.grounded = false;
    puff(P.pos.x, P.pos.y, P.pos.z, 4, 0.6);
  }
  const tryMove = (nx, nz) => groundAt(nx, nz) <= P.pos.y + (P.grounded ? STEP_UP : 0.02);
  if (tryMove(P.pos.x + vx * dt, P.pos.z)) P.pos.x += vx * dt;
  if (tryMove(P.pos.x, P.pos.z + vz * dt)) P.pos.z += vz * dt;
  const g = groundAt(P.pos.x, P.pos.z);
  if (P.grounded) {
    if (g < P.pos.y - 0.05) P.grounded = false;
    else P.pos.y += (g - P.pos.y) * Math.min(1, dt * 18);
  }
  if (!P.grounded) {
    P.vy -= GRAV * dt;
    P.pos.y += P.vy * dt;
    if (P.pos.y <= g) {
      P.pos.y = g;
      if (P.vy < -2) puff(P.pos.x, P.pos.y, P.pos.z, 6, 1), sfx('step_stone_l', { vol: 0.8, rate: 0.8 });
      P.vy = 0;
      P.grounded = true;
    }
  }
  // os passos do Escrivão na pedra (um a cada meio passo andado)
  // (no ritmo do passo do rig: dois passos por ciclo de 1,484 s, acelerado como a animação)
  if (P.grounded && P.speed > 0.25) {
    const before = P.stepD;
    P.stepD += dt * THREE.MathUtils.clamp(P.speed / hero.walkSpeed, 0.6, 2.4) * (2 / 1.484);
    if (Math.floor(P.stepD) !== Math.floor(before)) {
      P.foot ^= 1;
      sfx(P.foot ? 'step_stone_l' : 'step_stone_r', { vol: 0.42, rate: 0.95 + (P.foot ? 0.04 : -0.02), lp: 5000 });
    }
  }
  if (P.grounded && P.speed > 3.2 && (wasRunning += dt) > 0.22) {
    wasRunning = 0;
    puff(P.pos.x, P.pos.y, P.pos.z, 1, 0.3);
  }
  // o elevador: a alavanca, o glifo ABRIR acende, a pedra do contrapeso desce, a plataforma sobe (2,8 s)
  const pt = mech.pressT;
  if (pt >= 0) {
    if (Math.abs(pt - 0.2) < dt / 2) sfx('creak', { vol: 0.5, rate: 1.4, pos: leverWorld(), ref: 4, dur: 0.5 }), sfx('plate1', { vol: 0.7, rate: 0.9, pos: leverWorld(), ref: 4 });
    if (Math.abs(pt - 0.45) < dt / 2) {
      sfx('plate2', { vol: 0.6, rate: 0.8, pos: leverWorld(), ref: 4 });
      sfx('rise', { vol: 0.75, rate: 0.95, pos: LIFT_C, ref: 6 });
      sfx('chain_run', { vol: 0.5, rate: 1.1, pos: v3(PUL[2], 5, GZ), ref: 6, dur: 2.8, fadeOut: 0.4 });
      sfx('weight_down', { vol: 0.35, pos: v3(PUL[2], 3, GZ), ref: 6, dur: 2.8, fadeOut: 0.5 });
    }
    if (Math.abs(pt - 3.25) < dt / 2) sfx('lift_stop', { vol: 0.55, pos: LIFT_C, ref: 6, dur: 1.4, fadeOut: 0.4 }), sfx('settle', { vol: 0.4, pos: LIFT_C, ref: 5 });
  }
  const lt = pt >= 0 ? THREE.MathUtils.smoothstep(pt, 0.15, 0.5) : 0;
  lever.rotation.x = mech.to ? -0.6 + 1.2 * lt : 0.6 - 1.2 * lt;
  const lift = pt >= 0 ? Math.max(0, Math.min(1, (pt - 0.45) / 2.8)) : 0;
  mech.k = mech.from + (mech.to - mech.from) * (lift * lift * (3 - 2 * lift));
  LIFT.h = 0.04 + (ROOF_H - 0.04) * mech.k;
  platS.top = LIFT.h;
  platMesh.position.y = LIFT.h - 1.8;
  weight.position.y = 4.4 - 3.0 * mech.k;
  for (const p of pulleys) p.rotation.x = mech.k * 9;
  setRope(ropes[0], PUL[0], LIFT.z0 + 0.1, 5.62, LIFT.h);
  setRope(ropes[1], PUL[1], LIFT.z0 + 0.1, 5.62, LIFT.h);
  setRope(ropes[2], PUL[2], GZ + 0.3, 5.62, weight.position.y + 0.4);
  const glow = pt >= 0 ? THREE.MathUtils.smoothstep(pt, 0.2, 0.6) : 0;
  mechGM.emissiveIntensity = 0.35 + 1.3 * glow * (mech.to ? 1 : 0);
  platGM.emissiveIntensity = 0.2 + 1.2 * mech.k;
  if (glow > 0.5 && !mech.drawn) {
    mech.drawn = true;
    mechGlyph.draw(true);
    platGlyph.draw(true);
  }
  if (pt > 3.25 && !mech.puffed) {
    mech.puffed = true;
    puff(LIFT_C.x, 0.05, LIFT.z1, 8, 1.4);
  }
  P.reach = pt >= 0 && pt < 0.75 ? 1 : 0;
  hero.group.position.copy(P.pos);
  hero.group.rotation.y = P.yaw;
  hero.animate(dt, { speed: P.grounded ? P.speed : 0, air: !P.grounded, reach: P.reach, reachY: 0.95 });
  blob.position.set(P.pos.x, g + 0.02, P.pos.z);
  blob.scale.setScalar(Math.max(0.4, 1 - Math.max(0, P.pos.y - g) * 0.5));
  // a câmera segue de leve, um pouco à frente do passo; no fim recua e mostra o horizonte
  const camLook = new THREE.Vector3(P.pos.x + vx * 0.35, P.pos.y * 0.6 + 0.9, P.pos.z + vz * 0.35);
  const zoom = AUTO ? THREE.MathUtils.smoothstep(auto.cam ? simT - auto.camT0 : 0, 0, 3.5) : (auto.zk = (auto.zk ?? 0) + (zoomWanted - (auto.zk ?? 0)) * (1 - Math.exp(-dt * 2)));
  if (zoom > 0) {
    camLook.x -= 1.6 * zoom;
    camLook.z -= 2.6 * zoom;
    camLook.y += 0.6 * zoom;
    setView(12 + 4.5 * zoom);
  }
  if (CAM_AT) camLook.set(CAM_AT[0], 0.9, CAM_AT[1]);
  camT.lerp(camLook, CAM_AT ? 1 : 1 - Math.exp(-dt * 2.6));
  // a vida
  for (const n of npcs) n.update(n, simT, dt);
  updateDie(dt, simT);
  for (const f of swayers) f(simT);
  for (const w of water) w.t.offset.y = -w.speed * simT;
  for (const m of sparkleMats) m.uniforms.uT.value = simT;
  updateBirds(simT);
  // fogo
  for (const f of fires) {
    f.fl.forEach((m, i) => {
      const fl = Math.sin(simT * 17 + i * 2.3) * 0.5 + Math.sin(simT * 29 + i) * 0.3;
      const s = f.on * (0.9 + fl * 0.3) * (1 - i * 0.12);
      m.visible = s > 0.05;
      m.scale.setScalar(Math.max(0.01, s));
      m.position.set(f.x + Math.sin(i * 2.1 + simT * 3) * 0.08, 1.28 + i * 0.07 * f.on + Math.abs(fl) * 0.05, f.z + Math.cos(i * 1.7 + simT * 2.5) * 0.08);
      m.rotation.y = simT * 2 + i;
    });
    f.light.intensity = f.on * (2.0 + Math.sin(simT * 13 + f.x) * 0.35) * (0.5 + DUSK);
    f.coal.material.emissiveIntensity = 0.2 + 0.6 * f.on;
    if (f.on > 0.5 && (f.emberT -= dt) <= 0) {
      f.emberT = 0.12;
      emit(f.x + pr(-0.15, 0.15), 1.35, f.z + pr(-0.15, 0.15), pr(-0.1, 0.25), pr(0.6, 1.2), pr(-0.1, 0.1), prand() < 0.5 ? '#ffb02e' : '#ff5a1f', { life: pr(0.6, 1.2), drag: 0.6, flags: 2 });
    }
  }
  // fumaça das cozinhas lá embaixo
  if (Math.floor(simT * 5) !== Math.floor((simT - dt) * 5))
    for (const s of SMOKES) emit(s.x + pr(-0.2, 0.2), s.y, s.z + pr(-0.2, 0.2), pr(0.15, 0.35), pr(0.5, 0.8), pr(-0.15, 0), '#e9e0d6', { life: 4.5, size: 3, drag: 0.1, alpha: 0.45 * (1 - NIGHT * 0.6), flags: 4 });
  // folhas e pó levados pelo vento (de oeste para leste), e o pó dourado no sol baixo
  if (prand() < dt * 5) {
    const u = pr(-12, 12), v = pr(-9, 9);
    const x = camT.x + (u - v) * Math.SQRT1_2 - 6, z = camT.z + (-u - v) * Math.SQRT1_2;
    emit(x, pr(0.5, 3.5), z, pr(0.9, 1.6), pr(-0.25, 0.05), pr(-0.4, 0.2), prand() < 0.4 ? '#8e9a58' : prand() < 0.6 ? '#c88a4c' : '#a08a50', { life: pr(4, 7), drag: 0.05, flags: 3, alpha: 0.95 });
  }
  if (prand() < dt * 3 * (1 - NIGHT)) {
    const u = pr(-10, 10), v = pr(-6, 6);
    emit(camT.x + (u - v) * Math.SQRT1_2, pr(0.6, 2.4), camT.z + (-u - v) * Math.SQRT1_2, pr(0.05, 0.2), pr(-0.02, 0.05), pr(-0.05, 0.05), '#ffe0b0', { life: pr(2, 4), drag: 0, flags: 2, alpha: 0.7 });
  }
  updateParticles(dt, simT);
  // o som: os laços seguem o ouvido; uma rajada de vento de vez em quando
  if (snd) {
    if ((audioTick += dt) >= 0.1) {
      audioTick = 0;
      snd.update(at(), { x: camT.x, y: camT.y, z: camT.z });
    }
    if ((gustT -= dt) <= 0) {
      gustT = 9 + (simT * 7.3) % 5;
      sfx('gust', { vol: 0.22 * (1 - 0.5 * NIGHT), lp: 1800 });
    }
  }
}

// a câmera presa à grade de pixels (o mundo não "nada" quando ela anda)
const right = new THREE.Vector3(), up = new THREE.Vector3();
const _hz = new THREE.Vector3();
function placeCamera() {
  cam.position.copy(camT).addScaledVector(camDir, CAM_D);
  cam.lookAt(camT);
  cam.updateMatrixWorld();
  right.setFromMatrixColumn(cam.matrixWorld, 0);
  up.setFromMatrixColumn(cam.matrixWorld, 1);
  const wpp = VIEW_H / H;
  const a = cam.position.dot(right), b = cam.position.dot(up);
  cam.position.addScaledVector(right, Math.round(a / wpp) * wpp - a).addScaledVector(up, Math.round(b / wpp) * wpp - b);
  cam.updateMatrixWorld();
  const sp = new THREE.Vector3(Math.round(camT.x), 0, Math.round(camT.z));
  sun.target.position.copy(sp);
  sun.position.copy(sp).add(SUN_OFF.clone().multiplyScalar(2.2));
  sun.target.updateMatrixWorld();
  // o horizonte e a Casa, projetados de onde "ficam" no mundo
  const u = toU(camT.x, camT.z);
  const hv = HORIZON_V;
  _hz.set((u - hv) * Math.SQRT1_2, 0, (-u - hv) * Math.SQRT1_2).project(cam);
  skyMat.uniforms.uHy.value = _hz.y;
  skyMat.uniforms.uMy.value = 2 / VIEW_H;
  skyMat.uniforms.uMx.value = 2 / (VIEW_H * (W / H));
  skyMat.uniforms.uU.value = u;
  _hz.set((CASA_U - hv) * Math.SQRT1_2, 0, (-CASA_U - hv) * Math.SQRT1_2).project(cam);
  skyMat.uniforms.uCx.value = _hz.x;
  skyMat.uniforms.uT.value = simT;
}
function render() {
  placeCamera();
  renderer.setRenderTarget(rt);
  renderer.clear(true, true, true);
  renderer.render(skyScene, quadCam);
  renderer.render(scene, cam);
  renderer.setRenderTarget(rtPost);
  renderer.render(postScene, quadCam);
  renderer.setRenderTarget(null);
  renderer.render(blitScene, quadCam);
}

// laço: em tempo real com passo fixo; `__seek(t)` avança a simulação até t (para as fotos e o vídeo)
const DT = 1 / 60;
let acc = 0, last = performance.now();
let paused = Q.has('paused');
function loop(now) {
  const el = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!paused) {
    acc += el;
    while (acc >= DT) {
      step(DT);
      acc -= DT;
    }
    render();
  }
  requestAnimationFrame(loop);
}
window.__seek = (t) => {
  paused = true;
  while (simT < t - 1e-9) step(DT);
  render();
  return simT;
};
window.__start = () => {
  paused = false;
  last = performance.now();
  acc = 0;
};
window.__state = () => ({ t: simT, pos: P.pos.toArray(), script: auto.i, plat: LIFT.h, night: NIGHT, die: die.st, conf: die.conf, dp: die.p.toArray().map((v) => +v.toFixed(2)) });
// o som do vídeo: a mesma simulação, do começo, com cada som no tempo dela, num OfflineAudioContext; devolve o WAV em base64
window.__renderAudio = async (dur) => {
  paused = true;
  const ctx = new OfflineAudioContext(2, Math.ceil(44100 * dur), 44100);
  const s = new Sound(ctx);
  await s.load();
  snd = s;
  offline = true;
  audioT0 = simT;
  s.L = { x: camT.x, y: camT.y, z: camT.z };
  startLoops(s, 0);
  s.update(0, s.L);
  while (simT - audioT0 < dur) step(DT);
  const buf = await ctx.startRendering();
  const bytes = toWav(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
for (let i = 0; i < 5; i++) step(DT); // assenta a pose
camT.set(P.pos.x + 2.5, 0.9, P.pos.z - 1);
render();
requestAnimationFrame(loop);
if (!AUTO) document.getElementById('hint').style.display = 'block';
window.__ready = true;
