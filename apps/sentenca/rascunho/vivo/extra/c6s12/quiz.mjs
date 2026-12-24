import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
// q25: como quem viu o glifo no altar; todas as outras já respondidas
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
const er = []; p.on('pageerror', (e) => er.push(e.message));
await p.addInitScript(() => {
  const g = Storage.prototype.getItem;
  const o = {}; for (let k = 0; k < 40; k++) if (k !== 25) o[`q${k}`] = { tries: 1, ok: true, wait: false };
  Storage.prototype.getItem = function (k) { if (/quiz/.test(k)) return JSON.stringify(o); if (/diary/.test(k)) { const d = JSON.parse(g.call(this, k) || '{}'); d.seen = { ...(d.seen ?? {}), atravessar: 1 }; return JSON.stringify(d); } return g.call(this, k); };
});
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=bocafechada&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction(() => window.__c6boca && window.__mdd.boot().mode === 'play', null, { timeout: 180000 });
await p.waitForTimeout(4000);
await p.evaluate(() => { window.__mdd.seen('atravessar'); const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('Boca Fechada')); window.__mdd.placeIn(i, 10.5, -9, -Math.PI / 2, 0, 0); });
const viu = await p.waitForFunction(() => window.__mdd.quiz().ph !== 'idle', null, { timeout: 60000 }).then(() => true, () => false);
console.log('q25 no corredor:', viu, await p.evaluate(() => JSON.stringify([window.__mdd.quiz().ph, window.__mdd.quiz().saved?.q25])), JSON.stringify(await p.evaluate(() => window.__mdd.quiz())).slice(0, 400));
await p.waitForTimeout(9000); await p.screenshot({ path: process.argv[2] });
await p.close();
console.log('erros', JSON.stringify(er)); await b.close();
