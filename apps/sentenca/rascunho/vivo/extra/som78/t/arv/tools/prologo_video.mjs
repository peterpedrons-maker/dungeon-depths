// GRAVA O PRÓLOGO INTEIRO, com o som: quadro a quadro (24/s), do preto à parede até o vento apagar o fogo, num navegador só (~5 min), e a faixa feita pelo
// motor de som de verdade com os tempos desse mesmo filme (`__proLog`, ui/conto/PrologoScreen.tsx). O servidor de desenvolvimento tem de estar no ar.
//   node tools/prologo_video.mjs <pasta> [http://127.0.0.1:5321]   → <pasta>/q/*.png, <pasta>/som.wav, <pasta>/prologo.mp4 (1920×1080)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [pasta = '.', SERV = 'http://127.0.0.1:5321'] = process.argv.slice(2);
const F = 24;
fs.rmSync(`${pasta}/q`, { recursive: true, force: true });
fs.mkdirSync(`${pasta}/q`, { recursive: true });
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.addInitScript(() => ((window.__contoManual = { pending: 0 }), (window.__proLog = [])));
p.on('pageerror', (e) => console.log('ERRO', e.message));
// (a página dos filmes, sem o jogo por trás: o prólogo entra no lugar da história do Contador)
await p.goto(`${SERV}/?vitrine=conto&h=1&titulo=0&splash=0&intro=0&lang=pt`);
await p.waitForFunction(() => document.querySelector('.conto canvas'), null, { timeout: 90000 });
await p.evaluate(async () => {
  const { contoStore } = await import('/src/story/conto.ts');
  const { prologoStore } = await import('/src/story/prologo.ts');
  contoStore.set(null);
  prologoStore.set({ done: () => {} });
});
await p.waitForFunction(() => document.querySelector('.prologo canvas')?.width > 300, null, { timeout: 90000 });
let k = 0;
let preto = 0;
for (; k < 6000 && preto < F * 1.2; k++) {
  const r = await p.evaluate((dt) => new Promise((ok) => {
    const m = window.__contoManual;
    m.pending = dt;
    const t0 = performance.now();
    const v = () => (m.pending === 0 || performance.now() - t0 > 4000 ? requestAnimationFrame(() => ok({ f: window.__prologoFase, u: document.querySelector('.prologo canvas')?.toDataURL().split(',')[1] ?? null })) : requestAnimationFrame(v));
    requestAnimationFrame(v);
  }), 1 / F);
  if (r.f === 'escuro' || !r.u) preto++;
  if (!r.u) break;
  fs.writeFileSync(`${pasta}/q/${String(k).padStart(5, '0')}.png`, Buffer.from(r.u, 'base64'));
  if (k % 240 === 0) console.log(k, r.f);
}
const log = await p.evaluate(() => window.__proLog);
fs.writeFileSync(`${pasta}/log.json`, JSON.stringify(log));
console.log(k, 'quadros;', (k / F).toFixed(1), 's');
await b.close();

const b2 = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const a = await b2.newPage();
await a.route('**/vazia', (r) => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await a.goto(`${SERV}/vazia`);
const wav = await a.evaluate(async ([log, secs]) => {
  let s = 7;
  Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  const { renderAudio } = await import('/src/scene/audioRender.ts');
  const ops = [[0, 'vol', 0.8, 0.6, 0.8], [0, 'pro', 'prepara']];
  for (const [t, q, x, y, z] of log) ops.push(q === 'ev' ? [t, 'pro', x, y] : q === 'fx' ? [t, 'proFx', x] : [t, 'proCena', { fogo: x, vento: y, giz: z }]);
  return renderAudio(secs, ops, 48000, true);
}, [log, k / F]);
fs.writeFileSync(`${pasta}/som.wav`, Buffer.from(wav, 'base64'));
await b2.close();
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(F), '-i', `${pasta}/q/%05d.png`, '-i', `${pasta}/som.wav`, '-vf', 'scale=1920:1080:flags=neighbor', '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', `${pasta}/prologo.mp4`]);
console.log('pronto', fs.statSync(`${pasta}/prologo.mp4`).size);
