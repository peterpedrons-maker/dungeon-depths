// a EXPLORAÇÃO da versão 2 (0:20–0:42): planos curtos andando depressa pelas salas dos caps. 1 e 2, a câmera sempre indo para a frente
// node explora.mjs [nomes...] [probe]
import { open, encoder, shot, probe, unpause, ease, FPS, OUT } from './lib.mjs';
const args = process.argv.slice(2);
const P = args.includes('probe');
const only = args.filter((a) => a !== 'probe');
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => window.__vtStart());
const rooms = await ev(() => window.__mdd.rooms());
// cada plano: sala; [lado, frente] do começo e do fim (m, a partir do início da sala, na direção em que ela começa); altura e inclinação
// do olhar (rad) no começo e no fim; giro (rad) do olhar; quadros
export const PLANOS = JSON.parse(process.env.PLANOS ?? 'null') ?? [
  { n: 'e1', i: 14, a: [0.3, 0.5], b: [0.1, 7.0], y: [1.6, 1.6], p: [0.0, 0.12], yaw: [0.1, -0.1] },
  { n: 'e2', i: 10, a: [0, 0.3], b: [0, 4.5], y: [1.2, 1.4], p: [0.05, 0.4], yaw: [0, 0] },
  { n: 'e3', i: 1, a: [0, 0.5], b: [0, 6.0], y: [1.6, 1.6], p: [0, 0.1], yaw: [0.15, -0.1] },
  { n: 'e4', i: 12, a: [0, 0.3], b: [0, 4.5], y: [1.6, 1.7], p: [-0.25, -0.1], yaw: [0, 0] },
  { n: 'e5', i: 18, a: [0, 0.3], b: [0, 3.5], y: [1.5, 1.6], p: [0.1, 0.75], yaw: [0, 0] },
  { n: 'e6', i: 23, a: [0, 0.5], b: [0, 6.0], y: [1.6, 1.6], p: [0.02, 0.06], yaw: [0, 0.25], fire: true },
  { n: 'e7', i: 13, a: [0, 0.3], b: [0, 5.0], y: [1.6, 1.6], p: [0, -0.05], yaw: [0.1, -0.15] },
  { n: 'e8', i: 20, a: [-1.1, 0.3], b: [-1.1, 3.8], y: [1.6, 1.6], p: [0.05, 0.3], yaw: [-0.1, 0.1] },
  { n: 'e9', i: 28, a: [0, 0.2], b: [0, 2.2], y: [1.6, 1.7], p: [-0.15, -0.4], yaw: [0, 0.1] },
  { n: 'e10', i: 42, a: [0, 0.3], b: [0, 5.0], y: [1.5, 1.6], p: [0.05, 0.3], yaw: [0, 0] },
];
const F = +(process.env.EF ?? 66);
for (const S of PLANOS) {
  if (only.length && !only.includes(S.n)) continue;
  const i = S.i;
  await ev(() => (window.__trailerCam = undefined));
  await ev((i) => window.__mdd.goto(i), i);
  await step(30);
  await unpause(page);
  await ev(() => window.__mdd.noHud(true));
  const r = rooms[i];
  // a direção em que a sala começa (yaw 0 olha para −z, no local da sala)
  const fx = -Math.sin(r.sy), fz = -Math.cos(r.sy), rx = Math.cos(r.sy), rz = -Math.sin(r.sy);
  const at = async (u) => {
    const s = S.a[0] + (S.b[0] - S.a[0]) * u, f = S.a[1] + (S.b[1] - S.a[1]) * u;
    const x = r.sx + rx * s + fx * f, z = r.sz + rz * s + fz * f;
    const y = r.dy * 0 + S.y[0] + (S.y[1] - S.y[0]) * u;
    const pit = S.p[0] + (S.p[1] - S.p[0]) * u, yw = r.sy + S.yaw[0] + (S.yaw[1] - S.yaw[0]) * u;
    const base = await ev(([i, x, z]) => { const m = window.__mdd; return m.w(i, x, 0, z); }, [i, x, z]);
    const gy = await ev(([i, x, z]) => { try { const R = window.__mdd.three().rooms[i]; return R.groundY ? R.groundY(x, z) : 0; } catch (e) { return 0; } }, [i, x, z]);
    const p = [base[0], base[1] + (gy ?? 0) + y, base[2]];
    const d = [-Math.sin(yw) * Math.cos(pit), Math.sin(pit), -Math.cos(yw) * Math.cos(pit)];
    // (a direção local vira mundo: a sala pode estar girada; usa dois pontos)
    const q = await ev(([i, x, z, dx, dz]) => window.__mdd.w(i, x + dx, 0, z + dz), [i, x, z, d[0], d[2]]);
    const t = [p[0] + (q[0] - base[0]), p[1] + d[1], p[2] + (q[2] - base[2])];
    return { p, t, fov: S.fov ?? 62 };
  };
  if (S.fire) {
    const sp = (await ev(() => window.__fires['O Tribunal dos Rumores']().spots))[1];
    await ev((s) => { window.__mdd.face(3); window.__mdd.drop(s[0] + Math.sin(s[3]) * 0.12, s[1] + 0.25, s[2] + Math.cos(s[3]) * 0.12); }, sp);
    await step(14);
  }
  const enc = P ? null : encoder(OUT + `clips/${S.n}.mp4`);
  for (let f = 0; f < F; f++) {
    const u = f / (F - 1);
    await ev((c) => (window.__trailerCam = c), await at(S.lin ? u : 0.15 * u + 0.85 * ease(u)));
    await step(1);
    if (P) { if (f === 0 || f === Math.floor(F / 2) || f === F - 1) await probe(page, `${S.n}_${f}`); }
    else await enc.put(await shot(page));
  }
  if (enc) await enc.close();
  console.log('ok', S.n);
}
await browser.close();
