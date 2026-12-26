// o que cresce depois do 1o gesto? node cresce.mjs <nada|clique|clique-semsom|resume> [segundos]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
let chromium;
try { ({ chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright')); } catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const [modo, seg = '30', mute = 'mute'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(mute === 'mute' ? ['--mute-audio'] : []), '--js-flags=--optimize-for-size --max-old-space-size=1400'] });
const mem = () => {
  const L = execSync('ps -eo pid,ppid,args', { maxBuffer: 1e8 }).toString().split('\n').slice(1).map((l) => l.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(Boolean);
  const pai = new Map(L.map((m) => [+m[1], +m[2]]));
  const meu = (p) => { while (pai.has(p)) { if (p === process.pid) return true; p = pai.get(p); } return false; };
  const o = {};
  for (const m of L) if (/chrome-headless-shell/.test(m[3]) && meu(+m[1])) {
    const t = m[3].match(/--type=([\w-]+)/)?.[1] ?? 'main';
    try { const s = readFileSync(`/proc/${m[1]}/status`, 'utf8'); o[t] = Math.max(o[t] ?? 0, Math.round(+s.match(/RssAnon:\s+(\d+)/)[1] / 1024)); } catch {}
  }
  return `main ${o.main} page ${o.renderer} gpu ${o['gpu-process']}`;
};
const cx = await b.newContext({ viewport: { width: 320, height: 180 } });
const p = await cx.newPage();
await p.addInitScript((modo) => {
  const N = (window.__n = {});
  const conta = (o, k, nome = k, peso) => { const f = o?.[k]; if (typeof f !== 'function') return; o[k] = function (...a) { N[nome] = (N[nome] ?? 0) + 1; if (peso) N[nome + 'B'] = (N[nome + 'B'] ?? 0) + peso(a); return f.apply(this, a); }; };
  conta(Storage.prototype, 'setItem', 'setItem', (a) => String(a[1]).length);
  for (const k of ['log', 'warn', 'error', 'info', 'debug']) conta(console, k, 'console');
  conta(window, 'fetch');
  conta(HTMLElement.prototype, 'requestPointerLock');
  for (const k of ['createGain', 'createBufferSource', 'createBuffer', 'createBiquadFilter', 'createOscillator', 'createConvolver', 'createStereoPanner', 'createPanner', 'resume', 'decodeAudioData']) for (const C of [window.BaseAudioContext, window.AudioContext]) if (C?.prototype.hasOwnProperty(k)) conta(C.prototype, k, 'wa.' + k);
  conta(HTMLCanvasElement.prototype, 'toDataURL'); conta(HTMLCanvasElement.prototype, 'toBlob');
  conta(history, 'replaceState'); conta(history, 'pushState');
  if (modo.includes('sempreso')) HTMLElement.prototype.requestPointerLock = () => Promise.resolve();
  if (modo.includes('semsom')) { delete window.AudioContext; delete window.webkitAudioContext; }
  const q = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
  Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : q.call(this, k); };
}, modo);
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 160)));
await p.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede, null, { timeout: 400000 });
await p.waitForTimeout(2000);
console.log('antes ', mem(), JSON.stringify(await p.evaluate(() => window.__n)));
if (modo.startsWith('clique')) await p.mouse.click(160, 90);
if (modo.startsWith('tecla')) await p.keyboard.press('Tab');
for (let t = 0; t < +seg; t += 5) { await p.waitForTimeout(5000); console.log(`${t + 5}s`, mem(), JSON.stringify(await p.evaluate(() => { const n = { ...window.__n }; window.__n && Object.keys(window.__n).forEach((k) => (window.__n[k] = 0)); return n; }))); }
await b.close();
