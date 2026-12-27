// Continuar logo que a tela inicial abre: onde vai o tempo. node cont.mjs <porta> <sala> <metade> [extra]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [porta, sala, metade, extra = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const c = await b.newContext({ viewport: { width: 480, height: 270 } });
await c.addInitScript((o) => { localStorage.setItem('mdd-slot', '1'); localStorage.setItem('mdd-slot1-meta', o.m); localStorage.setItem('mdd-slot1-progress', o.p); }, { m: JSON.stringify({ room: +sala, roomName: process.argv[7] ?? '', x: 0, z: 0, feet: 0, yaw: 0, solvedHere: false, bonus: [], metade: +metade, fora: [], time: 100, chapter: 1, duro: true, done: [], face: 3, at: Date.now() }), p: JSON.stringify({ flags: Object.fromEntries(['intro','caiu','dado','caderno','giz','fogo','dois','tres','cap1','peso','passagem1','eco','cap2','passagem2','cap3','troca','passagem3','cap4','fim4','deslizar'].map((k) => [k, true])), burned: {} }) });
const p = await c.newPage(); const t0 = Date.now(); const s = () => ((Date.now() - t0) / 1000).toFixed(1);
p.on('console', (m) => /placa de v|mundo aos/.test(m.text()) && console.log('   ', s(), m.text().slice(0, 150)));
await p.goto(`http://127.0.0.1:${porta}/?lang=pt&splash=0&aviso=0${extra}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => document.querySelector('.title-scr') && !document.querySelector('.loadscr'), undefined, { timeout: 100000, polling: 100 });
console.log(s(), 'tela inicial');
const cdp = await c.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 2000 }); await cdp.send('Profiler.start');
await p.evaluate(() => { window.__fr = []; let a = performance.now(); const f = () => { const n = performance.now(); const q = window.__mdd.boot(); window.__fr.push([Math.round(n), Math.round(n - a), q.mode, q.resto?.fase, q.resto?.quanto, q.resto?.jobs, window.__mdd.progs().list?.length]); a = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await p.getByText('Continuar').first().click(); console.log(s(), 'Continuar');
let ant = '';
while (Date.now() - t0 < 100000) {
  const o = await p.evaluate(() => { const q = window.__mdd?.boot?.(); return q ? `${q.mode} ${q.resto?.fase ?? ''} ${q.resto?.quanto ?? ''} ${q.resto?.jobs ?? ''}` : '-'; });
  if (o.split(' ').slice(0, 2).join() !== ant) { console.log(s(), o); ant = o.split(' ').slice(0, 2).join(); }
  if (o.startsWith('play')) break;
  await new Promise((r) => setTimeout(r, 150));
}
const fr = await p.evaluate(() => window.__fr); console.log('quadros', fr.length); fr.filter((_, i) => i % Math.ceil(fr.length / 40) === 0).forEach((x) => console.log(x.join(' ')));
const { profile } = await cdp.send('Profiler.stop');
const self = new Map(); const id = new Map(profile.nodes.map((n) => [n.id, n]));
profile.samples.forEach((x, i) => { const f = id.get(x).callFrame; const k = f.functionName + ' ' + f.url.split('/').pop().split('?')[0] + ':' + f.lineNumber; self.set(k, (self.get(k) ?? 0) + profile.timeDeltas[i]); });
[...self].sort((a, z) => z[1] - a[1]).slice(0, 16).forEach(([k, v]) => console.log((v / 1e6).toFixed(1) + 's', k));
await b.close();
