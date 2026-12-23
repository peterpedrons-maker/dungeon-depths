// CAPÍTULO 5 · SALA 3 · FRIO NOS PÉS (docs/cap5/puzzles.md §3; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_frionospes.mjs`).
// (ESQUELETO: a caixa, a entrada no alto do oeste, a escada, a porta do sul; o puzzle vem a seguir.)
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { solido } from './c4kit';
import { stairs } from './shell';
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const X0 = -8;
const X1 = 8;
const Z0 = -18;
const Z1 = 0;
const H = 9;
const PAT = { x0: -8, z0: -15.4, x1: -6.2, z1: -12.6, y: 3 };
const DEG = { zLow: -8.2, n: 10 };

export function buildC5FrioNosPes(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.55 });
  const ROCHA = rocha5(U, { brilho: 1.5 });
  const LISA = rocha5(U, { claro: 1.6, brilho: 1.6, sulcos: 0 });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  kit.add(pisoCom({ X0, X1, Z0, Z1 }, [], chao5(U, { X0, X1, Z0, Z1 }, { paradas: [], faixas: [], larg: 0.9, seed: 5301 })));
  const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
  kit.add(c);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', -14, X0, X1, Z0, Z1) });
  const comS4 = !!planPlace('A Beira'); // i18n-ok (chave da planta)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS4, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('F', -1, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) rects.push([PAT.x1 - 0.08, DEG.zLow - (k + 1) * dp, PAT.x1, DEG.zLow - k * dp, ((k + 1) * PAT.y) / DEG.n]);
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z0, PAT.x1 - 0.14, PAT.z0 + 0.14]]) {
    B.stone(x1 - x0, 0.7, z1 - z0, LISA, (x0 + x1) / 2, PAT.y + 0.35, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.7, z1) });
    rects.push([x0, z0, x1, z1]);
  }
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 2.2 }), ROCHA));
  kit.torch(X0 + 0.02, 5.2, -10.8, 1, 0, 0.3, 0xff9a3c, 22);
  kit.torch(X1 - 0.02, 3.0, -5, -1, 0, 1.3, 0xff9a3c, 24);
  kit.torch(3, 3.0, Z0 + 0.02, 0, 1, 2.1, 0xff9a3c, 24);
  B.flush(kit);
  kit.bake();
  let doorK = 1; // (sem puzzle ainda: a porta aberta)
  door.setOpen(1);
  const groundY = (x: number, z: number) => {
    if (x > PAT.x1 || z < PAT.z0 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  return {
    chapter: 5,
    name: 'Frio nos Pés', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A pedra não esquenta.', 'The stone never warms up.', 'La piedra no se calienta.'), // (narrador, docs/cap5/textos.md)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 0.8, PAT.y, -14),
    startYaw: -Math.PI / 2,
    fog: { color: '#0a0814', near: 16, far: 42 },
    ambient: { color: 0x7a74a4, intensity: 2.2 },
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: (x, z) => (groundY(x, z) > 0.01 ? 'stone' : 'wet'),
    eco: true,
    entao: true,
    paradas: () => [],
    polido: [],
    interactables: [],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
    },
    reset() {
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    skip() {
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => true,
    dispose() {},
  };
}
