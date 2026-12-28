import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const D = '/tmp/claude-0/s/744101831698/scratchpad/ref/';
const abre = async () => { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.addInitScript(() => { localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: { intro: true, prologo: true, caderno: true, dado: true, giz: true }, burned: {} })); }); return p; };
const jogo = async () => { const p = await abre(); await p.goto('http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt'); await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 60000 }); await p.waitForTimeout(1500); await p.screenshot({ path: D + 'mao.png' });
  await p.evaluate(() => window.__mdd.diary(true)); for (let i = 0; i < 7; i++) { await p.screenshot({ path: D + `cad${i}.png` }); await p.waitForTimeout(60); }
  await p.waitForTimeout(1200); await p.evaluate(() => window.__mdd.diary(false)); for (let i = 7; i < 12; i++) { await p.screenshot({ path: D + `cad${i}.png` }); await p.waitForTimeout(60); } };
const titulo = async () => { const p = await abre(); await p.goto('http://127.0.0.1:5321/?intro=0&splash=0&lang=pt'); await p.waitForTimeout(14000); await p.screenshot({ path: D + 'titulo.png' }); };
await Promise.all([jogo(), titulo()].map((x) => x.catch((e) => console.log(e.message.slice(0, 200))))); await b.close();
