// Lutas simuladas para medir o equilíbrio: node tools/simula.mjs
import { veste } from './veste.mjs'; import * as R from '../src/regras.js';
const TIMES = Object.values(R.TIMES).map((t) => t.ids), M = Object.keys(R.MATO).slice(0, 6), NOG = Object.keys(R.MATO).slice(6, 12), FUN = ['galhardo', 'quebranoz', 'galhardo', 'quebranoz', 'galhardo', 'quebranoz', 'galhim', 'caranoz', 'bicatoco'], RAI = ['morcefolha', 'quebranoz', 'galhardo', 'morcefolha', 'quebranoz', 'besolume', 'tiritico', 'toupinza', 'tiritico'], MAT = ['esquilo', 'coruja', 'lebre', 'toupeira', 'folhipe', 'morcefolha'], BRE = ['axolume', 'lodim', 'taboruga', 'libelim', 'sapolume', 'jacandil', 'brejardo', 'quebralodo'], TOR = ['caramparina', 'escafolume', 'jacandeia', 'caramparina', 'medulume', 'sapolume', 'jacandil', 'morcenoite'], um = (a) => a[Math.floor(Math.random() * a.length)];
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
// quem PENSA: para cada ação possível (inclusive proteger), imagina alguns desfechos e fica com a melhor
const copia = (L) => ({ ...L, eventos: [], itens: { ...L.itens }, sorte: Math.random, u: L.u.map((u) => ({ ...u, ef: { ...u.ef }, plano: u.plano && { ...u.plano } })) });
const valor = (L) => { const s = (n) => R.vivos(L, n).reduce((a, u) => a + 0.35 + u.vida / u.max, 0); return L.fim === 'venceu' ? 6 + s(true) : L.fim === 'perdeu' ? -6 : s(true) - s(false); };
function pensa(L, u) {
  const acoes = [{ tipo: 'defender' }]; for (const id of u.golpes) if (R.podeUsar(u, id)) { const a = R.alvosDe(L, u, id); if (a) for (const b of a) acoes.push({ tipo: 'golpe', id, alvo: b.k }); else acoes.push({ tipo: 'golpe', id }); }
  let m = null; for (const ac of acoes) { let v = 0; for (let k = 0; k < 5; k++) { const c = copia(L); R.age(c, ac); for (let n = 0; n < 14 && !c.fim; n++) { const w = R.vez(c); if (w.nosso) R.age(c, escolhe(c, w, 'bem')); else R.ageMato(c); } v += valor(c); } if (!m || v > m[0]) m = [v, ac]; } return m[1];
}
const JEITO = { vitral: [4], cobalto: [1, 3], trisco: [3, 4], telhinho: [2, 0], capim: [0, 4], nuvelo: [4, 2], bolota: [1, 0], lumari: [4], tamico: [1, 4] };
// o que um time costuma ter em cada altura da viagem (`sem` na linha de comando: ninguém usa nada)
const SEM = process.argv.includes('sem');
const feito = (id, nv, modo) => { const f = R.novoParceiro(id, nv); for (let i = 1; i < nv; i++) f.treino[modo !== 'acaso' ? JEITO[id][i % JEITO[id].length] : Math.floor(Math.random() * 5)]++; f.lutas = nv * 2; f.laco = 45; f.cansou = 2; if (nv >= R.NV_EVOLUI) { const k = R.evolui(f); f.formas[k].nivel = R.nivelTipico(nv); } if (!SEM) f.equip = veste(id, nv); return f; };
export const joga = (time, grupo, modo) => { const L = R.criaLuta(time, grupo); let n = 0; while (!L.fim && n++ < 400) { const u = R.vez(L); if (u.nosso) R.age(L, modo === 'pensa' ? pensa(L, u) : escolhe(L, u, modo)); else R.ageMato(L); } return { L, n, fim: L.fim }; };

// AFINA: acha, por tentativa, quanto os números dos adversários crescem em cada nível para quem SÓ BATE FORTE vencer a proporção pedida (quem pensa fica bem acima: simula.mjs). Uso: node tools/afina.mjs [1|2|3|4]
const ALVO = { 1: 99, 3: 96, 4: 90, 6: 83, 8: 78, 9: 76, 11: 72, 13: 69, 14: 66, 16: 62, 18: 58, 20: 57, 22: 55, 24: 54 }, NOMES = Object.keys(R.TIMES), parte = process.argv[2];
const taxa = (nv, g, modo, N) => { let v = 0; for (const t of NOMES) for (let i = 0; i < N; i++) v += joga(R.TIMES[t].ids.map((id) => feito(id, nv, modo)), g(t), modo).fim === 'venceu'; return (v / N / NOMES.length) * 100; };
const acha = (a, b, f, alvo, n = 9) => { for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (f(m) > alvo) a = m; else b = m; } return +((a + b) / 2).toFixed(2); };
const tab = []; for (const [nv, alvo] of Object.entries(ALVO).map(([a, b]) => [+a, b])) { if (parte === '4' || (parte === '3' ? nv < 17 : parte === '2' ? nv < 13 || nv > 16 : parte === '1' && nv > 11)) continue; const pool = nv > 21 ? TOR : nv > 16 ? BRE : nv > 13 ? RAI : nv > 11 ? FUN : nv > 9 ? NOG : nv > 6 ? MAT : M; const k = acha(0.8, 6, (m) => { globalThis.TABELA_ = [[1, m], [99, m]]; return taxa(nv, () => [0, 1, 2].map((q) => ({ id: um(pool), nivel: Math.max(1, nv - (q === 2 ? 1 : 0)) })), 'bem', 130); }, alvo); tab.push([nv, k]); }
if (parte === '4') for (const [nome, nv, g, alvo] of [['miudo', 25, [['medulume', 25], ['miudo', 25], ['medulume', 25]], 42], ['nanquim', 40, [['medulume', 40], ['nanquim', 40], ['medulume', 40]], 22]]) { const k = acha(0.4, 2.4, (m) => { delete globalThis.TABELA_; globalThis.CHEFE_ = m; return taxa(nv, () => g.map(([id, nivel]) => ({ id, nivel })), 'bem', 110); }, alvo); delete globalThis.CHEFE_; console.log('CHEFE', nome, k); }
if (parte !== '1' && parte !== '3' && parte !== '4') { const k = acha(0.4, 2, (m) => { delete globalThis.TABELA_; globalThis.CHEFE_ = m; return taxa(16, () => [['tiritico', 17], ['tiritao', 17], ['tiritico', 16]].map(([id, nivel]) => ({ id, nivel })), 'bem', 130); }, 48); delete globalThis.CHEFE_; console.log('CHEFE (vezes a tabela; ponha em MATO.tiritao.k)', k); }
console.log('TABELA', JSON.stringify(tab)); delete globalThis.TABELA_;
if (!parte || parte === '1') { const r = {}; for (const t of NOMES) { const dele = R.CONTRA[t]; r[dele] = acha(0.6, 3, (m) => { globalThis.RIVAL_ = { ofensivo: 1, defensivo: 1, equilibrado: 1, [dele]: m }; let v = 0; for (let i = 0; i < 200; i++) v += joga(R.TIMES[t].ids.map((id) => feito(id, 5, 'bem')), R.TIMES[dele].ids.map((id) => ({ id, nivel: 5, rival: true })), 'bem').fim === 'venceu'; return v / 2; }, 55); } console.log('RIVAL', JSON.stringify(r)); }
