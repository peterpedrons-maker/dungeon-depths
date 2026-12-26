import { abre } from '../../conto/abre.mjs';
const grampo = (p) => p.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__toca = []; for (const k of ['play', 'step', 'final']) { const f = Sfx.prototype[k]; if (f) Sfx.prototype[k] = function (...a) { window.__toca.push([+(performance.now() / 1000).toFixed(1), k === 'play' ? `${a[0]}:${a[2] ?? ''}` : `${k}:${a[0]}${k === 'final' ? '/' + a[1] : ''}`, +(a[1] ?? 1)]); return f.apply(this, a); }; } });
const conta = async (p) => { const L = await p.evaluate(() => window.__toca.splice(0)); const c = {}; for (const [, k] of L) c[k] = (c[k] ?? 0) + 1; return JSON.stringify(c); };
{
  const { b, p, er } = await abre('cap7=1&ir=ojuiz', { width: 320, height: 180 }); await grampo(p);
  const i = await p.evaluate(() => window.__mdd.state().room); console.log('sala', i);
  for (const z of [25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 2]) { await p.evaluate(([i, z]) => window.__mdd.placeIn(i, 0, z, 0, 0, 0), [i, z]); await p.waitForTimeout(500); }
  for (let k = 0; k < 40; k++) { await p.waitForTimeout(2500); const f = await p.evaluate(() => window.__juiz7.fase()); if (f.abre >= 1) break; }
  console.log('juiz', JSON.stringify(await p.evaluate(() => window.__juiz7.fase())), await conta(p), 'erros', er); await b.close();
}
console.log('FIM');
