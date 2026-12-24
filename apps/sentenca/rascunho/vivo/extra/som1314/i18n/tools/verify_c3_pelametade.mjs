// Verifica «Pela Metade» (capítulo 3, sala 9; Eco e Peso no vazio; DESIGN.md §204; rooms/c3pelametade.ts; PUZZLES.md Sala 53).
// Uso: node tools/verify_c3_pelametade.mjs
// A sala é de ESPAÇO com julgamento na travessia: a ponte existe até o pilar do meio; a laje P do vão SOBE com o Peso em R (no pilar) até o alto do
// pórtico e CAI sem ele; a língua Z sai do pilar, por cima do rasgo da laje, com o Peso em Q (no norte da galeria). O eco não se mexe (regra 3 do
// motor): o que estava embaixo dele pode sair, e ele fica no ar; e é um peso parado, que a laje subindo não levanta. Cair no vão (ou estar na laje
// quando ela se mexe) é a recusa: a sala volta ao começo e o jogador, à entrada. Este verificador LÊ a sala (o bloco JSON entre `const SALA = ` e
// `; // fim da SALA`), as medidas do motor e o módulo da constelação (src/scene/constelacaoFenda.js), e prova:
//   1. o alcance (de onde se põe ou se arremessa o dado em cada coisa; o alto da laje fora do alcance) e as regras no código;
//   2. a sala como jogo: a travessia, a solução (única no essencial), sem o eco não há, se o eco fosse junto com a língua não há, cada peça é
//      necessária, ninguém preso sem cair;
//   3. a ideia: os hábitos (o eco segura a placa, o dado e o eco somados, a parada no meio do cap. 2, a língua como trava, o eco de outra face)
//      não atravessam;
//   4. a sorte (L1, sala de espaço com julgamento): o plano ao acaso, o andarilho cego, o «um por um» e o explorador que mapeia tudo;
//   5. a gema (a constelação C9): do meio da laje as luzes desenham VER e DE NOVO; de outros lugares, não; a sorte de quem chuta;
//   6. o contrato do motor e a nota na régua.
import { readdirSync, readFileSync } from 'node:fs';
import { brilho, lumes, projeta } from '../src/scene/constelacaoFenda.js';
import { desenhar, lerPontos, assinatura } from '../src/scene/gizPontos.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const src = (p) => readFileSync(new URL(`../src/scene/${p}`, import.meta.url), 'utf8');
const ROOM = src('rooms/c3pelametade.ts');
const PESO = src('pesoFisica.ts');
const ECO = src('engine/eco.ts');
const SCENE = [src('scene.ts'), ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => src(`engine/${f}`))].join('\n').replace(/\bcx\./g, '');
const LEXR = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const LEX = Array.isArray(LEXR) ? LEXR : Object.values(LEXR);
const num = (s, name) => {
  const m = s.match(new RegExp(`const ${name} = (-?[\\d.]+);`));
  if (!m) throw new Error(`não achei ${name}`);
  return +m[1];
};
const a0 = ROOM.indexOf('\nconst SALA = ') + 1;
const a1 = ROOM.indexOf('; // fim da SALA', a0);
const SALA = JSON.parse(ROOM.slice(a0 + 'const SALA = '.length, a1));
const { fenda: F, galeria: GAL, cabeca: CAB, pilar: PIL, vao: VAO, oeste: OES, laje: LJ, lingua: LG } = SALA;
const PL = Object.fromEntries(SALA.placas.map((p) => [p.id, p]));

// ══ 1. O ALCANCE E AS REGRAS NO CÓDIGO ══
console.log('1. O alcance e as regras');
const RANGE = num(SCENE, 'PLACE_RANGE');
const EYE = num(SCENE, 'EYE');
const PR = num(SCENE, 'PR');
const R = num(SCENE, 'R');
const MAXV = num(SCENE, 'MAX_SPEED') * num(SCENE, 'SPRINT');
const ph2 = SCENE.match(/2: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+), e: ([\d.]+), fr: ([\d.]+)/);
const P2 = { speed: +ph2[1], up: +ph2[2], g: +ph2[3], fr: +ph2[5] };
const hand = SCENE.match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
const HAND = { fwd: +hand[1], down: +hand[3] };
const INHERIT = +(SCENE.match(/dieV\.addScaledVector\(moveVel, ([\d.]+)\)/) ?? [])[1];
const TOL = +(PESO.match(/Math\.abs\(p\.x - o\.x\) < half \+ ([\d.]+)/) ?? [])[1];
check([RANGE, EYE, PR, R, MAXV, P2.g, HAND.fwd, INHERIT, TOL].every(Number.isFinite), `as medidas lidas: alcance ${RANGE} m, olho ${EYE} m, raio do jogador ${PR} m, o dado ${R} m, a corrida ${MAXV.toFixed(2)} m/s`);
const dPor = Math.sqrt(RANGE * RANGE - EYE * EYE);
// o arremesso do Peso: o mais longe (correndo, no melhor ângulo, com o que rola) e o mais alto que o meio do dado chega
let dArr = 0;
let hArr = 0;
for (let a = 0; a <= 85; a += 1) {
  const r = (a * Math.PI) / 180;
  const vh = P2.speed * Math.cos(r) + INHERIT * MAXV;
  const vy = P2.speed * (Math.sin(r) + P2.up);
  const t = (vy + Math.sqrt(vy * vy + 2 * P2.g * (EYE - HAND.down - R))) / P2.g;
  dArr = Math.max(dArr, HAND.fwd + vh * t + vh / P2.fr);
  hArr = Math.max(hArr, EYE - HAND.down + (vy * vy) / (2 * P2.g));
}
const MAX = Math.max(dPor, dArr);
note(`(pôr alcança ${dPor.toFixed(2)} m no chão; o arremesso do Peso, correndo, vai a ${dArr.toFixed(2)} m com o que rola, e o meio do dado sobe no máximo a ${hArr.toFixed(2)} m)`);
// os lugares: q = diante de Q (na galeria); m = o pilar (de onde se alcança a língua e R)
const dist = (p, rect) => Math.hypot(Math.max(0, rect[0] - p[0], p[0] - rect[2]), Math.max(0, rect[1] - p[1], p[1] - rect[3]));
const plateRect = (p) => [p.x - p.meia - TOL, p.z - p.meia - TOL, p.x + p.meia + TOL, p.z + p.meia + TOL];
const linguaRect = [LG.x - LG.meia, LG.boca - LG.comp, LG.x + LG.meia, LG.boca];
// a parte da galeria de onde Q se alcança (pondo ou arremessando) e a parte do pilar e da cabeça de onde a língua e R se alcançam
const amostra = (x0, z0, x1, z1) => {
  const out = [];
  for (let x = x0 + PR; x <= x1 - PR + 1e-9; x += 0.1) for (let z = z0 + PR; z <= z1 - PR + 1e-9; z += 0.1) out.push([x, z]);
  return out;
};
const GALP = amostra(GAL.x0, GAL.z0, GAL.x1, GAL.z1);
const PONTE = [...amostra(CAB.x0, CAB.z0, CAB.x1, CAB.z1), ...amostra(PIL.x0 + 0.25, PIL.z0 + 0.25, PIL.x1 - 0.25, PIL.z1)];
const ondeQ = [...GALP, ...PONTE].filter((p) => dist(p, plateRect(PL.Q)) <= MAX);
const ondeZ = [...GALP, ...PONTE].filter((p) => dist(p, linguaRect) <= dPor); // (a língua é estreita: o dado vai nela POSTO)
const ondeR = [...GALP, ...PONTE].filter((p) => dist(p, plateRect(PL.R)) <= MAX);
const ambos = ondeZ.filter((p) => dist(p, plateRect(PL.Q)) <= MAX);
const arrZ = GALP.filter((p) => dist(p, plateRect(PL.Q)) <= MAX && dist(p, linguaRect) <= dArr);
check(ondeQ.length > 0 && ondeQ.every((p) => p[0] > 3), `Q se alcança só da galeria, do lado norte (x > 3; ${ondeQ.length} amostras); do pilar, a mais de ${Math.min(...PONTE.map((p) => dist(p, plateRect(PL.Q)))).toFixed(1)} m`);
check(ondeZ.length > 0 && ondeZ.every((p) => p[1] < CAB.z1), `a língua (estreita: o dado vai nela POSTO) só se alcança da cabeça da ponte e do pilar (${ondeZ.length} amostras)`);
check(ambos.length === 0, `de onde se põe o dado na língua, Q não se alcança nem arremessando correndo (folga ${Math.min(...ondeZ.map((p) => dist(p, plateRect(PL.Q)) - MAX)).toFixed(2)} m): é preciso andar entre as duas`);
note(`(de ${arrZ.length} pontos da galeria, a ~4 m da ponte, um arremesso correndo de sorte cairia na língua, de 24 cm, e Q também se alcança dali: só poupa a caminhada; a ordem e a ideia são as mesmas)`);
check(ondeR.length > 0, `R se alcança do pilar e da cabeça da ponte (${ondeR.length} amostras)`);
check(LJ.alto > EYE + 0.4 && LJ.alto + R > hArr + 0.15, `a laje no alto (${LJ.alto} m) fica acima do olho (${EYE} m) e o dado arremessado não chega em cima dela (o meio dele no máximo a ${hArr.toFixed(2)} m): no alto, nada se põe nela`);
check(LJ.baixo < -3 && OES.z1 - PIL.z0 < -2.5, `sem a laje, o vão (${(PIL.z0 - OES.z1).toFixed(1)} m) e a queda (${-LJ.baixo} m até a laje lá embaixo, ${-F.fundo} m até o fundo) não se atravessam a pé: é cair`);
check(LG.boca - LG.comp > VAO.z0 && LG.boca === VAO.z1 && Math.abs(LG.x - (VAO.x0 + VAO.x1) / 2) < 0.01 && LG.meia < LJ.rasgo, `a língua sai do pilar por cima do rasgo do meio da laje (meia largura ${LG.meia} < ${LJ.rasgo}): a laje passa por ela sem encostar`);
// as regras no código da sala
check(/if \(puxa <= 0\) return LJ\.baixo;/.test(ROOM) && /let alvo: number = LJ\.alto;/.test(ROOM), 'a laje: sem o puxão de R (ou com o dado nela) cai até o fundo das correntes; com ele sobe até o alto do pórtico (não para sozinha no nível)');
check(/if \(h >= lajeY - 0\.03 && h < alvo && puxa <= LJ\.eco\) alvo = Math\.max\(lajeY, h\);/.test(ROOM) && /if \(e\.here && e\.face === 2\) pesa\(e\.pos\);/.test(ROOM), 'subindo, a laje encosta no primeiro peso parado no caminho (o eco do Peso; o dado de Peso na língua) e para ali; descendo, passa');
check(/const puxa = \(plates\.R\.down \? LJ\.puxa : 0\) - LJ\.tara - \(dadoNaLaje\(\) && ctx\.die\.face === 2 \? 2 : 0\);/.test(ROOM) && LJ.puxa - LJ.tara > 0 && LJ.puxa - LJ.tara <= LJ.eco, `os pesos: R puxa ${LJ.puxa}, a laje pesa ${LJ.tara}; o que sobra (${LJ.puxa - LJ.tara}) não levanta o eco (${LJ.eco})`);
check(/const lt = plates\.Q\.down \? 1 : 0;/.test(ROOM), 'a língua: fora enquanto Q está afundada, dentro sem ela');
check(/3\. NÃO se mexe \(fica no ponto da sala onde o dado estava, mesmo que a coisa embaixo dele se mexa\)/.test(ECO) && /now = \{ room: cx\.dieRoom, face: cx\.thrownFace, pos: cx\.dieP\.clone\(\)/.test(ECO), 'o motor do eco: ele nasce no ponto do dado e não se mexe mais (a regra 3, §192): a língua sai de baixo dele e ele fica no ar');
check(/feet < -1\.0 \|\| \(naLajeAgora && anda && !solved\)/.test(ROOM) && /ctx\.recusa\(\{ entrada: true \}\);/.test(ROOM), 'o julgamento: cair no vão, ou estar na laje quando ela se mexe, é a recusa (o escuro, a sala volta ao começo, o jogador à entrada)');

// ══ 2. A SALA COMO JOGO ══
console.log('\n2. A sala como jogo');
// o estado: o jogador (q diante de Q, m no pilar, W do outro lado), o dado (na mão, ou num lugar com uma face), o eco (nenhum, ou num lugar com
// a face), a laje (B embaixo, L no nível, T no alto). Lugares: Q, R, Z (a língua, ou o ar onde ela estava), PB/PL (na laje embaixo / no nível)
const FACES = [1, 2, 3];
const key = (s) => `${s.pl}|${s.die ? s.die.l + s.die.f : '-'}|${s.eco ? s.eco.l + s.eco.f : '-'}|${s.P}`;
const peso = (s, l) => (s.die && s.die.l === l && s.die.f === 2) || (s.eco && s.eco.l === l && s.eco.f === 2);
// `opt`: modelos errados (o que um jogador pode supor) e peças tiradas, para as provas
function settle(s0, opt = {}) {
  const s = { ...s0 };
  const Q = peso(s, 'Q') && !opt.semQ;
  // a língua recolhe: o dado em cima dela cai (volta à mão); o eco fica no ar (no modelo errado, ele «vai junto» e some)
  if (!Q && s.die && s.die.l === 'Z') s.die = null;
  if (!Q && s.eco && s.eco.l === 'Z' && opt.ecoVaiJunto) s.eco = null;
  const Rp = peso(s, 'R') && !opt.semR;
  const deck = s.die && (s.die.l === 'PB' || s.die.l === 'PL') && s.die.f === 2 ? 2 : 0;
  const puxa = (Rp ? LJ.puxa : 0) - LJ.tara - deck;
  const ecoB = s.eco && s.eco.l === 'PB' && s.eco.f === 2;
  const pegaL = peso(s, 'Z') && !opt.semPega;
  let P = s.P;
  if (opt.parar && P === 'L' && puxa !== 0) P = 'L'; // (modelo errado: a laje para onde está, como a catraca do cap. 2)
  else if (puxa > 0) {
    if (P === 'B') P = ecoB && puxa <= LJ.eco ? 'B' : pegaL && puxa <= LJ.eco ? 'L' : 'T';
    else if (P === 'L') P = pegaL && puxa <= LJ.eco ? 'L' : 'T';
  } else if (puxa < 0) P = 'B';
  if (s.die && (s.die.l === 'PB' || s.die.l === 'PL')) s.die = { ...s.die, l: P === 'B' ? 'PB' : P === 'L' ? 'PL' : 'PT' };
  s.P = P;
  return s;
}
const INI = { pl: 'm', die: null, eco: null, P: 'B' };
function acts(s, opt = {}) {
  const out = [];
  if (s.pl === 'W') return out;
  const reach = s.pl === 'q' ? ['Q'] : ['R', 'Z', 'PB', 'PL'];
  out.push([s.pl === 'q' ? 'andar até o pilar' : 'andar até Q', { ...s, pl: s.pl === 'q' ? 'm' : 'q' }, 'andar']);
  if (!s.die) {
    for (const l of reach) {
      if (l === 'Z' && !(peso(s, 'Q') && !opt.semQ)) continue;
      if (l === 'PB' && s.P !== 'B') continue;
      if (l === 'PL' && s.P !== 'L') continue;
      for (const f of FACES) out.push([`o dado ${f === 2 ? 'de Peso' : f === 3 ? 'de Fogo' : 'DE NOVO'} em ${l}`, settle({ ...s, die: { l, f } }, opt), 'por']);
    }
    out.push(['o dado no vazio (volta)', s, 'por']);
  } else {
    out.push(['recolher', settle({ ...s, die: null }, opt), 'rec']);
    if (!opt.semEco && s.die.l !== 'PT') out.push(['recolher com DE NOVO', settle({ ...s, eco: { ...s.die }, die: null }, opt), 'rec']);
  }
  if (s.pl === 'm' && s.P === 'L') out.push(['atravessar', { ...s, pl: 'W' }, 'cruzar']);
  if (s.pl === 'm' && s.P !== 'L' && !opt.semCair) out.push(['pisar no vão (cair)', settle(INI, opt), 'cair']);
  return out;
}
function graph(opt = {}) {
  const ids = new Map();
  const st = [];
  const A = [];
  const id = (s) => {
    const k = key(s);
    if (!ids.has(k)) {
      ids.set(k, st.length);
      st.push(s);
      A.push(null);
    }
    return ids.get(k);
  };
  const s0 = id(settle(INI, opt));
  for (let i = 0; i < st.length; i++) A[i] = acts(st[i], opt).map(([m, n, c]) => [m, id(n), c]);
  return { st, A, s0, goal: (i) => st[i].pl === 'W' };
}
function bfs(G, from = G.s0) {
  const prev = new Map([[from, null]]);
  const q = [from];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    if (G.goal(u)) {
      const p = [];
      for (let k = u; prev.get(k); k = prev.get(k)[0]) p.unshift(prev.get(k)[1]);
      return p;
    }
    for (const [m, v] of G.A[u]) if (!prev.has(v)) {
      prev.set(v, [u, m]);
      q.push(v);
    }
  }
  return null;
}
const G = graph();
const sol = bfs(G);
check(!!sol, `há travessia, em ${sol?.length} ações: ${sol?.join(' · ')}`);
const L = sol.length;
{
  const d = new Map([[G.s0, 0]]);
  const q = [G.s0];
  for (let i = 0; i < q.length; i++) for (const [, v] of G.A[q[i]]) if (!d.has(v)) {
    d.set(v, d.get(q[i]) + 1);
    q.push(v);
  }
  const fins = new Set();
  let n = 0;
  const rec = (u) => {
    if (G.goal(u)) {
      n++;
      fins.add(key(G.st[u]));
      return;
    }
    for (const [, v] of G.A[u]) if (d.get(v) === d.get(u) + 1 && d.get(v) <= L) rec(v);
  };
  rec(G.s0);
  check(fins.size === 1 && [...fins][0] === 'W|R2|Z2|L', `a solução é única no essencial: ${n} caminhos mínimos (só muda de onde se recolhe o 1º eco), todos atravessando com o dado de Peso em R e o eco do Peso no ar, onde a língua estava`);
}
const all = [...G.st.keys()];
{
  const fins = new Set(all.filter((s) => G.goal(s)).map((s) => key(G.st[s])));
  check([...fins].every((k) => k.endsWith('|Z2|L')), `toda travessia possível tem o eco do Peso no lugar da língua (${[...fins].join('; ')})`);
}
check(bfs(graph({ semEco: true })) === null, 'sem o eco (recolher só solta), não há travessia: nada para a laje no nível');
check(bfs(graph({ ecoVaiJunto: true })) === null, 'se o eco fosse junto com a língua (o que ele não faz: a regra 3), não haveria travessia: é o eco que fica no ar que para a laje');
check(bfs(graph({ semQ: true })) === null, 'sem a língua (Q fora de alcance), não há travessia: não há onde o dado pare sobre o vão');
check(bfs(graph({ semR: true })) === null, 'sem R, não há travessia: nada sobe a laje');
check(bfs(graph({ semPega: true })) === null, 'se o eco não parasse a laje que sobe, não haveria travessia');
{
  const Gs = graph({ semCair: true });
  const alc = [...Gs.st.keys()];
  const presos = alc.filter((s) => !Gs.goal(s) && bfs(Gs, s) === null);
  check(presos.length === 0, `ninguém preso sem cair: dos ${alc.length} estados que se alcançam sem pisar no vão, todos ainda levam à travessia (recolher e refazer sempre dá)`);
}

// ══ 3. A IDEIA ══
console.log('\n3. A ideia: o eco fica onde o dado estava, e o que sobe encosta nele');
{
  // o hábito de Vertigem e Temos Visita: o eco segura a placa (aqui, R): a laje vai ao alto
  const s = settle({ ...INI, eco: { l: 'R', f: 2 } });
  check(s.P === 'T', 'o hábito (o eco na placa que move a laje, como em Vertigem): a laje sobe até o alto do pórtico e fica lá, alta demais');
  const s2 = settle({ ...INI, eco: { l: 'R', f: 2 }, die: { l: 'R', f: 2 } });
  check(s2.P === 'T', 'o dado e o eco juntos em R (pesam 4): a laje vai ao alto do mesmo jeito (o puxão maior não para no meio)');
  // a parada no meio do capítulo 2 (recolher com a máquina andando: IGUAL, ela para): aqui não há IGUAL
  check(LJ.puxa !== LJ.tara && LJ.tara !== 0, `a parada do capítulo 2 (recolher com a laje andando, e ela para por IGUAL) não serve: sem o dado, a laje (${LJ.tara}) não fica igual a nada; volta para o fundo`);
  check(bfs(graph({ parar: true })) !== null && !/catraca/.test(ROOM.slice(ROOM.indexOf('const alvoDaLaje'), ROOM.indexOf('const poeInicio'))), '(contraprova) se a laje parasse onde está (a catraca), a regra da sala seria outra: o código não tem catraca, só o fundo, o alto e o peso parado');
  // a língua como trava: fora, com a laje subindo, a laje passa por ela
  const s3 = settle({ ...INI, eco: { l: 'Q', f: 2 }, die: { l: 'R', f: 2 } });
  check(s3.P === 'T', 'a língua como trava (fora, com o dado em R): a laje passa por ela pelo rasgo e vai ao alto');
  // o dado na língua, sem eco nela: o dado não fica lá quando vai para R
  check(bfs(graph({ ecoVaiJunto: true })) === null, 'quem acha que a língua tem de ficar fora no fim (o eco «nela») não acha travessia: só o eco no ar, sem a língua embaixo');
  // o eco de outra face na língua (o do Fogo, o do DE NOVO): não pesa, a laje passa
  const s4 = settle({ ...INI, eco: { l: 'Z', f: 3 }, die: { l: 'R', f: 2 } });
  check(s4.P === 'T', 'o eco do Fogo no lugar da língua não pesa: a laje passa por ele (o eco faz o que o dado fazia ali)');
  // quem pensa pela metade: sabe que o eco para a laje, mas não pensa em refazê-lo na língua (só nas placas)
  const G5 = { ...G, A: G.A.map((as) => as.filter(([m, v]) => !(m === 'recolher com DE NOVO' && G.st[v].eco && G.st[v].eco.l === 'Z'))) };
  check(bfs(G5) === null, 'quem só faz eco nas placas (nunca na língua): sem travessia');
  // o caminho: o eco de Q para a língua: o eco novo desfaz o velho, Q sobe, a língua recolhe, e o eco fica no ar
  const antes = settle({ pl: 'm', die: { l: 'Z', f: 2 }, eco: { l: 'Q', f: 2 }, P: 'B' });
  const depois = settle({ ...antes, eco: { l: 'Z', f: 2 }, die: null });
  check(peso(antes, 'Q') && !peso(depois, 'Q') && depois.eco.l === 'Z', 'o passo da virada: o eco refeito na língua desfaz o de Q; Q sobe, a língua recolhe, e o eco fica no ar sobre o vão (o «um por vez» é o que tira a língua)');
}

// ══ 4. A SORTE (L1) ══
console.log('\n4. A sorte e o custo de testar (L1: sala de espaço com julgamento)');
const C = SALA.custo;
const custo = (c) => C[c];
const T_PENSAR = SALA.pensar * 60;
const pPlano = (n) => {
  let pr = new Map([[G.s0, 1]]);
  let hit = 0;
  for (let k = 0; k < n; k++) {
    const nx = new Map();
    for (const [s, p] of pr) {
      if (G.goal(s)) continue;
      for (const a of G.A[s]) nx.set(a[1], (nx.get(a[1]) ?? 0) + p / G.A[s].length);
    }
    for (const [s, p] of nx) if (G.goal(s)) {
      hit += p;
      nx.delete(s);
    }
    pr = nx;
  }
  return hit;
};
const p1 = pPlano(L);
check(p1 <= 1 / 1000, `o plano ao acaso: ${L} ações sorteadas atravessam 1 vez em ${Math.round(1 / p1).toLocaleString('pt-BR')} (com o dobro, 1 em ${Math.round(1 / pPlano(2 * L)).toLocaleString('pt-BR')})`);
const walker = () => {
  const Tw = new Float64Array(G.st.length);
  for (let it = 0; it < 300000; it++) {
    let ch = 0;
    for (const s of all) {
      if (G.goal(s)) continue;
      const as = G.A[s];
      let v = 0;
      for (const a of as) v += (custo(a[2]) + Tw[a[1]]) / as.length;
      ch = Math.max(ch, Math.abs(v - Tw[s]) / Math.max(1, v));
      Tw[s] = v;
    }
    if (ch < 1e-10) break;
  }
  return Tw[G.s0];
};
let seed = 20261213;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const umPorUm = () => {
  let sT = 0;
  const runs = 2000;
  for (let r = 0; r < runs; r++) {
    const tried = new Map();
    let s = G.s0;
    let t = 0;
    let n = 0;
    while (!G.goal(s) && n < 1e6) {
      const as = G.A[s];
      let tr = tried.get(s);
      if (!tr) tried.set(s, (tr = new Set()));
      const un = as.map((_, i) => i).filter((i) => !tr.has(i));
      const i = un.length ? un[Math.floor(rnd() * un.length)] : Math.floor(rnd() * as.length);
      tr.add(i);
      t += custo(as[i][2]);
      s = as[i][1];
      n++;
    }
    sT += t;
  }
  return sT / runs;
};
const explorador = () => {
  let sN = 0;
  let sT = 0;
  const runs = 2000;
  for (let r = 0; r < runs; r++) {
    const known = new Map();
    let s = G.s0;
    let t = 0;
    let n = 0;
    while (!G.goal(s)) {
      const prev = new Map([[s, null]]);
      const q = [s];
      let alvo = null;
      for (let k = 0; k < q.length; k++) {
        const u = q[k];
        const kn = known.get(u) ?? new Map();
        if (kn.size < G.A[u].length) {
          alvo = u;
          break;
        }
        for (const [i, v] of kn) if (!prev.has(v)) {
          prev.set(v, [u, i]);
          q.push(v);
        }
      }
      if (alvo === null) break;
      const path = [];
      for (let u = alvo; prev.get(u) !== null; u = prev.get(u)[0]) path.unshift(prev.get(u));
      for (const [u, i] of path) {
        t += custo(G.A[u][i][2]);
        n++;
      }
      s = alvo;
      const kn = known.get(s) ?? new Map();
      known.set(s, kn);
      const un = G.A[s].map((_, i) => i).filter((i) => !kn.has(i));
      const i = un[Math.floor(rnd() * un.length)];
      kn.set(i, G.A[s][i][1]);
      t += custo(G.A[s][i][2]);
      n++;
      s = G.A[s][i][1];
    }
    sN += n;
    sT += t;
  }
  return { n: sN / runs, t: sT / runs };
};
const wT = walker();
const U = umPorUm();
const X = explorador();
const hm = (s) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
note(`quem pensa: ${L} ações; T pensar estimado ${SALA.pensar} min (descobrir que nada para a laje no nível; que o eco fica onde o dado estava, mesmo com a língua saindo de baixo; que refazer o eco na língua é o que a recolhe; e que a laje que sobe encosta nele)`);
note(`o andarilho cego: ~${hm(wT)} (${(wT / T_PENSAR).toFixed(0)} vezes o pensar)`);
note(`«um por um»: ~${hm(U)} (${(U / T_PENSAR).toFixed(0)} vezes)`);
note(`o explorador que mapeia os ${all.length} estados, sem cair nunca à toa e já sabendo que «recolher com o DE NOVO» é uma ação: ~${Math.round(X.n)} ações, ~${hm(X.t)} (${(X.t / T_PENSAR).toFixed(1)} vezes)`);
check(wT >= 5 * T_PENSAR, `o andarilho cego custa ${(wT / T_PENSAR).toFixed(0)} vezes o pensar (a lei das salas de espaço pede 5)`);
check(U >= 5 * T_PENSAR, `testar à força («um por um») custa ${(U / T_PENSAR).toFixed(0)} vezes o pensar`);
check(X.t >= 5 * T_PENSAR, `o explorador custa ${(X.t / T_PENSAR).toFixed(1)} vezes o pensar (o testador ideal da faixa 3 pede 5)`);

// ══ 5. A GEMA: A CONSTELAÇÃO DA FENDA (C9) ══
console.log('\n5. A gema: a constelação da fenda (C9)');
const CO = SALA.constelacao;
const PAREDES = { leste: F.leste, oeste: F.oeste, norte: F.norte, sul: F.sul, teto: F.teto, fundo: F.fundo };
const gl = (id) => LEX.find((w) => w.id === id).g;
const SETS = [
  { id: CO.norte, s: 1, L: lumes({ olho: CO.olho, sentido: 1, k: CO.k, passo: CO.passo, paredes: PAREDES }, gl(CO.norte)) },
  { id: CO.sul, s: -1, L: lumes({ olho: CO.olho, sentido: -1, k: CO.k, passo: CO.passo, paredes: PAREDES }, gl(CO.sul)) },
];
const meioLaje = [(VAO.x0 + VAO.x1) / 2, (VAO.z0 + VAO.z1) / 2];
check(Math.abs(CO.olho[0] - meioLaje[0]) < 0.01 && Math.abs(CO.olho[2] - meioLaje[1]) < 0.01 && Math.abs(CO.olho[1] - EYE) < 0.01, `o ponto de leitura é o olho de quem está de pé no MEIO DA LAJE (${meioLaje.map((v) => v.toFixed(2)).join(', ')}): só se chega lá com a ponte inteira`);
const naRocha = (l) => {
  const eps = 0.6;
  return Math.abs(l.z - F.leste) < eps || Math.abs(l.z - F.oeste) < eps || Math.abs(l.x - F.norte) < eps || Math.abs(l.x - F.sul) < eps || Math.abs(l.y - F.teto) < eps || Math.abs(l.y - F.fundo) < eps;
};
for (const S of SETS) {
  const exato = S.L.every((l) => {
    const p = projeta(CO.olho, S.s, l);
    return p && Math.hypot(p[0] - l.a, p[1] - l.b) < 1e-6;
  });
  const paredes = new Set(S.L.map((l) => (Math.abs(l.z - F.leste) < 0.6 ? 'leste' : Math.abs(l.z - F.oeste) < 0.6 ? 'oeste' : 'costela')));
  check(exato && S.L.every(naRocha) && S.L.every((l) => l.x > F.sul - 0.01), `${S.id.toUpperCase()} (${S.s > 0 ? 'norte' : 'sul'}): ${S.L.length} luzes, todas na rocha (${[...paredes].join(', ')}), e do olho elas caem exatamente na grade do glifo`);
}
// de outros lugares: cada luz fica no fundo de um furinho apontado para o olho de quem lê (`cone`): quantas se veem de cada lugar, e o quanto o
// desenho das que se veem entorta (a paralaxe: o pior ponto, depois de ajustar tamanho e lugar da grade, em frações do passo)
const torto = (p, S) => {
  const pr = S.L.filter((l) => l.no).map((l) => [projeta(p, S.s, l), [l.a, l.b]]);
  if (pr.some(([q]) => !q)) return Infinity;
  const n = pr.length;
  let sA = 0;
  let sB = 0;
  let sAA = 0;
  let sx = 0;
  let sy = 0;
  let sAx = 0;
  for (const [[x, y], [A, B]] of pr) {
    sA += A;
    sB += B;
    sAA += A * A + B * B;
    sx += x;
    sy += y;
    sAx += A * x + B * y;
  }
  const sc = (sAx - (sA * sx + sB * sy) / n) / (sAA - (sA * sA + sB * sB) / n);
  const u = (sx - sc * sA) / n;
  const v = (sy - sc * sB) / n;
  let e = 0;
  for (const [[x, y], [A, B]] of pr) e = Math.max(e, Math.hypot(x - (sc * A + u), y - (sc * B + v)) / Math.abs(sc * CO.k));
  return e;
};
const vistas = (p, S) => S.L.filter((l) => brilho(p, l, CO.olho, CO.cone) > 0.5);
{
  check(/smoothstep\(uOut, uIn, dot\(aimW, toCam\)\)/.test(ROOM) && Array.isArray(CO.cone), `cada luz fica no fundo de um furinho apontado para o meio da laje: inteira até ${CO.cone[0]}° fora da linha dele, apagada a ${CO.cone[1]}° (o shader da sala faz a conta de brilho())`);
  const o = CO.olho;
  const lugares = [
    ['no ponto', o],
    ['a 20 cm', [o[0] + 0.2, EYE, o[2]]],
    ['a 40 cm', [o[0], EYE, o[2] + 0.4]],
    ['agachado na laje (olho a 1,0)', [o[0], 1.0, o[2]]],
    ['na beira do pilar', [1.0, EYE, PIL.z0 + 0.4]],
    ['no meio do pilar', [1.0, EYE, (PIL.z0 + PIL.z1) / 2]],
    ['na cabeça da ponte', [1.0, EYE, (CAB.z0 + CAB.z1) / 2]],
    ['na margem oeste, diante da laje', [1.0, EYE, OES.z1 - 0.5]],
    ['na galeria, diante da ponte', [1.0, EYE, (GAL.z0 + GAL.z1) / 2]],
    ['na galeria, ao norte (Q)', [PL.Q.x, EYE, PL.Q.z]],
  ];
  for (const S of SETS) {
    const nos = S.L.filter((l) => l.no).length;
    const t = lugares.map(([nm, p]) => [nm, vistas(p, S), torto(p, S)]);
    note(`${S.id.toUpperCase()} (${S.L.length} luzes, ${nos} pontos do glifo): ${t.map(([nm, v]) => `${nm} ${v.length}`).join(' · ')}`);
    check(t[0][1].length === S.L.length && t[1][1].length === S.L.length, `${S.id.toUpperCase()}: do ponto e a 20 cm dele, todas as luzes acesas (o desenho inteiro)`);
    const fora = t.slice(4);
    check(fora.every(([, v]) => v.filter((l) => l.no).length < nos), `${S.id.toUpperCase()}: do pilar, da cabeça, da margem oeste e da galeria falta pelo menos um ponto do glifo (de lá, ${fora.map(([, v]) => v.length).join(', ')} luzes)`);
    note(`(a paralaxe, se as luzes se vissem de toda parte: do meio do pilar o pior ponto sairia ${Math.round(100 * t[5][2])}% de um passo; da galeria, ${Math.round(100 * t[8][2])}%)`);
  }
}
// a fechadura: as duas casas de pontos; o glifo a giz é lido pelo mesmo gizPontos.js de Arrepio
{
  const GM = SALA.gema;
  const lexP = LEX.filter((w) => w.g && Array.isArray(w.g.p));
  let s = 77;
  const r2 = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const le = (id) => lerPontos(desenhar(gl(id), GM.S, GM.F, 0.008, r2), GM.S, GM.F, lexP).id;
  check(le(CO.norte) === CO.norte && le(CO.sul) === CO.sul, `a giz (com tremor de 8 mm), ${CO.norte.toUpperCase()} e ${CO.sul.toUpperCase()} nas casas são lidos como eles`);
  check(GM.casas.find((c) => c.le === 'norte').nx === -1 && GM.casas.find((c) => c.le === 'sul').nx === 1, 'a casa do norte fica na parede norte do nicho (escreve-se olhando para o norte, como se lê) e a do sul, na sul');
  const sigs = new Set(lexP.map((w) => assinatura(w.g)).filter(Boolean));
  const N = sigs.size;
  const p1g = 1 / (N * N);
  const cg = 45; // (s: os dois glifos a giz, apagar e escrever de novo)
  const Tideal = ((N * N) / 2) * cg;
  note(`quem não lê e chuta palavras do léxico: ${N} desenhos por casa, ${(N * N).toLocaleString('pt-BR')} pares; ~${cg} s por tentativa`);
  check(p1g <= 1 / 1000 && Tideal >= 5 * 5 * 60, `a sorte da gema: 1 em ${(N * N).toLocaleString('pt-BR')}; o testador que não lê, ~${(Tideal / 86400).toFixed(1)} dias (pensar ~5 min: achar o ponto de leitura)`);
  check(/if \(!gemaAberta && ctx\.chalk\.revision !== rev\)/.test(ROOM) && /nicho\.open\(\);/.test(ROOM) && /if \(!gemaAberta\) for \(const c of casas\) ctx\.chalk\.clear\(c\.mesh\);/.test(ROOM), 'a Casa lê as duas casas quando o giz muda (sem gesto: é um segredo); aberto, o nicho fica (a recusa não fecha um segredo achado)');
}

// ══ 6. O CONTRATO E A RÉGUA ══
console.log('\n6. O contrato do motor e a régua');
check(/eco: true,/.test(ROOM), 'a sala ecoa (`eco: true`)');
check(/recomecar\(\) \{\s*poeInicio\(\);/.test(ROOM) && /reset\(\) \{\s*poeInicio\(\);\s*ctx\.eco\.clear\(\);/.test(ROOM) && /\n    estado,/.test(ROOM), 'recomecar() e reset() põem tudo como no começo (as placas em cima, a língua dentro, a laje no fundo, o giz das casas apagado; o reset leva o eco), e estado() o descreve');
check(/skip\(\) \{\s*solved = true;\s*setLaje\(LJ\.nivel\);/.test(ROOM) && /if \(solved\) return LJ\.nivel;/.test(ROOM), 'resolvida (passou à margem oeste; o jogo salvo, o link de teste), a laje fica no nível: a volta pelo capítulo');
check(/holdsDie: \(\) => Object\.values\(plates\)\.some\(\(p\) => p\.holds\(\)\) \|\| dadoNaLingua\(\) \|\| dadoNaLaje\(\)/.test(ROOM), 'o dado na língua ou na laje não volta sozinho (é preciso recolhê-lo, com ou sem o DE NOVO)');
note('Ficha: sala · I 3 (cai «o eco fica em cima da coisa»: ele fica no LUGAR, e a coisa sai de baixo dele; cai «o eco segura a placa»: aqui ele para o que sobe; e o «um por vez» vira a alavanca que recolhe a língua) · O 3 ((a) o papel: não, nada está escrito; (b) as peças como parecem: não, a língua não é trava nem chão, e o eco não vai na placa; (c) a regra escrita: não; (d) «qual combinação?»: não, é descobrir o que o eco é no espaço) · M 3 (um laço: o eco novo desfaz o velho, a placa sobe, a língua recolhe, o eco fica no ar e para a laje que o Peso em R sobe) · Inf 1 (as correntes e o canal no chão dizem o que cada placa move; Q longe, no norte da galeria) · F 3 · nota 13 → faixa 4 (a régua dá a mais alta que a sala cumpre: M + Inf = 4, o mínimo dela; como a s7). T pensar ~15 min.');
console.log(fail ? '\nFALHOU' : '\nOK: Pela Metade: o eco refeito na língua fica no ar quando ela recolhe, e a laje que sobe encosta nele no nível da ponte; os hábitos não atravessam, e testar à força custa muito mais que pensar. A constelação C9 só se vê do meio da laje.');
process.exit(fail ? 1 : 0);
