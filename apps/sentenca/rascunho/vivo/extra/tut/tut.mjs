import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
await p.addInitScript(() => localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: { intro: true, prologo: true, caderno: true }, burned: {} })));
await p.goto('http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 60000 }); await p.waitForTimeout(1500);
const M = (f, a) => p.evaluate(f, a); const tut = () => M(() => window.__mdd.bookTut()); const st = [];
await M(() => { window.__mdd.seen?.('n1'); window.__mdd.bookTutorial(); });
const ate = async (f, ms = 40000) => { const t = Date.now(); while (Date.now() - t < ms) { const x = await tut(); if (f(x)) return x; await p.keyboard.press('Space'); await p.waitForTimeout(150); } console.log('PAROU', JSON.stringify(await tut())); process.exit(1); };
let x = await ate((x) => x.phase === 'pick'); console.log(JSON.stringify(x)); await M((id) => window.__mdd.bookClick(id), x.want);
x = await ate((x) => x.phase === 'pick' && x.part === 'simbolos'); await M((id) => window.__mdd.bookClick(id), x.want);
for (let i = 0; i < 8; i++) { await p.waitForTimeout(250); const t = await tut(); await p.screenshot({ path: `q${i}.png`, timeout: 60000 }); st.push(t.phase); if (t.phase === 'say') break; }
await p.waitForTimeout(500); await p.screenshot({ path: 'pensa.png' });
await ate((x) => x.phase === 'task'); await p.waitForTimeout(600); await p.screenshot({ path: 'tarefa.png' });
console.log(st.join(' '), await M(() => Object.keys(window.__mdd.diary().seen ?? {}).join(',')).catch((e) => e.message.slice(0, 100)));
await b.close();
