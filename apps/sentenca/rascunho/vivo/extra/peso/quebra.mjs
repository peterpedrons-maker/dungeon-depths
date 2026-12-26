// node quebra.mjs <porta> <pc|cel> <ir> <lista: nome@x,z,f,yawK,est;...> : quem pesa em cada vista; e o que cada sala vizinha põe na tela
import { abre } from './lib.mjs'; import { readFileSync, writeFileSync } from 'node:fs';
const [porta, ap, ir, lista, pre = 'm/q'] = process.argv.slice(2);
const { b, p } = await abre({ porta: +porta, cel: ap === 'cel', ir });
const L = lista.startsWith('@') ? JSON.parse(readFileSync(lista.slice(1))) : lista.split(';').map((s) => { const [n, c] = s.split('@'); const [x, z, f, y, e] = c.split(','); return [n, +x, +z, +f, +y, +(e || 0)]; });
let ult = '';
for (const [nome, x, z, f, y, est] of L) {
  const i = await p.evaluate((n) => window.__mdd.rooms().findIndex((r) => r.n === n), nome);
  if (ult !== nome + est) { await p.evaluate(([i, e]) => { if (e) window.__mdd.skipRoom(i); window.__mdd.goto(i); }, [i, est]); await p.waitForTimeout(est ? 4000 : 1500); ult = nome + est; }
  const r = await p.evaluate(async ([i, x, z, f, y]) => {
    const M = window.__mdd, T = M.three(), G = window.__G; M.placeIn(i, x, z, y, -0.02, f); await window.__quadros(2);
    const o = await new Promise((ok) => { G.fim = () => { G.quem = []; G.fim = () => { const q = G.quem; G.quem = null; G.fim = null; ok(q); }; }; });
    const S = {}; for (const [ob, m, c, t] of o) { const [s, cam] = window.__salaDe(ob); const S1 = (S[s] ??= { c: 0, t: 0, g: {} }); S1.c += c; S1.t += t; const topo = cam[cam.length - 1]; const pos = topo ? topo.position.toArray().map((v) => +v.toFixed(1)).join('/') : ''; const k = [cam.map((q) => q.name).filter(Boolean).reverse().join('>') || '-', ob.type, m.type.replace('Mesh', '').replace('Material', ''), m.name || '', m.transparent ? 'transp' : '', 'ro' + ob.renderOrder, ob.geometry.type.replace('Geometry', '')].join(' '); const g = (S1.g[k] ??= { c: 0, t: 0, ex: pos }); g.c += c; g.t += t; }
    return S;
  }, [i, x, z, f, y]);
  console.log(`\n### ${nome} (${x}, ${z}, ${f}, ${y}) ${est ? 'aberta' : ''}`);
  for (const [s, v] of Object.entries(r).sort((a, b) => b[1].c - a[1].c)) { console.log(`  ${s}: ${v.c} · ${v.t}`); for (const [k, g] of Object.entries(v.g).sort((a, b) => b[1].c * 300 + b[1].t - a[1].c * 300 - a[1].t).slice(0, 10)) console.log(`      ${g.c} · ${g.t}  ${k} @${g.ex}`); }
}
await b.close();
