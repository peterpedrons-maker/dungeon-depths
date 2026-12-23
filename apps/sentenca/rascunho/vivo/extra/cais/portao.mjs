import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const erros = [];
async function roda(cap5, desl) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(`http://127.0.0.1:5321/?ir=osqueficaram&cap5=${cap5}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.rooms, null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  if (desl) await p.evaluate(() => window.__mdd.setFlag('deslizar'));
  const i = await p.evaluate(() => { const r = window.__mdd.rooms(); return r.findIndex((x) => JSON.stringify(x).includes('Os Que Ficaram')); });
  await p.evaluate((i) => window.__mdd.placeIn(i, 2.5, -2.0, Math.PI, 0.05, -6), i);
  await p.waitForTimeout(6000);
  await p.screenshot({ path: `${process.argv[2]}/p_${cap5}${desl ? 1 : 0}.png` });
  console.log('cap5', cap5, 'deslizar', desl, 'sala', i);
  await p.close();
}
await Promise.all([roda(1, true), roda(1, false)]);
await roda(0, true);
console.log('erros', erros.slice(0, 3));
await b.close();
