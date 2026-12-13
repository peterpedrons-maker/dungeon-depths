// O KIT DAS SALAS DO CAPÍTULO 3 (as galerias das testemunhas; DESIGN.md §192): os materiais do quadro de estilo (rooms/cap3estilo.ts, a régua do
// visual: cantaria cinza quase neutra de um lado, rocha azul do outro), a paleta do capítulo e duas peças de lógica que as salas usam: a corrente
// esticada entre dois pontos que se mexem e o braseiro de VIGÍLIA (arde enquanto o dado de Fogo, ou o eco dele, está na cesta). Visual básico e
// legível: a arte fina é do `cenografo`.
import * as THREE from 'three';
import { flagstones, masonry, reliefMat } from '../arch';
import { THEMES } from '../textures';
import { PALETTES } from '../palettes';
import { PALETTE_CAP3 } from './cap3estilo';
import { rockMat, rockTexture } from '../rocha';
import { chainGeometry } from '../peso';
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
export function vigilBrazier(kit: Kit, ctx: Ctx, x: number, z: number, o: { scale?: number; y0?: number; fade?: number; poolR?: number } = {}): Vigil {
  const b = makeBrazier(kit, ctx, x, z, false, o.scale ?? 1, o.y0 ?? 0, o.poolR ?? 1.9);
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
