// O QUE É IGUAL NAS SALAS DO DESLIZAR (capítulo 5; docs/cap5/puzzles.md §0): as faixas polidas com um sulco por metro, a pedra de parada, a alavanca
// de uma vez só, a HISTÓRIA que a luz contou e a leitura do bloco SALA. É GRAYBOX: a arte fina é do cenógrafo; as posições vêm do bloco SALA.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { Batch } from '../peso';
import type { Box, Ctx, Rect } from '../types';

export interface ParadaSala {
  id: string;
  tipo: string;
  p: number[];
}
const pondo = (o: THREE.Object3D) => {
  o.userData.noCollide = true;
  o.userData.noPlan = true;
  return o;
};

// as faixas (retas, no eixo) do bloco SALA → os retângulos polidos do contrato (`Room.polido`)
export function polidoDe(paradas: ParadaSala[], faixas: string[][], larg: number): [number, number, number, number, number][] {
  const P = new Map(paradas.map((p) => [p.id, p.p]));
  const h = larg / 2;
  return faixas.map(([a, b]) => {
    const [p, q] = [P.get(a)!, P.get(b)!];
    return [Math.min(p[0], q[0]) - h, Math.min(p[1], q[1]) - h, Math.max(p[0], q[0]) + h, Math.max(p[1], q[1]) + h, 0];
  });
}

// O DESENHO DO CHÃO: a faixa lisa e molhada, um sulco atravessado por metro (entre as paradas) e, em cada parada, o disco gasto onde o dado descansa
export function chaoPolido(kit: Kit, paradas: ParadaSala[], faixas: string[][], larg: number) {
  const liso = new THREE.MeshPhongMaterial({ color: 0x77718f, shininess: 90, specular: 0x9a92b8 });
  const sulco = new THREE.MeshLambertMaterial({ color: 0x2a2734 });
  const disco = new THREE.MeshPhongMaterial({ color: 0x9d97b4, shininess: 90, specular: 0xb4acd0 });
  const B = new Batch();
  const P = new Map(paradas.map((p) => [p.id, p.p]));
  const deita = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    B.add(m);
  };
  for (const [x0, z0, x1, z1] of polidoDe(paradas, faixas, larg)) deita(new THREE.PlaneGeometry(x1 - x0, z1 - z0), liso, (x0 + x1) / 2, 0.006, (z0 + z1) / 2);
  for (const [a, b] of faixas) {
    const [p, q] = [P.get(a)!, P.get(b)!];
    const m = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]));
    const emX = p[1] === q[1];
    for (let k = 1; k < m; k++) deita(new THREE.PlaneGeometry(emX ? 0.05 : larg * 0.8, emX ? larg * 0.8 : 0.05), sulco, p[0] + ((q[0] - p[0]) * k) / m, 0.01, p[1] + ((q[1] - p[1]) * k) / m);
  }
  for (const p of paradas) deita(new THREE.CircleGeometry(0.27, 20), disco, p.p[0], 0.012, p.p[1]);
  for (const m of B.flush(kit, false)) {
    pondo(m);
    m.receiveShadow = true;
  }
}

// A ALAVANCA de uma vez só: desce e trava, até a sala recomeçar. `lado` = para onde ela tomba (em x)
export function alavanca(kit: Kit, boxes: Box[], rects: Rect[], x: number, z: number, lado: 1 | -1) {
  const ferro = new THREE.MeshLambertMaterial({ color: 0x5a5148 });
  const punho = new THREE.MeshLambertMaterial({ color: 0xa8763c });
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.36), ferro);
  base.position.y = 0.15;
  const braco = new THREE.Group();
  braco.position.y = 0.28;
  const haste = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.86, 0.07), ferro);
  haste.position.y = 0.43;
  const mao = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.11), punho);
  mao.position.y = 0.84;
  braco.add(haste, mao);
  g.add(base, braco);
  kit.group.add(g);
  for (const m of [base, haste, mao]) kit.surfaces.push(m);
  haste.userData.noCollide = mao.userData.noCollide = true; // (o braço se mexe: a caixa da base segura o jogador e o dado)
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
