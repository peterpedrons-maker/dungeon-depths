// A MÚSICA DOS FINAIS (docs/cap7/som.md). Seis capítulos de perguntas, e o 7 calado: a primeira nota é a resposta dele.
// Os três finais da gramática têm cada um uma peça curta, feita dos temas que o jogo já tem, e cada uma responde a uma coisa que ficou sem resposta:
//  · CUMPRIR: a pergunta do Escrivão (o cravo: lá, mi, fá, e o ré sustenido em que sempre parou). O ponto que desce um degrau é o fá que cai para o mi. Ela pousa o giz no ré sustenido, e
//    ele fica no ar; só na cinza, quando ela escreve por querer, a frase torna e assenta no mi. O fim é o Lá maior: o dó sustenido, que na música do Poço era a luz;
//  · ABSOLVER: «Voltou Igual» (a escada que sobe, o Fá claro, o tema a duas vozes). A flauta é ela, o violoncelo é ele. Sobem os dois, ela sempre um pouco à frente. Lá fora ele diz o
//    tema sozinho, e a outra voz não vem. Acaba em Dó maior: de manhã;
//  · REPETIR: «O Poço». O tema escreve-se por cima de si mesmo, cada vez mais depressa; cala-se; cai. No fundo, a mesma pergunta do primeiro dia, no mesmo tom. Ele responde, e o que
//    vem é o tema a subir até à luz. O lance acaba em Ré maior, com o fá sustenido: um sorriso. Depois é só o dado;
//  · o SECRETO não tem música (só os créditos dele, e no fim).
// Tudo é uma lista de notas por DEIXA (o som de dentro do plano), sem relógio próprio: a cena manda, e quem a pula chega ao último plano com a música dele.
import type { Note2 } from './music2';
import { RECUO } from './finais/recuoTempos';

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
export const trecho7 = (id: Fim7, k: string): Trecho7 | null => (id === 'conf' ? cumprir(k) : id === 'nao' ? absolver(k) : id === 'denovo' ? repetir(k) : null);

// ══ OS CRÉDITOS ══ uma peça só, com três cores. A viagem inteira, de cima para baixo: o tema do jogo em cada capítulo, no tom dele (Lá, Ré, Sol, Dó, Fá: sempre uma quinta mais fundo) e na voz
// dele (a harpa, o fagote, o clarinete, o corne-inglês, o violoncelo com a flauta). Cada um acaba num acorde maior, e é essa luz que abre a porta do seguinte. O que cada capítulo trouxe fica a
// tocar por baixo dos outros (o pêndulo, a marimba, o vibrafone). No 6 há silêncio, como no jogo. E depois todos, em Lá, outra vez em cima.
// A cor: CUMPRIR tem o cravo e desce por degraus até ao Lá maior; ABSOLVER tem o coro e a flauta por cima e vai dar ao Dó maior; REPETIR corre, com as cordas beliscadas, e vai dar ao Ré maior.
// O último acorde não está aqui: chega com o último glifo (`fecho7`). Dura o que os créditos durarem (`secs`)
const TEMPOS7 = 118;
type Cor = 'conf' | 'nao' | 'denovo';
const TOM: [number, string, number][] = [[57, 'orchestral_harp', 12], [50, 'bassoon', 0], [55, 'clarinet', 12], [60, 'english_horn', 0], [53, 'cello', 0]]; // [a tônica, quem canta, quanto acima dela]
export function creditos7(cor: Cor, secs: number): Note2[] {
  const F = new Folha();
  const b = Math.max(0.56, Math.min(0.98, secs / TEMPOS7));
  const V = (x: [number, number][]) => x.map(([m, d]) => [m, d * b] as [number, number]);
  // o que acompanha um compasso de quatro tempos: `ms` = o acorde (de baixo para cima)
  const fundo = (t: number, ms: number[], s: number, forte = 1) => {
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
  };
  const ar = cor === 'nao' ? 'voice_oohs' : 'string_ensemble_1';
  let t = 2 * b;
  F.chao(45, 0, t, 0.3);
  TOM.forEach(([T, quem, oit], s) => {
    const baixo = T > 53 ? T - 24 : T - 12;
    const par = s % 2;
    // i | VI (ou o iv com a sétima) | III | e o maior com a sétima, que é a dominante do tom seguinte
    const H: [number, number[]][] = [[0, [0, 3, 7]], par ? [5, [0, 5, 8]] : [-4, [0, 3, 8]], [3, [-2, 3, 7]], [0, s < 4 ? [-2, 4, 7] : [0, 4, 7]]];
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(baixo + (r > 4 ? r - 12 : r) + (baixo + r < 28 ? 12 : 0), a, a + 4 * b, 0.36 + 0.02 * s);
      const pad = c.map((m) => T + m + (T < 52 ? 12 : 0));
      F.colchao(ar, pad, a, a + 4 * b, (cor === 'conf' ? 0.2 : 0.17) + 0.012 * s);
      fundo(a, pad, s);
    });
    const tema: [number, number][] = [[-5, 1], [0, 1], [2, 1], [3, 3], [2, 1], [0, 1], [3, 1], [5, 1], [7, 2], [8, 1], [7, 1], [4, 2]];
    const o: O = s ? { pan: 0.12 * (par ? 1 : -1), verb: 0.6 } : { fadeIn: 0.004, hold: undefined, fadeOut: 1.4, verb: 0.65, echo: 0.15, pan: 0.05 };
    F.canta(t, quem, V(tema.map(([m, d]) => [T + oit + m, d])), [0.5, 0.52, 0.42, 0.42, 0.6][s], o);
    if (s === 0) F.canta(t, 'celesta', V(tema.map(([m, d]) => [T + 24 + m, d])), 0.1, { fadeIn: 0.004, hold: undefined, fadeOut: 1, verb: 0.8, echo: 0.2, pan: 0.25 });
    if (s === 2) F.canta(t + 3 * b, 'clarinet', V([[T + 7, 1], [T + 12, 1], [T + 14, 1], [T + 15, 2]]), 0.15, { verb: 1, pan: -0.5 }); // (o eco dele, de longe)
    if (s === 3) F.canta(t, 'cello', V([[T - 9, 2], [T - 7, 1], [T - 5, 3], [T - 7, 1], [T - 9, 1], [T - 9, 2], [T - 5, 2], [T - 4, 2], [T - 8, 2]]), 0.3, { pan: 0.3 });
    if (s === 4) F.canta(t, 'flute', V(tema.map(([m, d]) => [T + 24 + m, d])), 0.26, { pan: 0.3, echo: 0.12 });
    if (s && cor === 'conf') F.n(t, 'timpani', [45, 38, 43, 36, 41][s], 0.16 + 0.02 * s, { fadeIn: 0.006, fadeOut: 1.2, verb: 0.7 });
    if (s && cor === 'denovo') F.n(t, 'glockenspiel', T + (T < 52 ? 36 : 24), 0.07, { fadeIn: 0.003, fadeOut: 1.2, verb: 0.9 });
    if (s && cor === 'nao') F.harpa(t, [T, T + 7, T + 12, T + 15, T + 19], b / 4, 0.18, -0.3);
    t += 16 * b;
  });
  // o capítulo 6: nada
  t += 4 * b;
  // e todos
  const parte = (H: [number, number[]][], canto: [number, number][], baixoCanto: [number, number][], forte: number) => {
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(r, a, a + 4 * b, 0.5 * forte);
      F.colchao('string_ensemble_1', c, a, a + 4 * b, 0.27 * forte);
      if (cor === 'nao') F.colchao('voice_oohs', c, a, a + 4 * b, 0.18 * forte);
      fundo(a, c, 5, 1.15);
      F.n(a, 'timpani', r < 36 ? r + 12 : r > 47 ? r - 12 : r, (k ? 0.16 : 0.28) * forte, { fadeIn: 0.006, fadeOut: 1.1, verb: 0.65 });
    });
    F.canta(t, 'flute', V(canto), 0.42 * forte, { pan: 0.25, echo: 0.1 });
    F.canta(t, 'string_ensemble_1', V(canto.map(([m, d]) => [m - 12, d])), 0.36 * forte, { pan: -0.2 });
    F.canta(t, 'french_horn', V(baixoCanto), 0.36 * forte, { pan: 0.3 });
    F.canta(t, 'cello', V(baixoCanto), 0.46 * forte, { pan: -0.3 });
    t += 16 * b;
  };
  const A: [number, number][] = [[76, 1], [81, 1], [83, 1], [84, 3], [83, 1], [81, 1]];
  const G = A.map(([m, d]) => [m - 24, d] as [number, number]);
  const re = cor === 'denovo'; // (para o Ré, a porta é o Lá com a sétima; para o Fá dos outros dois, o Mi)
  parte([[33, [57, 60, 64]], [41, [57, 60, 65]], [36, [55, 60, 64]], re ? [33, [57, 61, 67]] : [40, [56, 59, 64]]], [...A, [84, 1], [86, 1], [88, 2], [89, 1], [88, 1], [re ? 85 : 83, 2]], [...G, [60, 1], [59, 1], [55, 2], [57, 1], [59, 1], [re ? 57 : 56, 2]], 0.92);
  if (cor === 'conf') parte([[41, [57, 60, 65]], [40, [57, 60, 64]], [38, [57, 62, 65]], [28, [56, 59, 64]]], [...A, [77, 1], [81, 1], [86, 2], [84, 1], [83, 1], [80, 2]], [...G, [53, 1], [57, 1], [62, 2], [60, 1], [59, 1], [56, 2]], 1.05);
  else if (cor === 'nao') parte([[41, [57, 60, 65]], [43, [59, 62, 67]], [45, [57, 60, 64]], [43, [59, 62, 65]]], [...A, [84, 1], [83, 1], [81, 2], [79, 1], [81, 1], [83, 2]], [...G, [57, 1], [59, 1], [60, 2], [59, 1], [57, 1], [55, 2]], 1.05);
  else parte([[38, [57, 62, 66]], [43, [59, 62, 67]], [35, [59, 62, 66]], [33, [57, 61, 67]]], [[69, 1], [74, 1], [76, 1], [78, 1], [79, 1], [81, 3], [83, 1], [81, 1], [78, 2], [79, 1], [78, 1], [76, 2]], [[57, 1], [62, 1], [64, 1], [66, 1], [67, 1], [62, 3], [59, 1], [57, 1], [54, 2], [55, 1], [54, 1], [57, 2]], 1.05);
  // (a dominante fica à espera do glifo)
  const D = { conf: [56, 59, 64], nao: [59, 62, 65], denovo: [57, 61, 64] }[cor];
  F.colchao('string_ensemble_1', D, t, t + 2.4, 0.2, 0.5);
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
// o secreto: vento e dia. E uma vez, a meio, uma harpa sozinha diz o tema; e as duas últimas notas, em vez de voltarem para baixo, sobem
export function creditosSecretos(secs: number): Note2[] {
  const F = new Folha();
  const t0 = Math.max(6, secs * 0.42);
  ([[0, 64], [1.15, 69], [2.3, 71], [3.45, 72], [6.4, 74], [7.7, 76]] as [number, number][]).forEach(([t, m], i) => {
    F.n(t0 + t, 'orchestral_harp', m, 0.44 - 0.02 * i, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.8, echo: 0.15, pan: -0.1 });
    if (i === 3 || i === 5) F.n(t0 + t + 0.02, 'orchestral_harp', m - 12, 0.2, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.8, pan: 0.1 });
  });
  return F.lista;
}
