// node filma.mjs <pacote.mjs> <pasta nova> <larg> <alt> <qps> <plano 0..15> ...  — cada plano do filme inteiro (0 e 15 = a parede), com a legenda, para um mp4 próprio, sem gravar quadros
import fs from 'node:fs'; import { spawn } from 'node:child_process';
globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData(i) { this.ult = i; } };
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const [pac, dir, w, h, q, ...ps] = process.argv.slice(2); const W = +w, H = +h, Q = +q; const M = await import(pac); fs.mkdirSync(dir, { recursive: true });
const tela = M.makeTela(); tela.resize(W, H); const F = M.FILME5;
const legenda = (D, ws, ditas) => { // (a conta da FilmeScreen.tsx)
  const u = Math.max(4, 2 * Math.round((H / 84) * (H < 260 ? 1.25 : 1))), alt = Math.round(u * 1.65) * 2 + 3; const y0 = H - Math.round(alt * 0.5) - Math.round(H * 0.045);
  const gl = ws.map((id) => M.glyphsOf(id).map((d) => ({ d, t: M.tintaDe(d, u) }))); const larg = gl.map((g) => g.reduce((a, m, i) => a + (i ? Math.round(u * 0.75) : 0) + m.t.x1 - m.t.x0 + 1, 0)); const soma = larg.reduce((a, b) => a + b, 0);
  const vao = ws.length > 1 ? Math.min(u * 6, Math.floor((W * 0.9 - soma) / (ws.length - 1))) : 0; const topo = y0 - alt;
  const poe = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; for (let k = 0; k < 3; k++) D[i + k] = D[i + k] * (1 - a) + c[k] * a; };
  for (let y = Math.max(0, topo); y < H; y++) for (let x = 0; x < W; x++) poe(x, y, [5, 4, 10], 0.8 * Math.min(1, (y - topo) / (alt * 0.6)));
  let x = Math.round((W - soma - vao * (ws.length - 1)) / 2);
  gl.forEach((g, i) => { g.forEach((m, j) => { if (j) x += Math.round(u * 0.75); const l = m.t.x1 - m.t.x0; if (i < ditas) { const cx = x + l / 2; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) M.glifoPx((p, r) => poe(p + a, r + b, [5, 4, 10]), m.d, cx, y0, u); M.glifoPx((p, r) => poe(p, r, [234, 230, 224]), m.d, cx, y0, u); } x += l + 1; }); x += vao; });
};
for (const p of ps) { const k = +p; const P = k === 0 || k === 15 ? M.F5.find((x) => x.nr === k) : F.planos[k - 1];
  const ff = spawn('ffmpeg', ['-n', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(Q), '-i', '-', '-threads', '2', '-c:v', 'libx264', '-crf', W > 1000 ? '16' : '14', '-pix_fmt', 'yuv420p', `${dir}/p${String(k).padStart(2, '0')}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  let pior = 0, soma = 0; const N = Math.round(P.d * Q); const t00 = performance.now();
  for (let i = 0; i < N; i++) { const t = i / Q + 1e-5; const passo = Math.floor(t * 12); const t0 = performance.now(); tela.pinta(P.f(t, passo), passo); const ms = performance.now() - t0; pior = Math.max(pior, ms); soma += ms;
    const D = Buffer.from(ctx.ult.data); if (P.leg && t >= (P.leg[1] ?? 0) && t < (P.leg[2] ?? P.d)) { const ws = F.linhas[P.leg[0]]; legenda(D, ws, Math.min(ws.length, Math.floor((t - (P.leg[1] ?? 0)) / 0.42 + 1))); }
    if (!ff.stdin.write(D)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.appendFileSync(dir + '/diario.txt', `p${k} ${N} quadros, media ${(soma / N).toFixed(0)} ms, pior ${pior.toFixed(0)} ms, ${((performance.now() - t00) / 1000).toFixed(0)} s\n`); }
fs.appendFileSync(dir + '/diario.txt', 'FIM\n');
