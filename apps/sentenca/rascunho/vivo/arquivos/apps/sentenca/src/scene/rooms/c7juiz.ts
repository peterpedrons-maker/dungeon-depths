// CAPÍTULO 7 · SALA 2 · O JUIZ (docs/cap7/planta.md). O (0;0) é o meio da luz do Poço e o -z é o sul do mundo, o rumo da cátedra: as mesmas coordenadas de juizsala.ts (?ir=juiz,
// DESIGN.md §210). A garganta (z 26,15 a 10) é onde tudo fica branco e depois escuro; a concha vai de z 10 a -14; a parede do oeste do mundo (x +23) abre depois das sete linhas.
// Forma simples do motor: o chão, o que barra e as passagens. A concha, a cátedra e a revelação entram com o cenógrafo.
import * as THREE from 'three';
import { CORRIDOR, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { usePalette } from '../fundo';
import { Batch } from '../peso';
import { solido } from './c4kit';
import { comeca6, TEMA6 } from './c6kit';
import { NOMES7 } from './c7nomes';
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
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { garganta: G, concha: C, saida: S } = SALA;
  const E = 0.6;
  kit.add(floorPlane(-C.x, C.x, C.z0, C.z1, 0, M, 2 * ST));
  kit.add(floorPlane(-G.meia, G.meia, C.z1, G.z1, 0, M, 2 * ST));
  kit.add(floorPlane(C.x, C.x + CORRIDOR, -S.meia, S.meia, 0, M, 2 * ST));
  for (const s of [-1, 1]) {
    solido(B, M, boxes, rects, s < 0 ? -G.meia - E : G.meia, 0, C.z1, s < 0 ? -G.meia : G.meia + E, 5.4, G.z1);
    solido(B, M, boxes, rects, s < 0 ? -C.x - E : G.meia, 0, C.z1, s < 0 ? -G.meia : C.x + E, 12, C.z1 + E);
    solido(B, M, boxes, rects, C.x, 0, s < 0 ? C.z0 : S.meia, C.x + E, 12, s < 0 ? -S.meia : C.z1);
    solido(B, M, boxes, rects, C.x, 0, s < 0 ? -S.meia - E : S.meia, C.x + CORRIDOR, 3, s < 0 ? -S.meia : S.meia + E);
  }
  solido(B, M, boxes, rects, -C.x - E, 0, C.z0 - E, C.x + E, 12, C.z0);
  solido(B, M, boxes, rects, -C.x - E, 0, C.z0, -C.x, 12, C.z1);
  kit.light(0, 9, 0, 0xf4f2e8, 90).shadow = false;
  B.flush(kit);
  kit.bake();
  void ctx;

  return {
    chapter: 7,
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
    fog: { color: '#0a0a0c', near: 24, far: 70 },
    ambient: { color: 0xa2a2a8, intensity: 1.2 },
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => [],
    interactables: [],
    rects: () => [...rects, ...kit.rects],
    clampDie() {},
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    semPergunta: () => true,
    update(dt, t) {
      kit.tick(dt, t);
    },
    reset() {},
    isSolved: () => true,
    skip() {},
    dispose() {},
  };
}
