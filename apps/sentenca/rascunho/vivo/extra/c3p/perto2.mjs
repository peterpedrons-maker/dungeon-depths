import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const pg = await (await b.newContext({ viewport: { width: 256, height: 144 } })).newPage();
await pg.addInitScript(() => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'baixa', shadows: 'desligadas', pixel: 'grosso' })));
await pg.goto('http://127.0.0.1:5321/?cap6=1&ir=escada3&titulo=0&splash=0&lang=pt&intro=0', { waitUntil: 'domcontentloaded', timeout: 180000 });
await pg.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__portoes, null, { timeout: 90000 });
await pg.waitForTimeout(3000);
const mao = () => pg.waitForFunction(() => window.__mdd.quiz().why.dieState === 'hand', null, { timeout: 15000 }).then(() => 1, () => 0);
const L = [];
for (const [x, z, y] of [[-4.6, -2.25, 2.48],[-4.6, -2.25, 2.48],[-4.7, -2.1, 2.48]]) L.push(['pe', x, z, y]);
for (const [x, z, y] of [[-4.2, -0.55, 18],[-4.2, -0.6, 18],[-4.2,-0.75,18]]) L.push(['alto', x, z, y]);
const P = { pe: [-4.13, 3.32, -2.87, -2.53], alto: [-3.7, 18.62, -0.25, 0.03] };
let bom = 0;
for (const [id, x, z, y] of L) for (const modo of ['put','put']) {
  await mao();
  const r = await pg.evaluate(([id, x, z, y, P]) => { const M = window.__mdd; const al = y === 18; M.placeIn(al ? 48 : 57, al ? x - 17 : x, al ? z - 44 : z, 0, 0, al ? 0 : y); const w = M.localToWorld(57, P[0], P[1], z < (P[2] + P[3]) / 2 ? P[2] : P[3]), s = M.state(); M.look(Math.atan2(-(w[0] - s.x), -(w[2] - s.z)), Math.atan2(w[1] - 1.6 - s.y, Math.hypot(w[0] - s.x, w[2] - s.z))); return [M.rooms()[s.room].n, s.y]; }, [id, x, z, y, P[id]]);
  await pg.waitForTimeout(900); const antes = await pg.evaluate(() => [window.__mdd.state().dieState, window.__mdd.aimProbe(), window.__mdd.nao().estados, window.__mdd.feet()]); console.log(id, x, z, modo, JSON.stringify(antes));
  await pg.evaluate((m) => window.__mdd[m](), modo);
  const ok = await pg.waitForFunction((id) => window.__mdd.nao().dado?.id === 'fechar-' + id, id, { timeout: 5000 }).then(() => 1, () => 0);
  bom += ok; console.log('   ->', ok, (await pg.evaluate(() => document.body.innerText)).match(/Longe[^\n]*/)?.[0]);
  if (!ok) console.log('falha', modo, id, x, z, y, JSON.stringify(r), await pg.evaluate(() => { const M = window.__mdd; const s = M.state(); return JSON.stringify([s.dieState, s.die, M.aimProbe(), M.nao().estados, M.quiz().why.busy, document.body.innerText.slice(0,120)]); }));
  await pg.waitForTimeout(300);
  await pg.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand' && window.__mdd.act());
}
console.log(bom, 'de', L.length * 2);
await b.close();
