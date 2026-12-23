// Lutas simuladas para medir o equilíbrio: node tools/simula.mjs
import * as R from '../src/regras.js';
const joga = (nv, ini, modo) => {
  const time = ['telhinho', 'cobalto', 'vitral'].map((i) => R.novoFeito(i, nv)), L = R.criaLuta(time, ini); let t = 0, q = 0, ferv = 0, r;
  while (!L.fim && t++ < 300) {
    if (L.precisaTrocar) { R.age(L, { tipo: 'trocar', i: L.lado.findIndex((o) => !o.fora) }); continue; }
    if (R.vezDe(L) === 'dele') { R.ageInimigo(L); continue; }
    if (modo === 'bem' && R.podeConsertar(L)) { R.age(L, { tipo: 'consertar', certo: true }); continue; }
    if (modo !== 'acaso' && R.podeQueimar(L)) { R.age(L, { tipo: 'queimar' }); q++; }
    const u = R.nosso(L), gs = R.golpesDe(L);
    if (modo === 'acaso') { R.age(L, { tipo: 'golpe', id: gs[Math.floor(Math.random() * gs.length)] }); continue; }
    if (modo === 'bem' && u.vida < u.max * .3 && L.itens.unguento) { R.age(L, { tipo: 'item', id: 'unguento' }); continue; }
    const guarda = gs.find((g) => ['guarda', 'reflexo'].includes(R.GOLPES[g].efeito)); if (modo === 'bem' && L.ini.fervendo && guarda) { R.age(L, { tipo: 'golpe', id: guarda }); ferv++; continue; }
    const melhor = (x) => Math.max(...x.golpes.map((g) => R.GOLPES[g].poder * R.encaixe(R.GOLPES[g].mat, L.ini.mat)));
    if (modo === 'bem' && t < 3) { const b = L.lado.reduce((m, o, i) => (melhor(o) > melhor(L.lado[m]) ? i : m), L.ativo); if (b !== L.ativo) { R.age(L, { tipo: 'trocar', i: b }); continue; } }
    const ok = gs.filter((g) => R.GOLPES[g].poder && !R.vaiRachar(L, g)); const id = ok.sort((a, b) => R.GOLPES[b].poder * R.encaixe(R.GOLPES[b].mat, L.ini.mat) - R.GOLPES[a].poder * R.encaixe(R.GOLPES[a].mat, L.ini.mat))[0];
    R.age(L, { tipo: 'golpe', id: modo === 'simples' ? gs[0] : id });
  }
  return { ganhou: L.fim && L.fim !== 'perdeu', t, q, fora: L.lado.filter((o) => o.fora).length, preso: !L.fim, rachas: time.reduce((s, f) => s + f.rachas, 0) };
};
for (const [nv, ini] of [[5, 'emaranho'], [6, 'toco'], [7, 'chaleirao']]) for (const modo of ['bem', 'forte', 'simples', 'acaso']) {
  const n = 2000, r = Array.from({ length: n }, () => joga(nv, ini, modo)), m = (f) => (r.reduce((s, x) => s + f(x), 0) / n).toFixed(2);
  console.log(`nv${nv} ${ini.padEnd(9)} ${modo.padEnd(7)} vence ${(100 * m((x) => (x.ganhou ? 1 : 0))).toFixed(0).padStart(3)}% · turnos ${m((x) => x.t)} · caídos ${m((x) => x.fora)} · queimas ${m((x) => x.q)} · rachas ${m((x) => x.rachas)} · presas ${m((x) => (x.preso ? 1 : 0))}`);
}
