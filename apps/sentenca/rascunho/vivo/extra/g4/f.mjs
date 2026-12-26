import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c2arquivo.ts', 'utf8').match(/\nconst SALA = (\{.*\});/)[1]);
const F = S.frases, N = { n1: 1, n2: 2, n3: 3, n4: 4 }, U = { grande: 2, pequeno: 1, dado: 2 };
const val = (f, qG, qP) => f.w[0] === 'acender' ? (f.w[2] === 'grande' ? qG : qP) === N[f.w[1]] : (f.w[2] in N ? N[f.w[2]] * U[f.w[3]] : U[f.w[2]]) === 4;
// modo A: uma riscada, sem dado no prato. modo B: tambem o eco (2 riscadas, ou 1 riscada pelo eco + dado de Peso num prato)
const med = (q, r, dado) => { let e = 4 + (dado < 0 ? 2 : 0), d = dado > 0 ? 2 : 0, v = 0, qG = 0, qP = 0; F.forEach((f, i) => { if (q >> i & 1) f.tam === 'G' ? qG++ : qP++; }); F.forEach((f, i) => { if (q >> i & 1 || r.includes(i)) return; const w = f.tam === 'G' ? 2 : 1; f.lado < 0 ? (e += w) : (d += w); if (val(f, qG, qP)) v++; }); return { nivel: e === d, v }; };
const R1 = [...Array(12)].map((_, i) => [i]), R2 = []; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) R2.push([a, b]);
const nome = (q) => ['E', 'D'].map((s, k) => ['G', 'P'].map((t) => { const n = F.filter((f, i) => q >> i & 1 && (f.lado < 0) === !k && f.tam === t).length; return n ? s + n + t : ''; }).join('')).join('') || '0';
for (const [modo, conf] of [['A sem eco', [...R1.map((r) => [r, 0])]], ['B com eco', [...R1.map((r) => [r, 0]), ...R2.map((r) => [r, 0]), ...R1.flatMap((r) => [[r, -1], [r, 1]])]]]) {
  const bom = new Map(), niv = new Map();
  for (let q = 0; q < 4096; q++) for (const [r, d] of conf) { if (r.some((i) => q >> i & 1)) continue; const m = med(q, r, d); if (!m.nivel) continue; niv.set(q, (niv.get(q) ?? 0) + 1); if (m.v === 2) bom.set(q, (bom.get(q) ?? 0) + 1); }
  console.log('\n' + modo, 'cinzas que servem', bom.size, 'de', niv.size, 'niveladas;', [...bom].reduce((a, b) => a + b[1], 0), 'de', [...niv].reduce((a, b) => a + b[1], 0));
  const sup = (a, b) => (a & b) === a && a !== b, Q = [...bom.keys()].sort((a, b) => a - b), len = new Map();
  const prof = (q) => { if (len.has(q)) return len.get(q); let m = 1; for (const p of Q) if (sup(q, p)) m = Math.max(m, 1 + prof(p)); len.set(q, m); return m; };
  let mx = 0; for (const q of Q) mx = Math.max(mx, prof(q)); console.log('maior cadeia de descansos diferentes', mx);
  const forma = {}; const rec = (q, path) => { path = [...path, q]; if (path.length === mx) { const k = path.map(nome).join(' > '); forma[k] = (forma[k] ?? 0) + 1; return; } for (const p of Q) if (sup(q, p) && prof(p) >= mx - path.length) rec(p, path); };
  for (const q of Q) if (prof(q) === mx) rec(q, []); console.log('cadeias', forma);
  // ao acaso: cada passo escolhe um nivelado ao acaso (queimando mais) ; e quem le a lei mas nao olha para a frente
  const NV = [...niv.keys()]; let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = (m, q, w) => { const c = [...m.keys()].filter((p) => q < 0 || sup(q, p)); if (!c.length) return -1; let t = c.reduce((a, p) => a + (w ? m.get(p) : 1), 0) * rnd(); for (const p of c) if ((t -= w ? m.get(p) : 1) <= 0) return p; return c.at(-1); };
  let pr = 0, ok = 0; const T = 60000; for (let t = 0; t < T; t++) { let q = -1, k = 0; for (; k < mx; k++) { q = pick(niv, q, 1); if (q < 0 || !bom.has(q)) break; if (rnd() > bom.get(q) / niv.get(q)) break; } if (k === mx) ok++; q = -1; for (k = 0; k < mx; k++) { q = pick(bom, q, 1); if (q < 0) break; } if (k === mx) pr++; }
  console.log('equilibra sem ler a lei:', ok, 'em', T, ' le a lei e nao preve:', pr, 'em', T);
  const porq = {}; for (const [q, n] of bom) { const k = nome(q) + ' prof ' + prof(q); (porq[k] ??= [0, 0])[0]++; porq[k][1] += n; } console.log(porq);
}
