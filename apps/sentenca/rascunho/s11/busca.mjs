// (rascunho) procura um castelo com saída única e difícil, por mudanças pequenas: node busca.mjs semente segundos K > saida
import { abre, plano, desenha, vivos, ordens, trepa, GEO } from '../../tools/cartas_modelo.mjs';
import { writeFileSync } from 'node:fs';
let [,, sem, seg, K, arq] = process.argv; sem = +sem || 1; seg = +seg || 50; K = +K || 4;
const rnd = () => ((sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0) / 4294967296);
for (let i = 0; i < 9; i++) rnd();
const pick = (a) => a[Math.floor(rnd() * a.length)];
const MX = +(process.env.MX ?? 9000);
// genes: el[k][3] em r x a . ; pisos[k] em: '' (nada), 'E' [1,2], 'D' [2,3], 'ED', 'L' [1,3] ; ledges[k] bits
const T = ['r', 'r', 'r', 'r', 'a', 'x', '.']; const PI = ['', 'E', 'D', 'ED', 'ED', 'L', 'L'];
const novo = () => ({ de: pick([0, 1, 2, 3]), el: Array.from({ length: K }, () => [0, 1, 2].map(() => pick(T))), p: Array.from({ length: K + 1 }, () => pick(PI)), g: Array.from({ length: K + 1 }, () => Math.floor(rnd() * 4)), s: Array.from({ length: K }, () => Math.floor(rnd() * 3)) });
const muda = (g0) => { const g = structuredClone(g0); for (let n = 1 + Math.floor(rnd() * 3); n--; ) { const u = rnd(); if (u < 0.5) g.el[Math.floor(rnd() * K)][Math.floor(rnd() * 3)] = pick(T); else if (u < 0.8) g.p[1 + Math.floor(rnd() * K)] = pick(PI); else if (u < 0.88) g.g[1 + Math.floor(rnd() * K)] = Math.floor(rnd() * 4); else if (u < 0.96) g.s[Math.floor(rnd() * K)] = Math.floor(rnd() * 3); else g.de = pick([0, 1, 2, 3]); } return g; };
const faz = (g) => { const el = g.el.map((x) => [...x]); const lajes = []; const fixos = []; const escadas = []; g.s.forEach((v, k) => { if (v) escadas.push([k, v === 1 ? 0 : 3]); }); const tem = (k, i) => escadas.some(([q, v]) => v === i && (q === k || q + 1 === k));
  for (let k = 1; k <= K; k++) { if (g.g[k] & 1 || k === K || tem(k, 0)) fixos.push([k, 0]); if (g.g[k] & 2 || k === K || tem(k, 3)) fixos.push([k, 3]);
    for (const [q, a, b] of [['E', 1, 2], ['D', 2, 3], ['L', 1, 3]]) if (g.p[k].includes(q) && el[k - 1][a - 1] !== '.' && el[k - 1][b - 1] !== '.') { lajes.push({ k, a, b }); if (q === 'L') el[k - 1][1] = '.'; } }
  return { N: 4, K, el, lajes, fixos, escadas }; };
const escadasPeso = (J) => J.escadas.length * 3;
const avalia = (g) => { const J = faz(g); const r = abre(J, `f0,${g.de}`, (s) => s.startsWith(`f${K},`), { max: MX });
  const Ls = new Set(r.N.map((x) => x.o.L.join('')));
  if (!r.fins.length) { let alto = 0; for (const x of r.N) { const s = x.o.s; const y = s[0] === 'r' ? J.lajes[+s.slice(1)].k : +s.slice(1).split(',')[0]; alto = Math.max(alto, y); } return { nota: -100 + alto * 15 + Math.min(10, Ls.size * 0.05), J }; }
  if (r.cheio) return { nota: -20, J };
  const dm = Math.min(...r.fins.map((n) => r.N[n].d));
  const finais = new Set(r.fins.map((n) => r.N[n].o.L.join('')));
  const vivo = new Set(r.fins); const q = [...r.fins]; while (q.length) for (const [p] of r.N[q.pop()].de) if (!vivo.has(p)) (vivo.add(p), q.push(p));
  // as situações das lajes: quantas ainda têm saída; e quantas vezes elas mudam no caminho mais curto
  const Lv = new Set([...vivo].map((n) => r.N[n].o.L.join('')));
  const f0 = r.fins.find((n) => r.N[n].d === dm); const pl = plano(r.N, f0); let ev = 0, ant = J.lajes.map(() => 0).join(''); for (const [, L] of pl) if (L !== ant) (ev++, (ant = L));
  const ris = J.el.flat().filter((x) => x === 'r').length; const usadas = new Set(pl.filter((x) => x[0].startsWith('risca')).map((x) => x[0])).size;
  const volta = pl.some((x) => x[0].startsWith('cai')) ? 3 : 0; const eco = pl.some((x) => x[0].includes('eco')) ? 4 : 0;
  const ordem = ordens(r, vivo); const tr = trepa(r, J, rnd, 25);
  // e com a mira só no andar em que se está: tem de dar também
  let anda = -99; if (dm > 9) { const q = abre(J, `f0,${g.de}`, (s) => s.startsWith(`f${K},`), { max: MX, G: { ...GEO, sempre: 'andar' } }); if (q.fins.length) anda = Math.min(...q.fins.map((n) => q.N[n].d)); }
  const nota = (anda > 0 ? 12 : 0) + Math.min(dm, 20) * 0.8 + Math.min(ev, 8) * 3 + volta * 2 + eco - Math.log2(ordem) * 2.5 - tr * 25 + Math.min(14, Ls.size * 0.06) - (finais.size - 1) * 5 - (Lv.size / Ls.size) * 22 - (vivo.size / r.N.length) * 10 - Math.max(0, ris - 9) * 1.5 - (J.lajes.length > 8 ? 3 : 0) - escadasPeso(J);
  return { nota, J, de: g.de, dm, ev, ris, ordem, tr, anda, usadas, Lv: Lv.size, st: r.N.length, Ls: Ls.size, vivo: vivo.size, fin: finais.size, r }; };
const fim = Date.now() + seg * 1000; let top = null; let n = 0;
while (Date.now() < fim) { let g = novo(); let a = avalia(g); let parado = 0;
  while (parado < 500 && Date.now() < fim) { const h = muda(g); const b = avalia(h); n++; if (b.nota >= a.nota || rnd() < Math.exp((b.nota - a.nota) / 1.2)) { if (b.nota > a.nota) parado = 0; g = h; a = b; } else parado++; if (!top || a.nota > top.nota) top = a; } }
const m = top; console.log(`semente ${process.argv[2]} (${n}) nota ${m.nota.toFixed(1)}`); if (m.r) { console.log(`passos ${m.dm} estados ${m.st} (vivos ${m.vivo}) lajes-estados ${m.Ls} (vivos ${m.Lv}) quedas ${m.ev} riscaveis ${m.ris} (usadas ${m.usadas}) ordens ${m.ordem} trepa ${m.tr} noandar ${m.anda} finais ${m.fin} de ${m.de}`);
  console.log(desenha(m.J)); console.log(JSON.stringify({ de: m.de, ...m.J })); const f = m.r.fins.find((n) => m.r.N[n].d === m.dm); console.log(plano(m.r.N, f).map((x) => x.join(' ')).join('\n')); }
