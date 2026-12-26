import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === 4;
const O = S.solucao.queimar.reduce((a, i) => a | 1 << i, 0); console.log('solucao antiga queima', S.solucao.queimar);
// um descanso = cinza + (dado num prato | uma riscada). nada de eco (REGRAS_FACES: nos caps. 1 a 3 o DE NOVO e um dado comum aqui)
const med = (q, r, dd) => { let e = 4 + (dd < 0 ? 2 : 0), d = dd > 0 ? 2 : 0, v = 0, qG = 0, qP = 0; F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; }); F.forEach((f, i) => { if (q >> i & 1 || i === r) return; const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (val(f, qG, qP)) v++; }); return [e === d, v === 2]; };
const niv = new Map(), bom = new Map(); const ex = {};
for (let q = 0; q < 4096; q++) { if ((q & O) !== q) continue; for (const [r, dd] of [[-1, -1], [-1, 1], ...F.map((_, i) => [i, 0])]) { if (r >= 0 && q >> r & 1) continue; const [n, v] = med(q, r, dd); if (n) { niv.set(q, (niv.get(q) ?? 0) + 1); if (v) { bom.set(q, (bom.get(q) ?? 0) + 1); (ex[q] ??= []).push(r < 0 ? (dd < 0 ? 'dadoE' : 'dadoD') : r); } } } }
const lst = (q) => F.map((_, i) => i).filter((i) => q >> i & 1).join('.') || '0';
console.log('cinzas dentro da antiga: niveladas', niv.size, 'certas', [...bom].map(([q, n]) => lst(q) + ':' + ex[q].join('/')).join('  '));
const sup = (a, b) => (a & b) === a && a !== b;
for (const n of [2, 3, 4, 5]) for (const [nm, m] of [['niveladas', niv], ['certas', bom]]) { let filas = 0, tot = 0; const rec = (q, k, p) => { if (!k) { filas++; tot += p; return; } for (const [a, c] of m) if (sup(a, q)) rec(a, k - 1, p * c); }; rec(O, n - 1, m.get(O)); console.log(n, 'descansos, o ultimo e o antigo:', nm, 'filas de cinza', filas, 'com as riscadas', tot); }
// sem prender ao fim antigo: quantas filas certas de 4 existem em toda a sala
const NT = new Map(), BT = new Map(); for (let q = 0; q < 4096; q++) for (const [r, dd] of [[-1, -1], [-1, 1], ...F.map((_, i) => [i, 0])]) { if (r >= 0 && q >> r & 1) continue; const [n, v] = med(q, r, dd); if (n) { NT.set(q, (NT.get(q) ?? 0) + 1); if (v) BT.set(q, (BT.get(q) ?? 0) + 1); } }
const cad = (m, k) => { let w = new Map([...m]); const Q = [...m.keys()]; const out = {}; for (let s = 1; s < k; s++) { const x = new Map(); for (const [a, p] of w) for (const b of Q) if (sup(a, b)) x.set(b, (x.get(b) ?? 0) + p * m.get(b)); w = x; } for (const [q, p] of w) { const n = lst(q).split('.').length; out[n] = (out[n] ?? 0) + p; } return out; };
for (const k of [3, 4]) { const a = cad(NT, k), b = cad(BT, k); console.log(k, 'descansos, sala inteira, por queimadas no fim: niveladas', JSON.stringify(a), 'certas', JSON.stringify(b)); }
{ // quem le a lei e aceita qualquer descanso certo, sem olhar para a frente: a chance de chegar ao 4.o
  const Q = [...BT.keys()], bits = (q) => { let n = 0; for (; q; q &= q - 1) n++; return n; }; const memo = new Map();
  const viv = (q, k) => { if (k === 4) return 1; const c = Q.filter((p) => sup(q, p)); return c.length ? 1 : 0; };
  const P = (q, k, menos) => { if (k === 4) return 1; const id = q + '/' + k + menos; if (memo.has(id)) return memo.get(id); let c = Q.filter((p) => q < 0 || sup(q, p)); if (menos && c.length) { const m = Math.min(...c.map(bits)); c = c.filter((p) => bits(p) === m); } const t = c.reduce((a, p) => a + BT.get(p), 0); const x = c.length ? c.reduce((a, p) => a + (BT.get(p) / t) * P(p, k + 1, menos), 0) : 0; memo.set(id, x); return x; };
  console.log('le a lei, sem prever: 1 em', (1 / P(-1, 0, false)).toFixed(0), '; le a lei e queima sempre o minimo: 1 em', (1 / P(-1, 0, true)).toFixed(1));
  const seg = 10 * 5 + 4 * S.tempo.leitura + 9; console.log('uma tentativa', seg, 's; quem sabe o fim e so equilibra:', (3877 / 325).toFixed(1), 'tentativas', ((3877 / 325) * seg / 60).toFixed(0), 'min');
  // sem o NAO: ha alguma fila de 2 descansos so com o dado?
  const so = []; for (let q = 0; q < 4096; q++) for (const dd of [-1, 1]) { const [n, v] = med(q, -1, dd); if (n && v) so.push(lst(q)); } console.log('descansos certos so com o dado:', so);
}
