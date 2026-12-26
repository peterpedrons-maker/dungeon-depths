import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === 4;
const bits = (q) => { let n = 0; for (; q; q &= q - 1) n++; return n; };
const niv = new Map(), bom = new Map();
for (let q = 0; q < 4096; q++) for (let r = 0; r < 12; r++) { if (q >> r & 1) continue; let e = 4, d = 0, v = 0, qG = 0, qP = 0; F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; }); F.forEach((f, i) => { if (q >> i & 1 || i === r) return; const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (val(f, qG, qP)) v++; }); if (e !== d) continue; niv.set(q, (niv.get(q) ?? 0) + 1); if (v === 2) bom.set(q, (bom.get(q) ?? 0) + 1); }
const sup = (a, b) => (a & b) === a && a !== b;
// tentativas = tres cinzas crescentes, cada uma com a sua riscada; por quantas queimadas no fim
const conta = (m) => { const o = {}; const Q = [...m.keys()]; for (const a of Q) for (const b of Q) if (sup(a, b)) for (const c of Q) if (sup(b, c)) { const k = bits(c); o[k] ??= [0, 0]; o[k][0]++; o[k][1] += m.get(a) * m.get(b) * m.get(c); } return o; };
const T = conta(niv), B = conta(bom); console.log('queimadas no fim: [filas de cinza, com a riscada] niveladas', T, '\ncertas', B);
let ac = 0; const cert = Object.values(B).reduce((a, x) => a + x[1], 0), tot = Object.values(T).reduce((a, x) => a + x[1], 0); console.log('p ao acaso entre as niveladas 1 em', Math.round(tot / cert));
for (const k of Object.keys(T).map(Number).sort((a, b) => a - b)) { const seg = k * 5 + 3 * 5 + 3 * S.tempo.leitura + 9; if (B[k]) { const antes = ac, d = T[k][1] / (B[k][1] + 1); console.log('queima pouco primeiro: tentativas', Math.round(antes + d), 'minutos', Math.round(((antes + d) * seg) / 60), '| dentro de', k, 'queimadas, 1 em', Math.round(T[k][1] / B[k][1])); break; } ac += T[k][1]; }
// por classe: quem nao le mas junta as tabuas iguais no lado e no tamanho (EP, DG, DP), o melhor testador
const cl = (q) => ['EP', 'DG', 'DP'].map((c) => F.filter((f, i) => q >> i & 1 && (f.lado < 0 ? 'E' : 'D') + f.tam === c).length).join('');
const cf = (m) => { const s = new Map(); const Q = [...m.keys()]; for (const a of Q) for (const b of Q) if (sup(a, b)) for (const c of Q) if (sup(b, c)) { const k = [a, b, c].map(cl).join('>'); s.set(k, (s.get(k) ?? 0) + m.get(a) * m.get(b) * m.get(c)); } return s; };
const cT = cf(niv), cB = cf(bom); console.log('formas niveladas', cT.size, 'ate 4 queimadas', [...cT.keys()].filter((k) => [...k.slice(-3)].reduce((a, x) => a + +x, 0) <= 4).length, 'certas', [...cB].map(([k, n]) => k + ' ' + n + ' de ' + cT.get(k)));
