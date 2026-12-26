// A MÚSICA DOS FINAIS (docs/cap7/som.md). Seis capítulos de perguntas, e o 7 calado: a primeira nota é a resposta dele.
// Os três finais da gramática têm cada um uma peça curta, feita dos temas que o jogo já tem, e cada uma responde a uma coisa que ficou sem resposta:
//  · CUMPRIR: a pergunta do Escrivão (o cravo: lá, mi, fá, e o ré sustenido em que sempre parou). O ponto que desce um degrau é o fá que cai para o mi. Ela pousa o giz no ré sustenido, e
//    ele fica no ar; só na cinza, quando ela escreve por querer, a frase torna e assenta no mi. O fim é o Lá maior: o dó sustenido, que na música do Poço era a luz;
//  · ABSOLVER: «Voltou Igual» (a escada que sobe, o Fá claro, o tema a duas vozes). A flauta é ela, o violoncelo é ele. Sobem os dois, ela sempre um pouco à frente. Lá fora ele diz o
//    tema sozinho, e a outra voz não vem. Acaba em Dó maior: de manhã;
//  · REPETIR: «O Poço». O tema escreve-se por cima de si mesmo, cada vez mais depressa; cala-se; cai. No fundo, a mesma pergunta do primeiro dia, no mesmo tom. Ele responde, e o que
//    vem é o tema a subir até à luz. O lance acaba em Ré maior, com o fá sustenido: um sorriso. Depois é só o dado;
//  · o SECRETO: nem uma nota até ele arremessar o dado; no ar, tudo roda; na queda, nada; e ao amanhecer, as duas vozes juntas, em maior.
// Tudo é uma lista de notas por DEIXA (o som de dentro do plano), sem relógio próprio: a cena manda, e quem a pula chega ao último plano com a música dele.
import type { Note2 } from './music2';
import { RECUO } from './finais/recuoTempos';
import { DUR, LUGARES, PAREDES, PESSOA, SOLTA } from './finais/lancarTempos';
import { PRETO_S } from '../story/final';
import { CARD_LINE } from '../story/chapters';
import { wordMs } from '../story/writing';
import { C7_FINS, C7_PAREDE } from '../story/c7textos';

type O = Note2['o'];
export interface Trecho7 {
  notas: Note2[];
  corta?: number; // o que soava some em tantos segundos
}
class Folha {
  out: Note2[] = [];
  n(t: number, inst: string, midi: number, vol: number, o: O = {}) {
    if (midi > (inst === 'pizzicato_strings' ? 65 : inst === 'orchestral_harp' ? 88 : 127)) midi -= 12; // (acima disto a gravação já não soa ao instrumento)
    this.out.push({ t, inst, midi, vol, o });
  }
  // uma voz que canta: [nota, duração]
  canta(t: number, inst: string, notas: [number, number][], vol: number, o: O = {}) {
    for (const [m, d] of notas) {
      if (m) this.n(t, inst, m, vol, { fadeIn: Math.min(0.14, d * 0.3), hold: Math.max(0.1, d - 0.4), fadeOut: 0.7, verb: 0.65, ...o });
      t += d;
    }
    return t;
  }
  // um acorde sustentado de `a` a `b` (as gravações têm ~3 s: cada arcada cruza com a seguinte; a última acaba em `b` + 1)
  colchao(inst: string, ms: number[], a: number, b: number, vol: number, dim = 1) {
    ms.forEach((m, j) => {
      const t0 = a + j * 0.18;
      const K = Math.max(1, Math.round((b - t0) / 2));
      for (let k = 0; k < K; k++) {
        const d = (b - t0) / K;
        this.n(t0 + k * d, inst, m, vol * (1 + ((dim - 1) * k) / Math.max(1, K - 1)), { fadeIn: Math.min(1, d * 0.5), hold: Math.max(0, d - 1), fadeOut: 1.1, verb: 0.8, pan: (j - (ms.length - 1) / 2) * 0.36 });
      }
    });
  }
  chao(m: number, a: number, b: number, vol: number, dim = 1) {
    const K = Math.max(1, Math.round((b - a) / 2.2));
    const d = (b - a) / K;
    for (let k = 0; k < K; k++) {
      const v = vol * (1 + ((dim - 1) * k) / Math.max(1, K - 1));
      this.n(a + k * d, 'contrabass', m, v, { fadeIn: k ? 0.7 : 0.12, hold: Math.max(0, d - 0.8), fadeOut: 1, verb: 0.45 });
      this.n(a + k * d + 0.05, 'cello', m + 12, 0.42 * v, { fadeIn: k ? 0.8 : 0.2, hold: Math.max(0, d - 0.8), fadeOut: 1, verb: 0.5 }); // (para o chão não sumir num celular)
    }
  }
  harpa(t: number, ms: number[], d: number, vol: number, pan = -0.2, dim = 0.9) {
    ms.forEach((m, i) => this.n(t + i * d, 'orchestral_harp', m, vol * Math.pow(dim, i), { fadeIn: 0.004, fadeOut: 1.4, verb: 0.7, echo: 0.12, pan: pan * (1 - (2 * i) / Math.max(1, ms.length - 1)) }));
  }
  cravo(t: number, m: number, vol: number, pan = -0.12) {
    this.n(t, 'harpsichord', m, vol, { fadeIn: 0.003, fadeOut: 0.6, verb: 0.75, echo: 0.2, pan });
  }
  get lista() {
    return this.out.sort((a, b) => a.t - b.t);
  }
}

// ══ CUMPRIR ══
function cumprir(k: string): Trecho7 | null {
  const F = new Folha();
  switch (k) {
    case 'confirmado': // uma nota grave, comprida, por baixo da mão do dado e da fala dele
      F.chao(33, 0, 8.4, 0.62, 0.55);
      F.harpa(0, [33, 45], 0.02, 0.5, 0, 0.5);
      F.n(0, 'timpani', 45, 0.2, { fadeIn: 0.006, fadeOut: 1.6, verb: 0.9 });
      return { notas: F.lista };
    case 'marca': // a mancha de BOATO: Fá por cima do Lá, e o fá em cima de tudo, a pesar
      F.chao(33, 0, 2.2, 0.4);
      F.colchao('string_ensemble_1', [57, 60, 65], 0, 2.2, 0.3);
      F.harpa(0.15, [65, 69, 77], 0.28, 0.3);
      return { notas: F.lista };
    case 'degrau': // o ponto desce um degrau: fá, mi
      F.colchao('string_ensemble_1', [57, 60, 64], 0, 1.5, 0.3);
      F.chao(33, 0, 1.4, 0.4);
      F.harpa(0, [76, 64], 0.02, 0.42, 0.1, 0.6);
      return { notas: F.lista };
    case 'pedra': // fica pedra: uma quinta vazia que se apaga. E, por cima da mureta, a pergunta dela, até à terceira nota
      F.chao(33, 0, 2.6, 0.38, 0.5);
      F.colchao('string_ensemble_1', [57, 64], 0, 2.4, 0.24, 0.4);
      F.cravo(2.95, 69, 0.52);
      F.cravo(4.0, 76, 0.46);
      F.cravo(4.72, 77, 0.5);
      return { notas: F.lista };
    case 'giz': // a quarta cai com o giz pousado: o ré sustenido, sozinho. A mão fica no ar, e ele também
      F.cravo(0.04, 75, 0.46);
      F.n(0.1, 'string_ensemble_1', 63, 0.13, { fadeIn: 0.7, hold: 1, fadeOut: 1.2, verb: 0.95, pan: 0.3 });
      return { notas: F.lista };
    case 'passos': // duas sombras: o violoncelo começa o tema do jogo, e outra voz vem pôr-se ao lado, sem o parar
      F.chao(33, 0, 3.4, 0.34);
      F.chao(29, 3.6, 6.8, 0.36);
      F.canta(0.3, 'cello', [[52, 0.85], [57, 0.85], [59, 0.85], [60, 2], [59, 0.85], [57, 1.5]], 0.56, { pan: -0.12 });
      F.canta(2.85, 'english_horn', [[64, 2], [62, 0.85], [60, 1.6]], 0.4, { fadeIn: 0.35, pan: 0.22 });
      F.colchao('string_ensemble_1', [57, 60], 2.9, 6.7, 0.17);
      return { notas: F.lista };
    case 'volta': {
      // a escrita volta a ser pedra: o chão desce um degrau por bloco, até a Casa inteira. É a única vez que esta peça é grande
      const A: [number, number, number[]][] = [[0, 41, [60, 65, 69]], [1.85, 40, [60, 64, 67]], [3.7, 38, [57, 62, 65]], [5.5, 28, [56, 59, 64]]];
      A.forEach(([t, b, p], i) => {
        const e = i < 3 ? A[i + 1][0] : 7.3;
        F.chao(b, t, e, 0.52 + 0.04 * i);
        F.colchao('string_ensemble_1', p, t, e, 0.32 + 0.03 * i);
        F.n(t, 'timpani', [41, 40, 38, 40][i], 0.2 + 0.05 * i, { fadeIn: 0.006, fadeOut: 1, verb: 0.7 });
      });
      F.canta(0.05, 'french_horn', [[69, 0.95], [72, 0.9], [67, 0.95], [72, 0.9], [69, 0.95], [65, 0.85], [64, 1.9]], 0.42, { pan: 0.18 });
      F.canta(0.05, 'cello', [[57, 0.95], [60, 0.9], [55, 0.95], [60, 0.9], [57, 0.95], [53, 0.85], [52, 1.9]], 0.4, { pan: -0.2 });
      // e o Museu: quase nada, duas alturas que oscilam como o prato, cada vez menos, até a chave o endireitar
      F.colchao('string_ensemble_1', [57, 64], 7.7, 14, 0.14, 0.6);
      [[7.9, 74], [8.7, 77], [9.5, 74], [10.35, 77]].forEach(([t, m], i) => F.n(t, 'orchestral_harp', m, 0.2 - 0.025 * i, { fadeIn: 0.004, fadeOut: 1.3, verb: 0.8, pan: i % 2 ? 0.3 : -0.3 }));
      return { notas: F.lista };
    }
    case 'clique': // direito: uma nota só, no meio
      F.harpa(0.05, [57, 64, 76], 0.03, 0.34, 0.1, 0.85);
      return { notas: F.lista };
    case 'fogo': // o último plano: um chão morno
      F.chao(33, 0.1, 5.4, 0.4);
      F.colchao('string_ensemble_1', [52, 57, 60], 0.2, 5.4, 0.22);
      return { notas: F.lista, corta: 0.8 };
    case 'cinza': // ela escreve por querer, e a pergunta acaba: lá, mi, fá... MI. E o tema do jogo, inteiro, vai com ela até ao Lá maior
      F.cravo(0.35, 69, 0.5);
      F.cravo(1.45, 76, 0.46);
      F.cravo(2.35, 77, 0.48);
      F.cravo(3.55, 76, 0.52);
      F.n(3.58, 'orchestral_harp', 64, 0.3, { fadeIn: 0.004, fadeOut: 1.5, verb: 0.75 });
      F.canta(4.7, 'cello', [[52, 0.95], [57, 0.95], [59, 0.95], [60, 2.1], [59, 0.95], [57, 1.4]], 0.56, { pan: -0.1 });
      F.canta(6.6, 'french_horn', [[52, 0.95], [53, 2.1], [53, 0.95], [50, 1.4]], 0.3, { pan: 0.25 });
      F.chao(33, 4.6, 7.5, 0.42);
      F.chao(29, 7.6, 9.6, 0.42);
      F.chao(38, 9.7, 11.9, 0.4);
      F.colchao('string_ensemble_1', [57, 60, 64], 4.6, 7.4, 0.22);
      F.colchao('string_ensemble_1', [57, 60, 65], 7.6, 9.6, 0.24);
      F.colchao('string_ensemble_1', [57, 62, 65], 9.7, 11.8, 0.24);
      // o fim: Lá maior, e o dó sustenido por último
      F.chao(33, 12.1, 19.5, 0.44, 0.22);
      F.colchao('string_ensemble_1', [52, 57, 61], 12.1, 18.6, 0.24, 0.25);
      F.harpa(12.1, [45, 52, 57, 64, 69, 73], 0.24, 0.34, -0.25, 0.97);
      F.n(12.15, 'cello', 45, 0.34, { fadeIn: 0.3, hold: 1.5, fadeOut: 1.2, verb: 0.7 });
      return { notas: F.lista };
  }
  return null;
}

// ══ ABSOLVER ══
function absolver(k: string): Trecho7 | null {
  const F = new Folha();
  switch (k) {
    case 'boato': // o contrário da nota grave: uma nota alta, fina
      F.n(0, 'string_ensemble_1', 76, 0.26, { fadeIn: 0.5, hold: 0.6, fadeOut: 0.6, verb: 0.9, pan: 0.2 });
      F.n(0, 'orchestral_harp', 88, 0.26, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9 });
      return { notas: F.lista };
    case 'risco': {
      // a escada de «Voltou Igual»: vinte degraus, do Lá mais grave ao mi, com a pressa do risco
      const E = [33, 40, 45, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
      E.forEach((m, i) => {
        const t = 4.15 * Math.pow(i / (E.length - 1), 1 / 1.9);
        F.n(t, 'orchestral_harp', m, 0.34 + 0.012 * i, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.6, pan: -0.45 + (0.9 * i) / 19 });
        if (i % 4 === 0) F.n(t, i < 9 ? 'cello' : 'string_ensemble_1', m < 48 ? m + 12 : m, 0.2 + 0.006 * i, { fadeIn: 0.4, hold: 0.8, fadeOut: 1.2, verb: 0.7 });
      });
      F.chao(33, 0, 4.2, 0.4);
      return { notas: F.lista };
    }
    case 'atravessa': // a claridade de dia: o Fá com a sétima, e o tema a duas vozes. Depois a despedida do dado, por cima do Sol
      F.chao(29, 0, 5.9, 0.56);
      F.colchao('string_ensemble_1', [57, 60, 64], 0, 5.9, 0.27);
      F.colchao('voice_oohs', [57, 60, 64], 0.2, 5.6, 0.22);
      F.harpa(0, [53, 57, 60, 64, 67, 69, 72, 76], 0.2, 0.32, -0.4, 0.98);
      F.canta(0.35, 'flute', [[64, 0.8], [69, 0.8], [71, 0.8], [72, 2.1], [71, 0.8], [69, 1.1]], 0.5, { pan: 0.2, echo: 0.12 });
      F.canta(0.35, 'cello', [[52, 0.8], [57, 0.8], [59, 0.8], [60, 2.1], [59, 0.8], [57, 1.1]], 0.46, { pan: -0.18 });
      F.chao(31, 6.2, 10.4, 0.36, 0.6);
      F.colchao('string_ensemble_1', [55, 59, 64], 6.2, 10.4, 0.2, 0.6);
      return { notas: F.lista };
    case 'apaga': // a cara apaga-se: três notas que caem, e falta a última
      F.harpa(0.1, [72, 71, 69], 0.55, 0.3, 0.15, 0.7);
      return { notas: F.lista, corta: 1.6 };
    case 'desfaz': // o giz desfaz-se nos dedos dela: a pergunta do cravo, cada nota mais fraca; a flauta apanha a última e fica com ela
      [[0.35, 69, 0.46], [1.45, 76, 0.36], [2.3, 77, 0.28], [3.5, 75, 0.17]].forEach(([t, m, v]) => F.cravo(t, m, v));
      F.n(0.3, 'contrabass', 33, 0.3, { fadeIn: 0.8, hold: 1.4, fadeOut: 0.8, verb: 0.6 });
      F.canta(3.75, 'flute', [[75, 0.7], [76, 1.6]], 0.34, { fadeIn: 0.4, pan: 0.15 });
      return { notas: F.lista };
    case 'manto': // o manto escorrega, e o que havia nele SOBE: a flauta, que é ela; e o Dó por baixo
      F.chao(36, 0, 4.8, 0.4, 0.8);
      F.colchao('voice_oohs', [60, 64, 67], 0, 4.8, 0.24);
      F.colchao('string_ensemble_1', [55, 60, 64], 0.2, 4.8, 0.2);
      F.canta(0.15, 'flute', [[76, 0.7], [79, 0.7], [81, 0.7], [83, 0.7], [84, 2.2]], 0.42, { pan: 0.2, echo: 0.2 });
      F.harpa(0.5, [64, 67, 72, 76, 79, 84], 0.42, 0.24, -0.3, 0.95);
      return { notas: F.lista };
    case 'sobe': // ele sobe, e o pó sempre um pouco acima: a flauta à frente, o violoncelo a segui-la nas mesmas notas, um passo atrás
      F.chao(29, 0, 2.9, 0.46);
      F.chao(31, 3, 5.6, 0.5);
      F.chao(33, 5.7, 7.6, 0.54);
      F.chao(36, 7.7, 10, 0.58);
      F.colchao('string_ensemble_1', [57, 60, 65], 0, 2.9, 0.22);
      F.colchao('string_ensemble_1', [55, 59, 62], 3, 5.6, 0.26);
      F.colchao('string_ensemble_1', [57, 60, 64], 5.7, 7.6, 0.3);
      F.colchao('string_ensemble_1', [55, 60, 64, 67], 7.7, 9.7, 0.34);
      F.canta(0.1, 'flute', [[76, 0.8], [81, 0.8], [83, 0.8], [84, 1.7], [83, 0.8], [81, 0.8], [79, 0.8], [81, 0.8], [83, 0.8], [84, 1.9]], 0.44, { pan: 0.25, echo: 0.15 });
      F.canta(0.9, 'cello', [[52, 0.8], [57, 0.8], [59, 0.8], [60, 1.7], [59, 0.8], [57, 0.8], [55, 0.8], [57, 0.8], [59, 0.8], [60, 1.4]], 0.52, { pan: -0.2 });
      for (let i = 0; i < 24; i++) F.n(0.2 + i * 0.4, 'orchestral_harp', [53, 57, 60, 65, 69, 72, 55, 59, 62, 67, 71, 74, 57, 60, 64, 69, 72, 76, 60, 64, 67, 72, 76, 79][i], 0.2 + 0.005 * i, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.65, pan: -0.4 + 0.16 * (i % 6) });
      return { notas: F.lista };
    case 'fora': // o ar livre: a música fica lá dentro
      return { notas: [], corta: 1.4 };
    case 'vento': // o caderno. Ele diz o tema, sozinho; onde ela respondia, ninguém. E o dó, que era a nota mais alta dele, passa a ser a casa: de manhã
      F.canta(3.1, 'cello', [[52, 1.05], [57, 1.05], [59, 1.05], [60, 2.6]], 0.56, { pan: -0.05 });
      F.canta(9.3, 'cello', [[59, 0.75], [57, 0.75], [60, 3]], 0.5, { pan: -0.05 });
      F.chao(36, 10.8, 18.6, 0.42, 0.2);
      F.colchao('string_ensemble_1', [55, 60, 64], 10.8, 17.6, 0.22, 0.25);
      F.harpa(10.8, [48, 55, 60, 64, 67, 72], 0.3, 0.32, -0.25, 0.96);
      return { notas: F.lista, corta: 0.5 };
  }
  return null;
}

// ══ REPETIR ══
const POCO: number[] = [69, 74, 76, 77]; // lá, ré, mi, FÁ
function repetir(k: string): Trecho7 | null {
  const F = new Folha();
  switch (k) {
    case 'escreve': // a frase escreve-se por baixo, e outra vez, e outra: o começo do tema, uma vez por linha, cada uma mais depressa e com mais gente (os tempos são os das linhas)
      for (let i = 0, t = 0; i < 7 && t < 2.85; i++) {
        const d = Math.max(0.16, 0.95 * Math.pow(0.8, i));
        POCO.forEach((m, j) => {
          F.n(t + (j * d) / 4, 'orchestral_harp', m, 0.3 + 0.03 * i, { fadeIn: 0.004, fadeOut: 0.7, verb: 0.5, pan: -0.4 + 0.27 * j });
          if (i > 1) F.n(t + (j * d) / 4, 'pizzicato_strings', m - 24, 0.34 + 0.04 * i, { fadeIn: 0.003, fadeOut: 0.3, verb: 0.35, pan: 0.3 });
        });
        F.n(t, 'contrabass', 38, 0.4, { fadeIn: 0.03, hold: Math.max(0, d - 0.3), fadeOut: 0.5, verb: 0.4 });
        t += d;
      }
      return { notas: F.lista };
    case 'linhas': {
      // as sete linhas saem pela boca: o mesmo desenho a rodar, sete vezes, e o chão a subir
      const P = [[62, 65, 69], [62, 65, 69], [62, 67, 70], [62, 67, 70], [64, 67, 70], [65, 69, 74], [67, 70, 76]];
      P.forEach((c, i) => {
        const t = (i * 2.6) / 7;
        for (let j = 0; j < 3; j++) {
          F.n(t + j * 0.124, 'pizzicato_strings', c[j] - 12, 0.5 + 0.02 * i, { fadeIn: 0.003, fadeOut: 0.28, verb: 0.35, pan: -0.3 + 0.3 * j });
          F.n(t + j * 0.124, 'clarinet', c[j], 0.17 + 0.015 * i, { fadeIn: 0.02, hold: 0.06, fadeOut: 0.12, verb: 0.4, pan: 0.25 });
        }
        F.n(t, 'contrabass', [38, 38, 43, 43, 36, 41, 43][i], 0.46, { fadeIn: 0.02, hold: 0.15, fadeOut: 0.3, verb: 0.4 });
      });
      return { notas: F.lista };
    }
    case 'paratras': {
      // puxado de costas pelas salas, uma de cada capítulo: cada sala é um acorde, e a harpa corre cada vez mais miúda (as durações são as de finais/recuo.ts). O baixo desce a Casa
      // toda, de ré a sol, e sobe aos dois últimos meios-tons: o Lá que pede volta. E param no ar
      const D = RECUO;
      const AC = [[50, 57, 62, 65, 69], [48, 57, 60, 65, 69], [46, 58, 62, 65, 70], [55, 58, 62, 67, 70], [56, 59, 62, 65, 71], [57, 61, 64, 69, 73]];
      const BX = [38, 36, 34, 31, 32, 33];
      let t0 = 0;
      D.forEach((d, k) => {
        const c = AC[k];
        const n = Math.round(d / (0.235 - 0.027 * k)); // (notas por sala: o passo encurta de sala em sala)
        for (let i = 0; i < n; i++) {
          const t = t0 + (d * i) / n;
          const m = c[1 + (i % 4)] + 12 * (Math.floor(i / 4) % 2) + (k > 3 ? 12 : 0);
          F.n(t, 'orchestral_harp', m, 0.27 + 0.022 * k, { fadeIn: 0.004, fadeOut: 0.8, verb: 0.5, pan: i % 2 ? 0.4 : -0.4 });
          if (i % 2 === 0) F.n(t, 'pizzicato_strings', c[(i / 2) % 4], 0.36 + 0.035 * k, { fadeIn: 0.003, fadeOut: 0.25, verb: 0.35, pan: i % 4 ? -0.3 : 0.3 });
        }
        F.n(t0, 'contrabass', BX[k], 0.44 + 0.03 * k, { fadeIn: 0.02, hold: Math.max(0.1, d - 0.45), fadeOut: 0.4, verb: 0.4 });
        for (const [j, m] of [c[1], c[2], c[3]].entries()) F.n(t0, 'string_ensemble_1', m, 0.16 + 0.045 * k, { fadeIn: 0.35, hold: Math.max(0.05, d - 0.6), fadeOut: 0.45, verb: 0.6, pan: (j - 1) * 0.4 });
        if (k > 3) for (let i = 0, m = Math.round(d / 0.13); i < m; i++) F.n(t0 + (d * i) / m, 'timpani', 45, 0.1 + 0.05 * (k - 4) + 0.012 * i, { fadeIn: 0.005, fadeOut: 0.25, verb: 0.5 });
        t0 += d;
      });
      return { notas: F.lista };
    }
    case 'giz': // ela pousa o giz, e tudo fica preso num fio
      F.n(0, 'string_ensemble_1', 69, 0.2, { fadeIn: 0.5, hold: 1.2, fadeOut: 1, verb: 0.9, pan: 0.2 });
      return { notas: F.lista, corta: 0.5 };
    case 'pega': // o dado vai para a mão dela, porque quer: duas notas dele
      F.n(0.05, 'celesta', 81, 0.3, { fadeIn: 0.004, fadeOut: 1, verb: 0.6 });
      F.n(0.4, 'celesta', 86, 0.28, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.7, echo: 0.2 });
      return { notas: F.lista };
    case 'cai': // a queda: a harpa desce de ponta a ponta, e a luz, lá em cima, fica cada vez mais pequena
      [86, 84, 81, 79, 77, 76, 74, 72, 69, 67, 65, 64, 62, 60, 57, 55, 53, 52, 50, 48].forEach((m, i) => F.n(0.1 + 4.2 * Math.pow(i / 20, 1.25), 'orchestral_harp', m, 0.42 - 0.014 * i, { fadeIn: 0.004, fadeOut: 1, verb: 0.6 + 0.015 * i, pan: 0.5 - 0.05 * i }));
      [93, 93, 93, 93].forEach((m, i) => F.n(0.5 + i * 1.05, 'celesta', m, 0.16 - 0.036 * i, { fadeIn: 0.004, fadeOut: 0.8, verb: 1, echo: 0.3 }));
      F.n(0, 'contrabass', 38, 0.4, { fadeIn: 0.05, hold: 1.4, fadeOut: 1.4, verb: 0.6 });
      return { notas: F.lista };
    case 'baque': {
      // o fundo do Poço, como no primeiro minuto. Quatro segundos de nada; depois o capuz, e a pergunta dela no tom daquele dia: lá, mi, fá, ré sustenido. Ele diz «Sim.», e o ré
      // sustenido sobe para o mi. É a resposta. E daí o tema do Poço sobe até à luz, por cima das outras duas perguntas
      const C = 6;
      F.chao(33, C + 1.2, C + 9.6, 0.4, 0.9);
      F.colchao('string_ensemble_1', [64], C + 2, C + 7.6, 0.13);
      F.cravo(C + 2.2, 69, 0.5);
      F.cravo(C + 3.3, 76, 0.44);
      F.cravo(C + 4.1, 77, 0.48);
      F.cravo(C + 5.4, 75, 0.42);
      F.n(C + 8, 'orchestral_harp', 76, 0.44, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.75 });
      F.n(C + 8, 'orchestral_harp', 64, 0.28, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.75 });
      F.colchao('string_ensemble_1', [57, 61, 64], C + 8, C + 9.8, 0.22);
      const P = C + 10;
      ([[0, 38, [57, 62, 65]], [2, 34, [58, 62, 65]], [4, 36, [55, 60, 64]], [6, 33, [57, 61, 64]]] as [number, number, number[]][]).forEach(([t, b, p]) => {
        F.chao(b, P + t, P + t + 2, 0.42);
        F.colchao('string_ensemble_1', p, P + t, P + t + 2, 0.2);
        F.harpa(P + t, [p[2] + 12, p[1] + 12, p[0] + 12], 0.33, 0.24, 0.3);
      });
      F.canta(P + 0.25, 'flute', [[69, 0.75], [74, 0.75], [76, 0.75], [77, 0.75], [79, 0.75], [81, 2.1], [77, 0.7], [76, 1.4]], 0.44, { pan: 0.12, echo: 0.15 });
      F.canta(P + 0.25, 'cello', [[57, 0.75], [62, 0.75], [64, 0.75], [65, 0.75], [67, 0.75], [69, 2.1], [65, 0.7], [64, 1.4]], 0.4, { pan: -0.2 });
      return { notas: F.lista };
    }
    case 'sacode': // a mão fecha-se e sacode: as cordas beliscadas, a rir baixinho
      for (let i = 0; i < 12; i++) F.n(i * 0.19, 'pizzicato_strings', [57, 52, 57, 61, 57, 52, 57, 61, 64, 61, 64, 69][i] - (i % 2 ? 0 : 12), 0.36 + 0.02 * i, { fadeIn: 0.003, fadeOut: 0.3, verb: 0.35, pan: i % 2 ? 0.35 : -0.35 });
      return { notas: F.lista, corta: 0.9 };
    case 'lanca': // e lança: o começo do tema, com o fá sustenido. Ré maior, e deixa-o soar enquanto o dado vem
      [62, 66, 69, 74, 78, 81].forEach((m, i) => F.n(i * 0.05, 'orchestral_harp', m, 0.34, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.65, pan: -0.4 + 0.16 * i }));
      F.canta(0.05, 'flute', [[69, 0.22], [74, 0.22], [76, 0.22], [78, 2]], 0.5, { fadeIn: 0.03, pan: 0.15 });
      F.n(0.05, 'pizzicato_strings', 38, 0.7, { fadeIn: 0.003, fadeOut: 0.6, verb: 0.4 });
      F.n(0.71, 'timpani', 38, 0.34, { fadeIn: 0.005, fadeOut: 1.1, verb: 0.6 });
      F.n(0.71, 'pizzicato_strings', 38, 0.7, { fadeIn: 0.003, fadeOut: 0.6, verb: 0.4 });
      F.chao(38, 0.71, 2.4, 0.5, 0.6);
      [57, 62, 66].forEach((m, j) => F.n(0.71, 'string_ensemble_1', m, 0.32, { fadeIn: 0.12, hold: 0.7, fadeOut: 2, verb: 0.7, pan: (j - 1) * 0.4 }));
      F.n(0.71, 'glockenspiel', 90, 0.12, { fadeIn: 0.003, fadeOut: 1.4, verb: 0.8 });
      return { notas: F.lista };
  }
  return null;
}

export type Fim7 = 'conf' | 'nao' | 'denovo' | 'lancar';
export const trecho7 = (id: Fim7, k: string, n = 0): Trecho7 | null => (id === 'conf' ? cumprir(k) : id === 'nao' ? absolver(k) : id === 'denovo' ? repetir(k) : secreto(k, n));

// ══ O VEREDITO E OS CRÉDITOS ══ uma peça só, com três cores. O cartão é a abertura dela, e os créditos começam no tempo forte a que ela leva.
// A cor: CUMPRIR tem o cravo e desce por degraus até ao Lá maior; ABSOLVER tem o coro e a flauta por cima e vai dar ao Dó maior; REPETIR corre, com as cordas beliscadas, e vai dar ao Ré maior.
type Cor = 'conf' | 'nao' | 'denovo';
const PULSO7 = 0.84; // (s) o tempo da peça
// quando (s, desde que o cartão entra) se começa a escrever cada palavra: VOCÊ, CONDENADO, a DELE; e quando a dele acaba
export const palavras7 = (cor: Cor) => {
  let t = CARD_LINE / 1000;
  return [...[...C7_PAREDE.frase, ...C7_FINS[cor].marca].map((g) => ((t += wordMs(g) / 1000), t - wordMs(g) / 1000)), t];
};
// o que acompanha um compasso de quatro tempos: `ms` = o acorde (de baixo para cima); `s` = quantos capítulos já deixaram ali a sua voz
function acompanha(F: Folha, cor: Cor, b: number, t: number, ms: number[], s: number, forte = 1) {
  if (cor === 'conf') {
    // (a harpa cai, um degrau de cada vez; e o cravo dela, uma nota)
    for (let i = 0; i < 4; i++) F.n(t + i * b, 'orchestral_harp', ms[(3 - i) % ms.length] + 12, 0.17 * forte, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.6, pan: 0.35 - 0.2 * i });
    F.cravo(t + 2 * b, ms[2 % ms.length] + 12, 0.13 * forte, -0.35);
  } else if (cor === 'nao') for (let i = 0; i < 8; i++) F.n(t + (i * b) / 2, 'orchestral_harp', ms[i % ms.length] + 12 * Math.floor(i / ms.length), 0.15 * forte, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.65, pan: -0.4 + 0.1 * i });
  else for (let i = 0; i < 8; i++) {
    F.n(t + (i * b) / 2, 'pizzicato_strings', ms[[0, 2, 1, 2, 0, 1, 2, 1][i] % ms.length], (i % 4 ? 0.26 : 0.36) * forte, { fadeIn: 0.003, fadeOut: 0.28, verb: 0.35, pan: i % 2 ? 0.35 : -0.1 });
    if (i % 2) F.n(t + (i * b) / 2, 'orchestral_harp', ms[(i >> 1) % ms.length] + 12, 0.13 * forte, { fadeIn: 0.004, fadeOut: 0.7, verb: 0.5, pan: -0.35 });
  }
  // o que ficou dos capítulos de antes
  if (s >= 2) for (const i of [0, 1, 3]) F.n(t + ((i * 4) / 6) * b, 'marimba', ms[i % ms.length] + 12, 0.15 * forte, { fadeIn: 0.003, fadeOut: 0.4, verb: 0.45, pan: 0.45 });
  if (s === 1 || s >= 4) for (const i of [0, 2]) F.n(t + i * b, 'pizzicato_strings', ms[i ? 1 : 0] - 12, 0.34 * forte, { fadeIn: 0.003, fadeOut: 0.5, verb: 0.4, pan: -0.25 });
  if (s >= 3) F.n(t, 'vibraphone', ms[ms.length - 1] + 12, 0.15 * forte, { fadeIn: 0.05, fadeOut: 1.4, verb: 0.7, pan: -0.45 });
}
// O CARTÃO. A pancada, quando o nome entra: um sino, o timbale e o Lá mais fundo. Depois a pergunta dela, a que nunca se resolveu, com o peso todo e uma nota por palavra: VOCÊ (mi), CONDENADO (fá).
// A quarta nota, no jogo, foi sempre o ré sustenido, e parava ali. Aqui é a palavra DELE, a mais forte de todas, e em cada final é outra: CUMPRIR desce ao mi, e assenta (Lá maior); REPETIR sobe
// meio-tom, ao fá sustenido (Ré maior); ABSOLVER sobe um tom, ao sol (Dó maior). O acorde dele fica no ar; quando o cartão se vai, a dominante e o passo dos créditos já lá estão
export function veredito7(cor: Cor, secs: number): Note2[] {
  const F = new Folha();
  const [voce, cond, dele, escrita] = palavras7(cor);
  const b = PULSO7;
  const H = 0.25;
  const pancada = (t: number, m: number, v: number) => {
    F.n(t, 'timpani', m, v, { fadeIn: 0.004, fadeOut: 2.2, verb: 0.9 });
    F.n(t, 'orchestral_harp', 33, 0.9 * v, { fadeIn: 0.004, fadeOut: 2, verb: 0.7, pan: -0.15 });
  };
  // metais e cordas graves, juntos: uma nota que chega e fica
  const grave = (t: number, m: number, ate: number, v: number) => {
    F.n(t, 'french_horn', m, 0.62 * v, { fadeIn: 0.05, hold: Math.max(0.2, ate - t - 0.5), fadeOut: 0.8, verb: 0.75, pan: 0.25 });
    F.n(t, 'cello', m, 0.8 * v, { fadeIn: 0.05, hold: Math.max(0.2, ate - t - 0.5), fadeOut: 0.8, verb: 0.6, pan: -0.25 });
    F.n(t, 'string_ensemble_1', m + 12, 0.34 * v, { fadeIn: 0.1, hold: Math.max(0.2, ate - t - 0.5), fadeOut: 0.9, verb: 0.8, pan: 0.1 });
  };
  pancada(H, 45, 0.5);
  F.n(H, 'tubular_bells', 57, 0.3, { fadeIn: 0.004, fadeOut: 3.4, verb: 1, pan: 0.1 });
  F.chao(33, H, dele, 0.72, 1.15);
  grave(H, 45, voce + 0.3, 0.6);
  grave(voce, 52, cond + 0.2, 0.62);
  F.n(voce, 'timpani', 45, 0.2, { fadeIn: 0.005, fadeOut: 1.4, verb: 0.8 });
  F.cravo(voce, 76, 0.24);
  grave(cond, 53, dele, 0.76);
  F.n(cond, 'timpani', 45, 0.32, { fadeIn: 0.005, fadeOut: 1.6, verb: 0.8 });
  F.n(cond, 'tubular_bells', 57, 0.17, { fadeIn: 0.004, fadeOut: 2.4, verb: 1, pan: 0.1 });
  F.cravo(cond, 77, 0.28);
  // (até à palavra dele tudo cresce: as cordas a tremer, e o timbale)
  F.n(cond + 0.5, 'string_ensemble_1', 57, 0.24, { fadeIn: Math.max(0.3, dele - cond - 0.7), fadeOut: 0.4, verb: 0.7, pan: -0.4 });
  F.n(cond + 0.5, 'string_ensemble_1', 60, 0.24, { fadeIn: Math.max(0.3, dele - cond - 0.7), fadeOut: 0.4, verb: 0.7, pan: 0.4 });
  for (let i = 0; i < 9; i++) F.n(dele - 0.99 + 0.11 * i, 'timpani', 45, 0.06 + 0.024 * i, { fadeIn: 0.004, fadeOut: 0.3, verb: 0.6 });
  // A PALAVRA DELE
  const fica = Math.max(escrita + 1, secs - 4 * b); // (daqui em diante, o passo dos créditos)
  const [bx, ac, nota] = { conf: [33, [57, 61, 64], 76], nao: [36, [55, 60, 64], 79], denovo: [38, [57, 62, 66], 78] }[cor] as [number, number[], number];
  pancada(dele, cor === 'nao' ? 48 : cor === 'denovo' ? 38 : 45, 0.72);
  F.n(dele, 'tubular_bells', nota - 12, 0.3, { fadeIn: 0.004, fadeOut: 3.6, verb: 1, pan: -0.1 });
  F.chao(bx, dele, fica, 0.9, 0.5);
  grave(dele, nota - 24, fica - 0.6, 1.05);
  F.colchao('string_ensemble_1', ac, dele, fica, 0.44, 0.5);
  F.colchao(cor === 'nao' ? 'voice_oohs' : 'choir_aahs', ac, dele, fica, cor === 'nao' ? 0.34 : 0.2, 0.4);
  F.n(dele, 'string_ensemble_1', nota, 0.4, { fadeIn: 0.05, hold: 1.4, fadeOut: 1.4, verb: 0.8, pan: 0.15 });
  F.n(dele, 'flute', nota, 0.3, { fadeIn: 0.05, hold: 1.4, fadeOut: 1.2, verb: 0.75, pan: 0.2 });
  if (cor === 'conf') F.cravo(dele, 76, 0.4);
  if (cor === 'denovo') F.n(dele, 'glockenspiel', 90, 0.14, { fadeIn: 0.003, fadeOut: 1.6, verb: 0.9 });
  // (e quando ela acaba de se escrever, a luz: o acorde dele, a subir)
  [...ac, ...ac.map((m) => m + 12), ac[0] + 24].forEach((m, i) => F.n(escrita + 0.09 * i, 'orchestral_harp', m, 0.3 - 0.012 * i, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.75, echo: 0.12, pan: -0.3 + 0.1 * i }));
  F.n(escrita + 0.63, 'celesta', ac[0] + 24, 0.13, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9, echo: 0.2 });
  // e a porta dos créditos: o Mi com a sétima, já no passo deles
  F.chao(28, fica, secs, 0.5, 1.1);
  F.colchao('string_ensemble_1', [56, 62, 64], fica, secs - 0.4, 0.24, 1.2);
  acompanha(F, cor, (secs - fica) / 4, fica, [56, 59, 62, 64], 0, 1.15);
  F.canta(fica, 'cello', ([[59, 1], [62, 1], [60, 1], [59, 1]] as [number, number][]).map(([m, d]) => [m, (d * (secs - fica)) / 4]), 0.42, { pan: -0.15 });
  F.n(secs - 0.5 * b, 'timpani', 40, 0.14, { fadeIn: 0.005, fadeOut: 0.5, verb: 0.6 });
  return F.lista;
}
// OS CRÉDITOS são curtos: o tema do jogo, como no primeiro capítulo (Lá, a harpa); uma quinta abaixo (Ré, como no segundo), a passar de mão em mão pelas vozes dos outros capítulos: o fagote, o
// clarinete, o corne-inglês, o violoncelo com a flauta; dois tempos de nada, o sexto; e todos. O último acorde não está aqui: chega com o último glifo (`fecho7`).
// Duram o que os créditos durarem (`secs`): a FORMA é que muda, e não o andamento. Meio tema ao princípio (44 tempos, uns 37 s), o tema inteiro (52, até uns 50 s), ou mais uma quinta (68)
export function creditos7(cor: Cor, secs: number): Note2[] {
  const F = new Folha();
  const N = [44, 52, 68].reduce((a, n) => (Math.abs(secs / n - 0.86) < Math.abs(secs / a - 0.86) ? n : a));
  const b = Math.max(0.6, Math.min(1.05, secs / N));
  const V = (x: [number, number][]) => x.map(([m, d]) => [m, d * b] as [number, number]);
  const ar = cor === 'nao' ? 'voice_oohs' : 'string_ensemble_1';
  let t = 0;
  // compassos: [o baixo, o acorde, quantos tempos]
  const leito = (H: [number, number[], number?][], s: number, forte = 1) => {
    let a = t;
    for (const [r, c, d = 4] of H) {
      F.chao(r, a, a + d * b, (0.38 + 0.02 * s) * forte);
      F.colchao(ar, c, a, a + d * b, ((cor === 'conf' ? 0.2 : 0.17) + 0.012 * s) * forte);
      if (d === 4) acompanha(F, cor, b, a, c, s, forte);
      else for (let i = 0; i < d; i++) F.n(a + i * b, 'orchestral_harp', c[i % c.length] + 12, 0.16 * forte, { fadeIn: 0.004, fadeOut: 1, verb: 0.6, pan: 0.2 });
      a += d * b;
    }
    if (cor === 'conf') F.n(t, 'timpani', s ? 38 : 45, 0.18, { fadeIn: 0.006, fadeOut: 1.2, verb: 0.7 });
    if (cor === 'denovo') F.n(t, 'glockenspiel', s ? 86 : 81, 0.07, { fadeIn: 0.003, fadeOut: 1.2, verb: 0.9 });
    return a;
  };
  // o tema, no Lá do Poço
  const harpa: O = { fadeIn: 0.004, hold: undefined, fadeOut: 1.4, verb: 0.65, echo: 0.15, pan: 0.05 };
  const A1: [number, number][] = [[64, 1], [69, 1], [71, 1], [72, 3], [71, 1], [69, 1]];
  const inteiro = N > 44;
  const A: [number, number][] = inteiro ? [...A1, [72, 1], [74, 1], [76, 2], [77, 1], [76, 1], [73, 2]] : A1;
  F.canta(t, 'orchestral_harp', V(A), 0.54, harpa);
  F.canta(t, 'celesta', V(A.map(([m, d]) => [m + 12, d])), 0.1, { ...harpa, fadeOut: 1, verb: 0.8, echo: 0.2, pan: 0.25 });
  t = leito(inteiro ? [[33, [57, 60, 64]], [41, [57, 60, 65]], [36, [55, 60, 64]], [33, [55, 61, 64]]] : [[33, [57, 60, 64]], [41, [57, 60, 65], 2], [33, [55, 61, 64], 2]], 0, 1.1);
  // no Ré, uma voz por compasso; o último já é a porta do que vem
  const Bs: [string, [number, number][], number, number][] = [
    ['bassoon', [[45, 1], [50, 1], [52, 1], [53, 1.5]], 0.54, -0.2],
    ['clarinet', [[65, 2], [64, 1], [62, 1]], 0.46, 0.25],
    ['english_horn', [[65, 1], [67, 1], [69, 2]], 0.46, -0.1],
  ];
  const porta: [number, number][] = N > 52 ? [[58, 1], [57, 1], [54, 2]] : cor === 'denovo' ? [[55, 1], [54, 1], [52, 2]] : [[53, 1], [52, 1], [56, 2]];
  Bs.forEach(([q, v, f, pan], k) => F.canta(t + 4 * k * b, q, V(v), f, { pan, verb: 0.6 }));
  F.canta(t + 12 * b, 'cello', V(porta), 0.6, { pan: -0.2 });
  F.canta(t + 12 * b, 'flute', V(porta.map(([m, d]) => [m + 24, d])), 0.28, { pan: 0.3, echo: 0.12 });
  if (cor === 'nao') F.harpa(t, [50, 57, 62, 65, 69], b / 4, 0.18, -0.3);
  t = leito([[38, [57, 62, 65]], [34, [58, 62, 65]], [29, [57, 60, 65]], N > 52 ? [38, [57, 60, 66]] : cor === 'denovo' ? [33, [55, 61, 64]] : [28, [56, 62, 64]]], 2);
  if (N > 52) {
    // (mais longos: ainda uma quinta, em Sol, com o eco do terceiro capítulo)
    F.canta(t, 'clarinet', V([[62, 1], [67, 1], [69, 1], [70, 3], [69, 1], [67, 1], [70, 1], [72, 1], [74, 2], ...((cor === 'denovo' ? [[76, 1], [74, 1], [73, 2]] : [[77, 1], [74, 1], [71, 2]]) as [number, number][])]), 0.44, { pan: 0.15, verb: 0.6 });
    F.canta(t, 'cello', V([[55, 3], [53, 1], [51, 4], [50, 2], [53, 2], [cor === 'denovo' ? 49 : 50, 4]]), 0.34, { pan: -0.3 });
    t = leito([[31, [55, 58, 62]], [39, [55, 58, 63]], [34, [58, 62, 65]], cor === 'denovo' ? [33, [55, 61, 64]] : [28, [56, 62, 64]]], 3);
  }
  // o sexto: nada
  t += 2 * b;
  // e todos
  const parte = (H: [number, number[]][], canto: [number, number][], baixoCanto: [number, number][], forte: number) => {
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(r, a, a + 4 * b, 0.5 * forte);
      F.colchao('string_ensemble_1', c, a, a + 4 * b, 0.27 * forte);
      if (cor === 'nao') F.colchao('voice_oohs', c, a, a + 4 * b, 0.18 * forte);
      acompanha(F, cor, b, a, c, 5, 1.15);
      F.n(a, 'timpani', r < 36 ? r + 12 : r > 47 ? r - 12 : r, (k ? 0.16 : 0.28) * forte, { fadeIn: 0.006, fadeOut: 1.1, verb: 0.65 });
    });
    F.canta(t, 'flute', V(canto), 0.42 * forte, { pan: 0.25, echo: 0.1 });
    F.canta(t, 'string_ensemble_1', V(canto.map(([m, d]) => [m - 12, d])), 0.36 * forte, { pan: -0.2 });
    F.canta(t, 'french_horn', V(baixoCanto), 0.36 * forte, { pan: 0.3 });
    F.canta(t, 'cello', V(baixoCanto), 0.46 * forte, { pan: -0.3 });
    t += 16 * b;
  };
  const T1: [number, number][] = [[76, 1], [81, 1], [83, 1], [84, 3], [83, 1], [81, 1]];
  const G = T1.map(([m, d]) => [m - 24, d] as [number, number]);
  if (cor === 'conf') parte([[33, [57, 60, 64]], [41, [57, 60, 65]], [38, [57, 62, 65]], [28, [56, 59, 64]]], [...T1, [77, 1], [81, 1], [86, 2], [84, 1], [83, 1], [80, 2]], [...G, [53, 1], [57, 1], [62, 2], [60, 1], [59, 1], [56, 2]], 1.05);
  else if (cor === 'nao') parte([[33, [57, 60, 64]], [41, [57, 60, 65]], [45, [57, 60, 64]], [43, [59, 62, 65]]], [...T1, [84, 1], [83, 1], [81, 2], [79, 1], [81, 1], [83, 2]], [...G, [57, 1], [59, 1], [60, 2], [59, 1], [57, 1], [55, 2]], 1.05);
  else parte([[38, [57, 62, 66]], [43, [59, 62, 67]], [35, [59, 62, 66]], [33, [57, 61, 67]]], [[69, 1], [74, 1], [76, 1], [78, 1], [79, 1], [81, 3], [83, 1], [81, 1], [78, 2], [79, 1], [78, 1], [76, 2]], [[57, 1], [62, 1], [64, 1], [66, 1], [67, 1], [62, 3], [59, 1], [57, 1], [54, 2], [55, 1], [54, 1], [57, 2]], 1.05);
  // (a dominante fica à espera do glifo)
  const D = { conf: [56, 59, 64], nao: [59, 62, 65], denovo: [57, 61, 64] }[cor];
  F.colchao('string_ensemble_1', D, t, t + 2 * b, 0.2, 0.5);
  F.chao(cor === 'conf' ? 28 : cor === 'nao' ? 31 : 33, t, t + 2 * b, 0.3, 0.7);
  return F.lista;
}
// o último glifo, «voce ler conf»: a dominante enquanto o ecrã está vazio; e cada palavra que se escreve traz a sua nota. Com a última, acabou
export function fecho7(cor: Cor, k: number): Note2[] {
  const F = new Folha();
  const [T, D, notas] = { conf: [33, [56, 59, 64], [69, 76, 73]], nao: [36, [59, 62, 65], [72, 79, 76]], denovo: [38, [57, 61, 64], [69, 74, 78]] }[cor] as [number, number[], number[]];
  const acorde = { conf: [57, 61, 64], nao: [55, 60, 64], denovo: [57, 62, 66] }[cor];
  if (k < 0) {
    F.colchao('string_ensemble_1', D, 0, 1.2, 0.2);
    F.chao(cor === 'conf' ? 28 : cor === 'nao' ? 31 : 33, 0, 1.2, 0.34);
    return F.lista;
  }
  if (k === 0) {
    F.chao(T, 0, 8.6, 0.46, 0.25);
    F.colchao('string_ensemble_1', acorde, 0, 8, 0.25, 0.25);
    F.n(0, 'timpani', T + 12 > 48 ? T : T + 12, 0.2, { fadeIn: 0.006, fadeOut: 1.4, verb: 0.8 });
  }
  F.n(0, 'orchestral_harp', notas[k], 0.4, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.75, pan: (k - 1) * 0.35 });
  F.n(0.01, 'celesta', notas[k] + 12, 0.12, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9, echo: 0.2, pan: (k - 1) * 0.35 });
  if (k === 2) F.n(0, 'cello', notas[2] - 24, 0.34, { fadeIn: 0.2, hold: 1.2, fadeOut: 1.5, verb: 0.7 });
  return F.lista;
}
// ══ O SECRETO ══ (docs/cap7/secreto.md; os tempos: finais/lancarTempos.ts) nem uma nota até ele arremessar. Depois, duas músicas, com um silêncio no meio:
//  · NO AR: o começo do tema do jogo, uma vez por lugar que passa, em roda (a harpa dá uma volta inteira aos ouvidos em cada um), sempre um tom acima e na voz de outro capítulo: a flauta, o
//    fagote, o clarinete, o corne-inglês, as trompas no Juiz. De tom em tom não há chão. No sexto, o Escrivão: a roda abranda, e o cravo diz a pergunta dela, que para na quarta nota, como
//    sempre. Aqui essa nota é o dó sustenido. E a queda corta tudo;
//  · O AMANHECER: do silêncio, a cada trinca junta-se uma nota; cada parede que cai abre um acorde; e lá fora está o Lá maior, e o dó sustenido da pergunta é a terceira dele. O violoncelo diz o
//    tema (é ele). Quando se vê quem espera, a flauta responde: a voz que no Absolver não vem. Seguem as duas até ao fim dos créditos, e as últimas notas, em vez de voltarem para baixo, sobem.
// `n` = a quantas vezes já veio esta deixa (0, 1, 2...). Os planos não mandam o nome deles: o primeiro lugar vem com o arremesso, e a folha vem com o lado de fora (ou com 'pula')
export const LANCA7 = 5; // (s) `mao`: quando o braço começa a ir (a deixa 'mao.lanca', em finais/lancar.ts)
const depois = (a: Note2[], s: number) => a.map((q) => ({ ...q, t: q.t + s }));
export const CAI7 = 1.5; // (s) o que cada parede leva a cair, até bater na erva (finais/casaAberta.ts, TOMBA)
const RODA = [57, 59, 61, 63, 65, 67]; // (de tom em tom; o que viria a seguir é o Lá)
function secreto(k: string, n: number): Trecho7 | null {
  const F = new Folha();
  switch (k) {
    case 'mao.lanca': { // o braço vai, e a harpa sobe com ele até o primeiro lugar
      const d = DUR.mao - LANCA7;
      F.n(SOLTA - LANCA7, 'timpani', 45, 0.42, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.7 });
      F.n(SOLTA - LANCA7, 'pizzicato_strings', 45, 0.7, { fadeIn: 0.003, fadeOut: 0.5, verb: 0.4 });
      [45, 52, 57, 60, 64, 69, 72, 76, 81, 84].forEach((m, i) => F.n(d * Math.pow(i / 10, 0.85), 'orchestral_harp', m, 0.26 + 0.016 * i, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.6, pan: -0.5 + 0.1 * i }));
      F.colchao('string_ensemble_1', [57, 64], 0.3, d, 0.2, 1.4);
      return { notas: [...F.lista, ...depois(secreto('ar', 0)!.notas, d)] };
    }
    case 'ar':
    case 'ar.lugar': {
      const i = k === 'ar' ? 0 : Math.min(5, n + 1);
      const D = (LUGARES[i + 1] ?? DUR.ar) - LUGARES[i];
      const u = D / 8;
      const T = RODA[i];
      const roda = (t: number, m: number, v: number, a: number) => F.n(t, 'orchestral_harp', m, v, { fadeIn: 0.004, fadeOut: 0.7, verb: 0.5, pan: 0.75 * Math.sin(a) });
      if (i < 5) {
        const desenho = [0, 7, 12, 15, 19, 15, 12, 7];
        // (a harpa e as cordas seguem mais oito tempos do que o lugar dura: num aparelho lento o seguinte atrasa-se, e a roda não pode parar à espera. É ele que as corta)
        for (let j = 0; j < 32; j++) roda((j * u) / 2, T + desenho[j % 8], (j % 8 ? 0.2 : 0.28) + 0.016 * i, (Math.PI * 2 * j) / 16);
        const tema: [number, number][] = ([[-5, 1], [0, 1], [2, 1], [3, 3], [2, 1], [0, 1]] as [number, number][]).map(([m, d]) => [T + m, d * u]);
        const em = (oit: number) => tema.map(([m, d]) => [m + oit, d] as [number, number]);
        const o = (pan: number): O => ({ pan, verb: 0.55, echo: 0.1 });
        if (i === 0) F.canta(0, 'flute', em(12), 0.46, o(0.1));
        else if (i === 1) (F.canta(0, 'bassoon', em(0), 0.52, o(-0.15)), F.canta(0, 'flute', em(12), 0.2, o(0.3)));
        else if (i === 2) F.canta(0, 'clarinet', em(12), 0.44, o(0.2));
        else if (i === 3) (F.canta(0, 'english_horn', em(12), 0.44, o(-0.1)), F.canta(0, 'cello', em(0), 0.3, o(-0.35)));
        else (F.canta(0, 'french_horn', em(0), 0.58, o(0.15)), F.canta(0, 'string_ensemble_1', em(12), 0.3, o(-0.2)), F.canta(0, 'cello', em(-12), 0.46, o(-0.3)));
        F.colchao('string_ensemble_1', [T, T + 3, T + 7], 0, 2 * D, 0.12 + 0.035 * i);
        for (const q of [0, 3, 6]) F.n(q * u, 'pizzicato_strings', T - (q ? 12 : 24) + (q === 3 ? 7 : 0), 0.44 + 0.04 * i, { fadeIn: 0.003, fadeOut: 0.4, verb: 0.35, pan: -0.1 });
        F.n(0, 'contrabass', T - 24, 0.34 + 0.05 * i, { fadeIn: 0.04, hold: D - 0.6, fadeOut: 0.6, verb: 0.4 });
        if (i) F.n(0, 'timpani', T - 12 > 48 ? T - 24 : T - 12, 0.1 + 0.05 * i, { fadeIn: 0.005, fadeOut: 0.9, verb: 0.6 });
        if (i === 3) F.n(0, 'marimba', T + 12, 0.16, { fadeIn: 0.003, fadeOut: 0.4, verb: 0.5, pan: 0.4 });
        return { notas: F.lista, corta: 0.2 };
      }
      // o Escrivão: o peso foi-se. A roda abranda, cada nota mais espaçada, sem baixo nenhum
      let t = 0;
      for (let j = 0; t < D - 0.1; t += 0.13 + 0.02 * j, j++) roda(t, T + [0, 7, 12, 15, 19, 15, 12, 7][j % 8], 0.25 - 0.008 * j, (Math.PI * 2 * j) / 16);
      F.colchao('string_ensemble_1', [67, 70, 74], 0, D, 0.16, 0.7);
      F.colchao('voice_oohs', [67, 74], 0, D, 0.13, 0.7);
      ([[0.12, 67], [0.95, 74], [1.6, 75], [2.45, 73]] as [number, number][]).forEach(([a, m]) => {
        F.cravo((a * D) / 3.4, m, 0.62);
        F.n((a * D) / 3.4, 'celesta', m + 12, 0.1, { fadeIn: 0.004, fadeOut: 1, verb: 0.9, echo: 0.2 });
      });
      return { notas: F.lista, corta: 0.2 };
    }
    case 'cai': // (a roda já se calou, com o plano: isto só garante que nada passa da pancada)
      return n ? null : { notas: [], corta: 0.05 };
    case 'trinca': { // do silêncio: um fio de luz por cada trinca, e nenhum se apaga
      const m = [69, 64, 76, 61][n % 4];
      F.colchao('string_ensemble_1', [m], 0, 5.2, 0.12 + 0.02 * n, 1.5);
      F.n(0, 'vibraphone', m + (m > 67 ? 0 : 12), 0.12, { fadeIn: 0.02, fadeOut: 2, verb: 0.9, pan: n % 2 ? 0.3 : -0.3 });
      return { notas: F.lista };
    }
    case 'cairdado': // o companheiro: as duas notas dele
      F.n(0.75, 'celesta', 81, 0.24, { fadeIn: 0.004, fadeOut: 1, verb: 0.7 });
      F.n(1.1, 'celesta', 85, 0.22, { fadeIn: 0.004, fadeOut: 1.3, verb: 0.8, echo: 0.2 });
      return { notas: F.lista };
    case 'parede': { // cada parede que cai é um acorde: Ré, Si menor, e o Mi que fica aberto até se ver o lado de fora
      const i = Math.min(2, n);
      const D = (PAREDES[i + 1] ?? DUR.abre) - PAREDES[i];
      const [bx, ac] = ([[38, [57, 62, 66]], [35, [59, 62, 66]], [40, [59, 64, 68]]] as [number, number[]][])[i];
      F.chao(bx, 0, D, 0.5 + 0.08 * i, i === 2 ? 0.6 : 1);
      F.colchao('string_ensemble_1', ac, 0, D, 0.3 + 0.05 * i, i === 2 ? 0.7 : 1.2);
      F.colchao('voice_oohs', ac, 0, D, 0.16 + 0.05 * i, i === 2 ? 0.7 : 1.2);
      F.n(CAI7, 'timpani', bx, 0.32 + 0.07 * i, { fadeIn: 0.005, fadeOut: 1.6, verb: 0.8 });
      F.canta(0, 'french_horn', ([[[57, 0.5], [62, 0.5]], [[59, 0.5], [66, 0.5]], [[64, 0.34], [68, 0.3], [71, 0.36]]] as [number, number][][])[i].map(([m, d]) => [m, d * D]), 0.44 + 0.05 * i, { pan: 0.2 });
      if (i === 2) F.harpa(D * 0.45, [52, 59, 64, 68, 71, 76, 80, 83], D * 0.06, 0.26, -0.3, 0.98);
      return { notas: F.lista };
    }
    case 'fora': { // o dia, o ar, e o tema, inteiro e sem pressa, em maior
      if (n) return null;
      const u = DUR.fora / 10;
      F.chao(33, 0, 6 * u, 0.4);
      F.chao(30, 6 * u, 10 * u, 0.38);
      F.colchao('string_ensemble_1', [57, 61, 64], 0, 6 * u, 0.24);
      F.colchao('string_ensemble_1', [57, 61, 66], 6 * u, 10 * u, 0.22);
      F.harpa(0, [57, 64, 69, 73, 76, 81], 0.14, 0.34, -0.3, 0.95);
      F.canta(2 * u, 'cello', ([[52, 1], [57, 1], [59, 1], [61, 3], [59, 1], [57, 1.4]] as [number, number][]).map(([m, d]) => [m, d * u]), 0.6, { pan: -0.12 });
      for (const [q, m] of [[2, 69], [3, 73], [4, 76], [6, 66], [7, 69], [8, 73], [9, 78]]) F.n(q * u, 'orchestral_harp', m, 0.17, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.7, pan: 0.3 });
      return { notas: [...F.lista, ...depois(secreto('folha', 0)!.notas, DUR.fora)], corta: 1.4 };
    }
    case 'pula':
    case 'folha': {
      if (k === 'folha' && n) return null; // ele acaba a frase enquanto se lê a folha. Depois espera. E, no alto da encosta, alguém responde
      const u = PESSOA / 10;
      const FIM = DUR.folha + PRETO_S;
      F.chao(38, 0, 4 * u, 0.36);
      F.colchao('string_ensemble_1', [57, 62, 66], 0, 4 * u, 0.2);
      F.chao(33, 4 * u, PESSOA, 0.36, 0.6);
      F.colchao('string_ensemble_1', [57, 61, 64], 4 * u, PESSOA, 0.2, 0.6);
      F.canta(0, 'cello', ([[61, 1], [62, 1], [64, 2], [66, 1], [64, 1], [61, 2.4]] as [number, number][]).map(([m, d]) => [m, d * u]), 0.56, { pan: -0.12 });
      for (const [q, m] of [[0, 69], [1, 74], [2, 78], [4, 69], [5, 73], [6, 76], [8, 81]]) F.n(q * u, 'orchestral_harp', m, 0.16, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.7, pan: 0.3 });
      const w = (FIM - PESSOA) / 8;
      const P = PESSOA;
      F.canta(P, 'flute', ([[76, 1], [81, 1], [83, 1], [85, 3], [83, 1], [81, 1.1]] as [number, number][]).map(([m, d]) => [m, d * w]), 0.44, { pan: 0.22, echo: 0.12 });
      F.chao(30, P, P + 4 * w, 0.36);
      F.colchao('string_ensemble_1', [57, 61, 66], P, P + 4 * w, 0.2);
      F.chao(28, P + 4 * w, FIM, 0.4);
      F.colchao('string_ensemble_1', [57, 59, 64], P + 4 * w, P + 6 * w, 0.22);
      F.colchao('string_ensemble_1', [56, 62, 64], P + 6 * w, FIM, 0.24, 1.2);
      F.canta(P + 3 * w, 'cello', ([[57, 1], [59, 2], [56, 2.2]] as [number, number][]).map(([m, d]) => [m, d * w]), 0.4, { pan: -0.2 });
      for (let j = 0; j < 8; j++) F.n(P + j * w, 'orchestral_harp', [66, 69, 73, 78, 64, 71, 68, 74][j], 0.18, { fadeIn: 0.004, fadeOut: 1.3, verb: 0.7, pan: -0.3 + 0.08 * j });
      return { notas: F.lista, corta: 0.5 };
    }
  }
  return null;
}
// e os créditos dele: as duas vozes, o tema inteiro; outra vez, uma quarta acima (Ré), com todos; e o fim, que sobe. Acaba antes da última página se ir (44 tempos, os quatro últimos já só a soar)
export function creditosSecretos(secs: number): Note2[] {
  const F = new Folha();
  const b = Math.max(0.6, Math.min(1.15, secs / 44));
  const V = (x: [number, number][]) => x.map(([m, d]) => [m, d * b] as [number, number]);
  let t = 0;
  const leito = (H: [number, number[]][], v: number, coro: number) => {
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(r, a, a + 4 * b, 0.42 * v);
      F.colchao('string_ensemble_1', c, a, a + 4 * b, 0.22 * v);
      if (coro) F.colchao('voice_oohs', c, a, a + 4 * b, coro);
      for (let i = 0; i < 8; i++) F.n(a + (i * b) / 2, 'orchestral_harp', c[i % 3] + 12 * (Math.floor(i / 3) % 2) + (i > 5 ? 12 : 0), 0.15 * v, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.65, pan: -0.4 + 0.1 * i });
    });
  };
  const tema: [number, number][] = [[64, 1], [69, 1], [71, 1], [73, 3], [71, 1], [69, 1], [73, 1], [74, 1], [76, 2], [78, 1], [76, 1], [73, 2]];
  leito([[33, [57, 61, 64]], [30, [57, 61, 66]], [38, [57, 62, 66]], [33, [57, 61, 67]]], 1, 0);
  F.canta(t, 'flute', V(tema.map(([m, d]) => [m + 12, d])), 0.4, { pan: 0.22, echo: 0.1 });
  F.canta(t, 'cello', V([[57, 3], [61, 3], [57, 2], [57, 2], [62, 2], [61, 4]]), 0.44, { pan: -0.22 });
  t += 16 * b;
  leito([[38, [57, 62, 66]], [35, [59, 62, 66]], [31, [59, 62, 67]], [40, [56, 62, 64]]], 1.25, 0.16);
  const alto: [number, number][] = [[69, 1], [74, 1], [76, 1], [78, 3], [76, 1], [74, 1], [78, 1], [79, 1], [81, 2], [80, 1], [78, 1], [76, 2]];
  F.canta(t, 'string_ensemble_1', V(alto.map(([m, d]) => [m - 12, d])), 0.42, { pan: -0.1 });
  F.canta(t, 'flute', V(alto), 0.42, { pan: 0.25, echo: 0.1 });
  F.canta(t, 'french_horn', V([[57, 3], [62, 3], [59, 2], [62, 2], [59, 2], [59, 2], [56, 2]]), 0.42, { pan: 0.3 });
  F.canta(t, 'cello', V(alto.map(([m, d]) => [m - 24, d])), 0.5, { pan: -0.25 });
  F.n(t, 'timpani', 38, 0.2, { fadeIn: 0.006, fadeOut: 1.3, verb: 0.8 });
  F.n(t + 12 * b, 'timpani', 40, 0.18, { fadeIn: 0.006, fadeOut: 1.3, verb: 0.8 });
  t += 16 * b;
  leito([[33, [57, 61, 64]], [38, [57, 62, 66]]], 0.95, 0.08);
  F.canta(t, 'flute', V([[76, 1], [81, 1], [83, 1], [85, 3], [86, 1], [83, 1], [88, 4.5]]), 0.38, { pan: 0.2, echo: 0.12 });
  F.canta(t, 'cello', V([[52, 1], [57, 1], [59, 1], [61, 3], [62, 1], [59, 1], [64, 4.5]]), 0.5, { pan: -0.2 });
  t += 8 * b;
  // o Lá maior, e acabou
  F.chao(33, t, t + 3 * b, 0.42, 0.5);
  F.colchao('string_ensemble_1', [57, 61, 64], t, t + 3 * b, 0.22, 0.45);
  F.harpa(t, [45, 52, 57, 61, 64, 69, 73, 76, 81], 0.13, 0.34, -0.35, 0.96);
  F.n(t + 1.3, 'celesta', 88, 0.14, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.9, echo: 0.2 });
  F.n(t, 'timpani', 45, 0.13, { fadeIn: 0.006, fadeOut: 1.4, verb: 0.8 });
  for (const q of F.out) q.vol *= 0.8; // (calmo: por baixo dos outros três)
  return F.lista;
}
