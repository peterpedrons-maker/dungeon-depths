// node quebra.mjs <pacote> <pc|cel> <ir> "<nome>@x,z,f,k,est;..."  (k de 6 em 6 partes da volta)
console.warn = () => {}; import { abre } from './abre.mjs'; import { gancho } from './gancho.mjs'; import { olha } from './ve.mjs';
const [pac, ap, ir, lista] = process.argv.slice(2); const { W, M } = await abre({ pacote: pac, cel: ap === 'cel', ir }); gancho();
const T = M.three(), G = window.__G; const anda = async (n) => { for (let k = 0; k < n; k++) { W.quadro(); if (k % 10 === 9) await W.dorme(2); } }; let ult = '';
for (const s of lista.split(';')) { const [nome, c] = s.trim().split('@'); const [x, z, f, k, est = 0] = c.split(',').map(Number); const i = T.rooms.findIndex((r) => r.name.endsWith(nome));
  if (ult !== nome + est) { if (est) M.skipRoom(i); M.goto(i); await anda(est ? 130 : 40); ult = nome + est; }
  M.placeIn(i, x, z, (k * Math.PI) / 3, -0.02, f); W.quadro(); W.quadro(); G.quem = []; W.quadro(); const L = G.quem.filter((q) => q[0].layers.mask & 1 || 1); G.quem = null; const px = olha(L.map((l) => l[6] === T.camera ? l : [{}, { transparent: true }]));
  const S = {}; L.forEach(([ob, m, c2, t, , , cc], j) => { let [sl, cam] = window.__salaDe(ob); if (cc !== T.camera) sl = 'REFLEXO de ' + sl; const Q = (S[sl] ??= { c: 0, t: 0, px: 0, z: 0, zt: 0, g: {} }); Q.c += c2; Q.t += t; Q.px += px[j]; if (!px[j]) { Q.z += c2; Q.zt += t; } const nm = cam.map((q) => q.name).filter(Boolean).reverse().join('>') || '-'; const key = [nm, ob.type, m.type.replace('Mesh', '').replace('Material', ''), m.name, m.transparent ? 'tr' : '', 'ro' + ob.renderOrder, ob.geometry.type.replace('Geometry', '')].join(' '); const g = (Q.g[key] ??= { c: 0, t: 0, z: 0 }); g.c += c2; g.t += t; if (!px[j]) g.z += c2; });
  console.log(`\n### ${nome} @${c}  ${G.mundo}  sala ${M.state().room}`);
  for (const [sl, v] of Object.entries(S).sort((a, b) => b[1].c - a[1].c)) { console.log(` ${sl}: ${v.c} · ${v.t} · ${v.px}px  (sem pôr nada: ${v.z} · ${v.zt})`); for (const [kk, g] of Object.entries(v.g).sort((a, b) => b[1].c * 300 + b[1].t - a[1].c * 300 - a[1].t).slice(0, +(process.env.N || 7))) console.log(`     ${g.c} · ${g.t} (vazios ${g.z})  ${kk}`); } }
process.exit(0);
