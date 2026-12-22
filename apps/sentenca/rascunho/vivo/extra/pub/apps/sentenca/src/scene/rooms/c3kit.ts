// O KIT DAS SALAS DO CAPÍTULO 3 (as galerias das testemunhas; DESIGN.md §192): os materiais do quadro de estilo (rooms/cap3estilo.ts, a régua do
// visual: cantaria cinza quase neutra de um lado, rocha azul do outro), a paleta do capítulo e duas peças de lógica que as salas usam: a corrente
// esticada entre dois pontos que se mexem e o braseiro de VIGÍLIA (arde enquanto o dado de Fogo, ou o eco dele, está na cesta). Visual básico e
// legível: a arte fina é do `cenografo`.
import * as THREE from 'three';
import { flagstones, masonry, reliefMat, stoneBox } from '../arch';
import { THEMES } from '../textures';
import { PALETTES } from '../palettes';
import { PALETTE_CAP3 } from './cap3estilo';
import { rockMat, rockTexture } from '../rocha';
import { chainGeometry, type Batch } from '../peso';
import { makeBrazier, type Brazier } from '../brazier';
import type { Kit } from '../kit';
import type { Ctx } from '../types';

export interface C3Mats {
  wall: THREE.MeshLambertMaterial;
  dressed: THREE.MeshLambertMaterial;
  floor: THREE.MeshLambertMaterial;
  rock: THREE.MeshLambertMaterial;
  rockDark: THREE.MeshLambertMaterial;
  iron: THREE.MeshLambertMaterial;
  wood: THREE.MeshLambertMaterial;
  chain: THREE.MeshLambertMaterial; // (o ferro das correntes, um tom acima do ferro: a corrente é um fio de 2 px e precisa ler contra a pedra escura)
  ash: THREE.MeshLambertMaterial; // (a cinza velha dos braseiros de vigília)
}
let mats: C3Mats | null = null;
export function c3Mats(): C3Mats {
  // (a pedra do capítulo e a paleta: as mesmas do quadro de estilo; `??=`: quem chegar antes, registra)
  THEMES.eco ??= {
    stone: [[74, 74, 82], [84, 83, 92], [66, 66, 74], [80, 80, 90]],
    mortar: '#0d0f15',
    floor: [[60, 61, 70], [70, 70, 79], [53, 54, 61]],
    floorGap: '#0a0c10',
  };
  PALETTES[3] ??= PALETTE_CAP3;
  if (mats) return mats;
  const rockT = rockTexture({ seed: 934, base: ['#1c2331', '#232c3c', '#2b3547', '#334055', '#3d4b62'], crack: '#04060a', cells: 16, strata: 0.7, cracks: 4 });
  mats = {
    wall: reliefMat(masonry({ rows: [16, 26], blocks: [30, 66], seed: 931, theme: 'eco', cracks: 0.4 }), 4.5),
    dressed: reliefMat(masonry({ rows: [24, 34], blocks: [44, 80], seed: 932, theme: 'eco', tint: 1.12, cracks: 0.18 }), 3),
    floor: reliefMat(flagstones(933, 'eco'), 4.5),
    rock: rockMat(rockT, { bump: 6 }),
    rockDark: rockMat(rockT, { bump: 6, color: 0x8a90a0 }),
    iron: new THREE.MeshLambertMaterial({ color: 0x3a4152 }),
    wood: new THREE.MeshLambertMaterial({ color: 0x4a3a2c }),
    chain: new THREE.MeshLambertMaterial({ color: 0x5b6478 }),
    ash: new THREE.MeshLambertMaterial({ color: 0x5e5c62 }),
  };
  return mats;
}

// UMA CORRENTE ESTICADA entre dois pontos que se mexem (a da ponte, a do contrapeso): os elos de 1 m de corrente, esticados e girados a cada
// quadro (no pixel, o esticão não se nota). `set(a, b)` em coordenadas da sala.
export function stretchChain(kit: Kit, mat: THREE.Material) {
  const g = chainGeometry([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0)], 0.12, 0.024);
  const m = new THREE.Mesh(g, mat);
  m.userData.noCollide = true;
  m.userData.noPlan = true;
  kit.group.add(m);
  const up = new THREE.Vector3(0, 1, 0);
  const d = new THREE.Vector3();
  return {
    mesh: m,
    set(a: THREE.Vector3, b: THREE.Vector3) {
      d.subVectors(b, a);
      const L = Math.max(0.01, d.length());
      m.position.copy(a);
      m.quaternion.setFromUnitVectors(up, d.divideScalar(L));
      m.scale.set(1, L, 1);
    },
  };
}

// UMA CORRENTE PARADA por uma lista de pontos (do teto até a orelha da placa)
export function fixedChain(kit: Kit, mat: THREE.Material, pts: THREE.Vector3[]) {
  const m = new THREE.Mesh(chainGeometry(pts, 0.12, 0.024), mat);
  m.userData.noCollide = true;
  m.userData.noPlan = true;
  kit.group.add(m);
  return m;
}

// UMA CORRENTE QUE CORRE (cenógrafo, 13/12): os elos andam pelo caminho quando a máquina se mexe (a placa afunda, o contrapeso desce), em vez de
// uma corrente parada esticada. Um desenho só (InstancedMesh): `set(pontos, desvio)` põe um elo a cada passo ao longo do caminho, deslocados de
// `desvio` metros (o quanto a corrente correu); os elos que saem do caminho somem nas pontas (a guia no chão, a roldana, o contrapeso).
export function runChain(kit: Kit, mat: THREE.Material, o: { link?: number; thick?: number; max?: number; seg?: number } = {}) {
  const link = o.link ?? 0.14;
  const sp = link * 0.78;
  const base = new THREE.TorusGeometry(link * 0.32, o.thick ?? 0.03, 4, o.seg ?? 8).scale(1, 1.55, 1); // (`seg`: as voltas do elo; 6 basta no pixel e corta 1/4 dos triângulos das correntes longas)
  const max = o.max ?? 140;
  const im = new THREE.InstancedMesh(base, mat, max);
  im.frustumCulled = false;
  im.count = 0;
  im.userData.noCollide = true;
  im.userData.noPlan = true;
  kit.group.add(im);
  const up = new THREE.Vector3(0, 1, 0);
  const q90 = new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2);
  const q = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  const d = new THREE.Vector3();
  let lastKey = '';
  return {
    mesh: im,
    set(pts: THREE.Vector3[], shift = 0) {
      const key = pts.map((v) => `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`).join(';') + '|' + shift.toFixed(4);
      if (key === lastKey) return;
      lastKey = key;
      const lens: number[] = [];
      let L = 0;
      for (let i = 0; i + 1 < pts.length; i++) {
        const l = pts[i].distanceTo(pts[i + 1]);
        lens.push(l);
        L += l;
      }
      const off = ((shift % (2 * sp)) + 2 * sp) % (2 * sp);
      let n = 0;
      for (let i = -2; n < max; i++) {
        const s = off + i * sp;
        if (s > L - 0.02) break;
        if (s < 0.02) continue;
        let acc = 0;
        let j = 0;
        while (j < lens.length - 1 && s > acc + lens[j]) acc += lens[j++];
        d.subVectors(pts[j + 1], pts[j]).normalize();
        p.copy(pts[j]).addScaledVector(d, s - acc);
        q.setFromUnitVectors(up, d);
        if (i & 1) q.multiply(q90);
        im.setMatrixAt(n++, m.compose(p, q, one));
      }
      im.count = n;
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

// A ROLDANA onde a corrente dobra: a roda de ferro e o garfo preso no teto (ou na parede). `axis` = o eixo da roda ('x' ou 'z'); `up` = a altura
// do garfo acima do centro (0 = sem garfo). Vai no lote (parada).
export function sheave(B: Batch, mat: THREE.Material, x: number, y: number, z: number, axis: 'x' | 'z', r = 0.17, up = 0.25) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 10), mat);
  w.rotation.set(axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0);
  w.position.set(x, y, z);
  B.add(w);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 6), mat);
  hub.rotation.copy(w.rotation);
  hub.position.set(x, y, z);
  B.add(hub);
  if (up > 0)
    for (const s of [-1, 1]) {
      const ax = axis === 'x' ? s * 0.07 : 0;
      const az = axis === 'z' ? s * 0.07 : 0;
      B.add(stoneBox(axis === 'x' ? 0.03 : 0.08, up + 0.05, axis === 'z' ? 0.03 : 0.08, mat, x + ax, y + up / 2, z + az));
    }
}

// O CONTRAPESO (uma geometria só, para mexer): três lingotes de ferro empilhados, a alça e o olhal em cima. O ponto (0, 0, 0) é o meio; a
// corrente prende em (0, h/2 + 0.12, 0).
export function counterweightGeometry(w = 0.5, h = 0.72) {
  const g: THREE.BufferGeometry[] = [];
  const bar = h / 3 - 0.025;
  for (let k = 0; k < 3; k++) {
    const b = new THREE.BoxGeometry(w - (k === 1 ? 0.04 : 0), bar, w - (k === 1 ? 0.04 : 0));
    b.translate(0, -h / 2 + bar / 2 + k * (bar + 0.0375), 0);
    g.push(b);
  }
  // o tirante que atravessa os lingotes (aparece nas frestas) e a alça
  g.push(new THREE.BoxGeometry(0.06, h + 0.06, 0.06).translate(0, 0.03, 0));
  g.push(new THREE.BoxGeometry(w * 0.6, 0.05, 0.08).translate(0, h / 2 + 0.03, 0));
  g.push(new THREE.TorusGeometry(0.06, 0.018, 4, 8).translate(0, h / 2 + 0.11, 0));
  const out = mergeAll(g);
  return out;
}
function mergeAll(gs: THREE.BufferGeometry[]) {
  const ng = gs.map((x) => {
    const y = x.index ? x.toNonIndexed() : x;
    y.deleteAttribute('uv');
    return y;
  });
  const n = ng.reduce((a, x) => a + x.attributes.position.count, 0);
  const pos = new Float32Array(n * 3);
  const nor = new Float32Array(n * 3);
  let o = 0;
  for (const x of ng) {
    pos.set(x.attributes.position.array as Float32Array, o * 3);
    nor.set(x.attributes.normal.array as Float32Array, o * 3);
    o += x.attributes.position.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return geo;
}

// A CINZA no chão em volta do braseiro de vigília (pixel a pixel: grãos cinzentos, mais densos perto da pedra, e uns tocos pretos de carvão)
let ashTex: THREE.Texture | null = null;
function ashTexture() {
  if (ashTex) return ashTex;
  const S = 48;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d')!;
  let s = 4471;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let i = 0; i < 700; i++) {
    const a = rnd() * Math.PI * 2;
    const r = (0.32 + Math.pow(rnd(), 1.8) * 0.66) * (S / 2);
    const x = Math.round(S / 2 + Math.cos(a) * r);
    const y = Math.round(S / 2 + Math.sin(a) * r);
    // (mais denso junto da pedra, rareando para fora)
    if (rnd() > 1.15 - r / (S / 2)) continue;
    // (cinza baixo: na luz da chama, cinza clara virava pontinho laranja, e brasa no chão é outra coisa na gramática do jogo)
    g.fillStyle = rnd() < 0.18 ? '#141418' : rnd() < 0.55 ? '#38373c' : '#4a4950';
    g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  ashTex = t;
  return t;
}

// O BRASEIRO DE VIGÍLIA (a regra do capítulo 3, DESIGN.md §192): ARDE ENQUANTO ALGUÉM O ALIMENTA: o dado de Fogo parado na cesta, ou o ECO do dado
// de Fogo que ficou nela. Diferente do braseiro dos capítulos 1 e 2 (o dado acende, queima e renasce na mão): aqui o dado não se consome; ele fica
// na cesta, e é ele o fogo. Sem ninguém, a chama encolhe e apaga em `fade` segundos (a âncora que se vê: a chama descendo para dentro da cesta).
// Não guarda nada: aceso de novo, arde de novo. `fed()` = alguém está nele agora; `lit` = a chama ainda está lá (alimentado, ou acabando).
export interface Vigil {
  b: Brazier;
  readonly fed: boolean;
  readonly lit: boolean;
  readonly k: number; // 1 = chama inteira .. 0 = apagado
  update(dt: number, t: number): void;
  holds(): boolean; // o dado está na cesta (aceso ou não): ele não volta sozinho para a mão
  reset(): void;
  force(on: boolean): void;
}
export function vigilBrazier(kit: Kit, ctx: Ctx, x: number, z: number, o: { scale?: number; y0?: number; fade?: number; poolR?: number; lightK?: number } = {}): Vigil {
  // (`lightK`: a força da luz de verdade, como no makeBrazier; Sem Resposta usa menos, para o escuro em volta das testemunhas, DESIGN.md §196)
  const b = makeBrazier(kit, ctx, x, z, false, o.scale ?? 1, o.y0 ?? 0, o.poolR ?? 1.9, o.lightK ?? 1);
  // A CARA DA VIGÍLIA (cenógrafo, 13/12): o mesmo braseiro (a gramática não muda: pé, cesta, brasas), mas sem óleo e de pé numa LAREIRA REDONDA de
  // pedra lavrada, com a cinza velha de muitas vigílias espalhada em volta e um monte de cinza fria na cesta. Diz «aqui alguém ficou», não «acenda».
  {
    const y0 = o.y0 ?? 0;
    const sc = o.scale ?? 1;
    const M = c3Mats();
    const hearth = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * sc, 0.66 * sc, 0.05, 12), M.dressed);
    hearth.position.set(x, y0 + 0.025, z);
    hearth.userData.merge = true;
    kit.add(hearth, false);
    kit.decal(1.9 * sc, 1.9 * sc, 'c3ash', ashTexture, x, y0 + 0.056, z, -Math.PI / 2, 0, (x * 7 + z * 3) % 6.28);
    const heap = new THREE.Mesh(new THREE.ConeGeometry(0.13 * sc, 0.06 * sc, 7), M.ash);
    heap.position.set(x + 0.03, y0 + 1.085 * sc, z - 0.02);
    heap.userData.noCollide = true;
    heap.userData.noShadow = true;
    kit.group.add(heap);
  }
  const FADE = o.fade ?? 1.6;
  let k = 0;
  let on = false;
  const inBowl = (p: THREE.Vector3) => Math.hypot(p.x - b.bowl.x, p.z - b.bowl.z) < 0.45 && Math.abs(p.y - b.bowl.y) < 0.6;
  const dieIn = () => (ctx.die.state === 'rest' || ctx.die.state === 'placing') && inBowl(ctx.die.pos);
  const feeding = () => (ctx.die.state === 'rest' && ctx.die.face === 3 && inBowl(ctx.die.pos)) || (ctx.eco.here && ctx.eco.face === 3 && inBowl(ctx.eco.pos));
  const self: Vigil = {
    b,
    get fed() {
      return on;
    },
    get lit() {
      return k > 0.02;
    },
    get k() {
      return k;
    },
    update(dt: number, t: number) {
      const f = feeding();
      // (o som de acender, sem a cena do dado queimando: na vigília o dado NÃO se consome, ele fica na cesta e é o fogo dela)
      if (f && !on && k < 0.02) ctx.sfx('spread');
      // (sonoplasta, §200) o dado (ou o eco dele) saiu da cesta: a chama encolhe (~1,6 s) com o som dela se recolhendo, baixo
      if (on && !f) ctx.sfx('burnout', 'vigilia', b.bowl);
      on = f;
      k = on ? 1 : Math.max(0, k - dt / FADE);
      if (k > 0.02 !== b.lit) b.light(k > 0.02, true);
      b.flameK = on ? 1 : Math.max(0.05, k);
      b.update(t);
    },
    holds: () => dieIn(),
    reset() {
      on = false;
      k = 0;
      if (b.lit) b.light(false, true);
      b.flameK = 1;
    },
    force(v: boolean) {
      on = v;
      k = v ? 1 : 0;
      if (v !== b.lit) b.light(v, true);
    },
  };
  return self;
}
