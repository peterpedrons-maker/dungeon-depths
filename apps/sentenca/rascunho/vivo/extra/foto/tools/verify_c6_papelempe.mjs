// Verifica «PAPEL EM PÉ» (capítulo 6, s1; a descoberta do Atravessar; docs/cap6/puzzles.md §2). Lê o bloco SALA da sala
// (src/scene/rooms/c6papelempe.ts) e prova:
//   1. a planta; as celas que as lâminas fazem (pela geometria); o que se vê e se acerta de cada uma;
//   2. a porta abre, e só de um jeito: a pedra da placa riscada, com o jogador na cela da porta;
//   3. cada ideia é necessária (sem o eco, sem riscar a pedra); as hipóteses que caem (riscar a porta, a placa pelo nome); ninguém fica preso;
//   4. a sorte e a força bruta; 5. as palavras; 6. a fresta; 7. a ficha da régua.
// Uso: node tools/verify_c6_papelempe.mjs
import { chega, vocabulario } from './entao_modelo.mjs';
import { andarilho, aoAcaso, explora, lerSala6, melhor, min, mira, olhosDe, planta6 } from './nao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const S = lerSala6('c6papelempe');
const { X0, X1, Z0, Z1 } = S.caixa;
const H = S.planta.teto;
const E = 0.07;
const cx = (l) => (l.eixo === 'x' ? [l.c - E, 0, l.de, l.c + E, l.alto, l.ate] : [l.de, 0, l.c - E, l.ate, l.alto, l.c + E]);
const LAM = new Map(S.laminas.map((l) => [l.id, l]));

console.log('1. A planta, as celas e a mira');
const j = planta6('Papel em Pé');
check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida[0] === 'B' && j.saida[1] === S.mundo.saida.x && j.entrada[0] === 'R' && j.entrada[1] === S.mundo.entrada.z, 'a origem, a entrada e a saída são as da planta do jogo');
check(X1 - X0 === S.planta.largura && Z1 - Z0 === S.planta.comprimento, `${S.planta.largura} × ${S.planta.comprimento} m, teto a ${H}`);
const chao = (l) => [cx(l)[0], cx(l)[2], cx(l)[3], cx(l)[5]];
const pat = S.patamar.rect;
const CELAS = { E1: [4.5, -8], E2: [5, -3], SM: [0.5, -4.5], SW: [-4.5, -4.5], NM: [0, -13], NW: [-4.5, -13] };
const anda = Object.fromEntries(Object.entries(CELAS).map(([k, p]) => [k, chega(S.caixa, S.laminas.map(chao), p)]));
check(Object.entries(CELAS).every(([k]) => Object.entries(CELAS).every(([q, p]) => (k === q) === anda[k](p))), `as cinco lâminas fazem seis celas fechadas: ${Object.keys(CELAS).join(', ')}`);
// que celas cada lâmina separa: de um lado e do outro dela, na mesma altura
const LIG = [];
for (const l of S.laminas) {
  const pares = new Set();
  for (let t = l.de + 0.35; t < l.ate - 0.35; t += 0.1) {
    const lado = (s) => Object.keys(CELAS).find((k) => anda[k](l.eixo === 'x' ? [l.c + s * 0.45, t] : [t, l.c + s * 0.45]));
    const [a, b] = [lado(-1), lado(1)];
    if (a && b && a !== b) pares.add([a, b].sort().join());
  }
  for (const p of pares) LIG.push([l.id, ...p.split(',')]);
}
note(`as passagens: ${LIG.map(([l, a, b]) => `${l}: ${a}-${b}`).join('; ')}`);
const [px, pz] = S.placa.p;
const [w, h, d] = S.placa.pedra;
const [mx0, mz0, mx1, mz1] = S.misula.rect;
const MY = S.misula.y;
const PEDRA = [px - w / 2, MY, pz - d / 2, px + w / 2, MY + h, pz + d / 2];
const COISAS = new Map([...S.laminas.map((l) => [l.id, cx(l)]), ['peso', PEDRA], ['nome', [px - 1.2, MY - 0.85, mz0 - 0.05, px - 0.7, MY - 0.4, mz0]], ['porta', [S.mundo.saida.x - 0.6, S.porta.y - 0.3, Z0, S.mundo.saida.x + 0.6, S.porta.y + 0.3, Z0 + 0.06]]]);
const SOL = [[mx0, MY - S.misula.alto, mz0, mx1, MY, mz1], [pat[0], 0, pat[1], pat[2], S.patamar.y, pat[3]]];
const OLHOS = Object.fromEntries(Object.keys(CELAS).map((k) => [k, olhosDe([X0, Z0, X1, Z1], (x, z) => anda[k]([x, z]) && !(k === 'E1' && x > pat[0] - 0.3 && z < pat[3] + 0.3))]));
OLHOS.E1.push([6, S.patamar.y + 1.6, -15]);
const memo = new Map();
const vis = (cela, abertas) => {
  const k = `${cela}|${[...abertas].sort()}`;
  if (!memo.has(k)) {
    const m = new Map([...COISAS].filter(([id]) => !abertas.has(id)));
    memo.set(k, [...m.keys()].filter((id) => mira(OLHOS[cela], id, m, SOL)));
  }
  return memo.get(k);
};
for (const k of Object.keys(CELAS)) note(`de ${k}, com tudo fechado, o dado alcança: ${vis(k, new Set()).join(', ')}`);
check(vis('SW', new Set()).includes('peso') && Object.keys(CELAS).every((k) => k === 'SW' || !vis(k, new Set()).includes('peso')), 'a pedra só se alcança da cela do sudoeste (com as lâminas no lugar)');

console.log('2. Uma resposta só');
// o jogador: numa cela, ou dentro de uma lâmina ('A:E1:SM'); d = o que o dado risca; e = o que o eco risca ('-' = nada; 'nada' = sem efeito)
const K = S.custo;
const jogo = ({ espera = true } = {}) => {
  const negado = (o) => o.d === '_eco';
  const risc = (o, x) => o.d === x || (o.e === x && !negado(o));
  const dentro = (o) => (o.p.includes(':') ? o.p.split(':') : null);
  const abertas = (o) => new Set([...COISAS.keys()].filter((x) => risc(o, x) || (dentro(o)?.[0] === x)));
  const olha = (o) => {
    const a = abertas(o);
    const q = dentro(o);
    return [...new Set((q ? q.slice(1) : [o.p]).flatMap((c) => vis(c, a)))];
  };
  return {
    comeco: { p: 'E1', d: '-', e: '-' },
    chave: (o) => `${o.p},${o.d},${o.e}`,
    ganha: (o) => o.p === 'NM' && risc(o, 'peso') && !risc(o, 'porta') && !risc(o, 'nome'),
    risc,
    acoes(o) {
      const A = [];
      const p = (n, c, q) => A.push([n, c, { ...o, ...q }]);
      if (o.d === '-') {
        for (const x of olha(o)) p(`NÃO em ${x}`, K.arremesso, { d: x });
        p('NÃO na rocha', K.arremesso, { d: 'nada' });
        if (o.e !== '-') p('NÃO no eco', K.arremesso, { d: '_eco' });
      } else {
        p('recolher', K.recolher, { d: '-' });
        p('recolher com o DE NOVO', K.eco, { d: '-', e: o.d === '_eco' ? 'nada' : o.d });
      }
      const q = dentro(o);
      if (q) for (const c of q.slice(1)) p(`sair em ${c}`, K.andar, { p: c });
      if (q) for (const [l, a, b] of LIG) if (l === q[0] && `${l}:${a}:${b}` !== o.p && (q.includes(a) || q.includes(b))) p('andar por dentro dela', K.andar, { p: `${l}:${a}:${b}` });
      if (!q) for (const [l, a, b] of LIG) if ((a === o.p || b === o.p) && risc(o, l)) p(`entrar em ${l}`, K.andar, { p: espera ? `${l}:${a}:${b}` : a === o.p ? b : a });
      if (o.p === 'NM') A.push(['tentar', K.tentar, null]);
      return A;
    },
  };
};
const J = jogo();
const N = explora(J);
const M = melhor(N);
check(!!M, `${N.length} situações; a porta abre em ${M?.plano.length} gestos, ${M?.t} s: ${M?.plano.join(' → ')}`);
{
  const f = N.filter((n) => J.ganha(n.o));
  check(f.length > 0 && f.every((n) => J.risc(n.o, 'peso')), `em todas as ${f.length} situações em que ela abre, a pedra está riscada (pelo dado em ${f.filter((n) => n.o.d === 'peso').length}, pelo eco em ${f.filter((n) => n.o.e === 'peso').length})`);
  const volta = new Set([-1]);
  for (let muda = true; muda; ) {
    muda = false;
    N.forEach((n, i) => !volta.has(i) && n.A.some(([nome, , v]) => volta.has(v) && !(nome === 'tentar' && v === 0)) && (volta.add(i), (muda = true)));
  }
  check(N.every((_, i) => volta.has(i)), 'de qualquer situação ainda se chega à resposta, sem precisar da recusa: ninguém fica preso');
}

console.log('3. Cada ideia é necessária, e as hipóteses que caem');
const sem = (f) => melhor(N.map((n) => ({ ...n, A: n.A.filter((a) => f(a[0], n.o)) })));
check(!sem((n) => n !== 'recolher com o DE NOVO'), 'sem o eco segurar uma riscada, não há jeito (um dado só não risca a pedra e abre caminho)');
check(!sem((n) => n !== 'NÃO em peso'), 'sem riscar a pedra, não há jeito: PLACA ACIMA é por causa dela');
check(!sem((n) => !n.startsWith('NÃO em ') || !S.laminas.some((l) => n.endsWith(` ${l.id}`))), 'sem atravessar lâmina nenhuma, não se chega à porta');
{
  const M2 = melhor(explora(jogo({ espera: false })));
  note(`sem a espera de segurança (a lâmina que não volta em cima de quem está nela), a resposta seria ${M2 ? `de ${M2.plano.length} gestos: a sala não depende dela, só a mostra` : 'nenhuma'}`);
}
{
  // quem risca a frase da porta: em nenhuma situação com ela riscada a porta abre
  const f = N.filter((n) => J.risc(n.o, 'porta') && n.o.p === 'NM');
  check(f.length > 0 && f.every((n) => !J.ganha(n.o)), `riscar a frase da porta (${f.length} situações, à mão, da frente dela): a Casa recusa sempre`);
}

console.log('4. A sorte e a força bruta');
let F = 3;
{
  const p = aoAcaso(N, M.plano.length);
  check(p < 1e-2, `um plano ao acaso de ${M.plano.length} gestos acerta 1 vez em ${Math.round(1 / p)} (a régua, numa descoberta: no máximo 1 em 100)`);
  const T = andarilho(N);
  const ideal = K.pensar;
  F = T >= 5 * ideal ? 3 : T >= 3 * ideal ? 2 : 1;
  check(T >= 5 * ideal, `quem faz qualquer gesto ao acaso: ${min(T)} em média; pensar, ~${min(ideal)} (${(T / ideal).toFixed(0)} vezes; a régua pede 5)`);
  const T2 = andarilho(N, (n, o) => (/porta|nome|rocha|no eco/.test(n) ? 0 : n === 'tentar' ? (J.risc(o, 'peso') ? 1 : 0.1) : 1));
  note(`quem já entendeu que é a pedra, e só não sabe como voltar à porta com ela riscada: ${min(T2)}`);
}

console.log('5. As palavras');
{
  const V = vocabulario();
  const pede = [...S.porta.palavras, ...S.misula.nome];
  const CAP5 = ['acima']; // (o capítulo 5 a ensina com figura e com uso: docs/cap5/textos.md)
  const mal = pede.filter((x) => !CAP5.includes(x) && (!V.get(x) || V.get(x).vezes < 2 || !V.get(x).fortes));
  check(!mal.length, `a porta só pede palavras já ensinadas: ${[...new Set(pede)].join(', ')}${mal.length ? `; FALTAM ${mal}` : ''}`);
  const dura = S.laminas.flatMap((l) => l.palavras);
  check(!dura.some((x) => ['conf', 'nao', 'voce', 'casa', 'lancar', 'denovo', 'pergunta'].includes(x)), 'nenhuma lâmina traz CONFIRMADO (o quicar numa frase é da s2), nem uma palavra da acusação');
}

console.log('6. A fresta e o orçamento');
{
  const f = S.fresta;
  const larg = f.z[1] - f.z[0];
  const zc = (f.z[0] + f.z[1]) / 2;
  check(Math.abs(larg - 0.5) < 1e-9 && Math.abs(S.mundo.origem[1] + zc - 112.5) < 1e-9, `a fresta tem ${larg} m e fica em y ${S.mundo.origem[1] + zc} da planta`);
  check(anda.SW([X0 + 0.4, zc]) && !['SM', 'NW', 'NM', 'E1', 'E2'].some((k) => anda[k]([X0 + 0.4, zc])), 'só se chega a ela pela cela do sudoeste, a que a resposta abre');
  // do olho encostado na fresta, a rocha de 4 m deixa ver esta faixa da parede do fundo
  const [ex, ez] = [X0 + 0.45, zc];
  const abre = (X0 - 4 - ex) / (f.z[0] - ez);
  const meia = Math.abs((f.fundo.x - ex) / abre);
  check(ez - meia > f.fundo.z[0] && ez + meia < f.fundo.z[1] + 6, `dela se vê ${(2 * meia).toFixed(1)} m da parede do fundo, a ${(ex - f.fundo.x).toFixed(1)} m; a peça cobre a vista`);
}

console.log('7. A ficha da régua');
{
  const f = { I: 2, O: 2, M: 1, Inf: 1, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 7 && t <= 9, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 2 (7 a 9), a sala de descoberta`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
