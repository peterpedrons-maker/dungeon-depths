import { abre, plano, desenha } from '../../tools/cartas_modelo.mjs';
import { andarilho } from '../../tools/nao_modelo.mjs';
import { readFileSync } from 'node:fs';
export function analisa(J, de) {
  const meta = (s) => s.startsWith(`f${J.K},`);
  const r = abre(J, `f0,${de}`, meta); const Ls = (n) => r.N[n].o.L.join('');
  const vivo = new Set(r.fins); const q = [...r.fins]; while (q.length) for (const [p] of r.N[q.pop()].de) if (!vivo.has(p)) (vivo.add(p), q.push(p));
  // o grafo das lajes, só o que ainda tem saída
  const ar = new Map(); r.N.forEach((x, n) => { for (const [p] of x.de) if (vivo.has(n) && vivo.has(p) && Ls(p) !== Ls(n)) (ar.get(Ls(p)) ?? ar.set(Ls(p), new Set()).get(Ls(p))).add(Ls(n)); });
  const ini = Ls(0), fim = new Set(r.fins.map(Ls)); const memo = new Map(); const cam = (a) => fim.has(a) ? 1 : memo.get(a) ?? (memo.set(a, [...(ar.get(a) ?? [])].reduce((t, b) => t + cam(b), 0)), memo.get(a));
  console.log('ordens das quedas:', cam(ini), 'finais', [...fim]);
  const se = abre(J, `f0,${de}`, meta, { semEco: true }); console.log('sem eco:', se.fins.length ? 'dá, em ' + Math.min(...se.fins.map((n) => se.N[n].d)) : 'não dá', '| estados', se.N.length);
  // saídas por situação, para o andarilho
  const A = r.N.map(() => []); r.N.forEach((x, n) => { for (const [p, nome] of x.de) A[p].push([nome, nome.startsWith('risca') ? 10 : 5, n]); });
  const F = new Set(r.fins); const N = r.N.map((x, n) => ({ o: x.o, A: F.has(n) ? [['chega', 1, -1]] : [...A[n].map(([a, c, v]) => [a, c, F.has(v) ? -1 : v]), ['tentar', 60, 0]] }));
  const t = andarilho(N); console.log(`ao acaso: ${(t / 3600).toFixed(1)} h`);
  // quem só sobe: 
  return r;
}
if (process.argv[2]) { const l = readFileSync(process.argv[2], 'utf8').split('\n').find((x) => x.startsWith('{')); const J = JSON.parse(l); analisa(J, J.de); }
