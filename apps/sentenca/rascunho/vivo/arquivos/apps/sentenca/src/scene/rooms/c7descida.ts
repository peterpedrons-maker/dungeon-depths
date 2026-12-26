// CAPÍTULO 7 · SALA 1 · A DESCIDA (docs/cap7/planta.md): sem puzzle. O patamar com a coluna de luz do furo do UM ao lado, a ida de 59 m de costas para ela, a meia volta e a volta,
// que chega por baixo dela. Forma simples do motor: o chão, os degraus, o que barra e o que segura o dado. A arte (a Casa que se lembra e se desfaz em frase) é do cenógrafo.
import * as THREE from 'three';
import { buildEntrance, CORRIDOR, DW, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { usePalette } from '../fundo';
import { Batch } from '../peso';
import { solido } from './c4kit';
import { comeca6, TEMA6 } from './c6kit';
import { NOMES7 } from './c7nomes';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 14,5 + x e y = 106,8 + z (src/scene/planta_cap7.json). y 0 = o patamar (-145).
export const SALA = {
  "sala": "1",
  "mundo": {"origem": [14.5, 106.8], "nivel": -145},
  "patamar": [-8.1, -10.8, 4.2, 0], "alcova": [-8.1, 0, -2.1, 2.2], "alto": 12,
  "luz": {"p": [-5.05, -0.45], "r": 2.5},
  "ida": {"x": [-0.2, 4.2], "z0": -11.8, "z1": -70.8, "degraus": 144},
  "volta": {"x": [-7.25, -2.85], "z0": -70.8, "z1": -29.8, "degraus": 100},
  "meia": [-7.25, -75.2, 4.2, -70.8],
  "desce": 49, "teto": 5.4
}; // fim da SALA
const [PX0, PZ0, PX1, PZ1] = SALA.patamar;
const { ida: I, volta: W } = SALA;
const LI = I.z0 - I.z1; // o comprimento da ida
const LW = W.z1 - W.z0;
const MEIO = (-SALA.desce * LI) / (LI + LW); // a altura da meia volta
const FUNDO = -SALA.desce;
const Z_SAI = W.z1 + CORRIDOR; // onde acaba o corredor do pé da escada (e começa a garganta do Juiz)
const naIda = (x: number) => x > -1.6;
// a altura do degrau n (de 0 a `degraus`), em escada de verdade
const degrau = (u: number, n: number, y0: number, y1: number) => y0 + ((y1 - y0) * Math.min(n, Math.floor(u * n + 1e-6) + (u > 0 ? 1 : 0))) / n;
export function pisoDaDescida(x: number, z: number) {
  if (z > I.z0) return naIda(x) || z > PZ0 ? 0 : FUNDO; // (por baixo do patamar não há nada desta sala: a volta acaba a z -26,6)
  if (z < I.z1) return MEIO;
  if (naIda(x)) return degrau((I.z0 - z) / LI, I.degraus, 0, MEIO);
  return z >= W.z1 ? FUNDO : degrau((z - W.z0) / LW, W.degraus, MEIO, FUNDO);
}

export function buildC7Descida(_ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const PALETA = { de: usePalette(7), para: 7, k: 0 };
  const M = new THREE.MeshLambertMaterial({ color: 0x8a8890 });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const E = 0.6;
  // o patamar (com o furo da luz) e a alcova
  const [lx, lz, lr] = [SALA.luz.p[0], SALA.luz.p[1], SALA.luz.r];
  const forma = new THREE.Shape([[PX0, PZ0], [PX1, PZ0], [PX1, PZ1], [SALA.alcova[2], PZ1], [SALA.alcova[2], SALA.alcova[3]], [PX0, SALA.alcova[3]]].map(([x, z]) => new THREE.Vector2(x, -z)));
  forma.holes.push(new THREE.Path().absarc(lx, -lz, lr, 0, Math.PI * 2, true));
  const chao = new THREE.Mesh(new THREE.ShapeGeometry(forma, 32), M);
  chao.rotation.x = -Math.PI / 2;
  kit.add(chao);
  const H = SALA.alto;
  solido(B, M, boxes, rects, PX0 - E, 0, PZ0 - 1, PX0, H, SALA.alcova[3] + E); // o oeste
  solido(B, M, boxes, rects, PX0, 0, SALA.alcova[3], SALA.alcova[2], H, SALA.alcova[3] + E); // o fundo da alcova
  solido(B, M, boxes, rects, SALA.alcova[2], 0, PZ1 + 0.01, 0 - DW - 0.5, H, SALA.alcova[3] + E); // entre a alcova e o corredor
  solido(B, M, boxes, rects, PX1, 0, PZ0 - 1, PX1 + E, H, PZ1 + E); // o leste
  solido(B, M, boxes, rects, PX0 - E, 0, PZ0 - 1, I.x[0], H, PZ0); // o norte, até a boca da ida
  solido(B, M, boxes, [], I.x[0], SALA.teto, PZ0 - 1, PX1, H, PZ0); // por cima da boca
  solido(B, M, boxes, [], PX0 - E, H, PZ0 - 1, PX1 + E, H + 0.3, SALA.alcova[3] + E);
  rects.push([lx - lr, lz - lr * 0.42, lx + lr, lz + lr * 0.42], [lx - lr * 0.8, lz - lr * 0.8, lx + lr * 0.8, lz + lr * 0.8], [lx - lr * 0.42, lz - lr, lx + lr * 0.42, lz + lr]); // o furo: não se cai nele
  const entrance = buildEntrance(kit, { x0: -DW - 0.5, x1: PX1, z: PZ1, h: H, wallMat: M, uvScale: ST, thick: 0.45, frame: entryFrame('F', 0, -DW - 0.5, PX1, PZ0, PZ1) });
  // os dois lances: os degraus, as paredes e o teto em rampa
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => B.stone(x1 - x0, y1 - y0, z1 - z0, M, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const lance = (x0: number, x1: number, z0: number, z1: number, n: number, y0: number, y1: number) => {
    const s = Math.sign(z1 - z0);
    for (let i = 0; i < n; i++) {
      const [a, b] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
      const y = y0 + ((y1 - y0) * (i + 1)) / n;
      caixa(x0, y - 0.45, Math.min(a, b), x1, y, Math.max(a, b));
    }
    const L = Math.abs(z1 - z0);
    const P = 6; // (as paredes e o teto em fatias: caixas direitas para o dado bater)
    for (let i = 0; i < L / P; i++) {
      const [a, b] = [z0 + s * i * P, z0 + s * Math.min(L, (i + 1) * P)];
      const [ya, yb] = [y0 + ((y1 - y0) * Math.abs(a - z0)) / L, y0 + ((y1 - y0) * Math.abs(b - z0)) / L];
      const [m, q] = [Math.min(a, b), Math.max(a, b)];
      for (const [p, r] of [[x0 - E, x0], [x1, x1 + E]]) solido(B, M, boxes, [], p, yb - 0.5, m, r, ya + SALA.teto, q);
      solido(B, M, boxes, [], x0 - E, ya + SALA.teto, m, x1 + E, ya + SALA.teto + 0.3, q);
    }
  };
  lance(I.x[0], I.x[1], I.z0, I.z1, I.degraus, 0, MEIO);
  lance(W.x[0], W.x[1], W.z0, W.z1, W.degraus, MEIO, FUNDO);
  caixa(I.x[0], -0.45, I.z0, I.x[1], 0, PZ0);
  for (const [p, r] of [[I.x[0] - E, I.x[0]], [I.x[1], I.x[1] + E]]) solido(B, M, boxes, [], p, 0, I.z0, r, SALA.teto, PZ0 - 1 + 0.01);
  // a meia volta
  const [mx0, mz0, mx1, mz1] = SALA.meia;
  caixa(mx0, MEIO - 0.45, mz0, mx1, MEIO, mz1);
  solido(B, M, boxes, [], mx0 - E, MEIO, mz0 - E, mx1 + E, MEIO + SALA.teto, mz0);
  solido(B, M, boxes, [], mx0 - E, MEIO, mz0, mx0, MEIO + SALA.teto, mz1);
  solido(B, M, boxes, [], mx1, MEIO, mz0, mx1 + E, MEIO + SALA.teto, mz1);
  solido(B, M, boxes, [], W.x[1], MEIO - 0.45, mz1, I.x[0], MEIO + SALA.teto, mz1 + E); // o topo do muro entre os lances
  solido(B, M, boxes, [], mx0 - E, MEIO + SALA.teto, mz0 - E, mx1 + E, MEIO + SALA.teto + 0.3, mz1);
  // o corredor do pé da escada
  caixa(W.x[0], FUNDO - 0.45, W.z1, W.x[1], FUNDO, Z_SAI);
  for (const [p, r] of [[W.x[0] - E, W.x[0]], [W.x[1], W.x[1] + E]]) solido(B, M, boxes, [], p, FUNDO, W.z1, r, FUNDO + SALA.teto, Z_SAI);
  solido(B, M, boxes, [], W.x[0] - E, FUNDO + SALA.teto, W.z1, W.x[1] + E, FUNDO + SALA.teto + 0.3, Z_SAI);
  // o que barra o jogador fora do caminho (em planta os dois lances não se cruzam: basta o desenho do chão)
  rects.push([I.x[1], I.z1 - 5, I.x[1] + E, PZ0], [W.x[1], I.z1, I.x[0], PZ0 - 0.9], [W.x[0] - E, mz0 - E, W.x[0], Z_SAI], [mx0 - E, mz0 - E, mx1 + E, mz0]);
  // luz de trabalho (a de verdade é do cenógrafo)
  kit.light(lx, 6, lz, 0xf4f2e8, 60).shadow = false;
  for (let i = 0; i < 6; i++) kit.light(2, pisoDaDescida(2, I.z0 - LI * ((i + 0.5) / 6)) + 3.4, I.z0 - LI * ((i + 0.5) / 6), 0xe8e4da, 14).shadow = false;
  for (let i = 0; i < 4; i++) kit.light(-5.05, pisoDaDescida(-5.05, W.z0 + LW * ((i + 0.5) / 4)) + 3.4, W.z0 + LW * ((i + 0.5) / 4), 0xe2e2e8, 14).shadow = false;
  B.flush(kit);
  kit.bake();

  return {
    chapter: 7,
    name: NOMES7[1],
    subtitle: T('Ainda tem degrau.', 'There are still steps.', 'Todavía hay escalones.'),
    quieta: true,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: mz0,
    entranceZ: PZ1,
    exit: { x: (W.x[0] + W.x[1]) / 2, z: W.z1, dx: 0, dz: 1 }, // (não é uma parede: o pé da volta, virado para o sul)
    exitDy: FUNDO,
    caixa: [PX0, FUNDO, mz0, PX1, SALA.alto, PZ1],
    entry: entrance.entry,
    mapRects: [SALA.patamar, SALA.alcova, [I.x[0], I.z1, I.x[1], PZ0], SALA.meia, [W.x[0], W.z0, W.x[1], W.z1]] as Rect[],
    skyHoles: undefined, // (a luz é a do furo do Poço, que já é contado lá)
    paleta: () => PALETA,
    start: V(0, 0, -1.2),
    startYaw: 0,
    fog: { color: '#0a0a0c', near: 20, far: 60 },
    ambient: { color: 0xa2a2a8, intensity: 1.2 },
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => [],
    interactables: [],
    rects: () => [...rects, ...kit.rects, ...entrance.rects()],
    clampDie(p, v, k, R) {
      const y = pisoDaDescida(p.x, p.z);
      if (p.y < y + R) {
        p.y = y + R;
        if (v.y < 0) v.y = -v.y * k;
      }
    },
    groundY: pisoDaDescida,
    dieFloor: pisoDaDescida,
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
