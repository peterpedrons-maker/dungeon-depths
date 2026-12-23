import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
await p.goto('http://127.0.0.1:5321/?ir=pedramolhada&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.rooms, null, { timeout: 60000 });
await p.waitForTimeout(1000);
console.log(await p.evaluate(() => Object.keys(window.__mdd).join(' ')));
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((x) => JSON.stringify(x).includes('Pedra Molhada')));
await p.evaluate((i) => window.__mdd.placeIn(i, 2.9, -0.75, Math.PI / 2, 0.2, -1.39), i);
await p.waitForTimeout(900);
console.log(await p.evaluate(() => JSON.stringify([window.__mdd.interactables(), window.__mdd.inv().prompt, window.__mdd.state()])).then((s) => s.slice(0, 1500)));
console.log(await p.evaluate(() => {
  const m = window.__mdd.three(); const V = m.camera.position.constructor; const out = [];
  m.scene.traverse((o) => { if (o.isLight && o.intensity > 0) { const v = new V(); o.getWorldPosition(v); const d = v.distanceTo(m.camera.position); if (!o.isPointLight || d < 14) out.push([o.type, +o.intensity.toFixed(1), o.color.getHexString(), +(o.distance ?? 0).toFixed(1), +d.toFixed(2)].join(' ')); } });
  return out.join('\n');
}));
await p.screenshot({ path: process.argv[2] });
for (let k = 0; k < 2; k++) { await p.evaluate((k) => window.__mdd.three().scene.traverse((o) => { if (o.isPointLight) { o.userData.off = 1; Object.defineProperty(o, 'intensity', { get: () => 0, set() {} }); } }), k); await p.waitForTimeout(300); }
await p.screenshot({ path: process.argv[2].replace('.png', '_semluz.png') });
await b.close();
