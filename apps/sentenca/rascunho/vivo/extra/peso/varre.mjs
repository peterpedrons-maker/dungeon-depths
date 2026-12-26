// node varre.mjs <porta> <pc|cel> <ir da 1a sala> <saida.json> <de..ate em nomes ou regex> [abertas=1]
import { abre } from './lib.mjs'; import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const [porta, ap, ir, saida, filtro, passo = '2.4', nyaw = '6'] = process.argv.slice(2);
const T0 = Date.now(); const LIM = +(process.env.LIM || 370) * 1000;
const D = existsSync(saida) ? JSON.parse(readFileSync(saida)) : {};
const { b, p } = await abre({ porta: +porta, cel: ap === 'cel', ir });
const salas = await p.evaluate(() => window.__mdd.three().rooms.map((r) => [r.name, r.chapter]));
console.log('pronto', Math.round((Date.now() - T0) / 1000), 's');
const re = new RegExp(filtro);
for (let i = 0; i < salas.length; i++) {
  const [nome, cap] = salas[i];
  if (!nome || !re.test(`${cap}:${nome}`) || /Vinte Passos/.test(nome)) continue;
  for (const est of ['fechada', 'aberta']) {
    const ch = `${nome}|${est}`; if (D[ch]) continue; if (Date.now() - T0 > LIM) break;
    const t1 = Date.now();
    await p.evaluate(([i, est]) => { if (est === 'aberta') window.__mdd.skipRoom(i); window.__mdd.goto(i); }, [i, est]);
    await p.waitForTimeout(est === 'aberta' ? 3500 : 1200);
    const out = await p.evaluate(async ([i, passo, ny, est]) => {
      const M = window.__mdd, T = M.three(), S = T.scene; const pts = window.__chao(i, est === 'aberta' ? passo : passo * 1.5); const o = []; let sombra = [0, 0], fora = 0;
      const v = new T.camera.position.constructor();
      for (const [x, z, f] of pts) for (let k = 0; k < ny; k++) {
        const y = (k * 2 * Math.PI) / ny; M.placeIn(i, x, z, y, -0.02, f); const q = await window.__quadros(2);
        const w = M.where(i); if (Math.hypot(w.x - x, w.z - z) > 1.2) { fora++; continue; }
        if (q.s[0] > sombra[0]) sombra = q.s; o.push([...q.m, x, z, f, k, M.state().room]);
      }
      let luz = 0, comS = 0; S.traverse((l) => { if (l.isLight) { luz++; if (l.castShadow) comS++; } });
      const viz = M.drawn();
      return { n: o.length, fora, sombra, luz, comS, tex: window.__tex([T.rooms[i].group]), piorD: [...o].sort((a, b) => b[0] - a[0]).slice(0, 6), piorT: [...o].sort((a, b) => b[1] - a[1]).slice(0, 4), med: [...o].sort((a, b) => a[0] - b[0])[o.length >> 1]?.slice(0, 2), acima: o.filter((q) => q[0] > 200).length, acimaT: o.filter((q) => q[1] > 60000).length, viz };
    }, [i, +passo, +nyaw, est]).catch((e) => (console.log('falhou', nome, e.message.slice(0, 200)), null));
    if (!out) continue;
    D[ch] = { cap, i, ...out }; writeFileSync(saida, JSON.stringify(D));
    console.log(cap, ch, 'n', out.n, 'fora', out.fora, 'D', out.piorD[0]?.join(','), 'T', out.piorT[0]?.join(','), 'med', out.med, 'acima', out.acima, out.acimaT, 'S', out.sombra, 'L', out.luz, out.comS, 'tex', out.tex, Math.round((Date.now() - t1) / 1000) + 's');
  }
}
const falta = salas.filter(([n, c]) => n && re.test(`${c}:${n}`) && !/Vinte Passos/.test(n) && !D[`${n}|aberta`]).map((q) => q[0]);
console.log('falta', falta.join(', ') || 'nada'); await b.close();
