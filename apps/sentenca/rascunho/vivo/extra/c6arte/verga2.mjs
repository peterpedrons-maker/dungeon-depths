// a pontaria da lei 1 e os lançamentos à verga, com e sem as três caixas. Uso: node verga.mjs pontaria|verga
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const modo = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=letramiuda&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6letra, null, { timeout: 240000 });
const ate = (f, a, ms = 20000) => p.waitForFunction(f, a, { timeout: ms, polling: 40 }).then(() => true, () => false);
const i = await p.evaluate(() => window.__mdd.state().room);
const n = await p.evaluate((i) => { const R = window.__mdd.three().rooms[i]; window.__R = R; const ha = (x) => R.boxes.filter((c) => (c.min.y > 4.9 && c.min.z > -5.6 && c.max.z < 0.01 && c.max.x < -6 && c.min.x > -7.8 && c.max.x > -6.3) || c.min.y > 4.2 && c.min.z > -5.6 && c.max.x < -7.4 && c.min.x > -7.8 && c.max.z < 0.01); window.__V = ha(); return [R.name, R.boxes.length, window.__V.map((c) => [...c.min.toArray(), ...c.max.toArray()].map((v) => +v.toFixed(2)))]; }, i);
console.log(JSON.stringify(n));
writeFileSync('s78/caixas.json', JSON.stringify(await p.evaluate(() => window.__R.boxes.map((c) => [...c.min.toArray(), ...c.max.toArray()]))));
const poe = (x, z, yaw, pit, f = 0) => p.evaluate((a) => window.__mdd.placeIn(...a), [i, x, z, yaw, pit, f]);
const caixas = (com) => p.evaluate((com) => { const R = window.__R; for (const c of window.__V) { const k = R.boxes.indexOf(c); if (com && k < 0) R.boxes.push(c); if (!com && k >= 0) R.boxes.splice(k, 1); } return R.boxes.length; }, com);
const mao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand', null, 25000);
await poe(1.6, -9, 1.2, 0);
await ate(() => window.__c6letra().leituras >= 1, null, 200000);
const A = await p.evaluate(() => window.__c6letraAlvos());
const lanca = async (x, z, f, a, face = '6') => {
  if (!(await mao())) return 'NAO VOLTOU';
  await p.keyboard.press(face); await poe(x, z, Math.atan2(-(a[0] - x), -(a[2] - z)), Math.atan2(a[1] - 1.6 - f, Math.hypot(a[0] - x, a[2] - z)), f); await p.waitForTimeout(350);
  await p.evaluate(() => { window.__T = []; window.__mdd.act(); const r = () => { const s = window.__mdd.state(); if (s.dieState === 'hand' || s.dieState === 'returning') return; window.__T.push(s.die); requestAnimationFrame(r); }; requestAnimationFrame(r); });
  await ate(() => window.__mdd.nao().dado || !['flying'].includes(window.__mdd.quiz().why.dieState), null, 12000); await p.waitForTimeout(60);
  return p.evaluate(() => ({ d: window.__mdd.nao().dado?.id ?? null, s: window.__mdd.quiz().why.dieState, T: window.__T }));
};
const larga = async () => { await poe(4, -3.5, Math.PI / 2, 0); await p.keyboard.press('6'); await p.waitForTimeout(80); await p.evaluate(() => window.__mdd.nao().dado && window.__mdd.act()); const t = Date.now(); const r = await mao(); return r ? Date.now() - t : -1; };
const DE = [[-3.2, null, 0], [-5, null, 0], [-6.6, null, 0], [-0.6, null, 0], [1.2, -2.6, 0], [-3.4, -5.2, 0], [-3.4, -0.6, 0], [-6.4, -0.6, 0], [-5.8, -5.0, 0], [0.25, -17.2, 2]];
if (modo === 'pontaria') for (const id of ['abre', 'abre.nao']) for (const com of [false, true, false, true]) {
  await caixas(com); const l = [];
  for (const [x, z, f] of DE) { const r = await lanca(x, z ?? A[id][2], f, A[id]); l.push(r.d ? (r.d === id ? 'ok' : r.d) : r.s ?? r); await larga(); }
  console.log(id.padEnd(9), com ? 'com ' : 'sem ', l.join(' '));
}
if (modo === 'verga') { const ALVOS = { verga: [-6.21, 5.11], eixo: [-6.25, 5.76], friso: [-6.21, 6.42], vao: [-6.3, 5.3] };
  for (const com of [true]) { await caixas(com); let dentro = 0, alto = 0, nv = 0, k = 0; const oque = [];
    for (const [nome, [x, y]] of Object.entries(ALVOS)) for (const z of [-0.9, -4.2]) for (const [ax, face] of [[-3.4, '6'], [0.5, '1'], [-4.6, '2']]) {
      const r = await lanca(ax, z + 0.4, 0, [x, y, z], face); k++; const fura = r.T?.some((q) => window0(q)); if (fura) { dentro++; oque.push(nome); }
      const f = r.T?.at(-1); if (r.s === 'rest' && f && f[1] > 2) { alto++; console.log('  no alto:', nome, 'face', face, 'de x', ax, 'z', z, 'cravado em', r.d, JSON.stringify(f)); }
      if ((await larga()) < 0) nv++; }
    console.log(com ? 'com' : 'sem', 'lancamentos', k, '| o meio do dado passou por dentro delas', dentro, JSON.stringify(oque.reduce((m, q) => ((m[q] = (m[q] ?? 0) + 1), m), {})), '| parou no alto', alto, '| nao voltou', nv); } }
function window0(q) { return q && n[2].some((c) => [0, 1, 2].every((e) => q[e] > c[e] + 0.03 && q[e] < c[e + 3] - 0.03)); }
await b.close();
