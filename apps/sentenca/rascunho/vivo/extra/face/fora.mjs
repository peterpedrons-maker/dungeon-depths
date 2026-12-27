import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [dir, w = 1280, h = 720, sala = 'vertigem', q = ''] = process.argv.slice(2); const D = `/tmp/claude-0/s/744101831698/scratchpad/face/${dir}/`; const toque = +h < 500;
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: toque, isMobile: toque }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300))); p.on('console', (m) => { if (m.text().includes('sem desenho 3D')) { console.log(m.text().slice(0, 400)); process.exit(1); } if (m.type() === 'error' || /THREE.*rror/.test(m.text())) console.log('CON', m.text().slice(0, 400)); });
await p.goto(`http://127.0.0.1:5321/?ir=${sala}&titulo=0&intro=0&splash=0&lang=pt${q}`, { waitUntil: 'load' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 100000 });
const T = (n) => p.screenshot({ path: `${D}${w}_${n}.png` }); await p.waitForTimeout(4000);
for (const k of (process.env.KS || '1,2').split(',')) { await p.keyboard.press(k); await p.waitForTimeout(1800);
  await p.evaluate(() => { const m = window.__mdd, s = m.state(); window.__s0 = s; m.look(window.__yaw ?? 0, -0.5); });
  await p.waitForTimeout(300); await p.evaluate(() => window.__mdd.act());
  await p.waitForTimeout(2600); await T('fora' + k); if (k === '1') console.log(JSON.stringify(await p.evaluate(() => Object.keys(window.__s0))).slice(0, 500), JSON.stringify(await p.evaluate(() => window.__mdd.state())).slice(0, 700)); await p.keyboard.press('3'); await p.waitForTimeout(600); await T('fila' + k); await p.waitForTimeout(1900); await T('dois' + k); await p.keyboard.press('e'); await p.waitForTimeout(1500); }
await b.close();
