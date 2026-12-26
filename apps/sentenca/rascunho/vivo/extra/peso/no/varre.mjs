console.warn = () => {};
// node varre.mjs <pacote> <pc|cel> <ir> <saida.json> <filtro> [passo] [yaws]
import { abre } from './abre.mjs'; import { gancho } from './gancho.mjs'; import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const [pac, ap, ir, saida, filtro, passo = 2.4, NY = 6] = process.argv.slice(2);
const D = existsSync(saida) ? JSON.parse(readFileSync(saida)) : {}; const t0 = Date.now();
const { W, M } = await abre({ pacote: pac, cel: ap === 'cel', ir }); gancho();
const T = M.three(), G = window.__G, S = T.scene; const re = new RegExp(filtro);
const anda = async (n) => { for (let k = 0; k < n; k++) { W.quadro(); if (k % 10 === 9) await W.dorme(2); } };
console.log('pronto', Math.round((Date.now() - t0) / 1000));
const salas = T.rooms.map((r) => [r.name, r.chapter]);
for (let i = 0; i < salas.length; i++) {
  const [nome, cap] = salas[i]; if (!nome || !re.test(`${cap}:${nome}`) || /Vinte Passos/.test(nome)) continue;
  for (const est of ['fechada', 'aberta']) {
    const ch = `${nome}|${est}`; if (D[ch]) continue; const t1 = Date.now();
    try {
      if (est === 'aberta') M.skipRoom(i); M.goto(i); await anda(est === 'aberta' ? 130 : 40);
      const pts = window.__chao(i, est === 'aberta' ? +passo : passo * 1.5); const o = []; let sombra = [0, 0], fora = 0;
      for (const [x, z, f] of pts) for (let k = 0; k < +NY; k++) {
        M.placeIn(i, x, z, (k * 2 * Math.PI) / NY, -0.02, f); W.quadro(); if (G.sombra[0] > sombra[0]) sombra = G.sombra; W.quadro(); if (G.sombra[0] > sombra[0]) sombra = G.sombra;
        const w = M.where(i); if (Math.hypot(w.x - x, w.z - z) > 1.2) { fora++; continue; }
        o.push([...G.mundo, x, z, f, k, M.state().room]);
      }
      let luz = 0, comS = 0; S.traverse((l) => { if (l.isLight) { luz++; if (l.castShadow) comS++; } });
      const R = { cap, i, n: o.length, fora, sombra, luz, comS, tex: window.__tex([T.rooms[i].group]), piorD: [...o].sort((a, b) => b[0] - a[0]).slice(0, 6), piorT: [...o].sort((a, b) => b[1] - a[1]).slice(0, 4), med: [...o].sort((a, b) => a[0] - b[0])[o.length >> 1]?.slice(0, 2), acima: o.filter((q) => q[0] > 200).length, acimaT: o.filter((q) => q[1] > 60000).length };
      D[ch] = R; writeFileSync(saida, JSON.stringify(D));
      console.log(cap, ch, 'n', R.n, 'fora', fora, 'D', R.piorD[0]?.join(','), 'T', R.piorT[0]?.join(','), 'med', R.med?.join(), 'acima', R.acima, R.acimaT, 'S', sombra.join(), 'L', luz, comS, 'tex', R.tex.join(), Math.round((Date.now() - t1) / 1000) + 's');
    } catch (e) { console.log('falhou', ch, e.stack.slice(0, 500)); }
  }
}
console.log('fim'); process.exit(0);
