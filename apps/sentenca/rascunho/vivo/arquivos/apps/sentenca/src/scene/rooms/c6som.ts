// OS PASSOS DOS ECOS DO CAPÍTULO 6 (sonoplasta; docs/cap6/som.md): no limite de ouvir, um eco de cada vez (o mais perto). Cada folha de pedra que ainda É, entre ele e
// quem ouve, abafa; a que não é não abafa nada. `folhas` = as lâminas da sala, e as paredes no meio dela (com um `id` que não se risca)
import type * as THREE from 'three';
import type { Ctx } from '../types';

type Folha = { id: string; eixo: string; c: number; de: number; ate: number };
type Eco = { points: THREE.Object3D; passo: null | ((p: THREE.Vector3, pe: number, k: number) => void) };
const ATE = 9; // (m)
export function passosDosEcos(ctx: Ctx, ecos: Eco[], folhas: Folha[]) {
  const J = ctx.player.pos;
  const longe = (v: THREE.Vector3) => Math.hypot(v.x - J.x, v.z - J.z);
  const tapa = (l: Folha, p: THREE.Vector3) => {
    if (ctx.nao.naoE(l.id)) return false;
    const [a, b, u, v] = l.eixo === 'x' ? [J.x, p.x, J.z, p.z] : [J.z, p.z, J.x, p.x];
    const m = u + ((v - u) * (l.c - a)) / (b - a || 1e-6);
    return a < l.c !== b < l.c && m > l.de && m < l.ate;
  };
  for (const q of ecos)
    q.passo = (p, pe, k) => {
      const d = longe(p);
      if (d > ATE || ecos.some((o) => o !== q && o.points.visible && longe(o.points.position) < d)) return;
      const n = folhas.filter((l) => tapa(l, p)).length;
      const vol = (1 - d / ATE) * k * [1, 0.6, 0.4][Math.min(2, n)];
      if (vol > 0.05) ctx.sfx('lugar4', `c6passo${n ? 'M' : 'L'}${pe}`, p, vol);
    };
}
