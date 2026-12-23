// A VARANDA 5→6 (docs/cap5/planta.md §§3 e 5): o corredor entre o Ferro-Velho e «Água Parada» é uma galeria gasta, aberta para o abismo. A pedra dela é do
// abismo (`varandaGeo`, ../abismo.ts, vista também da beira); aqui, o caminho, o que segura o jogador e o dado, e o que muda para quem está nela. A sala da
// porta (s5) a veste, e tudo aqui está nas coordenadas DELA: abismo = s5 + (-24, 22, -12).
import * as THREE from 'three';
import { AB, fundoY } from '../abismo';
import { dadoNoAbismo } from './c5abismo';
import type { CorridorDress, XZ } from '../connector';
import type { Ambience, Box, Rect, Room } from '../types';

const D = { x: -24, y: AB.VARANDA, z: -12 };
const MEIO = 10.2; // o meio do caminho (x)
const [ZP, ZQ] = [-4, 7]; // a porta da s5 e a da s6
const [Z0, Z1] = [-4.65, 7.95]; // até onde se anda
export const VARANDA = {
  // o corredor da porta é curto: dali em diante, a galeria
  curto: 0.96,
  // dentro dela (o jogador, nas coordenadas da s5)
  dentro: (x: number) => x > 9.1,
  // os vãos por onde o abismo se vê: o da porta, de dentro da sala, e a galeria inteira, de dentro dela
  porta: [7.9, 0, ZP - 1, 9.2, 2.7, ZP + 1] as [number, number, number, number, number, number],
  tudo: [8.2, 0, -5.4, 11.6, 3, 8.6] as [number, number, number, number, number, number],
  boxes: (): Box[] => {
    const b = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
    return [
      b(11.72, -0.4, -5.6, 12.32, 0.5, 8.7), // o peitoril
      b(8.3, 2.75, -5.6, 12.2, 3.3, 8.7), // o teto
      b(8.4, 0, -5.9, 12.1, 2.75, -5.3),
      b(8.4, 0, 8.4, 12.1, 2.75, 8.9),
      b(8.4, 0, ZP + 0.95, 8.95, 2.75, ZQ - 0.95), // a parede do fundo, entre as duas portas
      ...[-1.8, 1.7, 5.6].map((z) => b(11.35, 0, z - 0.42, 12.15, 2.75, z + 0.42)), // os pilares
    ];
  },
  clampDie(p: THREE.Vector3, v: THREE.Vector3, e: number, R: number) {
    if (p.x < 12.1) return;
    p.set(p.x + D.x, p.y + D.y, p.z + D.z); // (caiu do peitoril: o abismo decide, nas coordenadas dele)
    dadoNoAbismo(p, v, e, R);
    p.set(p.x - D.x, p.y - D.y, p.z - D.z);
  },
  dieFloor: (x: number, z: number) => (x < 12.1 ? 0 : fundoY(x + D.x, z + D.z) - D.y),
  veste(pts: XZ[], y: number, toRoom: (v: THREE.Vector3) => THREE.Vector3): CorridorDress {
    const o = toRoom(new THREE.Vector3(0, y, 0)); // (a sala não gira: só a origem)
    const fim = pts[pts.length - 1];
    const rects: Rect[] = [];
    const barra = (x0: number, z0: number, x1: number, z1: number) => rects.push([x0 - o.x, z0 - o.z, x1 - o.x, z1 - o.z, y + 2.9, y - 0.5]);
    barra(8, ZP + 0.95, 8.95, ZQ - 0.95); // o fundo, entre as portas
    barra(8, Z0 - 1.2, 8.95, ZP - 0.95);
    barra(8, ZQ + 0.95, 8.95, Z1 + 1);
    barra(8, Z0 - 1, 12.5, Z0 - 0.3);
    barra(8, Z1 - 0.1, 12.5, Z1 + 1);
    barra(11.5, Z0 - 1, 12.6, Z1 + 1); // o peitoril; entre os pilares se chega mais perto
    for (const [a, b] of [[Z0 - 1, -1.1], [1, 2.4], [4.9, Z1 + 1]]) barra(11.15, a, 11.6, b);
    return {
      plain: true,
      bare: true,
      pts: [[8.95 - o.x, ZP - o.z], [MEIO - o.x, ZP - o.z], [MEIO - o.x, fim[1]], fim],
      build: (c) => void c.rects.push(...rects),
    };
  },
};
// O SOM DA VARANDA (docs/cap5/som.md): o ar do abismo e a queda longe, as mesmas gravações da beira (s4). Quanto o abismo se ouve (0..1) sai do lugar em que
// se está: nada até a porta da s5, tudo no meio da galeria, e de novo nada antes da porta da s6 (as fontes levam ~0,7 s para calar, e a nota pede silêncio)
export function somDaVaranda() {
  const SM = THREE.MathUtils.smoothstep;
  const queda = { som: 'queda' as const, x: 24, y: -21, z: -11, r: 60, v: 0, lp: 380 };
  const sopro = { som: 'sopro' as const, x: 12, y: 1.6, z: Z0, ate: [12, 1.6, Z1] as [number, number, number], r: 5.5, v: 0 };
  // (quem se debruça no peitoril do norte ainda o ouve um pouco)
  const fica = (x: number, z: number) => (x < 8 ? 1 : 1 - SM(z, 1.8, 5.8) * (1 - 0.45 * SM(x, 10.5, 11.2)));
  const k = (x: number, z: number) => SM(x, 8, 10.4) * (0.55 + 0.45 * SM(z, ZP, -0.5)) * fica(x, z);
  return {
    k,
    fica,
    fontes: [queda, sopro] as NonNullable<Ambience['fontes']>,
    ouve(x: number, z: number) {
      const q = k(x, z);
      sopro.v = q;
      queda.v = 0.62 * q;
      queda.lp = 380 + 900 * q * q;
    },
  };
}
// a galeria vista de uma sala: a passagem para o desenho (`Room.views`)
export const vistaDoAbismo = (box: [number, number, number, number, number, number], quando?: () => boolean): NonNullable<Room['views']>[number] => ({ room: 'O Abismo', box, quando }); // i18n-ok (chave da planta)
