// node filma.mjs <conf|nao|denovo|lancar> <porta> [quadros no máximo] : o final inteiro (cena, veredito, créditos, fecho), quadro a quadro no relógio virtual, mais o registro dos sons
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync } from 'node:fs'; import { spawn } from 'node:child_process';
const A = '/home/user/dungeon-depths/apps/sentenca/'; const { chromium } = createRequire(A + 'tools/x.mjs')('playwright');
const [id, porta = '5341', max = '99999'] = process.argv.slice(2); const D = '/tmp/claude-0/s/744101831698/scratchpad/vfim/seg/', F = 24;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await cx.addInitScript({ content: readFileSync(A + 'tools/trailer/vt.js', 'utf8') });
const p = await cx.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
const ev = (f, a) => p.evaluate(f, a);
await p.goto(`http://127.0.0.1:${porta}/?cap7=1&ir=paredelisa&gemas=21&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 300000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 400000 });
await ev(async () => { const { Sfx } = await import('/src/scene/audio.ts'); const P = Sfx.prototype; window.__log = []; window.__outros = {}; for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (k === 'constructor' || typeof d.value !== 'function') continue; const f = d.value; P[k] = function (...a) { if (!this.__dentro) { if (k === 'final' || k === 'play') window.__log.push([window.__vtNow() / 1000, k, ...a.slice(0, 4)]); else window.__outros[k] = (window.__outros[k] ?? 0) + 1; } const era = this.__dentro; this.__dentro = true; try { return f.apply(this, a); } finally { this.__dentro = era; } }; } });
await ev((id) => window.__mdd.fimVem(id), id);
for (let k = 0; k < 600; k++) { const q = await ev(() => window.__mdd.fimPreparo()); if (k % 20 === 0) console.log(k, JSON.stringify(q).slice(0, 160)); if (q?.acabou && !q.faltam) break; await p.waitForTimeout(1000); }
await p.waitForTimeout(3000);
await p.addStyleTag({ content: '[class*=skip], [class*=pular], [class*=prompt] { display: none !important }' });
await ev(() => { window.__log.length = 0; window.__vtStart(); });
await ev((id) => window.__mdd.fimJa(id), id);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(F), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', `${D}${id}_mudo.mp4`]);
const t0 = Date.now(); let f = 0, acabou = -1, ant = ''; const marcos = [];
for (; f < +max; f++) {
  const e = await ev((ms) => { window.__vtStep(ms); const q = window.__mdd.fim(), t = document.querySelector('.final-tela'); return { p: t ? t.className.replace(/.*f-/, 'tela ') : (q?.plano ?? '?'), t: q?.t, b: document.querySelector('.boato') ? ['--die-x','--die-y','--die-up'].map((k) => document.documentElement.style.getPropertyValue(k)).join(' ') : '' }; }, 1000 / F).catch((x) => (console.log('fora', x.message.slice(0, 90)), null));
  if (!e) break; if (e.b) (globalThis.bal ??= []).push(e.b);
  if (e.p !== ant) { ant = e.p; marcos.push([+(f / F).toFixed(2), e.p]); console.log((f / F).toFixed(2), e.p, Math.round((Date.now() - t0) / 1000), 's reais'); }
  if (e.p === 'tela fim' && acabou < 0) acabou = f;
  if (acabou >= 0 && f > acabou + 1.2 * F) break;
  const im = await p.screenshot({ type: 'jpeg', quality: 96, timeout: 200000 }); if (!ff.stdin.write(im)) await new Promise((r) => ff.stdin.once('drain', r));
  if (f % 12 === 0) writeFileSync(`${D}${id}_log.json`, JSON.stringify({ secs: f / F, marcos, log: await ev(() => window.__log), outros: await ev(() => window.__outros) }));
}
await ev(() => window.__log).then(async (log) => writeFileSync(`${D}${id}_log.json`, JSON.stringify({ secs: f / F, marcos, log, outros: await ev(() => window.__outros) }))).catch(() => 0);
await new Promise((r) => { ff.on('close', r); ff.stdin.end(); }); console.log('balão', bal?.length, 'quadros; do primeiro ao último:', bal?.[0], '|', bal?.at(-1), '; o maior salto entre quadros (% da tela):', bal?.slice(1).reduce((m, q, i) => Math.max(m, ...q.split(' ').map((v, k) => Math.abs(parseFloat(v) - parseFloat(bal[i].split(' ')[k])))), 0).toFixed(2)); console.log(id, 'FEITO', f, 'quadros', Math.round((Date.now() - t0) / 1000), 's'); await b.close();
