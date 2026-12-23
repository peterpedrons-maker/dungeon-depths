import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.goto('http://127.0.0.1:5321/?ir=frionospes&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c5frio, null, { timeout: 60000 });
await p.waitForTimeout(1500);
const S = await p.evaluate(() => window.__c5frio().SALA);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((x) => JSON.stringify(x).includes('Frio nos')));
await p.keyboard.press('2');
const y = await p.evaluate(() => { const { SALA: s, k } = window.__c5frio(); return s.balanca.alto + s.balanca.curso * k; });
const dz = S.balanca.lugarDoDado + 3.6, dy = y - 1.6;
await p.evaluate((a) => window.__mdd.placeIn(...a), [i, S.balanca.pena, -3.6, dz < 0 ? 0 : Math.PI, Math.atan2(dy, Math.abs(dz)), 0]);
await p.waitForTimeout(600);
console.log('mira', await p.evaluate(() => JSON.stringify(window.__mdd.aimProbe())), 'prato', S.balanca.pena, y, S.balanca.lugarDoDado);
await p.keyboard.press('g');
let ant = '';
for (let k = 0; k < 40; k++) {
  const s = await p.evaluate(() => { const { SALA, ...r } = window.__c5frio(); const q = window.__mdd.state(); return JSON.stringify([r.tocou, r.diferenca, +(r.k ?? 0).toFixed(2), q.dieState, q.die.map((v) => +v.toFixed(1)), window.__mdd.recusas?.()]); });
  if (s !== ant) console.log((k * 0.4).toFixed(1), s);
  ant = s;
  await p.waitForTimeout(400);
}
await p.screenshot({ path: process.argv[2] });
await b.close();
