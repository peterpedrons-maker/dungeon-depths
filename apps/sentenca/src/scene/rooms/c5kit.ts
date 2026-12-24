// O QUE É IGUAL NAS SALAS DO DESLIZAR (capítulo 5; docs/cap5/puzzles.md §0): as faixas polidas (o contrato do motor), a alavanca de uma vez
// só, a HISTÓRIA que a luz contou e a leitura do bloco SALA. O desenho do chão e da rocha é o de `c5arte.ts`; as posições vêm do bloco SALA.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Box, Ctx, Rect } from '../types';

export interface ParadaSala {
  id: string;
  tipo: string;
  p: number[];
}
// as faixas (retas, no eixo) do bloco SALA → os retângulos polidos do contrato (`Room.polido`)
export function polidoDe(paradas: ParadaSala[], faixas: string[][], larg: number): [number, number, number, number, number][] {
  const P = new Map(paradas.map((p) => [p.id, p.p]));
  const h = larg / 2;
  return faixas.map(([a, b]) => {
    const [p, q] = [P.get(a)!, P.get(b)!];
    return [Math.min(p[0], q[0]) - h, Math.min(p[1], q[1]) - h, Math.max(p[0], q[0]) + h, Math.max(p[1], q[1]) + h, 0];
  });
}

// A ALAVANCA de uma vez só: desce e trava, até a sala recomeçar. `lado` = para onde ela tomba (em x)
export function alavanca(kit: Kit, boxes: Box[], rects: Rect[], x: number, z: number, lado: 1 | -1) {
  // (cenógrafo) forjada: a sapata pregada na pedra, as duas bochechas com o pino, o arco com os dois batentes (em cima e embaixo: vê-se até onde ela
  // desce), a haste que afina e o punho de madeira polido pela mão, com o botão de latão
  const ferro = new THREE.MeshLambertMaterial({ color: 0x6b6672, emissive: 0x0c0b10 });
  const punho = new THREE.MeshLambertMaterial({ color: 0xb07a44, emissive: 0x1c1006 });
  const latao = new THREE.MeshLambertMaterial({ color: 0xc8a050, emissive: 0x20160a });
  const junta = (gs: THREE.BufferGeometry[], m: THREE.Material) => {
    const a = new THREE.Mesh(mergeGeometries(gs.map((q) => (q.index ? q.toNonIndexed() : q)))!, m);
    a.castShadow = true;
    return a;
  };
  const cx = (w: number, h: number, d: number, px: number, py: number, pz: number) => new THREE.BoxGeometry(w, h, d).translate(px, py, pz);
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const base = junta(
    [
      cx(0.4, 0.06, 0.4, 0, 0.03, 0),
      ...[-1, 1].flatMap((a) => [-1, 1].map((b) => new THREE.CylinderGeometry(0.028, 0.034, 0.03, 6).translate(a * 0.15, 0.07, b * 0.15))),
      ...[-1, 1].flatMap((b) => [cx(0.24, 0.2, 0.045, 0, 0.16, b * 0.085), cx(0.13, 0.12, 0.045, 0, 0.3, b * 0.085)]),
      new THREE.CylinderGeometry(0.04, 0.04, 0.26, 8).rotateX(Math.PI / 2).translate(0, 0.28, 0),
    ],
    ferro,
  );
  const arco = junta(
    [
      // o arco e os batentes
      new THREE.TorusGeometry(0.44, 0.018, 4, 16, 1.5).rotateZ(Math.PI / 2 - 0.75 - lado * 0.05).translate(0, 0.28, 0.115),
      ...[-0.5, 0.6].map((a) => cx(0.05, 0.12, 0.06, 0, 0.44, 0).rotateZ(-lado * (a + Math.sign(a) * 0.13)).translate(0, 0.28, 0.115)),
    ],
    ferro,
  );
  const braco = new THREE.Group();
  braco.position.y = 0.28;
  const haste = junta([new THREE.CylinderGeometry(0.026, 0.045, 0.74, 6).translate(0, 0.36, 0), new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10).rotateX(Math.PI / 2), new THREE.CylinderGeometry(0.052, 0.052, 0.03, 8).translate(0, 0.7, 0)], ferro);
  const mao = junta([new THREE.CylinderGeometry(0.044, 0.05, 0.11, 8).translate(0, 0.77, 0), new THREE.CylinderGeometry(0.05, 0.044, 0.11, 8).translate(0, 0.88, 0)], punho);
  const bola = junta([new THREE.SphereGeometry(0.055, 8, 6).translate(0, 0.96, 0)], latao);
  braco.add(haste, mao, bola);
  g.add(base, arco, braco);
  kit.group.add(g);
  kit.contact(x, z, 0.8, 0.8);
  for (const m of [base, haste, mao]) kit.surfaces.push(m);
  arco.userData.noCollide = haste.userData.noCollide = mao.userData.noCollide = bola.userData.noCollide = true; // (o braço se mexe: a caixa da base segura o jogador e o dado)
  boxes.push({ min: new THREE.Vector3(x - 0.2, 0, z - 0.2), max: new THREE.Vector3(x + 0.2, 1.1, z + 0.2) });
  rects.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]);
  let k = 0;
  const poe = () => (braco.rotation.z = -lado * (-0.5 + 1.1 * k));
  poe();
  return {
    corpo: () => [g] as THREE.Object3D[],
    anda(baixa: boolean, dt: number) {
      const alvo = baixa ? 1 : 0;
      if (k === alvo) return;
      k = alvo > k ? Math.min(1, k + dt / 0.35) : Math.max(0, k - dt / 0.6);
      poe();
    },
    ja(baixa: boolean) {
      k = baixa ? 1 : 0;
      poe();
    },
  };
}

// A HISTÓRIA que a luz contou: as peças que acenderam desde que a alavanca desceu, na ordem, com a hora. Duas a menos de 0,15 s são «juntas»: aí a
// história não tem ordem, e não é a que se pede (as duas soluções têm folga de 0,8 s ou mais; tools/verify_c5_*.mjs, `JUNTAS`)
export const JUNTAS = 0.15;
export function historia(ordem: string[]) {
  let h: { id: string; t: number }[] = [];
  return {
    get ids() {
      return h.map((x) => x.id);
    },
    conta: (id: string, t: number) => void h.push({ id, t }),
    limpa: () => void (h = []),
    aceita: () => h.length === ordem.length && h.every((x, i) => x.id === ordem[i] && (i === 0 || x.t - h[i - 1].t > JUNTAS)),
  };
}

// o jogador olha para a porta que julga? (perto dela e virado para ela: a argola)
export const olhaPara = (ctx: Ctx, dx: number, dz: number) => {
  const { d } = ctx.aim();
  return d.x * dx + d.z * dz > 0.35;
};

// OS SEIS ALGARISMOS num desenho só (ZERO a CINCO, lado a lado, 48 px cada). O ZERO com o anel largo: talhado pequeno, o furo se fecha e ele se lê UM
const PONTOS: number[][] = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8]]; // (os pontos do dado, na grade de 3 × 3)
let folhaNum: THREE.CanvasTexture | null = null;
export function folhaNumeros() {
  if (folhaNum) return folhaNum;
  const c = document.createElement('canvas');
  [c.width, c.height] = [6 * 48, 48];
  const g = c.getContext('2d')!;
  g.strokeStyle = g.fillStyle = '#fff';
  PONTOS.forEach((ks, n) => {
    if (!n) {
      g.lineWidth = 6.5;
      g.beginPath();
      g.arc(24, 24, 15.5, 0, 7);
      g.stroke();
    }
    for (const k of ks) {
      g.beginPath();
      g.arc(n * 48 + 8 + (k % 3) * 16, 8 + Math.floor(k / 3) * 16, 5.5, 0, 7);
      g.fill();
    }
  });
  folhaNum = new THREE.CanvasTexture(c);
  folhaNum.magFilter = folhaNum.minFilter = THREE.NearestFilter;
  folhaNum.generateMipmaps = false;
  folhaNum.colorSpace = THREE.SRGBColorSpace;
  return folhaNum;
}
