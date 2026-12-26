import { abre } from '../../conto/abre.mjs';
const grampo = (p) => p.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__toca = []; for (const k of ['play', 'step', 'final']) { const f = Sfx.prototype[k]; if (f) Sfx.prototype[k] = function (...a) { window.__toca.push([+(performance.now() / 1000).toFixed(1), k === 'play' ? `${a[0]}:${a[2] ?? ''}` : `${k}:${a[0]}${k === 'final' ? '/' + a[1] : ''}`, +(a[1] ?? 1)]); return f.apply(this, a); }; } });
const conta = async (p) => { const L = await p.evaluate(() => window.__toca.splice(0)); const c = {}; for (const [, k] of L) c[k] = (c[k] ?? 0) + 1; return JSON.stringify(c); };
{
  const { b, p, er } = await abre('cap7=1&ir=descida', { width: 320, height: 180 }); await grampo(p);
  const i = await p.evaluate(() => window.__mdd.state().room); console.log('sala', i, await p.evaluate(() => window.__mdd.state().name ?? ''));
  const anda = async (x, z0, z1, passo, ms, yaw) => { for (let z = z0; passo > 0 ? z < z1 : z > z1; z += passo) { await p.evaluate(([i, x, z, yaw]) => window.__mdd.placeIn(i, x, z, yaw, 0, 0), [i, x, z, yaw]); await p.waitForTimeout(ms); } };
  await p.waitForTimeout(2500); await anda(1.8, -1, -25.5, -0.6, 420, -0.9); await p.waitForTimeout(7000); console.log('patamar e conta', await conta(p));
  await anda(2, -26, -71, -2, 250, 0); console.log('ida', await conta(p));
  await anda(-5, -70.5, -27, 1.2, 350, Math.PI); await p.waitForTimeout(1500); console.log('volta', await conta(p), JSON.stringify(await p.evaluate(() => window.__mdd.audio().amb)).slice(0, 300));
  const j = await p.evaluate(() => { for (let k = 0; k < 200; k++) try { if (/Juiz/.test(window.__mdd.nome?.(k) ?? '')) return k; } catch {} return -1; });
  console.log('erros', er); await b.close(); void j;
}
{
  const { b, p, er } = await abre('cap7=1&ir=ojuiz', { width: 320, height: 180 }); await grampo(p);
  const i = await p.evaluate(() => window.__mdd.state().room); console.log('sala', i);
  for (const z of [25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 2]) { await p.evaluate(([i, z]) => window.__mdd.placeIn(i, 0, z, 0, 0, 0), [i, z]); await p.waitForTimeout(500); }
  for (let k = 0; k < 40; k++) { await p.waitForTimeout(2500); const f = await p.evaluate(() => window.__juiz7.fase()); if (f.abre >= 1) break; }
  console.log('juiz', JSON.stringify(await p.evaluate(() => window.__juiz7.fase())), await conta(p), 'erros', er); await b.close();
}
console.log('FIM');
