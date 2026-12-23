// OS FILMES DO CONTADOR (cap. 4; o roteiro: docs/cap4/historias_contador.md): os planos de cada história, na ordem, no mesmo formato do prólogo
// (prologovivo.ts), com a LEGENDA que o Contador diz em cada um (`leg`: [a linha de story/c4contador.ts, de quando, até quando], em segundos do
// plano; a mesma linha em planos seguidos = ela fica na tela, já dita). A tela que toca isto: FilmeScreen.tsx.
import { HISTORIA1, HISTORIA2 } from '../../story/c4contador';
import type { ContoN } from '../../story/conto';
import { celeiro, consertam, jarroCai, naQuina, partida, pequenoDemais, ruaDeDia, ultimoTijolo } from './casafeita';
import { aSombra, cacoAoPe, cidadeComCasa, luzEntra, mesmaCorda, osAnos, tamanhoDoMorro } from './casafeita2';
import { doAlto, naPraca } from './cidadeviva';
import { aTabua } from './noitefeita';
import { aTrava, oQuadroGira } from './noitefeita2';
import type { Plano } from './prologovivo';
import { HORA, type VCena } from './vivo';

export type PlanoConto = Plano & { leg?: [number, number?, number?] };
export interface Filme {
  linhas: string[][];
  planos: PlanoConto[];
  dur: number;
  fim: () => VCena; // o desenho que fica na parede quando o filme acaba
}
const monta = (linhas: string[][], lista: PlanoConto[], fim: () => VCena): Filme => {
  let soma = 0;
  const planos = lista.map((p) => {
    const ini = soma;
    soma += p.d;
    return { ...p, f: (t: number, passo: number) => ((HORA.t = ini + t), p.f(t, passo)) }; // (respirar e piscar não recomeçam a cada plano)
  });
  return { linhas, planos, dur: soma, fim };
};

// ══ 1 · A CASA («O Que Ele Contou»): os atos da música: 0 a cidade · 1 o celeiro, a cidade partida · 2 a ideia do menino · 3 a obra · 4 a Casa pronta
// (os sons que começam por `c1` são só desta história: scene/audio.ts)
const RASCUNHO = (t: number) => naPraca(t); // (provisório: um plano ainda sem desenho)
const LISTA1: PlanoConto[] = [
  { d: 5.5, f: ruaDeDia, ato: 0, leg: [0, 1.2], sons: [[0, 'c1rua']] }, // 1 a rua, de dia; o morro liso
  { d: 4.0, f: ultimoTijolo, ato: 0, leg: [0, 0, 2.2], sons: [[1.9, 'c1tijolo']] }, // 2 o último tijolo
  { d: 4.0, f: jarroCai, ato: 0, sons: [[0.7, 'jarro']] }, // 3 o jarro; os dois apontam
  { d: 5.0, f: naQuina, ato: 0, leg: [1, 2.8], sons: [[0.25, 'c1rola'], [1.2, 'c1quina'], [2.3, 'c1para']] }, // 4 o dado na quina
  { d: 4.0, f: consertam, ato: 0, leg: [1, 0, 2.4], sons: [[1.7, 'c1encaixa'], [2.5, 'c1riso']] }, // 5 consertam juntos
  { d: 4.5, f: celeiro, ato: 1, sons: [[0.3, 'c1porta']] }, // 6 o celeiro
  { d: 5.5, f: partida, ato: 1, sons: [[0.8, 'balao'], [1.7, 'balao'], [2.0, 'c1murmurio']] }, // 7 a cidade partida
  { d: 4.5, f: pequenoDemais, ato: 1, sons: [[0.3, 'c1cacoGrande'], [1.9, 'c1dadoMiudo']] }, // 8 pequeno demais
  { d: 8.0, f: tamanhoDoMorro, ato: 2, sons: [[4.3, 'c1cala'], [5.9, 'c1traco']] }, // 9 o dado do tamanho do morro
  { d: 5.5, f: mesmaCorda, ato: 3, sons: [[0.3, 'c1corda'], [1.1, 'c1arrasta'], [2.9, 'c1corda'], [3.5, 'c1arrasta']] }, // 10 todos na mesma corda
  { d: 7.0, f: osAnos, ato: 3, leg: [2, 1.0, 6.4], sons: [[0.2, 'c1martelos']] }, // 11 os anos
  { d: 5.5, f: luzEntra, ato: 3, sons: [[0.7, 'c1batida'], [1.5, 'c1batida'], [2.1, 'c1pedraCai'], [2.5, 'c1luz'], [3.2, 'c1criancas']] }, // 12 a luz entra
  { d: 5.0, f: cacoAoPe, ato: 4, leg: [3, 0.8], sons: [[0.5, 'c1caco'], [1.2, 'vento']] }, // 13 o caco ao pé da Casa
  { d: 6.0, f: aSombra, ato: 4, sons: [[0.2, 'c1criancas'], [4.6, 'c1sombra']] }, // 14 a sombra
];
// ══ 2 · O JULGAMENTO («Noite em Claro») ══
const LISTA2: PlanoConto[] = [
  { d: 5.5, f: aTabua, ato: 1, leg: [1, 0.3, 3.1] }, // 8 a tábua: os quatro acenam (3,3), levantam as mãos (3,8), ele cai
  { d: 5.5, f: aTrava, ato: 1 }, // 9 a trava
  { d: 5.5, f: oQuadroGira, ato: 2 }, // 10 dentro
  { d: 4, f: RASCUNHO, ato: 0, leg: [0, 0.5] },
];

export const CONTOS: Record<ContoN, Filme> = {
  1: monta(HISTORIA1, LISTA1, cidadeComCasa),
  2: monta(HISTORIA2, LISTA2, () => doAlto(0)),
};
