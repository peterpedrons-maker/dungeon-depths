// Lutas simuladas para medir o equilíbrio: node tools/simula.mjs
import * as R from '../src/regras.js';
const TIMES = Object.values(R.TIMES).map((t) => t.ids), M = Object.keys(R.MATO).slice(0, 6), NOG = Object.keys(R.MATO).slice(6, 12), RAI = ['tiritico', 'besolume', 'morcefolha', 'caranoz', 'sapumelo', 'quebranoz'], um = (a) => a[Math.floor(Math.random() * a.length)];
function escolhe(L, u, modo) {
  const gs = u.golpes.filter((g) => R.podeUsar(u, g)), dele = R.vivos(L, false), meus = R.vivos(L, true);
  if (modo === 'simples') return { tipo: 'golpe', id: u.golpes[0], alvo: dele[0].k };
  if (modo === 'acaso') { const id = um(gs), a = R.alvosDe(L, u, id); return { tipo: 'golpe', id, alvo: a && um(a).k }; }
  let m = null; const poe = (v, a) => { if (!m || v > m[0]) m = [v, a]; };
  for (const id of gs) {
    const x = R.GOLPES[id], c = 1 + x.custo * 0.11;
    if (x.poder) { const vale = (b) => { const d = R.previsto(u, b, id); return Math.min(d, b.vida) * (d >= b.vida ? 1.5 : 1) / x.peso; }; if (x.alvo === 'todos') poe(dele.reduce((s, b) => s + vale(b), 0) / c + (x.efeito ? 4 : 0), { tipo: 'golpe', id }); else for (const b of dele) poe(vale(b) / c + (1 - b.vida / b.max) * 3, { tipo: 'golpe', id, alvo: b.k }); }
    else if (x.cura) { const f = x.alvo === 'time' ? meus : x.alvo === 'si' ? [u] : meus; const v = (b) => Math.min(b.max - b.vida, b.max * x.cura) * (b.vida < b.max * 0.4 ? 1.5 : 0.8); if (x.alvo === 'time') poe(f.reduce((s, b) => s + v(b), 0) / c, { tipo: 'golpe', id }); else for (const b of f) poe(v(b) / c, { tipo: 'golpe', id, alvo: b.k }); }
  }
  return m[1];
}
const JEITO = { vitral: [4], cobalto: [1, 3], trisco: [3, 4], telhinho: [2, 0], capim: [0, 4], nuvelo: [4, 2], bolota: [1, 0], lumari: [4], tamico: [1, 4] };
const feito = (id, nv, modo) => { const f = R.novoParceiro(id, nv); for (let i = 1; i < nv; i++) f.treino[modo === 'bem' ? JEITO[id][i % JEITO[id].length] : Math.floor(Math.random() * 5)]++; f.lutas = nv * 2; f.laco = 45; f.cansou = 2; if (nv >= R.NV_EVOLUI) R.evolui(f); return f; };
export const joga = (time, grupo, modo) => { const L = R.criaLuta(time, grupo); let n = 0; while (!L.fim && n++ < 400) { const u = R.vez(L); if (u.nosso) R.age(L, escolhe(L, u, modo)); else R.ageMato(L); } return { L, n, fim: L.fim }; };
const N = 1500; let ruim = 0;
for (const [nv, ini] of [[1, 1], [2, 2], [4, 4], [6, 6], [8, 8], [4, 6], [1, 4], [9, 10], [11, 11], [13, 13], [14, 14], [16, 16]]) for (const modo of ['bem', 'acaso', 'simples']) {
  let v = 0, t = 0, vida = 0, cai = 0, preso = 0;
  for (let i = 0; i < N; i++) { const time = TIMES[i % TIMES.length].map((id) => feito(id, nv, modo)), r = joga(time, [0, 1, 2].map(() => ({ id: um(ini > 13 ? RAI : ini > 9 ? NOG : M), nivel: ini })), modo); if (r.fim === 'venceu') v++; if (!r.fim) { preso++; if (preso === 1) console.log('PRESA', modo, r.L.u.map((u) => `${u.nome} ${u.vida}/${u.max} f${u.folego}`).join(' · ')); } t += r.n; const ns = r.L.u.slice(0, 3); vida += ns.reduce((s, u) => s + u.vida / u.max, 0) / 3; cai += ns.filter((u) => u.vida <= 0).length; }
  ruim += preso; console.log(`time nv ${nv} × mato nv ${ini} · ${modo.padEnd(7)} vence ${((100 * v) / N).toFixed(0).padStart(3)}% · vezes ${(t / N).toFixed(1)} · vida que sobra ${((100 * vida) / N).toFixed(0)}% · cansados ${(cai / N).toFixed(2)}`);
}
for (const [t, d] of Object.entries(R.TIMES)) console.log(t.padEnd(12), [1, 3, 5, 7, 9].map((nv) => { let v = 0, vida = 0, n = 0, ac = 0; for (let i = 0; i < 700; i++) { const g = () => [0, 1, 2].map(() => ({ id: um(M), nivel: nv })), T = (m) => d.ids.map((k) => feito(k, nv, m)), r = joga(T('bem'), g(), 'bem'); v += r.fim === 'venceu'; n += r.n; vida += r.L.u.slice(0, 3).reduce((s, u) => s + u.vida / u.max, 0) / 3; ac += joga(T('acaso'), g(), 'acaso').fim === 'venceu'; } return `nv${nv} ${(v / 7).toFixed(0)}% (sobra ${(vida / 7).toFixed(0)}%, ${(n / 700).toFixed(0)} vezes; ao acaso ${(ac / 7).toFixed(0)}%)`; }).join(' · '));
{ const f = R.novoParceiro('telhinho', 1); let n = 0; const p = []; while (f.nivel < 8) { const nv = f.nivel, L = { u: [0, 1, 2].map(() => ({ nivel: nv })) }; R.ganha(f, R.premio(L).xp); n++; if (f.nivel !== nv) p.push(`${f.nivel}: ${n}`); } console.log('lutas até cada nível →', p.join(' · ')); }
for (const nv of [14, 15, 16, 17]) for (const modo of ['bem', 'acaso']) { let v = 0, t = 0, ca = 0; for (let i = 0; i < 700; i++) { const time = TIMES[i % TIMES.length].map((id) => feito(id, nv, modo)), r = joga(time, [['tiritico', 17], ['tiritao', 17], ['tiritico', 16]].map(([id, nivel]) => ({ id, nivel })), modo); if (r.fim === 'venceu') v++; if (!r.fim) ruim++; t += r.n; ca += time.filter((f, k) => r.L.u[k].vida <= 0).length; } console.log(`CHEFE Tiritão × time nv ${nv} · ${modo.padEnd(5)} vence ${((100 * v) / 700).toFixed(0)}% · vezes ${(t / 700).toFixed(0)} · cansados ${(ca / 700).toFixed(1)}`); }
if (ruim) { console.error('lutas que não acabam:', ruim); process.exit(1); }
