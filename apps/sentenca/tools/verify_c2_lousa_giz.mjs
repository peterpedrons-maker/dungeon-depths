// Verifica «A Lousa de Giz» (capítulo 2, sala 13, nível 7; docs/cap2/puzzles.md, ficha s13, 2ª rodada; no jogo com ?cap2=1,
// src/scene/rooms/c2lousagiz.ts; DESIGN.md §140). Uso: node tools/verify_c2_lousa_giz.mjs
// Este verificador LÊ a sala (o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2lousagiz.ts), o léxico (src/story/lexicon.json) e
// USA o mesmo leitor de giz do jogo (src/scene/gizLer.js, para a folha p25): a lógica, a leitura e a geometria saem da mesma fonte que o jogo usa.
//
// Fogo + Peso + giz: escrever um VERBO no chão. A grade de placas da Lousa de Pedra (s5) e o giz que a Casa lê no chão entre as placas (a regra da
// C8): placa afundada = PONTO, risco de giz de uma placa a outra = LINHA. O modelo no quadro: JULGAR (os pontos 1, 3, 5, 7; as linhas 1-7 e 3-5,
// que se cruzam por cima do centro VAZIO: o poste e o travessão de uma balança). «ACENDER DOIS»: duas cordas.
// O QUE É NOVO (a versão do caminho principal, mais pesada que a C8 e a s5): o CENTRO JÁ COMEÇA AFUNDADO. Um GRANDE está na placa 4, preso a
// uma corrente que sobe numa roda e desce até um CESTO pendurado em cima da placa 3, com um PEQUENO dentro. A roda é a da s3 (pesoRoda.ts): o lado
// mais pesado desce; IGUAL, a peça FICA ONDE ESTÁ. Em cima do cesto pende um PEQUENO numa corda. A Casa só lê com o dado de Peso numa placa LIVRE
// (a regra da s5: ele é o último ponto), depois das duas cordas.
// A armadilha da ficha (a cruz MAIS): o centro já é um ponto, e quem lê o glifo pelo desenho (uma cruz) completa os quatro braços e deixa o meio.
import { readFileSync } from 'node:fs';
import { lerGlifo } from '../src/scene/gizLer.js';

const src = readFileSync(new URL('../src/scene/rooms/c2lousagiz.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2lousagiz.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const W = Object.fromEntries(LEX.map((w) => [w.id, w]));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const key = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const pat = (id) => {
  const g = W[id].g;
  return { p: [...new Set([...(g.p || []), ...(g.l || []).flat()])].sort((a, b) => a - b).join(), l: (g.l || []).map(([a, b]) => key(a, b)).sort().join(), F: g.F || '' };
};
const RC = (i) => [i % 3, Math.floor(i / 3)];
// uma linha do glifo nos vãos de placa a placa que ela cruza (a regra da C8: `unitGaps` em c8.ts)
const unit = (a, b) => {
  const [ca, ra] = RC(a);
  const [cb, rb] = RC(b);
  const n = Math.max(Math.abs(cb - ca), Math.abs(rb - ra));
  return Array.from({ length: n }, (_, s) => key(ca + ((cb - ca) / n) * s + 3 * (ra + ((rb - ra) / n) * s), ca + ((cb - ca) / n) * (s + 1) + 3 * (ra + ((rb - ra) / n) * (s + 1))));
};
const gapsOf = (lines) => (lines ? lines.split(',').flatMap((l) => unit(...l.split('-').map(Number))) : []).sort().join();
const ALVO = pat(SALA.alvo);
const ALVO_G = gapsOf(ALVO.l);

// ══ A SALA ══
console.log('A sala (lida de rooms/c2lousagiz.ts)');
const GR = SALA.grupos;
const CESTO = GR.findIndex((g) => g.cesto);
const RO = SALA.roda;
const massa = (t) => SALA.tam[t].peso;
const MA = massa(RO.centro.tam); // o lado do centro
const MB0 = RO.cesto.pre.reduce((s, t) => s + massa(t), 0); // o cesto, com o que já tem dentro
const MP = massa(GR[CESTO].tam ?? 'P'); // a pequena da corda de cima do cesto
const DADO = 2;
check(ALVO.p === '1,3,5,7' && ALVO.l === '1-7,3-5' && !ALVO.F, `o modelo é JULGAR: pontos ${ALVO.p}, linhas ${ALVO.l}, sem moldura (o centro fica vazio; as linhas passam por cima dele)`);
check(ALVO_G === '1-4,3-4,4-5,4-7', `no chão, as duas linhas são os quatro vãos em volta do centro: ${ALVO_G}`);
check(SALA.frase.join(' ') === 'acender n2' && SALA.n === 2, '«ACENDER DOIS»: duas cordas (os dois soquetes do quadro acendem a cada corda gasta; a terceira fica fria)');
check(RO.centro.c === 4 && RO.cesto.c === 3 && GR[CESTO].c.join() === '3', 'o GRANDE do centro (placa 4) e o cesto (em cima da placa 3) na mesma corrente, numa roda; a pequena da corda pende em cima do cesto');
check(MA === 2 && MB0 === 1 && MP === 1 && SALA.tam.G.peso === 2 && SALA.tam.P.peso === 1, `as massas do motor (pesoFisica.ts): o centro GRANDE (${MA}), o cesto com um PEQUENO (${MB0}), a pequena de cima (${MP}), o dado de Peso (${DADO})`);
const ocupa = new Map();
GR.forEach((g, k) => g.c.forEach((c) => ocupa.set(c, [...(ocupa.get(c) || []), k])));
check([...ocupa.values()].every((v) => v.length === 1) && !ocupa.has(4), 'em cima de cada placa pende uma coisa só (a regra da s5 e da C8); em cima do centro, só a corrente');
console.log(`  o que pende: ${GR.map((g) => (g.cesto ? 'a PEQUENA em cima do cesto (cai DENTRO dele)' : g.c.length > 1 ? `a barra ${g.c.join('-')}` : `a pedra do ${g.c[0]}`)).join(', ')}`);

// ══ A LÓGICA (a de c2lousagiz.ts: as cordas, a roda de pesoRoda.ts, as placas de pesoFisica.ts, a leitura da s5) ══
// a roda: o lado mais pesado desce; IGUAL, fica onde está. `cesto` = true: o cesto embaixo, na placa 3, e o centro em cima.
// regras alternativas, para mostrar que cada peça é necessária: `balanca` (IGUAL volta ao meio: nem 3 nem 4), `leCesto` (a Casa leria o dado
// parado no cesto como o último ponto), `n` (quantas cordas), `pre` e `mp` (o que pesa no cesto)
const BASE = { balanca: false, leCesto: false, n: SALA.n, pre: MB0, mp: MP, ma: MA, cordas: GR.map((_, k) => k) };
const roda = (cesto, mb, ma, R) => (mb > ma ? 'cesto' : ma > mb ? 'centro' : R.balanca ? 'meio' : cesto);
// todas as tentativas: as cordas (um conjunto de n), quando o dado entra no cesto e sai (antes, entre ou depois das queimas) e onde ele fica
function tentativas(R = BASE) {
  const out = [];
  const combos = (arr, k, st = 0) => (k === 0 ? [[]] : arr.slice(st).flatMap((x, i) => combos(arr, k - 1, st + i + 1).map((c) => [x, ...c])));
  for (const S of combos(R.cordas, R.n)) {
    const ordens = S.length < 2 ? [S] : S.length === 2 ? [S, [S[1], S[0]]] : [S];
    for (const ord of ordens)
      for (let push = 0; push < 1 << (ord.length + 1); push++) {
        // simula: a roda começa com o centro embaixo
        let mb = R.pre;
        let w = roda('centro', mb, R.ma, R);
        const empurra = () => {
          w = roda(w, mb + DADO, R.ma, R);
          w = roda(w, mb, R.ma, R);
        };
        for (let i = 0; i <= ord.length; i++) {
          if (push & (1 << i)) empurra();
          if (i < ord.length && GR[ord[i]].cesto) {
            mb += R.mp;
            w = roda(w, mb, R.ma, R);
          }
        }
        const pedras = new Set(S.filter((k) => !GR[k].cesto).flatMap((k) => GR[k].c));
        const baixo = (i) => pedras.has(i) || (i === 3 && w === 'cesto') || (i === 4 && w === 'centro');
        // o dado: numa placa livre (a Casa lê), no cesto (só com `leCesto`), ou em cima de uma pedra (não lê)
        for (let d = 0; d < 9; d++) if (!baixo(d)) out.push({ S, ord, push, w, d, pts: [...[0, 1, 2, 3, 4, 5, 6, 7, 8].filter(baixo), d].sort((a, b) => a - b).join() });
        if (R.leCesto) {
          const w2 = roda(w, mb + DADO, R.ma, R);
          out.push({ S, ord, push, w: w2, d: 'cesto', pts: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => pedras.has(i) || (i === 3 && w2 === 'cesto') || (i === 4 && w2 === 'centro')).join() });
        }
      }
  }
  return out;
}
const finais = (T) => [...new Map(T.map((t) => [`${[...t.S].sort().join('+')}|${t.w}|${t.d}`, t])).values()];
const certas = (T, p = ALVO.p) => finais(T.filter((t) => t.pts === p));
const nome = (k) => (GR[k].cesto ? 'a pequena do cesto' : GR[k].c.length > 1 ? `a barra ${GR[k].c.join('-')}` : `a pedra do ${GR[k].c[0]}`);
const show = (t) => `${t.S.map(nome).join(' + ')}, ${t.w === 'cesto' ? 'o cesto embaixo (o centro em cima)' : t.w === 'meio' ? 'a roda no meio' : 'o centro embaixo'}, o dado ${t.d === 'cesto' ? 'no cesto' : `na placa ${t.d}`}`;

console.log('\nA resposta (com o giz certo: as linhas 1-7 e 3-5)');
const T = tentativas();
const sol = certas(T);
check(sol.length === 1, `uma resposta só entre ${finais(T).length} finais diferentes (${T.length} sequências de queimar, pôr o dado no cesto e tirar, e onde ele fica): ${sol.map(show).join(' | ')}`);
const S0 = sol[0];
check(S0 && S0.S.slice().sort().join() === SALA.solucao.queima.slice().sort().join() && S0.w === 'cesto' && S0.d === SALA.solucao.dado, '...queimar a pequena de cima do cesto e a barra 5-7; o dado de Peso no cesto e de volta (o cesto desce, IGUAL o segura lá embaixo e o centro fica em cima); o dado na placa 1, embaixo da pedra que não é dele');
{
  // a ordem: o dado tem de entrar no cesto DEPOIS que a pequena caiu nele (antes, o cesto desce e volta: 1 < 2)
  const boas = T.filter((t) => t.pts === ALVO.p);
  const depois = boas.every((t) => {
    const iP = t.ord.findIndex((k) => GR[k].cesto);
    return [...Array(t.ord.length + 1).keys()].some((i) => t.push & (1 << i) && i > iP);
  });
  const livre = new Set(boas.map((t) => t.ord.map((k) => k).join()));
  check(depois, `em todas as ${boas.length} sequências que dão certo, o dado entra no cesto depois que a pequena caiu nele; a ordem das duas cordas é livre (${livre.size} ordens), e o dado pode entrar antes ou depois da barra`);
}

// ══ CADA PEÇA É NECESSÁRIA ══
console.log('\nCada peça é necessária (tirando uma, a sala não tem resposta, ou tem mais de uma)');
const n0 = (R) => certas(tentativas({ ...BASE, ...R })).length;
check(n0({ balanca: true }) === 0, 'a regra da roda (IGUAL fica onde está, a s3): se o IGUAL voltasse ao meio, como na balança, o cesto não ficaria embaixo sem o dado: nenhuma resposta');
const doisCesto = certas(tentativas({ ...BASE, leCesto: true }));
check(doisCesto.length === 2, `a regra da s5 (a Casa lê com o dado numa PLACA livre): se ela lesse o dado parado no cesto, haveria ${doisCesto.length} respostas (${doisCesto.map(show).join(' | ')})`);
check(n0({ n: 1 }) === 0 && n0({ n: 3 }) === 0, '«ACENDER DOIS»: com uma corda ou com três, nenhuma resposta (com três, todos os braços ficam cheios e o dado sempre sobra)');
check(n0({ pre: 0 }) === 0, 'a pedra que já está no cesto: com o cesto vazio, a pequena de cima mais o dado (3) o descem, mas sem o dado ele volta (1 < 2): nenhuma resposta');
check(n0({ cordas: BASE.cordas.filter((k) => k !== CESTO) }) === 0, 'a pequena em cima do cesto: sem ela, nada segura o cesto embaixo sem o dado: nenhuma resposta');
{
  // o giz: os mesmos pontos com outras linhas são outras palavras (ou nada): o giz é necessário, e tem de ser a cruz
  const mesmos = LEX.filter((w) => w.g && !w.g.s && (w.g.ring || []).length === 0 && pat(w.id).p === ALVO.p && !pat(w.id).F);
  check(mesmos.length > 1 && mesmos.filter((w) => pat(w.id).l === ALVO.l).length === 1, `os pontos 1, 3, 5, 7 sem moldura são ${mesmos.length} palavras, cada uma com as suas linhas (${mesmos.map((w) => `${w.id.toUpperCase()}${pat(w.id).l ? ` ${pat(w.id).l}` : ''}`).join(' · ')}): o giz decide, e só a cruz é JULGAR`);
  check(!mesmos.some((w) => pat(w.id).l === ''), 'só os pontos, sem o giz, não é palavra nenhuma: o verbo pede os pontos E as linhas');
}

// ══ AS ARMADILHAS ══
console.log('\nAs armadilhas (o hábito e a leitura pelo desenho dão contradição ou nada)');
{
  // (1) a cruz MAIS: quem lê o glifo pelo desenho conta o centro (já afundado) como ponto e completa os quatro braços
  const MAIS = pat('mais');
  check(MAIS.p === '1,3,4,5,7' && MAIS.l === '', 'MAIS é a cruz de PONTOS (1, 3, 4, 5, 7), sem linhas: a da Ponte de Madeira');
  const cruz = certas(T, MAIS.p);
  check(cruz.length >= 1 && cruz.every((t) => t.w === 'centro'), `a cruz de pontos sai de ${cruz.length} jeito(s), todos com o centro embaixo, onde a sala começa: ${cruz.map(show).join(' | ')}`);
  const comLinhas = LEX.find((w) => w.g && pat(w.id).p === MAIS.p && gapsOf(pat(w.id).l) === ALVO_G);
  check(!comLinhas, 'a cruz de pontos com o giz da cruz por cima não é palavra nenhuma (a Casa não lê): o centro tem de estar vazio');
  // (2) o hábito da s5 e da C8: queimar o que está inteiro em cima do glifo e o dado numa placa livre do glifo, sem mexer na roda
  const dentro = GR.map((g, k) => k).filter((k) => GR[k].c.every((c) => ALVO.p.split(',').map(Number).includes(c)));
  const habito = finais(T.filter((t) => t.push === 0 && t.S.every((k) => dentro.includes(k)) && ALVO.p.split(',').map(Number).includes(t.d)));
  check(habito.length > 0 && habito.every((t) => t.pts !== ALVO.p), `o hábito da s5 (queimar o que pende em cima do glifo, ${dentro.map(nome).join(', ')}, e o dado numa placa livre do glifo): ${habito.length} tentativas, nenhuma é JULGAR; ${habito.filter((t) => t.pts.split(',').includes('4')).length} delas deixam o centro, e a melhor é a cruz MAIS`);
  // (3) o dado no cesto como contrapeso (a s3): ele desce o cesto (3 > 2), mas a Casa não lê o dado no cesto; tirado, o cesto volta
  const s3 = T.filter((t) => t.S.slice().sort().join() === '1,2' && t.d !== 'cesto');
  check(s3.every((t) => t.pts !== ALVO.p), 'o dado no cesto como contrapeso, com a pedra do 1 e a barra 5-7 caídas: o desenho do chão fica certo, mas o dado não está numa placa e a Casa não lê; tirado, o cesto volta (1 < 2) e o centro desce de novo. É o que mostra que o cesto precisa ficar embaixo SEM o dado (o IGUAL)');
  // (4) o fogo sozinho: a pequena no cesto empata (2 = 2): a roda não mexe; o IGUAL da roda acende
  check(roda('centro', MB0 + MP, MA, BASE) === 'centro', 'queimar a pequena de cima do cesto não sobe o centro: 1 + 1 = 2, IGUAL, a roda fica onde está (o IGUAL talhado nela acende: é o que ensina)');
}
{
  // o que o erro mostra: a cópia pisca o desenho que ele fez. Dos erros (com o giz certo), quantos têm o centro, quantos têm braço faltando ou ponto a mais
  const errs = finais(T).filter((t) => t.pts !== ALVO.p);
  const comCentro = errs.filter((t) => t.pts.split(',').includes('4')).length;
  console.log(`  o erro (a cópia pisca o que ele escreveu, e o escuro): ${errs.length} finais errados; ${comCentro} com o ponto do centro, ${errs.length - comCentro} sem ele e com braço faltando ou ponto a mais`);
}

// ══ O GIZ NO CHÃO (a regra da C8: a Casa olha cinco pontos em cada vão; o vão conta se o risco passa a menos de `lat` de todos) ══
console.log('\nO giz no chão (a regra da C8, vão por vão)');
const GD = SALA.grade;
const P = GD.passo;
const hu = GD.meia / P;
const LAT = SALA.giz.lat;
const cellXZ = (i) => [GD.x + (RC(i)[0] - 1) * P, GD.z + (RC(i)[1] - 1) * P];
const atCR = (c, r) => [GD.x + (c - 1) * P, GD.z + (r - 1) * P];
const GAPS = [];
for (let a = 0; a < 9; a++)
  for (let b = a + 1; b < 9; b++) {
    const [ca, ra] = RC(a);
    const [cb, rb] = RC(b);
    if (Math.max(Math.abs(ca - cb), Math.abs(ra - rb)) !== 1) continue;
    const diag = ca !== cb && ra !== rb;
    GAPS.push({ key: key(a, b), a, b, diag, pts: (diag ? SALA.giz.diag : SALA.giz.orto).map((s) => atCR(ca + (cb - ca) * (hu + (1 - 2 * hu) * s), ra + (rb - ra) * (hu + (1 - 2 * hu) * s))) });
  }
const le = (dots) => GAPS.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d[0] - x) ** 2 + (d[1] - z) ** 2 < LAT * LAT))).map((g) => g.key).sort().join();
let seed = 1313;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const risco = (A, B, off, amp) => {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const ux = (B[0] - A[0]) / L;
  const uz = (B[1] - A[1]) / L;
  const f1 = 1 + rnd() * 3;
  const f2 = rnd() * 6;
  const out = [];
  for (let s = 0; s <= L; s += 0.02) {
    const o = off + amp * Math.sin((s / L) * Math.PI * f1 + f2);
    out.push([A[0] + ux * s - uz * o, A[1] + uz * s + ux * o]);
  }
  return out;
};
// a mão: de um meio de placa ao outro (por cima do centro, que não guarda giz: o risco fica só nos vãos), tremida
const mao = (a, b, k = 1) => {
  const A = cellXZ(a);
  const B = cellXZ(b);
  const j = () => (rnd() - 0.5) * 0.2 * k;
  return risco([A[0] + j(), A[1] + j()], [B[0] + j(), B[1] + j()], (rnd() - 0.5) * 0.2 * k, rnd() * 0.06 * k);
};
const naoPlaca = (pts) => pts.filter(([x, z]) => ![0, 1, 2, 3, 4, 5, 6, 7, 8].some((i) => Math.abs(x - cellXZ(i)[0]) < GD.meia && Math.abs(z - cellXZ(i)[1]) < GD.meia));
{
  const N = 1500;
  let ok = 0;
  let okLargo = 0;
  let quatro = 0;
  for (let i = 0; i < N; i++) if (le(naoPlaca([...mao(1, 7), ...mao(3, 5)])) === ALVO_G) ok++;
  for (let i = 0; i < N; i++) if (le(naoPlaca([...mao(1, 7, 1.4), ...mao(3, 5, 1.4)])) === ALVO_G) okLargo++;
  // quem risca do braço ao centro (quatro riscos curtos, 1-4, 4-7, 3-4, 4-5) escreve o mesmo no chão
  for (let i = 0; i < N; i++) if (le(naoPlaca([...mao(1, 4), ...mao(4, 7), ...mao(3, 4), ...mao(4, 5)])) === ALVO_G) quatro++;
  check(ok === N, `a cruz riscada à mão (de 1 a 7 e de 3 a 5, por cima do centro, tremida até ~26 cm fora da reta): a Casa lê os quatro vãos em ${ok} de ${N} (com a mão 40% mais torta, ${okLargo}); em quatro riscos curtos até o centro, ${quatro}`);
  check(le(risco(cellXZ(1), cellXZ(7), LAT + 0.05, 0)) === '' && le(risco(cellXZ(3), cellXZ(5), LAT + 0.05, 0)) === '', `um risco ${((LAT + 0.05) * 100).toFixed(0)} cm fora da reta das placas não é linha`);
}

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m)');
const S = SALA.sala;
const FOGO = { speed: 8.5, up: 0.12, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE = 3.2;
const GIZ = 4.5;
const pedra = SALA.pedra;
const C = RO.cesto;
const c3 = cellXZ(3);
const c4 = cellXZ(4);
const TT = SALA.tam;
// as cordas: onde descem e de que altura (o alto da pedra, o da barra; a pequena do cesto, deslocada no cesto)
const cordas = GR.map((g) => {
  if (g.cesto) return { x: c3[0] + g.dx, z: c3[1] + g.dz, top: SALA.pendura + TT.P.h, g };
  const cs = g.c.map(cellXZ);
  return { x: cs.reduce((s, c) => s + c[0], 0) / cs.length, z: cs.reduce((s, c) => s + c[1], 0) / cs.length, top: SALA.pendura + pedra.h + (g.c.length > 1 ? SALA.barra : 0), g };
});
check(SALA.pendura - (EYE + 0.15) >= 0.4, `as pedras penduradas ficam ${(SALA.pendura - EYE - 0.15).toFixed(2)} m acima da cabeça: anda-se por baixo delas`);
const pico = EYE - 0.26 + (FOGO.speed * (1 + FOGO.up)) ** 2 / (2 * FOGO.g);
check(SALA.corda <= S.TETO - 0.3 && pico < SALA.corda + 0.3, `as cordas sobem até a trave de ferro a ${SALA.corda} m (o teto a ${S.TETO}); o dado de Fogo não sobe acima de ${pico.toFixed(2)}: a corda queima em toda a altura que ele alcança`);
// a roda: o disco de ferro entre o cesto e o centro (o dado bate nele); as alturas do cesto e do centro
const WX = (c3[0] + c4[0]) / 2;
const RODA_BOX = { x0: WX - RO.r, x1: WX + RO.r, y0: RO.y - RO.r, y1: RO.y + RO.r, z0: c3[1] - 0.09, z1: c3[1] + 0.09 };
check(Math.abs(c4[0] - c3[0] - 2 * RO.r) < 1e-6, `a roda (raio ${RO.r} m, o eixo a ${RO.y} m) tem o diâmetro do passo: as duas correntes descem a prumo, uma no meio do cesto e outra no meio do centro`);
check(RO.y - RO.r >= EYE + 0.6 && RO.y + RO.r <= SALA.corda, `a roda fica entre ${(RO.y - RO.r).toFixed(2)} e ${(RO.y + RO.r).toFixed(2)} m: acima da cabeça e embaixo da trave`);
const travel = RO.cima - 0.07;
check(RO.cima + C.borda <= EYE - 0.1 && RO.cima >= 0.9, `o cesto em cima: o fundo a ${RO.cima} m, a borda a ${(RO.cima + C.borda).toFixed(2)} m, abaixo do olho (vê-se o PEQUENO dentro dele e o dado entra pela mira do cesto); desce ${travel.toFixed(2)} m até a placa 3, e o centro sobe o mesmo tanto`);
check(C.w <= 2 * GD.meia && (C.w - 0.08) / 2 - Math.abs(C.dado_dx) >= R - 0.01 && Math.abs(C.pre_dx) + TT.P.w / 2 <= (C.w - 0.08) / 2, `o cesto (${C.w} m) cabe na placa 3 (${2 * GD.meia} m); dentro, as duas pequenas de um lado e o dado (${2 * R} m) do outro`);
// um arremesso de Fogo com a mira na corda k (c8.ts: o alvo é o PÉ da corda, pelo arco baixo do motor; a ajuda de mira; passos de 1/120 s)
const PLACAS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
  const [x, z] = cellXZ(i);
  return { x0: x - GD.meia, x1: x + GD.meia, y0: 0, y1: 0.07, z0: z - GD.meia, z1: z + GD.meia };
});
const CENTRO_EMB = { x0: c4[0] - TT.G.w / 2, x1: c4[0] + TT.G.w / 2, y0: 0.07, y1: 0.07 + TT.G.h, z0: c4[1] - TT.G.w / 2, z1: c4[1] + TT.G.w / 2 };
const CESTO_CIMA = { x0: c3[0] - C.w / 2, x1: c3[0] + C.w / 2, y0: RO.cima, y1: RO.cima + C.borda, z0: c3[1] - C.w / 2, z1: c3[1] + C.w / 2 };
const OBST = [...PLACAS, RODA_BOX, CENTRO_EMB, CESTO_CIMA];
const d2 = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
const toca = (c, x, y, z) => Math.hypot(x - c.x, z - c.z) < SALA.hit && y > c.top - 0.3 && y < SALA.corda;
const voa = (ex, ez, k, ya, assist = 0.5) => {
  const c = cordas[k];
  const cy = c.top + 0.06;
  ya = Math.max(c.top + 0.06, Math.min(SALA.corda - 0.1, ya));
  const dx = c.x - ex;
  const dy = ya - EYE;
  const dz = c.z - ez;
  const L = Math.hypot(dx, dy, dz);
  const fx = dx / L;
  const fy = dy / L;
  const fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl;
  const rz = fx / hl;
  const hx = ex + 0.6 * fx + 0.3 * rx;
  const hy = EYE - 0.26;
  const hz = ez + 0.6 * fz + 0.3 * rz;
  const X = Math.hypot(c.x - hx, c.z - hz);
  const v2 = FOGO.speed ** 2;
  const g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (cy - hy) * v2);
  let V;
  let como = 'reto';
  if (X >= 0.05 && disc >= 0) {
    como = 'arco';
    const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
    const vh = FOGO.speed * Math.cos(th);
    V = [((c.x - hx) / X) * vh, FOGO.speed * Math.sin(th), ((c.z - hz) / X) * vh];
  } else V = [fx * FOGO.speed, fy * FOGO.speed + FOGO.up * FOGO.speed, fz * FOGO.speed];
  const Pp = [hx, hy, hz];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const q = Math.max(c.top + 0.06, Math.min(SALA.corda - 0.1, Pp[1]));
      const nx = c.x - Pp[0];
      const ny = q - Pp[1];
      const nz = c.z - Pp[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd;
        const kk = 1 - Math.exp(-2 * dt * 14);
        V[0] += (nx * sp - V[0]) * kk;
        V[1] += (ny * sp - V[1]) * kk;
        V[2] += (nz * sp - V[2]) * kk;
      }
    }
    V[1] -= g * dt;
    Pp[0] += V[0] * dt;
    Pp[1] += V[1] * dt;
    Pp[2] += V[2] * dt;
    if (Pp[1] < R) {
      Pp[1] = R;
      if (V[1] < 0) V[1] = -V[1] * FOGO.e;
    }
    if (toca(c, ...Pp)) return como;
    for (const b of OBST)
      if (d2(b, ...Pp) < R * R) {
        // (o quique: empurra para fora pela face mais perto e devolve a velocidade dessa direção)
        const cx = Math.min(b.x1, Math.max(b.x0, Pp[0]));
        const cy2 = Math.min(b.y1, Math.max(b.y0, Pp[1]));
        const cz = Math.min(b.z1, Math.max(b.z0, Pp[2]));
        const n = [Pp[0] - cx, Pp[1] - cy2, Pp[2] - cz];
        const nl = Math.hypot(...n) || 1;
        for (let a = 0; a < 3; a++) n[a] /= nl;
        Pp[0] = cx + n[0] * R;
        Pp[1] = cy2 + n[1] * R;
        Pp[2] = cz + n[2] * R;
        const vn = V[0] * n[0] + V[1] * n[1] + V[2] * n[2];
        if (vn < 0) for (let a = 0; a < 3; a++) V[a] -= (1 + FOGO.e) * vn * n[a];
      }
    if (Pp[1] <= R + 0.01 && Math.hypot(...V) < 0.45) return false;
  }
  return false;
};
const ALT = [];
for (let y = 2.7; y <= SALA.corda - 0.1 + 1e-6; y += 0.2) ALT.push(y);
const queima = (x, z, k, assist = 0.5) => ALT.some((y) => voa(x, z, k, y, assist));
const semPontaria = (x, z, k) => ALT.every((y) => voa(x, z, k, y) === 'arco');
const solido = (x, z) =>
  (Math.abs(x - c4[0]) < TT.G.w / 2 + 0.3 && Math.abs(z - c4[1]) < TT.G.w / 2 + 0.3) || (Math.abs(x - c3[0]) < C.w / 2 + 0.3 && Math.abs(z - c3[1]) < C.w / 2 + 0.3) || x < S.X0 + 0.3 || x > S.X1 - 0.3 || z < S.Z0 + 0.3;
const LUG = [];
for (let x = GD.x - 1.5 * P - 2.5; x <= GD.x + 1.5 * P + 2.5 + 1e-6; x += 0.25)
  for (let z = GD.z - 1.5 * P - 2.5; z <= GD.z + 1.5 * P + 2.5 + 1e-6; z += 0.25) if (!solido(x, z) && !cordas.some((c) => Math.hypot(x - c.x, z - c.z) < 0.3)) LUG.push([x, z]);
{
  const t0 = Date.now();
  const raio = (c, l) => Math.max(0, ...l.map(([x, z]) => Math.hypot(x - c.x, z - c.z)));
  cordas.forEach((c, k) => {
    const pp = LUG.filter(([x, z]) => Math.hypot(x - c.x, z - c.z) <= 3.0);
    const ok = pp.filter(([x, z]) => queima(x, z, k));
    const arco = pp.filter(([x, z]) => semPontaria(x, z, k));
    const cel = LUG.filter(([x, z]) => Math.hypot(x - c.x, z - c.z) <= 3.0 && queima(x, z, k, 0.75)).length;
    // (a pequena do cesto pende a 8 cm do disco da roda: de trás dela, do lado do quadro, o arremesso bate na roda, e isso se vê. Do lado da
    // galeria, de onde se chega, tem de queimar de todo lugar)
    const frente = c.g.cesto ? pp.filter(([x, z]) => z > c.z + 0.6 && Math.hypot(x - c.x, z - c.z) > 1.0) : [];
    const okF = frente.filter(([x, z]) => queima(x, z, k)).length;
    if (process.env.DBG && okF < frente.length) console.log('   falham ' + nome(k) + ':', frente.filter(([x, z]) => !queima(x, z, k)).map(([x, z]) => `(${(x - c.x).toFixed(2)},${(z - c.z).toFixed(2)})`).join(' '));
    check(okF === frente.length && ok.length / pp.length >= (c.g.cesto ? 0.75 : 0.95) && arco.length / pp.length >= (c.g.cesto ? 0.7 : 0.9), `${nome(k)}: dos ${pp.length} lugares a até 3 m, queima de ${ok.length} (no celular ${cel}), ${arco.length} sem acertar a altura (pelo arco, até ${raio(c, arco).toFixed(1)} m)${c.g.cesto ? `; do lado da galeria, a mais de 1 m, de ${okF} de ${frente.length} (de trás, a roda está na frente: bate nela, à vista; colado no cesto, o arco sobe a prumo e bate na borda)` : ''}; os que faltam ficam atrás do cesto, da roda ou da pedra do centro`);
  });
  // de um lugar só, entre a grade e o quadro (onde se lê a cópia), quantas cordas
  const QL = [GD.x, GD.z - 1.5 * P - 1.4];
  const doQuadro = cordas.map((c, k) => queima(QL[0], QL[1], k));
  console.log(`    de pé entre a grade e o quadro (onde se lê a cópia): ${cordas.map((c, k) => `${nome(k)} ${doQuadro[k] ? 'sim' : 'não'}`).join(', ')}`);
  console.log(`    (${LUG.length * cordas.length * ALT.length * 2} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
{
  // posicionar: o dado no cesto (a mira do cesto, como na C7 e no elevador: a caixa invisível em volta do cesto leva o dado ao fundo) e na placa 1
  const fundo = [c3[0] + C.dado_dx, RO.cima + C.fundo + R, c3[1]];
  const dCesto = (x, z) => Math.hypot(x - fundo[0], EYE - fundo[1], z - fundo[2]);
  const lc = LUG.filter(([x, z]) => dCesto(x, z) <= PLACE - 0.4);
  check(lc.length > 20, `pôr o dado no cesto (em cima, o fundo a ${(RO.cima + C.fundo).toFixed(2)} m): de ${lc.length} lugares a menos de ${(PLACE - 0.4).toFixed(1)} m (folga de 40 cm no alcance de 3,2); da frente dele, a 1 m: ${dCesto(c3[0], c3[1] + 1.0 + C.w / 2).toFixed(2)} m`);
  const p1 = cellXZ(SALA.solucao.dado);
  const dP = (x, z) => Math.hypot(x - p1[0], EYE - (0.07 + R), z - p1[1]);
  check(dP(p1[0], p1[1] - GD.meia - 1.0) <= PLACE && dP(p1[0] + P, p1[1]) <= PLACE, `pôr o dado na placa 1: do lado do quadro, a 1 m da borda (${dP(p1[0], p1[1] - GD.meia - 1.0).toFixed(2)} m de mira), ou de pé na placa 2 (${dP(p1[0] + P, p1[1]).toFixed(2)}); por baixo da pedra pendurada (a 2,3 m), a mira desce do olho e passa`);
  // o giz: os quatro vãos do centro de um lugar só, e a linha do olho até eles sem passar pela pedra do centro (em cima ou embaixo) nem pelo cesto
  const pts = GAPS.filter((g) => ALVO_G.split(',').includes(g.key)).flatMap((g) => g.pts);
  const centroCima = { ...CENTRO_EMB, y0: 0.07 + travel, y1: 0.07 + travel + TT.G.h };
  const cestoBaixo = { ...CESTO_CIMA, y0: 0.07, y1: 0.07 + C.borda };
  const cortaCaixa = (o, p, b) => {
    // o segmento do olho ao ponto do chão (2 cm acima) corta a caixa?
    let t0 = 0;
    let t1 = 1;
    const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
    const lo = [b.x0, b.y0, b.z0];
    const hi = [b.x1, b.y1, b.z1];
    for (let a = 0; a < 3; a++) {
      if (Math.abs(d[a]) < 1e-9) {
        if (o[a] < lo[a] || o[a] > hi[a]) return false;
        continue;
      }
      let ta = (lo[a] - o[a]) / d[a];
      let tb = (hi[a] - o[a]) / d[a];
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta);
      t1 = Math.min(t1, tb);
      if (t0 > t1) return false;
    }
    return true;
  };
  const visto = (sp, caixas) => pts.every(([x, z]) => Math.hypot(x - sp[0], z - sp[1], EYE) <= GIZ && !caixas.some((b) => cortaCaixa([sp[0], EYE, sp[1]], [x, 0.02, z], b)));
  const antes = LUG.filter((sp) => visto(sp, [CENTRO_EMB, CESTO_CIMA]));
  const depois = LUG.filter((sp) => visto(sp, [centroCima, cestoBaixo]));
  check(antes.length > 10 && depois.length > 10, `riscar a cruz inteira de um lugar só: com o centro embaixo, de ${antes.length} lugares; com ele em cima (1,0 a 1,4 m) e o cesto embaixo, de ${depois.length} (sem a pedra do centro na frente do giz)`);
}

// ══ O CUSTO DE QUEM NÃO PENSA ══
console.log('\nO custo (o caminho de quem não pensa)');
{
  const tQueima = 1.2 + 0.3 + SALA.queima + 0.6; // (mirar e arremessar, a cena do dado, a corda queimando, a queda)
  const tCesto = 2.5 + 1.2 + 1.0; // (pôr o dado no cesto, a roda descendo, recolher)
  const tErro = 2.5 + SALA.tempo.leitura + SALA.tempo.erro + SALA.tempo.escuro + 1.0; // (pôr o dado, a leitura, a cópia piscando, o escuro, o dado volta)
  const fin = finais(T);
  // ao acaso: cada final errado custa uma tentativa; o ganho é 1 em fin.length
  const mediaQ = 2 * tQueima + 0.5 * tCesto + tErro;
  console.log(`  ao acaso (as duas cordas, o cesto ou não, o dado numa placa livre): ${fin.length} finais diferentes, ~${((fin.length + 1) / 2).toFixed(0)} tentativas de ~${Math.round(mediaQ)} s (~${Math.round((((fin.length + 1) / 2) * mediaQ) / 60)} min, cada uma com o escuro)`);
  // quem testa os pares de cordas com o dado numa placa livre do glifo e nunca usa o cesto (o hábito da s5 e da C8): nunca
  const semCesto = finais(T.filter((t) => t.push === 0));
  check(semCesto.every((t) => t.pts !== ALVO.p), `sem pôr o dado no cesto, nenhum dos ${semCesto.length} finais é JULGAR: testar pares de cordas não acaba nunca (o centro só sobe pelo cesto)`);
  // quem usa o cesto como na s3 (o dado lá dentro), mas não pensa no IGUAL: só acerta se a pequena de cima estiver entre as duas cordas
  // quem achou o IGUAL (o cesto embaixo sem o dado) e chuta o resto: a outra corda e a placa do dado
  const igual = finais(T).filter((t) => t.w === 'cesto');
  const igualGlifo = igual.filter((t) => ALVO.p.split(',').map(Number).includes(t.d));
  console.log(`  quem achou o IGUAL (o cesto fica embaixo sem o dado) e chuta o resto: ${igual.length} finais (~${((igual.length + 1) / 2).toFixed(0)} tentativas); pondo o dado só numa placa livre do glifo, ${igualGlifo.length}`);
  console.log('  quem lê: 1 (o centro vazio, o IGUAL que segura o cesto, a conta de três braços com uma corda e o dado), ~1,5 min');
  check(fin.length >= 100, 'chutar custa muito mais que ler: cada erro tem o escuro e a Casa repõe as pedras, a roda e as cordas (o giz fica: é dele)');
}

// ══ A FOLHA p25 (o segredo da ficha 3.5, decidido pelo narrador para a s13: textos.md §1) ══
console.log('\nA folha p25 (opcional)');
{
  const Q = SALA.p25;
  // (1) a regra (a da demonstração da s12: a Casa ergue a pedra se a casa NOMEIA EXATAMENTE UMA; o nome é o número talhado, o tamanho é o peso)
  const pedrasNicho = [{ nome: Q.pedra.nome, tam: Q.pedra.tam }];
  const responde = (w) => pedrasNicho.filter((p) => p.nome === w || (w === 'grande' && p.tam === 'G') || (w === 'pequeno' && p.tam === 'P'));
  const LEG = LEX.filter((w) => w.g && !w.g.s && w.g.l.length === 0 && (w.g.ring || []).length === 0 && (!w.g.F || w.g.F === 'V')).map((w) => w.id);
  const aceitas = LEG.filter((w) => responde(w).length === 1);
  check(aceitas.sort().join() === ['n1', 'pequeno'].sort().join(), `«PEGAR PEDRA ▢ CONFIRMADO»: das ${LEG.length} palavras que a Casa lê numa casa, abrem o nicho só UM (o nome talhado) e PEQUENO (a única pedra da frase); GRANDE e os outros números, nada (o giz some)`);
  // (2) o nome não se repete: nenhuma outra pedra da sala tem nome (as da grade, o GRANDE do centro e as pequenas do cesto são lisas)
  check(GR.every((g) => !g.nome) && !RO.centro.nome && Q.pedra.nome === 'n1', 'UM é o único nome talhado na sala: as pedras da grade, o GRANDE do centro e as pequenas do cesto são lisas');
  // (3) onde: na parede da entrada (oeste), por dentro, na galeria, na altura do olho, a mais de 3 m da grade e do outro lado da sala do mural
  const dGrade = Math.hypot(Q.x - GD.x, S.Z1 - (GD.z + 1.5 * P)) - 0;
  const dMural = Math.hypot(Q.x - SALA.mural.x, S.Z1 - S.Z0);
  check(dGrade > 3 && S.Z1 - S.Z0 > 20 && Q.y >= 1.3 && Q.y <= 1.8, `na parede da entrada (por dentro, na galeria, a ${(S.GAL + Q.y).toFixed(2)} m do chão da grade e a ${Q.y} m do chão da galeria): a ${dGrade.toFixed(1)} m da grade; o mural de JULGAR fica na parede da porta, do outro lado, a ${dMural.toFixed(1)} m`);
  // (4) não interfere: a frase não é corda (não gasta o «ACENDER DOIS»), a placa do nicho não é das nove, o escuro do erro não a toca, e a
  // resposta da sala não depende dela (a lógica acima não a conhece)
  check(!GR.some((g) => g.p25) && Q.pedra.x < S.X0 + 3 && S.GAL > 3, 'não mexe na sala: a frase não é corda (os soquetes do quadro só contam as cordas da grade), a placa do nicho está na galeria, 4 m acima, e não é uma das nove; o escuro do erro repõe a grade e não toca no nicho');
  // (5) o alcance, de pé na galeria na frente da frase: o giz na casa e o dado no soquete
  const casaX = Q.x; // (a casa fica perto do meio da frase)
  const dCasa = Math.hypot(0, EYE - Q.y, 1.4);
  check(dCasa <= GIZ - 2 && Math.hypot(EYE - 1.15, 1.2) <= PLACE, `de pé na galeria, a 1,4 m da parede: a casa a ${dCasa.toFixed(2)} m do olho (o giz risca até ${GIZ}); o soquete a ${Math.hypot(EYE - 1.15, 1.2).toFixed(2)} m (posicionar alcança ${PLACE})`);
  void casaX;
  // (6) a leitura do giz (o mesmo gizLer.js da s12), com a mão simulada
  const H = Q.casa / 2 - 0.02;
  let sd = 2525;
  const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const tr = (a, b, out, wob) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / L;
    const ny = (b[0] - a[0]) / L;
    const ph = rn() * 6.28;
    const fr = 1 + rn() * 2;
    const Pt = (t) => {
      const o = wob * Math.sin(ph + t * fr * 6.28);
      return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o];
    };
    let last = Pt(0);
    out.push(last);
    const pressa = 0.005 + rn() * 0.065;
    let t = 0;
    while (t < 1) {
      t = Math.min(1, t + (pressa * (0.6 + rn() * 0.8)) / L);
      const p = Pt(t);
      const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (d < 0.02 && t < 1) continue;
      if (d < 0.02) break;
      const k = Math.floor(d / 0.02);
      for (let j = 1; j <= k; j++) out.push([last[0] + ((p[0] - last[0]) * j) / k, last[1] + ((p[1] - last[1]) * j) / k]);
      last = p;
    }
  };
  const escreve = (id) => {
    const g = W[id].g;
    const out = [];
    const esc = 0.6 + rn() * 0.45;
    const Sz = H * 0.47 * esc;
    const cu = (rn() - 0.5) * 0.1;
    const cv = (rn() - 0.5) * 0.1;
    const cel = (i) => [cu + ((i % 3) - 1) * Sz + (rn() - 0.5) * Sz * 0.3, cv - (Math.floor(i / 3) - 1) * Sz + (rn() - 0.5) * Sz * 0.3];
    for (const i of g.p) {
      const [x, y] = cel(i);
      const k = rn();
      if (k < 0.5) out.push([x, y]);
      else {
        const a = rn() * 6.28;
        const L = 0.02 + rn() * 0.035;
        tr([x - (Math.cos(a) * L) / 2, y - (Math.sin(a) * L) / 2], [x + (Math.cos(a) * L) / 2, y + (Math.sin(a) * L) / 2], out, 0.004);
      }
    }
    const h = 1.65 * Sz * (0.9 + rn() * 0.2);
    if (g.F === 'V') for (const s of [-1, 1]) tr([cu + s * h, cv - h], [cu + s * h, cv + h], out, 0.015);
    return out;
  };
  const NN = 1500;
  const taxa = (id) => {
    let ok = 0;
    for (let k = 0; k < NN; k++) if (lerGlifo(escreve(id), H, LEX).id === id) ok++;
    return ok / NN;
  };
  const tUm = taxa('n1');
  const tPe = taxa('pequeno');
  // (PEQUENO é a 2ª porta, não a resposta da ficha: com as laterais tortas a Casa às vezes lê só o ponto, que é UM, e abre do mesmo jeito)
  let outra = 0;
  for (let k = 0; k < NN; k++) {
    const r = lerGlifo(escreve(k % 2 ? 'n1' : 'pequeno'), H, LEX).id;
    if (r && !aceitas.includes(r)) outra++;
  }
  check(tUm >= 0.99 && outra === 0, `o giz na casa de ${Q.casa} m: UM lido certo em ${(100 * tUm).toFixed(1)}%, PEQUENO em ${(100 * tPe).toFixed(1)}% (${NN} vezes cada; o resto, nada ou UM: a Casa apaga e ele escreve de novo); lido como outra palavra: ${outra}`);
}

console.log(fail ? '\nFALHOU' : '\nOK: A Lousa de Giz escreve JULGAR de um jeito só; o centro só fica vazio com o IGUAL da roda, a cruz MAIS é a armadilha, e a p25 não mexe em nada.');
process.exit(fail ? 1 : 0);
