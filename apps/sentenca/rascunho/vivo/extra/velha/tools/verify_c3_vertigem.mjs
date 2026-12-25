// Verifica «Vertigem» (capítulo 3, sala 1; a 1ª introdução do ECO; DESIGN.md §192; rooms/c3vertigem.ts; PUZZLES.md Sala 45).
// Uso: node tools/verify_c3_vertigem.mjs
// A sala é de ESPAÇO (um caminho de ações, sem julgamento): a boca da fenda parte a sala em LESTE (a entrada) e OESTE (a porta); a ponte levadiça
// desce com a placa A (leste); a laje da porta sobe meia com B (leste, no balcão) e meia com C (oeste). Este verificador LÊ a sala (o bloco JSON
// entre `const SALA = ` e `; // fim da SALA`) e as medidas do motor (o olho, o alcance do posicionar, o arremesso do Peso correndo, o raio do
// jogador, a placa) e prova:
//   1. de onde se alcança cada placa (pôr e arremessar, até correndo), com a folga;
//   2. a sala como jogo: a saída, a solução (o eco em B, única no essencial), sem o eco não há saída, cada placa é necessária, ninguém preso;
//   3. a ideia: o hábito do capítulo 2 (recolher solta a placa) não sai; o eco na ponte (o 1º que um jogador faz) leva ao oeste, mas não à porta;
//   4. a sorte (L1, sala de espaço): o plano ao acaso, o andarilho cego, o testador «um por um» e o explorador que mapeia tudo;
//   5. o contrato do motor (o recomeçar, o estado) e a nota na régua.
import { readdirSync, readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ROOM = src('rooms/c3vertigem.ts');
const PESO = src('pesoFisica.ts');
const SCENE = [src('scene.ts'), ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => src(`engine/${f}`))].join('\n').replace(/\bcx\./g, '');
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};

// ══ 1. AS MEDIDAS E O ALCANCE ══
console.log('1. O alcance de cada placa');
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { X0, X1, Z0, Z1 } = SALA.caixa;
const F = SALA.fenda;
const BAL = SALA.balcao;
const PL = Object.fromEntries(SALA.placas.map((p) => [p.id, p]));
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const PR = num(SCENE, 'PR');
const MAXV = num(SCENE, 'MAX_SPEED') * num(SCENE, 'SPRINT');
const HALF = +(PESO.match(/const half = o\.half \?\? ([\d.]+);/) ?? [])[1];
const TOL = +(PESO.match(/Math\.abs\(p\.x - o\.x\) < half \+ ([\d.]+)/) ?? [])[1];
const ph2 = SCENE.match(/2: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+), e: ([\d.]+), fr: ([\d.]+)/);
const P2 = { speed: +ph2[1], up: +ph2[2], g: +ph2[3], fr: +ph2[5] };
const hand = SCENE.match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
const HAND = { fwd: +hand[1], down: +hand[3] };
const INHERIT = +(SCENE.match(/dieV\.addScaledVector\(moveVel, ([\d.]+)\)/) ?? [])[1];
const R = num(SCENE, 'R');
check([RANGE, EYE, PR, MAXV, HALF, TOL, P2.g, HAND.fwd, INHERIT, R].every(Number.isFinite), `as medidas lidas: alcance ${RANGE} m, olho ${EYE} m, raio do jogador ${PR} m, a corrida ${MAXV.toFixed(2)} m/s (o arremesso herda ${INHERIT}), a placa ±${HALF} (+${TOL})`);
// o pôr: a mira do olho ao chão, até RANGE m: no plano, dPor
const dPor = Math.sqrt(RANGE * RANGE - EYE * EYE);
// o arremesso do Peso, o mais longe possível (correndo para o alvo, no melhor ângulo), com o que rola depois de cair
let dArr = 0;
for (let a = 0; a <= 85; a += 1) {
  const r = (a * Math.PI) / 180;
  const vh = P2.speed * Math.cos(r) + INHERIT * MAXV;
  const vy = P2.speed * (Math.sin(r) + P2.up);
  const t = (vy + Math.sqrt(vy * vy + 2 * P2.g * (EYE - HAND.down - R))) / P2.g;
  dArr = Math.max(dArr, HAND.fwd + vh * t + vh / P2.fr);
}
note(`(pôr alcança ${dPor.toFixed(2)} m no chão; o arremesso do Peso, correndo, vai no máximo a ${dArr.toFixed(2)} m, com o que rola)`);
// os lugares onde o jogador pode ficar (o meio dele): o LESTE até a beira da boca, o OESTE desde a beira, a PONTE (só deitada)
const ZONA = {
  L: [X0 + PR, Z0 + BAL.esp / 2 + PR, F.xa, Z1 - PR],
  O: [F.xb, Z0 + PR, X1 - PR, Z1 - PR],
  P: [F.xa, SALA.ponte.z0 + PR, F.xb, SALA.ponte.z1 - PR],
};
const dist = (zn, p) => {
  const [x0, z0, x1, z1] = ZONA[zn];
  const h = HALF + TOL;
  const dx = Math.max(0, x0 - (p.x + h), p.x - h - x1);
  const dz = Math.max(0, z0 - (p.z + h), p.z - h - z1);
  return Math.hypot(dx, dz);
};
const ALC = {}; // de que zona se põe ou se arremessa o Peso em cada placa
let folga = Infinity;
for (const id of Object.keys(PL)) {
  ALC[id] = [];
  for (const zn of Object.keys(ZONA)) {
    const d = dist(zn, PL[id]);
    if (d <= Math.max(dPor, dArr)) ALC[id].push(zn);
    else if (zn !== 'P') folga = Math.min(folga, d - Math.max(dPor, dArr));
  }
}
check(ALC.A.includes('L') && !ALC.A.includes('O'), `A (a ponte) só do leste (e da própria ponte deitada): ${ALC.A.join(', ')}; do oeste fica a ${dist('O', PL.A).toFixed(2)} m`);
check(ALC.B.includes('L') && !ALC.B.includes('O') && !ALC.B.includes('P'), `B (o balcão) só do leste: ${ALC.B.join(', ')}; do oeste a ${dist('O', PL.B).toFixed(2)} m, da ponte a ${dist('P', PL.B).toFixed(2)} m`);
check(ALC.C.includes('O') && !ALC.C.includes('L'), `C só do oeste: ${ALC.C.join(', ')}; do leste a ${dist('L', PL.C).toFixed(2)} m (da ponte, ${dist('P', PL.C).toFixed(2)} m: um arremesso correndo chega, mas na ponte A está afundada e o dado na mão quer dizer o eco em A; é o mesmo que estar no oeste)`);
check(folga >= 0.3, `a folga: o que não se alcança fica a pelo menos ${folga.toFixed(2)} m além do arremesso mais longo (correndo)`);
check(SALA.placas.find((p) => p.id === 'A').move === 'ponte' && ['B', 'C'].every((id) => PL[id].move === 'porta'), 'A move a ponte; B e C, meia porta cada');
check(/const dtg = solved \? 1 : \(plates\.B\.down \? 0\.5 : 0\) \+ \(plates\.C\.down \? 0\.5 : 0\);/.test(ROOM) && /door\.rects\(doorK > 0\.85\)/.test(ROOM), 'a porta: meia por placa, e só se passa com ela inteira (as duas)');
check(/const bt = plates\.A\.down \|\| solved \? 1 : 0;/.test(ROOM) && /bridgeDown\(\) && onDeck\(z\) \? 0 : F\.fundo/.test(ROOM), 'a ponte: deitada só com A afundada; fora dela, a boca é o vazio (cai-se)');
check(/ctx\.feetY\(\) < -1\.0/.test(ROOM) && /ctx\.toEntrance\(\);/.test(ROOM), 'quem cai na boca volta à entrada (o escuro; a sala fica como está e o dado volta à mão)');

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo');
// o estado: onde está o jogador (L leste, O oeste, S saiu), onde está o dado (na mão, de Peso numa placa, ou de outra face numa placa: não pesa,
// mas a placa o segura) e o eco (nenhum ou o do Peso numa placa; o de outra face não pesa: é o mesmo que nenhum)
const ZS = ['L', 'O', 'S'];
const IDS = Object.keys(PL);
const DIE = ['mão', ...IDS, ...IDS.map((i) => i + '~')];
const ECO = ['-', ...IDS];
const enc = (z, d, e) => (z * DIE.length + d) * ECO.length + e;
const dec = (s) => ({ z: Math.floor(s / (DIE.length * ECO.length)), d: Math.floor(s / ECO.length) % DIE.length, e: s % ECO.length });
const NS = ZS.length * DIE.length * ECO.length;
const build = (o = {}) => {
  const semEco = !!o.semEco;
  const alc = o.alc ?? ALC;
  const acts = [];
  for (let s = 0; s < NS; s++) {
    const { z, d, e } = dec(s);
    const as = [];
    acts.push(as);
    if (ZS[z] === 'S') continue;
    const prensa = new Set();
    if (d >= 1 && d <= IDS.length) prensa.add(IDS[d - 1]);
    if (e >= 1) prensa.add(IDS[e - 1]);
    if (d === 0) {
      IDS.forEach((id, k) => {
        if (!alc[id].includes(ZS[z])) return;
        as.push([`Peso em ${id}`, enc(z, 1 + k, e), 'pôr']);
        as.push([`outra face em ${id}`, enc(z, 1 + IDS.length + k, e), 'pôr']);
      });
    } else {
      as.push(['recolher', enc(z, 0, e), 'rec']);
      if (!semEco) as.push(['recolher com DE NOVO', enc(z, 0, d <= IDS.length ? d : 0), 'rec']);
    }
    if (prensa.has('A')) as.push([ZS[z] === 'L' ? 'atravessar (L→O)' : 'atravessar (O→L)', enc(ZS[z] === 'L' ? 1 : 0, d, e), 'andar']);
    if (ZS[z] === 'O' && prensa.has('B') && prensa.has('C')) as.push(['sair', enc(2, d, e), 'andar']);
    as.push(['pular na boca', enc(0, 0, e), 'pular']);
  }
  return { acts, start: enc(0, 0, 0), isGoal: (s) => ZS[dec(s).z] === 'S' };
};
const bfs = (G, start = G.start, goal = G.isGoal) => {
  const prev = new Map([[start, null]]);
  const q = [start];
  let g = null;
  for (let i = 0; i < q.length; i++) {
    const s = q[i];
    if (goal(s)) { g = s; break; }
    for (const [m, n] of G.acts[s]) if (!prev.has(n)) { prev.set(n, [s, m]); q.push(n); }
  }
  const path = [];
  if (g !== null) for (let k = g; prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
  return { goal: g, path, seen: prev };
};
const show = (s) => { const { z, d, e } = dec(s); return `${ZS[z]}|dado ${DIE[d]}|eco ${ECO[e]}`; };
const G = build();
const main = bfs(G);
check(main.goal !== null, `há saída, em ${main.path.length} ações: ${main.path.join(' · ')}`);
const L = main.path.length;
// todos os caminhos mínimos: na saída, o eco está em B (e o dado em C)
{
  const dist0 = new Map([[G.start, 0]]);
  const q = [G.start];
  for (let i = 0; i < q.length; i++) for (const [, n] of G.acts[q[i]]) if (!dist0.has(n)) { dist0.set(n, dist0.get(q[i]) + 1); q.push(n); }
  const fins = new Set();
  let n = 0;
  const rec = (s, p) => { if (G.isGoal(s)) { n++; fins.add(show(s)); return; } for (const [, x] of G.acts[s]) if (dist0.get(x) === dist0.get(s) + 1 && dist0.get(x) <= L) rec(x, [...p]); };
  rec(G.start, []);
  check(fins.size === 1 && [...fins][0] === 'S|dado C|eco B', `a solução é única no essencial: ${n} caminhos mínimos (só a ordem de pôr A e B muda), todos saindo com o eco em B e o dado em C`);
}
const all = [...bfs(G, G.start, () => false).seen.keys()];
// toda saída, por qualquer caminho, tem o eco em B
{
  const saidas = all.filter((s) => G.isGoal(s)).map(show);
  check(saidas.every((x) => x.endsWith('eco B')), `toda saída possível tem o eco em B: ${[...new Set(saidas)].join('; ')}`);
}
check(bfs(build({ semEco: true })).goal === null, 'sem o eco (recolher sempre solta a placa, o hábito do capítulo 2) não há saída: B e C ao mesmo tempo, com o jogador no oeste, pedem dois dados');
for (const id of IDS) {
  const alc = { ...ALC, [id]: [] };
  check(bfs(build({ alc })).goal === null, `sem a placa ${id} (fora de alcance), não há saída`);
}
// se B se alcançasse do oeste, o eco poderia ficar em qualquer uma (a ideia sumiria): a geometria é que obriga
{
  const alc = { ...ALC, B: [...ALC.B, 'O'] };
  const G2 = build({ alc });
  const saidas = [...bfs(G2, G2.start, () => false).seen.keys()].filter((s) => G2.isGoal(s)).map(show);
  check(saidas.some((x) => x.endsWith('eco C')), '(contraprova) se B se alcançasse do oeste, o eco em C também sairia: é o alcance que faz de B a placa do eco');
}
{
  const presos = all.filter((s) => !G.isGoal(s) && bfs(G, s).goal === null);
  check(presos.length === 0, `ninguém fica preso: dos ${all.length} estados alcançáveis, todos ainda levam à saída (do oeste sem a ponte, a boca leva de volta à entrada)`);
}

// ══ 3. A IDEIA ══
console.log('\n3. A ideia: o eco segura o que fica para trás');
{
  // o 1º eco que um jogador faz é o da ponte (quer atravessar e levar o dado): sai, mas não pela ponte que ele segura
  const ecoA = enc(0, 0, 1 + IDS.indexOf('A'));
  const r = bfs(G, ecoA);
  const semPular = bfs({ ...G, acts: G.acts.map((as) => as.filter(([m]) => !m.startsWith('pular'))) }, ecoA);
  check(r.goal !== null && r.path.length > 0, `o eco na ponte (A) leva ao oeste, mas lá falta B: ${semPular.path.length} ações a mais até a saída (${semPular.path.join(' · ')}); o eco tem de ir para B`);
  check(semPular.path.some((m) => m === 'recolher com DE NOVO'), 'e o caminho a partir dele passa por refazer o eco (o novo desfaz o velho: a ponte sobe atrás)');
}
{
  // quem pensa pela metade: descobre o eco mas acha que ele é só da ponte (nunca o faz em B ou C)
  const G3 = { ...G, acts: G.acts.map((as, s) => as.filter(([m, n]) => !(m === 'recolher com DE NOVO' && ['B', 'C'].includes(ECO[dec(n).e])))) };
  check(bfs(G3).goal === null, 'quem acha que o eco é só para segurar a ponte: preso');
}

// ══ 4. A SORTE (L1, sala de espaço) ══
console.log('\n4. A sorte e o custo de testar (L1: sala de espaço; introdução de uma face)');
// o custo de cada ação (s): pôr 5 (andar até a placa e mirar), recolher 1,5, atravessar 6, sair 4, pular na boca 7 (cair, o escuro, voltar)
const custo = (s, a) => (a[2] === 'pôr' ? 5 : a[2] === 'rec' ? 1.5 : a[2] === 'pular' ? 7 : a[0] === 'sair' ? 4 : 6);
const T_PENSAR = 6 * 60;
const pPlano = (n) => {
  let pr = new Map([[G.start, 1]]);
  let hit = 0;
  for (let k = 0; k < n; k++) {
    const nx = new Map();
    for (const [s, p] of pr) {
      if (G.isGoal(s)) continue;
      const as = G.acts[s];
      for (const a of as) nx.set(a[1], (nx.get(a[1]) ?? 0) + p / as.length);
    }
    for (const [s, p] of nx) if (G.isGoal(s)) { hit += p; nx.delete(s); }
    pr = nx;
  }
  return hit;
};
const p1 = pPlano(L);
check(p1 <= 1 / 100, `o plano ao acaso: ${L} ações sorteadas saem 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro, 1 em ${Math.round(1 / pPlano(2 * L)).toLocaleString('pt-BR')})`);
const walker = (useCost) => {
  const T = new Float64Array(NS);
  for (let it = 0; it < 200000; it++) {
    let ch = 0;
    for (const s of all) {
      if (G.isGoal(s)) continue;
      const as = G.acts[s];
      let v = 0;
      for (const a of as) v += ((useCost ? custo(s, a) : 1) + T[a[1]]) / as.length;
      ch = Math.max(ch, Math.abs(v - T[s]) / Math.max(1, v));
      T[s] = v;
    }
    if (ch < 1e-11) break;
  }
  return T[G.start];
};
const wN = walker(false), wT = walker(true);
let seed = 20261213;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const umPorUm = () => {
  let sN = 0, sT = 0;
  const runs = 3000;
  for (let r = 0; r < runs; r++) {
    const tried = new Map();
    let s = G.start, n = 0, t = 0;
    while (!G.isGoal(s) && n < 1e6) {
      const as = G.acts[s];
      let tr = tried.get(s);
      if (!tr) tried.set(s, (tr = new Set()));
      const un = as.map((_, i) => i).filter((i) => !tr.has(i));
      const i = un.length ? un[Math.floor(rnd() * un.length)] : Math.floor(rnd() * as.length);
      tr.add(i);
      t += custo(s, as[i]);
      s = as[i][1];
      n++;
    }
    sN += n;
    sT += t;
  }
  return { n: sN / runs, t: sT / runs };
};
const explorador = () => {
  let sN = 0, sT = 0;
  const runs = 3000;
  for (let r = 0; r < runs; r++) {
    const known = new Map();
    let s = G.start, n = 0, t = 0;
    while (!G.isGoal(s)) {
      const prev = new Map([[s, null]]);
      const q = [s];
      let alvo = null;
      for (let k = 0; k < q.length; k++) {
        const u = q[k];
        const kn = known.get(u) ?? new Map();
        if (kn.size < G.acts[u].length) { alvo = u; break; }
        for (const [i, v] of kn) if (!prev.has(v)) { prev.set(v, [u, i]); q.push(v); }
      }
      if (alvo === null) break;
      const path = [];
      for (let u = alvo; prev.get(u) !== null; u = prev.get(u)[0]) path.unshift(prev.get(u));
      for (const [u, i] of path) { t += custo(u, G.acts[u][i]); n++; }
      s = alvo;
      const kn = known.get(s) ?? new Map();
      known.set(s, kn);
      const un = G.acts[s].map((_, i) => i).filter((i) => !kn.has(i));
      const i = un[Math.floor(rnd() * un.length)];
      kn.set(i, G.acts[s][i][1]);
      t += custo(s, G.acts[s][i]);
      s = G.acts[s][i][1];
      n++;
    }
    sN += n;
    sT += t;
  }
  return { n: sN / runs, t: sT / runs };
};
const U = umPorUm();
const X = explorador();
const min = (s) => `${Math.round(s / 60)} min`;
note(`quem pensa: ${L} ações; T pensar estimado ${min(T_PENSAR)} (uma introdução: descobrir que recolher com o DE NOVO deixa o eco, e que o eco vai na placa que fica para trás)`);
note(`o andarilho cego: ~${Math.round(wN)} ações, ~${min(wT)} (${(wT / T_PENSAR).toFixed(1)} vezes o pensar)`);
note(`«um por um»: ~${Math.round(U.n)} ações, ~${min(U.t)} (${(U.t / T_PENSAR).toFixed(1)} vezes)`);
note(`o explorador que mapeia os ${all.length} estados: ~${Math.round(X.n)} ações, ~${min(X.t)} (${(X.t / T_PENSAR).toFixed(1)} vezes): o elo mais fraco, e ele já sabe que «recolher com o DE NOVO» é uma ação (quem joga tem de descobrir isso)`);
check(wT >= 5 * T_PENSAR, `o andarilho cego custa ${(wT / T_PENSAR).toFixed(1)} vezes o pensar (a lei das salas de espaço pede 5)`);
check(U.t >= 5 * T_PENSAR, `testar à força («um por um») custa ${(U.t / T_PENSAR).toFixed(1)} vezes o pensar`);
check(X.t >= 2 * T_PENSAR, `o explorador custa ${(X.t / T_PENSAR).toFixed(1)} vezes o pensar (a régua de uma introdução, a faixa 2, pede F ≥ 2: 3 vezes para o testador ideal; o explorador é mais esperto que ele: ver o parecer)`);

// ══ 5. O CONTRATO E A RÉGUA ══
console.log('\n5. O contrato do motor e a régua');
check(/eco: true,/.test(ROOM), 'a sala ecoa (`eco: true`)');
check(/recomecar\(\) \{\s*poeInicio\(\);/.test(ROOM) && /reset\(\) \{\s*poeInicio\(\);\s*ctx\.eco\.clear\(\);/.test(ROOM) && /\n    estado,/.test(ROOM), 'recomecar() e reset() põem tudo como no começo (as placas em cima, a ponte de pé, a porta fechada; o reset leva o eco), e estado() o descreve');
check(/skip\(\) \{\s*solved = true;\s*setBridge\(1\);\s*setDoor\(1\);/.test(ROOM), 'resolvida (o jogo salvo, o link de teste), a ponte fica deitada e a porta aberta: a volta pelo capítulo');
note('a sala não tem julgamento: é de espaço e não tem estado sem saída (acima); o único «sim» é passar pela porta. A recusa não entra nesta sala.');
note('Ficha: introdução da face (a 1ª do Eco) · I 3 (cai «recolher solta a placa», a mecânica muda: o dado deixa quem faça por ele; e cai «o eco é para a ponte»: ele vai na placa que fica para trás) · O 2 ((a) o papel: não, sem o eco, que não está escrito; (b) as peças como parecem: não, a ponte é a armadilha; (c) a regra escrita: não; (d) «qual combinação?»: não, é descobrir uma ação) · M 2 (o Eco muda o que o Peso faz: o peso fica sem o dado) · Inf 1 (as correntes no teto dizem o que cada placa move; o balcão do outro lado da boca) · F 2 (o andarilho e o «um por um» passam de 5 vezes; o explorador, ~3) · nota 10 → faixa 2 (a de uma introdução; perto da 3)');
console.log(fail ? '\nFALHOU' : '\nOK: Vertigem: o eco segura a placa que fica para trás (B), a ponte é o hábito, ninguém preso, e testar à força custa mais que pensar.');
process.exit(fail ? 1 : 0);
