// node tela.mjs <saida> <id> <w> <h> <toque 0|1>
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { mkdirSync } from 'node:fs';
let chromium; try { ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/x.js')('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const [, , dir, id, w, h, tq] = process.argv; mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: tq === '1' }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForFunction(() => window.__mdd?.fim && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.evaluate((id) => void window.__mdd.fim(id), id); await p.waitForFunction(() => window.__mdd.fim()?.planos?.length, null, { timeout: 90000 }); await p.waitForTimeout(500);
const s = await p.evaluate(() => { const f = window.__mdd.fim(); return { n: f.planos?.length, f: JSON.stringify(f).slice(0, 300) }; }); console.log(JSON.stringify(s));
await p.evaluate((n) => void window.__mdd.fim(undefined, n), s.n - 1);
await p.waitForSelector('.final-mural', { timeout: 200000 }); console.log('creditos');
for (const [k, espera] of [[0, 9000], [1, 0], [2, 0], [3, 0]]) {
  if (espera) await p.waitForTimeout(espera); else { await p.keyboard.down('Space'); await p.waitForTimeout(3000); await p.keyboard.up('Space'); await p.waitForTimeout(600); }
  if (!(await p.$('.final-mural'))) { console.log('acabou'); break; }
  console.log(k, await p.evaluate(() => { const a = [...(window.__muralMs ?? [])].sort((x, y) => x - y); return `${a.length} quadros, mediana ${a[a.length >> 1]?.toFixed(0)}, p95 ${a[Math.floor(a.length * 0.95)]?.toFixed(0)}, max ${a.at(-1)?.toFixed(0)}`; }));
  await p.screenshot({ path: `${dir}/tela_${id}_${w}_${k}.png` });
}
console.log('ms');
await b.close();
