// A REGRA DA SALA 7 DO CAPÍTULO 5 («Boca Seca»; docs/cap5/puzzles.md §7): as pedras penduradas são as frases. JavaScript puro, sem dependências: a sala
// (rooms/c5bocaseca.ts) e o verificador (tools/verify_c5_bocaseca.mjs) usam ESTE arquivo. Os tipos estão em bocaRegra.d.ts.
//
// Cada pedra tem um NOME (um número) e diz «PEGAR PEDRA a / ENTÃO IR b». A lamparina para diante dela e a frase é lida inteira; a Casa cumpre, nesta ordem:
//   1. PEGAR: a pedra chamada `a` sobe e sai da fila (a frase dela deixa de existir; pode ser a própria pedra que está sendo lida);
//   2. IR: a lamparina vai ao lugar dito, na fila que FICOU: um número = a pedra com esse nome; ANTES e DEPOIS = a vizinha daquele lado; PORTA = a porta,
//      que é a primeira coisa da fila (quem vai para ANTES da primeira pedra chega a ela).
// Se a pedra ou o lugar não existe (já subiu, nada daquele lado, a casa vazia ou sem palavra que sirva), a luz morre ali. A porta sobe se, quando a
// lamparina chega, subiram exatamente as pedras que a verga conta.
import { lerPontos } from './gizPontos.js';
import { ehAnel } from './nofundoConta.js';

const NUM = /^n[0-5]$/;

// a vizinha que ainda está na fila (`fila` = os nomes que ficaram, na ordem da parede) de um lado de `de`, mesmo que `de` já tenha subido
function vizinha(ordem, resta, de, lado) {
  for (let i = ordem.indexOf(de) + lado; i >= 0 && i < ordem.length; i += lado) if (resta.has(ordem[i])) return ordem[i];
  return lado < 0 ? 'porta' : null;
}
// um passo: a pedra `em` é lida. Devolve { pega, vai } (null = a luz morre nessa parte)
export function passo(ordem, resta, em, a, b) {
  if (!a || !NUM.test(a) || !resta.has(a)) return { pega: null, vai: null };
  const fica = new Set(resta);
  fica.delete(a);
  let vai = null;
  if (b === 'porta') vai = 'porta';
  else if (b === 'antes') vai = vizinha(ordem, fica, em, -1);
  else if (b === 'depois') vai = vizinha(ordem, fica, em, 1);
  else if (b && NUM.test(b) && fica.has(b)) vai = b;
  return { pega: a, vai };
}
// a corrida inteira: `frases` = { nome: [a, b] }. Devolve os passos [{ em, pega, vai }], onde acabou e quantas pedras subiram
export function corre(ordem, frases, partida) {
  const resta = new Set(ordem);
  const passos = [];
  let em = partida;
  for (;;) {
    const p = passo(ordem, resta, em, ...frases[em]);
    passos.push({ em, ...p });
    if (p.pega) resta.delete(p.pega);
    if (!p.vai || p.vai === 'porta') return { passos, chegou: p.vai === 'porta', subiram: ordem.length - resta.size };
    em = p.vai;
  }
}
export const abre = (r, conta) => r.chegou && r.subiram === conta;

// a palavra escrita numa casa (os pontinhos no plano dela): o ZERO é uma volta em torno do meio; o resto, o leitor de sempre. null = nada que se leia
export function palavraNaCasa(pts, S, F, lex) {
  if (!pts.length) return null;
  if (ehAnel(pts, S)) return 'n0';
  return lerPontos(pts, S, F, lex).id;
}
