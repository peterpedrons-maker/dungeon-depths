// memória na carga: node memo.mjs <porta> <sala> <metade> <nome> <segundos> [extra] [parado]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [porta, sala, metade, nome, seg, extra = '', parado = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio', '--enable-precise-memory-info'] });
const c = await b.newContext({ viewport: { width: 480, height: 270 } });
const F = ['intro','caiu','dado','caderno','giz','fogo','dois','tres','cap1','peso','passagem1','eco','cap2','passagem2','cap3','troca','passagem3','cap4','fim4','deslizar'];
await c.addInitScript((o) => { localStorage.setItem('mdd-slot1-meta', o.m); localStorage.setItem('mdd-slot1-progress', o.p); }, { m: JSON.stringify({ room: +sala, roomName: nome, x: 0, z: 0, feet: 0, yaw: 0, solvedHere: false, bonus: [], metade: +metade, fora: [], time: 1, chapter: 1, duro: true, done: [], face: 3, at: 1 }), p: JSON.stringify({ flags: Object.fromEntries(F.map((k) => [k, true])), burned: {} }) });
if (process.env.SEMCSS) await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.append(e); }));
if (process.env.SEMSOM) await c.addInitScript(() => { AudioContext.prototype.resume = () => new Promise(() => {}); });
await c.addInitScript(() => {
  const conta = (P, nome) => { for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (!d || typeof d.value !== 'function' || k === 'constructor') continue; const f = d.value; P[k] = function (...a) { const t = performance.now(); const r = f.apply(this, a); const q = performance.now() - t; if (q > 700) console.log('TMP lenta ' + nome + '.' + k + ' ' + Math.round(q) + 'ms em ' + (new Error().stack.split('\n').slice(2, 7).map((x) => x.trim().replace(/http.*\//, '')).join(' < '))); return r; }; } };
  conta(WebGL2RenderingContext.prototype, 'gl'); conta(CanvasRenderingContext2D.prototype, '2d');
  const raf = window.requestAnimationFrame.bind(window); let fim = 0; window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); if (fim && a - fim > 1500) console.log('TMP entre quadros ' + Math.round(a - fim) + 'ms'); f(t); fim = performance.now(); if (fim - a > 1500) console.log('TMP quadro ' + Math.round(fim - a) + 'ms'); });
});
const p = await c.newPage(); const t0 = Date.now(); const rss = () => { try { const q = execSync("ps -eo rss,args | grep -v grep | grep -- '--type=renderer' | awk '{s+=$1} END{print int(s/1024)}'").toString().trim(); const g = execSync("ps -eo rss,args | grep -v grep | grep -- '--type=gpu' | awk '{s+=$1} END{print int(s/1024)}'").toString().trim(); return 'rss ' + q + ' gpu ' + g; } catch { return '?'; } };
p.on('console', (m) => { if (/TMP|pronto/.test(m.text())) console.log(s() + 's', m.text().slice(0, 330), rss()); });
const s = () => ((Date.now() - t0) / 1000).toFixed(0);
await p.goto(`http://127.0.0.1:${porta}/?lang=pt&splash=0&aviso=0${extra}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => document.querySelector('.title-scr') && !document.querySelector('.loadscr'), undefined, { timeout: 100000, polling: 100 });
if (!parado) await p.getByText('Continuar').first().click();
while (Date.now() - t0 < +seg * 1000) {
  const o = await Promise.race([p.evaluate(() => { const q = window.__mdd.boot(); const i = window.__mdd.three(); return `${q.mode} ${q.resto.fase} ${q.resto.quanto} jobs ${q.resto.jobs} heap ${(performance.memory.usedJSHeapSize / 1e6).toFixed(0)}/${(performance.memory.totalJSHeapSize / 1e6).toFixed(0)}`; }), new Promise((r) => setTimeout(() => r('(sem resposta)'), 4000))]);
  const m = execSync("ps -eo rss,args | grep -v grep | grep -- '--type=renderer' | awk '{s+=$1} END{print int(s/1024)}'").toString().trim();
  const g = execSync("ps -eo rss,args | grep -v grep | grep -- '--type=gpu' | awk '{s+=$1} END{print int(s/1024)}'").toString().trim();
  console.log(s() + 's', o, 'rss', m, 'gpu', g);
  if (/^play/.test(o)) break;
  await new Promise((r) => setTimeout(r, 2500));
}
process.exit(0);
