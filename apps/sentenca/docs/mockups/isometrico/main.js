// MOCKUP ISOMÉTRICO: um canto de uma cidade dos Contáveis no auge (docs/mundo/MUNDO.md), visto de cima a 3/4, com o Escrivão andando,
// correndo, pulando e acionando um mecanismo de peso que levanta uma plataforma. Só um estudo visual; nada daqui vai para o jogo.
import * as THREE from 'three';
import { brickTexture, floorTexture, slabTexture, woodTexture, phraseTexture, setLexicon, dieFace, glyphsOf, drawGlyph, canvas, toTexture, rng } from './tex.js';
import { loadScribe } from './rig.js';

const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto');
const PIX_H = Number(Q.get('pix') ?? 240); // a altura da imagem interna (pixels de verdade)
const VIEW_H = Number(Q.get('view') ?? 12); // quantos metros cabem na altura da tela

setLexicon(await (await fetch('../../../src/story/lexicon.json')).json());

// ── renderizador, alvos de baixa resolução ──
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
let W = 400, H = PIX_H;
const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType });
rt.depthTexture = new THREE.DepthTexture(W, H);
const rtPost = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

const scene = new THREE.Scene();
const FOG = new THREE.Color('#e0b08c');
scene.fog = new THREE.Fog(FOG, 46, 80);
{
  // o céu do fim de tarde (só aparece nas frestas, de cima)
  const { c, ctx } = canvas(4, 64);
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, '#5a6e98');
  g.addColorStop(0.45, '#c48478');
  g.addColorStop(1, '#f0c890');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}

// câmera: ortográfica, guinada de 45°, mergulho de 35° (a vista de Diablo)
const YAW = THREE.MathUtils.degToRad(45);
const PITCH = THREE.MathUtils.degToRad(35);
const CAM_D = 40;
const camDir = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 120);
const NEAR = 1, FAR = 120;

// ── luz: sol baixo e quente do sudoeste, céu azul de preenchimento ──
const hemi = new THREE.HemisphereLight('#c0a8b8', '#d09a70', 1.25);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd49a', 2.8);
const SUN_OFF = new THREE.Vector3(-5, 11, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -17;
sun.shadow.camera.right = 17;
sun.shadow.camera.top = 17;
sun.shadow.camera.bottom = -17;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 60;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.035;
sun.shadow.radius = 2.5;
scene.add(sun, sun.target);

// ── materiais ──
const M_PER_TILE = 1.2;
const rep = 1 / M_PER_TILE;
const T = {
  wall: brickTexture([rep, rep], 'sol', 11),
  wall2: brickTexture([rep, rep], 'ocre', 23),
  floor: floorTexture([1, 1], 'sol', 5),
  floorBig: floorTexture([1 / 8, 1 / 8], 'sol', 5, 8),
  slab: slabTexture([1, 1], 'sol', 29),
  slab2: slabTexture([1, 1], 'ocre', 31),
  wood: woodTexture([1, 1]),
};
const lam = (o) => new THREE.MeshLambertMaterial(o);
const M = {
  wall: lam({ map: T.wall }),
  wall2: lam({ map: T.wall2 }),
  slab: lam({ map: T.slab }),
  slab2: lam({ map: T.slab2 }),
  wood: lam({ map: T.wood }),
  dark: lam({ color: '#2a1c1e' }),
  rope: lam({ color: '#8c6a40' }),
  plain: lam({ color: '#d4bfa0' }),
};
// caixa com UV em metros (a textura não estica)
function box(w, h, d, mat, x, y, z, { cast = true, recv = true, tile = M_PER_TILE } = {}) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const [su, sv] = ax > 0.5 ? [d, h] : ay > 0.5 ? [w, d] : [w, h];
    uv.setXY(i, (uv.getX(i) * su) / tile, (uv.getY(i) * sv) / tile);
  }
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = recv;
  scene.add(m);
  return m;
}
// colisão: caixas com a altura do topo (o chão de cada ponto é o maior topo embaixo dele)
const solids = [];
const solid = (x0, x1, z0, z1, top) => {
  const s = { x0, x1, z0, z1, top };
  solids.push(s);
  return s;
};
const R = 0.28; // raio do Escrivão
function groundAt(x, z, r = R) {
  let h = 0;
  for (const s of solids) if (x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) h = Math.max(h, s.top);
  return h;
}

// ── a praça ──
const PX0 = -9, PX1 = 10, PZ0 = -9, PZ1 = 8;
{
  const g = new THREE.PlaneGeometry(PX1 - PX0, PZ1 - PZ0);
  g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (PX1 - PX0)) / M_PER_TILE, (uv.getY(i) * (PZ1 - PZ0)) / M_PER_TILE);
  const f = new THREE.Mesh(g, lam({ map: T.floorBig }));
  f.position.set((PX0 + PX1) / 2, 0, (PZ0 + PZ1) / 2);
  f.receiveShadow = true;
  scene.add(f);
  // a borda da praça (a cidade está mais embaixo)
  box(PX1 - PX0 + 0.4, 4, 0.4, M.wall, (PX0 + PX1) / 2, -2, PZ1 + 0.2, { cast: false });
  box(0.4, 4, PZ1 - PZ0, M.wall, PX1 + 0.2, -2, (PZ0 + PZ1) / 2, { cast: false });
}
// a cidade de baixo e as casas de trás
{
  const g = new THREE.PlaneGeometry(160, 160);
  g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 160) / 2.4, (uv.getY(i) * 160) / 2.4);
  const f = new THREE.Mesh(g, lam({ map: floorTexture([1, 1], 'ocre', 9) }));
  f.position.set(20, -4, 20);
  f.receiveShadow = true;
  scene.add(f);
  const r = rng(71);
  const house = (x, z, w, d, h, base, mat) => {
    box(w, h, d, mat, x, base + h / 2, z);
    box(w + 0.2, 0.25, d + 0.2, M.slab2, x, base + h + 0.12, z); // a cornija
    // as janelas e portas escuras nas faces que se veem
    const nWin = Math.max(1, Math.floor(w / 1.6));
    for (let i = 0; i < nWin; i++) if (r() < 0.75) box(0.5, 0.8, 0.06, M.dark, x - w / 2 + (i + 0.5) * (w / nWin), base + h * 0.55, z + d / 2 + 0.02, { cast: false });
    const nW2 = Math.max(1, Math.floor(d / 1.6));
    for (let i = 0; i < nW2; i++) if (r() < 0.6) box(0.06, 0.8, 0.5, M.dark, x + w / 2 + 0.02, base + h * 0.55, z - d / 2 + (i + 0.5) * (d / nW2), { cast: false });
    // a abertura no teto para ver o céu (MUNDO.md §28)
    if (w > 2.5 && d > 2.5 && r() < 0.7) box(0.9, 0.06, 0.9, M.dark, x + (r() - 0.5) * 0.8, base + h + 0.26, z + (r() - 0.5) * 0.8, { cast: false });
  };
  // embaixo, ao sul e a leste (o vale)
  for (let i = 0; i < 26; i++) {
    const side = i % 2;
    const x = side ? 13 + r() * 18 : -12 + r() * 40;
    const z = side ? -14 + r() * 36 : 11.5 + r() * 14;
    house(x, z, 2.5 + r() * 3, 2.5 + r() * 3, 2.5 + r() * 3.2, -4, r() < 0.5 ? M.wall : M.wall2);
  }
  // atrás dos muros, no mesmo nível (mais altas)
  for (let i = 0; i < 9; i++) house(-9 + i * 2.6 + r(), -12.5 - r() * 2, 2.4 + r() * 1.2, 3 + r() * 2, 5 + r() * 3.5, 0, r() < 0.5 ? M.wall2 : M.wall);
  for (let i = 0; i < 7; i++) house(-12.5 - r() * 2, -8 + i * 2.6 + r(), 3 + r() * 2, 2.4 + r() * 1.2, 4.6 + r() * 3, 0, r() < 0.5 ? M.wall2 : M.wall);
}

// muros com vão (ExtrudeGeometry: UV em metros nas faces)
function wallWithDoor(len, hgt, depth, door, mat) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(len, 0);
  s.lineTo(len, hgt);
  s.lineTo(0, hgt);
  s.lineTo(0, 0);
  if (door) {
    const { a, w, y0 = 0, h, arch } = door;
    const hole = new THREE.Path();
    hole.moveTo(a, y0);
    hole.lineTo(a + w, y0);
    hole.lineTo(a + w, y0 + h);
    if (arch) hole.absarc(a + w / 2, y0 + h, w / 2, 0, Math.PI, false);
    else hole.lineTo(a, y0 + h);
    hole.lineTo(a, y0);
    s.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / M_PER_TILE, uv.getY(i) / M_PER_TILE);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  return m;
}
// o muro norte (fundo), com a porta do terraço
const NW_H = 4.8;
{
  const m = wallWithDoor(PX1 - PX0 + 0.6, NW_H, 0.6, { a: 7.4 - (PX0 - 0.6), w: 1.3, y0: 1.5, h: 1.6, arch: true }, M.wall);
  m.position.set(PX0 - 0.6, 0, PZ0 - 0.6);
  solid(PX0 - 1, PX1 + 1, PZ0 - 1, PZ0, 99);
  // cornija e rodapé
  box(PX1 - PX0 + 0.8, 0.22, 0.85, M.slab, (PX0 + PX1) / 2, NW_H + 0.11, PZ0 - 0.25);
  box(PX1 - PX0, 0.2, 0.12, M.slab, (PX0 + PX1) / 2, 0.1, PZ0 + 0.06, { cast: false });
  // o escuro de dentro da porta de cima
  box(1.4, 2.6, 0.2, M.dark, 8.05, 2.6, PZ0 - 0.5, { cast: false });
}
// o muro oeste (esquerda), com a porta de arco
const WW_H = 4.2;
{
  const m = wallWithDoor(PZ1 - PZ0, WW_H, 0.6, { a: 0.2 - PZ0 + 0, w: 1.7, h: 2.1, arch: true }, M.wall);
  m.rotation.y = -Math.PI / 2;
  m.position.set(PX0, 0, PZ0);
  solid(PX0 - 1, PX0, PZ0 - 1, 0.2, 99);
  solid(PX0 - 1, PX0, 1.9, PZ1 + 1, 99);
  box(0.85, 0.22, PZ1 - PZ0, M.slab, PX0 - 0.25, WW_H + 0.11, (PZ0 + PZ1) / 2);
  box(0.12, 0.2, PZ1 - PZ0, M.slab, PX0 + 0.06, 0.1, (PZ0 + PZ1) / 2, { cast: false });
  // o batente grosso da porta (pedra trabalhada)
  box(0.75, 2.95, 0.22, M.slab, PX0 - 0.25, 1.47, 0.09);
  box(0.75, 2.95, 0.22, M.slab, PX0 - 0.25, 1.47, 2.01);
  box(0.75, 0.3, 2.14, M.slab, PX0 - 0.25, 3.1, 1.05);
  box(0.6, 0.12, 1.7, M.slab, PX0 - 0.3, 0.06, 1.05, { cast: false }); // a soleira
  // a rua lá fora, do outro lado da porta
  box(6, 0.1, 2.4, lam({ map: T.floor }), PX0 - 3.6, -0.05, 1.05, { cast: false });
  box(0.4, 3.4, 0.4, M.wall2, PX0 - 3.5, 1.7, 2.6);
}
// parapeito baixo da borda sul e leste (não esconde nada da câmera)
{
  for (const [x0, x1] of [[PX0, -3.2], [-1.8, PX1]]) box(x1 - x0, 0.45, 0.35, M.slab, (x0 + x1) / 2, 0.225, PZ1 - 0.18);
  box(0.35, 0.45, PZ1 - PZ0, M.slab, PX1 - 0.18, 0.225, (PZ0 + PZ1) / 2);
  solid(PX0, PX1, PZ1 - 0.35, PZ1 + 5, 99);
  solid(PX1 - 0.35, PX1 + 5, PZ0, PZ1 + 5, 99);
}

// ── FRASES: a pedra talhada é verdade; o giz é boato (MUNDO.md §10) ──
const PPM = 22; // pixels de glifo por metro (perto da densidade da tela)
function phrase(lines, opts, pos, rotY, emissive) {
  const { tex, w, h } = phraseTexture(lines, opts);
  const mat = lam({ map: tex, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: emissive, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / PPM, h / PPM), mat);
  m.position.copy(pos);
  m.rotation.y = rotY;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}
// a lei da cidade, talhada grande no muro norte, em cima da fonte: JULGAR IGUAL LANÇAR
phrase([['lei', 'julgar', 'igual', 'lancar']], { cell: 26, gap: 7, mode: 'talhado' }, new THREE.Vector3(-2.5, 3.25, PZ0 + 0.012), 0, 0.42);
// uma frase confirmada menor, ao lado da porta de cima (VERDADE PEDRA)
phrase([['verdade', 'pedra']], { cell: 14, gap: 5, mode: 'talhado', seed: 4 }, new THREE.Vector3(6.3, 2.75, PZ0 + 0.012), 0, 0.42);
// no muro oeste, o GIZ: ALGUÉM ACENDER CASA (o boato), na altura da mão
phrase([['alguem', 'acender', 'casa']], { cell: 19, gap: 6, mode: 'giz', seed: 8 }, new THREE.Vector3(PX0 + 0.012, 1.75, -4.6), Math.PI / 2, 0.3);
// boatos menores e um já meio apagado pela chuva
phrase([['boato', 'perg']], { cell: 13, gap: 4, mode: 'giz', seed: 12 }, new THREE.Vector3(PX0 + 0.012, 1.25, -1.5), Math.PI / 2, 0.3);
phrase([['eu', 'dar', 'n3', 'perg']], { cell: 12, gap: 4, mode: 'giz', seed: 15 }, new THREE.Vector3(PX0 + 0.012, 2.1, -7.4), Math.PI / 2, 0.3).material.opacity = 0.45;

// ── a FONTE e o canal d'água (a engenharia de água; a escrita em cima dela) ──
const CH_X = -2.5;
const water = [];
{
  box(1.0, 0.5, 0.35, M.slab, CH_X, 1.35, PZ0 + 0.17); // a bica
  box(0.25, 0.12, 0.45, M.slab, CH_X, 1.12, PZ0 + 0.38);
  box(2.0, 0.55, 1.2, M.slab, CH_X, 0.275, PZ0 + 0.6); // a bacia
  solid(CH_X - 1, CH_X + 1, PZ0, PZ0 + 1.2, 0.55);
  // o canal: duas guias baixas e a água no meio
  const z0 = PZ0 + 1.2, z1 = PZ1;
  box(0.3, 0.2, z1 - z0, M.slab, CH_X - 0.45, 0.1, (z0 + z1) / 2, { cast: false });
  box(0.3, 0.2, z1 - z0, M.slab, CH_X + 0.45, 0.1, (z0 + z1) / 2, { cast: false });
  solid(CH_X - 0.6, CH_X - 0.3, z0, z1, 0.2);
  solid(CH_X + 0.3, CH_X + 0.6, z0, z1, 0.2);
  // a textura da água: faixas que correm
  const { c, ctx } = canvas(16, 32);
  const r = rng(3);
  ctx.fillStyle = '#1f7a90';
  ctx.fillRect(0, 0, 16, 32);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = r() < 0.5 ? '#2ab8d6' : '#123a4a';
    ctx.fillRect(Math.floor(r() * 16), Math.floor(r() * 32), 1 + Math.floor(r() * 3), 1);
  }
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = '#d8ffff';
    ctx.fillRect(Math.floor(r() * 16), Math.floor(r() * 32), 2, 1);
  }
  const wt = toTexture(c, [1, (z1 - z0) / 1.2]);
  const wm = lam({ map: wt, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 0.25 });
  const wp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, z1 - z0).rotateX(-Math.PI / 2), wm);
  wp.position.set(CH_X, 0.06, (z0 + z1) / 2);
  wp.receiveShadow = true;
  scene.add(wp);
  water.push(wt);
  const bt = toTexture(c, [1.6, 1]);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.9).rotateX(-Math.PI / 2), lam({ map: bt, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: 0.25 }));
  bw.position.set(CH_X, 0.56, PZ0 + 0.62);
  scene.add(bw);
  // o fio d'água caindo da bica
  const ft = toTexture(c, [0.3, 1]);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.55), lam({ map: ft, emissive: 0xffffff, emissiveMap: ft, emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }));
  fall.position.set(CH_X, 0.85, PZ0 + 0.58);
  scene.add(fall);
  water.push(ft, bt);
}

// ── a PRAÇA DE LANCE: a mesa de pedra ao ar livre, sob o céu, com o dado ──
let dieMesh;
{
  const stoneT = slabTexture([1, 1], 'sol', 41);
  const sm = lam({ map: stoneT });
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.15, 0.16, 8), sm);
  dais.position.set(0, 0.08, 0);
  dais.receiveShadow = dais.castShadow = true;
  scene.add(dais);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 0.8, 8), sm);
  foot.position.set(0, 0.56, 0);
  foot.castShadow = foot.receiveShadow = true;
  scene.add(foot);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 0.2, 8), sm);
  top.position.set(0, 1.05, 0);
  top.castShadow = top.receiveShadow = true;
  scene.add(top);
  solid(-2.1, 2.1, -2.1, 2.1, 0.16);
  solid(-1.1, 1.1, -1.1, 1.1, 99);
  // o tampo: um quadrado talhado no meio (onde o dado pousa)
  const { c, ctx } = canvas(48);
  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = '#7a5a40';
  ctx.strokeStyle = '#7a5a40';
  ctx.fillRect(10, 10, 28, 1);
  ctx.fillRect(10, 37, 28, 1);
  ctx.fillRect(10, 10, 1, 28);
  ctx.fillRect(37, 10, 1, 28);
  ctx.fillStyle = '#d4ac4e';
  for (const [x, y] of [[8, 8], [38, 8], [8, 38], [38, 38]]) ctx.fillRect(x, y, 2, 2);
  const tt = toTexture(c, null, false);
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0).rotateX(-Math.PI / 2), lam({ map: tt, transparent: true, depthWrite: false }));
  tp.position.set(0, 1.152, 0);
  tp.rotation.y = Math.PI / 8;
  tp.receiveShadow = true;
  scene.add(tp);
  const mats = [3, 4, 5, 2, 1, 6].map((n) => lam({ map: dieFace(n), emissive: 0xffffff, emissiveMap: dieFace(n), emissiveIntensity: 0.15 }));
  dieMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), mats);
  dieMesh.position.set(0.1, 1.15 + 0.23, -0.05);
  dieMesh.rotation.y = 0.5;
  dieMesh.castShadow = true;
  scene.add(dieMesh);
}

// ── o TERRAÇO, a ESCADA, a PLATAFORMA que sobe e o CONTRAPESO ──
const TER = { x0: 5, x1: PX1 - 0.35, z0: PZ0, z1: -5.5, top: 1.5 };
box(TER.x1 - TER.x0, TER.top, TER.z1 - TER.z0, M.wall2, (TER.x0 + TER.x1) / 2, TER.top / 2, (TER.z0 + TER.z1) / 2);
box(TER.x1 - TER.x0 + 0.1, 0.14, TER.z1 - TER.z0 + 0.15, M.slab, (TER.x0 + TER.x1) / 2, TER.top + 0.07, (TER.z0 + TER.z1) / 2 + 0.05);
solid(TER.x0, TER.x1, TER.z0, TER.z1, TER.top + 0.14);
// no rosto do terraço, talhado: CAMINHO ABRIR
phrase([['caminho', 'abrir']], { cell: 17, gap: 6, mode: 'talhado', seed: 6 }, new THREE.Vector3(7.6, 0.8, TER.z1 + 0.012), 0, 0.42);
// em cima do terraço, um banco e um vaso (alguém mora ali em cima)
const STEP_Z0 = -8.6, STEP_Z1 = -6.4;
for (let i = 0; i < 5; i++) {
  const h = 0.3 * (i + 1);
  box(0.6, h, STEP_Z1 - STEP_Z0, M.slab, 0.3 + 0.6 * i, h / 2, (STEP_Z0 + STEP_Z1) / 2);
  solid(0.6 * i, 0.6 * i + 0.6, STEP_Z0, STEP_Z1, h);
}
// a parede lateral da escada (para não ser um bloco solto)
box(3.0, 0.5, 0.2, M.slab, 1.5, 0.25, STEP_Z1 + 0.1);
// a plataforma: um bloco de pedra num poço quadrado, levado pelo peso
const PLAT = { x0: 3.05, x1: 4.95, z0: STEP_Z0, z1: STEP_Z1, h: 0.06 };
const platS = solid(PLAT.x0, PLAT.x1, PLAT.z0, PLAT.z1, PLAT.h);
const platMesh = box(PLAT.x1 - PLAT.x0, 1.5, PLAT.z1 - PLAT.z0, M.slab2, (PLAT.x0 + PLAT.x1) / 2, -0.75 + PLAT.h, (PLAT.z0 + PLAT.z1) / 2);
box(2.2, 0.03, 2.5, M.dark, 4, 0.005, -7.5, { cast: false, recv: false }); // a fresta do poço em volta
// o glifo da plataforma (ABRIR) que acende com ela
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
const platTop = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2), platGM);
platMesh.add(platTop);
platTop.position.y = 0.752;
// o contrapeso: dois postes de madeira, a roldana, a pedra pendurada, a corda
const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 12).rotateX(Math.PI / 2), M.wood);
const weight = box(0.7, 0.7, 0.5, M.slab2, 4.55, 3.35, PZ0 + 0.35);
{
  box(0.18, 5.0, 0.18, M.wood, 3.15, 2.5, PZ0 + 0.3);
  box(0.18, 5.0, 0.18, M.wood, 5.15, 2.5, PZ0 + 0.3);
  box(2.3, 0.2, 0.22, M.wood, 4.15, 4.95, PZ0 + 0.3);
  pulley.position.set(4.15, 4.6, PZ0 + 0.55);
  pulley.castShadow = true;
  scene.add(pulley);
}
const ropeA = box(0.04, 1, 0.04, M.rope, 3.85, 0, PZ0 + 0.55, { recv: false });
const ropeB = box(0.04, 1, 0.04, M.rope, 4.45, 0, PZ0 + 0.55, { recv: false });
function setRope(m, yTop, yBot) {
  m.scale.y = Math.max(0.01, yTop - yBot);
  m.position.y = (yTop + yBot) / 2;
}
// o mecanismo: um marco de pedra com o glifo ABRIR e uma alavanca de madeira em cima
const MECH = new THREE.Vector3(1.6, 0, -4.9);
const mechGlyph = glyphTile('abrir', 18);
const mechGM = lam({ map: mechGlyph.t, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: mechGlyph.t, emissiveIntensity: 0.35 });
const lever = new THREE.Group();
{
  box(0.75, 1.0, 0.75, M.slab, MECH.x, 0.5, MECH.z);
  box(0.85, 0.12, 0.85, M.slab2, MECH.x, 1.06, MECH.z);
  solid(MECH.x - 0.42, MECH.x + 0.42, MECH.z - 0.42, MECH.z + 0.42, 99);
  for (const [dx, dz, ry] of [[0, 0.378, 0], [0.378, 0, Math.PI / 2]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), mechGM);
    p.position.set(MECH.x + dx, 0.55, MECH.z + dz);
    p.rotation.y = ry;
    scene.add(p);
  }
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.95, 0.11), lam({ color: '#a06a3c' }));
  arm.position.y = 0.47;
  arm.castShadow = true;
  const knob = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), M.slab2);
  knob.position.y = 0.95;
  knob.castShadow = true;
  lever.add(arm, knob);
  lever.position.set(MECH.x, 1.12, MECH.z);
  lever.rotation.x = -0.6;
  scene.add(lever);
}

// ── objetos: a balança, bancos, vasos, arbustos secos, uma oliveira ──
const swayers = [];
// a BALANÇA (os engenheiros do peso): poste, travessão, dois pratos, pedras num deles
const balance = new THREE.Group();
{
  const bx = -5.6, bz = 4.6;
  box(0.8, 0.3, 0.8, M.slab, bx, 0.15, bz);
  box(0.16, 2.0, 0.16, M.wood, bx, 1.2, bz);
  solid(bx - 0.4, bx + 0.4, bz - 0.4, bz + 0.4, 99);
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
  for (const [x, z, s] of [[0.05, 0.02, 0.14], [-0.08, -0.06, 0.11], [0.02, -0.1, 0.09]]) {
    const st = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), M.slab);
    st.position.set(x, -0.72, z);
    st.castShadow = true;
    pans[0].add(st);
  }
  const fruit = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1, 0), lam({ color: '#c88a4c' }));
  fruit.position.set(0, -0.7, 0);
  pans[1].add(fruit);
  swayers.push((t) => {
    balance.rotation.z = 0.12 + Math.sin(t * 0.9) * 0.035;
    for (const p of pans) p.rotation.z = -balance.rotation.z;
  });
}
// bancos de pedra: diante do giz (quem se senta escreve boatos) e na borda sul
function bench(x, z, along, len) {
  const [w, d] = along === 'z' ? [0.55, len] : [len, 0.55];
  box(w, 0.1, d, M.slab, x, 0.45, z);
  for (const s of [-1, 1]) {
    const o = (len / 2 - 0.3) * s;
    box(along === 'z' ? 0.45 : 0.2, 0.4, along === 'z' ? 0.2 : 0.45, M.slab2, x + (along === 'z' ? 0 : o), 0.2, z + (along === 'z' ? o : 0));
  }
  solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0.5);
}
bench(PX0 + 0.45, -4.6, 'z', 2.4);
bench(3.5, PZ1 - 0.75, 'x', 2.2);
bench(-6.4, PZ1 - 0.75, 'x', 2.0);
// pedaços de giz no banco
for (const [dz, ry] of [[-0.3, 0.3], [0.15, 1.2], [0.35, -0.4]]) {
  const g = box(0.1, 0.05, 0.05, lam({ color: '#f4f0e6', emissive: '#f4f0e6', emissiveIntensity: 0.2 }), PX0 + 0.5, 0.525, -4.6 + dz, { recv: false });
  g.rotation.y = ry;
}
// jarros (barro) ao lado da porta
function jar(x, z, s = 1) {
  const pts = [];
  for (const [r, y] of [[0, 0], [0.16, 0.02], [0.24, 0.2], [0.26, 0.38], [0.18, 0.56], [0.1, 0.62], [0.13, 0.7]]) pts.push(new THREE.Vector2(r * s, y * s));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 8), lam({ color: '#a05030', flatShading: true }));
  m.position.set(x, 0, z);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  solid(x - 0.25 * s, x + 0.25 * s, z - 0.25 * s, z + 0.25 * s, 0.7 * s);
}
jar(PX0 + 0.45, 2.55);
jar(PX0 + 0.4, 3.1, 0.8);
jar(PX0 + 0.85, 2.85, 0.65);
jar(9.3, -4.9, 0.9);
// arbustos secos e plantas (vasos de pedra)
const leafM = lam({ color: '#6a7a40', flatShading: true });
const leafM2 = lam({ color: '#8e9a58', flatShading: true });
const twigM = lam({ color: '#a08a50' });
function shrub(x, z, seed, potH = 0.5, dry = true) {
  const r = rng(seed);
  box(1.0, potH, 1.0, M.slab, x, potH / 2, z);
  box(0.84, 0.03, 0.84, lam({ color: '#5a4030' }), x, potH + 0.01, z, { cast: false });
  solid(x - 0.5, x + 0.5, z - 0.5, z + 0.5, 99);
  const g = new THREE.Group();
  g.position.set(x, potH, z);
  scene.add(g);
  const n = dry ? 14 : 5;
  for (let i = 0; i < n; i++) {
    const h = 0.4 + r() * 0.6;
    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.04), dry ? twigM : M.wood);
    tw.geometry.translate(0, h / 2, 0);
    tw.rotation.set((r() - 0.5) * 1.1, r() * 6, (r() - 0.5) * 1.1);
    tw.castShadow = true;
    g.add(tw);
  }
  const nl = dry ? 4 : 6;
  for (let i = 0; i < nl; i++) {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + r() * 0.16, 0), r() < 0.5 ? leafM : leafM2);
    l.position.set((r() - 0.5) * 0.5, 0.3 + r() * 0.5, (r() - 0.5) * 0.5);
    l.castShadow = true;
    g.add(l);
  }
  const ph = r() * 6;
  swayers.push((t) => {
    g.rotation.z = Math.sin(t * 1.3 + ph) * 0.04;
    g.rotation.x = Math.sin(t * 1.1 + ph * 2) * 0.03;
  });
}
shrub(PX0 + 0.7, PZ1 - 0.9, 3);
shrub(PX1 - 0.9, PZ1 - 0.9, 5);
shrub(PX0 + 0.7, PZ0 + 0.7, 9, 0.5, false);
shrub(-0.6, PZ0 + 0.6, 10);
// uma oliveira num canteiro redondo
{
  const tx = 8.6, tz = -2.4;
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.45, 10), M.slab);
  bed.position.set(tx, 0.225, tz);
  bed.castShadow = bed.receiveShadow = true;
  scene.add(bed);
  solid(tx - 0.9, tx + 0.9, tz - 0.9, tz + 0.9, 99);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.02, 10), lam({ color: '#5a4030' }));
  soil.position.set(tx, 0.45, tz);
  scene.add(soil);
  const trunkM = lam({ color: '#6a5a48', flatShading: true });
  const tree = new THREE.Group();
  tree.position.set(tx, 0.45, tz);
  scene.add(tree);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 1.6, 6), trunkM);
  t1.position.set(0.05, 0.8, 0);
  t1.rotation.z = -0.15;
  t1.castShadow = true;
  tree.add(t1);
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.0, 5), trunkM);
  t2.position.set(-0.3, 1.6, 0.1);
  t2.rotation.z = 0.6;
  t2.castShadow = true;
  tree.add(t2);
  const crown = new THREE.Group();
  tree.add(crown);
  const r = rng(5);
  const olive = [lam({ color: '#5e7068', flatShading: true }), lam({ color: '#7f958c', flatShading: true }), lam({ color: '#4a5a30', flatShading: true })];
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 + r() * 0.3, 0), olive[i % 3]);
    l.position.set((r() - 0.5) * 1.8, 1.9 + r() * 0.8, (r() - 0.5) * 1.6);
    l.scale.y = 0.65;
    l.castShadow = true;
    crown.add(l);
  }
  swayers.push((t) => {
    crown.rotation.z = Math.sin(t * 0.8) * 0.02;
    crown.position.x = Math.sin(t * 0.8) * 0.03;
  });
}
// a fumaça de uma cozinha lá embaixo (dia do Fogo: cozinhar é cumprir uma frase)
const smoke = [];
{
  const sm = new THREE.MeshBasicMaterial({ color: '#e9e0d6', transparent: true, opacity: 0.5, depthWrite: false, fog: true });
  for (let i = 0; i < 10; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), sm.clone());
    scene.add(p);
    smoke.push({ m: p, ph: i / 10 });
  }
}
const SMOKE_AT = new THREE.Vector3(-4.5, 6.6, -13.2);
// sombra de contato no pé do Escrivão (DIRECAO_DE_ARTE.md §4.2)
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
  const t = toTexture(c, null, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  scene.add(m);
  return m;
})();
// poeira dos pés (corrida e pouso)
const dust = [];
const dustM = new THREE.MeshBasicMaterial({ color: '#e8d4b4', transparent: true, depthWrite: false });
for (let i = 0; i < 24; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), dustM.clone());
  m.visible = false;
  scene.add(m);
  dust.push({ m, life: 0, v: new THREE.Vector3() });
}
let dustI = 0;
function puff(p, n, spread = 1) {
  for (let i = 0; i < n; i++) {
    const d = dust[dustI++ % dust.length];
    const a = Math.random() * Math.PI * 2;
    d.m.position.set(p.x + Math.cos(a) * 0.15, p.y + 0.05, p.z + Math.sin(a) * 0.15);
    d.v.set(Math.cos(a) * 0.6 * spread, 0.4 + Math.random() * 0.3, Math.sin(a) * 0.6 * spread);
    d.life = 1;
    d.m.visible = true;
  }
}

// ── pós-processo (de apps/sentenca/src/scene/engine/post.ts): paleta fixa por tabela 3D, contorno pela profundidade, pontilhado ──
// A paleta da SUPERFÍCIE (fim de tarde): a pedra clara ao sol e à sombra, o céu, o ouro da escrita, o giz, o roxo dele, a planta seca.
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
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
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
const pq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
pq.frustumCulled = false;
postScene.add(pq);
// a ampliação final, vizinho mais próximo
const blitMat = new THREE.ShaderMaterial({
  uniforms: { tSrc: { value: rtPost.texture } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }',
  depthTest: false,
  depthWrite: false,
});
const blitScene = new THREE.Scene();
const bq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blitMat);
bq.frustumCulled = false;
blitScene.add(bq);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, true);
  H = PIX_H;
  W = Math.round((PIX_H * w) / h);
  rt.setSize(W, H);
  rtPost.setSize(W, H);
  postMat.uniforms.uRes.value.set(W, H);
  const a = W / H;
  cam.left = (-VIEW_H * a) / 2;
  cam.right = (VIEW_H * a) / 2;
  cam.top = VIEW_H / 2;
  cam.bottom = -VIEW_H / 2;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ── o Escrivão ──
const hero = await loadScribe('../../../public/models/escrivao.glb');
scene.add(hero.group);
const P = { pos: new THREE.Vector3(-8.3, 0, 1.05), vy: 0, yaw: Math.PI / 2, grounded: true, speed: 0, reach: 0 };
const WALK = 1.75, RUN = 4.4, JUMP_V = 5.2, GRAV = 13, STEP_UP = 0.42;

// ── entrada (teclado) ──
const keys = new Set();
addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyE') wantPress = true;
  if (e.code === 'Space') wantJump = true;
});
addEventListener('keyup', (e) => keys.delete(e.code));
let wantPress = false, wantJump = false;

// ── o mecanismo ──
const mech = { on: false, t: 0, pressT: -1 };
function tryPress() {
  const d = Math.hypot(P.pos.x - MECH.x, P.pos.z - MECH.z);
  if (d < 1.5 && !mech.on && P.grounded) {
    mech.on = true;
    mech.pressT = 0;
    P.yaw = Math.atan2(MECH.x - P.pos.x, MECH.z - P.pos.z);
  }
}

// ── o roteiro automático (o vídeo): andar, correr, pular o canal, contornar a mesa, acionar, subir ──
const SCRIPT = [
  { wait: 0.8 },
  { to: [-6.6, 1.2] },
  { to: [-5.0, 2.5] },
  { to: [-4.1, 2.75], run: true },
  { to: [-1.3, 2.95], run: true, jump: true },
  { to: [0.6, 3.15], run: true },
  { to: [2.5, 1.9], run: true },
  { to: [2.85, -1.2] },
  { to: [1.0, -3.3] },
  { to: [0.68, -4.8] },
  { face: [1.6, -4.9] },
  { wait: 0.35 },
  { press: true },
  { wait: 2.7 },
  { to: [-0.5, -6.0] },
  { to: [-0.6, -7.5] },
  { to: [2.9, -7.5] },
  { to: [4.0, -7.5] },
  { to: [6.3, -7.3] },
  { face: [9, -4.6] },
  { wait: 3 },
];
const auto = { i: 0, t: 0 };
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
  } else if (s.face) {
    P.yaw = lerpAngle(P.yaw, Math.atan2(s.face[0] - P.pos.x, s.face[1] - P.pos.z), 1 - Math.exp(-dt * 10));
    if (auto.t > 0.35) next();
  } else if (s.press) {
    wantPress = true;
    next();
  } else if (s.to) {
    const dx = s.to[0] - P.pos.x, dz = s.to[1] - P.pos.z;
    const d = Math.hypot(dx, dz);
    if (s.jump && auto.t < dt * 1.5) out.jump = true;
    if (d < 0.18) next();
    else {
      out.move.set(dx / d, dz / d);
      out.run = !!s.run;
      // chega devagar no último ponto antes de uma parada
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

// ── simulação (passo fixo: o mesmo resultado no vídeo e nas fotos) ──
const camT = new THREE.Vector3(-6, 0.9, 1.5);
let simT = 0;
let wasRunning = 0;
function step(dt) {
  simT += dt;
  let move = new THREE.Vector2(), run = false, jump = false;
  if (AUTO) ({ move, run, jump } = autopilot(dt));
  else {
    // as setas e o WASD na direção da tela (para cima = para o fundo da cena)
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
  if (mech.pressT >= 0) mech.pressT += dt;
  const busy = mech.pressT >= 0 && mech.pressT < 0.7;
  if (busy) move.set(0, 0);
  // velocidade
  const target = move.length() * (run ? RUN : WALK);
  P.speed += (target - P.speed) * (1 - Math.exp(-dt * (target > P.speed ? 8 : 12)));
  if (move.lengthSq() > 0.001) P.yaw = lerpAngle(P.yaw, Math.atan2(move.x, move.y), 1 - Math.exp(-dt * 12));
  const vx = Math.sin(P.yaw) * P.speed, vz = Math.cos(P.yaw) * P.speed;
  // pulo
  if (jump && P.grounded) {
    P.vy = JUMP_V;
    P.grounded = false;
    puff(P.pos, 4, 0.6);
  }
  // andar com colisão (eixo por eixo, para deslizar nas paredes)
  const tryMove = (nx, nz) => {
    const g = groundAt(nx, nz);
    return g <= P.pos.y + (P.grounded ? STEP_UP : 0.02);
  };
  if (tryMove(P.pos.x + vx * dt, P.pos.z)) P.pos.x += vx * dt;
  if (tryMove(P.pos.x, P.pos.z + vz * dt)) P.pos.z += vz * dt;
  // vertical
  const g = groundAt(P.pos.x, P.pos.z);
  if (P.grounded) {
    if (g < P.pos.y - 0.05) P.grounded = false;
    else P.pos.y += (g - P.pos.y) * Math.min(1, dt * 18); // degraus e a plataforma que sobe
  }
  if (!P.grounded) {
    P.vy -= GRAV * dt;
    P.pos.y += P.vy * dt;
    if (P.pos.y <= g) {
      P.pos.y = g;
      if (P.vy < -2) puff(P.pos, 6, 1);
      P.vy = 0;
      P.grounded = true;
    }
  }
  if (P.grounded && P.speed > 3.2 && (wasRunning += dt) > 0.22) {
    wasRunning = 0;
    puff(P.pos, 1, 0.3);
  }
  // o mecanismo: alavanca, glifo, plataforma, contrapeso, roldana
  if (mech.on) mech.t = Math.min(1, mech.t + dt / 2.4);
  const lt = THREE.MathUtils.smoothstep(mech.pressT, 0.15, 0.5);
  lever.rotation.x = -0.6 + 1.2 * lt;
  const k = THREE.MathUtils.smoothstep(mech.t, 0, 1);
  const lift = Math.max(0, Math.min(1, (mech.pressT - 0.45) / 2.4));
  const kl = lift * lift * (3 - 2 * lift);
  PLAT.h = 0.06 + (1.64 - 0.06) * kl;
  platS.top = PLAT.h;
  platMesh.position.y = PLAT.h - 0.75;
  weight.position.y = 3.35 - 2.2 * kl;
  pulley.rotation.z = -kl * 6;
  setRope(ropeA, 4.6, PLAT.h);
  setRope(ropeB, 4.6, weight.position.y + 0.35);
  const glow = THREE.MathUtils.smoothstep(mech.pressT, 0.2, 0.6);
  mechGM.emissiveIntensity = 0.35 + 1.3 * glow;
  platGM.emissiveIntensity = 0.2 + 1.2 * kl;
  if (glow > 0.5 && !mech.drawn) {
    mech.drawn = true;
    mechGlyph.draw(true);
    platGlyph.draw(true);
  }
  if (mech.on && mech.t >= 1 && !mech.done) {
    mech.done = true;
    puff(new THREE.Vector3(4, PLAT.h, -6.4), 8, 1.4);
  }
  // a mão estende para a alavanca
  P.reach = mech.pressT >= 0 && mech.pressT < 0.75 ? 1 : 0;
  // o Escrivão
  hero.group.position.copy(P.pos);
  hero.group.rotation.y = P.yaw;
  hero.animate(dt, { speed: P.grounded ? P.speed : 0, air: !P.grounded, reach: P.reach, reachY: 1.1 });
  blob.position.set(P.pos.x, g + 0.02, P.pos.z);
  const hAir = Math.max(0, P.pos.y - g);
  blob.scale.setScalar(Math.max(0.4, 1 - hAir * 0.5));
  // a câmera segue de leve, um pouco à frente do passo
  const look = new THREE.Vector3(P.pos.x + vx * 0.35, P.pos.y * 0.6 + 0.9, P.pos.z + vz * 0.35);
  camT.lerp(look, 1 - Math.exp(-dt * 2.6));
  // vida: balança, plantas, água, fumaça, poeira
  for (const f of swayers) f(simT);
  water.forEach((t, i) => (t.offset.y = (i === 0 ? -1 : -1.6) * simT * 0.35));
  for (const s of smoke) {
    const u = (simT * 0.12 + s.ph) % 1;
    s.m.position.set(SMOKE_AT.x + Math.sin(u * 5 + s.ph * 9) * 0.3 + u * 1.2, SMOKE_AT.y + u * 5, SMOKE_AT.z - u * 0.8);
    s.m.scale.setScalar(0.4 + u * 1.4);
    s.m.material.opacity = 0.45 * (1 - u) * Math.min(1, u * 6);
    s.m.quaternion.copy(cam.quaternion);
  }
  for (const d of dust) {
    if (d.life <= 0) continue;
    d.life -= dt * 1.6;
    d.m.position.addScaledVector(d.v, dt);
    d.v.multiplyScalar(1 - dt * 2);
    d.m.material.opacity = Math.max(0, d.life) * 0.7;
    d.m.scale.setScalar(1 + (1 - d.life) * 0.8);
    d.m.quaternion.copy(cam.quaternion);
    if (d.life <= 0) d.m.visible = false;
  }
}

// a câmera presa à grade de pixels (o mundo não "nada" quando ela anda)
const right = new THREE.Vector3(), up = new THREE.Vector3();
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
  // o sol (e a caixa da sombra) acompanham, presos à grade do mapa de sombra
  const sp = new THREE.Vector3(Math.round(camT.x), 0, Math.round(camT.z));
  sun.target.position.copy(sp);
  sun.position.copy(sp).add(SUN_OFF.clone().multiplyScalar(2));
  sun.target.updateMatrixWorld();
}
function render() {
  placeCamera();
  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(rtPost);
  renderer.render(postScene, quadCam);
  renderer.setRenderTarget(null);
  renderer.render(blitScene, quadCam);
}

// laço: em tempo real com passo fixo; `__seek(t)` avança a simulação até t (para as fotos)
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
  }
  render();
  requestAnimationFrame(loop);
}
window.__seek = (t) => {
  paused = true;
  while (simT < t) step(DT);
  render();
  return simT;
};
window.__start = () => {
  paused = false;
  last = performance.now();
  acc = 0;
};
window.__state = () => ({ t: simT, pos: P.pos.toArray(), script: auto.i, plat: PLAT.h });
for (let i = 0; i < 5; i++) step(DT); // assenta a pose
camT.set(P.pos.x, 0.9, P.pos.z);
requestAnimationFrame(loop);
if (!AUTO) document.getElementById('hint').style.display = 'block';
window.__ready = true;
