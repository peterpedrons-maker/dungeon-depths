// O ACHADO DE SEMPRE (cap. 6, no corredor da s8 para a s9; docs/cap6/puzzles.md §10.0): um friso igual nas duas paredes, com a palavra por cima.
// Alguém anda, o mesmo passo em todos os quadros, para onde o corredor vai; a pedra em pé ao lado dele gasta-se de quadro em quadro, até não haver nada. O friso não começa nem
// acaba: os quadros das duas pontas saem cortados pela beira da laje. Tudo muda, e aquilo não: SEMPRE.
// Não mostra o NÃO nem NUNCA (quem os junta é o jogador), nem luz, nem fogo. Forma simples: a arte é do cenógrafo; o que não muda são os quadros, a ordem e a palavra.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Box } from '../types';

export interface Sempre {
  palavra: string;
  paredes: number[]; // os dois x (a do oeste e a do leste)
  z: number[]; // de onde a onde, no sentido de quem vai para a s9
  chao: number;
  base: number; // do chão ao pé dos quadros
  alto: number;
  quadro: number; // a largura de cada um
  pedra: number[]; // a altura da pedra, quadro a quadro (o 1º e o último, cortados)
  letra: [number, number]; // a altura do meio dela, e o tamanho
}
type P = [number, number];
// quem anda, de lado (0 = o pé dos quadros; anda para o lado que cresce)
const CORPO: P[] = [[-0.17, 0], [-0.1, 0], [-0.01, 0.2], [0.07, 0.11], [0.09, 0], [0.18, 0], [0.18, 0.035], [0.13, 0.045], [0.12, 0.14], [0.055, 0.27], [0.06, 0.33], [0.15, 0.26], [0.175, 0.29], [0.07, 0.41], [-0.03, 0.42], [-0.13, 0.27], [-0.1, 0.25], [-0.045, 0.32], [-0.06, 0.2], [-0.16, 0.05]];
const CABECA: P[] = Array.from({ length: 10 }, (_, i) => [0.035 + 0.062 * Math.cos((i * Math.PI) / 5), 0.485 + 0.07 * Math.sin((i * Math.PI) / 5)]);
const PEDRA = (h: number): P[] => (h < 0.12 ? [[-0.09, 0], [0.09, 0], [0.05, h], [-0.03, h * 0.7]] : [[-0.08, 0], [0.08, 0], [0.07, h * 0.72], [0.02, h], [-0.055, h * 0.9]]);

// o que sobra de um contorno entre u0 e u1 (a beira da laje corta-o)
function corta(ps: P[], u0: number, u1: number): P[] {
  const lado = (q: P[], dentro: (p: P) => boolean, u: number) =>
    q.flatMap((a, i): P[] => {
      const b = q[(i + 1) % q.length];
      const m: P[] = dentro(a) !== dentro(b) ? [[u, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])]] : [];
      return dentro(a) ? [a, ...m] : m;
    });
  return lado(lado(ps, (p) => p[0] >= u0, u0), (p) => p[0] <= u1, u1);
}

// a laje sai mais que as folhas de pedra com que a arte da s8 veste o corredor (até 3 cm e pouco): com menos, a palavra some atrás delas, de frente
const LAJE = 0.065;
const SAI = 0.12;
export function achadoSempre(kit: Kit, S: Sempre, laje: THREE.Material, figura: THREE.Material, seed: number): Box[] {
  const [z0, z1] = S.z;
  const L = z1 - z0;
  const pe = S.chao + S.base;
  return S.paredes.map((x, w) => {
    const oeste = w === 0;
    // (um contorno deitado na parede, `d0` a `d1` para dentro do corredor)
    const poe = (ps: P[], d0: number, d1: number, m: THREE.Material) => {
      const q = corta(ps, 0, L);
      if (q.length < 3) return;
      const o = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(q.map((p) => new THREE.Vector2(p[0], p[1]))), { depth: d1 - d0, bevelEnabled: false }), m);
      o.rotation.y = -Math.PI / 2;
      o.position.set(oeste ? x + d1 : x - d0, pe, z0);
      o.userData.noPlan = true;
      kit.add(o);
    };
    const ret = (a: number, b: number, h0: number, h1: number): P[] => [[a, h0], [b, h0], [b, h1], [a, h1]];
    poe(ret(0, L, -0.08, S.letra[0] - S.base + S.letra[1] * 0.75), 0, LAJE, laje);
    // (o chão deles e a beira de cima correm sem parar; entre um quadro e outro, um filete)
    poe(ret(0, L, -0.08, 0), LAJE - 0.01, SAI, laje);
    poe(ret(0, L, S.alto, S.alto + 0.08), LAJE - 0.01, SAI, laje);
    const n = S.pedra.length;
    const meio = (k: number) => L / 2 + (k - (n - 1) / 2) * S.quadro;
    S.pedra.forEach((h, k) => {
      const c = meio(k);
      if (k) poe(ret(c - S.quadro / 2 - 0.018, c - S.quadro / 2 + 0.018, 0, S.alto), LAJE - 0.01, SAI - 0.02, laje);
      for (const f of [CORPO, CABECA]) poe(f.map(([a, b]) => [c + 0.1 + a, b]), LAJE - 0.01, SAI - 0.015, figura);
      if (h > 0) poe(PEDRA(h).map(([a, b]) => [c - 0.19 + a, b]), LAJE - 0.01, SAI - 0.025, figura);
    });
    kit.inscribe({ words: [S.palavra], x: oeste ? x + LAJE + 0.012 : x - LAJE - 0.012, y: S.chao + S.letra[0], z: (z0 + z1) / 2, nx: oeste ? 1 : -1, nz: 0, size: S.letra[1], age: 0.06, seed: seed + w });
    return { min: new THREE.Vector3(oeste ? x : x - SAI, pe - 0.08, z0), max: new THREE.Vector3(oeste ? x + SAI : x, S.chao + S.letra[0] + S.letra[1] * 0.75, z1) };
  });
}
