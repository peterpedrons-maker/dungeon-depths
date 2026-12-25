import { abre, desenha, visiveis, GEO } from '../../tools/cartas_modelo.mjs';
import { passagens, regiao } from '../../src/scene/cartasRegra.js';
import { readFileSync } from 'node:fs';
const J = JSON.parse(readFileSync(process.argv[2], 'utf8').split('\n').find((x) => x.startsWith('{')));
const r = abre(J, `f0,${J.de}`, (s) => s.startsWith(`f${J.K},`), { semEco: true, G: { ...GEO, sempre: 'andar' } });
const fim = r.fins.sort((a, b) => r.N[a].d - r.N[b].d)[0]; const cam = []; for (let n = fim; ; ) { cam.unshift(n); if (!r.N[n].d) break; n = r.N[n].de.find(([p]) => r.N[p].d === r.N[n].d - 1)[0]; }
let ant = null;
for (const n of cam) { const { o } = r.N[n]; const f = [o.D, o.E, o.W].filter(Boolean); const R = [...regiao(passagens(J, o.L, f), o.s)];
  if (ant !== null) console.log('>>', r.N[n].de.find(([p]) => p === ant)[1]);
  console.log(desenha(J, o.L)); console.log('fora', f.join(), '| anda em', R.sort().join(' '), '| ve', [...new Set(R.flatMap((s) => visiveis(J, o.L, f, s).map((x) => 'l' + x.join('')))) ].sort().join(' ')); ant = n; }
