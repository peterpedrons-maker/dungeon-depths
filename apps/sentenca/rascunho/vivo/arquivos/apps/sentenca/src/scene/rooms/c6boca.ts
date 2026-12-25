// A BOCA «DENTRO» DO ABISMO (capítulo 6; docs/cap6/puzzles.md §12.6; só com ?cap6=1): a da parede do sul, a 7 m do lago, que se via da beira no capítulo 5. Abre por dentro, do
// alto da s11 (rooms/c6pescoco.ts): riscada a lâmina de lá, a pedra que ela segurava desce em degraus até à laje rasa, e fica. É a descida e é a volta.
// Coordenadas do abismo: y 0 = -128 no mundo. Graybox do enigmista.
import * as THREE from 'three';
import { BOCAS, fundoY, type Abismo } from '../abismo';
import type { Kit } from '../kit';
import { corredor6, noQuadro } from './c6arte';
import type { Box, Ctx, Rect, Room } from '../types';

// (o jogador está no alto da s11: ela o diz, e o abismo se desenha pela boca)
export const ALTO_DA_S11 = { v: false };
const B = BOCAS.boca6;
const N = 20; // os degraus
const Z = { alto: -0.3, pe: -6.5 };
const MEIA = 1.05;
const pe = () => fundoY(B.c.x, Z.pe) + 0.05;

export function bocaDentro(kit: Kit, ctx: Ctx, ab: Abismo, boxes: Box[]) {
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const y1 = pe();
  const altura = (z: number) => B.c.y + ((y1 - B.c.y) * (z - Z.alto)) / (Z.pe - Z.alto);
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x45434f }), N);
  inst.userData.noPlan = inst.userData.noCollide = true;
  inst.frustumCulled = false;
  kit.group.add(inst);
  const cs = Array.from({ length: N }, (): Box => ({ min: V(0, -500, 0), max: V(0, -499, 0) }));
  boxes.push(...cs);
  const passo = (Z.alto - Z.pe) / N;
  const m4 = new THREE.Matrix4();
  let k = -1; // (-1 = fechada)
  const poe = () => {
    for (let i = 0; i < N; i++) {
      const u = k < 0 ? 0 : Math.max(0, Math.min(1, k * 1.6 - (i / N) * 0.6));
      const s = u * u;
      const z1 = Z.alto - (i + 0.5) * passo;
      const p0 = [0.35, B.c.y + ((i + 0.5) * B.h) / N];
      const [z, y] = [p0[0] + (z1 - p0[0]) * u, p0[1] + (altura(z1) - 0.17 - p0[1]) * s];
      m4.makeScale(MEIA * 2, k < 0 ? B.h / N : 0.36, passo + 0.02).setPosition(B.c.x, y, z);
      inst.setMatrixAt(i, m4);
      if (k >= 1) (cs[i].min.set(B.c.x - MEIA, y - 0.18, z - passo / 2), cs[i].max.set(B.c.x + MEIA, y + 0.18, z + passo / 2));
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  poe();
  const aberta = () => k >= 1;
  // (quem passa por baixo: a pedra tapa o caminho onde é baixa; em cima dela, anda-se)
  const muros: Rect[] = [];
  for (let z = -4.6; z > Z.pe; z -= 0.3) {
    const y = altura(z - 0.3);
    if (y > 0.4) muros.push([B.c.x - MEIA + 0.2, z - 0.3, B.c.x + MEIA - 0.2, z, y - 0.3]);
  }
  return {
    // (o corredor começa na face da parede: a garganta da boca fica para lá do fim da sala, e o motor daria aquele chão a outra)
    link: {
      id: 'boca6', at: { x: B.c.x, z: 0.1, dx: 0, dz: 1 }, y: B.c.y, own: true, dress: corredor6(),
      quando: () => k >= 0 && (ALTO_DA_S11.v || (ctx.here() && ctx.player.pos.z > -14 && noQuadro(ctx, [[B.c.x, 0]]))),
    } satisfies NonNullable<Room['links']>[number],
    chao(x: number, z: number, pes: number): number | null {
      if (!aberta() || Math.abs(x - B.c.x) > MEIA || z < Z.pe || z > B.prof + 1.4) return null; // (com o corredor até à s11, que o motor já conta como abismo)
      if (z > Z.alto) return Math.abs(x - B.c.x) < 0.92 && Math.abs(pes - B.c.y) < 1 ? B.c.y : null;
      const y = altura(z);
      return pes > y - 0.75 ? y : null;
    },
    sobe: (x: number, z: number, pes: number) => aberta() && Math.abs(x - B.c.x) < MEIA && z < Z.alto && z > Z.pe && Math.abs(pes - altura(z)) < 0.8,
    rects: (): Rect[] => (aberta() ? muros : []),
    update(dt: number) {
      if (k < 0 && ctx.flag('boca6')) {
        // (acabada de abrir, cai; num jogo carregado, já caiu)
        k = ALTO_DA_S11.v ? 0 : 1;
        if (!k) ctx.sfx('cap6', 'leiQuebra', V(B.c.x, 3, -3));
        if (ab.tampas.boca6) ab.tampas.boca6.visible = false;
        poe();
      } else if (k >= 0 && k < 1) {
        k = Math.min(1, k + dt / 1.6);
        poe();
      }
    },
    aberta,
  };
}
