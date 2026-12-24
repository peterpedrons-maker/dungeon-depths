// O SOM DO SALÃO DE PESOS (a s18, A Balança Grande; sonoplasta, DESIGN.md §162). O lugar é do cenógrafo (`c2salao.ts`) e o puzzle do enigmista
// (`c2balancagrande.ts`); aqui só o que se ouve, para a sala de puzzle declarar numa linha (`ambience: salaoAmbience()`).
// O salão é o fundo de um poço de 28 m, 20 × 20 m, de pedra molhada: nada a ver com o «teto baixo» do resto do capítulo 2. Então:
//  - a cauda longa inteira (sizeK 1) e menos reflexão de perto (as paredes estão longe: nearK baixo), o eco um pouco menos abafado que nas salas
//    baixas (o brilho da reverberação em 3,8 kHz, não 3,2);
//  - o ECO DO POÇO: o chão devolve ao teto e o teto devolve ao chão (28 m, ida e volta ≈ 0,165 s), abafado e repetido baixo: os passos, o dado e as
//    portas ganham a altura que se vê;
//  - o AR lá em cima: um fio de vento grave e constante, o ar que corre pela borda da galeria do Mirante (aberta, a 23 m, na parede da direita), mais
//    perto dela no patamar; e o ar frio que escorre da boca do atalho da s5 (na parede da esquerda, a 2 m do chão), sentido só de perto;
//  - as GOTAS: a varanda do Mirante pinga lá de cima na poça do canto do fundo (a gota que se vê, c2salao.ts `dripFn`); as gotas «de fundo» do
//    capítulo caem mais vezes lá longe e mais vezes grandes (de 20 m, numa poça);
//  - o ferro e as correntes da Casa descem pelo poço: ouvem-se um pouco mais vezes que nas salas fechadas.
// Nada disto cobre o que o jogador precisa ouvir: o ar é grave e baixo, as gotas e o ferro esperam os momentos calmos, e o eco do poço é dos
// próprios sons dele.
import { windNear } from '../ambience';
import { BOCA_S5, GALERIA } from './c2salao';
import type { Ambience } from '../types';

const X1 = 10; // (a caixa do salão, a mesma do c2salao.ts)
const Z0 = -17.8;

export function salaoAmbience(): Ambience {
  const wind = windNear(
    [
      // a borda aberta da galeria do Mirante, lá em cima (a altura pesa: no chão, quase nada além do fio de fundo)
      { x: X1 - 0.2, z: (GALERIA.z + Z0) / 2, hx: 0.2, hz: (GALERIA.z - Z0) / 2, y: GALERIA.y + 1.5, r: 22, k: 0.3 },
      // a boca do atalho da s5: o ar frio que escorre dela (só de perto)
      { x: -10, z: BOCA_S5.z, hz: BOCA_S5.w / 2, y: BOCA_S5.y + BOCA_S5.h / 2, r: 4.5, k: 0.3 },
    ],
    0.15,
  );
  return {
    size: 1,
    wind,
    drips: [{ x: 8.75, y: 0, z: -16.6 }], // (a gota da varanda, na poça do canto do fundo: kit.puddle(8.7, -16.6) em c2salao.ts)
    quarto: {
      sizeK: 1,
      nearK: 0.7,
      verbLP: 3800,
      shaft: 1.0,
      shaftT: 0.165,
      dripFar: 0.6,
      bigDrips: 0.45,
      dripEvery: [1.6, 5.2],
      iron: [22, 55],
    },
  };
}
