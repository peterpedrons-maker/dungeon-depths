// CAPÍTULO 7 · SALA 2 · O JUIZ (docs/cap7/planta.md). O (0;0) é o meio da luz do Poço e o -z é o sul do mundo, o rumo da cátedra: as mesmas coordenadas de juizsala.ts (?ir=juiz,
// DESIGN.md §210). A garganta (z 26,15 a 10) é onde tudo fica branco e depois escuro; a concha vai de z 10 a -14; a parede do oeste do mundo (x +23) abre depois das sete linhas.
// Aqui ficam a planta, o que barra e as passagens; o que se vê e a cena das sete linhas: c7juizArte.ts.
import * as THREE from 'three';
import { CORRIDOR, Kit } from '../kit';
import { usePalette } from '../fundo';
import { Batch } from '../peso';
import { solido } from './c4kit';
import { comeca6, TEMA6 } from './c6kit';
import { arteJuiz7, BOCA7, PE_DADO7 } from './c7juizArte';
import { NOMES7 } from './c7nomes';
import { arDoJuiz } from './c7som';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (JSON puro entre `const SALA = ` e `; // fim da SALA`) ──
export const SALA = {
  "sala": "2",
  "garganta": {"meia": 2.2, "z0": 10, "z1": 26.15},
  "concha": {"x": 23, "z0": -14, "z1": 10, "alto": 46},
  "saida": {"x": 23, "z": 0, "meia": 1.25},
  "luz": {"p": [0, 0], "r": 2.5}
}; // fim da SALA

export function buildC7Juiz(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const PALETA = { de: usePalette(7), para: 7, k: 0 };
  const M = new THREE.MeshLambertMaterial({ color: 0x9a98a0 });
  const B = new Batch(); // (só as caixas: a pedra que se vê é a da arte)
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { garganta: G, concha: C, saida: S } = SALA;
  const E = 0.6;
  for (const s of [-1, 1]) {
    solido(B, M, boxes, rects, s < 0 ? -G.meia - E : G.meia, 0, C.z1, s < 0 ? -G.meia : G.meia + E, 5.4, G.z1);
    solido(B, M, boxes, rects, s < 0 ? -C.x - E : G.meia, 0, C.z1, s < 0 ? -G.meia : C.x + E, 12, C.z1 + E);
    solido(B, M, boxes, rects, C.x, 0, s < 0 ? C.z0 : S.meia, C.x + E, 12, s < 0 ? -S.meia : C.z1);
    solido(B, M, boxes, rects, C.x, 0, s < 0 ? -S.meia - E : S.meia, C.x + CORRIDOR, 3, s < 0 ? -S.meia : S.meia + E);
  }
  solido(B, M, boxes, rects, -C.x - E, 0, C.z0 - E, C.x + E, 12, C.z0);
  solido(B, M, boxes, rects, -C.x - E, 0, C.z0, -C.x, 12, C.z1);
  const arte = arteJuiz7(kit, ctx, boxes, rects);
  kit.bake();
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__juiz7 = arte; // (os testes)
  // a boca do lado, enquanto é parede
  const PAREDE: Box = { min: new THREE.Vector3(BOCA7.x - 2.4, 0, -S.meia), max: new THREE.Vector3(BOCA7.x + E, 12, S.meia) };
  const fechada = PAREDE.max.y;
  boxes.push(PAREDE);
  const ROOM_AR = { fog: { color: '#020203', near: 18, far: 66 }, ambient: { color: 0x8a8a92, intensity: 0.34 } };

  return {
    chapter: 7,
    semMira: true,
    name: NOMES7[2],
    subtitle: T('Ninguém levanta a cabeça.', 'No one looks up.', 'Nadie levanta la cabeza.'),
    quieta: true,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: C.z0,
    entranceZ: G.z1,
    exit: { x: S.x, z: S.z, dx: 1, dz: 0 },
    entry: { x: 0, z: G.z1, dx: 0, dz: -1 },
    caixa: [-C.x, 0, C.z0, C.x, C.alto, G.z1],
    mapRects: [[-C.x, C.z0, C.x, C.z1], [-G.meia, C.z1, G.meia, G.z1]] as Rect[],
    paleta: () => PALETA,
    start: new THREE.Vector3(0, 0, G.z1 - 0.6),
    startYaw: 0,
    fog: ROOM_AR.fog,
    ambient: ROOM_AR.ambient,
    ritmo: arte.ritmo,
    veu: arte.veu,
    ambience: arDoJuiz(ctx, () => arte.fase().fase),
    vistaSeguinte: arte.aberta,
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => [],
    interactables: [],
    rects: () => [...rects, ...kit.rects],
    clampPlayer(p) {
      const q = arte.prende(p.x, p.z, 0.3);
      if (q) [p.x, p.z] = q;
    },
    clampDie(p, v, k, R) {
      if (p.y < R) {
        p.y = R;
        if (v.y < 0) v.y = -v.y * k;
      }
      if (p.z > C.z1 || (p.x > BOCA7.x - 0.4 && arte.aberta())) return;
      const q = arte.prende(p.x, p.z, R, PE_DADO7);
      if (!q) return;
      [p.x, p.z] = q;
      const vn = v.x * q[2] + v.z * q[3];
      if (vn < 0) (v.x -= (1 + k) * vn * q[2]), (v.z -= (1 + k) * vn * q[3]);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    semPergunta: () => true,
    update(dt, t) {
      kit.tick(dt, t);
      arte.update(dt, t);
      arte.ar(ROOM_AR);
      PAREDE.max.y = arte.aberta() ? -1 : fechada;
      PAREDE.min.y = arte.aberta() ? -2 : 0;
    },
    reset() {
      ctx.eco.clear();
    },
    isSolved: () => true,
    skip: () => arte.pronto(),
    dispose() {},
  };
}
