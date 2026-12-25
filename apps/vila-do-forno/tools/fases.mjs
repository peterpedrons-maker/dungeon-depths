// As criaturas estão bem distribuídas? Lê os grupos de src/mundo.js e confere com FASES (src/regras.js). Quem evolui segue a janela do lugar (nada de inicial em lugar avançado); quem tem uma forma só pode morar em
// qualquer lugar, mas de fase abaixo da janela é no máximo um terço do grupo. E: do nível 7 em diante, duas fases ou mais por lugar; a força não vem da fase; toda criatura deixa uma peça, e a das variantes não se vende. Uso: node tools/fases.mjs
import fs from 'node:fs'; import * as R from '../src/regras.js';
const s = fs.readFileSync(new URL('../src/mundo.js', import.meta.url), 'utf8'), DE_LA = eval(s.match(/DE_LA = (\[[^\]]*\])/)[1]), N = ['inicial', '1ª', '2ª', '3ª']; let ruim = 0, n = 0; const usados = new Set(['tiritao', 'miudo', 'nanquim']); // os chefes não andam nos grupos
for (const [, nome, a, b, q] of s.matchAll(/nome: '(\w+)', nv: \[(\d+), (\d+)\], quem: (\[[^\]]*\])/g)) {
  const quem = new Function('DE_LA', 'return ' + q)(DE_LA), linha = quem.filter((id) => !R.MATO[id].unica).map(R.faseDe), f = quem.map(R.faseDe), dito = []; quem.forEach((id) => usados.add(id));
  for (const nv of [+a, +b]) {
    const [, pode, max] = R.FASES.find((x) => nv <= x[0]), fora = linha.filter((x) => !pode.includes(x)); if (fora.length) dito.push(`nível ${nv} não pode ter ${[...new Set(fora)].map((x) => N[x]).join(' nem ')} de quem evolui`);
    if (pode.length > 1 && linha.filter((x) => x === pode[0]).length / quem.length > max + 1e-9) dito.push(`nível ${nv}: ${N[pode[0]]} demais`); if (quem.filter((id) => R.MATO[id].unica && R.faseDe(id) < pode[0]).length / quem.length > 1 / 3 + 1e-9) dito.push(`nível ${nv}: forma única atrasada demais`);
  }
  if (+b >= 7 && !['breu', 'guarda'].includes(nome) && new Set(f).size < 2) dito.push('todo mundo da mesma fase'); n++; if (dito.length) ruim++;
  console.log(dito.length ? 'RUIM' : 'ok  ', nome.padEnd(9), `nv ${a}–${b}`.padEnd(10), N.map((x, i) => [x, f.filter((y) => y === i).length]).filter((x) => x[1]).map((x) => `${x[0]} ${Math.round((100 * x[1]) / f.length)}%`).join(' · '), `· uma forma só ${quem.filter((id) => R.MATO[id].unica).length}/${quem.length}`, dito.join('; '));
}
const erra = (t) => { ruim++; console.log('RUIM', t); }, M = Object.entries(R.MATO);
for (const [id, m] of M) { if (!usados.has(id)) erra(`${id} não mora em lugar nenhum`); if (m.chefe) continue; if (!R.EQUIPOS[m.deixa]) erra(`${id} não deixa nada`); if (m.de && !['ambar', 'chumbo'].includes(m.deixa) && R.EQUIPOS[m.deixa].preco) erra(`${id}: a peça da variante está à venda`); if (m.fase > 1 && m.porte > 1.1) erra(`${id}: forte demais só por ser de fase alta`); }
for (const [id, x] of Object.entries(R.EQUIPOS)) if (!x.preco && !M.some(([, m]) => m.deixa === id) && !s.includes(`'${id}'`) && !s.includes(`equip.${id}`)) erra(`${x.nome} não se acha em lugar nenhum`);
console.log(`${n} trechos, ${M.length} criaturas, ${ruim} fora da regra`); if (ruim || n < 10) process.exit(1);
