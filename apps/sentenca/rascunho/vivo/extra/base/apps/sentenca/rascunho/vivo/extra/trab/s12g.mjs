import { abre, passos, OUT } from './lab.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
const FP = +(process.argv[5] ?? 60); const q = process.argv[2] ?? 'depois', ramo = process.argv[3] ?? 'A';
const P = await abre(q, 'cap4=1&ir=semnome', { w: 960, h: 540 }); const { ev, page } = P;
await page.waitForTimeout(4000);
const i = await ev(() => window.__mdd.state().room); console.log('sala', i);
const poe = (x, y, z, yaw, p) => ev(([i, x, y, z, yaw, p]) => { const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [i, x, y, z, yaw, p]);
const est = () => ev(() => window.__semnome().cena.estado());
await ev(() => { window.__mdd.noHud(true); window.__clk.manual(); });
const d = `${OUT}/f/s12_${q}_${ramo}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
let n = 0; const fases = [];
const foto = async () => { await page.screenshot({ path: `${d}/${String(n++).padStart(3, '0')}.png` }); };
const roda = async (seg, cada = 0.2) => { for (let t = 0; t < seg; t += cada) { await passos(P, Math.round(cada * FP), 1000 / FP); await foto(); const e = await est(); fases.push(e.f); } };
const ate = async (f, max = 40, cada = 0.2, fotos = true) => { for (let t = 0; t < max; t += cada) { await passos(P, Math.round(cada * FP), 1000 / FP); if (fotos) await foto(); const e = await est(); if (f(e)) return e; } console.log('NAO CHEGOU', JSON.stringify(await est())); };
const tecla = async (k) => { await page.keyboard.press(k); await passos(P, 8, 16.7); };
const parte = process.argv[4] ?? 'tudo';
await poe(6.2, 0, -6.4, -1, -0.12);
await roda(2.4, 0.3); // a manga nas tábuas
await poe(5.9, 0, -4.3, -1.45, -0.08);
await ate((e) => e.f === 'espera', 20, 0.25); console.log('espera', n);
await poe(4.6, 0, -4.5, -1.6, -0.12); await roda(0.6, 0.3);
await tecla('e'); await page.waitForTimeout(1400); await ate((e) => e.f === 'pede' && e.t > 2.2, 8, 0.25);
await tecla('e'); await tecla('e'); await page.waitForTimeout(300); await tecla(ramo === 'A' ? '1' : '2'); console.log('escolha', n);
const fala = async () => { await tecla('e'); await tecla('e'); };
if (ramo === 'A') {
  await ate((e) => e.f === 'passa' && e.t > 1.8, 8, 0.3); await fala();
  for (const f of ['dedo', 'pousa', 'levanta', 'vai']) { let k = 0; for (;;) { const e = await ate((e) => true, 1, 0.3); if (['dedo', 'antes', 'pousa', 'depois', 'levanta', 'vai', 'fim'].indexOf(e.f) >= ['dedo', 'antes', 'pousa', 'depois', 'levanta', 'vai', 'fim'].indexOf(f)) break; if (e.f === 'passa' || e.f === 'antes' || e.f === 'depois') await fala(); if (++k > 60) { console.log('preso em', JSON.stringify(e)); break; } } console.log(f, n); }
} else { for (let k = 0; k < 60; k++) { const e = await ate(() => true, 1, 0.3); if (e.f === 'vai') break; if (e.f === 'fala') await fala(); } }
await roda(2.4, 0.3); console.log(JSON.stringify(await est()), 'fotos', n, 'erros', P.erros);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${d}/%03d.png`, '-vf', `scale=320:-1:flags=neighbor,tile=8x${Math.ceil(n / 8)}`, '-frames:v', '1', `${OUT}/s12_${q}_${ramo}.png`]);
await P.browser.close();
