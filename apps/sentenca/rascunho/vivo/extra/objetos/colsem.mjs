// colisão da sala 9 sem os objetos (o módulo é trocado só nesta página)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
if (process.argv[2] === 'sem') await p.route('**/rooms/cap1Props.ts*', (r) => r.fulfill({ contentType: 'application/javascript', body: 'export function propsVestibulo(){} export function propsGrades(){} export function propsBanhos(){}' }));
await p.goto('http://127.0.0.1:5317/?splash=0&titulo=0&intro=0&lang=pt', { waitUntil: 'load' });
await p.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 }); await p.waitForTimeout(3000);
for (const nome of ['Vestíbulo','Chama Curta','Banhos']) { const i = await p.evaluate((n) => window.__mdd.three().rooms.findIndex((r) => r?.name?.includes(n)), nome); console.log(nome);
for (const g of [0.5, 0.25]) { const r = await p.evaluate(([i, g]) => window.__mdd.colisao(i, { G: g }), [i, g]); console.log(process.argv[2] ?? 'com', g, r.cells, 'jogador', JSON.stringify(r.player), 'dado', r.die.length); }
}
await b.close();
