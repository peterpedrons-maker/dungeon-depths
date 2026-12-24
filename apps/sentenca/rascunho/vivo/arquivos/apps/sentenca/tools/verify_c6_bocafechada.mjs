// Verifica «BOCA FECHADA» (capítulo 6, s3; só língua: o NÃO de dentro da palavra; docs/cap6/puzzles.md §4). Lê o bloco SALA da sala
// (src/scene/rooms/c6bocafechada.ts) e a regra do jogo (src/scene/caladoRegra.js), e prova, por busca em TODAS as situações que a porta pode julgar:
//   1. a planta e a geometria (as três salas, os vãos, o tamanho dos alvos);
//   2. uma solução só: onde está o dado, o que o eco segura e a lousa; toda frase é necessária;
//   3. as meias-compreensões: quantas respostas sobram a quem não tem UMA das ideias, e se a certa está entre elas;
//   4. a sorte e a força bruta; 5. os arremessos tortos e os rebotes (a física e a auto-mira do motor); 6. as palavras; 7. a ficha da régua.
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

console.log('3. As meias-compreensões');
const montar = 2 * K.arremesso + K.eco + 3 * K.andar + K.lousa + K.tentar; // (cada recusa devolve tudo: a montagem inteira de novo)
const CERTA = certas[0];
const semDado = FR.filter((f) => f.a !== 'dado' && f.b !== 'dado');
// uma tentativa, como ele a faria: `r` = os NÃOs tirados (sem ordem), a lousa, e onde ele deixa o dado sem dar por isso (cravado, ou na mão)
const PARES = [[], ...livres.map((i) => [i]), ...livres.flatMap((i, a) => livres.slice(a + 1).map((k) => [i, k]))];
const serve = (F, r, l, vale) => F.every((f) => vale(f, ondeDe(l), r.includes(FR.indexOf(f))));
const lista = (F, vale, pares = PARES) => pares.flatMap((r) => LOUSA.filter((l) => serve(F, r, l, vale)).map((l) => ({ r, l })));
const com = (d) => (f, o, s) => dizVerdade(f, o, d, s);
const LARGA = CERTA.d.nao === undefined && CERTA.d.muda === undefined && CERTA.d.em > 0;
check(LARGA && CERTA.e.nao !== undefined && FR[CERTA.e.nao].cela !== CERTA.d.em, 'na solução, o dado não risca nada: está largado numa sala, e o único NÃO tirado é o do eco, noutra');
// (cada linha: o que ele não sabe; as respostas que lhe parecem boas; se a certa, com o dado LARGADO na sala, está entre as que ele tentaria)
const LIN = [];
const linha = (nome, n, passa, nota) => LIN.push({ nome, n, passa, nota });
linha('o DADO das frases não é nada deste lugar (não está em sala nenhuma)', lista(FR, com(0)).length, false, 'não há arrumação: ele vê que supôs errado');
const salta = lista(semDado, com(0), PARES.filter((r) => r.every((i) => semDado.includes(FR[i]))));
linha('salta as frases que falam do DADO', salta.length, false, 'nenhuma abre enquanto o dado não estiver largado na sala certa');
const outro = PARES.flatMap((r) => LOUSA.filter((l) => [1, 2, 3].some((d) => serve(FR, r, l, com(d)))).map((l) => ({ r, l })));
linha('acha que é outro dado, escondido numa das salas', outro.length, false, 'idem');
// o dado é o dele, mas «só conta cravado»
linha('o DADO é o dele, mas só conta cravado', SIT.filter((s) => (s.d.nao !== undefined) && abre(s)).length, false, 'não há arrumação');
// o eco conta como dado (também, ou no lugar dele)
{
  const os = (ds) => (f, o, s) => {
    if (f.a !== 'dado' && f.b !== 'dado') return dizVerdade(f, o, 0, s);
    const x = f.a === 'dado' ? f.b : f.a;
    const j = f.diz === 'fora' ? !ds.includes(f.cela) : ds.some((d) => d && d === o[x]);
    return (f.diz === 'sem' ? !j : j) !== s;
  };
  const tenta = (quais) => DADO.filter((d) => d.muda === undefined).flatMap((d) => ECO.filter((e) => e.muda === undefined && !mesmo(d, e)).flatMap((e) => LOUSA.filter((l) => serve(FR, [d.nao, e.nao], l, os(quais(d.em, e.nao === undefined ? 0 : FR[e.nao].cela)))).map((l) => ({ d, e, l }))));
  const t1 = tenta((d, e) => [d, e]);
  const t2 = tenta((d, e) => [e || d]);
  const tem = (t) => t.some((s) => abre(s));
  linha('o eco conta como DADO, e o dado também', t1.length, tem(t1), tem(t1) ? 'a certa está entre elas' : 'a certa não está entre elas');
  linha('o eco conta como DADO, no lugar dele', t2.length, tem(t2), tem(t2) ? 'a certa está entre elas' : 'a certa não está entre elas');
}
const conhece = (vale) => DADO.filter((d) => d.muda === undefined).flatMap((d) => ECO.filter((e) => e.muda === undefined && !mesmo(d, e)).flatMap((e) => LOUSA.filter((l) => serve(FR, [d.nao, e.nao], l, (f, o, s) => vale(f, o, s, d.em))).map((l) => ({ d, e, l }))));
{
  const junto = (f, o, d) => { const em = (x) => (x === 'dado' ? d : o[x]); return em(f.a) === em(f.b) && em(f.a) > 0; };
  const t = conhece((f, o, s, d) => (f.diz === 'fora' ? ((f.a === 'dado' ? d : o[f.a]) === 0) !== s : (junto(f, o, d) === (f.diz === 'com')) !== s));
  linha('FORA quer dizer «em sala nenhuma» (não «fora desta»)', t.length, t.some((s) => abre(s)), t.length ? '' : 'não há arrumação');
  const u = conhece((f, o, s, d) => { if (f.diz === 'fora') return dizVerdade(f, o, d, s); const em = (x) => (x === 'dado' ? d : o[x]); return em(f.a) === f.cela && (em(f.b) === f.cela) === ((f.diz === 'com') !== s); });
  linha('COM e SEM falam só desta sala', u.length, u.some((s) => abre(s)), u.length ? '' : 'não há arrumação');
}
linha('não tira NÃO nenhum', conhece((f, o, s, d) => !s && dizVerdade(f, o, d, false)).filter((s) => s.d.nao === undefined && s.e.nao === undefined).length, false, 'não há arrumação, com o dado onde for');
{
  // a frase inteira riscada «não conta»: as que sobram se cumprem
  const t = DADO.flatMap((d) => ECO.filter((e) => !mesmo(d, e) && (d.muda !== undefined || e.muda !== undefined)).flatMap((e) => LOUSA.filter((l) => FR.every((f, i) => i === d.muda || i === e.muda || dizVerdade(f, ondeDe(l), d.em, i === d.nao || i === e.nao))).map((l) => ({ d, e, l }))));
  linha('risca a frase inteira que atrapalha, e crê que ela já não conta', t.length, t.some((s) => abre(s)), 'nenhuma abre: a riscada não diz verdade');
}
for (const x of LIN) note(`${String(x.n).padStart(4)} ${x.n === 1 ? 'resposta ' : 'respostas'} · ${x.nome}${x.nota ? ` · ${x.nota}` : ''}`);
check(LIN.every((x) => !x.passa), 'em nenhuma delas a resposta certa está entre as que ele tentaria: cada ideia é necessária');
check(!lista(FR, com(0)).length, 'as duas frases COM DADO não se cumprem sem um DADO numa das salas, risque ele o que riscar (são confirmadas)');
const cegas = salta.length * 5; // (e se, sem saber por quê, também variar onde fica o dado: na mão, cravado, ou no chão de cada sala)
check((cegas / 2) * montar >= 3600, `quem salta o DADO e, sem saber por quê, também muda o dado de lugar: ${cegas} tentativas possíveis, ${min((cegas / 2) * montar)} em média (pedido: 1 h)`);

console.log('4. A sorte e a força bruta');
const util = SIT.filter((s) => s.d.muda === undefined && s.e.muda === undefined).length;
check(1 / util <= 1e-3, `uma tentativa ao acaso acerta 1 vez em ${SIT.length}; sem contar as frases riscadas inteiras, 1 em ${util} (a régua: no máximo 1 em 1.000)`);
const T = { acaso: SIT.length * montar, ideal: (util / 2) * montar };
note(`uma tentativa custa ~${montar} s, porque a recusa devolve tudo`);
check(T.ideal >= 5 * K.pensar, `quem já descobriu os NÃOs e testa em ordem, sem ler: ${min(T.ideal)} em média; ao acaso, ${min(T.acaso)}; pensar, ~${min(K.pensar)} (${(T.ideal / K.pensar).toFixed(0)} vezes; a régua pede 5)`);

//@TORTOS@
console.log('6. As palavras');
{
  const V = vocabulario();
  const forte = (w) => !!V.get(w)?.fortes;
  const pede = [...new Set([...FR.flatMap(palavras), ...S.porta.palavras, 'sala', 'n1', 'n2', 'n3'])];
  const aqui = { sem: 'o relevo com figura, no fundo da sala', fora: 'o relevo com figura, no fundo da sala', com: 'SEM sem o NÃO (o relevo o mostra quando se risca) e as duas frases confirmadas COM DADO' };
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

console.log('7. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 2, Inf: 2, F: T.ideal >= 5 * K.pensar && 1 / util <= 1e-3 ? 3 : 1 };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && f.F === 3, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12)`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
