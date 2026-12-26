// node tela.mjs conf|nao|denovo|lancar : o cartão, os créditos e o fecho no jogo, com as horas de cada deixa e quanto soa
import { abre } from '../cap7som/t/abre2.mjs';
const id = process.argv[2]; const { b, p, er } = await abre('cap7=1&ir=paredelisa', { width: 320, height: 180 });
await p.evaluate(async () => { const { Sfx } = await import('/src/scene/audio.ts'); window.__f = []; const f = Sfx.prototype.final; Sfx.prototype.final = function (...a) { window.__sfx = this; window.__f.push([performance.now() / 1000, a[1], a[2]]); return f.apply(this, a); }; const n = Sfx.prototype.note; Sfx.prototype.note = function (...a) { if (a[4]?.lane === 'fim') { const r = n.apply(this, a); window.__n = window.__n ?? {}; const k = (r ? '' : 'FALHOU ') + a[0]; window.__n[k] = (window.__n[k] ?? 0) + 1; return r; } return n.apply(this, a); }; });
await p.evaluate((id) => window.__mdd.fim(id), id); await p.waitForFunction(() => window.__f.length > 0, null, { timeout: 300000 }); await p.waitForTimeout(3000);
const e = await p.evaluate(() => window.__mdd.fim()); const n = e.planos.length - 1; console.log(e.planos.map((q) => q.join(' ')).join(', ')); 
await p.evaluate(([n, d]) => window.__mdd.fim(undefined, n, d - 2), [n, e.planos[n][1]]);
await p.waitForFunction(() => window.__f.some((x) => x[1] === 'creditos'), null, { timeout: 200000 }); let mx = 0;
for (let k = 0; k < 150; k++) { await p.waitForTimeout(500); mx = Math.max(mx, await p.evaluate(() => window.__sfx?.f7?.soa.length ?? 0)); if (await p.evaluate(() => window.__f.some((x) => x[1] === 'fim'))) break; }
const L = await p.evaluate(() => window.__f); const z = L.find((q) => q[1] === 'creditos')[0]; console.log(L.filter((q) => q[0] >= z - 3).map((q) => `${(q[0] - z).toFixed(2)} ${q[1]}${q[2] !== 1 ? '=' + (+q[2]).toFixed(2) : ''}`).join(' | ')); console.log('notas', JSON.stringify(await p.evaluate(() => window.__n)), 'vozes no máximo', mx, 'erros', er); await b.close(); console.log('FIM');
