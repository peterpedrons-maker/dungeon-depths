// O SOM DE «O ABISMO» (cap. 5, s13; sonoplasta; docs/cap5/som.md): o lugar, e o corpo do jogador escorregando. As misturas moram em ../audioCap5.ts.
// O som segue a velocidade de verdade (escorregaRegra.js), quadro a quadro: começa com ele, abaixa quando ele freia, pesa para fora nas curvas e acaba na água.
import * as THREE from 'three';
import { E } from '../escorregaRegra';
import type { Ambience, Ctx } from '../types';
import { noS } from './c5abismoCena';

const k01 = (u: number) => Math.max(0, Math.min(1, u));

// o vão em volta: a queda é uma linha em pé (passa-se a dois metros dela, por trás), o ar sobe pelo meio, e venta mais no alto
export const lugarDoAbismo = (cala: () => boolean): Ambience => ({
  size: 1,
  wind: (_x, _z, pes) => 0.05 + 0.2 * k01(pes / 11),
  quarto: { windTone: 0.5, caverna: 0.085 },
  fontes: [
    { som: 'queda', x: 0, y: -0.3, z: -21.4, ate: [0, 21, -25.4], r: 40, v: 1.05 },
    { som: 'sopro', x: 0, y: 3, z: -13, ate: [0, 21, -13], r: 21, v: 0.95 },
  ],
  silencio: cala,
});

export function somDaDescida(ctx: Ctx, L: number) {
  let ia: number | null = null; // (onde ele ia, no último quadro)
  let curva = 0;
  let onda = -9;
  let t = 0;
  const eu = () => new THREE.Vector3(ctx.player.pos.x, ctx.feetY(), ctx.player.pos.z);
  return (dt: number, v: { s: number; v: number } | null) => {
    t += dt;
    if (!v) {
      if (ia !== null && ctx.here()) ctx.sfx('cap5', ia > L - E.FIM - 0.6 ? 'lago13' : 'sobe13', eu());
      ia = null;
      return;
    }
    if (ia === null) ctx.sfx('cap5', 'senta13', eu());
    ia = v.s;
    const o = noS(v.s);
    const vira = Math.atan2(Math.sin(noS(v.s + 0.6).giro - noS(v.s - 0.6).giro), Math.cos(noS(v.s + 0.6).giro - noS(v.s - 0.6).giro));
    const antes = curva;
    curva += (o.curva - curva) * Math.min(1, dt * 6);
    // (o peso vai para o lado de fora da curva: `lat` é a direita de quem desce)
    const at = o.p.clone().add(new THREE.Vector3(o.lat.z, 0, -o.lat.x)).addScaledVector(o.lat, Math.sign(vira) * curva * 0.9);
    const k = v.v / 4;
    const queda = k01(1 - Math.abs(v.s - 35) / 9); // (atrás da queda d'água, a calha enche)
    ctx.sfx('cap5', 'corpo13', at, k * (1 + 0.3 * curva));
    ctx.sfx('cap5', 'rego13', at, k * (0.75 + 0.5 * curva + 0.6 * queda));
    ctx.sfx('cap5', 'ar13', at, k * k * (0.6 + 0.4 * k01(o.p.y / 11)));
    if (antes < 0.55 && curva >= 0.55 && t - onda > 1.6) {
      onda = t;
      ctx.sfx('cap5', 'curva13', at, Math.min(1.2, k * 1.1));
    }
  };
}
