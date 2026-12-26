// node gasto.mjs <pacote> <pc|cel> <ir> <saida.json> <filtro> [passo] [yaws] : em cada vista, o que cada sala vizinha desenha e o que ela põe na tela
console.warn = () => {}; import { abre } from './abre.mjs'; import { gancho } from './gancho.mjs'; import { olha } from './ve.mjs'; import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const [pac, ap, ir, saida, filtro, passo = 2.4, NY = 6] = process.argv.slice(2);
const D = existsSync(saida) ? JSON.parse(readFileSync(saida)) : {}; const t0 = Date.now(); const { W, M } = await abre({ pacote: pac, cel: ap === 'cel', ir }); gancho();
const T = M.three(), G = window.__G; const re = new RegExp(filtro); const anda = async (n) => { for (let k = 0; k < n; k++) { W.quadro(); if (k % 10 === 9) await W.dorme(2); } };
console.log('pronto', Math.round((Date.now() - t0) / 1000)); const nomes = new Map(T.rooms.map((r, i) => [r.group, i])); const salaDe = (o) => { while (o && !nomes.has(o)) o = o.parent; return o ? nomes.get(o) : -1; }; const memo = new Map(); const sala = (o) => { let v = memo.get(o); if (v === undefined) memo.set(o, (v = salaDe(o))); return v; };
for (let i = 0; i < T.rooms.length; i++) { const nome = T.rooms[i].name; if (!nome || !re.test(`${T.rooms[i].chapter}:${nome}`) || /Vinte Passos/.test(nome)) continue;
  for (const est of ['fechada', 'aberta']) { const ch = `${nome}|${est}`; if (D[ch]) continue; const t1 = Date.now();
    if (est === 'aberta') M.skipRoom(i); M.goto(i); await anda(est === 'aberta' ? 130 : 40); memo.clear(); const pts = window.__chao(i, est === 'aberta' ? +passo : passo * 1.5); const o = [];
    for (const [x, z, f] of pts) for (let k = 0; k < +NY; k++) { M.placeIn(i, x, z, (k * 2 * Math.PI) / NY, -0.02, f); W.quadro(); W.quadro(); G.quem = []; W.quadro(); const L = G.quem; G.quem = null; const w = M.where(i); if (Math.hypot(w.x - x, w.z - z) > 1.2) continue;
      const px = olha(L); const S = {}; L.forEach((q, j) => { const s = (S[sala(q[0])] ??= [0, 0, 0, 0, 0]); s[0] += q[2]; s[1] += q[3]; s[2] += px[j]; if (!px[j]) { s[3] += q[2]; s[4] += q[3]; } }); o.push([x, z, f, k, M.state().room, G.mundo[0], G.mundo[1], S]); }
    D[ch] = { i, o }; writeFileSync(saida, JSON.stringify(D)); console.log(ch, o.length, Math.round((Date.now() - t1) / 1000) + 's'); } }
console.log('fim'); process.exit(0);
