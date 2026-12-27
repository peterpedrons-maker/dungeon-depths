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
let n = 0; p.on('request', (r) => /audio/.test(r.url()) && n++); if (process.argv[6] === 'mudo') await p.route('**/audio/**', (r) => r.abort());
await p.evaluate(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push([Math.round(e.startTime), 'dur', Math.round(e.duration), 'ate-raf', Math.round(e.renderStart - e.startTime), 'raf', Math.round(e.styleAndLayoutStart - e.renderStart), 'depois', Math.round(e.startTime + e.duration - e.styleAndLayoutStart), e.scripts.map((x) => x.invoker.slice(0, 30) + ' ' + Math.round(x.duration)).join(';').slice(0, 130)]))).observe({ type: 'long-animation-frame' }); });
await p.getByText('Continuar').first().click(); console.log(s(), 'Continuar');
await new Promise((r) => setTimeout(r, 24000));
const r = await p.evaluate(() => ({ pp: window.__pp.slice(-30).map((x) => x.map(Math.round).join(' ')), lt: window.__lt.slice(-30) }));
console.log(s(), 'pedidos de som', n); console.log(r.pp.join('\n')); r.lt.forEach((x) => console.log(x.join(' ')));
process.exit(0);
