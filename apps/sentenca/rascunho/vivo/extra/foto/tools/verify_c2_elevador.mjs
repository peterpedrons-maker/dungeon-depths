// Verifica «A Volta à Biblioteca» (capítulo 2, sala 9, nível 6: o elevador; docs/cap2/puzzles.md, ficha s9, 3ª rodada; no jogo com ?cap2=1,
// src/scene/rooms/c2elevador.ts; DESIGN.md §134) e o Museu que pesa nomes (opcional, B10).
// Uso: node tools/verify_c2_elevador.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA = ` e `; // fim da SALA` em rooms/c2elevador.ts (as medidas, as massas, as cordas).
//
// A SALA (3ª rodada, contra o motor e a planta): o POÇO DO ELEVADOR, ao lado da Biblioteca (a leste das alas do Museu e da Aula), no lugar do
// «8b» da planta. Entra-se embaixo (-8, a saída da s8); uma ESCADA sobe 6,5 m até o PATAMAR (-1,5, o térreo da Biblioteca: ali fica, reservado,
// o lugar da porta nova); a GAIOLA sobe do patamar ao ALTO (+7,3, o 2º andar da Biblioteca), onde fica a porta da sala.
// A corrente na roda (`pesoRoda.ts`: o mais pesado desce; IGUAL, fica onde está; a Casa não pesa gente):
//   a GAIOLA: um GRANDE e um PEQUENO aparafusados embaixo do piso (3, à vista de baixo);
//   o CESTO: vazio, com um GRANDE pendurado num braço (corda k1) e um PEQUENO noutro (corda k2): 3. IGUAL: a gaiola está lá em cima e fica.
// O curso é 8,8 m. Com a gaiola em cima, o cesto está no fundo do poço do contrapeso, embaixo, ao pé da entrada (as cordas à vista da borda
// aberta do poço); com a gaiola no patamar, o cesto está 0,7 m acima do piso do patamar, ao lado da gaiola: de dentro dela, o dado se põe nele.
// A PASSAGEM (docs/DIFICULDADE.md §11.2, item 12; DESIGN.md §179): a gaiola sobe pela MANIVELA (no patamar e no alto, na parede do fundo, ao lado
// da porta da gaiola). De fora, ela chama a gaiola ao andar; de dentro, parada ali, a leva ao outro andar com o jogador; rodar sempre repõe as
// pedras nas cordas. Provado: de TODO estado alcançável o alto (e o patamar) se alcança só andando, recolhendo e rodando.
// O CAMINHO SEM A MANIVELA (o puzzle de antes, opcional; o segredo, ainda sem recompensa): 1) queimar a corda do PEQUENO (k2): o cesto fica com 2
// e a gaiola (3) desce ao patamar; 2) subir a escada e entrar na gaiola; 3) de dentro, o dado de Peso no cesto: 2 + 2 = 4 contra 3, ela sobe com
// o jogador ao alto. A armadilha: queimar o GRANDE (o «tirar o peso grande»): a gaiola também desce, mas o dado no cesto dá 1 + 2 = 3 = IGUAL e
// ela não sobe. Na régua (seção 4) ele NÃO cumpre a L1 dos segredos (três queimas): a decisão é do Pedro.
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2elevador.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('\nconst SALA = ') + 1;
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 1 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2elevador.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const R = 0.22, EYE = 1.6, HAND_DY = 0.26, PLACE_RANGE = 3.2;
const FOGO = { speed: 8.5, up: 0.12, g: 16 };
const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66; // altura em pixels na tela do celular (a mesma conta das outras salas)

const { X0, X1, Z0, Z1, TETO } = SALA.sala;
const ES = SALA.escada, PA = SALA.patamar, PO = SALA.poco, TO = SALA.topo, RD = SALA.roda, GA = SALA.gaiola, CE = SALA.cesto, AB = SALA.abertura;
const CURSO = SALA.curso;
const DADO = SALA.dado;
const GAIOLA = GA.pesos.reduce((s, v) => s + v, 0);
const CORDAS = SALA.cordas;
const CESTO = CE.peso + CORDAS.reduce((s, c) => s + c.peso, 0);
const cestoTop = PA.y + CE.acima; // o piso do cesto com a gaiola no patamar
const cestoBot = cestoTop - CURSO; // e com a gaiola no alto
const CX = RD.x, CZ = RD.z + RD.r; // o meio do cesto (a corrente desce do lado da frente da roda)
const GZ = RD.z - RD.r; // e o da gaiola (do lado de trás)
const cestoR = { x0: CX - CE.w / 2, x1: CX + CE.w / 2, z0: CZ - CE.w / 2, z1: CZ + CE.w / 2 };

// ══ 1. A MÁQUINA (as massas e o curso) ══
console.log('A máquina');
check(GAIOLA === 3 && CESTO === 3 && DADO === 2, `a gaiola pesa ${GAIOLA} (GRANDE + PEQUENO aparafusados), o cesto ${CESTO} (GRANDE em k1, PEQUENO em k2), o dado 2: IGUAL no começo`);
check(Math.abs(PA.y + CURSO - TO.y) < 1e-6, `a gaiola anda do patamar (${PA.y}) ao alto (${TO.y}): o curso é ${CURSO} m`);
check(Math.abs(GA.x0 + GA.x1 - 2 * RD.x) < 1e-6 && Math.abs(GA.z0 + GA.z1 - 2 * GZ) < 1e-6, 'a corrente da gaiola desce no meio dela, do lado de trás da roda; a do cesto, do lado da frente');
check(cestoR.z0 - 0.15 >= GA.z1 + 0.5, `entre a gaiola e o cesto há ${(cestoR.z0 - GA.z1).toFixed(2)} m de patamar (a guarda da abertura passa ali)`);
const gaiolaTopo = TO.y + GA.alto + 0.4; // (o alto da gaiola lá em cima, com a argola)
check(RD.y - RD.r > gaiolaTopo && RD.y + RD.r < TETO, `a roda (${RD.y - RD.r} a ${RD.y + RD.r}) fica acima da gaiola no alto (${gaiolaTopo.toFixed(1)}) e abaixo do teto (${TETO})`);
check(cestoTop + 1.2 + 0.3 < TO.y - TO.esp, `o cesto no alto (com as correntinhas, ${(cestoTop + 1.2).toFixed(1)}) passa embaixo do piso da galeria de cima (${TO.y - TO.esp})`);

// ══ 2. A LÓGICA: todos os estados (o jogador, a gaiola, as cordas, o dado) ══
// Lugares do jogador: 'baixo' (o chão da entrada), 'patamar', 'gaiola' (dentro dela, onde ela estiver), 'alto'.
// A gaiola (o k da roda): 0 = no alto, 1 = no patamar, 0.5 = parada no MEIO do poço (IGUAL segura no meio: o dado posto numa peça e recolhido
// com ela andando, com as duas pedras nas cordas). O dado: 'mao', 'cesto', 'gaiola'. As cordas: as que ainda seguram.
// De onde se alcança (provado na seção 3, com a geometria): queimar uma corda — de baixo com o cesto no fundo; do patamar ou de dentro da
// gaiola com o cesto em cima. Pôr o dado no cesto — de baixo com o cesto no fundo; do patamar e de dentro da gaiola com o cesto em cima. Pôr o
// dado na gaiola — de dentro dela. Recolher — de qualquer lugar. Com a gaiola no meio, nada (de dentro dela, só o piso dela).
// A MANIVELA (a passagem, DESIGN.md §179), com o dado na mão e tudo parado, do andar em que o jogador está: de DENTRO da gaiola parada ali, a leva
// ao outro andar (com ele); de FORA, a chama a este andar (com ela já ali, só repõe as pedras). Sempre repõe as pedras. Com a gaiola no meio do
// poço, de dentro dela não há manivela (as duas ficam nos andares).
const kDe = (p) => (p === 'patamar' ? 1 : 0);
function simula(manivela, o = {}) {
  const para = o.para ?? true; // (a 1ª chegada ao alto encerra o caminho)
  const so = o.so ?? null; // (só estas ações: para provar a passagem com o mínimo)
  const s0 = o.s0 ?? { p: 'baixo', k: 0, d: 'mao', c: CORDAS.map((c) => c.id), queimou: [], manivela: 0 };
  const key = (s) => `${s.p}|${s.k}|${s.d}|${[...s.c].sort().join('')}`;
  const pesoCesto = (s) => CORDAS.filter((c) => s.c.includes(c.id)).reduce((a, c) => a + c.peso, CE.peso) + (s.d === 'cesto' ? DADO : 0);
  const pesoGaiola = (s) => GAIOLA + (s.d === 'gaiola' ? DADO : 0);
  const assenta = (s) => {
    const g = pesoGaiola(s), c = pesoCesto(s);
    const k = g > c ? 1 : c > g ? 0 : s.k; // o mais pesado desce; IGUAL fica (também no meio)
    return { ...s, k };
  };
  const seen = new Map([[key(s0), { s: s0, prev: null, a: null }]]);
  const fila = [s0];
  const noAlto = (s) => s.p === 'alto' || (s.p === 'gaiola' && s.k === 0);
  const ok = (a) => !so || so.some((x) => a.startsWith(x));
  while (fila.length) {
    const s = fila.shift();
    if (para && noAlto(s)) continue;
    const nx = [];
    const cestoEmCima = s.k === 1, cestoNoFundo = s.k === 0;
    // andar (e cair: quem sai da gaiola parada no meio do poço cai; o escuro e a volta à entrada)
    if (s.p === 'baixo') nx.push(['subir a escada', { ...s, p: 'patamar' }]);
    if (s.p === 'patamar') nx.push(['descer a escada', { ...s, p: 'baixo' }]);
    if (s.p === 'patamar' && s.k === 1) nx.push(['entrar na gaiola', { ...s, p: 'gaiola' }]);
    if (s.p === 'alto' && s.k === 0) nx.push(['entrar na gaiola', { ...s, p: 'gaiola' }]);
    if (s.p === 'gaiola') nx.push(['sair da gaiola', { ...s, p: s.k === 1 ? 'patamar' : s.k === 0 ? 'alto' : 'baixo' }]);
    // o fogo
    const alcancaCorda = (s.p === 'baixo' && cestoNoFundo) || ((s.p === 'patamar' || (s.p === 'gaiola' && s.k === 1)) && cestoEmCima);
    if (s.d === 'mao' && alcancaCorda) for (const c of s.c) nx.push([`queimar ${c}`, { ...s, c: s.c.filter((x) => x !== c), queimou: [...s.queimou, c] }]);
    // o peso
    const alcancaCesto = alcancaCorda;
    const poe = [];
    if (s.d === 'mao' && alcancaCesto) poe.push(['o dado no cesto', 'cesto']);
    if (s.d === 'mao' && s.p === 'gaiola') poe.push(['o dado no piso da gaiola', 'gaiola']);
    for (const [a, d] of poe) {
      nx.push([a, { ...s, d }]);
      // recolher com a gaiola andando: se, sem o dado, os dois lados ficam iguais, a catraca a segura no meio do poço
      const anda = assenta({ ...s, d }).k !== s.k;
      if (anda && pesoGaiola(s) === pesoCesto(s)) nx.push([`${a} e recolher no meio`, { ...s, k: 0.5 }]);
    }
    if (s.d !== 'mao') nx.push(['recolher', { ...s, d: 'mao' }]);
    // a manivela (a passagem)
    if (manivela && s.d === 'mao') {
      const todas = { c: CORDAS.map((c) => c.id), queimou: [], manivela: s.manivela + 1 };
      if (s.p === 'gaiola' && (s.k === 0 || s.k === 1)) nx.push(['a manivela (de dentro)', { ...s, ...todas, k: 1 - s.k }]);
      if (s.p === 'patamar' || s.p === 'alto') {
        const aqui = s.k === kDe(s.p);
        if (!aqui || s.c.length < CORDAS.length) nx.push(['a manivela (de fora)', { ...s, ...todas, k: kDe(s.p) }]);
      }
    }
    for (const [a, t0] of nx) {
      if (!ok(a)) continue;
      const t = assenta(t0);
      const kk = key(t);
      if (seen.has(kk)) continue;
      seen.set(kk, { s: t, prev: key(s), a });
      fila.push(t);
    }
  }
  const caminho = (kk) => {
    const out = [];
    for (let n = seen.get(kk); n.prev; n = seen.get(n.prev)) out.unshift(n.a);
    return out;
  };
  const chegou = [...seen.entries()].filter(([, n]) => noAlto(n.s));
  return { seen, chegou, caminho };
}
const cordasQueimadas = (s) => CORDAS.map((c) => c.id).filter((id) => !s.c.includes(id));

// ── 2a. A PASSAGEM: a manivela leva sempre ──
console.log('\nA passagem (a manivela)');
const P = simula(true);
const pMin = P.chegou.map(([kk]) => P.caminho(kk)).sort((a, b) => a.length - b.length);
const soManivela = simula(true, { so: ['subir', 'entrar', 'a manivela'] });
const viaManivela = soManivela.chegou.map(([kk]) => soManivela.caminho(kk))[0];
check(viaManivela && viaManivela.join(',') === ['subir a escada', 'a manivela (de fora)', 'entrar na gaiola', 'a manivela (de dentro)'].join(','), `do começo, sem puzzle: ${viaManivela ? viaManivela.join(' → ') : '—'}`);
// de TODO estado alcançável (com tudo: o fogo, o peso, a manivela, a gaiola parada no meio), o alto se alcança só com o que não pede pensar:
// andar, recolher, a manivela e, preso na gaiola no meio do poço, o dado no piso dela (o mais simples: ela desce)
const TUDO = simula(true, { para: false });
const PASSA = ['subir', 'descer', 'entrar', 'sair', 'recolher', 'a manivela', 'o dado no piso da gaiola'];
let presos = [], pior = 0;
let presosVolta = [];
for (const [, n] of TUDO.seen) {
  const S = simula(true, { s0: n.s, so: PASSA });
  if (!S.chegou.length) presos.push(n.s);
  else pior = Math.max(pior, Math.min(...S.chegou.map(([kk]) => S.caminho(kk).length)));
  // e a volta: do alto (ou de onde estiver) ao patamar, também só com a manivela
  const V = simula(true, { s0: n.s, so: PASSA, para: false });
  if (![...V.seen.values()].some((m) => m.s.p === 'patamar')) presosVolta.push(n.s);
}
check(presos.length === 0, `de todos os ${TUDO.seen.size} estados alcançáveis (com o fogo, o peso, a manivela e a gaiola no meio), o alto se alcança só andando, recolhendo e rodando a manivela: no máximo ${pior} ações${presos.length ? ` — presos: ${presos.map((s) => `${s.p}/${s.k}/${s.d}/${s.c.join('')}`).join(', ')}` : ''}`);
check(presosVolta.length === 0, 'e de todos eles se volta ao patamar (o térreo da Biblioteca) do mesmo jeito: a passagem anda nos dois sentidos');
check(TUDO.chegou.length > 0 && [...TUDO.seen.values()].some((n) => n.s.k === 0.5), 'a gaiola pode parar no meio do poço (IGUAL segura no meio: o dado posto e recolhido com ela andando); dali, de dentro, o dado no piso a traz ao patamar');

// ── 2b. O CAMINHO SEM A MANIVELA (o puzzle de antes, opcional: o segredo) ──
console.log('\nO caminho sem a manivela (o segredo)');
const L = simula(false);
const sets = new Set(L.chegou.map(([, n]) => cordasQueimadas(n.s).join('+') || 'nada'));
check(L.chegou.length > 0 && sets.size === 1 && sets.has('k2'), `sem a manivela, do começo (o jogador embaixo, a gaiola lá em cima), em TODA 1ª chegada ao alto (${L.chegou.length} estados; ${L.seen.size} alcançáveis) a corda queimada é k2 e só ela: ${[...sets].join(', ')}`);
const melhor = L.chegou.map(([kk]) => L.caminho(kk)).sort((a, b) => a.length - b.length)[0];
console.log(`  o caminho mais curto (${melhor.length} ações): ${melhor.join(' → ')}`);
check(melhor.join(',') === ['queimar k2', 'subir a escada', 'entrar na gaiola', 'o dado no cesto'].join(','), 'é a solução de antes: queimar o PEQUENO, subir, entrar, o dado no cesto');
// a armadilha: queimar o GRANDE
{
  const T = simula(false, { para: false });
  const desce = (c) => [...T.seen.values()].some((n) => n.s.k === 1 && cordasQueimadas(n.s).join('+') === c);
  const sobe = (c) => T.chegou.some(([, n]) => n.s.p === 'gaiola' && cordasQueimadas(n.s).join('+') === c);
  check(desce('k1') && !sobe('k1'), 'queimar o GRANDE (k1) também traz a gaiola, mas dali ninguém sobe nela (com o dado no cesto, 1 + 2 = 3 contra 3: IGUAL)');
  check(desce('k1+k2') && !sobe('k1+k2'), 'queimar as duas: a gaiola desce e o dado sozinho (2) não a levanta');
  check(!desce('') && !sobe(''), 'sem queimar nada a gaiola não desce (pôr o dado no cesto só a aperta mais lá em cima)');
  check(desce('k2') && sobe('k2'), 'queimar só o PEQUENO: desce, e de dentro o dado a leva (2 + 2 = 4 contra 3)');
  const vazia = [...T.seen.values()].some((n) => n.s.p === 'patamar' && n.s.k === 0 && n.s.d === 'cesto');
  check(vazia, 'pôr o dado no cesto do lado de FORA da gaiola: ela sobe vazia (e recolher a traz de volta): o mundo mostra que é preciso estar dentro');
  // a gaiola no meio: só com as duas pedras nas cordas (IGUAL sem o dado), e sem a manivela ninguém chega a ela do começo
  check(![...T.seen.values()].some((n) => n.s.k === 0.5), 'sem a manivela, do começo, a gaiola nunca para no meio (para isso as duas pedras têm de estar nas cordas, e ela no patamar só desce queimando)');
}
// os dois sentidos depois de resolvida (área livre): descer de dentro recolhendo, ou com o dado no piso da gaiola
{
  const LL = simula(true, { para: false });
  const desceDeDentro = [...LL.seen.values()].some((n) => n.s.p === 'gaiola' && n.s.k === 1 && cordasQueimadas(n.s).join() === 'k2' && n.s.d === 'mao');
  check(desceDeDentro, 'depois de subir pelo peso: dentro da gaiola, recolher o dado a traz de volta ao patamar (a lição do Contrapeso)');
}

// ══ 3. A GEOMETRIA (de onde se alcança cada coisa; com as medidas da sala) ══
console.log('\nA geometria e o alcance');
// as quedas e as alturas
const nDeg = ES.n, alto = PA.y / nDeg;
check(alto <= 0.21 + 1e-9 && ES.piso >= 0.25, `a escada: ${nDeg} degraus de ${alto.toFixed(3)} × ${ES.piso} m (o motor sobe sozinho até 0,3)`);
check(Math.abs(ES.z1 - nDeg * ES.piso - PA.z1) < 1e-6, `a escada chega ao patamar (z ${PA.z1})`);
const pedraBaixo = (c, cy) => cy - 0.06 - c.comp - SALA.pedra[c.tam];
const maisBaixa = Math.min(...CORDAS.map((c) => pedraBaixo(c, cestoBot)));
check(PO.y < maisBaixa - 0.1 && PO.y > -3.0, `o fundo do poço do contrapeso (${PO.y}; no mundo ${(PO.y - 8).toFixed(1)}, a aba do subsolo) fica abaixo da pedra mais baixa pendurada (${maisBaixa.toFixed(2)})`);
check(cestoBot + CE.borda < -0.8, `embaixo, o cesto (a borda a ${(cestoBot + CE.borda).toFixed(2)}) fica no fundo do poço do contrapeso, de borda aberta: descer nele é cair no poço (o escuro e a volta à entrada, como nas Pontes Levadiças)`);
check(AB.x0 <= Math.min(...CORDAS.map((c) => c.x)) - SALA.pedra.G / 2 - 0.05 && AB.x1 >= Math.max(...CORDAS.map((c) => c.x)) + SALA.pedra.G / 2 + 0.05 && AB.z0 <= cestoR.z0 - 0.1 && AB.z1 >= cestoR.z1 + 0.1, 'a abertura do patamar deixa passar o cesto e as duas pedras penduradas nos braços');
check(PA.guarda >= 0.5 && cestoTop + CE.borda - PA.y > 1.0, `no patamar, a guarda da abertura (${PA.guarda} m; o retângulo do jogador barra até 1,2) separa o caminho do vão; o cesto em cima (a borda a ${(cestoTop + CE.borda - PA.y).toFixed(2)} m do piso) não é degrau`);

// posicionar: do olho até um ponto do fundo do cesto, ≤ 3,2 m, o olho por cima da borda (vê-se dentro), e a linha passa por cima das guardas
const losOver = (e, p, guards) => guards.every((g) => {
  // g = { z, y } (uma guarda reta em z) ou { x, y }
  const t = g.z !== undefined ? (g.z - e.z) / (p.z - e.z) : (g.x - e.x) / (p.x - e.x);
  if (!(t > 0 && t < 1)) return true;
  return e.y + (p.y - e.y) * t > g.y + 0.04;
});
const pontoCesto = (cy) => ({ x: CX, y: cy + 0.05, z: CZ });
{
  // de dentro da gaiola (no patamar): o jogador encostado na grade da frente (o meio dela) ou no fundo
  const frenteGaiola = { x: RD.x, y: PA.y + EYE, z: GA.z1 - 0.35 };
  const fundoGaiola = { x: RD.x, y: PA.y + EYE, z: GA.z0 + 0.35 };
  const p = pontoCesto(cestoTop);
  const guards = [{ z: GA.z1, y: PA.y + GA.grade }, { z: AB.z0, y: PA.y + PA.guarda }];
  const d1 = Math.hypot(frenteGaiola.x - p.x, frenteGaiola.y - p.y, frenteGaiola.z - p.z);
  const d2 = Math.hypot(fundoGaiola.x - p.x, fundoGaiola.y - p.y, fundoGaiola.z - p.z);
  check(d1 <= PLACE_RANGE && losOver(frenteGaiola, p, guards), `de dentro da gaiola (na grade da frente), o dado se põe no cesto: ${d1.toFixed(2)} m, por cima da grade baixa (${GA.grade} m) e da guarda`);
  console.log(`    (do fundo da gaiola são ${d2.toFixed(2)} m: ${d2 <= PLACE_RANGE ? 'alcança dali mesmo' : 'é preciso chegar à frente'})`);
  check(PA.y + EYE >= cestoTop + CE.borda + 0.3, `o olho (${(PA.y + EYE).toFixed(1)}) fica ${(PA.y + EYE - cestoTop - CE.borda).toFixed(2)} m acima da borda do cesto: vê-se dentro dele`);
  // do patamar, de fora: alcança também (é como se descobre que é preciso estar dentro)
  const fora = { x: AB.x1 + 0.35, y: PA.y + EYE, z: CZ };
  const d3 = Math.hypot(fora.x - p.x, fora.y - p.y, fora.z - p.z);
  check(d3 <= PLACE_RANGE && losOver(fora, p, [{ x: AB.x1, y: PA.y + PA.guarda }]), `do patamar, de fora, também (${d3.toFixed(2)} m): a gaiola sobe vazia`);
  // de baixo, com o cesto no fundo (não serve: a gaiola já está em cima)
  const baixo = { x: CX, y: EYE, z: PO.z1 + 0.1 };
  const pb = pontoCesto(cestoBot);
  const d4 = Math.hypot(baixo.x - pb.x, baixo.y - pb.y, baixo.z - pb.z);
  console.log(`    (de baixo, com o cesto no fundo: ${d4.toFixed(2)} m, ${d4 <= PLACE_RANGE ? 'alcança, e não muda nada: 5 contra 3, ela já está em cima' : 'fora do posicionar (arremessando, cai nele; e não muda nada: 5 contra 3)'})`);
  // do alto: a galeria cobre a coluna do cesto (nada se põe nele lá de cima)
  check(TO.z0 <= cestoR.z0 && TO.z1 >= cestoR.z1, 'do alto não se alcança o cesto: a galeria de cima cobre a coluna dele (só a corrente passa)');
}
// o Fogo nas cordas: o arco baixo (como `arcTo`), até um ponto da corda, sem bater nas lajes, nas guardas, no cesto
function arcoLivre(e, p, obst) {
  const X = Math.hypot(p.x - e.x, p.z - e.z);
  if (X < 0.3 || X > 12) return false;
  const v2 = FOGO.speed ** 2;
  const dy = p.y - e.y;
  const disc = v2 * v2 - FOGO.g * (FOGO.g * X * X + 2 * dy * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (FOGO.g * X));
  const vh = FOGO.speed * Math.cos(th), vy = FOGO.speed * Math.sin(th);
  const T = X / vh;
  for (let s = 0.02; s < T - 0.2 / vh; s += 0.01) {
    const u = (vh * s) / X;
    const x = e.x + (p.x - e.x) * u, z = e.z + (p.z - e.z) * u, y = e.y + vy * s - (FOGO.g * s * s) / 2;
    for (const b of obst) if (x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R && y > b.y0 - R && y < b.y1 + R) return false;
  }
  return true;
}
// O FOGO DE VERDADE (enigmista, DESIGN.md §133.2): o mesmo arremesso do motor, como em verify_c2_levadicas (`voaFogo`): a mão (0,6 m à frente do
// olho, 0,3 à direita, 0,26 abaixo), o arco baixo da mira de Fogo até um ponto da corda, o voo em passos de 1/120 s com a ajuda de mira (0,5 m),
// as caixas (o chão da entrada e a borda do poço, a escada e o parapeito, os lampiões do poço, o cesto, os BRAÇOS, as pedras) com o quique, e a
// zona de queima a cada passo: a menos de R + folga do eixo da corda, do pé da pedra − 0,1 até o alto do braço + R. O `arcoLivre` de antes parava
// 20 cm antes da corda e não tinha o braço: achava caminho, e o jogo não queimava (0 em 14 arremessos do cenógrafo).
const FOLGA = SALA.queima.folga;
const bx = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });
const STAT9 = [bx(X0, X1, PO.y, 0, PO.z1, Z1), bx(ES.x0, X1, PO.y, PA.y, Z0, PA.z1), bx(X0, X1, PA.y - PA.esp, PA.y, AB.z1, PA.z1)];
for (let i = 0; i < ES.n; i++) {
  const zb = ES.z1 - i * ES.piso, h = (i + 1) * (PA.y / ES.n);
  STAT9.push(bx(ES.x0, ES.x1, 0, h, zb - ES.piso, zb), bx(ES.x0 - 0.1, ES.x0, 0, h + 0.9, zb - ES.piso, zb));
}
for (const [x, nx] of [[X0, 1], [PO.x1, -1]]) {
  const lx = x + nx * 0.36, y = -1.55, z = PO.z1 - 0.1;
  STAT9.push(bx(Math.min(x, lx) - 0.1, Math.max(x, lx) + 0.1, y - 0.26, y + 0.15, z - 0.1, z + 0.1));
}
const cestoCaixas = (cy, queimadas = []) => {
  const C = cestoR, out = [bx(C.x0, C.x1, cy - 0.07, cy, C.z0, C.z1)];
  for (const [x0, x1, z0, z1] of [[C.x0, C.x1, C.z0, C.z0 + 0.08], [C.x0, C.x1, C.z1 - 0.08, C.z1], [C.x0, C.x0 + 0.08, C.z0, C.z1], [C.x1 - 0.08, C.x1, C.z0, C.z1]]) out.push(bx(x0, x1, cy, cy + CE.borda, z0, z1));
  for (const c of CORDAS) {
    const a0 = c.x > CX ? C.x1 : C.x0, s = SALA.pedra[c.tam];
    out.push(bx(Math.min(a0, c.x) - 0.04, Math.max(a0, c.x) + 0.04, cy - 0.1, cy - 0.02, CZ - 0.06, CZ + 0.06));
    const y = queimadas.includes(c.id) ? PO.y + s : cy - 0.06 - c.comp;
    out.push(bx(c.x - s / 2, c.x + s / 2, y - s - 0.02, y + 0.04, CZ - s / 2, CZ + s / 2));
  }
  return out;
};
const naZona9 = (c, cy, x, y, z, velha) => {
  const top = cy - 0.06, s = SALA.pedra[c.tam], h = Math.hypot(x - c.x, z - CZ);
  if (velha) return h < 0.24 && y > top - c.comp - s - 0.1 && y < top + 0.1;
  return h < R + FOLGA && y > top - c.comp - s - 0.1 && y < cy - 0.02 + R + 0.03;
};
function collide9(b, P, V, e) {
  const qx = Math.min(b.x1, Math.max(b.x0, P[0])), qy = Math.min(b.y1, Math.max(b.y0, P[1])), qz = Math.min(b.z1, Math.max(b.z0, P[2]));
  let nx = P[0] - qx, ny = P[1] - qy, nz = P[2] - qz;
  const dd = nx * nx + ny * ny + nz * nz;
  if (dd >= R * R) return;
  let pen;
  if (dd > 1e-10) { const d = Math.sqrt(dd); nx /= d; ny /= d; nz /= d; pen = R - d; }
  else { const o = [[P[0] - b.x0, -1, 0, 0], [b.x1 - P[0], 1, 0, 0], [P[1] - b.y0, 0, -1, 0], [b.y1 - P[1], 0, 1, 0], [P[2] - b.z0, 0, 0, -1], [b.z1 - P[2], 0, 0, 1]].sort((u, v) => u[0] - v[0])[0]; [, nx, ny, nz] = o; pen = o[0] + R; }
  P[0] += nx * pen; P[1] += ny * pen; P[2] += nz * pen;
  const vn = V[0] * nx + V[1] * ny + V[2] * nz;
  if (vn < 0) { V[0] -= (1 + e) * vn * nx; V[1] -= (1 + e) * vn * ny; V[2] -= (1 + e) * vn * nz; }
}
// um arremesso de Fogo do olho e até o ponto t da corda c (o cesto em cy); true = queimou
function voaFogo9(e, t, c, cy, velha = false) {
  const top = cy - 0.06, ty = Math.max(top - c.comp + 0.06, Math.min(top - 0.06, top - t * c.comp));
  const tx = c.x, tz = CZ;
  const boxes = [...STAT9, ...cestoCaixas(cy)];
  const dx = tx - e.x, dy = ty - e.y, dz = tz - e.z, L = Math.hypot(dx, dy, dz);
  const fx = dx / L, fz = dz / L, hl = Math.hypot(fx, fz) || 1;
  let hx = e.x + 0.6 * fx - 0.3 * fz / hl, hy = e.y - HAND_DY, hz = e.z + 0.6 * fz + 0.3 * fx / hl;
  const hit = (x, y, z) => boxes.some((b) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2 < R * R);
  { let free = 0; for (let k = 1; k <= 12; k++) { const u = k / 12; if (hit(e.x + (hx - e.x) * u, e.y + (hy - e.y) * u, e.z + (hz - e.z) * u)) break; free = u; } if (free < 1) { hx = e.x + (hx - e.x) * free; hy = e.y + (hy - e.y) * free; hz = e.z + (hz - e.z) * free; } }
  const X = Math.hypot(tx - hx, tz - hz);
  if (X < 0.05) return false;
  const v2 = FOGO.speed ** 2, g = FOGO.g, disc = v2 * v2 - g * (g * X * X + 2 * (ty - hy) * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X)), vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz], V = [((tx - hx) / X) * vh, FOGO.speed * Math.sin(th), ((tz - hz) / X) * vh];
  const dt = 1 / 120;
  for (let i = 0; i < 360; i++) {
    const nx = c.x - P[0], ny = Math.max(top - c.comp + 0.06, Math.min(top - 0.06, P[1])) - P[1], nz = CZ - P[2], nd = Math.hypot(nx, ny, nz);
    if (nd < 0.5 && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
      const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd, k = 1 - Math.exp(-dt * 14);
      V[0] += (nx * sp - V[0]) * k; V[1] += (ny * sp - V[1]) * k; V[2] += (nz * sp - V[2]) * k;
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt; P[1] += V[1] * dt; P[2] += V[2] * dt;
    if (P[1] < PO.y + R) return false;
    if ((!velha || i % 2 === 1) && naZona9(c, cy, P[0], P[1], P[2], velha)) return true;
    if (P[0] < X0 + R || P[0] > X1 - R || P[2] < Z0 + R || P[2] > Z1 - R) return false;
    for (const b of boxes) collide9(b, P, V, 0.5);
    if (Math.hypot(V[0], V[1], V[2]) < 0.45) return false;
  }
  return false;
}
{
  // da borda do poço (aberta), com o cesto no fundo (o começo): de pé na beira (a 5 e a 30 cm dela), de 10 em 10 cm de x. Mais para trás, a borda
  // tapa o arco (a corda fica só 70 cm além dela, 1,7 m abaixo): olhar para dentro do poço é chegar à beira
  const lug = [];
  for (let x = X0 + 0.35; x <= ES.x0 - 0.1 - 0.3 + 1e-9; x += 0.1) for (const dz of [0.05, 0.3]) lug.push({ x, y: EYE, z: PO.z1 + dz });
  const T5 = [0.1, 0.3, 0.5, 0.7, 0.9];
  for (const c of CORDAS) {
    const nova = lug.filter((e) => T5.some((t) => voaFogo9(e, t, c, cestoBot))).length;
    const beira = lug.filter((e) => e.z === PO.z1 + 0.05 && T5.some((t) => voaFogo9(e, t, c, cestoBot))).length;
    const velha = lug.filter((e) => T5.some((t) => voaFogo9(e, t, c, cestoBot, true))).length;
    check(nova >= lug.length / 2 && beira >= (3 * lug.length) / 8 && nova >= 3 * velha, `a corda ${c.id} (${c.tam === 'G' ? 'GRANDE' : 'PEQUENO'}) se queima de baixo, da beira do poço, com o cesto no fundo (o começo), com o arremesso do motor: de ${nova} em ${lug.length} lugares (${beira} de ${lug.length / 2} rente à beira); com a zona velha, só a corda, de ${velha} (aproximado, a 60 quadros)`);
  }
}
{
  const cestoBox = (cy) => ({ ...cestoR, y0: cy - 0.08, y1: cy + CE.borda });
  // o patamar (a laje), com as duas aberturas: a parte da frente da abertura do cesto e a de trás
  const lajeFrente = { x0: X0, x1: X1, z0: AB.z1, z1: PA.z1, y0: PA.y - PA.esp, y1: PA.y };
  const lajeTras = { x0: X0, x1: X1, z0: Z0, z1: AB.z0, y0: PA.y - PA.esp, y1: PA.y };
  const guardaAb = [{ x0: AB.x1, x1: AB.x1 + 0.08, z0: AB.z0, z1: AB.z1, y0: PA.y, y1: PA.y + PA.guarda }, { x0: AB.x0, x1: AB.x1, z0: AB.z1, z1: AB.z1 + 0.08, y0: PA.y, y1: PA.y + PA.guarda }];
  const doPatamar = {};
  for (const c of CORDAS) {
    // de baixo, na borda do poço (aberta), com o cesto no fundo (o começo)
    // (de baixo, com o cesto no fundo: o arremesso de verdade, logo acima)
    // do patamar, com o cesto em cima (só se registra)
    const ptsA = [0.25, 0.5, 0.75].map((t) => ({ x: c.x, y: cestoTop - 0.06 - t * c.comp, z: CZ }));
    doPatamar[c.id] = [{ x: AB.x1 + 0.35, z: CZ }, { x: AB.x1 + 0.35, z: AB.z1 + 0.35 }, { x: 1.6, z: CZ }].some((o) => ptsA.some((p) => arcoLivre({ x: o.x, y: PA.y + EYE - HAND_DY, z: o.z }, p, [cestoBox(cestoTop), ...guardaAb])));
  }
  console.log(`    (do patamar, com o cesto em cima: ${CORDAS.map((c) => `${c.id} ${doPatamar[c.id] ? 'se alcança' : 'fica atrás da guarda'}`).join(', ')}; é por isso que, no caminho sem a manivela, as cordas se queimam de baixo, com o cesto no fundo)`);
  // de baixo não se queima nada com o cesto em cima (a laje do patamar tapa)
  const ptsA = CORDAS.map((c) => ({ x: c.x, y: cestoTop - 0.06 - 0.5 * c.comp, z: CZ }));
  const tapa = ptsA.every((p) => ![-1.6, -0.6, 0.3].some((x) => arcoLivre({ x, y: EYE - HAND_DY, z: PO.z1 + 0.1 }, p, [lajeFrente, lajeTras])));
  console.log(`    (de baixo, com o cesto em cima: ${tapa ? 'a laje do patamar tapa as cordas' : 'ainda se alcança pela abertura'})`);
}
// o que se lê de onde
{
  // as pedras do cesto, de baixo (na borda do poço)
  const dP = Math.hypot(0, EYE - (cestoBot - 0.06 - CORDAS[1].comp * 0.5), CZ - (PO.z1 + 0.3));
  check(PX(SALA.pedra.P, dP) >= 8, `de baixo, o PEQUENO pendurado: ${PX(SALA.pedra.P, dP).toFixed(1)} px no celular (a ${dP.toFixed(1)} m); o GRANDE, ${PX(SALA.pedra.G, dP).toFixed(1)}`);
  // os pesos da gaiola (embaixo do piso dela): no começo, lá no alto, vistos do patamar; com ela no patamar, vistos de baixo, da borda do poço
  const sobG = TO.y - 0.12 - SALA.pedra.P / 2;
  const dG = Math.hypot(GA.x1 + 0.35 - RD.x, sobG - (PA.y + EYE), GA.z1 - 0.2 - GZ);
  const dB = Math.hypot(0, PA.y - 0.12 - SALA.pedra.P / 2 - EYE, PO.z1 + 0.1 - GZ);
  const lajeB = PA.y - PA.esp; // (a linha de baixo até eles passa por baixo da laje do patamar)
  const yNaBorda = EYE + ((PA.y - 0.3 - EYE) * (PO.z1 + 0.1 - GA.z1)) / (PO.z1 + 0.1 - GZ);
  check(PX(SALA.pedra.G, dG) >= 8 && PX(SALA.pedra.P, dB) >= 8 && yNaBorda < lajeB, `os pesos embaixo da gaiola: no começo, do patamar, olhando para cima, o GRANDE a ${PX(SALA.pedra.G, dG).toFixed(1)} px e o PEQUENO a ${PX(SALA.pedra.P, dG).toFixed(1)} (a ${dG.toFixed(1)} m); com a gaiola no patamar, da borda do poço, o PEQUENO a ${PX(SALA.pedra.P, dB).toFixed(1)} (a ${dB.toFixed(1)} m, por baixo da laje)`);
  // a cartela do IGUAL: na gaiola (a catraca dela), de dentro, olhando para o cesto; e a da roda, da galeria de cima
  const dI = Math.hypot(GA.alto - 0.28 - EYE, GA.z1 - 0.125 - (GA.z0 + 0.35));
  const dR = Math.hypot(RD.x + 0.85 - 0.8, RD.y - 0.6 - (TO.y + EYE), RD.z - (TO.z1 - 1.3));
  check(PX(SALA.igual, dI) >= 8 && PX(SALA.igualRoda, dR) >= 8, `a cartela do IGUAL: a da gaiola (${SALA.igual} m), de dentro, a ${PX(SALA.igual, dI).toFixed(1)} px no fundo dela; a da roda (${SALA.igualRoda} m), da galeria de cima, a ${PX(SALA.igualRoda, dR).toFixed(1)} px`);
  // de onde se entra, a gaiola lá no alto passa por cima do patamar e por baixo da galeria (vê-se que há uma gaiola, e onde)
  const e = { x: 0, y: EYE, z: Z1 - 0.6 };
  const p = { x: RD.x, y: TO.y - 0.2, z: GZ };
  const at = (z) => e.y + ((p.y - e.y) * (e.z - z)) / (e.z - p.z);
  check(at(PA.z1) > PA.y + 0.3 && at(TO.z1) < TO.y - TO.esp - 0.1 && at(TO.z0) < TO.y - TO.esp - 0.1, `da entrada, a linha até o fundo da gaiola lá no alto passa por cima do patamar (${at(PA.z1).toFixed(1)} m) e por baixo da galeria (${at(TO.z0).toFixed(1)} m)`);
}
// o lugar da porta nova (o térreo da Biblioteca, DOOR_BIB da planta, z 60 no plano = local -10,5): a parede da direita do caminho do patamar,
// livre de ponta a ponta do vão (o aro tem 1,25 m para cada lado), com o caminho na frente; a manivela fica no fundo, longe dele
{
  const z = SALA.portaNova.z;
  check(z + 1.25 <= PA.z1 && z - 1.25 >= Z0 && ES.x1 === X1 && Math.abs(SALA.manivela.x - X1) > 0.5 && Z0 + 0.5 < z - 1.25, `o lugar da porta nova (parede da direita, z ${z} ± 1,25, no patamar) fica livre, com o caminho do patamar na frente: é ali que a Biblioteca abre a parede`);
}
// a porta, a planta: o alto é o 2º andar, o patamar o térreo
check(Math.abs(TO.y - 8 - 7.3) < 1e-6 && Math.abs(PA.y - 8 + 1.5) < 1e-6, `no mundo, o patamar fica a ${(PA.y - 8).toFixed(1)} (o térreo da Biblioteca) e o alto a +${(TO.y - 8).toFixed(1)} (o 2º andar dela)`);

// ══ 4. O CUSTO DE QUEM NÃO PENSA ══
// A MANIVELA, de onde se roda (o motor: a distância no plano, da câmera ao ponto da manivela, até `manivela.r`, olhando para ela; os pés no
// andar dela, a menos de 0,6 m). De dentro da gaiola: a câmera fica a 0,4 m das grades (o corpo, 0,3, e a grade, 0,1) e, para contar como dentro,
// até 2 cm da porta (a da direita). Do patamar, de fora: na faixa entre a gaiola e o maciço e no maciço, até o vão da porta nova.
{
  const MX = SALA.manivela.x, MZ = Z0 + 0.12 + 0.2, MR = SALA.manivela.r;
  const alcanca = (x, z) => Math.hypot(x - MX, z - MZ) < MR;
  let dentro = 0, dentroOk = 0, porta = 0, portaOk = 0;
  for (let x = GA.x0 + 0.4; x <= GA.x1 - 0.02 + 1e-9; x += 0.02)
    for (let z = GA.z0 + 0.4; z <= GA.z1 - 0.4 + 1e-9; z += 0.02) {
      dentro++;
      if (alcanca(x, z)) dentroOk++;
      if (x >= GA.x1 - 0.32) {
        porta++;
        if (alcanca(x, z)) portaOk++;
      }
    }
  check(portaOk === porta && dentroOk / dentro > 0.3, `de dentro da gaiola, a manivela se roda de toda a faixa da porta (${portaOk} de ${porta} pontos, os últimos 30 cm) e de ${Math.round((100 * dentroOk) / dentro)}% do piso: quem entra pela porta já está ao alcance`);
  // de fora, no patamar: a faixa de 30 cm entre a porta da gaiola e o maciço, e o maciço até 1,5 m da parede do fundo (o corpo fora da caixa da manivela)
  let fora = 0, foraOk = 0;
  for (let x = GA.x1 + 0.3; x <= X1 - 0.3 + 1e-9; x += 0.02)
    for (let z = Z0 + 0.12 + 0.08 + 0.29 + 0.3; z <= Z0 + 1.5; z += 0.02) {
      fora++;
      if (alcanca(x, z)) foraOk++;
    }
  check(foraOk === fora, `de fora, no patamar e no alto (o mesmo lugar, 8,8 m acima), a manivela se roda de todo o canto dela (${foraOk} de ${fora} pontos)`);
  const doVao = Math.hypot(X1 - 0.3 - MX, SALA.portaNova.z - MZ);
  check(doVao > MR, `do vão da porta nova (${doVao.toFixed(2)} m) ela não aparece: é preciso ir até o canto da gaiola`);
}

// ══ 4. O CUSTO: a passagem, e o segredo na régua (docs/DIFICULDADE.md) ══
console.log('\nO custo');
const tQueima = 1.2 + 0.3 + 0.8; // mirar e arremessar, a cena do dado, a corda
const tDesce = CURSO / 1.0 + 1.0; // a gaiola desce (1 m/s, o arranque)
const tSobe = 5 + nDeg * ES.piso / 4.2 + 2; // subir a escada (e entrar)
const tTenta = 1.5 + 0.6 + 1.2; // o dado no cesto, a Casa pesa
const tManivela = CURSO / 1.2 + 1.5; // a manivela: a gaiola anda de um andar ao outro (1,2 m/s), as pedras sobem
const passagem = tSobe + 2 * (1.5 + tManivela);
console.log(`  a passagem: subir a escada, a manivela (a gaiola vem), entrar, a manivela (ela sobe): ~${Math.round(passagem)} s, sem pensar`);
const certo = tQueima + tDesce + tSobe + tTenta + CURSO;
const errado = tQueima + tDesce + tSobe + tTenta + tManivela;
console.log(`  o caminho sem a manivela: uma tentativa certa ~${Math.round(certo)} s; uma errada e a manivela ~${Math.round(errado)} s (sem escuro: área livre)`);
// A RÉGUA (L1: todo segredo, p1 ≤ 1/1000 e o testador ideal ≥ 5 vezes o pensar). O espaço do segredo são as queimas (k1, k2, as duas): três.
const N = 3, tPensar = 60;
const tIdeal = certo + errado; // (o testador que não lê: k1 primeiro, o hábito «tirar o grande»; na média 2 tentativas entre três)
const cumpre = 1 / N <= 1 / 1000 && tIdeal >= 5 * tPensar;
console.log(`  ${cumpre ? '✓' : '!'} a régua do segredo: N = ${N} (p1 = 1 em ${N}); o testador ~${Math.round(tIdeal)} s contra ~${tPensar} s de pensar: ${cumpre ? 'cumpre' : 'NÃO cumpre a L1 (fácil demais para segredo; DESIGN.md §179: a decisão é do Pedro)'}`);

// ══ O MUSEU QUE PESA NOMES (opcional; HISTORIA.md B10; ainda não está no jogo: a Biblioteca não mudou) ══
// Com o Peso, cada pedestal vira uma balança: num prato o objeto, no outro a plaquinha com o nome talhado. «O nome pesa igual à coisa»: todas ficam
// no meio. Há dois pedestais CHAVE (decisão do Pedro, 29/11): o da chave fica no meio; o vazio PENDE para o lado do nome, sempre. E o pedestal do
// DADO está sem o dado de pedra (ele rolou e se partiu no chão, ao pé do pedestal, quando a Casa tremeu no altar do Tribunal): o prato do objeto
// está vazio e o do nome pende, como o da chave. O jogador põe o SEU dado (Peso) no prato vazio do DADO: fica no meio, e o nicho da folha abre.
// No pedestal vazio da CHAVE, o dado não serve: pende para o outro lado (o dado pesa como um GRANDE; a chave, como uma chave).
console.log('\nO Museu que pesa nomes (opcional)');
const OBJ = { porta: 1.5, chave: 0.5, livro: 1, mesa: 1.5, sino: 1, giz: 0.5, dado: 2 }; // pesos dos objetos (o nome pesa o mesmo)
const PED = [
  ...['porta', 'chave', 'livro', 'mesa', 'sino', 'giz'].map((n) => ({ nome: n, obj: OBJ[n] })),
  { nome: 'dado', obj: 0 }, // o dado de pedra caiu
  { nome: 'chave', obj: 0, vazio: true }, // o dela: fica vazio o jogo todo
];
const lado = (o, n) => (Math.abs(o - n) < 1e-9 ? 'meio' : o > n ? 'objeto' : 'nome');
const resolve = (comDado) => PED.map((p, i) => lado(p.obj + (comDado === i ? DADO : 0), OBJ[p.nome]));
const antes = resolve(-1);
check(antes.filter((x) => x === 'meio').length === 6 && antes[6] === 'nome' && antes[7] === 'nome', 'sem o dado: seis no meio; o DADO (sem o dado de pedra) e a CHAVE vazia pendem para o nome');
const abre = PED.map((_, i) => resolve(i)).map((r, i) => ({ i, ok: r[6] === 'meio' && r.filter((x) => x === 'meio').length === 7 })).filter((x) => x.ok);
check(abre.length === 1 && abre[0].i === 6, 'um lugar só põe o Museu inteiro no meio (menos a chave vazia): o dado do jogador no prato do DADO');
check(PED.every((_, i) => resolve(i)[7] !== 'meio'), 'a CHAVE vazia não fica no meio com nada: é a exceção que se vê, e o puzzle não depende dela');

console.log(fail ? '\nFALHOU' : '\nOK: a manivela leva sempre (de todo estado, nos dois sentidos); sem ela, a subida pelo peso tem uma saída só (queimar o PEQUENO e subir de dentro) e a armadilha fecha; tudo se alcança de onde se precisa; o Museu, um lugar só.');
process.exit(fail ? 1 : 0);
