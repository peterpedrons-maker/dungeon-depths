import { abre } from '../../conto/abre.mjs';
const { b, p, er } = await abre('cap7=1&ir=paredelisa', { width: 320, height: 180 });
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 300)));
await p.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__toca = []; const f = Sfx.prototype.final; Sfx.prototype.final = function (...a) { window.__sfx = this; window.__toca.push(`${(performance.now() / 1000).toFixed(1)} ${a[1]}`); return f.apply(this, a); }; });
console.log('módulo', await p.evaluate(async () => { const t = performance.now(); try { const m = await import('/src/scene/finais/denovo.ts'); return [typeof m.default, Math.round(performance.now() - t)]; } catch (e) { return String(e); } }));
await p.evaluate(() => { window.__mdd.fim('denovo'); });
for (let k = 0; k < 24; k++) { await p.waitForTimeout(8000); const r = await Promise.race([p.evaluate(() => [window.__toca?.splice(0), window.__mdd.fim?.()?.plano, window.__mdd.fim?.()?.t]), new Promise((f) => setTimeout(() => f('preso'), 20000))]); console.log(k, JSON.stringify(r), er.length ? er : ''); if (r?.[1] === 'capuz') break; }
console.log('FIM'); await b.close();
