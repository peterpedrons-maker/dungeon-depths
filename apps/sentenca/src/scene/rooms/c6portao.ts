// O PORTÃO «PEQUENO» DO ABISMO (docs/cap6/planta.md §2; só com ?cap6=1): a entrada do capítulo 6, na parede do oeste, a que se chega a pé pela laje rasa.
// Com o NÃO no dado (o altar de «Cinco Linhas»), a grade sobe quando o jogador chega perto, e fica em cima; é o molde do portão do cais (a entrada do
// capítulo 5, rooms/c4osqueficaram.ts). Sem a chave, nada disto existe, e a grade é a pedra parada de sempre (../abismo.ts).
// Coordenadas do abismo: y 0 = -128 no mundo, que é também o chão do corredor até a s1.
import * as THREE from 'three';
import { BOCAS, type Abismo } from '../abismo';
import type { Kit } from '../kit';
import { corredor6, DO_ABISMO, noQuadro, tinge6 } from './c6arte';
import { arteDoPortao } from './c6portaoArte';
import type { Box, Ctx, Rect, Room } from '../types';

const B = BOCAS.portao6; // (a soleira a -1,2, debaixo da água; 4 m de largura, 6 de altura)
const Z = B.c.z;
const X = { pe: -11.7, alto: -13.3, fundo: -14.5, sala: -16.2 }; // (o pé da subida, o alto dela, a parede do corredor, a entrada da s1)
const LAJE = -0.52; // (a laje rasa, dentro da água)
const SOBE = 5.2;

export function portaoPequeno(kit: Kit, ctx: Ctx, ab: Abismo, boxes: Box[]) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const grade = ab.grade!;
  // três degraus saem da água, e a parede do fundo da boca, com o vão do corredor (a forma: c6portaoArte.ts; aqui, as caixas do dado)
  const poe = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  const PISOS = [-0.34, -0.17, 0];
  for (const [k, y] of PISOS.entries()) poe(X.pe - 0.5 * (k + 1) - (k === 2 ? 1.4 : 0), -1.3, Z - 1.95, X.pe - 0.5 * k, y, Z + 1.95);
  poe(X.fundo - 0.2, -1.3, Z - 2.3, X.fundo, 5.4, Z - 1.25);
  poe(X.fundo - 0.2, -1.3, Z + 1.25, X.fundo, 5.4, Z + 2.3);
  poe(X.fundo - 0.2, 3.0, Z - 1.25, X.fundo, 5.4, Z + 1.25);
  const arte = arteDoPortao(kit, { grade, X, Z, pisos: PISOS });
  const barra: Box = { min: V(-13.0, -1.3, Z - 2), max: V(-12.6, 5, Z + 2) };
  boxes.push(barra);
  let k = 0;
  let subindo = false;
  const fechado = () => k < 0.7;
  return {
    link: { id: 'portao6', at: { x: X.fundo, z: Z, dx: -1, dz: 0 }, y: 0, own: true, quando: () => (ctx.here() ? k > 0 && ctx.player.pos.x < 6 && noQuadro(ctx, [[X.fundo, Z - 1], [X.fundo, Z + 1]]) : DO_ABISMO.seVe), dress: corredor6() } satisfies NonNullable<Room['links']>[number],
    chao(x: number, z: number, pes: number) {
      if (x > -11.4 || x < X.sala || pes > 1.2) return null;
      if (Math.abs(z - Z) > (x < X.fundo + 0.35 ? 0.92 : 1.6)) return null;
      if (fechado() && x < -12.25) return null;
      const u = Math.max(0, Math.min(1, (X.pe - x) / (X.pe - X.alto)));
      return LAJE + (0 - LAJE) * u;
    },
    rects: (): Rect[] => (fechado() ? [[-13.0, Z - 2, -12.6, Z + 2]] : []),
    update(dt: number) {
      arte.anda();
      if (ctx.here() !== DO_ABISMO.aqui) tinge6(ctx.here());
      const p = ctx.player.pos;
      if (!subindo && ctx.flag('atravessar') && ctx.here() && ctx.feetY() < 1.5 && Math.hypot(p.x - B.c.x, p.z - Z) < 5) {
        subindo = true;
        ctx.sfx('cap6', 'portao', V(-12.8, 2, Z)); // (docs/cap6/som.md)
      }
      if (subindo && k < 1) k = Math.min(1, k + dt / 2.6);
      grade.position.y = SOBE * k * k * (3 - 2 * k);
      barra.min.y = -1.3 + grade.position.y;
      barra.max.y = 5 + grade.position.y;
      if (ab.tampas.portao6) ab.tampas.portao6.visible = !subindo; // (o fundo pintado da boca, até ela abrir)
    },
    aberto: () => k,
  };
}
