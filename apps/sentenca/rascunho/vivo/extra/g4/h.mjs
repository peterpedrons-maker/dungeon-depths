import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === 4;
const bits = (q) => { let n = 0; for (; q; q &= q - 1) n++; return n; };
const med = (q, r) => { let e = 4, d = 0, v = 0, qG = 0, qP = 0; F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; }); F.forEach((f, i) => { if (q >> i & 1 || i === r) return; const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (val(f, qG, qP)) v++; }); return [e === d, v]; };
const niv = [], tudo = []; for (let q = 0; q < 4096; q++) for (let r = 0; r < 12; r++) { if (q >> r & 1) continue; const [n, v] = med(q, r); tudo.push([q, r, n && v === 2]); if (n) niv.push([q, r, v === 2]); }
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
// o testador que equilibra, nao le a lei, e usa cada aceite: guarda os inicios aceites, nunca repete, alterna entre eles; prefere queimar pouco se `curto`
const joga = (lista, curto) => {
  const nos = [{ q: 0, prof: 0, th: 0, op: null }]; let rec = 0, tempo = 0; const vis = new Set();
  const ops = (no) => { const o = lista.filter(([q]) => (q & no.q) === no.q && (q !== no.q || no.prof === 0)); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } if (curto) o.sort((a, b) => bits(b[0]) - bits(a[0])); return o; };
  for (let g = 0; g < 200000; g++) {
    const viv = nos.filter((n) => (n.op ??= ops(n)).length); if (!viv.length) return null;
    const no = viv[Math.floor(rnd() * viv.length)]; const [q, r, ok] = no.op.pop();
    const th = no.th + bits(q & ~no.q) + 1; tempo += th * 5 + (no.prof + 1) * S.tempo.leitura;
    if (ok) { if (no.prof === 2) return [rec, tempo / 60]; const k = q + '/' + (no.prof + 1); if (!vis.has(k)) { vis.add(k); nos.push({ q, prof: no.prof + 1, th, op: null }); } } 
    rec++; tempo += 9;
  } return null;
};
for (const [n, l, c, T] of [['equilibra, nao le, ao acaso', niv, false, 300], ['equilibra, nao le, queima pouco primeiro', niv, true, 300], ['nem equilibra, queima pouco primeiro', tudo, true, 60]]) { const x = [...Array(T)].map(() => joga(l, c)).filter(Boolean); const m = (k) => { const y = x.map((a) => a[k]).sort((a, b) => a - b); return `media ${(y.reduce((a, b) => a + b, 0) / y.length).toFixed(0)} mediana ${y[y.length >> 1].toFixed(0)}`; }; console.log(n, '| recusas', m(0), '| minutos', m(1), '| n', x.length); }
// quem le a lei e aceita qualquer descanso
const bom = niv.filter((x) => x[2]); { const x = [...Array(300)].map(() => joga(bom, false)).filter(Boolean); console.log('le a lei, sem prever: recusas', (x.reduce((a, b) => a + b[0], 0) / x.length).toFixed(1)); }
