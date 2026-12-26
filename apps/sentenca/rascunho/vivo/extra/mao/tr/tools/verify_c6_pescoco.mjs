// VERIFICA «PESCOÇO DURO» (capítulo 6, s11; src/scene/rooms/c6pescoco.ts; docs/cap6/puzzles.md §12). Lê o bloco SALA da sala; a regra é a do jogo (src/scene/cartasRegra.js).
// Todas as situações a que se chega, com o que se acerta de cada lugar medido em três dimensões nas caixas da sala (os lances furam o chão, os arcos são estreitos, a grade
// tem três vãos), e com o poço da frente: um só fim, o que faz quem não pensa, quem cai, quem fica sem caminho. Uso: node tools/verify_c6_pescoco.mjs
import { readFileSync } from 'node:fs';
import { assenta, BAIXA_A, BAIXA_B, CAIU, DEITADA, emPe, lam, passagens, regiao } from '../src/scene/cartasRegra.js';
import { abre, ordens, trepa, vivos } from './cartas_modelo.mjs';
import { andarilho, lerSala6, min, planta6, R } from './nao_modelo.mjs';
import { vocabulario } from './entao_modelo.mjs';

const S = lerSala6('c6pescoco');
const codigo = readFileSync(new URL('../src/scene/rooms/c6pescoco.ts', import.meta.url), 'utf8');
const J = S.castelo;
let fail = 0;
const check = (ok, m) => {
  console.log(`${ok ? '✓' : '✗'} ${m}`);
  if (!ok) fail++;
};
const XS = S.xs;
const [ZB, ZF] = S.z;
const Y = (k) => S.base + k * S.andar;
const TOPO = Y(J.K);
const ZM = (ZB + ZF) / 2;

// ══ AS CAIXAS ══ [x0, y0, z0, x1, y1, z1]
const alvo = new Map(S.laminas.map((l) => [l.id, l.eixo === 'x' ? [l.c - 0.07, l.y0, l.de, l.c + 0.07, l.y0 + l.alto, l.ate] : [l.de, l.y0, l.c - 0.07, l.ate, l.y0 + l.alto, l.c + 0.07]]));
const fixas = [
  [-8, 0, -18, 8, S.base, ZF], [-8, S.base, -18, 8, TOPO, ZB], [-9, 0, -18, -8, 26, 0], [8, 0, -18, 9, 26, 0],
  [XS[1], TOPO, ZB, 8, 26, S.galeria.parede], [S.galeria.ate, TOPO, -18, S.galeria.ate + 0.3, 26, ZB],
];
for (const [k, i] of J.fixos) {
  const f = S.lances.find(([q, v]) => q === k - 1 && v === i);
  const poe = (x0, x1, z0, z1) => x1 - x0 > 0.01 && z1 - z0 > 0.01 && fixas.push([x0, Y(k) - S.laje, z0, x1, Y(k), z1]);
  if (!f) poe(XS[i], XS[i + 1], ZB, ZF);
  else {
    const [, , a, b, , q, , h] = f;
    poe(XS[i], a, ZB, ZF), poe(b, XS[i + 1], ZB, ZF), poe(a, b, ZB, Math.min(h, q)), poe(a, b, Math.max(h, q), ZF);
  }
}
const noLance = ([k, , , , p, q], z) => Y(k) + (S.andar * (z - p)) / (q - p);
for (const l of S.lances) for (let s = 0; s < l[6]; s++) {
  const [u, v] = [l[4] + ((l[5] - l[4]) * s) / l[6], l[4] + ((l[5] - l[4]) * (s + 1)) / l[6]];
  fixas.push([l[2], Y(l[0]) + (S.andar * (s + 1)) / l[6] - 0.5, Math.min(u, v), l[3], Y(l[0]) + (S.andar * (s + 1)) / l[6], Math.max(u, v)]);
}
J.el.forEach((l, k) => l.forEach((t, j) => {
  const [x, y1] = [XS[j + 1], Y(k + 1) - S.laje];
  if (t === 'x') fixas.push([x - 0.15, Y(k), ZB, x + 0.15, y1, ZF]);
  if (t === 'a') fixas.push([x - 0.15, Y(k), ZB, x + 0.15, y1, ZB + 1.15], [x - 0.15, Y(k), ZF - 1.15, x + 0.15, y1, ZF], [x - 0.15, Y(k) + 2.6, ZB + 1.15, x + 0.15, y1, ZF - 1.15]);
}));
const VAOS = [[0, S.entrada[0], S.entrada[1], S.entrada[2]], ...S.janelas.map(([k, a, b]) => [k, a, b, 2.4])];
for (let k = 0; k < J.K; k++) {
  let x = -8;
  for (const [, a, b, h] of VAOS.filter((v) => v[0] === k).sort((p, q) => p[1] - q[1])) {
    fixas.push([x, Y(k), ZF - 0.03, a, Y(k + 1), ZF + 0.03], [a, Y(k) + h, ZF - 0.03, b, Y(k + 1), ZF + 0.03]);
    x = b;
  }
  fixas.push([x, Y(k), ZF - 0.03, 8, Y(k + 1), ZF + 0.03]);
}
const NB = 12;
const lajes = (L) => J.lajes.flatMap((l, n) => (L[n] === CAIU ? [] : Array.from({ length: L[n] === DEITADA ? 1 : NB }, (_, i) => {
  const m = L[n] === DEITADA ? 1 : NB;
  const w = (XS[l.b] - XS[l.a]) / m;
  const y = Y(l.k) - (L[n] === BAIXA_A ? 1 - (i + 0.5) / NB : L[n] === BAIXA_B ? (i + 0.5) / NB : 0) * S.andar;
  return [XS[l.a] + i * w, y - S.laje, ZB, XS[l.a] + (i + 1) * w, y, ZF];
})));

// ══ DE ONDE SE OLHA ══
const olhos = (L, s) => {
  const zs = [-15.9, -14.2, -12.5];
  if (s === 'p') {
    const o = [];
    for (const x of [-7.4, -4, -1, 1.5, 2.8, 4.2, 6, 7.5]) for (const z of [-10.3, -8, -4.5, -1]) o.push([x, 1.6, z]);
    const { rect: q, pe } = S.subida;
    for (let x = pe; x < q[0]; x += 0.8) o.push([x, 1.6 + (S.base * (x - pe)) / (q[0] - pe), -11.2]);
    for (const x of [2, 2.8, 3.7]) for (const z of [-11.7, -10.8]) o.push([x, S.base + 1.6, z]);
    return [...o, [7.4, 2.6, -3]];
  }
  if (s[0] === 'f') {
    const [k, i] = s.slice(1).split(',').map(Number);
    const o = [];
    for (const u of [0.12, 0.5, 0.88]) for (const z of zs) o.push([XS[i] + (XS[i + 1] - XS[i]) * u, Y(k) + 1.6, z]);
    for (const l of S.lances) if (l[1] === i && (l[0] === k || l[0] === k - 1)) for (const u of [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9]) o.push([(l[2] + l[3]) / 2, noLance(l, l[4] + (l[5] - l[4]) * u) + 1.6, l[4] + (l[5] - l[4]) * u]);
    return o;
  }
  if (s[0] === 'd') {
    const [k, b] = s.slice(1).split(',').map(Number);
    return zs.map((z) => [XS[b], Y(k) + 1.6, z]);
  }
  const l = J.lajes[+s.slice(1)];
  const a = L[+s.slice(1)] === BAIXA_A;
  return [0.05, 0.35, 0.65, 0.95].flatMap((u) => zs.map((z) => [XS[l.a] + (XS[l.b] - XS[l.a]) * u, Y(l.k - 1 + (a ? u : 1 - u)) + 1.6, z]));
};
// (o raio do olho até à pedra, com o dado: 22 cm; nos que se dobram com o jogo, folga a favor de quem acerta)
const fura = (b, a, d, ate, r) => {
  let [t0, t1] = [0, ate];
  for (let i = 0; i < 3; i++) {
    const [m, M] = [b[i] - r, b[i + 3] + r];
    if (Math.abs(d[i]) < 1e-9) {
      if (a[i] < m || a[i] > M) return false;
      continue;
    }
    const [u, v] = [(m - a[i]) / d[i], (M - a[i]) / d[i]];
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
    if (t0 >= t1) return false;
  }
  return true;
};
const ALC = 14;
function acerta(os, id, outros) {
  const c = alvo.get(id);
  let m = null;
  for (const a of os)
    for (let y = c[1] + 0.35; y < c[4]; y += 0.55)
      for (const z of id === 'boca' ? [c[5]] : [ZB + 0.5, ZB + 1.4, ZM, ZF - 1.4, ZF - 0.5]) {
        const lado = Math.sign(a[0] - (c[0] + c[3]) / 2) || 1;
        const p = id === 'boca' ? [(c[0] + c[3]) / 2, y, z + R] : [lado > 0 ? c[3] + R : c[0] - R, y, z];
        const d = p.map((v, i) => v - a[i]);
        if (Math.hypot(...d) > ALC || (id !== 'boca' && (a[0] - p[0]) * lado < 0)) continue;
        if (outros.some((o) => fura(o, a, d, 1, R - 0.06))) continue;
        const inc = (Math.atan2(d[1], Math.hypot(d[0], d[2])) * 180) / Math.PI;
        if (!m || Math.abs(inc) < Math.abs(m.inc)) m = { a, p, inc, m: Math.hypot(...d) };
        if (Math.abs(inc) < 12) return m;
      }
  return m;
}
const RISC = J.el.flatMap((l, k) => l.flatMap((t, j) => (t === 'r' ? [[k, j + 1]] : [])));
const cx = new Map();
const mundo = (L, f) => {
  const c = L.join('') + [...f].sort().join();
  if (!cx.has(c)) cx.set(c, { le: [...fixas, ...lajes(L)], de: RISC.filter(([k, b]) => emPe(J, L, f, k, b)) });
  return cx.get(c);
};
const vista = (L, f, s) => {
  const { le, de } = mundo(L, f);
  const os = olhos(L, s);
  return de.filter(([k, b]) => acerta(os, lam(k, b), [...le, ...de.filter((q) => q[0] !== k || q[1] !== b).map(([p, q]) => alvo.get(lam(p, q)))]));
};
// o poço: entra-se e sai-se pelo vão da frente; pelas janelas, só se sai
const passagem = (J, L, f) => {
  const P = passagens(J, L, f);
  const liga = (m, a, b) => (m.has(a) ? m.get(a) : m.set(a, []).get(a)).push(b);
  const de = `f0,${J.de}`;
  liga(P.vai, 'p', de), liga(P.vai, de, 'p');
  for (const [k] of S.janelas) liga(P.quedas, `f${k},3`, 'p');
  return P;
};
const meta = (s) => s.startsWith(`f${J.K},`);
const dif = (o) => [o.D, o.E, o.W && o.s[0] === 'd' ? o.W : null].filter(Boolean);

console.log('── a planta ──');
{
  const p = planta6('Pescoço Duro');
  check(p && p.x === S.mundo.origem[0] && p.z === S.mundo.origem[1] && p.y === S.planta.nivel, 'a sala está onde a planta a pôs');
  check(Math.abs(TOPO - 22) < 0.01, `o alto fica a ${TOPO.toFixed(2)} m do chão, à altura da boca do abismo (-121)`);
  check(S.laminas.filter((l) => l.id !== 'boca').every((l) => { const [k, b] = [+l.id[1], +l.id[2]]; return J.el[k][b - 1] === 'r' && l.c === XS[b] && Math.abs(l.y0 - Y(k)) < 0.011; }) && S.laminas.length === RISC.length + 1, `as ${RISC.length} lâminas do bloco são as do corte, no lugar delas`);
}
for (const [k, , a, b, p, q, n, f] of S.lances) {
  const [corre, sobe] = [Math.abs(q - p), S.andar / n];
  const cabeca = S.andar - S.laje - (S.andar * Math.abs(f - p)) / corre;
  const [cima, pe] = [Math.min(q - ZB, ZF - q), Math.min(p - ZB, ZF - p)];
  const graus = (Math.atan2(S.andar, corre) * 180) / Math.PI;
  check(graus <= 50 && sobe <= 0.32 && cabeca >= 1.72 && cima >= 0.5 && pe >= 0.5 && b - a >= 1.2, `o lance do ${k}º andar: ${graus.toFixed(1)}°, ${n} degraus de ${(sobe * 100).toFixed(1)} × ${((corre / n) * 100).toFixed(1)} cm; à cabeça ficam ${cabeca.toFixed(2)} m, em cima ${cima.toFixed(2)} m, ao pé ${pe.toFixed(2)} m`);
}
console.log('── a solução ──');
const T = abre(J, 'p', meta, { max: 400000, passagem, vista });
const V = vivos(T);
const Ls = (n) => T.N[n].o.L.join('');
const finais = [...new Set(T.fins.map(Ls))];
check(T.fins.length > 0 && !T.cheio, `${T.N.length} situações ao todo (${new Set(T.N.map((_, n) => Ls(n))).size} maneiras de ficar o castelo); de ${V.size} ainda se chega ao alto`);
check(finais.length === 1 && finais[0] === S.final.join(''), `um só castelo deixa chegar ao alto: ${finais.join(', ')}`);
const nOrd = ordens(T, V);
check(nOrd <= 6, `e uma só subida: muda-se só a ordem de coisas que não se tocam (${nOrd} ordens)`);
const fim = T.fins.reduce((a, b) => (T.N[b].d < T.N[a].d ? b : a));
const cam = [];
for (let n = fim; T.N[n].d; ) {
  const [p, nome] = T.N[n].de.find(([q]) => T.N[q].d === T.N[n].d - 1);
  cam.unshift([nome, p, n]);
  n = p;
}
console.log(`    ${cam.map(([a]) => a).join(' · ')}`);
const riscas = cam.filter(([a]) => a.startsWith('risca'));
check(riscas.length >= 7, `${riscas.length} riscadas; as outras ${RISC.length - new Set(riscas.map(([a]) => a)).size} lâminas só servem para se enganar`);

console.log('── a mira ──');
{
  const g = riscas.map(([nome, p]) => {
    const { o } = T.N[p];
    const f = dif(o);
    const id = nome.slice(6);
    const { le, de } = mundo(o.L, f);
    const outros = [...le, ...de.filter(([k, b]) => lam(k, b) !== id).map(([k, b]) => alvo.get(lam(k, b)))];
    const ms = [...regiao(passagem(J, o.L, f), o.s)].filter((s) => s !== 'p').map((s) => acerta(olhos(o.L, s), id, outros)).filter(Boolean);
    return [id, ms.reduce((a, b) => (Math.abs(b.inc) < Math.abs(a.inc) ? b : a))];
  });
  const alto = Math.max(...g.map(([, m]) => Math.abs(m.inc)));
  check(alto <= 25, `cada lâmina da subida se acerta quase de frente: a mais inclinada a ${alto.toFixed(0)}°, a mais longe a ${Math.max(...g.map(([, m]) => m.m)).toFixed(1)} m (${g.map(([i, m]) => `${i} ${m.inc.toFixed(0)}°`).join(', ')})`);
  check(S.laminas.every((l) => l.ate - l.de >= 2.5 && l.alto >= 3), 'e o alvo é a pedra inteira: 4,3 × 3,4 m (a da boca, 2,6 × 3,2)');
  // do poço, tudo o que se acerta também se acerta do vão de entrada, ou não adianta: sem o poço, a conta é a mesma
  const semPoco = abre(J, 'p', meta, { max: 400000, passagem, vista: (L, f, s) => (s === 'p' ? [] : vista(L, f, s)) });
  check([...new Set(semPoco.fins.map((n) => semPoco.N[n].o.L.join('')))].join() === finais.join(), 'atirar do poço para cima não abre outro caminho');
  // a boca: só do alto
  let mal = 0;
  for (const c of new Set(T.N.map((_, n) => Ls(n)))) {
    const L = [...c].map(Number);
    const sit = ['p', ...Array.from({ length: J.K }, (_, k) => Array.from({ length: J.N }, (_, i) => `f${k},${i}`)).flat(), ...J.lajes.flatMap((l, n) => (L[n] === BAIXA_A || L[n] === BAIXA_B ? [`r${n}`] : []))];
    const { le } = mundo(L, RISC.map(([k, b]) => lam(k, b)));
    for (const s of sit) if (acerta(olhos(L, s).filter((a) => a[1] < TOPO + 0.9), 'boca', le)) mal++;
  }
  check(!mal, 'a lâmina da boca não se acerta de baixo, com o castelo de maneira nenhuma e nenhuma lâmina no caminho');
}
console.log('── quem cai, e quem fica sem caminho ──');
{
  const pocos = new Set();
  T.N.forEach((x, n) => { if (regiao(passagem(J, x.o.L, dif(x.o)), x.o.s).has('p')) pocos.add(n); });
  const q = [...pocos];
  while (q.length) for (const [p] of T.N[q.pop()].de) if (!pocos.has(p)) (pocos.add(p), q.push(p));
  const F = new Set(T.fins);
  check(T.N.every((_, n) => pocos.has(n) || F.has(n)), 'de qualquer situação se desce à argola da porta: ninguém fica preso lá em cima');
  const sem = abre(J, 'p', meta, { max: 400000, passagem, vista, semCair: true });
  check(!sem.fins.length, 'quem nunca se deixa cair um andar não chega ao alto');
  const sob = T.N.every((x) => x.de.every(([p, nome]) => !nome.startsWith('cai') || !meta(x.o.s) || p < 0));
  check(sob, 'e cair nunca leva ao alto: só para baixo');
}
console.log('── a sorte e a força ──');
{
  const nada = regiao(passagem(J, J.lajes.map(() => DEITADA), []), 'p');
  // quem não derruba nada: risca só o que não segura laje nenhuma
  const alto = (o) => Math.max(...[...regiao(passagem(J, o.L, dif(o)), o.s)].map((s) => (s === 'p' ? 0 : s[0] === 'r' ? J.lajes[+s.slice(1)].k : +s.slice(1).split(',')[0])));
  const quietos = T.N.filter((x) => x.o.L.every((e) => e === DEITADA));
  check(nada.size > 1 && Math.max(...quietos.map((x) => alto(x.o))) <= 1, 'quem risca sem derrubar nada fica no 1º andar');
  let sd = 7;
  const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  check(trepa(T, J, rnd, 300, passagem) === 0, 'quem risca sempre o que o leva mais alto agora nunca chega ao alto (300 tentativas)');
  // ao acaso, até não haver mais saída: a chance de chegar
  const A = T.N.map(() => []);
  T.N.forEach((x, n) => { for (const [p, nome] of x.de) A[p].push([nome, n]); });
  const F = new Set(T.fins);
  let v = T.N.map((_, n) => (F.has(n) ? 1 : 0));
  for (let t = 0; t < 600; t++) v = v.map((_, n) => (F.has(n) ? 1 : !V.has(n) || !A[n].length ? 0 : A[n].reduce((s, [, m]) => s + v[m], 0) / A[n].length));
  check(v[0] < 1 / 1000, `ao acaso, de um castelo inteiro até não haver mais caminho: 1 em ${Math.round(1 / v[0])}`);
  const C = S.custo;
  const N = T.N.map((x, n) => ({ o: x.o, A: F.has(n) ? [['chega', 1, -1]] : [...A[n].map(([a, m]) => [a, a.startsWith('risca') ? C.riscar : C.recolher, F.has(m) ? -1 : m]), ['tentar', C.tentar, 0]] }));
  const t = andarilho(N);
  check(t > 5 * C.pensar, `testar à força: ${min(t)}, contra ${min(C.pensar)} de pensar (T ${(t / C.pensar).toFixed(0)}×)`);
  const prim = A[0].filter(([a]) => a.startsWith('risca'));
  console.log(`    a 1ª riscada: ${[...new Set(prim.map(([a, n]) => `${a.slice(6)} ${V.has(n) ? 'ainda deixa caminho' : 'já o estraga'}`))].join(', ')}`);
  const semEco = abre(J, 'p', meta, { max: 400000, passagem, vista, semEco: true });
  console.log(`    sem o eco ${semEco.fins.length ? 'também se sobe' : 'não se sobe'}`);
}
console.log('── as palavras ──');
{
  const Vo = vocabulario();
  const falta = S.porta.filter((w) => !Vo.get(w)?.fortes && w !== 'acima'); // (ACIMA é o achado da s12 do capítulo 5: c6_lingua.mjs)
  check(!falta.length, `a porta: ${S.porta.join(' ')}${falta.length ? ` (faltam ${falta})` : ''}`);
  const NUNCA = ['casa', 'acender', 'sentenca', 'condenado', 'crime', 'pena', 'julgar', 'escrivao', 'escolher', 'lancar', 'denovo', 'atravessar', 'nunca', 'sem', 'fora', 'voce', 'perg', 'conf'];
  check(S.laminas.every((l) => l.palavras.length && !l.palavras.some((w) => NUNCA.includes(w))), 'nenhuma lâmina traz palavra da acusação, da marca, nem CONFIRMADO');
  check(new Set(S.laminas.map((l) => l.palavras.join(' '))).size === S.laminas.length, 'uma frase por lâmina');
  check(/ctx\.recusa\(\)/.test(codigo) && /ctx\.eco\.clear\(\)/.test(codigo) && /recomecar\(\)/.test(codigo), 'a recusa refaz a sala');
}
console.log('── a régua ── I 3 · O 3 · M 2 · Inf 2 · F 3 = 13, faixa 4');
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
