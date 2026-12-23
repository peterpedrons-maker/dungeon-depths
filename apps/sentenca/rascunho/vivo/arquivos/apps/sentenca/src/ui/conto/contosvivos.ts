// OS FILMES DO CONTADOR (cap. 4; o roteiro: docs/cap4/historias_contador.md): os planos de cada história, na ordem, no mesmo formato do prólogo
// (prologovivo.ts), com a LEGENDA que o Contador diz em cada um (`leg`: [a linha de story/c4contador.ts, de quando, até quando], em segundos do
// plano; a mesma linha em planos seguidos = ela fica na tela, já dita). A tela que toca isto: FilmeScreen.tsx.
import { HISTORIA1, HISTORIA2 } from '../../story/c4contador';
import type { ContoN } from '../../story/conto';
import { aMesa, doAlto, naPraca } from './cidadeviva';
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

// (provisório: planos da cidade do prólogo, só para ligar a tela e a praça; os de verdade entram com a animação)
const RASCUNHO: PlanoConto[] = [
  { d: 6, f: doAlto, ato: 0, leg: [0, 1] },
  { d: 5, f: naPraca, ato: 0, leg: [1, 0.5] },
  { d: 4, f: (t, p) => aMesa(t, p), ato: 0, leg: [2, 0.5, 3.4] },
];
export const CONTOS: Record<ContoN, Filme> = {
  1: monta(HISTORIA1, RASCUNHO, () => doAlto(0)),
  2: monta(HISTORIA2, RASCUNHO, () => doAlto(0)),
};
