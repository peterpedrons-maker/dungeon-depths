// Verifica «BOCA FECHADA» (capítulo 6, s3; só língua: o NÃO de dentro da palavra; docs/cap6/puzzles.md §4). Lê o bloco SALA da sala
// (src/scene/rooms/c6bocafechada.ts) e a regra do jogo (src/scene/caladoRegra.js), e prova, por busca em TODAS as situações que a porta pode julgar:
//   1. a planta e a geometria (as três salas, os vãos, o tamanho dos alvos);
//   2. uma solução só: onde está o dado, o que o eco segura e a lousa; toda frase é necessária;
//   3. as hipóteses que caem; 4. a sorte e a força bruta; 5. as palavras; 6. a ficha da régua.
// Uso: node tools/verify_c6_bocafechada.mjs
import { chega, vocabulario } from './entao_modelo.mjs';
import { lerSala6, min, planta6 } from './nao_modelo.mjs';
import { dizVerdade, palavras, semONao, tresVerdades } from '../src/scene/caladoRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const S = lerSala6('c6bocafechada');
const { X0, X1, Z0, Z1 } = S.caixa;
const FR = S.frases;
const dita = (f) => palavras(f).map((w) => (w === 'conf' ? 'CONFIRMADO' : w.toUpperCase())).join(' ');
const K = S.custo;

console.log('1. A planta e a geometria');
const j = planta6('Boca Fechada');
check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `R,${S.mundo.saida.z}` && j.entrada.join() === `F,${S.mundo.entrada.x}`, 'a origem, o chão, a entrada e a saída são os da planta aprovada');
check(X1 - X0 === S.planta.largura && Z1 - Z0 === S.planta.comprimento, `${S.planta.largura} × ${S.planta.comprimento} m, teto a ${S.planta.teto}`);
{
  const E = S.parede;
  const muros = [];
  for (const c of S.celas) {
    const [x0, z0, x1, z1] = c.rect;
    const [l, a, b] = c.vao;
    if (l === 'E') muros.push([x1 - E, z0, x1, a], [x1 - E, b, x1, z1], [x0, z0, x1 - E, z0 + E]);
    else muros.push([x0, z1 - E, a, z1], [b, z1 - E, x1, z1], x0 === X0 ? [x1 - E, z0, x1, z1 - E] : [x0, z0, x0 + E, z1 - E]);
  }
  const lam = S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]));
  const vai = chega(S.caixa, [...muros, ...lam, [-2, -2, -1.86, 0], [1.86, -2, 2, 0]], [0, -4]);
  const alvos = { 'a sala UM': [-6, -3], 'a sala DOIS': [-5.7, -15], 'a sala TRÊS': [5.7, -15], 'a lousa': [6.6, S.lousa.p[2]], 'a porta': [7.3, S.mundo.saida.z], 'os relevos': [0, -16], 'o desenho': [7, S.murais.condenado[1]] };
  check(Object.values(alvos).every((p) => vai(p)), `com todas as lâminas no lugar, chega-se a pé a tudo: ${Object.keys(alvos).join(', ')}`);
  const d = Math.min(...S.celas.map((c) => Math.hypot((c.rect[0] + c.rect[2]) / 2 - S.lousa.p[0], (c.rect[1] + c.rect[3]) / 2 - S.lousa.p[2])));
  check(d > 9, `a lousa está a ${d.toFixed(1)} m ou mais do meio de cada sala: não se lê uma coisa e se monta a outra no mesmo lugar`);
  // o alvo do NÃO: um símbolo inteiro, visto do vão da sala
  const longe = Math.max(...S.celas.map((c) => (c.vao[0] === 'E' ? c.rect[2] - c.rect[0] : c.rect[3] - c.rect[1])));
  const ang = (m, r) => (2 * Math.atan(m / 2 / r) * 180) / Math.PI;
  check(ang(S.letra, longe) > 5.5, `do vão mais longe (${longe.toFixed(1)} m), um NÃO tem ${ang(S.letra, longe).toFixed(1)}° de largura, e a auto-mira gruda a 6° dele (9° no toque): não pede mira fina`);
  const alt = Math.min(S.altura[0] - S.altura[1], S.altura[1] - S.altura[2]);
  check(alt >= S.letra * 1.5, `as frases ficam a ${alt.toFixed(2)} m umas das outras (as letras têm ${S.letra})`);
  check(Math.min(...S.lousa.passo) >= 0.5, `na lousa-painel, as casas ficam a ${S.lousa.passo.join(' e ')} m umas das outras`);
}

console.log('2. As situações, e a única que abre');
// o dado: 0 = na mão ou fora das três; { cela } = no chão de uma sala; { nao: i } = cravado no NÃO da frase i; { muda: i } = na frase inteira
const livres = FR.map((f, i) => i).filter((i) => !FR[i].conf);
const DADO = [{ em: 0 }, ...S.celas.map((c) => ({ em: c.n })), ...livres.flatMap((i) => [{ em: FR[i].cela, nao: i }, { em: FR[i].cela, muda: i }])];
const ECO = [{}, ...livres.flatMap((i) => [{ nao: i }, { muda: i }])];
const LOUSA = [];
for (let k = 0; k < 81; k++) LOUSA.push([k % 3, ((k / 3) | 0) % 3, ((k / 9) | 0) % 3, (k / 27) | 0].map((x) => x + 1));
const ondeDe = (l) => Object.fromEntries(S.coisas.map((w, i) => [w, l[i]]));
const mesmo = (a, b) => (a.nao !== undefined && a.nao === b.nao) || (a.muda !== undefined && a.muda === b.muda);
const SIT = DADO.flatMap((d) => ECO.filter((e) => !mesmo(d, e)).flatMap((e) => LOUSA.map((l) => ({ d, e, l }))));
const abre = ({ d, e, l }, F = FR) => {
  const idx = (id) => FR.findIndex((f) => f.id === id);
  return tresVerdades(F, ondeDe(l), d.em, (id) => [d.nao, e.nao].includes(idx(id)), (id) => [d.muda, e.muda].includes(idx(id)));
};
const certas = SIT.filter((s) => abre(s));
const conta = ({ d, e, l }) => `o dado ${d.nao !== undefined ? `no NÃO de ${dita(FR[d.nao])} (sala ${FR[d.nao].cela})` : d.em ? `no chão da sala ${d.em}` : 'na mão'}, o eco ${e.nao !== undefined ? `no NÃO de ${dita(FR[e.nao])} (sala ${FR[e.nao].cela})` : 'em nada'}, ${S.coisas.map((w, i) => `${w} na ${l[i]}`).join(', ')}`;
check(certas.length === 1, `${SIT.length} situações que a porta pode julgar; abre em ${certas.length}`);
for (const c of certas.slice(0, 5)) note(conta(c));
check(certas.length === 1 && certas[0].l.join() === S.lousa.certa.join(), 'a lousa certa é a que a sala usa quando volta resolvida');
check(S.lousa.comeco.filter((x, i) => x === S.lousa.certa[i]).length <= 1, 'a lousa não começa quase certa');
FR.forEach((f, i) => {
  const n = SIT.filter((s) => s.d.muda === undefined && s.e.muda === undefined && s.d.nao !== i && s.e.nao !== i && abre(s, FR.filter((g) => g !== f))).length;
  check(n > 1, `sem «${dita(f)}» (sala ${f.cela}), a porta abriria em ${n} situações: a frase é necessária`);
});

console.log('3. As hipóteses que caem');
const so = (g) => SIT.filter((s) => g(s) && abre(s)).length;
check(so((s) => s.d.nao === undefined && s.e.nao === undefined) === 0, '«as frases se cumprem como estão»: nenhuma das 81 arrumações serve, com o dado em qualquer lugar');
check(so((s) => (s.d.nao === undefined) !== (s.e.nao === undefined)) === 0, '«basta tirar um NÃO»: nenhuma');
check(so((s) => s.d.muda !== undefined || s.e.muda !== undefined) === 0, '«risco a frase que atrapalha» (a frase inteira): nenhuma, uma frase riscada não diz a verdade');
{
  const c = certas[0];
  const tr = SIT.find((s) => s.d.nao === c.e.nao && s.e.nao === c.d.nao && s.l.join() === c.l.join());
  check(!!tr && !abre(tr), 'os mesmos dois NÃOs, com o dado e o eco trocados: não abre (o dado é o que conta como DADO; o eco, não)');
}
// quem não vê que o DADO das frases é o dele: as frases com DADO não lhe dizem nada
const semDado = FR.filter((f) => f.a !== 'dado' && f.b !== 'dado');
const meia = SIT.filter((s) => s.d.nao !== undefined && s.e.nao !== undefined && semDado.includes(FR[s.d.nao]) && semDado.includes(FR[s.e.nao]) && abre(s, semDado));
check(meia.length >= 6, `quem já sabe tudo, menos que o DADO é uma das coisas, fica com ${meia.length} respostas igualmente boas, e uma só abre`);
for (const m of [...new Set(meia.map((s) => [FR[s.d.nao].id, FR[s.e.nao].id].sort().join('+')))]) note(`com ${m}: ${meia.filter((s) => [FR[s.d.nao].id, FR[s.e.nao].id].sort().join('+') === m).length}`);
{
  // COM e SEM lidos como «aqui» (a mesa com o sino, nesta sala): a leitura errada não tem resposta nenhuma
  const aqui = (f, o, d, r) => (f.diz === 'fora' ? dizVerdade(f, o, d, r) : (() => { const em = (x) => (x === 'dado' ? d : o[x]); const com = (f.diz === 'com') !== r; return em(f.a) === f.cela && (em(f.b) === f.cela) === com; })());
  const n = SIT.filter((s) => s.d.muda === undefined && s.e.muda === undefined && FR.every((f, i) => aqui(f, ondeDe(s.l), s.d.em, s.d.nao === i || s.e.nao === i))).length;
  check(n === 0, '«COM e SEM falam só desta sala»: nenhuma arrumação serve, e a leitura cai sozinha');
}

console.log('4. A sorte e a força bruta');
const p1 = 1 / SIT.length;
const util = SIT.filter((s) => s.d.muda === undefined && s.e.muda === undefined).length;
check(1 / util <= 1e-3, `uma tentativa ao acaso acerta 1 vez em ${SIT.length}; sem contar as frases riscadas inteiras, 1 em ${util} (a régua: no máximo 1 em 1.000)`);
// cada recusa devolve tudo: a montagem inteira de novo (dois arremessos, o eco, as salas, a lousa, a porta)
const montar = 2 * K.arremesso + K.eco + 3 * K.andar + K.lousa + K.tentar;
const doisNao = SIT.filter((s) => s.d.nao !== undefined && s.e.nao !== undefined).length;
const T = { acaso: SIT.length * montar, ideal: (doisNao / 2) * montar, meia: ((meia.length + 1) / 2) * montar };
note(`uma tentativa custa ~${montar} s, porque a recusa devolve tudo`);
check(T.ideal >= 5 * K.pensar, `quem já descobriu os NÃOs e testa em ordem, sem ler: ${doisNao} situações, ${min(T.ideal)} em média; ao acaso, ${min(T.acaso)}; pensar, ~${min(K.pensar)} (${(T.ideal / K.pensar).toFixed(0)} vezes; a régua pede 5)`);
note(`quem entendeu tudo menos o DADO, e chuta entre as ${meia.length}: ${min(T.meia)} em média (1 em ${meia.length} de primeira)`);

console.log('5. As palavras');
{
  const V = vocabulario();
  const forte = (w) => !!V.get(w)?.fortes;
  const pede = [...new Set([...FR.flatMap(palavras), ...S.porta.palavras, 'sala', 'n1', 'n2', 'n3'])];
  const aqui = { sem: 'o relevo com figura, no fundo da sala', fora: 'o relevo com figura, no fundo da sala', com: 'SEM sem o NÃO (o relevo o mostra quando se risca) e as duas frases da sala TRÊS' };
  const mal = pede.filter((w) => !aqui[w] && !forte(w));
  check(!mal.length, `as palavras que a sala exige já têm achado forte (${pede.filter((w) => !aqui[w]).join(', ')})${mal.length ? `; FALTAM ${mal}` : ''}`);
  for (const [w, o] of Object.entries(aqui)) note(`${w.toUpperCase()}: ${o}`);
  check(FR.every((f) => !f.conf || f.diz === 'com' || semONao(f.diz)) && semONao('sem') === 'com' && semONao('fora') === 'dentro', 'SEM sem o NÃO diz COM; FORA, DENTRO');
  check(![...FR.flatMap(palavras), ...S.porta.palavras].includes('dentro'), 'DENTRO não está escrito em frase nenhuma: o título PENSAR (DIZER + DENTRO) mostra a metade de FORA, mas não diz de que frase tirar o NÃO, nem que se tira');
  const dura = [...FR.flatMap(palavras), ...S.porta.palavras, ...S.laminas.flatMap((l) => l.palavras)];
  check(!dura.some((w) => ['voce', 'casa', 'crime', 'pena', 'condenado', 'sentenca', 'escrivao', 'lancar', 'denovo', 'perg', 'nunca', 'atravessar'].includes(w)), 'nada da acusação nem dos finais está talhado na sala (CONDENADO está a giz, com a figura)');
  const mudas = S.laminas.flatMap((l) => l.palavras).filter((w) => S.coisas.includes(w));
  check(!mudas.length, 'nenhuma lâmina fala das quatro coisas da lousa: o cenário não parece pista');
}

console.log('6. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 2, Inf: 2, F: T.ideal >= 5 * K.pensar && 1 / util <= 1e-3 ? 3 : 1 };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && f.F === 3, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
