// resolve as três salas com os objetos no lugar, com ações de verdade: node jogar.mjs [m,d,l]
import { abre } from './base.mjs';
const P = await abre('vestibulo'); const { ev, w, page, poe, erros } = P;
const so = (process.argv[2] ?? 'm,d,l').split(',');
const nomes = await ev(() => window.__mdd.three().rooms.map((r) => r?.name)); const ix = (s) => nomes.findIndex((n) => n?.includes(s));
const olha = (i, x, y, z, tx, ty, tz) => poe(i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z)));
const st = () => ev(() => window.__mdd.state());
const mao = async () => { for (let k = 0; k < 60 && (await st()).dieState !== 'hand'; k++) await w(150); };
const put = () => ev(() => window.__mdd.put());
const recolhe = async () => { if ((await st()).dieState !== 'hand') await put(); await mao(); };
const ate = async (f, g, ms = 40000) => { const t0 = Date.now(); for (;;) { const s = await f(); if (g(s)) return s; if (Date.now() - t0 > ms) { console.log('  (esgotou)'); return s; } await w(60); } };
const face = async (n) => { await ev((n) => { window.__mdd.tool('die'); window.__mdd.face(n); }, n); await w(900); };
if (so.includes('m')) {
  const i = ix('O Contrapeso'); await ev((i) => window.__mdd.goto(i), i); await w(2500);
  const s = () => ev(() => window.__c2contrapeso()); const f = (s) => JSON.stringify({ pier: s.pier, elev: s.elev, lajeB: s.lajeB, igual: s.igual, placa: s.plate, aberta: s.opened, resolvida: s.solved });
  await face(2); await olha(i, 6.6, 0, -6.5, 8.2, 0.15, -6.5); await put(); await ate(s, (q) => q.pier > -0.01); await recolhe(); console.log('MOINHO 1-2', f(await s()));
  await olha(i, 12, 0, -2.75, 13.9, 0, -2.4); await put(); await ate(s, (q) => q.elev < -2.39); await recolhe(); console.log('MOINHO 3-4', f(await s()));
  await olha(i, 12.9, -2.4, -1.8, 11.2, -2.4, -0.3); await put(); await ate(s, (q) => q.elev >= -1.8); await recolhe(); let q = await s(); console.log('MOINHO 7 parou em', q.elev);
  await olha(i, 14.15, q.elev, -3, 16.4, -0.21, -3); await put(); await w(2500); console.log('MOINHO 8', f(await s())); await recolhe();
  await poe(i, 13.4, q.elev, -2.4, 0, -1.4); await put(); await ate(s, (q) => q.elev < -2.39); await recolhe();
  await olha(i, 12.9, -2.4, -1.8, 11.2, -2.4, -0.3); await put(); await ate(s, (q) => q.elev > -0.01);
  await poe(i, 14.0, 0, -2, -Math.PI / 2, 0); await page.keyboard.down('w'); await w(3500); await page.keyboard.up('w'); console.log('MOINHO 9', f(await s())); await recolhe();
}
if (so.includes('d')) {
  const i = ix('Casa das Máquinas'), F = -7.6; await ev((i) => window.__mdd.goto(i), i); await w(2500);
  const s = async (t) => console.log('DORMI', t, JSON.stringify(await ev(() => { const c = window.__c7(); return { acesas: c.lit.map((v) => +v).join(''), up: [c.up0, c.up8], vigas: c.beams, subiu: c.raised, brazier: c.brazier, bonus: c.bonus }; })));
  await face(2); await poe(i, -0.1, F, -12.3, 0, -0.44); await put(); await w(6500); await recolhe(); await w(800); await s('1 poste 0 em cima');
  await face(3); const c = await ev(() => { const c = window.__c7(); return Object.keys(c); }); void c;
  for (const [t, [x, z]] of [[0, [1.4, -14]], [2, [7.4, -14]], [6, [1.4, -8]]]) { // arremessos de verdade, do lado do poste do meio
    let ok = false; for (const dp of [0.1, 0.16, 0.04, 0.22]) { await mao(); const X = t === 2 ? 5.2 : 3.6, Z = t === 6 ? -10 : -12; await poe(i, X, F, Z, Math.atan2(-(x - X), -(z + 0.16 - Z)), Math.atan2(2.55 - 1.6, Math.hypot(x - X, z - Z)) + dp); await ev(() => window.__mdd.act()); await w(1500); ok = await ev((t) => window.__c7().lit[t], t); if (ok) break; } if (!ok) { await ev((t) => window.__c7light(t), t); } console.log('  tocha', t, ok ? 'acesa no arremesso' : 'acesa pelo gancho de teste'); }
  await ev(() => window.__c7light(8)); await mao(); await s('2-3 tochas'); await page.screenshot({ path: 'd_antes_cesto.png' }); for (let k = 0; k < 8; k++) { await page.keyboard.press('Escape'); await w(500); } console.log(await page.evaluate(() => document.body.innerText.slice(0, 400)), JSON.stringify(await st()).slice(0, 700)); await page.screenshot({ path: 'd_antes_cesto2.png' });
  await mao(); await face(2); await poe(i, 8.9, F, -6.3, 0, -0.44); await put(); await w(3000); console.log('   dado', JSON.stringify(await ev(() => { const s = window.__mdd.state(); return [s.dieState, s.face, s.diePos]; }))); await w(7000); await s('4 vigas'); await recolhe();
  await face(3); await poe(i, 4.4, F, -4, 0, -0.32); await put(); await w(6000); await s('5 braseiro'); await recolhe();
  await poe(i, -1.6, F, -11, Math.PI / 2, -0.15); await w(2500); await page.keyboard.press('e'); await w(5000); await s('6 gema');
}
if (so.includes('l')) {
  const i = ix('A Lacuna'); await ev((i) => window.__mdd.goto(i), i); await w(2500); const s = () => ev(() => window.__lacuna.state());
  const GL = { n1: [4], n3: [0, 4, 8], pequeno: [4] };
  await ev(() => window.__mdd.tool('chalk')); await w(400);
  for (const [k, id] of ['n3', 'pequeno', 'n1'].entries()) { const c = await ev((k) => window.__lacuna.casa(k), k); await olha(i, c.c[0], 0, -10.4, ...c.c); await w(500);
    await ev(([I, k, id, GL]) => { const m = window.__mdd, c = window.__lacuna.casa(k), [cx, cy, cz] = c.c, [nx, , nz] = c.n, rx = nz, rz = -nx, S = c.H * 0.47; const Q = (u, v) => { const g = m.w(I, cx + rx * u + nx * 0.01, cy + v, cz + rz * u + nz * 0.01); return m.ndc(g[0], g[1], g[2]); };
      for (const q of GL[id]) { const u = ((q % 3) - 1) * S, v = -(Math.floor(q / 3) - 1) * S; m.stroke([Q(u - 0.012, v), Q(u + 0.012, v), Q(u, v + 0.012)]); } if (id === 'pequeno') for (const e of [-1, 1]) { const pts = []; for (let t = -1; t <= 1.001; t += 0.1) pts.push(Q(e * 1.65 * S, t * 1.65 * S)); m.stroke(pts); } }, [i, k, id, GL]); await w(300); }
  console.log('CARACOL escrito', JSON.stringify((await s()).casas));
  await face(3); await olha(i, -0.9, 0, -10.35, -0.8, 1.7, -11.2); await ev(() => window.__mdd.act()); await ate(s, (q) => q.pedras.filter((p) => /alto/.test(p)).length === 3, 60000); console.log('CARACOL ordem', JSON.stringify(await s()));
  await mao(); await face(3); const c = await ev(() => window.__lacuna.corda(0)); await olha(i, 0.4, 0, -6.3, ...c); await ev(() => window.__mdd.act()); await ate(s, (q) => /down/.test(q.cordas[0]), 20000); console.log('CARACOL cordas', JSON.stringify((await s()).cordas));
  await mao(); await face(2); const p = await ev(() => window.__lacuna.pan(1)); await olha(i, p[0], 0, -6.5, p[0], p[1] + 0.02, p[2]); await put(); await ate(s, (q) => q.solved, 20000); await w(3000); console.log('CARACOL fim', JSON.stringify(await s()));
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await P.browser.close();
