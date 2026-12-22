// Verifica «Domingo» (capítulo 3, sala 4; a máquina dos sinos; DESIGN.md §195; rooms/c3domingo.ts; PUZZLES.md Sala 48).
// Uso: node tools/verify_c3_domingo.mjs
// Quatro sinos, cada um com a sua placa (o Peso afunda = o sino bate uma vez; afundada, pelo dado ou pelo eco dele, o sino fica PRESO). A SALA
// DEVOLVE: logo depois de cada nota do jogador, o sino da nota ANTERIOR dele bate de novo, sozinho, se não estiver preso. O JULGAMENTO é o Peso
// em J: a Casa compara as últimas notas que soaram com a partitura da parede. Este verificador LÊ a sala (o bloco SALA) e o código da regra, e prova:
//   1. a sala: os sinos, os números, a partitura (só números que há nos sinos), a placa J longe dos sinos;
//   2. a regra no código: a mesma do modelo daqui (o que soa, o que a sala devolve, o preso, o julgamento das últimas notas);
//   3. a solução: o plano mais curto é UM só (fora o jeito de recolher o dado do último toque);
//   4. a ideia: tocar a partitura nota a nota não serve; sem o eco não há como; o mesmo sino duas vezes; quem pensa pela metade;
//   5. a sorte (L1) e o custo de testar com a recusa (L3); o contrato e a nota.
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const ROOM = readFileSync(new URL('../src/scene/rooms/c3domingo.ts', import.meta.url), 'utf8');
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const S = SALA.partitura.notas;
const NS_ = SALA.sinos.map((s) => s.n);
const K = Math.max(...NS_);

// ══ 1. A SALA ══
console.log('1. A sala');
check(NS_.length === new Set(NS_).size && [...NS_].sort().join() === [...Array(K).keys()].map((i) => i + 1).join(), `${NS_.length} sinos, numerados de 1 a ${K}, fora de ordem na viga (da esquerda para a direita: ${NS_.join(', ')})`);
check(S.every((n) => NS_.includes(n)) && S.length >= 8, `a partitura: ${S.join(' ')} (${S.length} notas, só números que há nos sinos)`);
check(SALA.sinos.every((s) => Math.hypot(s.x - SALA.J.x, SALA.viga.z + SALA.viga.braco - SALA.J.z) > 3), 'a placa J fica longe das placas dos sinos (pôr o dado em J nunca toca um sino)');
check(/kit\.inscribe\(\{ words: S\.map\(\(n\) => NUM\[n\]\)/.test(ROOM) && /kit\.inscribe\(\{ words: \[NUM\[s\.n\]\], x: s\.x, y: VG\.y/.test(ROOM) && /kit\.inscribe\(\{ words: \[NUM\[s\.n\]\], x: s\.x \+ 0\.87/.test(ROOM), 'a partitura na parede do fundo (com o losango do começo) e o número de cada sino na viga e no marco da placa dele');

// ══ 2. A REGRA NO CÓDIGO ══
console.log('\n2. A regra, no código da sala');
check(/onChange: \(down\) => down && tocar\(s\.n\)/.test(ROOM), 'tocar = a placa do sino AFUNDAR (o dado de Peso pousando nela; com ela já afundada pelo eco, o dado não toca nada)');
check(/function tocar\(n: number\) \{\s*heard\.push\(n\);\s*bater\(n, false\);\s*if \(q\) \{\s*const preso = q === n \|\| sino\(q\)\.plate\.down;\s*if \(!preso\) heard\.push\(q\);\s*pend\.push\(\{ n: q, t: tNow \+ SALA\.devolve, muted: preso \}\);\s*\}\s*q = n;/.test(ROOM), 'a sala devolve a nota anterior do jogador logo depois da nova, menos se aquele sino está preso (o eco na placa dele; ou o próprio dado, se é o mesmo sino): então ele só estremece');
check(/heard\.slice\(-S\.length\)\.join\(\) === S\.join\(\)/.test(ROOM) && /pend\.length === 0/.test(ROOM), 'o julgamento: as últimas notas que soaram, na ordem, iguais à partitura (o que soou antes delas não conta)');
check(SALA.devolve < 0.6, `a nota devolvida vem ${SALA.devolve} s depois: antes de qualquer outro gesto do jogador (a ordem do que soa nunca depende da pressa)`);

// ══ O MODELO ══
// o estado: m (quanto da partitura as últimas notas já casam: o autômato do KMP), q (a última nota do jogador; 0 = nenhuma), e (o sino que o eco
// segura; 0 = nenhum), d (o dado: 0 na mão; b = o Peso parado na placa do sino b; K + 1 = parado sem fazer nada: outra face numa placa, ou no chão)
const L = S.length;
const auto = (() => {
  const f = new Array(L + 1).fill(0);
  for (let i = 1, k = 0; i < L; i++) {
    while (k && S[i] !== S[k]) k = f[k];
    if (S[i] === S[k]) k++;
    f[i + 1] = k;
  }
  const d = [];
  for (let m = 0; m <= L; m++) {
    d.push([]);
    for (let x = 0; x <= K; x++) {
      let k = m === L ? f[L] : m;
      while (k && S[k] !== x) k = f[k];
      d[m][x] = S[k] === x ? k + 1 : 0;
    }
  }
  return d;
})();
const model = (o = {}) => {
  const enc = (m, q, e, d) => ((m * (K + 1) + q) * (K + 1) + e) * (K + 2) + d;
  const dec = (s) => ({ d: s % (K + 2), e: Math.floor(s / (K + 2)) % (K + 1), q: Math.floor(s / ((K + 2) * (K + 1))) % (K + 1), m: Math.floor(s / ((K + 2) * (K + 1) * (K + 1))) });
  const NS = (L + 1) * (K + 1) * (K + 1) * (K + 2);
  const START = enc(0, 0, 0, 0);
  const GOAL = NS;
  const acts = [];
  for (let s = 0; s < NS; s++) {
    const { m, q, e, d } = dec(s);
    const as = [];
    acts.push(as);
    if (d === 0) {
      for (let b = 1; b <= K; b++) {
        if (e === b) {
          as.push([`Peso em ${b}`, enc(m, q, e, b), 'pôr', []]); // (a placa já está afundada pelo eco: nada toca)
          continue;
        }
        if (o.semRepetir && q === b) continue;
        const heard = [b];
        // a regra da sala: devolve q depois de b, se q está solto. `o.devolveSempre`: quem acha que o eco não prende (só cala a próxima)
        if (q && q !== b && (q !== e || o.ecoNaoPrende)) heard.push(q);
        let mm = m;
        for (const x of heard) mm = auto[mm][x];
        as.push([`Peso em ${b}`, enc(mm, b, e, b), 'pôr', heard]);
      }
      as.push(['dado parado', enc(m, q, e, K + 1), 'pôr', []]);
      as.push(['Peso em J', m === L ? GOAL : START, 'julgar', m === L ? null : 'recusa']);
    } else {
      as.push(['recolher', enc(m, q, e, 0), 'rec', []]);
      if (!o.semEco) as.push(['recolher com DE NOVO', enc(m, q, d <= K ? d : 0, 0), 'rec', []]);
    }
  }
  acts.push([]);
  return { acts, START, GOAL, NS, dec, enc, isGoal: (s) => s === GOAL };
};
const bfs = (G) => {
  const prev = new Map([[G.START, null]]);
  const qq = [G.START];
  for (let i = 0; i < qq.length; i++) {
    const s = qq[i];
    if (G.isGoal(s)) break;
    for (const [mv, n] of G.acts[s]) if (!prev.has(n)) { prev.set(n, [s, mv]); qq.push(n); }
  }
  if (!prev.has(G.GOAL)) return null;
  const path = [];
  for (let k = G.GOAL; prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
  return path;
};
const allMin = (G, lim = 40) => {
  const dist0 = new Map([[G.START, 0]]);
  const qq = [G.START];
  for (let i = 0; i < qq.length; i++) for (const [, n] of G.acts[qq[i]]) if (!dist0.has(n)) { dist0.set(n, dist0.get(qq[i]) + 1); qq.push(n); }
  const Lmin = dist0.get(G.GOAL);
  const back = new Map([[G.GOAL, 0]]);
  const rev = new Map();
  G.acts.forEach((as, s) => as.forEach(([, n]) => { if (!rev.has(n)) rev.set(n, []); rev.get(n).push(s); }));
  const q2 = [G.GOAL];
  for (let i = 0; i < q2.length; i++) for (const p of rev.get(q2[i]) ?? []) if (!back.has(p)) { back.set(p, back.get(q2[i]) + 1); q2.push(p); }
  const paths = [];
  const rec = (s, p) => {
    if (paths.length >= lim) return;
    if (s === G.GOAL) { paths.push(p); return; }
    for (const [mv, n] of G.acts[s]) if (n !== G.START && dist0.get(n) === dist0.get(s) + 1 && dist0.get(n) + (back.get(n) ?? 1e9) === Lmin) rec(n, [...p, mv]);
  };
  rec(G.START, []);
  return { Lmin, paths };
};
// a essência de um plano: só os toques, e se depois de cada um o eco ficou (*); o jeito de recolher o último toque não importa
const essencia = (p) => {
  const out = [];
  for (let i = 0; i < p.length; i++) if (/^Peso em \d$/.test(p[i])) out.push(p[i].slice(-1) + (p[i + 1] === 'recolher com DE NOVO' ? '*' : ''));
  if (out.length) out[out.length - 1] = out[out.length - 1].replace('*', '');
  return out.join(' ');
};
// o que soa com um plano (a regra da sala, do começo)
const soa = (plano, o = {}) => {
  const heard = [];
  let q = 0;
  let e = 0;
  for (const t of plano.split(' ')) {
    const b = +t[0];
    if (e === b) continue;
    heard.push(b);
    if (q && q !== b && (q !== e || o.ecoNaoPrende)) heard.push(q);
    q = b;
    if (t.endsWith('*')) e = b;
  }
  return heard;
};

// ══ 3. A SOLUÇÃO ══
console.log('\n3. A solução');
const G = model();
const r = allMin(G);
const ess = [...new Set(r.paths.map(essencia))];
const SOL = ess[0] ?? '';
check(r.Lmin && ess.length === 1, `o plano mais curto é um só (${r.Lmin} ações, ${r.paths.length} caminho(s) que só diferem no jeito de recolher o último toque): ${SOL} (* = recolher com o DE NOVO: o eco fica na placa e prende o sino) e o Peso em J`);
check(soa(SOL).join('') === S.join(''), `o que soa: ${soa(SOL).join(' ')} = a partitura`);
{
  const toques = SOL.split(' ');
  const devolvidas = soa(SOL).length - toques.length;
  note(`(${toques.length} toques, ${toques.filter((t) => t.endsWith('*')).length} deles presos pelo eco; a sala devolve ${devolvidas} das ${S.length} notas: ${S.length - toques.length} notas não se tocam)`);
}

// ══ 4. A IDEIA ══
console.log('\n4. A ideia: a ordem conta com a repetição');
{
  const ingenua = S.join(' ');
  const h1 = soa(ingenua);
  check(h1.slice(-L).join('') !== S.join(''), `tocar a partitura nota a nota (sem eco): soa ${h1.join(' ')} (${h1.length} notas): a Casa recusa`);
  const impar = S.filter((_, i) => i % 2 === 0).join(' ');
  check(soa(impar).slice(-L).join('') !== S.join(''), `tocar uma sim, uma não (contando que a sala devolve todas): soa ${soa(impar).join(' ')}: recusa`);
  check(bfs(model({ semEco: true })) === null, 'sem o eco não há como (de nenhum jeito, nem tocando a mais antes: a Casa lê as últimas notas): é ele que cala a sala');
  {
    // em QUALQUER plano aceito, quantos ecos no mínimo? (0-1: cada «recolher com DE NOVO» custa 1, o resto 0)
    const dist = new Map([[G.START, 0]]);
    const dq = [G.START];
    while (dq.length) {
      const s0 = dq.shift();
      for (const [mv, n] of G.acts[s0]) {
        const w = mv === 'recolher com DE NOVO' ? 1 : 0;
        const nd = dist.get(s0) + w;
        if (!dist.has(n) || nd < dist.get(n)) {
          dist.set(n, nd);
          if (w) dq.push(n);
          else dq.unshift(n);
        }
      }
    }
    const minEco = dist.get(G.GOAL);
    check(minEco >= 3, `todo plano aceito, de qualquer tamanho, faz pelo menos ${minEco} ecos que prendem um sino (o plano mais curto faz ${SOL.split(' ').filter((t) => t.endsWith('*')).length}): a ideia não se contorna`);
  }
  {
    const sr = bfs(model({ semRepetir: true }));
    const sem = sr ? allMin(model({ semRepetir: true })) : null;
    note(`(quem nunca toca o mesmo sino duas vezes seguidas: ${sr ? `o plano mais curto dele tem ${sem.Lmin} ações (contra ${r.Lmin}): ${sr.join(' · ')}` : 'não acha plano'})`);
    check(!sr || sem.Lmin > r.Lmin, 'tocar o mesmo sino de novo (o próprio dado o prende: a sala não devolve o que o dado segura) é o caminho mais curto; quem não pensa nisso faz mais voltas');
  }
  const meia = bfs(model({ ecoNaoPrende: true }));
  const meiaEss = meia ? essencia(meia) : null;
  check(!meia || soa(meiaEss).slice(-L).join('') !== S.join(''), `quem acha que o eco não PRENDE o sino (só cala a nota seguinte): ${meia ? `o plano dele (${meiaEss}) soa ${soa(meiaEss).join(' ')}: recusa` : 'não acha plano'}`);
  // o que a sala mostra: depois de cada toque, o sino que devolve (ou só estremece) é visível; quem testa entende a regra em poucos toques
  note('(a sala mostra a regra: cada toque faz o sino anterior bater sozinho, com a lanterna fria; preso, ele só estremece. Descobrir que o eco prende é a ideia da sala; o resto é planejar a partitura de trás para a frente)');
}

// ══ 5. A SORTE E O CUSTO ══
console.log('\n5. A sorte e o custo de testar');
// o custo (s): pôr o dado numa placa (andar uns metros) 5; recolher 1,5; o julgamento 6 (+ a recusa: o escuro e a mensagem, 6)
const custo = (a) => (a[2] === 'pôr' ? 5 : a[2] === 'rec' ? 1.5 : 6 + (a[3] === 'recusa' ? 6 : 0));
const T_PENSAR = 15 * 60;
const all = [...(() => { const seen = new Set([G.START]); const qq = [G.START]; for (let i = 0; i < qq.length; i++) for (const [, n] of G.acts[qq[i]]) if (!seen.has(n)) { seen.add(n); qq.push(n); } return seen; })()];
const pPlano = (n) => {
  let pr = new Map([[G.START, 1]]);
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
const p1 = pPlano(r.Lmin);
check(p1 <= 1 / 1000, `o plano ao acaso: ${r.Lmin} ações sorteadas são aceitas 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro de ações, 1 em ${Math.round(1 / pPlano(2 * r.Lmin)).toLocaleString('pt-BR')})`);
const walker = () => {
  const T = new Float64Array(G.NS + 1);
  for (let it = 0; it < 100000; it++) {
    let ch = 0;
    for (const s of all) {
      if (G.isGoal(s)) continue;
      const as = G.acts[s];
      let v = 0;
      for (const a of as) v += (custo(a) + T[a[1]]) / as.length;
      ch = Math.max(ch, Math.abs(v - T[s]) / Math.max(1, v));
      T[s] = v;
    }
    if (ch < 1e-9) break;
  }
  return T[G.START];
};
let seed = 20261213;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
// o explorador que VÊ o estado inteiro (inclusive quanto da partitura já casou, o que quem não lê não vê): mapeia o grafo e julga em cada estado
// novo. É o testador mais forte possível sem planejar (um limite por baixo do custo de quem não pensa)
const explorador = () => {
  let sT = 0;
  const runs = 300;
  for (let rr = 0; rr < runs; rr++) {
    const known = new Map();
    let s = G.START;
    let t = 0;
    while (!G.isGoal(s)) {
      const prev = new Map([[s, null]]);
      const qq = [s];
      let alvo = null;
      for (let k = 0; k < qq.length; k++) {
        const u = qq[k];
        const kn = known.get(u) ?? new Map();
        if (kn.size < G.acts[u].length) { alvo = u; break; }
        for (const [i, v] of kn) if (!prev.has(v)) { prev.set(v, [u, i]); qq.push(v); }
      }
      if (alvo === null) break;
      const path = [];
      for (let u = alvo; prev.get(u) !== null; u = prev.get(u)[0]) path.unshift(prev.get(u));
      for (const [u, i] of path) t += custo(G.acts[u][i]);
      s = alvo;
      const kn = known.get(s) ?? new Map();
      known.set(s, kn);
      const un = G.acts[s].map((_, i) => i).filter((i) => !kn.has(i));
      const i = un[Math.floor(rnd() * un.length)];
      kn.set(i, G.acts[s][i][1]);
      t += custo(G.acts[s][i]);
      s = G.acts[s][i][1];
    }
    sT += t;
  }
  return sT / runs;
};
const wT = walker();
const Xp = explorador();
const h = (s) => (s > 3600 * 48 ? `~${Math.round(s / 86400).toLocaleString('pt-BR')} dias` : s > 5400 ? `~${(s / 3600).toFixed(1)} h` : `~${Math.round(s / 60)} min`);
note(`quem pensa: ${r.Lmin} ações (~${Math.round(r.paths[0].reduce((a, m) => a + (m.startsWith('Peso') || m === 'dado parado' ? 5 : m.startsWith('recolher') ? 1.5 : 6), 0))} s de mão); T pensar estimado ${T_PENSAR / 60} min (ver a sala devolver, descobrir que o eco prende, planejar a partitura)`);
note(`o andarilho cego: ${h(wT)} (${(wT / T_PENSAR).toFixed(0)} vezes o pensar)`);
note(`o explorador que vê o estado inteiro (${all.length} estados): ${h(Xp)} (${(Xp / T_PENSAR).toFixed(1)} vezes o pensar)`);
check(wT >= 5 * T_PENSAR && Xp >= 5 * T_PENSAR, 'o andarilho e o explorador custam mais de 5 vezes o pensar');

// ══ O CONTRATO E A RÉGUA ══
console.log('\n6. O contrato do motor e a régua');
check(/eco: true,/.test(ROOM), 'a sala ecoa (`eco: true`)');
check(/if \(!solved && !judged && J\.down && ctx\.die\.state === 'rest' && ctx\.die\.face === 2\) \{/.test(ROOM) && /\} else ctx\.recusa\(\);/.test(ROOM), 'o julgamento: o Peso parado em J; a partitura certa, a porta abre; senão, a recusa (nunca diz qual nota)');
check(/const poeInicio = \(\) => \{\s*for \(const s of sinos\) \{\s*s\.plate\.reset\(\);/.test(ROOM) && /heard = \[\];\s*q = 0;\s*pend\.length = 0;/.test(ROOM) && /recomecar\(\) \{\s*poeInicio\(\);/.test(ROOM) && /reset\(\) \{\s*poeInicio\(\);\s*ctx\.eco\.clear\(\);/.test(ROOM), 'recomecar() sobe as placas, cala os sinos e esquece o que soou; a recusa leva o eco (motor)');
check(/s\.lamp\.color = cold \? 0xcfd8e8 : 0xffb050;/.test(ROOM) && /s\.shudder = 1;/.test(ROOM) && /th \+= s\.swing\.a/.test(ROOM), 'sem som, cada nota se vê: o sino balança e a lanterna dele acende (quente = o jogador, fria = a sala); o preso só estremece');
note('Ficha: faixa 3 · I 3 (cai «tocar a partitura»: a sala devolve, e a partitura já conta com isso; e o eco ganha um uso novo: não segura uma porta nem um fogo, PRENDE um sino para a sala não devolvê-lo; e o próprio dado prende o sino que acabou de tocar) · O 2 ((a) copiar a partitura não dá o plano; (b) o eco não parece servir para calar; (c) nada escrito diz o que a sala faz; (d) não é «qual combinação?», é uma ordem planejada) · M 3 (o Eco do dado contra o eco da sala: um muda o que o outro faz; e o dado parado na placa também conta) · Inf 1 (a partitura e os números à vista; a regra se vê tocando) · F 3 · nota 12 → faixa 3');
console.log(fail ? '\nFALHOU' : '\nOK: Domingo: a sala devolve a nota anterior; o eco do Peso prende o sino e a cala; o plano mais curto que soa a partitura é um só.');
process.exit(fail ? 1 : 0);
