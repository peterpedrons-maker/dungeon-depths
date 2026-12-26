import { abre } from './lib.mjs'; const [ap = 'pc', ir = 'papelempe'] = process.argv.slice(2);
const { b, p } = await abre({ porta: 5395, cel: ap === 'cel', ir });
for (const [n, x, z, y] of [['Os Que Ficaram', 1.25, -44.25, 0], ['Portas Iguais', 6.25, -5.25, 1.047], ['O Abismo', 0, -5, 0]]) {
  console.log(n, await p.evaluate(async ([n, x, z, y]) => { const M = window.__mdd, T = M.three(), i = T.rooms.findIndex((r) => r.name.endsWith('· ' + n)); if (i < 0) return 'sem sala'; M.skipRoom(i); M.goto(i); await new Promise((o) => setTimeout(o, 2500)); M.placeIn(i, x, z, y, -0.02, 0); await new Promise((o) => setTimeout(o, 400)); const C = window.__cortePorta; const t = []; for (let k = 0; k < 300; k++) { const a = performance.now(); C.antes(T.camera); C.volta(); t.push(performance.now() - a); } t.sort((a, b) => a - b); return `mediana ${t[150].toFixed(2)} ms, p95 ${t[285].toFixed(2)} ms, cortadas ${C.cortadas ?? '?'}`; }, [n, x, z, y]));
}
await b.close();
