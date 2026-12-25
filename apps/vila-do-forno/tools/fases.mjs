// A fase dos adversários acompanha o lugar? Lê todos os grupos de src/mundo.js e confere com FASES (src/regras.js): nada de inicial em lugar avançado. Uso: node tools/fases.mjs
import fs from 'node:fs'; import * as R from '../src/regras.js';
const s = fs.readFileSync(new URL('../src/mundo.js', import.meta.url), 'utf8'), DE_LA = eval(s.match(/DE_LA = (\[[^\]]*\])/)[1]), N = ['inicial', '1ª evolução', '2ª evolução', '3ª evolução']; let ruim = 0, n = 0;
for (const [, nome, a, b, q] of s.matchAll(/nome: '(\w+)', nv: \[(\d+), (\d+)\], quem: (\[[^\]]*\])/g)) {
  const quem = new Function('DE_LA', 'return ' + q)(DE_LA), f = quem.map(R.faseDe), dito = [];
  for (const nv of [+a, +b]) { const [, pode, max] = R.FASES.find((x) => nv <= x[0]); if (f.some((x) => !pode.includes(x))) dito.push(`nível ${nv} não pode ter ${[...new Set(f.filter((x) => !pode.includes(x)))].map((x) => N[x]).join(' nem ')}`); if (pode.length > 1 && f.filter((x) => x === pode[0]).length / f.length > max + 1e-9) dito.push(`nível ${nv}: ${N[pode[0]]} demais`); }
  n++; if (dito.length) ruim++; console.log(dito.length ? 'RUIM' : 'ok  ', nome.padEnd(9), `nv ${a}–${b}`.padEnd(10), N.map((x, i) => [x, f.filter((y) => y === i).length]).filter((x) => x[1]).map((x) => `${x[0]} ${Math.round((100 * x[1]) / f.length)}%`).join(' · '), dito.join('; '));
}
console.log(`${n} trechos, ${ruim} fora da regra`); if (ruim || n < 10) process.exit(1);
