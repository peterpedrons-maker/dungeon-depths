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
// as metas de cada trecho (SISTEMA.md): [quem PENSA, quem SÓ BATE FORTE, quem aperta QUALQUER BOTÃO]. A estratégia é o coração: a distância entre pensar e só bater forte tem de crescer. Time descansado e no nível do lugar
const META = [['campo', 1, [98, 100], [95, 100], [85, 100]], ['campo', 3, [96, 100], [88, 100], [70, 100]], ['barreiro', 4, [94, 100], [80, 97], [45, 85]], ['barreiro', 6, [92, 100], [70, 92], [40, 80]], ['mata', 8, [92, 100], [65, 92], [40, 80]], ['mata', 9, [90, 100], [62, 88], [40, 80]], ['trilha', 11, [88, 100], [58, 86], [35, 78]], ['mata funda', 13, [86, 100], [52, 82], [30, 75]], ['Raízes', 14, [86, 100], [50, 80], [30, 72]], ['Raízes', 16, [84, 100], [46, 78], [28, 72]], ['Brejo', 18, [84, 100], [44, 76], [24, 70]], ['Brejo', 20, [84, 100], [42, 76], [22, 70]], ['Candeia', 21, [84, 100], [40, 74], [20, 68]], ['Torre', 22, [84, 100], [40, 74], [20, 66]], ['Torre', 24, [82, 100], [38, 74], [18, 66]]];
let ruim = 0, fora = 0; const NOMES = Object.keys(R.TIMES), dentro = (v, [a, b]) => { const ok = v >= a && v <= b; if (!ok) fora++; return `${v.toFixed(0).padStart(3)}%${ok ? ' ' : '!'}`; };
const mede = (nv, grupo, modo, N) => { let v = 0, n = 0, sobra = 0; const por = NOMES.map((t) => { let q = 0; for (let i = 0; i < N; i++) { const r = joga(R.TIMES[t].ids.map((id) => feito(id, nv, modo)), grupo(t), modo); q += r.fim === 'venceu'; n += r.n; if (!r.fim) ruim++; sobra += r.L.u.slice(0, 3).reduce((s, u) => s + u.vida / u.max, 0) / 3; } v += q; return ((100 * q) / N).toFixed(0); }); return { v: (100 * v) / N / 3, n: n / N / 3, sobra: (100 * sobra) / N / 3, por: por.join('/') }; };
const linha = (nome, nv, g, mp, mb, ma) => { const p = mede(nv, g, 'pensa', 26), b = mede(nv, g, 'bem', 250), a = mede(nv, g, 'acaso', 250); console.log(`${nome.padEnd(11)} nv ${String(nv).padStart(2)} · pensa ${dentro(p.v, mp)} (${p.por}; sobra ${p.sobra.toFixed(0)}% da vida; ${p.n.toFixed(0)} vezes) · só bate forte ${dentro(b.v, mb)} (${b.por}; ${b.n.toFixed(0)} vezes) · qualquer botão ${dentro(a.v, ma)} (${a.por})`); };
console.log('vitórias por time: ' + NOMES.join('/')); const parte = process.argv[2]; // `node simula.mjs 1`, `2`, `3` e `4` dividem o trabalho, para rodar ao mesmo tempo
const tudo = [...META.map(([lugar, nv, ...m]) => () => linha(lugar, nv, () => [0, 1, 2].map((k) => ({ id: um(nv > 21 ? TOR : nv > 16 ? BRE : nv > 13 ? RAI : nv > 11 ? FUN : nv > 9 ? NOG : nv > 6 ? MAT : M), nivel: Math.max(1, nv - (k === 2 ? 1 : 0)) })), ...m)),
  ...[5, 7].map((nv) => () => linha('MASCARADO', nv, (t) => R.TIMES[R.CONTRA[t]].ids.map((id) => ({ id, nivel: nv, rival: true })), [80, 100], [25, 78], [0, 45])),
  ...[16, 17].map((nv) => () => linha('TIRITÃO', nv, () => [['tiritico', 17], ['tiritao', 17], ['tiritico', 16]].map(([id, nivel]) => ({ id, nivel })), nv < 17 ? [70, 100] : [84, 100], [25, 74], [5, 66])),
  ...[24, 25].map((nv) => () => linha('AFOGADO', nv, () => [['medulume', 25], ['miudo', 25], ['medulume', 25]].map(([id, nivel]) => ({ id, nivel })), nv < 25 ? [66, 100] : [80, 100], [15, 68], [2, 64])),
  ...[25, 40].map((nv) => () => linha('NANQUIM', nv, () => [['medulume', 40], ['nanquim', 40], ['medulume', 40]].map(([id, nivel]) => ({ id, nivel })), nv < 40 ? [0, 12] : [35, 95], nv < 40 ? [0, 2] : [0, 45], [0, 30]))]; // no 16, um nível abaixo do recomendado, é para doer
tudo.forEach((f, i) => { if (!parte || i % 4 === parte - 1) f(); });
if (!parte || parte === '1') { const f = R.novoParceiro('telhinho', 1); let n = 0; const p = []; while (f.nivel < 18) { const nv = f.nivel, L = { u: [0, 1, 2].map(() => ({ nivel: nv })) }; R.ganha(f, R.premio(L).xp); n++; if (f.nivel !== nv) p.push(`${f.nivel}: ${n}`); } console.log('lutas até cada nível →', p.join(' · ')); }
console.log(`fora da meta: ${fora} · lutas que não acabam: ${ruim}`); if (ruim || fora) process.exit(1);
