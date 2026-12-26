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

const [x,z,y]=[-4.75,-2.3,2.24];
for (let n=0;n<14;n++){
  await mao();
  await pg.evaluate(([x, z, y]) => { const M = window.__mdd; M.placeIn(57, x, z, 0, 0, y); const w = M.localToWorld(57, -4.03, 3.22, -2.53), s = M.state(); M.look(Math.atan2(-(w[0] - s.x), -(w[2] - s.z)), Math.atan2(w[1] - 1.6 - s.y, Math.hypot(w[0] - s.x, w[2] - s.z))); }, [x, z, y]);
  await pg.waitForTimeout(n % 2 ? 500 : 1500);
  const r = await pg.evaluate(() => new Promise((f) => { const M = window.__mdd; const o = { why: M.quiz().why.dieState, busy: M.quiz().why.busy, mag: M.painel().magnet, est: JSON.stringify(M.nao().estados), feet: M.feet(), t: [] }; M.act(); const t0 = performance.now(); const k = () => { const s = M.state(); o.t.push([s.dieState, s.die.map((v) => +v.toFixed(2)).join(',')].join(' ')); if (M.nao().dado || performance.now() - t0 > 1500) { o.ok = !!M.nao().dado; f(o); } else requestAnimationFrame(k); }; k(); }));
  if (!r.ok) console.log(JSON.stringify(r).slice(0, 900)); else console.log('ok', r.mag && 'mag', r.est, r.feet);
  await pg.waitForTimeout(300);
  await pg.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand' && window.__mdd.act());
}
await b.close();
