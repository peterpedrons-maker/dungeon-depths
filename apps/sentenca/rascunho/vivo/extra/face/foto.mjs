import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [suf, visto, w = 1280, h = 720] = process.argv.slice(2); const D = '/tmp/claude-0/s/744101831698/scratchpad/face/';
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: +h < 500, isMobile: +h < 500 }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
await p.goto('http://127.0.0.1:5321/?ir=corrente&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'load' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 200000 });
await p.waitForTimeout(6000);
if (visto === '1') await p.evaluate(async () => { const m = await import('/src/story/diary.ts'); for (const k of ['acender', 'igual', 'denovo', 'trocar', 'seguir', 'nao']) m.diaryStore.set((s) => ({ ...s, seen: { ...s.seen, [k]: { room: 'x', at: 1 } } })); });
for (let k = 1; k <= 6; k++) { await p.keyboard.press(String(k)); await p.waitForTimeout(350); await p.screenshot({ path: `${D}${suf}_${k}.png` }); await p.waitForTimeout(1500); if (k === 2 || k === 6) await p.screenshot({ path: `${D}${suf}_${k}d.png` }); }
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.facechip')].map((e) => { const r = e.getBoundingClientRect(); return [e.className, r.x, r.y, r.width, r.height]; }))));
await b.close();
