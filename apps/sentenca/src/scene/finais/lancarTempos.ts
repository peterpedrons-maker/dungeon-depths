// OS TEMPOS DO FINAL SECRETO (docs/cap7/secreto.md): a imagem (lancar.ts), a música (music7.ts) e o som (audioFim7.ts) leem daqui. Em segundos.
export const PLANOS = [
  ['le', 3.6], // a parede lê LANÇAR
  ['salta', 5], // o companheiro entra na casa vazia
  ['caderno', 4], // as 21 gemas
  ['cubo', 5.5], // as faces fecham-se; o dado vem parar à frente dele
  ['mao', 7], // a mão dele: fecha, sente o peso, arremessa
  ['ar', 15], // no ar: tudo gira
  ['cai', 6.5], // bate, quica, pára no UM
  ['cala', 1.6], // silêncio
  ['trinca', 6.5], // a mesma trinca, no dado e na parede
  ['abre', 9], // as paredes caem para fora: a cruz
  ['fora', 8], // o lado de fora, a amanhecer
  ['folha', 15], // o último plano
] as const;
export type PlanoLancar = (typeof PLANOS)[number][0];
export const DUR = Object.fromEntries(PLANOS) as Record<PlanoLancar, number>;
// dentro de cada plano
export const SOLTA = 5.6; // `mao`: o dado deixa os dedos
export const LUGARES = [0, 2.6, 4.9, 7.1, 9.2, 11.6] as const; // `ar`: quando cada lugar entra (parede, sala, sala, sala, Juiz, Escrivão)
export const BATIDAS = [0.7, 1.9, 2.75, 3.4] as const; // `cai`: a queda e os quiques (na 1ª, o giz dele parte-se)
export const PAROU = 5; // `cai`: o UM para cima
export const PAREDES = [0.8, 2.6, 4.2] as const; // `abre`: a do CINCO, as do TRÊS e do QUATRO, e a do DOIS com o teto
export const PESSOA = 9.5; // `folha`: vê-se quem espera
