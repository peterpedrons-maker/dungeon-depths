import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright'); const D = '/tmp/claude-0/s/744101831698/scratchpad/aceno/';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
await p.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&gemas=20&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 300000 });
console.log('gemas', await p.evaluate(async () => { const { diary, diaryStore } = await import('/src/story/diary.ts'); const { GEMS } = await import('/src/story/gems.ts'); for (const g of GEMS) if ((diaryStore.get().gems ?? []).length < 20) diary.addGem(g.id); window.__falta = GEMS.map((g) => g.id).find((i) => !diaryStore.get().gems.includes(i)); return [diaryStore.get().gems.length, window.__falta]; }).catch((e) => e.message));
await p.evaluate(() => window.__mdd.gem(window.__falta, false));
for (let i = 0; i < 60; i++) { const g = await p.evaluate(() => { const g = window.__mdd.gemState(); return [g.active, g.gems.length, g.book]; }); if (i % 5 === 0) console.log(i, g.join()); if (g[1] === 21) break; await p.waitForTimeout(400); }
const t0 = Date.now(); let k = 0;
while (Date.now() - t0 < 6500) { await p.screenshot({ path: `${D}q${String(k++).padStart(2, '0')}.png` }); console.log(k - 1, ((Date.now() - t0) / 1000).toFixed(2), await p.evaluate(() => window.__mdd.gemState().active)); }
await p.waitForTimeout(3000); console.log('fim', await p.evaluate(() => JSON.stringify(window.__mdd.gemState())));
await b.close();
