// A REGRA DA SALA 13 DO CAPÍTULO 5 («O Abismo»; docs/cap5/puzzles.md §13): como se escorrega na calha, e a tranca do desvio. JavaScript puro, sem
// dependências: a sala (rooms/c5abismo.ts) e o verificador (tools/verify_c5_abismo.mjs) usam ESTE arquivo. Os tipos: escorregaRegra.d.ts.
//
// O FUNDO DA CALHA ESCORREGA, A BEIRADA SE ANDA: entre `S0` e `FIM` metros da ponta de baixo, quem pisa no fundo vai; ninguém sobe por ele. Na beirada de
// pedra, do lado da parede, anda-se para baixo e para cima. Nunca para, nunca volta, e acaba sempre no lago.
export const E = {
  S0: 3.4, // (m) antes disto, a soleira: chão de andar (quem volta pela beirada chega à boca sem escorregar no fim)
  FIM: 2.2, // (m) antes da ponta de baixo, onde se fica de pé
  BASE: 3.4, // m/s
  MAX: 4.6, // para a frente
  MIN: 1.8, // freando
  REDUZ: 2.4, // «reduzir movimento»: sempre o mesmo passo
  ACEL: 1.9, // m/s²
  CURVA: 0.55, // (quanto a curva fechada tira da velocidade)
  LADO: 0.34, // o quanto o corpo se deita para um lado (m)
  SAI: 0.55, // (s) segurando para a parede e para trás, sobe-se na beirada
  GIRO: 62, // graus por segundo que a vista acompanha a calha, no máximo
  GIRO_REDUZ: 34,
};
export const comeca = (s, v = 0.8) => ({ s, v, lat: 0, sai: 0, falta: 0 });
// um quadro. `q` = { f, s } (o que a mão pede: -1..1), `L` = o comprimento, `curva` = 0 (reta) a 1 (a mais fechada), `parede` = de que lado de quem olha
// para a frente está a beirada (1 = direita). Devolve 'vai', 'sobe' (na beirada) ou 'chega'
export function escorrega(e, dt, q, L, curva, reduz) {
  const alvo = reduz ? E.REDUZ : (q.f > 0 ? E.BASE + (E.MAX - E.BASE) * q.f : E.BASE + (E.BASE - E.MIN) * q.f) * (1 - E.CURVA * curva * (q.f < 0 ? 0.4 : 1));
  const resta = L - E.FIM - e.s;
  const fim = Math.min(alvo, 0.7 + Math.max(0, resta) * 1.1); // (chega devagar)
  e.v += Math.max(-E.ACEL * 2 * dt, Math.min(E.ACEL * dt, fim - e.v));
  e.v = Math.max(0.6, e.v);
  e.s += e.v * dt;
  const lat = reduz ? 0 : q.s * E.LADO;
  e.lat += (lat - e.lat) * Math.min(1, dt * 3);
  e.sai = q.s > 0.45 && q.f < -0.25 ? e.sai + dt : 0;
  if (e.s >= L - E.FIM) return 'chega';
  return e.sai >= E.SAI ? 'sobe' : 'vai';
}
// a vista: o quanto a calha virou desde o último quadro entra na conta, e sai dela sem pressa
export function vista(e, dt, virou, reduz) {
  e.falta += virou;
  const m = ((reduz ? E.GIRO_REDUZ : E.GIRO) * Math.PI * dt) / 180;
  const g = Math.max(-m, Math.min(m, e.falta * Math.min(1, dt * 3.2)));
  e.falta -= g;
  return g;
}

// A TRANCA DO DESVIO (a gema): duas linhas de duas casas; em cada casa, nada ou um algarismo de 0 a 5. Lê-se como os Contáveis contam: de seis em seis
export function valor(linha) {
  const [a, b] = linha;
  if (b == null) return null; // (o último lugar vazio não é número)
  return (a ?? 0) * 6 + b;
}
export const abreTranca = (linhas, resposta) => linhas.every((l, i) => valor(l) === resposta[i]);
// as onze palavras da descida → o que a tranca pede
export const conta = (palavras) => ['acima', 'abaixo'].map((w) => palavras.filter((p) => p === w).length);
