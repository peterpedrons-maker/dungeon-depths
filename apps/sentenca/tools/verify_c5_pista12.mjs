// A PISTA DA S12 (capítulo 5; docs/cap5/puzzles.md §12): as calhas do DADO nas paredes do abismo, lidas do bloco CALHAS da ficha (coordenadas da
// planta). Só conta, sem servidor. Prova:
//   1. a geometria: tudo desce, tudo cabe entre as bocas, os títulos e o tobogã, nada se encosta;
//   2. as respostas: UMA sequência de ACIMA e ABAIXO acende os quatro braseiros; onde as outras acabam;
//   3. da beira (s4): tudo à vista de UM lugar só, com que tamanho na tela (PC e celular);
//   4. da varanda 5→6: a parede do sul de perto (é onde se volta para olhar de novo);
//   5. do parapeito (s12): NENHUMA bifurcação do sul se vê, de lugar nenhum; as do oeste e os quatro braseiros, sim;
//   6. a sorte e a força bruta; o que o som da queda conta; 7. a volta para olhar.
// Uso: node tools/verify_c5_pista12.mjs [--tabela] (os pontos, já convertidos para o abismo.ts)
import { readFileSync } from 'node:fs';
const AQUI = new URL('..', import.meta.url);
const le = (f) => readFileSync(new URL(f, AQUI), 'utf8');
let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const bloco = le('docs/cap5/puzzles.md').match(/<!-- CALHAS:s12 -->\s*```json\s*([\s\S]*?)```/);
if (!bloco) {
  console.log('✗ falta o bloco CALHAS:s12 em docs/cap5/puzzles.md');
  process.exit(1);
}
const C = JSON.parse(bloco[1]);

// ══ O LUGAR (src/scene/abismo.ts): x -12..12, z -26 (a beira)..0 (a parede do sul), y 0 = o lago (-128) ══
const src = le('src/scene/abismo.ts');
const daPlanta = ([x, y, h]) => [x - 52, h + 128, y - 106];
const CANTO = 4;
const bocas = [...src.slice(src.indexOf('export const BOCAS'), src.indexOf('// ONDE VÃO')).matchAll(/(\w+): \{ c: V\(([-\d., ]+)\), n: \[([-\d, ]+)\], w: ([\d.]+), h: ([\d.]+)(.*)\}/g)].map((m) => ({ id: m[1], c: m[2].split(',').map(Number), n: m[3].split(',').map(Number), w: +m[4], h: +m[5], aro: +(m[6].match(/aro: ([\d.]+)/)?.[1] ?? 0.6) }));
const titulos = [...src.slice(src.indexOf('export const TITULOS'), src.indexOf('// OS QUATRO')).matchAll(/(\w+): \{ p: V\(([-\d., ]+)\), n: \[([-\d, ]+)\], w: ([\d.]+), h: ([\d.]+) \}/g)].map((m) => ({ id: m[1], c: m[2].split(',').map(Number), n: m[3].split(',').map(Number), w: +m[4], h: +m[5] }));
const TOB = JSON.parse(src.match(/const TOBOGA[^=]*= (\[\[.*\]\]);/)[1]).map(daPlanta);
if (bocas.length !== 7 || titulos.length !== 7) check(false, `li ${bocas.length} bocas e ${titulos.length} títulos do abismo.ts (são 7 e 7)`);

const NO = new Map(C.pontos.map((p) => [p.id, { ...p, a: daPlanta(p.p) }]));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// a parede, de cima: o plano da rocha em metros andados (0 = x 0 da parede do sul, para o oeste, a curva do canto, e o oeste para o norte)
const naParede = ([x, , z]) => {
  const e = C.saliente; // (os pontos são os da BORDA da calha, para fora do plano da parede)
  if (x > -8) return { u: -x, fora: -z - e };
  if (z < -4) return { u: 8 + (Math.PI / 2) * CANTO + (-4 - z), fora: x + 12 - e };
  const [dx, dz] = [x + 8, z + 4];
  return { u: 8 + CANTO * Math.atan2(-dx, dz), fora: CANTO - Math.hypot(dx, dz) - e };
};
const daParede = (u) => {
  const e = C.saliente;
  const A = (Math.PI / 2) * CANTO;
  if (u <= 8) return [-u, -e];
  if (u >= 8 + A) return [-12 + e, -4 - (u - 8 - A)];
  const t = (u - 8) / CANTO;
  return [-8 - (CANTO - e) * Math.sin(t), -4 + (CANTO - e) * Math.cos(t)];
};
// uma calha entre dois nós: segue a parede (o do fim, o DESVIO, sai dela: reto)
const TRECHO = (a, b) => {
  const [p, q] = [NO.get(a).a, NO.get(b).a];
  const n = 24;
  const reto = !!NO.get(b).solto || !!NO.get(a).solto;
  const [ua, ub] = [naParede(p).u, naParede(q).u];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const y = p[1] + (q[1] - p[1]) * t;
    if (reto) return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t];
    const [x, z] = daParede(ua + (ub - ua) * t);
    return [x, y, z];
  });
};
const T = C.calhas.map(([a, b, lado]) => ({ a, b, lado, pts: TRECHO(a, b) }));
const compr = (t) => t.pts.slice(1).reduce((s, p, i) => s + dist(p, t.pts[i]), 0);
for (const t of T) t.m = compr(t);
const SAI = new Map([...NO.keys()].map((id) => [id, T.filter((t) => t.a === id)]));
if (process.argv.includes('--tabela')) {
  for (const p of NO.values()) console.log(`${p.id.padEnd(5)} V(${p.a.map((v) => +v.toFixed(2)).join(', ')})`);
  process.exit(0);
}

console.log('1. A geometria');
{
  check([...NO.values()].every((p) => p.solto || Math.abs(naParede(p.a).fora) < 0.03), `todos os pontos ficam na borda da calha, ${C.saliente} m para fora do plano da parede (só o último deixa a parede)`);
  const ramp = T.map((t) => (NO.get(t.a).a[1] - NO.get(t.b).a[1]) / t.m);
  check(Math.min(...ramp) > 0.03, `tudo desce, sempre (a rampa mais mansa: ${(100 * Math.min(...ramp)).toFixed(0)}%; a mais funda: ${(100 * Math.max(...ramp)).toFixed(0)}%)`);
  check([...SAI].every(([id, s]) => (NO.get(id).fork ? s.length === 2 && s[0].lado !== s[1].lado && s.every((t) => t.lado) : s.length <= 1 && s.every((t) => !t.lado))), 'cada bifurcação tem duas saídas, uma ACIMA e uma ABAIXO; nenhum outro ponto tem duas');
  // ACIMA é a mais alta das duas: 60 cm depois da bifurcação e daí para a frente, enquanto as duas correm lado a lado
  const alt = (t, u) => {
    for (let i = 1; i < t.pts.length; i++) {
      const [p, q] = [naParede(t.pts[i - 1]).u, naParede(t.pts[i]).u];
      if ((p - u) * (q - u) <= 0) return t.pts[i][1];
    }
    return null;
  };
  let troca = null;
  for (const [id, s] of SAI) {
    if (s.length < 2) continue;
    const [c, b] = [s.find((t) => t.lado === 'acima'), s.find((t) => t.lado === 'abaixo')];
    const ok = c.pts.at(-1)[1] - b.pts.at(-1)[1] >= 0.9 || (alt(c, naParede(b.pts.at(-1)).u) ?? 99) - b.pts.at(-1)[1] >= 0.9;
    if (!ok) troca = id;
  }
  check(!troca, `em toda bifurcação a saída ACIMA acaba 0,9 m ou mais por cima da outra${troca ? ` (menos em ${troca})` : ''}`);
  // livre das bocas e dos títulos
  const bate = [];
  for (const t of T) for (const p of t.pts)
    for (const [lista, nome] of [[bocas, 'boca'], [titulos, 'título']])
      for (const b of lista) {
        if (b.id === 's6' && nome === 'boca') continue;
        const S = Math.abs(b.n[1]) > 0.5;
        if (S ? p[2] < -1.6 || b.n[1] > 0 : p[0] > -10.6 || b.n[0] < 0) continue;
        const ao = Math.abs(S ? p[0] - b.c[0] : p[2] - b.c[2]) - b.w / 2;
        const [y0, y1] = nome === 'boca' ? [b.c[1], b.c[1] + b.h] : [b.c[1] - b.h / 2, b.c[1] + b.h / 2];
        const v = Math.max(y0 - p[1], p[1] - y1, 0);
        const folga = nome === 'boca' ? b.aro : 0.3;
        if (Math.hypot(Math.max(ao, 0), v) < folga) bate.push(`${t.a}→${t.b} × ${nome} ${b.id}`);
      }
  check(!bate.length, `nenhuma calha passa por cima de uma boca ou de um título${bate.length ? `: ${[...new Set(bate)].join('; ')}` : ''}`);
  // livre de quem desce o tobogã, enquanto ele corre colado na parede (dali em diante as duas calhas se juntam: o DESVIO)
  const tob = (x, z) => {
    let m = [1e9, 0];
    for (let i = 1; i < TOB.length; i++) for (let k = 0; k <= 20; k++) {
      const c = TOB[i - 1].map((v, j) => v + ((TOB[i][j] - v) * k) / 20);
      const d = Math.hypot(c[0] - x, c[2] - z);
      if (d < m[0]) m = [d, c[1]];
    }
    return m;
  };
  const cab = Math.min(...T.filter((t) => !NO.get(t.b).solto).flatMap((t) => t.pts.filter((p) => p[2] < -15.2).map((p) => { const [d, y] = tob(p[0], p[2]); return d < 2.6 ? p[1] - y - 0.73 : 99; })));
  check(cab >= 2.6, `por cima de quem escorrega no tobogã sobram ${cab.toFixed(1)} m`);
  // duas calhas que não se tocam: quanto de pedra entre elas
  let perto = [99, ''];
  T.forEach((s, i) => T.slice(i + 1).forEach((t) => {
    if ([s.a, s.b].some((x) => x === t.a || x === t.b)) return;
    for (const p of s.pts) for (const q of t.pts) if (dist(p, q) < perto[0]) perto = [dist(p, q), `${s.a}→${s.b} e ${t.a}→${t.b}`];
  }));
  check(perto[0] >= 0.88, `entre duas calhas que não se juntam há ${perto[0].toFixed(2)} m ou mais (${perto[1]}); cada uma tem ${C.larg} m`);
  // a ponta partida lê-se partida: longe de qualquer calha que não seja a dela
  const solta = [...NO.values()].filter((p) => p.quebrada).map((q) => Math.min(...T.filter((t) => t.b !== q.id && !T.some((x) => x.b === q.id && (x.a === t.a || x.a === t.b))).flatMap((t) => t.pts.map((p) => dist(p, q.a)))) - C.larg);
  check(Math.min(...solta) >= 0.4, `da ponta partida à calha mais perto há ${Math.min(...solta).toFixed(1)} m de pedra ou mais (não parece emenda)`);
  // o braseiro cabe: a altura livre por cima dele
  const livre = C.pontos.filter((p) => p.braseiro).map((p) => {
    const a = NO.get(p.id).a;
    let v = 9;
    for (const t of T) if (t.a !== p.id && t.b !== p.id) for (const q of t.pts) if (q[1] > a[1] && Math.hypot(q[0] - a[0], q[2] - a[2]) < 0.7) v = Math.min(v, q[1] - a[1]);
    return [p.id, v];
  });
  check(livre.length === 4 && livre.every(([, v]) => v >= C.nicho[1] + 0.2), `os quatro braseiros cabem (nicho de ${C.nicho.join(' × ')} m, a calha passa no pé dele): livre por cima, ${livre.map(([i, v]) => `${i} ${v > 8 ? 'tudo' : v.toFixed(1) + ' m'}`).join(', ')}`);
}

console.log('2. As respostas');
const desce = (pal) => {
  let id = C.comeco;
  let [k, m] = [0, 0];
  const via = [id];
  const bras = [];
  for (;;) {
    const s = SAI.get(id);
    if (!s.length) break;
    const t = s.length === 1 ? s[0] : k < pal.length ? s.find((x) => x.lado === pal[k]) : null;
    if (s.length > 1) k++;
    if (!t) return { via, bras, m, k, fim: 'sem palavra' };
    m += t.m;
    id = t.b;
    via.push(id);
    if (NO.get(id).braseiro) bras.push(id);
  }
  return { via, bras, m, k, fim: id };
};
const N = C.resposta.length;
const todas = [];
for (let b = 0; b < 1 << N; b++) {
  const pal = Array.from({ length: N }, (_, i) => ((b >> i) & 1 ? 'abaixo' : 'acima'));
  todas.push({ pal, ...desce(pal) });
}
const boas = todas.filter((x) => x.bras.length === 4);
const certa = desce(C.resposta);
check(boas.length === 1 && boas[0].pal.join() === C.resposta.join(), `das ${todas.length} sequências de ${N} palavras, ${boas.length} acende os quatro: ${C.resposta.join(' ').toUpperCase()}`);
check(certa.k === N && certa.bras.join() === C.ordem.join(), `ela usa as ${N} palavras e acende ${certa.bras.join(', ')}, nesta ordem; ${certa.m.toFixed(1)} m, ${(certa.m / 2.5).toFixed(0)} s de descida`);
const sul = [...NO.values()].filter((p) => p.fork && p.id.startsWith('F')).map((p) => p.id);
const oeste = [...NO.values()].filter((p) => p.fork && p.id.startsWith('G')).map((p) => p.id);
check(certa.via.filter((x) => NO.get(x).fork).join() === [...sul, ...oeste].join(), `no caminho certo: ${sul.length} bifurcações na parede do sul, depois ${oeste.length} na do oeste`);
{
  const s = todas.filter((x) => x.bras.length === 0);
  const ends = new Set(s.map((x) => x.fim));
  const tempos = s.map((x) => x.m / 2.5);
  check(s.length === todas.length - (1 << oeste.length) && [...ends].every((e) => NO.get(e).quebrada), `errar no sul: sempre uma calha partida (${[...ends].join(', ')}), e o dado cai na água sem ter aparecido no oeste`);
  check(Math.max(...tempos) - Math.min(...tempos) < 0.8, `o barulho da queda vem sempre entre ${Math.min(...tempos).toFixed(1)} e ${Math.max(...tempos).toFixed(1)} s: ele não conta ONDE se errou`);
  const o = todas.filter((x) => x.bras.length > 0 && x.bras.length < 4);
  note(`errar só no oeste: ${[...new Set(o.map((x) => x.bras.join('')))].join(', ')} acesos; o resto fica escuro`);
}

// ══ A VISTA ══
const FOCAL = (linhas) => linhas / 2 / Math.tan((33 * Math.PI) / 180); // (66° de altura; quality.ts: 280 linhas no PC, 200 no celular)
const [PC, CEL] = [FOCAL(280), FOCAL(200)];
const ate = (e, p, f) => {
  const n = Math.ceil(dist(e, p) / 0.1);
  for (let i = 1; i < n; i++) if (f(e.map((v, j) => v + ((p[j] - v) * i) / n))) return true;
  return false;
};
const pTob = [];
for (let i = 1; i < TOB.length; i++) for (let k = 0; k < 12; k++) pTob.push(TOB[i - 1].map((v, j) => v + ((TOB[i][j] - v) * k) / 12));
const noTob = (q) => q[1] < 12 && pTob.some((c) => Math.hypot(c[0] - q[0], c[2] - q[2]) < 1.45 && q[1] < c[1] + 0.75 && q[1] > c[1] - 3.5);
const naQueda = (q) => Math.abs(q[0]) < 1.4 && q[2] < -21.4 + Math.max(0, q[1]) * -0.18 && q[2] > -26 && q[1] < 21.8;
const daBeira = (e, p) => !ate(e, p, (q) => (q[2] < -25.8 && q[1] < 24.05) || naQueda(q) || (noTob(q) && dist(q, p) > 1.8));
// (o peitoril é um lombo redondo, varandaGeo: o meio em x -11,98, 22,52 de alto; os três pilares, 50 cm no mais grosso)
const daVaranda = (e, p) => !ate(e, p, (q) => {
  if (q[0] > -11.68 || q[2] > -0.5) return false;
  const k = (q[0] + 11.98) / 0.294;
  const lombo = Math.abs(k) < 1 ? 22.1 + 0.42 * Math.sqrt(1 - k * k) : q[0] < -11.95 ? 22 : -9;
  return q[1] < lombo || q[1] > 24.55 || q[2] < -17.3 || q[2] > -3.6 || [-6.4, -10.3, -13.8].some((z) => Math.hypot(q[0] + 12.25, q[2] - z) < 0.5);
});
const W12 = bocas.find((b) => b.id === 's12');
const daS12 = (e, p, labio = false) => !ate(e, p, (q) => {
  if (q[2] <= (labio ? -0.24 : -0.2)) return false;
  // (a parede de meio metro: só a abertura passa. O lábio dela sai 24 cm: aqui, 20)
  if (q[2] > C.janela.parede) return false;
  const k = q[2] < 0 ? 0.3 : 0;
  return Math.abs(q[0] - W12.c[0]) > W12.w / 2 + k || q[1] < W12.c[1] - k || q[1] > W12.c[1] + W12.h + k;
});
// a parede do sul e o canto: o ponto e a parede não se atravessam (a curva é côncava: só o plano do sul pode tapar, de quem está atrás dele)
const px = (e, a, b, f) => {
  const [u, v] = [a, b].map((p) => p.map((x, i) => x - e[i]));
  const d = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (Math.hypot(...u) * Math.hypot(...v));
  return Math.acos(Math.min(1, d)) * f;
};
const grossa = (e, p, f) => (C.larg * Math.cos(Math.atan2(Math.abs(e[1] - p[1]), Math.hypot(e[0] - p[0], e[2] - p[2]))) * f) / dist(e, p);
const nosDe = (ids) => T.filter((t) => ids(t)).flatMap((t) => t.pts.filter((_, i) => i % 4 === 0));
const doSul = (t) => [t.a, t.b].every((id) => NO.get(id).sul);
const pSul = nosDe(doSul);
const pOeste = nosDe((t) => !doSul(t) && !NO.get(t.b).solto && !['e1', 'A'].includes(t.a) && t.b !== 'e1'); // (do G1 em diante; antes dele é a virada do canto)
// de um olho: a fração à vista, e nas bifurcações quanto as duas saídas se abrem na tela (na mesma vertical, no fim da mais curta)
const noU = (r, u) => {
  for (let i = 1; i < r.pts.length; i++) {
    const [p, q] = [naParede(r.pts[i - 1]).u, naParede(r.pts[i]).u];
    if ((p - u) * (q - u) <= 1e-9) return r.pts[i];
  }
  return r.pts.at(-1);
};
const abre = (e, ids, f) => Math.min(...ids.map((id) => {
  const [s, t] = SAI.get(id);
  const [us, ut] = [s, t].map((r) => naParede(r.pts.at(-1)).u);
  const mesmo = Math.sign(us - naParede(NO.get(id).a).u) === Math.sign(ut - naParede(NO.get(id).a).u);
  return mesmo ? px(e, noU(s, Math.min(us, ut)), noU(t, Math.min(us, ut)), f) : px(e, s.pts.at(-1), t.pts.at(-1), f);
}));
const passo = (e, ids, f) => Math.min(...ids.slice(1).map((id, i) => px(e, NO.get(ids[i]).a, NO.get(id).a, f)));

console.log('3. Da beira (s4): os pés a -104, a 40 cm da borda');
{
  const e = (x) => [x, 25.6, -26.4];
  const xs = Array.from({ length: 47 }, (_, i) => -11.5 + i * 0.5);
  const soSul = xs.filter((x) => pSul.every((p) => daBeira(e(x), p)));
  check(soSul.length >= 24, `a parede do sul inteira se vê de ${soSul.length} dos ${xs.length} lugares da borda`);
  const nota = (x) => Math.min(abre(e(x), sul, CEL) / 5, passo(e(x), sul, CEL) / 6.5);
  const melhor = soSul.reduce((a, b) => (nota(b) > nota(a) ? b : a), soSul[0] ?? 0);
  const bons = soSul.filter((x) => abre(e(x), sul, PC) >= 5 && passo(e(x), sul, PC) >= 6.5);
  note(`o desenho se lê, no PC, de ${bons.length} dos ${xs.length} lugares (x ${bons[0]} a ${bons.at(-1)}); do melhor se vê também ${Math.round((100 * pOeste.filter((p) => daBeira(e(melhor), p)).length) / pOeste.length)}% da parede do oeste`);
  for (const [n, f] of [['PC', PC], ['celular', CEL]]) {
    const o = e(melhor);
    const g = Math.min(...pSul.map((p) => grossa(o, p, f)));
    note(`${n}, de x ${melhor}: a calha tem ${g.toFixed(1)} px; as duas saídas de uma bifurcação se abrem ${abre(o, sul, f).toFixed(1)} px ou mais; de uma bifurcação à outra, ${passo(o, sul, f).toFixed(1)} px`);
    check(g >= 2.5 && abre(o, sul, f) >= 5 && passo(o, sul, f) >= 6.5, `${n}: o desenho da parede do sul se lê da beira (no mínimo: a calha 2,5 px, as saídas 5 px, o passo 6,5 px)`);
  }
  const d = pSul.map((p) => dist(e(melhor), p));
  check(Math.max(...[...pSul, ...pOeste].map((p) => dist(e(melhor), p))) < 38, `a parede do sul fica de ${Math.min(...d).toFixed(0)} a ${Math.max(...d).toFixed(0)} m; tudo dentro da vista (38 m)`);
  check(xs.some((x) => C.ordem.every((b) => daBeira(e(x), [NO.get(b).a[0], NO.get(b).a[1] + 0.6, NO.get(b).a[2]]))), 'os quatro braseiros apagados se veem juntos da beira');
}
console.log('4. Da varanda 5→6 (os pés a -106)');
{
  const es = [];
  for (let z = -16.6; z <= -4.4; z += 0.2) for (const x of [-12.65, -13.0, -13.6]) es.push([x, 23.6, z]);
  const ve = (o) => sul.filter((id) => SAI.get(id).every((t) => t.pts.every((p, i) => i % 4 || daVaranda(o, p))));
  const fr = es.map((o) => ({ o, v: ve(o) }));
  const m = fr.reduce((a, b) => (b.v.length > a.v.length ? b : a));
  const lugares = fr.filter((x) => x.v.length === m.v.length).length;
  check(m.v.length >= 3 && m.v.every((id, i) => id === sul[i]), `dali se veem as ${m.v.length} primeiras bifurcações do sul (${m.v.join(', ')}), de ${lugares} lugares do peitoril, entre os pilares; as outras ficam embaixo do próprio peitoril: para o desenho inteiro, só a beira`);
  note(`de z ${m.o[2].toFixed(1)}, no celular: as saídas ${abre(m.o, m.v, CEL).toFixed(1)} px, o passo ${passo(m.o, m.v, CEL).toFixed(1)} px (${Math.round(Math.min(...m.v.map((id) => dist(m.o, NO.get(id).a))))} a ${Math.round(Math.max(...m.v.map((id) => dist(m.o, NO.get(id).a))))} m)`);
}
console.log('5. Do parapeito (s12)');
{
  const J = C.janela;
  const es = [];
  for (let x = J.x[0]; x <= J.x[1] + 1e-6; x += 0.25) for (let z = J.zMin; z <= 3.4; z += 0.35) for (const y of [12.6, 13.4]) es.push([x, y, z]); // (13,4: no alto de um pulo)
  const uLim = Math.max(...sul.map((id) => naParede(NO.get(id).a).u));
  // cada ponto do sul: a borda da calha, e 20 cm mais para fora por folga
  const fora = (p) => { const { u } = naParede(p); const k = C.saliente; const g = 0.2; if (u <= 8) return [p[0], p[1], p[2] - g]; const c = [-8, -4]; const r = Math.hypot(p[0] - c[0], p[2] - c[1]); return [c[0] + ((p[0] - c[0]) * (r - g)) / r, p[1], c[1] + ((p[2] - c[1]) * (r - g)) / r]; };
  const dePe = pSul.filter((p) => naParede(p).u >= naParede(NO.get(sul[0]).a).u - 1e-6);
  const vis = dePe.filter((p) => es.some((o) => daS12(o, p) || daS12(o, fora(p))));
  check(!vis.length, `da primeira bifurcação em diante, nada do desenho do sul se vê, de ${es.length} lugares do parapeito, nem pulando (${dePe.length} pontos, com 20 cm de folga; a última bifurcação está a ${uLim.toFixed(1)} m da ponta)${vis.length ? `: VEEM-SE ${vis.length}, ex. ${vis[0].map((v) => v.toFixed(1))}` : ''}`);
  const queda = [...NO.values()].filter((p) => p.quebrada).flatMap((p) => Array.from({ length: 14 }, (_, i) => [p.a[0], (p.a[1] * i) / 14, p.a[2]]));
  check(!queda.some((p) => es.some((o) => daS12(o, p))), 'nem o dado caindo das calhas partidas');
  const melhor = es.filter((o) => o[1] === 12.6).map((o) => ({ o, n: pOeste.filter((p) => daS12(o, p, true) && !ate(o, p, (q) => q[2] < -0.3 && noTob(q) && dist(q, p) > 1.8)).length })).reduce((a, b) => (b.n > a.n ? b : a));
  check(melhor.n === pOeste.length, `do G1 em diante, a parede do oeste se vê de um lugar só (x ${melhor.o[0]}, z ${melhor.o[2].toFixed(2)}): ${melhor.n} de ${pOeste.length} pontos`);
  if (melhor.n < pOeste.length) note(`tapados: ${[...new Set(T.filter((t) => !doSul(t) && !NO.get(t.b).solto && t.pts.some((p, i) => i % 4 === 0 && !(daS12(melhor.o, p, true) && !ate(melhor.o, p, (q) => q[2] < -0.3 && noTob(q) && dist(q, p) > 1.8)))).map((t) => `${t.a}→${t.b}`))].join(', ')}`);
  for (const [n, f] of [['PC', PC], ['celular', CEL]]) note(`${n}: a calha ${Math.min(...pOeste.map((p) => grossa(melhor.o, p, f))).toFixed(1)} px, as saídas ${abre(melhor.o, oeste, f).toFixed(1)} px`);
  check(abre(melhor.o, oeste, CEL) >= 6, 'as quatro bifurcações do oeste se leem dali, no celular');
  const quatro = es.filter((o) => o[1] === 12.6 && C.ordem.every((b) => daS12(o, [NO.get(b).a[0], NO.get(b).a[1] + 0.6, NO.get(b).a[2]], true)));
  check(quatro.length > 0, `os quatro braseiros se veem juntos de ${quatro.length} lugares do parapeito${quatro.length ? ` (ex. x ${quatro[0][0]})` : ''}`);
}
console.log('6. A sorte e a força bruta');
{
  const c = C.custo;
  const seg = c.escrever * N + c.lancar + certa.m / 2.5 + c.recusa;
  const tent = ((1 << sul.length) + 1) / 2;
  const pensar = c.pensar * 60;
  check(1 / todas.length <= 1e-3, `ao acaso: 1 em ${todas.length}`);
  check((tent * seg) / pensar >= 5, `quem lê o oeste e tenta adivinhar o sul: ${1 << sul.length} combinações, e a queda não diz qual palavra errou; ~${Math.round(tent)} tentativas de ${Math.round(seg)} s = ${Math.round((tent * seg) / 60)} min, contra ~${c.pensar} min de pensar e voltar para olhar (${((tent * seg) / pensar).toFixed(1)} vezes)`);
}
console.log('7. A volta para olhar');
{
  // (a planta, sala por sala: da porta por onde se chega à porta por onde se sai, em ângulo reto; os corredores)
  const py = le('tools/planta/planta_cap5.py');
  const S = new Map([...py.matchAll(/^put\('(\d+)', '[^']+', \(([-\d., ]+)\), \('(\w)', ([\d.]+), '\w'\), \('(\w)', ([\d.]+), '\w'\)/gm)].map((m) => [m[1], { r: m[2].split(',').map(Number), ent: [m[3], +m[4]], sai: [m[5], +m[6]] }]));
  const porta = ({ r }, [l, v]) => (l === 'N' ? [v, r[1]] : l === 'S' ? [v, r[3]] : l === 'W' ? [r[0], v] : [r[2], v]);
  let m = 0;
  for (const k of ['6', '7', '8', '9', '10', '11', '12']) { const s = S.get(k); const [a, b] = [porta(s, s.ent), porta(s, s.sai)]; m += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); }
  m += 4 * 5 + 6 + 8; // (cinco corredores de 4 m, o de 6 m, e metade da varanda)
  const s5 = S.get('5');
  const [a5, b5] = [porta(s5, s5.ent), porta(s5, s5.sai)];
  const ate4 = m + 8 + Math.abs(a5[0] - b5[0]) + Math.abs(a5[1] - b5[1]) + 4 + 8; // (o resto da varanda, a s5, o corredor e meia beira)
  const v = 3.6; // (m/s, com as curvas e as escadas)
  note(`do parapeito à varanda, pelas salas já abertas: ~${m.toFixed(0)} m, ~${(m / v).toFixed(0)} s; até a beira: ~${ate4.toFixed(0)} m, ~${(ate4 / v).toFixed(0)} s; e o mesmo para voltar`);
  check((2 * ate4) / v < 150, 'ir olhar e voltar custa menos de dois minutos e meio (e a s12 não desfaz o que já se escreveu)');
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
