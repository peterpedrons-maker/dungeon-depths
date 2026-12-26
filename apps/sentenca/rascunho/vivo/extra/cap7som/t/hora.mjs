// as horas de cada som no jogo: a descida e o Juiz
import { abre } from '../../conto/abre.mjs';
const grampo = (p) => p.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__toca = []; for (const k of ['play', 'step', 'escrivao']) { const f = Sfx.prototype[k]; Sfx.prototype[k] = function (...a) { window.__toca.push([performance.now() / 1000, k === 'play' ? `${a[2] ?? a[0]}` : k === 'step' ? 'passo' : 'TEMA:' + a[0], +(a[1] ?? 1)]); return f.apply(this, a); }; } });
const lista = async (p, nome) => { const L = await p.evaluate(() => window.__toca.splice(0)); const c = {}; for (const [, k] of L) c[k] = (c[k] ?? 0) + 1; console.log(`\n== ${nome}`, JSON.stringify(c)); return L; };
const so = process.argv[2];
if (!so || so === 'descida') {
  const { b, p, er } = await abre('cap7=1&ir=descida', { width: 320, height: 180 }); await grampo(p);
  const i = await p.evaluate(() => window.__mdd.state().room);
  const anda = async (x, z0, z1, passo, ms, yaw) => { for (let z = z0; passo > 0 ? z < z1 : z > z1; z += passo) { await p.evaluate(([i, x, z, yaw]) => window.__mdd.placeIn(i, x, z, yaw, 0, 0), [i, x, z, yaw]); await p.waitForTimeout(ms); } };
  await p.waitForTimeout(2500); await anda(1.8, -1, -25.5, -0.6, 420, -0.9); await p.waitForTimeout(9000);
  let L = await lista(p, 'patamar'); const risca = L.find((q) => /risca/.test(q[1])); console.log('risca', risca, 'fim:', L.filter((q) => /baixa|apaga/.test(q[1])).map((q, _, a) => `${q[1]} ${(q[0] - a[0][0] + 0.7).toFixed(2)}`).join(' | '));
  // o braseiro
  await anda(2, -12, -24, -1, 350, 1.2); console.log('fogo junto do braseiro', JSON.stringify(await p.evaluate(() => { const a = window.__mdd.audio(); return { fire: a.fire, amb: a.amb?.fontes }; })).slice(0, 200));
  let f = 0; for (let z = -13; z > -22; z -= 0.7) { await p.evaluate(([i, z]) => window.__mdd.placeIn(i, 2, z, 1.2, 0, 0), [i, z]); await p.waitForTimeout(400); f = Math.max(f, await p.evaluate(() => window.__fogo ?? 0)); } console.log('fogo max', f);
  await lista(p, 'braseiro');
  // olhar para a mureta: ela está no alto, para o sul (atrás)
  for (const [z, pitch] of [[-30, 0.5], [-40, 0.55], [-40, 0.4], [-50, 0.6], [-50, 0.45], [-60, 0.5]]) { for (const yaw of [Math.PI, Math.PI - 0.12, Math.PI + 0.12]) { await p.evaluate(([i, z, yaw, pitch]) => window.__mdd.placeIn(i, 2, z, yaw, pitch, 0), [i, z, yaw, pitch]); await p.waitForTimeout(1300); } }
  await p.waitForTimeout(12000); L = await lista(p, 'mureta'); const te = L.filter((q) => /TEMA/.test(q[1])); console.log('tema', te.length ? `${te[0][1]} durou ${(te.at(-1)[0] - te[0][0]).toFixed(1)} s` : 'NÃO TOCOU');
  await anda(-5, -70.5, -30, 0.75, 250, Math.PI); await p.waitForTimeout(2500); L = await lista(p, 'volta'); const t0 = L[0]?.[0]; console.log(L.filter((q) => /bloco|coisa/.test(q[1])).map((q) => `${(q[0] - t0).toFixed(1)} ${q[1]} ${q[2].toFixed(2)}`).join(' | '));
  console.log('erros', er); await b.close();
}
if (!so || so === 'juiz') {
  const { b, p, er } = await abre('cap7=1&ir=ojuiz', { width: 320, height: 180 }); await grampo(p);
  await p.evaluate(() => { window.__fases = []; let u = ''; const f = () => { const q = window.__juiz7?.fase(); if (q) { const k = q.fase + (q.linhas > 0 ? '+linhas' : '') + (q.abre > 0 ? '+abre' : '') + (q.abre >= 1 ? '+aberta' : ''); if (k !== u) window.__fases.push([performance.now() / 1000, (u = k)]); } requestAnimationFrame(f); }; f(); });
  const i = await p.evaluate(() => window.__mdd.state().room);
  for (const z of [25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 2]) { await p.evaluate(([i, z]) => window.__mdd.placeIn(i, 0, z, 0, 0, 0), [i, z]); await p.waitForTimeout(700); }
  for (let k = 0; k < 60; k++) { await p.waitForTimeout(2500); if (await p.evaluate(() => window.__juiz7.fase().abre >= 1)) break; }
  await p.waitForTimeout(26000);
  const F = await p.evaluate(() => window.__fases); const L = await lista(p, 'juiz'); const z0 = (F.find((q) => /linhas/.test(q[1])) ?? F[0])[0]; const T = [...F.map((q) => [q[0], '## ' + q[1]]), ...L.filter((q) => /c7/.test(q[1]))].sort((a, b) => a[0] - b[0]);
  console.log(T.map((q) => `${(q[0] - z0).toFixed(1)} ${q[1]}`).join(' | ')); console.log('erros', er); await b.close();
}
console.log('FIM');
