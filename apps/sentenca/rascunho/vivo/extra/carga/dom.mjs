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
await c.addInitScript((ESC) => {
  const P = WebGL2RenderingContext.prototype; let n = 0, tri = 0, ult = null; const alvo = {}; let fb = 'tela', sz = '';
  const vp = P.viewport; P.viewport = function (x, y, w, h) { sz = w + 'x' + h; return vp.call(this, x, y, w, h); };
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = P[k]; P[k] = function (...a) { n++; tri += (k.startsWith('drawE') ? a[1] : a[2]) / 3 * (k.endsWith('d') ? a[a.length - 1] : 1); alvo[sz] = (alvo[sz] ?? 0) + 1; ult = this; return f.apply(this, a); }; }
  const raf = window.requestAnimationFrame.bind(window); const px = new Uint8Array(4);
  window.requestAnimationFrame = (f) => raf((t) => { const a = performance.now(); f(t); const b = performance.now(); const q = window.__mdd?.boot?.(); if (q && q.mode === 'load' && q.resto.fase === 'pronto' && n > 20) { if (!window.__dom) { window.__dom = 1; const L = []; for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e), r = e.getBoundingClientRect(); const x = []; if (c.display === 'none') continue; if (c.filter !== 'none') x.push('filter:' + c.filter.slice(0, 60)); if (c.backdropFilter && c.backdropFilter !== 'none') x.push('bd'); if (c.animationName !== 'none') x.push('anim:' + c.animationName); if (c.willChange !== 'auto') x.push('wc:' + c.willChange); if (c.transform !== 'none') x.push('tf:' + c.transform.slice(0, 40)); if (c.maskImage && c.maskImage !== 'none') x.push('mask'); if (c.mixBlendMode !== 'normal') x.push('blend'); if (x.length || e.tagName === 'CANVAS' || r.width > 2000) L.push(e.tagName + '.' + String(e.className?.baseVal ?? e.className).slice(0, 40) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + x.join(' ')); } console.log('TMP DOM ' + document.querySelectorAll('*').length + ' | ' + L.join(' | ')); }
if (ESC && !window.__esc) { window.__esc = 1; document.getElementById('root').querySelectorAll('*').forEach((e) => { if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.display = 'none'; }); console.log('TMP escondi'); } console.log('TMP quadro js ' + Math.round(b - a) + ' placa ' + Math.round(performance.now() - b) + ' chamadas ' + n + ' tri ' + Math.round(tri) + ' ' + JSON.stringify(alvo)); } n = 0; tri = 0; for (const k in alvo) delete alvo[k]; });
}, !!process.env.ESCONDE);
const p = await c.newPage(); const t0 = Date.now(); const rss = () => { try { const q = execSync("ps -eo rss,args | grep -v grep | grep -- '--type=renderer' | awk '{s+=$1} END{print int(s/1024)}'").toString().trim(); const g = execSync("ps -eo rss,args | grep -v grep | grep -- '--type=gpu' | awk '{s+=$1} END{print int(s/1024)}'").toString().trim(); return 'rss ' + q + ' gpu ' + g; } catch { return '?'; } };
p.on('console', (m) => { if (/TMP|pronto/.test(m.text())) console.log(s() + 's', m.text().slice(0, 3000), rss()); });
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
