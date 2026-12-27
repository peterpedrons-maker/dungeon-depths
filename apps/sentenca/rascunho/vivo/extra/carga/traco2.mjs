// Continuar logo que a tela inicial abre: onde vai o tempo. node cont.mjs <porta> <sala> <metade> [extra]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [porta, sala, metade, extra = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const c = await b.newContext({ viewport: { width: 480, height: 270 } });
await c.addInitScript((o) => { localStorage.setItem('mdd-slot', '1'); localStorage.setItem('mdd-slot1-meta', o.m); localStorage.setItem('mdd-slot1-progress', o.p); }, { m: JSON.stringify({ room: +sala, roomName: '', x: null, z: null, feet: 0, yaw: 0, solvedHere: false, bonus: [], metade: +metade, fora: [], time: 100, chapter: 1, duro: true, done: [], face: 3, at: Date.now() }), p: JSON.stringify(['intro', 'dado', 'giz', 'fogo', 'dois', 'tres', 'escrivao', 'cap1', 'peso', 'eco', 'cap2', 'cap3', 'troca']) });
const p = await c.newPage(); const t0 = Date.now(); const s = () => ((Date.now() - t0) / 1000).toFixed(1);
p.on('console', (m) => /placa de v|mundo aos/.test(m.text()) && console.log('   ', s(), m.text().slice(0, 150)));
await p.goto(`http://127.0.0.1:${porta}/?lang=pt&splash=0&aviso=0${extra}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => document.querySelector('.title-scr') && !document.querySelector('.loadscr'), undefined, { timeout: 100000, polling: 100 });
console.log(s(), 'tela inicial');
await p.getByText('Continuar').first().click(); console.log(s(), 'Continuar');
await p.waitForFunction(() => window.__mdd.boot().mode === 'load' && window.__mdd.boot().resto.quanto > 0.06, undefined, { polling: 100, timeout: 40000 });
const r = await p.evaluate(async () => { const out = []; const raf = []; let f = () => { const a = performance.now(); raf.push(a); requestAnimationFrame(f); }; requestAnimationFrame(f); const ch = new MessageChannel(); const n0 = window.__pp.length; const lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => lt.push([Math.round(e.startTime), Math.round(e.duration), Math.round(e.renderStart - e.startTime), Math.round(e.styleAndLayoutStart - e.renderStart), Math.round(e.blockingDuration), e.scripts.map((x) => x.invoker + ' ' + Math.round(x.duration)).join(';').slice(0, 120)]))).observe({ type: 'long-animation-frame' }); await new Promise((r) => setTimeout(r, 9000)); return { pp: window.__pp.slice(n0).map((x) => x.map(Math.round).join(' ')), lt }; });
console.log(r.pp.join('\n')); console.log('quadros longos: inicio dur ate-render script-raf bloqueio'); r.lt.forEach((x) => console.log(x.join(' ')));
await b.close();
