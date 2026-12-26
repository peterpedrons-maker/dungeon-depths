import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { impressao } from '/home/user/dungeon-depths/apps/sentenca/tools/arquivo_impressao.mjs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [,, out, q, skip] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?${q}ir=oarquivoalto&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__arquivo, null, { timeout: 200000 });
await p.waitForTimeout(4000);
if (skip) { await p.evaluate(() => window.__mdd.three().rooms.find((r) => r.name.endsWith('O Arquivo Alto')).skip()); await p.waitForTimeout(4000); }
const l = await impressao(p, 'O Arquivo Alto'); writeFileSync(out, l.join('\n')); console.log(out, l.length, 'mexe-se', l.filter((x) => x.endsWith('(mexe-se)')).length);
await b.close();
