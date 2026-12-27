import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [dir, w = 1280, h = 720, sala = 'vertigem', q = ''] = process.argv.slice(2); const D = `/tmp/claude-0/s/744101831698/scratchpad/face/${dir}/`; const toque = +h < 500;
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: toque, isMobile: toque }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300))); p.on('console', (m) => { if (m.text().includes('sem desenho 3D')) { console.log(m.text().slice(0, 400)); process.exit(1); } if (m.type() === 'error' || /THREE.*rror/.test(m.text())) console.log('CON', m.text().slice(0, 400)); });
await p.goto(`http://127.0.0.1:5321/?ir=${sala}&titulo=0&intro=0&splash=0&lang=pt${q}`, { waitUntil: 'load' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 100000 });
await p.waitForTimeout(5000); const T = (n) => p.screenshot({ path: `${D}${w}_${n}.png` });
const lin = () => p.evaluate(() => [...document.querySelectorAll('.facechip')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => [e.className, ...[...e.querySelectorAll('.fc-item')].map((i) => { const r = i.getBoundingClientRect(); return [i.className, Math.round(r.x), Math.round(r.y), Math.round(r.width), getComputedStyle(i).opacity].join(' '); })]));
for (const k of (process.env.KS || '1,2,3,4,5,6').split(',')) { await p.keyboard.press(String(k)); await p.waitForTimeout(900); await T(k); if (k === '2') console.log(JSON.stringify(await lin())); }
await p.waitForTimeout(2200); await T('fechada'); console.log(JSON.stringify(await lin()));
await p.keyboard.press('2'); await p.waitForTimeout(2500); await p.evaluate(() => window.__mdd.pose?.()); 
if (toque) await p.locator('.btn-throw').tap().catch(() => {}); else { await p.keyboard.press('g'); }
await p.waitForTimeout(2500); await T('fora'); await p.keyboard.press('1'); await p.waitForTimeout(700); await T('fora_fila'); await p.waitForTimeout(2500); await T('fora_eco');
await b.close();
