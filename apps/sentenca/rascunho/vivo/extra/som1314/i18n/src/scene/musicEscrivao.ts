// O TEMA DO ESCRIVÃO (docs/som_escrivao.md). Curto, baixo, de suspense: enquanto ele está à vista a música da sala recua e entra isto; ele some, o tema
// se desfaz e a música volta de onde estaria.
//  · O CRAVO é só dele: nenhuma outra música do jogo o usa. Corda PINÇADA, seca, que não segura a nota: como quem escreve, cada toque acaba na hora. Diz
//    QUATRO notas: a fundamental, a quinta, um meio-tom acima dela, e cai um meio-tom ABAIXO da quinta (o trítono). Ali para. A frase espera a
//    resposta e a resposta não vem: ele fala em pergunta. O fim dela volta uma oitava abaixo, mais fraco, como quem relê;
//  · O CHÃO: o contrabaixo parado na fundamental; na metade, sobe meio-tom e volta (o passo que não se devia ouvir). Por cima, um fio de cordas agudas que
//    escorrega do quinto grau para o trítono;
//  · nada resolve, nada acelera, nada assusta.
// O tom é o do capítulo (Lá, Ré, Sol e Dó menor, como as músicas dele): quando uma some por baixo da outra, as duas têm o mesmo chão.
// HISTORIA.md E2/E3 (nada antes da nota pode dizer quem ele é): sem voz humana, sem harpa nem celesta (as notas do dado e da luz), sem o tema do jogo, e
// nenhum grupo de CINCO toques (a contagem em cinco é pista). É uma LISTA de notas por trecho, sem sorteio: audio.ts agenda (`escTick`), e a faixa de
// demonstração toca a mesma (audioRender.ts, operação 'esc').
import type { Note2 } from './music2';

// de onde ele é visto: 'longe' = atrás de uma janela, no alto; 'sala' = no mesmo lugar, à distância; 'perto' = frente a frente; 'fundo' = ele está ali, mas
// quem fala é a Casa; 'mudo' = a s12, o quarto sem som; 'calado' = a cena da nota (cap. 5, s6): ele está à vista e não há música nenhuma
export type ModoEscrivao = 'longe' | 'sala' | 'perto' | 'fundo' | 'mudo' | 'calado';
// o volume do tema em cada modo (vezes ESC_GAIN, audio.ts), e quanto dele vai para a reverberação (longe = mais sala que corda)
export const ESC_MODO: Record<ModoEscrivao, { v: number; verb: number }> = {
  longe: { v: 0.72, verb: 1.35 },
  sala: { v: 0.86, verb: 1 },
  perto: { v: 1, verb: 0.8 },
  fundo: { v: 0.5, verb: 1 },
  mudo: { v: 0.6, verb: 1.1 },
  calado: { v: 0, verb: 1 },
};

export const ESC_TRECHO = 16; // (s) cada trecho
// a fundamental do cravo no tom de cada capítulo, e a do contrabaixo
const RAIZ: Record<number, [number, number]> = { 1: [57, 33], 2: [50, 38], 3: [55, 31], 4: [60, 36] };
const PERGUNTA: [number, number, number][] = [[12, 0.9, 1], [19, 1.95, 0.86], [20, 2.75, 0.95], [18, 4.05, 0.8]]; // (semitons acima da raiz, quando, força)

// o trecho `i` (0, 1, 2...) do tema: a pergunta inteira; a pergunta interrompida; só dois toques graves; só o chão. Quem fica muito tempo olhando para ele
// ouve cada vez menos: da 2ª volta em diante, a pergunta inteira vem uma vez a cada quatro trechos e mais baixa, e o resto é o chão
export function trechoEscrivao(i: number, modo: ModoEscrivao, capitulo: number): Note2[] {
  const out: Note2[] = [];
  const [r, b] = RAIZ[Math.min(4, Math.max(1, capitulo))];
  const n = (t: number, inst: string, midi: number, vol: number, o: Note2['o'] = {}) => out.push({ t, inst, midi, vol, o });
  const cravo = (t: number, m: number, vol: number, pan = -0.12) => n(t, 'harpsichord', r + m, vol, { fadeIn: 0.003, fadeOut: 0.5, verb: 0.7, echo: 0.22, pan });
  const p = i % 4;
  const volta = Math.floor(i / 4);
  const cala = modo === 'fundo'; // (o cravo se cala: quem fala é a Casa)
  // o chão: notas de ~3 s que se cruzam; em 8 s sobe meio-tom, em 12 volta
  const chao = modo === 'mudo' ? 0.4 : 0.62;
  for (let k = 0; k < 8; k++) {
    const t = k * 2; // (cruzam-se por mais de 1 s: o chão não pulsa)
    const alto = p < 2 && t >= 8 && t < 12;
    n(t, 'contrabass', b + (alto ? 1 : 0), chao * (alto ? 0.8 : 1), { fadeIn: 1.1, fadeOut: 1.1, verb: 0.45 });
  }
  // o fio: a quinta, que escorrega para o trítono (a mesma queda do cravo)
  if (modo !== 'mudo' && p !== 3) {
    const f = r + (r + 19 > 72 ? 7 : 19);
    for (let k = 0; k < 2; k++) n(0.6 + k * 2.5, 'string_ensemble_1', f, 0.15, { fadeIn: 1.3, fadeOut: 1.4, verb: 0.9, pan: 0.3 });
    for (let k = 0; k < 2; k++) n(5.4 + k * 2.5, 'string_ensemble_1', f - 1, 0.13 - k * 0.04, { fadeIn: 1.3, fadeOut: 1.5, verb: 0.95, pan: 0.3 });
  }
  if (cala) return out.sort((x, y) => x.t - y.t);
  const forca = volta === 0 ? 1 : 0.7;
  if (p === 0) {
    for (const [m, t, v] of PERGUNTA) cravo(t, m, 0.6 * v * forca);
    // (o fim dela, relido uma oitava abaixo, do outro lado)
    cravo(8.6, 8, 0.32 * forca, 0.3);
    cravo(9.9, 6, 0.28 * forca, 0.3);
    if (modo === 'perto' || modo === 'sala') n(4.05, 'timpani', b < 36 ? b + 12 : b, 0.16, { fadeIn: 0.01, fadeOut: 1.2, verb: 0.9 }); // (muito baixo, embaixo da nota que fica no ar)
  } else if (p === 1 && volta === 0) {
    // (começa de novo e desiste antes da última)
    for (const [m, t, v] of PERGUNTA.slice(0, 3)) cravo(t + 0.6, m, 0.46 * v);
    cravo(10.2, 8, 0.24, 0.3);
  } else if (p === 2) {
    cravo(3.0, 0, 0.36 * forca);
    cravo(4.6, 1, 0.3 * forca);
  }
  return out.sort((x, y) => x.t - y.t);
}
