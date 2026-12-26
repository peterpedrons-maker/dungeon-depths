// o COMEÇO da versão 3: o jogador pega o dado do chão; o dado vem para a mão, olha reto para quem assiste e o balão escreve
// VOCÊ · CONDENADO · BOATO, com o quase-sorriso. Um plano só, de 0:04 a 0:15 (330 quadros). node pegar.mjs [probe]
import { open, encoder, shot, probe, unpause, ease, FPS, OUT } from './lib.mjs';
import { writeFileSync } from 'fs';
const P = process.argv.includes('probe');
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => window.__vtStart());
await page.addStyleTag({ content: '.boato{display:flex!important;top:2.5vh!important;transform:translate(-50%,0) scale(1.4)!important;transform-origin:top center!important;animation:none!important}' });
const I = +(process.env.SALA ?? 21);
const r = (await ev(() => window.__mdd.rooms()))[I];
await ev((i) => window.__mdd.goto(i), I);
await step(30);
await unpause(page);
await ev(() => { window.__mdd.noHud(false); window.__mdd.tool?.('die'); window.__semVolta = true; window.__semMira = true; window.__semGiz = true; });
const fx = -Math.sin(r.sy), fz = -Math.cos(r.sy);
const D = [r.sx + fx * 2.2, r.sz + fz * 2.2]; // onde o dado está no chão
await ev(([x, z]) => { window.__mdd.face(3); window.__mdd.drop(x, 0.5, z); }, D);
await step(60);
const log = [];
const L = 330;
const k = 1100 / 1200;
const sm = (a, b, x) => ease((x - a) / (b - a));
let picked = -1;
const enc = P ? null : encoder(OUT + 'clips/c1.mp4');
for (let f = 0; f < L; f++) {
  const s = f / FPS;
  // chega perto, olhando o dado no chão; depois da pega, o olhar sobe e o dado fica no meio
  const a = sm(0, 3.4, s);
  const dist = 1.7 - 0.95 * a;
  const x = D[0] - fx * dist, z = D[1] - fz * dist;
  const up = sm(4.2, 5.6, s);
  const pitch = -0.62 - 0.25 * a + (0.62 + 0.25 - 0.06) * up;
  await ev(([i, x, z, y, p]) => window.__mdd.placeIn(i, x, z, y, p), [I, x, z, r.sy, pitch]);
  if (f === Math.round(1.4 * FPS)) await ev(() => (window.__semVolta = false)); // (a mão pega: o dado sobe do chão para a mão)
  if (f === Math.round(4.1 * FPS)) await ev(() => { window.__mdd.dieCenter(true); window.__olharFixo = true; });
  if (f === Math.round(6.04 * FPS)) await ev(() => window.__mdd.dieSay(['voce', 'condenado', 'boato']));
  if (f === Math.round(8.85 * FPS)) await ev(() => window.__mdd.expr('alegria', 1.4, 1));
  await step(1, s >= 6.0 ? (1000 / FPS) * k : 1000 / FPS);
  const st = await ev(() => ({ d: window.__mdd.state().dieState, b: (() => { const e = document.querySelector('.boato'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })(), pr: document.querySelector('.prompt span')?.textContent ?? null }));
  if (picked < 0 && st.d === 'hand') picked = f;
  log.push({ f, ...st });
  if (P) { if (f % 20 === 0) await probe(page, `c1_${String(f).padStart(3, '0')}`); }
  else await enc.put(await shot(page));
  if (f % 60 === 59) await unpause(page);
}
if (enc) await enc.close();
writeFileSync(OUT + 'pegar_log.json', JSON.stringify(log));
console.log('ok pegar', picked);
await browser.close();
