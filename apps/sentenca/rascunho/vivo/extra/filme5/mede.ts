import { figura, EM_PE, pintaVivo } from '@src/ui/conto/vivo';
import { A_CRIANCA, DA_MANTA, DA_TRANCA } from '@src/ui/conto/baldes';
const W = 900, H = 900, sc = 5.333; // (a mesma escala do quadro de 640x360)
const pinta = (i: any) => { const t = new Int8Array(W * H); pintaVivo(t, W, H, { g: [{ i, ferve: 0 }] } as any, { bx: 0, by: 0, sc, cheia: true }, 0); return t; };
const casos: [string, number, any, any][] = [['plano 4, o de camisa', 46, { ...DA_MANTA, manta: false, rosto: 1, yaw: 90 }, 0], ['plano 9, o de camisa', 55, { ...DA_MANTA, manta: false, rosto: -1, yaw: -86 }, 0], ['plano 9, o alto', 76, { cabelo: 'curto', barba: true, cabeca: 0.9, rosto: 1, yaw: 90 }, 0]];
for (const [n, h, r, kid] of casos) {
  const p = { ...EM_PE, be: [-40, -40], bd: [13, 5] } as any;
  const a = pinta(figura(80, 130, h, p, r)); const b = pinta(figura(80, 130, h, p, { ...r, maoE: [] }));
  // a mao: o que muda, medido ao longo do braço (40 graus) e atravessado
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const s = Math.sin(0.698), c = Math.cos(0.698);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((a[y * W + x] > 0) !== (b[y * W + x] > 0) && Math.abs(x - 80 * sc) > 0.2 * h * sc) { const u = -x * s + y * c, v = x * c + y * s; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  // a cabeca: a caixa clara/escura acima do pescoço, pelo contorno do desenho (sem o coque)
  const HR = (kid ? 0.092 : 0.073) * h * (r.cabeca ?? 1) * sc;
  console.log(n, 'mao', (u1 - u0).toFixed(0), 'x', (v1 - v0).toFixed(0), 'px; cabeca (cabelo ao queixo)', (2.15 * HR).toFixed(0), 'px; razao', ((u1 - u0) / (2.15 * HR)).toFixed(2));
}
