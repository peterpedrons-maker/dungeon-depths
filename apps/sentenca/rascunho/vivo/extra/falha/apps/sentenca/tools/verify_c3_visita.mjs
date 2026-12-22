// Verifica «Temos Visita» (capítulo 3, sala 2; a 2ª introdução do ECO; DESIGN.md §192; rooms/c3visita.ts; PUZZLES.md Sala 46).
// Uso: node tools/verify_c3_visita.mjs
// O salão (as visitas nos bancos, os braseiros B1 e B2, a placa PH da porta de pedra, a placa J do julgamento diante da porta de saída) e, atrás do
// muro, a sala de dentro (os braseiros FE, na linha da seteira, F2 e F3). Todos os braseiros são de VIGÍLIA: ardem enquanto o dado de Fogo, ou o
// eco dele, está na cesta. A porta de pedra sobe com PH; fechar-se dentro é recusa. O JULGAMENTO é o Peso em J: a Casa abre a porta se a escrita
// dela está acesa pela luz de FE (alimentado), e recusa se não (o escuro, a sala volta ao começo). Este verificador LÊ a sala (o bloco SALA) e o
// motor e prova:
//   1. o alcance (pôr e arremessar, até correndo): o salão e a sala de dentro não se alcançam um do outro; a seteira não deixa o dado passar; o
//      biombo esconde FE da porta de pedra;
//   2. a sala como jogo: a solução (refazer o eco DE FORA), única no essencial; sem o eco, ou com dois ecos de uma vez, não há como;
//   3. a ideia (um eco por vez é ferramenta, não só limite): os hábitos e quem pensa pela metade;
//   4. a sorte (L1) e o custo de testar com a recusa (L3);
//   5. o contrato do motor (a recusa, o recomeçar, o estado) e a nota.
import { readdirSync, readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ROOM = src('rooms/c3visita.ts');
const KIT = src('rooms/c3kit.ts');
const PESO = src('pesoFisica.ts');
const SCENE = [src('scene.ts'), ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => src(`engine/${f}`))].join('\n').replace(/\bcx\./g, '');
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};

// ══ 1. O ALCANCE ══
console.log('1. O alcance');
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { X0, X1, Z0, Z1 } = SALA.caixa;
const MU = SALA.muro;
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const PR = num(SCENE, 'PR');
const R = num(SCENE, 'R');
const MAXV = num(SCENE, 'MAX_SPEED') * num(SCENE, 'SPRINT');
const HALF = +(PESO.match(/const half = o\.half \?\? ([\d.]+);/) ?? [])[1];
const INHERIT = +(SCENE.match(/dieV\.addScaledVector\(moveVel, ([\d.]+)\)/) ?? [])[1];
const hand = SCENE.match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
const HAND = { fwd: +hand[1], down: +hand[3] };
const phys = (n) => {
  const m = SCENE.match(new RegExp(`${n}: \\{ speed: ([\\d.]+), up: ([\\d.]+), g: ([\\d.]+), e: ([\\d.]+), fr: ([\\d.]+)`));
  return { speed: +m[1], up: +m[2], g: +m[3], fr: +m[5] };
};
const P2 = phys(2);
const dPor = Math.sqrt(RANGE * RANGE - EYE * EYE);
let dArr = 0;
for (let a = 0; a <= 85; a++) {
  const r = (a * Math.PI) / 180;
  const vh = P2.speed * Math.cos(r) + INHERIT * MAXV;
  const vy = P2.speed * (Math.sin(r) + P2.up);
  const t = (vy + Math.sqrt(vy * vy + 2 * P2.g * (EYE - HAND.down - R))) / P2.g;
  dArr = Math.max(dArr, HAND.fwd + vh * t + vh / P2.fr);
}
const BR = Object.fromEntries(SALA.braseiros.map((b) => [b.id, b]));
const PL = Object.fromEntries(SALA.placas.map((p) => [p.id, p]));
// as zonas onde o jogador fica: o SALÃO (x < xa) e a sala de DENTRO (x > xb); a porta de pedra é a passagem
const ZONA = { H: [X0 + PR, Z0 + PR, MU.xa, Z1 - PR], I: [MU.xb, Z0 + PR, X1 - PR, Z1 - PR] };
const distZ = (zn, x, z, h) => {
  const [x0, z0, x1, z1] = ZONA[zn];
  return Math.hypot(Math.max(0, x0 - (x + h), x - h - x1), Math.max(0, z0 - (z + h), z - h - z1));
};
note(`(pôr alcança ${dPor.toFixed(2)} m; o arremesso do Peso, correndo, ${dArr.toFixed(2)} m)`);
// as placas: o salão as alcança; de dentro, nem pela porta aberta (o caminho mais curto passa pela porta: a distância da boca dela à placa)
const doorMouth = { x: MU.xb, z: (MU.porta.z0 + MU.porta.z1) / 2 };
for (const id of ['PH', 'J']) {
  const p = PL[id];
  const dDentro = Math.hypot(p.x - doorMouth.x, p.z - doorMouth.z) - HALF - Math.abs(MU.porta.z1 - MU.porta.z0) / 2;
  check(distZ('H', p.x, p.z, HALF) === 0 && dDentro > dArr + 0.3, `${id} só do salão: de dentro, pela porta aberta, fica a ${dDentro.toFixed(1)} m (o arremesso do Peso vai a ${dArr.toFixed(1)})`);
}
// os braseiros de dentro: do salão, só pela seteira (o dado não passa) ou pela porta (o biombo esconde FE)
const slitW = SALA.muro.seteira.z1 - SALA.muro.seteira.z0;
check(slitW < 2 * R, `a seteira tem ${slitW.toFixed(2)} m: o dado (${(2 * R).toFixed(2)} m) não passa; a luz passa`);
check(/wallBox\(MU\.xa, 0, SE\.z0, MU\.xb, SE\.y0, SE\.z1\);/.test(ROOM) && /wallBox\(MU\.xa, SE\.y1, SE\.z0, MU\.xb, H, SE\.z1, M\.wall, false\);/.test(ROOM) && /wallBox\(MU\.xa, 0, Z0, MU\.xb, H, SE\.z0\);/.test(ROOM), 'o muro é sólido para o dado em volta da seteira (as caixas dos dois lados e embaixo e em cima dela)');
{
  // a linha reta de qualquer ponto da boca da porta até FE cruza o biombo (ou o muro norte): FE não se vê da porta
  const B = MU.biombo;
  const fe = BR.FE;
  let livre = 0;
  for (let k = 0; k <= 20; k++) {
    const z = MU.porta.z0 + ((MU.porta.z1 - MU.porta.z0) * k) / 20;
    // o ponto em que a reta da boca (xb, z) a FE cruza z = biombo
    const t = (B.z - z) / (fe.z - z);
    const x = MU.xb + (fe.x - MU.xb) * t;
    if (t > 0 && t < 1 && x > B.x1) livre++;
  }
  check(livre === 0, `o biombo (z ${B.z}, de x ${MU.xb} a ${B.x1}) corta toda reta da porta de pedra a FE: da porta não se vê nem se arremessa direto no braseiro da seteira`);
  note('(uma tabela de Fogo pela porta aberta, batendo na parede norte, poderia cair em FE por sorte: o eco em PH continua sendo preciso para a porta estar aberta, e depois o eco tem de mudar de lugar DE FORA; é a mesma solução)');
}
check(/const FE = vig\.FE;/.test(ROOM) && BR.FE.seteira && BR.FE.z === (SALA.muro.seteira.z0 + SALA.muro.seteira.z1) / 2, 'FE fica na linha da seteira (o mesmo z): a luz dele atravessa o salão até a verga da porta de saída');
check(SALA.braseiros.filter((b) => b.lado === 'dentro').every((b) => distZ('H', b.x, b.z, 0.3) > 0) && SALA.braseiros.filter((b) => b.lado === 'salao').every((b) => distZ('I', b.x, b.z, 0.3) > 0), 'cada braseiro fica do lado dele do muro');
check(/\(ctx\.die\.state === 'rest' && ctx\.die\.face === 3 && inBowl\(ctx\.die\.pos\)\) \|\| \(ctx\.eco\.here && ctx\.eco\.face === 3 && inBowl\(ctx\.eco\.pos\)\)/.test(KIT) && /ctx\.sfx\('spread'\)/.test(KIT), 'a vigília: arde com o dado de Fogo na cesta ou com o eco dele (e o dado não se consome: o som de acender sem a cena de queimar)');

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo');
const ZS = ['H', 'I', 'X'];
const LUG = [...SALA.placas.map((p) => ({ id: p.id, tipo: 'peso', zona: 'H', julga: p.id === 'J' })), ...SALA.braseiros.map((b) => ({ id: b.id, tipo: 'fogo', zona: b.lado === 'dentro' ? 'I' : 'H' }))].filter((l) => !l.julga);
const IDS = LUG.map((l) => l.id);
// o dado: na mão; FAZENDO o que o lugar pede (Peso na placa, Fogo no braseiro); ou parado lá com outra face (não faz nada); ou em J com outra face
const DIE = ['mão', ...IDS, ...IDS.map((i) => i + '~'), 'J~'];
const ECO = ['-', ...IDS];
const enc = (z, d, e) => (z * DIE.length + d) * ECO.length + e;
const dec = (s) => ({ z: Math.floor(s / (DIE.length * ECO.length)), d: Math.floor(s / ECO.length) % DIE.length, e: s % ECO.length });
const NS = ZS.length * DIE.length * ECO.length;
const START = enc(0, 0, 0);
const build = (o = {}) => {
  const acts = [];
  const pedra = (d, e) => (d >= 1 && d <= IDS.length && IDS[d - 1] === 'PH') || (e >= 1 && IDS[e - 1] === 'PH');
  // depois de cada ação: a porta de pedra fechada com o jogador dentro é a recusa (volta tudo ao começo)
  const depois = (z, d, e) => (ZS[z] === 'I' && !pedra(d, e) && !o.semTranca ? [START, 'trancado'] : [enc(z, d, e), null]);
  for (let s = 0; s < NS; s++) {
    const { z, d, e } = dec(s);
    const as = [];
    acts.push(as);
    if (ZS[z] === 'X') continue;
    const add = (m, n, k) => {
      const [t, why] = n;
      as.push([m, t, k, why]);
    };
    if (d === 0) {
      LUG.forEach((l, k) => {
        if (l.zona !== ZS[z]) return;
        add(`${l.tipo === 'peso' ? 'Peso' : 'Fogo'} em ${l.id}`, depois(z, 1 + k, e), 'pôr');
        add(`outra face em ${l.id}`, depois(z, 1 + IDS.length + k, e), 'pôr');
      });
      if (ZS[z] === 'H') {
        // O JULGAMENTO: o Peso em J. A escrita da porta só está acesa com FE ALIMENTADO; o dado está em J, então só o eco o alimenta
        const ok = e >= 1 && IDS[e - 1] === 'FE';
        as.push(['Peso em J', ok ? enc(2, 0, e) : START, 'julgar', ok ? null : 'recusa']);
        as.push(['outra face em J', enc(z, DIE.length - 1, e), 'pôr', null]);
      }
    } else {
      add('recolher', depois(z, 0, e), 'rec');
      const faz = d >= 1 && d <= IDS.length;
      if (!o.semEco) add('recolher com DE NOVO', depois(z, 0, faz ? d : 0), 'rec');
    }
    if (pedra(d, e)) add(ZS[z] === 'H' ? 'entrar' : 'sair de dentro', depois(ZS[z] === 'H' ? 1 : 0, d, e), 'andar');
  }
  return { acts, start: START, isGoal: (s) => ZS[dec(s).z] === 'X' };
};
const bfs = (G, start = G.start, goal = G.isGoal, avoid = () => false) => {
  const prev = new Map([[start, null]]);
  const q = [start];
  let g = null;
  for (let i = 0; i < q.length; i++) {
    const s = q[i];
    if (goal(s)) { g = s; break; }
    for (const [m, n] of G.acts[s]) if (!prev.has(n) && !avoid(n)) { prev.set(n, [s, m]); q.push(n); }
  }
  const path = [];
  if (g !== null) for (let k = g; prev.get(k); k = prev.get(k)[0]) path.unshift(prev.get(k)[1]);
  return { goal: g, path, seen: prev };
};
const show = (s) => { const { z, d, e } = dec(s); return `${ZS[z]}|dado ${DIE[d]}|eco ${ECO[e]}`; };
const G = build();
const main = bfs(G);
const SOL = ['Peso em PH', 'recolher com DE NOVO', 'entrar', 'Fogo em FE', 'sair de dentro', 'recolher com DE NOVO', 'Peso em J'];
check(main.goal !== null && main.path.join() === SOL.join(), `a solução, em ${main.path.length} ações: ${main.path.join(' · ')}`);
const L = main.path.length;
{
  const dist0 = new Map([[G.start, 0]]);
  const q = [G.start];
  for (let i = 0; i < q.length; i++) for (const [, n] of G.acts[q[i]]) if (!dist0.has(n)) { dist0.set(n, dist0.get(q[i]) + 1); q.push(n); }
  const paths = [];
  const rec = (s, p) => { if (G.isGoal(s)) { paths.push(p.join(' · ')); return; } for (const [m, n] of G.acts[s]) if (n !== G.start && dist0.get(n) === dist0.get(s) + 1 && dist0.get(n) <= L) rec(n, [...p, m]); };
  rec(G.start, []);
  const essencia = new Set(paths.map((p) => p.split(' · ').filter((m) => m !== 'entrar' && m !== 'sair de dentro').join(' · ')));
  const ecoFora = paths.every((p) => { const q = p.split(' · '); return q.lastIndexOf('recolher com DE NOVO') > q.indexOf('sair de dentro'); });
  check(essencia.size === 1 && ecoFora, `a solução é única no essencial: ${paths.length} caminhos mínimos (o 1º eco feito antes ou depois de entrar), as mesmas colocações na mesma ordem, e o 2º eco sempre feito do lado de fora`);
}
const all = [...bfs(G, G.start, () => false).seen.keys()];
check(all.filter((s) => G.isGoal(s)).every((s) => show(s).endsWith('eco FE')), 'toda aceitação tem o eco em FE (e o dado em J)');
check(bfs(build({ semEco: true })).goal === null, 'sem o eco não há como: o dado é um só e tem de estar em J');
note('(o jogador que supõe dois ecos de uma vez quer o eco em PH E em FE; com um eco só, é preciso que o novo, em FE, desfaça o velho, em PH, com ele DO LADO DE FORA)');
{
  // o eco tem de MUDAR de lugar: o caminho todo tem dois ecos, e o 2º nasce com o jogador fora
  const s2 = main.path.lastIndexOf('recolher com DE NOVO');
  check(main.path.filter((m) => m === 'recolher com DE NOVO').length === 2 && main.path.indexOf('sair de dentro') < s2, 'dois ecos no caminho: o 1º segura a porta de pedra (PH), o 2º, feito DE FORA, mantém o fogo (FE) e desfaz o 1º (a porta fecha atrás)');
}
{
  // ninguém fica preso: de todo estado alcançável se chega à aceitação (a tranca e a recusa levam ao começo)
  const presos = all.filter((s) => !G.isGoal(s) && bfs(G, s).goal === null);
  check(presos.length === 0, `ninguém fica preso: dos ${all.length} estados alcançáveis, todos ainda levam à porta (fechar-se dentro é a recusa: volta ao começo)`);
}

// ══ 3. A IDEIA ══
console.log('\n3. A ideia: um eco por vez é a ferramenta');
{
  const deDentro = G.acts[enc(1, 1 + IDS.indexOf('FE'), 1 + IDS.indexOf('PH'))].find(([m]) => m === 'recolher com DE NOVO');
  check(deDentro && deDentro[1] === START && deDentro[3] === 'trancado', 'refazer o eco DE DENTRO (com o dado em FE): o eco da porta de pedra se desfaz, ela fecha, o jogador fica trancado: recusa');
  const plain = G.acts[enc(0, 1 + IDS.indexOf('FE'), 1 + IDS.indexOf('PH'))].find(([m]) => m === 'recolher');
  const depois = plain && G.acts[plain[1]].find(([m]) => m === 'Peso em J');
  check(depois && depois[1] === START, 'o hábito (recolher sem o DE NOVO, de fora): FE apaga, a escrita some, o Peso em J é recusado');
  const naPorta = enc(0, 0, 1 + IDS.indexOf('PH'));
  const jPH = G.acts[naPorta].find(([m]) => m === 'Peso em J');
  check(jPH && jPH[1] === START, 'o Peso em J com o eco segurando a porta de pedra (e FE apagado): recusa');
  for (const id of ['F2', 'F3', 'B1', 'B2']) {
    const s = enc(0, 0, 1 + IDS.indexOf(id));
    check(G.acts[s].find(([m]) => m === 'Peso em J')[1] === START, `o eco no braseiro ${id} (aceso, mas a luz dele não chega à porta): recusa`);
  }
}
{
  // quem pensa pela metade: sabe que o eco mantém o fogo, mas nunca o refaz (acha que eco feito é eco que fica): preso
  const G1 = { ...build(), acts: build().acts.map((as, s) => as.filter(([m]) => !(m === 'recolher com DE NOVO' && dec(s).e !== 0))) };
  check(bfs(G1).goal === null, 'quem nunca refaz um eco (o 1º eco é para sempre): não sai');
}

// ══ 4. A SORTE E O CUSTO (L1, L3) ══
console.log('\n4. A sorte e o custo de testar');
// o custo (s): pôr 5, recolher 1,5, entrar ou sair de dentro 6, o julgamento 5 (+ a recusa: o escuro e a mensagem, 6), a tranca 8
const custo = (s, a) => (a[2] === 'pôr' ? 5 : a[2] === 'rec' ? 1.5 + (a[3] === 'trancado' ? 8 : 0) : a[2] === 'julgar' ? 5 + (a[3] === 'recusa' ? 6 : 0) : 6 + (a[3] === 'trancado' ? 8 : 0));
const T_PENSAR = 8 * 60;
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
check(p1 <= 1 / 100, `o plano ao acaso: ${L} ações sorteadas são aceitas 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro, 1 em ${Math.round(1 / pPlano(2 * L)).toLocaleString('pt-BR')})`);
const julgaveis = new Set(all.filter((s) => dec(s).z === 0 && dec(s).d === 0).map((s) => ECO[dec(s).e]));
note(`(o que a Casa lê no julgamento é só onde está o eco: ${julgaveis.size} configurações (${[...julgaveis].join(', ')}). Quem já sabe que a resposta é «o eco em FE com o jogador fora» resolveu a sala: a dificuldade é CHEGAR a esse estado, como numa sala de espaço; por isso a sorte se mede pelo plano ao acaso e pelos testadores)`);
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
  const runs = 2000;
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
  const runs = 2000;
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
const Xp = explorador();
const min = (s) => `${Math.round(s / 60)} min`;
note(`quem pensa: ${L} ações; T pensar estimado ${min(T_PENSAR)} (ver que a luz de FE acende a porta, que o dado tem de estar em J, e que o eco tem de mudar de lugar com o jogador fora)`);
note(`o andarilho cego: ~${Math.round(wN)} ações, ~${min(wT)} (${(wT / T_PENSAR).toFixed(1)} vezes o pensar)`);
note(`«um por um»: ~${Math.round(U.n)} ações, ~${min(U.t)} (${(U.t / T_PENSAR).toFixed(1)} vezes)`);
note(`o explorador que mapeia os ${all.length} estados: ~${Math.round(Xp.n)} ações, ~${min(Xp.t)} (${(Xp.t / T_PENSAR).toFixed(1)} vezes)`);
check(wT >= 5 * T_PENSAR && U.t >= 5 * T_PENSAR, `o andarilho e o «um por um» custam mais de 5 vezes o pensar (${(wT / T_PENSAR).toFixed(0)} e ${(U.t / T_PENSAR).toFixed(0)})`);
check(Xp.t >= 3 * T_PENSAR, `o explorador custa ${(Xp.t / T_PENSAR).toFixed(1)} vezes o pensar (uma introdução, a faixa 2, pede 3)`);

// ══ 5. O CONTRATO E A RÉGUA ══
console.log('\n5. O contrato do motor e a régua');
check(/eco: true,/.test(ROOM), 'a sala ecoa (`eco: true`)');
check(/if \(readK > 0\.95 && FE\.fed\) \{\s*solved = true;\s*ctx\.sfx\('door'\);\s*\} else ctx\.recusa\(\);/.test(ROOM), 'o julgamento: o Peso em J; com a escrita acesa por FE alimentado, a porta abre; senão, a recusa (o escuro, a sala volta ao começo; nunca diz por quê)');
check(/plates\.J\.down && ctx\.die\.state === 'rest' && ctx\.die\.face === 2/.test(ROOM), 'só o dado de Peso PARADO em J pede o julgamento (o gesto do capítulo 2)');
check(/!locked && !solved && hK < 0\.05 && inside\(p\.x\)\) \{\s*locked = true;\s*ctx\.recusa\(\{ entrada: true \}\);/.test(ROOM), 'trancado dentro (a porta de pedra fechada com o jogador do lado de dentro): a recusa, e ele volta à entrada');
check(/const rt = FE\.fed \? 1 : 0;/.test(ROOM), 'a escrita da porta só acende na luz de FE INTEIRO (alimentado): a chama que encolhe depois de o dado sair já não a acende (não dá para correr do braseiro a J)');
check(/recomecar\(\) \{\s*poeInicio\(\);/.test(ROOM) && /reset\(\) \{\s*poeInicio\(\);\s*ctx\.eco\.clear\(\);/.test(ROOM) && /\n    estado,/.test(ROOM), 'recomecar() põe tudo como no começo (as placas em cima, os braseiros apagados, as portas fechadas, a escrita apagada); a recusa leva o eco (motor); estado() o descreve');
note('Ficha: introdução da face (a 2ª do Eco) · I 3 (caem «o eco é para sempre» e «um eco por vez é só limite»: o eco novo desfaz o velho, e é isso que fecha a porta de pedra no tempo certo; e cai «o dado de Fogo acende e volta»: na vigília ele fica e é o fogo) · O 2 ((a) o papel: não; (b) as peças como parecem: não, a seteira e a luz são a pista, o 2º eco é a ferramenta; (c) a regra escrita: só o «ACENDER DE NOVO» que a luz de FE revela, e não diz como; (d) «qual combinação?»: não, é uma ordem) · M 2 (Fogo, Peso e Eco: o eco muda o que a porta de pedra e o braseiro fazem) · Inf 2 (atrás de um estado: a escrita da porta só aparece com FE aceso, e de dentro não se vê a porta) · F 2 (o andarilho e o «um por um» passam de 5 vezes; o explorador, ~3) · nota 11 → faixa 2 (a de uma introdução; nota de faixa 3, mas F fica em 2)');
console.log(fail ? '\nFALHOU' : '\nOK: Temos Visita: o eco segura a porta de pedra para entrar e, refeito DE FORA, mantém o fogo que acende a porta; um eco por vez é a ferramenta; sem saída só a tranca, que é recusa.');
process.exit(fail ? 1 : 0);
