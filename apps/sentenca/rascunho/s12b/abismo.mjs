import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 }); await p.waitForTimeout(3000);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('O Abismo')));
await p.evaluate(() => window.__mdd.setFlag('boca6')); await p.evaluate((i) => window.__mdd.placeIn(i, -3, -4.4, 0, 0, 0), i); await p.waitForTimeout(3000);
const T = [[-7, -0.8]];
for (const [n, s] of [['laje rasa', [-3, 0, -4.4]], ['lago fundo', [0, -3, -21]], ['lago, ao pé do portão', [-9, -1, -9]], ['lago, sudeste', [9, -1, -4]], ['alto da boca', [-7, 7, -0.6]], ['debaixo, encostado à parede', [-7, 0, -0.8]]]) {
  const r = await p.evaluate(([i, s, t]) => window.__mdd.colisao(i, { start: [{ x: s[0], y: s[1], z: s[2] }], trace: t }), [i, s, T[0]]);
  console.log(n, 'casas', r.cells, 'pés', r.feet, 'buracos', r.player.length, r.die.length, JSON.stringify([...r.player, ...r.die].slice(0, 6).map((h) => [h.kind, h.n, h.min, h.max, h.h, h.mesh])), 'até ao alto:', JSON.stringify(r.trace?.slice(-3)));
}
await b.close();
