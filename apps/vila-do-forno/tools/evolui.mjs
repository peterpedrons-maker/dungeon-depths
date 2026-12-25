// Confere a evolução com os números do jogo: o caminho óbvio é óbvio? toda forma é alcançável? Uso: node tools/evolui.mjs
import * as R from '../src/regras.js';
let ruim = 0; const erro = (t) => { ruim++; console.log('  ✗', t); }, N = R.NV_EVOLUI - 1; // um treino por nível
const quem = {}; for (const [id, d] of Object.entries(R.PARCEIROS)) { if (d.caminhos.length !== 4 || new Set(d.caminhos).size !== 4) erro(id + ' não tem quatro caminhos'); for (const c of d.caminhos) (quem[c] ??= []).push(id); }
for (const [f, x] of Object.entries(R.FORMAS)) if (x.fase === 2) { if (x.de.length !== 3 || x.de.some((d) => !R.FORMAS[d] || R.FORMAS[d].fase)) erro(`${f}: tem de receber três das primeiras`); } else if ((quem[f] ?? []).length !== 4) erro(`${f} recebe ${(quem[f] ?? []).length} iniciais`);
const faz = (id, treino, e = {}) => Object.assign(R.novoParceiro(id, R.NV_EVOLUI), { treino, lutas: 15, laco: 50, cansou: 3 }, e);
const jeito = { vitral: [4], cobalto: [1, 3], trisco: [3], telhinho: [2], capim: [0], nuvelo: [4, 2], bolota: [1], lumari: [4], tamico: [1, 4] }; // o treino que combina com cada um
for (const [id, d] of Object.entries(R.PARCEIROS)) {
  const t = [0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) t[jeito[id][i % jeito[id].length]]++; const v = R.viraria(faz(id, t)); if (v !== d.caminhos[0]) erro(`${id}: treino natural vira ${v}`);
  // todos os treinos possíveis (330) com um jeito de jogar comum, mais ou menos cuidadoso
  const c = {}; let n = 0; for (let a = 0; a <= N; a++) for (let b = 0; a + b <= N; b++) for (let e = 0; a + b + e <= N; e++) for (let g = 0; a + b + e + g <= N; g++) for (const [lutas, laco, cansou] of [[15, 50, 3], [13, 30, 6], [16, 70, 1], [10, 40, 4]]) { const v2 = R.viraria(faz(id, [a, b, e, g, N - a - b - e - g], { lutas, laco, cansou })); c[v2] = (c[v2] ?? 0) + 1; n++; }
  const pc = d.caminhos.map((x) => Math.round((100 * (c[x] ?? 0)) / n)); if (Math.min(...pc) < 4) erro(`${id}: um caminho quase impossível`); if (pc[0] > 70) erro(`${id}: o óbvio engole os outros`);
  console.log(d.nome.padEnd(9), d.caminhos.map((x, i) => `${R.FORMAS[x].nome} ${pc[i]}%`).join(' · '));
}
// ── as segundas ── cada primeira leva a duas, e um time comum, no nível 22 a 26, consegue uma sem ter treinado de propósito para ela?
for (const d of Object.keys(R.FORMAS).filter((k) => !R.FORMAS[k].fase)) { const n = Object.values(R.FORMAS).filter((x) => x.de?.includes(d)).length; if (n !== 2) erro(`${d} leva a ${n} segundas`); }
for (const [id, d] of Object.entries(R.PARCEIROS)) { const v = []; for (const nv of [20, 22, 24, 26, 28]) { const f = R.novoParceiro(id, nv); for (let i = 1; i < nv; i++) f.treino[jeito[id].concat(jeito[id], [0, 2, 4])[i % (jeito[id].length * 2 + 3)]]++, i === R.NV_EVOLUI - 1 && (Object.assign(f, { lutas: 15, laco: 50, cansou: 2 }), R.evolui(f)); f.lutas = nv * 2 + 4; f.laco = 75; f.cansou = 3;  f.formas[f.forma].nivel = R.nivelTipico(nv); v.push(`${nv}: ${R.abertas(f).filter((x) => R.FORMAS[x].fase).map((x) => R.FORMAS[x].nome).join('+') || '—'}`); if (nv === 28 && v.at(-1).endsWith('—')) erro(`${id}: nenhuma segunda até o 28`); if (nv === 20 && !v.at(-1).endsWith('—')) erro(`${id}: segunda cedo demais`); } console.log(d.nome.padEnd(9), v.join(' · ')); }
// ── o plano dos 100 (BICHOS.md): soma e alcance ── broto 24 → 1ª 36 → 2ª 24 → 3ª 6, mais 6 guardiões e 4 segredos
{ const por = [4, 6, 4, 1, 1], total = por.reduce((a, b) => a + b) * 6 + 4; if (total !== 100) erro('o total não dá 100');
  const E = 6, um = {}, dois = {}, tres = {}, poe = (o, k, v) => (o[k] ??= new Set()).add(v); // um esboço das ligações: cada broto tem 4 caminhos, cada 1ª evolução tem 3, cada 2ª tem 2
  const bro = []; for (let e = 0; e < E; e++) for (let i = 0; i < 4; i++) { const c = [[e, i], [e, 4 + (i % 2)], [(e + 1) % E, i], [(e + 2) % E, (i + 2) % 6]].map(String); bro.push([`${e},${i}`, c]); c.forEach((x) => poe(um, x, `${e},${i}`)); }
  const m1 = (x) => { const [e, j] = x.split(',').map(Number); return [[e, j % 4], [e, (j + 1) % 4], [(e + 1) % E, (j + 2) % 4]].map(String); }, m2 = (x) => { const e = Number(x.split(',')[0]); return [e, (e + 3) % E]; };
  const alcance = bro.map(([b, c]) => { const a = new Set(c.flatMap(m1)), l = new Set([...a].flatMap(m2)); a.forEach((x) => poe(dois, x, b)); l.forEach((x) => poe(tres, x, b)); return [c.length, a.size, l.size]; }), faixa = (v) => `${Math.min(...v)} a ${Math.max(...v)}`, tam = (o) => faixa(Object.values(o).map((x) => x.size));
  if (Object.keys(um).length !== 36 || Object.keys(dois).length !== 24 || Object.keys(tres).length !== 6) erro('há forma sem entrada');
  console.log(`plano: ${total} Feitos · cada broto alcança 4 na 1ª, ${faixa(alcance.map((a) => a[1]))} na 2ª e ${faixa(alcance.map((a) => a[2]))} na 3ª · cada forma recebe ${tam(um)} brotos na 1ª, ${tam(dois)} na 2ª e ${tam(tres)} na 3ª`); }
console.log(ruim ? `${ruim} problema(s)` : 'tudo certo'); process.exit(ruim ? 1 : 0);
