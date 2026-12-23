// VARREDURA: arremessos de verdade (tecla Espaço, mira com erro) em cada casa, de pontos de pé ao acaso a várias distâncias. node varre.mjs <ir> <face> <rótulo> [n por casa]
import { abre, rnd, OUT } from './lib.mjs';
import { appendFileSync } from 'node:fs';
const [, , ir, FACE = '4', rot = 'antes', NP = '4', so = ''] = process.argv;
const ANDARES = { nave: [0, 4.5, 2], debaixodotemplo: [2, 0], patiopartido: [1, 0], entulho: [2, 0], verde: [0, 1], porcimadascasas: [0, 1], osqueficaram: [0], pedramaisvelha: [0], portasiguais: [0], pedrasolta: [0], obraparada: [0], colunasdeitadas: [0], ceupequeno: [0], embaixodorio: [0] }[ir];
const RAIO = +(process.env.RAIO ?? 7);
const P = await abre(ir); const { page, ev, R, st, T, olha, face, quadros, jogo, espera, mao } = P;
const f = +FACE;
if (rot === 'antes') await ev(() => { globalThis.__miraAntiga = true; });
await face(f);
// as casas (o ponto, ao vivo) e os encaixes da face
const alvos = await ev(async ([i, f]) => {
  if (f === 4) { const { trocaAlvos } = await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/engine/troca.ts'))); return trocaAlvos(i).filter((c) => !c.nunca).map((c) => ({ id: c.id, p: c.ponto.toArray(), esp: c.especie })); }
  return window.__mdd.painel().todos(i).filter((q) => q[3] === f && q[4]).map((q, k) => ({ id: `s${k}`, p: window.__mdd.worldToLocal(i, q[0], q[1], q[2]), esp: 'encaixe' }));
}, [R, f]);
const lista = alvos.filter((a) => !so || so.split(',').includes(a.id));
console.log(ir, 'face', f, rot, 'alvos', lista.length);
// pontos de pé: grade de 0,5 m nos andares, livres dos retângulos
const pts = await ev(([i, ys, alvos, RA]) => {
  const D = window.__mdd, fp = D.footprints()[i], out = [], ini = D.state(); const s0 = [ini.x, ini.z, D.yaw(), ini.y];
  for (const y of ys) for (let x = fp.x0 + 0.4; x < fp.x1 - 0.3; x += 0.5) for (let z = fp.z0 + 0.4; z < fp.z1 - 0.3; z += 0.5) {
    if (!alvos.some((a) => Math.hypot(a.p[0] - x, a.p[2] - z) < RA)) continue;
    D.placeIn(i, x, z, 0, 0, y); D.placeIn(i, x, z, 0, 0); const h = D.feet(); if (Math.abs(h - y) > 0.45) continue;
    const s = D.state(); if (D.rectsNear(s.x, s.z, 0.32).some((r) => { const q = r.local ? r.local : r.mundo; const top = q[4], base = q[5]; return !(top !== null && top !== undefined && h >= top - 0.3) && !(base !== null && base !== undefined && h < base - 0.5); })) continue;
    out.push([+x.toFixed(2), +z.toFixed(2), +h.toFixed(2)]);
  }
  D.place(s0[0], s0[1], s0[2], 0, s0[3]);
  return out;
}, [R, ANDARES, lista, RAIO]);
console.log('pontos de pé', pts.length);
const S = { tiros: 0, ok: 0, cai: 0, viz: 0, semima: 0, porCasa: {} };
const FAIXAS = [[1.2, 3], [3, 4.5], [4.5, 5.8], [5.8, RAIO]];
for (const a of lista) {
  const c = (S.porCasa[a.id] = { ok: 0, cai: [], viz: [], sem: 0 });
  let feitos = 0;
  for (let k = 0; k < +NP; k++) {
    const [d0, d1] = FAIXAS[k % 4]; let achou = false;
    const cand = pts.filter((p) => { const d = Math.hypot(a.p[0] - p[0], a.p[1] - p[2] - 1.6, a.p[2] - p[1]); return d >= d0 && d < d1; });
    for (let t = 0; t < 7 && cand.length && !achou; t++) {
      const q = cand.splice(Math.floor(rnd() * cand.length), 1)[0]; if (!q) break;
      await ev(([i, q]) => window.__mdd.placeIn(i, q[0], q[1], 0, 0, q[2]), [R, q]); await quadros(1);
      if (f === 4) { await quadros(2); a.p = await ev(async ([i, id]) => { const { trocaAlvos } = await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/engine/troca.ts'))); return trocaAlvos(i).find((c) => c.id === id).ponto.toArray(); }, [R, a.id]); } // (o ponto muda com o andar)
      await olha(a.p, 2.5); await jogo(0.12);
      const m = await ev((i) => { const g = window.__mdd.painel().magnet; return g ? window.__mdd.worldToLocal(i, g[0], g[1], g[2]) : null; }, R);
      if (!m) continue; // (tapada, ou outra coisa na frente: o jogador não teria a mira)
      const perto = lista.concat(alvos).reduce((b, x) => { const d = Math.hypot(x.p[0] - m[0], x.p[1] - m[1], x.p[2] - m[2]); return d < b.d ? { d, id: x.id } : b; }, { d: 9, id: '?' });
      achou = true;
      const pr = await ev(() => { const l = window.__mdd.inv().prompt; return l ? (l.pt ?? l) : null; });
      if (pr) { c.sem++; break; } // (o painel ou a argola pegam a tecla)
      await ev(() => { window.__J.die = []; }); await page.keyboard.press(' ');
      await espera(() => window.__mdd.state().dieState !== 'hand', null, 4000);
      await espera(() => ['hand', 'rest'].includes(window.__mdd.state().dieState), null, 40000); await quadros(1);
      const s = await st(); const mk = (await T())?.marca?.casa ?? null;
      const dmin = await ev((p) => Math.min(9, ...window.__J.die.map((d) => Math.hypot(d[0] - p[0], d[1] - p[1], d[2] - p[2]))), a.p);
      S.tiros++; feitos++;
      const d3 = Math.hypot(a.p[0] - q[0], a.p[1] - q[2] - 1.6, a.p[2] - q[1]).toFixed(1);
      const bom = f === 4 ? mk === a.id : Math.hypot(s.die[0] - a.p[0], s.die[1] - a.p[1], s.die[2] - a.p[2]) < 0.5 || dmin < 0.45;
      const PH = { 2: [6.5, 30], 3: [8.5, 16], 4: [10, 14] }[f]; const hx = Math.hypot(a.p[0] - q[0], a.p[2] - q[1]) - 0.55, hy = a.p[1] - (q[2] + 1.34 + 0.6 * (a.p[1] - q[2] - 1.6) / +d3);
      const falta = PH[1] * (hy + Math.hypot(hx, hy)) > PH[0] * PH[0]; // (a força da face não chega lá)
      if (falta) { S.fora = (S.fora ?? 0) + 1; }
      const info = `${falta ? 'ALCANCE ' : ''}(${q}) ${d3}m dmin ${dmin.toFixed(1)}${s.dieState === 'rest' ? ' parou ' + s.die : ''}`;
      if (bom) { S.ok++; c.ok++; } else if (perto.id !== a.id || (mk && mk !== a.id)) { S.viz++; c.viz.push(`${mk ?? perto.id} ${info}`); } else { S.cai++; c.cai.push(info); }
      if (s.dieState !== 'hand') { await ev(() => window.__mdd.interact === 0); await page.keyboard.press('e'); if (!(await espera(() => window.__mdd.state().dieState === 'hand', null, 20000))) console.log('  !! dado não voltou'); }
      if (mk) await ev(() => window.__mdd.trocaRecolher());
      const rec = await ev(() => window.__mdd.recusas().n); if (rec !== (S.rec ?? 0)) { S.rec = rec; await jogo(3); await face(f); }
    }
    if (!achou) c.sem++;
  }
  console.log(`  ${a.id} [${a.p.map((v) => v.toFixed(1))}] ok ${c.ok} | cai antes: ${c.cai.join(' ; ') || '-'} | vizinho: ${c.viz.join(' ; ') || '-'} | sem ímã/painel ${c.sem}`);
}
const r = `${ir}${so ? ' [' + so + ']' : ''} face ${f} ${rot}: tiros ${S.tiros}, ok ${S.ok}, cai antes ${S.cai}, vizinho ${S.viz}, tiros além do alcance ${S.fora ?? 0}, recusas ${S.rec ?? 0}`;
console.log('RESUMO', r, P.erros.slice(0, 2)); appendFileSync(`${OUT}/varre.txt`, r + '\n');
await P.browser.close();
