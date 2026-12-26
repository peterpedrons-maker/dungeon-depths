// CAPÍTULO 7 · SALA 3 · A PAREDE LISA (docs/cap7/planta.md; HISTORIA.md, parte G). O (0;0) é o meio da entrada e o -z é o oeste do mundo, o rumo da parede; a luz do Poço entra pelas costas
// de quem chega, a 26,2 m da entrada e 40,2 m da parede. Na parede, a sentença com um quadro vazio e o espaço embaixo.
// Forma simples do motor: a caixa. O que se escreve e os quatro finais são do enigmista; a arte, do cenógrafo.
import * as THREE from 'three';
import { buildEntrance, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { usePalette } from '../fundo';
import { Batch } from '../peso';
import { solido } from './c4kit';
import { comeca6, TEMA6 } from './c6kit';
import { NOMES7 } from './c7nomes';
import { cenaParede } from './paredeCena';
import { arteParede7, BEIRAL, GROSSO, pedraParede7 } from './c7paredeArte';
import { arDaParede } from './c7som';
import type { Box, Ctx, Rect, Room } from '../types';

// ── A SALA (JSON puro entre `const SALA = ` e `; // fim da SALA`) ──
export const SALA = {
  "sala": "3",
  "caixa": {"X0": -6, "X1": 6, "Z0": -14, "Z1": 0}, "alto": 10,
  "luz": {"p": [0, 26.2]},
  "mureta": {"y": 2.1, "z": -14},
  "frase": {"y": 1.62}
}; // fim da SALA
const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.alto;

export function buildC7Parede(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const PALETA = { de: usePalette(7), para: usePalette(64), k: 0 }; // (a da parede lisa é a do plano dos finais, com cinzas a mais para a luz descer pela pedra sem faixas)
  const M = pedraParede7();
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const E = 0.6;
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M, 2 * ST));
  rects.push([X0 - E, Z0 - E, X1 + E, Z0, H]);
  boxes.push({ min: new THREE.Vector3(X0 - E, 0, Z0 - E), max: new THREE.Vector3(X1 + E, H, Z0) }); // (a parede; o que se vê dela, até à mureta, é da arte)
  solido(B, M, boxes, rects, X0 - E, 0, Z0, X0, H, Z1 + E);
  solido(B, M, boxes, rects, X1, 0, Z0, X1 + E, H, Z1 + E);
  solido(B, M, boxes, [], X0 - E, H, Z0 - E, X1 + E, H + 0.3, Z1 + E);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M, uvScale: ST, thick: 0.45, frame: entryFrame('F', 0, X0, X1, Z0, Z1) });
  B.flush(kit);
  const arte = arteParede7(kit, ctx, { x0: X0, x1: X1, z0: Z0, z1: Z1, h: H, mureta: SALA.mureta.y, M });
  boxes.push({ min: new THREE.Vector3(X0, SALA.mureta.y - GROSSO, Z0), max: new THREE.Vector3(X1, SALA.mureta.y, Z0 + BEIRAL) });
  const cena = cenaParede(kit, ctx, { z: Z0, x0: X0, x1: X1, alto: SALA.mureta.y - GROSSO, frase: SALA.frase.y, M, boxes, mao: arte.mao }); // o que se escreve, a leitura e as respostas
  kit.bake();

  return {
    chapter: 7,
    semMira: true,
    name: NOMES7[3],
    subtitle: '', // (de propósito: qualquer frase ali seria lida como dica; narrador, docs/cap7/textos.md §1)
    quieta: true,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entry: entrance.entry,
    paleta: (_x, z) => ((PALETA.k = THREE.MathUtils.smoothstep(Z1 - z, 0.4, 3)), PALETA),
    start: new THREE.Vector3(0, 0, Z1 - 1),
    startYaw: 0,
    fog: { color: '#050506', near: 18, far: 60 },
    ambient: { color: 0x9a9aa4, intensity: 0.42 },
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: () => 'stone',
    ambience: arDaParede,
    eco: true,
    nao: true,
    riscaveis: () => [],
    interactables: [cena.gravar],
    rects: () => [...rects, ...kit.rects, ...entrance.rects()],
    clampDie(p, v, k, R) {
      const bb = (axis: 'x' | 'y' | 'z', at: number, sgn: 1 | -1) => {
        p[axis] = at;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * k;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1); // (a parede da entrada, como nas outras salas)
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    semPergunta: () => true,
    gizFora: arte.gizComEla,
    update(dt, t) {
      kit.tick(dt, t);
      cena.update(dt);
      arte.update(dt);
    },
    reset() {
      ctx.eco.clear();
      cena.reset();
    },
    isSolved: () => false,
    skip() {},
    dispose() {},
  };
}
