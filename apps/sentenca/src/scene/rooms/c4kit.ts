// O KIT DAS SALAS DO CAPÍTULO 4 (a Troca; docs/cap4/planta.md, docs/cap4/arte.md): os materiais do templo engolido pela caverna (a rocha com o
// veio de cobre, a pedra lavrada gasta, as lajes, o ferro) e as peças que as salas da Troca repetem: o bloco de rocha com um NICHO (o berço de
// uma casa na parede), a PEDRA QUADRADA solta, o TAMBOR redondo e os COLARES (o encaixe à vista que diz o que cabe: quadrado, redondo, argola).
// É o graybox legível das salas 1 e 2 (DESIGN.md §240): o fino é do `cenografo` (o colar se lendo de longe é regra: o colar diz o que cabe).
import * as THREE from 'three';
import { THEMES } from '../textures';
import { flagstones, masonry, reliefMat } from '../arch';
import { rockMat, rockTexture } from '../rocha';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';

export interface C4Mats {
  rock: THREE.MeshLambertMaterial; // a rocha da caverna (com o veio de cobre que brilha um pouco no escuro)
  rockFloor: THREE.MeshLambertMaterial;
  dressed: THREE.MeshLambertMaterial; // a pedra lavrada do templo
  slabs: THREE.MeshLambertMaterial; // as lajes do tablado
  stone: THREE.MeshLambertMaterial; // as pedras soltas (as coisas das casas): um tom mais claro, para se lerem contra a rocha
  collar: THREE.MeshLambertMaterial; // o colar dos encaixes (a pedra clara e gasta do templo)
  iron: THREE.MeshLambertMaterial;
  chain: THREE.MeshLambertMaterial;
  wood: THREE.MeshLambertMaterial;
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
  const floorT = rockTexture({ seed: 4102, base: ['#22201c', '#292620', '#302c26', '#37332c'], crack: '#060504', cells: 22, strata: 0.3, cracks: 3 });
  mats = {
    rock: rockMat(rockT, { bump: 6, glowK: 0.35 }),
    rockFloor: rockMat(floorT, { bump: 4 }),
    dressed: reliefMat(masonry({ rows: [22, 32], blocks: [40, 76], seed: 4103, theme: 'troca', tint: 1.0, cracks: 0.35 }), 3),
    slabs: reliefMat(flagstones(4104, 'troca'), 4),
    stone: reliefMat(masonry({ rows: [128, 128], blocks: [128, 128], vjoint: false, seed: 4105, theme: 'troca', tint: 1.25, cracks: 0.5 }), 2.5),
    collar: reliefMat(masonry({ rows: [24, 32], blocks: [48, 64], seed: 4106, theme: 'troca', tint: 1.45, cracks: 0.2 }), 2),
    iron: new THREE.MeshLambertMaterial({ color: 0x3e3a36 }),
    chain: new THREE.MeshLambertMaterial({ color: 0x5e5850 }),
    wood: new THREE.MeshLambertMaterial({ color: 0x4a3a2c }),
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

// A PEDRA QUADRADA solta (a coisa de uma casa de colar quadrado): um cubo de pedra lavrada gasta, com as quinas lascadas, de lado `L`. O meio
// do grupo é o meio da pedra
export function pedraQuadrada(M: C4Mats, L: number, seed: number) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(L, L, L), M.stone);
  g.add(core);
  // as faces gastas: uma faixa mais escura em volta de cada aresta de baixo (o pé sujo da pedra)
  const r = (k: number) => Math.abs(Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
  for (let k = 0; k < 4; k++) {
    // (as lascas das quinas de cima, um dedo para fora da face: nunca além da caixa da pedra + 1 cm)
    const wx = 0.16 + r(k) * 0.1;
    const wz = 0.16 + r(k + 4) * 0.1;
    const chip = new THREE.Mesh(new THREE.BoxGeometry(wx, 0.12, wz), M.dressed);
    chip.position.set((k & 1 ? 1 : -1) * (L / 2 + 0.01 - wx / 2), L / 2 - 0.05, (k & 2 ? 1 : -1) * (L / 2 + 0.01 - wz / 2));
    g.add(chip);
  }
  return g;
}

// O TAMBOR de coluna (a coisa redonda): um cilindro de pedra com as caneluras rasas
export function tambor(M: C4Mats, r: number, h: number) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), M.stone);
  g.add(c);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.02, r + 0.02, 0.06, 16), M.dressed);
  band.position.y = h / 2 - 0.08;
  g.add(band);
  return g;
}
