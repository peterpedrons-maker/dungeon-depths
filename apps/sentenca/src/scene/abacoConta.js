// O ÁBACO DO CONTADOR (capítulo 3, s10 «Fique à Vontade», a gema opcional `abaco`; DESIGN.md §223; PUZZLES.md Sala 54.1).
// A regra num lugar só: a sala (rooms/c3fiqueavontade.ts) e o verificador (tools/verify_c3_abaco.mjs) importam daqui.
// - O ábaco tem quatro varetas de cinco contas (a base 6 da língua: 0 a 5); a de BAIXO é a unidade, a de cima vale 216 (UM ZERO ZERO ZERO).
//   As contas encostadas na ponta da esquerda de quem olha são o zero; cada conta empurrada para a direita conta um.
// - Tocar uma conta leva junto as que estão entre ela e o vão (como num ábaco de verdade): uma conta da pilha da esquerda vai para a direita com as
//   de dentro dela; uma da direita volta para a esquerda com as de dentro dela. Um toque muda o algarismo para qualquer outro.
// - O Contador CONTA A PARTIR DO ÁBACO: o número dele é o do ábaco mais os passos do jogador desde a última parada dele na parede (ou desde o
//   último toque no ábaco). Na parada ele diz o número inteiro e recomeça a contar os passos. A cabeça mostra a unidade, ao vivo.
// - O ábaco tem quatro casas: passar de 5555 volta a 0000 (ele perde a conta).
// - Ele fica CONTENTE quando CONTA até uma conta redonda (10, 100, 1000): só contando (pelo menos um passo), nunca lendo o ábaco parado.
// - A GEMA: ele conta até o número DELE, UM ZERO ZERO ZERO (216, o que ele diz quando o jogador chega).

export const VARETAS = 4;
export const CONTAS = 5;
export const BASE = 6;
export const CAP = BASE ** VARETAS; // 1296: o ábaco cheio mais um volta a zero
export const NUMERO_DELE = BASE ** 3; // 216 = UM ZERO ZERO ZERO

// o número na base 6, algarismo por algarismo, o mais alto primeiro (o jeito de ele dizer)
export const digitos = (n) => (n <= 0 ? [0] : n.toString(BASE).split('').map(Number));
// o valor das varetas (`d[0]` = a de baixo, a unidade)
export const valor = (d) => d.reduce((a, v, i) => a + v * BASE ** i, 0);
// as varetas de um valor (a de baixo primeiro)
export const varetas = (n) => Array.from({ length: VARETAS }, (_, i) => Math.floor(n / BASE ** i) % BASE);
// uma conta redonda: UM e só zeros depois (10, 100, 1000...)
export const redondo = (n) => {
  const d = digitos(n);
  return d.length > 1 && d[0] === 1 && d.slice(1).every((v) => v === 0);
};
// o toque na conta `j` (0 = a da ponta da esquerda, a do zero; 4 = a de dentro) de uma vareta com o algarismo `d`: o algarismo novo
export const toque = (d, j) => (j <= CONTAS - 1 - d ? CONTAS - j : CONTAS - 1 - j);
// a posição de cada conta na vareta (0 = encostada na esquerda .. 1 = encostada na direita), para o desenho: as `CONTAS - d` primeiras na
// esquerda, as `d` últimas na direita
export const naDireita = (d, j) => j >= CONTAS - d;

// o que ele diz na parada: `A` = o ábaco, `s` = os passos contados desde a última parada (ou o último toque)
export function fala(A, s) {
  const soma = A + s;
  const N = soma % CAP;
  const volta = soma >= CAP;
  const contou = s >= 1;
  return { N, digitos: digitos(N), contente: contou && !volta && redondo(N), gema: contou && soma === NUMERO_DELE };
}
