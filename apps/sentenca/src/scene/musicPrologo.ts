// A MÚSICA DO PRÓLOGO EM MURAL, «Antes da Luz» (pedido do Pedro, 20/12; DESIGN.md §238). ~50 s, em SEÇÕES que a tela do prólogo dispara
// (ui/conto/PrologoScreen.tsx → story/prologo.ts → audio.ts `prologo`): cada seção é uma LISTA de notas (como a do capítulo 2, music2.ts),
// agendada inteira quando o evento chega; um evento novo (o jogador adiantou o quadro) solta o que a seção anterior ainda tinha para tocar.
// Os instrumentos são os do jogo (FluidR3_GM): o contrabaixo e o coro «oohs» da tela inicial, a harpa, a celesta, a flauta, as cordas, o sino
// tubular, o tímpano e a garrafa soprada (o ar do poço). Nada do capítulo 2 (fagote, trompa, pizzicato: decodificados só lá, §225).
// Ré menor, o tom da tela inicial e do capítulo 2; a melodia é o TEMA do jogo (lá, ré, mi, FÁ... mi, RÉ: o tema de «O Poço» e o do fagote de
// «O Contrapeso»), contado quatro vezes, uma por quadro:
//  - o achado: quase nada; quando o fogo pega de vez, um grave pega junto (o tímpano e o contrabaixo), e o 2º braseiro traz a quinta;
//  - 1 · o céu lido: a harpa conta o tema inteiro, devagar, sobre o Ré menor; na pausa o acorde cai em Si bemol e a celesta põe estrelas;
//  - 2 · a luz: a flauta canta a resposta que sobe até o LÁ (como a da tela inicial: olhar para cima) e, no clarão, o Lá maior (a luz da tela
//    inicial) com o sino e a celesta; o fá que cai no mi deixa a luz com uma sombra;
//  - 3 · o boato: o começo do tema passa de boca em boca (a harpa, a celesta, e a flauta já com uma nota trocada, em Mi bemol: o boato muda a
//    frase ao passar); na pausa a harpa grave tenta de novo e para no meio, sobre um Lá vazio;
//  - 4 · a queda: a harpa despenca num arpejo que acelera, o chão fica vazio (ré e lá, sem terça) e a luz redonda lá em cima é a celesta; na
//    pausa, «você, agora»: só as duas primeiras notas do tema (lá, ré) e nada mais, como a frase sem marca da legenda;
//  - o vento: a música rareia (o coro e o contrabaixo seguram a quinta vazia) e a garrafa soprada entra com a rajada forte e morre junto com o
//    último fogo (~4,25 s); no preto, silêncio.
import type { Note2 } from './music2';

export type ProSecao = 'pega0' | 'pega1' | 'q0' | 'q1' | 'q2' | 'q3' | 'vento';

type O = Note2['o'];

export function proPhrase(sec: ProSecao): Note2[] {
  const out: Note2[] = [];
  const n = (t: number, inst: string, midi: number, vol: number, o: O = {}) => out.push({ t, inst, midi, vol, o });
  // uma nota longa de [a, b] s: as gravações têm ~3 s, então ela é renovada a cada 2,4 s, cruzada; a última some até b
  const long = (inst: string, midi: number, a: number, b: number, vol: number, o: O = {}) => {
    for (let at = a, first = true; at < b - 0.5; at += 2.4, first = false) {
      const end = Math.min(at + 3.0, b);
      const fi = first ? (o.fadeIn ?? 1.1) : 0.9;
      const fo = Math.max(0.4, Math.min(1.3, end - at - fi));
      n(at, inst, midi, vol, { verb: 0.85, ...o, fadeIn: fi, fadeOut: fo, hold: Math.max(0, end - at - fi - fo) });
    }
  };
  // um acorde do coro (ou das cordas) de [a, b] s, as vozes entrando escalonadas e abertas no estéreo
  const pad = (inst: string, ms: number[], a: number, b: number, vol: number, fadeIn = 1.1) =>
    ms.forEach((m, i) => long(inst, m, a + i * 0.35, b, vol, { fadeIn, verb: 0.9, pan: (i - (ms.length - 1) / 2) * 0.4 }));
  // o tema na harpa, com a celesta uma oitava acima nas notas longas (como na tela inicial)
  const harp = (notes: [number, number, boolean?][], vol: number, pan = 0) => {
    for (const [m, t, lg] of notes) {
      n(t, 'orchestral_harp', m, vol, { fadeIn: 0.004, fadeOut: lg ? 1.6 : 1.0, verb: 0.8, echo: 0.35, pan });
      if (lg && m + 12 <= 96) n(t + 0.02, 'celesta', m + 12, vol * 0.3, { fadeIn: 0.004, fadeOut: 1.0, verb: 0.85, echo: 0.4, pan: -pan });
    }
  };
  // a flauta: cada nota com o tempo que segura
  const flute = (notes: [number, number, number][], vol: number) => {
    for (const [m, t, d] of notes) n(t, 'flute', m, vol, { fadeIn: 0.14, hold: Math.max(0.1, d - 0.3), fadeOut: 0.8, verb: 0.9, echo: 0.3, pan: 0.15 });
  };
  const cel = (m: number, t: number, vol: number, pan = 0) => n(t, 'celesta', m, vol, { fadeIn: 0.005, fadeOut: 0.9, verb: 0.9, echo: 0.5, pan });

  switch (sec) {
    // o fogo pega de vez: o grave pega junto
    case 'pega0':
      n(0, 'timpani', 38, 0.32, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9 });
      n(0, 'contrabass', 38, 0.8, { fadeIn: 0.06, hold: 1.5, fadeOut: 1.4, verb: 0.6 });
      n(0.15, 'cello', 50, 0.26, { fadeIn: 0.5, hold: 1.0, fadeOut: 1.3, verb: 0.7, pan: -0.3 });
      break;
    // o 2º braseiro: a quinta, e o coro respira até o 1º quadro
    case 'pega1':
      n(0, 'cello', 45, 0.26, { fadeIn: 0.35, hold: 1.1, fadeOut: 1.3, verb: 0.7, pan: 0.3 });
      pad('voice_oohs', [50, 57], 0.5, 2.6, 0.26, 1.0);
      break;
    // 1 · o céu lido (~10,4 s: o traço 6,4, a pausa 3,2, a dissolução 0,7)
    case 'q0':
      long('contrabass', 38, 0, 7.2, 0.58, { fadeIn: 0.8, verb: 0.55 });
      long('contrabass', 34, 7.0, 10.8, 0.52, { fadeIn: 0.6, verb: 0.55 });
      pad('voice_oohs', [50, 53, 57], 0.2, 7.3, 0.32);
      pad('voice_oohs', [50, 53, 58], 7.0, 10.9, 0.3, 0.9);
      harp([[69, 0.8], [74, 1.9], [76, 2.7], [77, 3.6, true], [76, 5.5], [74, 6.4, true]], 0.42, -0.15);
      cel(86, 7.6, 0.15, -0.4);
      cel(89, 8.5, 0.13, 0.35);
      cel(93, 9.2, 0.1, 0);
      break;
    // 2 · a luz (~10,4 s): Sol menor, Si bemol e, no clarão, o Lá maior
    case 'q1':
      long('contrabass', 31, 0, 2.9, 0.55, { fadeIn: 0.8, verb: 0.55 });
      long('contrabass', 34, 2.8, 4.7, 0.55, { fadeIn: 0.3, verb: 0.55 });
      long('contrabass', 33, 4.6, 10.8, 0.58, { fadeIn: 0.25, verb: 0.6 });
      pad('voice_oohs', [55, 58, 62], 0.1, 3.0, 0.3);
      pad('voice_oohs', [53, 58, 62], 2.8, 4.8, 0.3, 0.6);
      pad('voice_oohs', [57, 61, 64], 4.6, 10.9, 0.32, 0.5);
      long('string_ensemble_1', 73, 4.9, 10.2, 0.15, { fadeIn: 1.2, verb: 0.95, pan: 0.2 });
      long('string_ensemble_1', 76, 5.6, 10.2, 0.11, { fadeIn: 1.4, verb: 0.95, pan: -0.2 });
      flute([[69, 0.6, 0.85], [74, 1.5, 0.7], [76, 2.2, 0.7], [77, 2.9, 0.8], [79, 3.7, 0.9], [81, 4.6, 2.0], [77, 6.9, 0.8], [76, 7.7, 1.8]], 0.32);
      n(4.6, 'tubular_bells', 69, 0.17, { fadeIn: 0.005, fadeOut: 1.4, verb: 1, pan: 0.1 });
      cel(85, 4.75, 0.13, -0.5);
      cel(88, 4.9, 0.12, 0.1);
      cel(93, 5.05, 0.11, 0.5);
      break;
    // 3 · o boato (~11,1 s: o traço 7,1, a pausa 3,2, a dissolução 0,7): a frase passa de boca em boca e muda
    case 'q2':
      long('contrabass', 38, 0, 5.5, 0.52, { fadeIn: 0.8, verb: 0.55 });
      long('contrabass', 39, 5.4, 8.3, 0.5, { fadeIn: 0.4, verb: 0.55 });
      long('contrabass', 33, 8.2, 11.4, 0.5, { fadeIn: 0.5, verb: 0.6 });
      pad('voice_oohs', [50, 53, 57], 0.1, 5.6, 0.29);
      pad('voice_oohs', [51, 55, 58], 5.4, 8.4, 0.29, 0.7);
      pad('voice_oohs', [52, 57], 8.2, 11.5, 0.27, 0.8);
      harp([[69, 1.0], [74, 1.8], [76, 2.5], [77, 3.2, true]], 0.4, -0.35);
      [[81, 3.4], [86, 4.1], [88, 4.7], [89, 5.3]].forEach(([m, t], i) => cel(m, t, i === 3 ? 0.17 : 0.15, 0.4));
      n(5.4, 'timpani', 39, 0.2, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.9 });
      flute([[70, 5.7, 0.7], [75, 6.4, 0.65], [77, 7.0, 0.7], [79, 7.7, 1.6]], 0.27);
      harp([[57, 8.6], [62, 9.3], [64, 9.9, true]], 0.36, 0.1);
      break;
    // 4 · a queda (~10,1 s: o traço 6,4, a pausa 3,2): o arpejo despenca; o chão vazio; a luz redonda lá em cima; «você, agora»
    case 'q3': {
      n(0.25, 'timpani', 38, 0.3, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.95 });
      const fall = [81, 77, 74, 69, 65, 62, 57, 53, 50];
      const gaps = [0.3, 0.27, 0.24, 0.21, 0.19, 0.17, 0.15, 0.14];
      let t = 0.3;
      fall.forEach((m, i) => {
        n(t, 'orchestral_harp', m, 0.4 - i * 0.012, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.8, echo: 0.3, pan: 0.35 - i * 0.08 });
        t += gaps[i] ?? 0;
      });
      long('contrabass', 26, 0.3, 10.4, 0.5, { fadeIn: 1.0, verb: 0.6 });
      pad('string_ensemble_1', [50, 53, 57], 0.6, 6.5, 0.24);
      pad('voice_oohs', [50, 57, 62], 6.3, 10.5, 0.29, 1.0);
      cel(86, 3.0, 0.12, 0);
      cel(93, 3.7, 0.1, 0);
      harp([[69, 6.8, true], [74, 7.8, true]], 0.36, 0);
      break;
    }
    // o vento (5 s): a quinta vazia segura e some; a garrafa entra com a rajada forte e morre com o último fogo (o da direita, ~4,25 s)
    case 'vento':
      n(0, 'voice_oohs', 50, 0.25, { fadeIn: 0.8, hold: 1.4, fadeOut: 0.9, verb: 0.95, pan: -0.2 });
      n(0.3, 'voice_oohs', 57, 0.22, { fadeIn: 0.8, hold: 1.0, fadeOut: 0.9, verb: 0.95, pan: 0.2 });
      n(2.2, 'voice_oohs', 50, 0.2, { fadeIn: 0.6, hold: 0.9, fadeOut: 0.55, verb: 0.95, pan: -0.2 });
      n(0, 'contrabass', 38, 0.42, { fadeIn: 0.6, hold: 1.6, fadeOut: 0.8, verb: 0.6 });
      n(2.4, 'contrabass', 38, 0.34, { fadeIn: 0.5, hold: 0.85, fadeOut: 0.5, verb: 0.6 });
      n(0.5, 'orchestral_harp', 74, 0.2, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9, echo: 0.5, pan: 0.2 });
      n(2.6, 'blown_bottle', 69, 0.16, { fadeIn: 0.7, hold: 0.55, fadeOut: 0.4, verb: 0.95, echo: 0.2, pan: 0.15 });
      break;
  }
  return out;
}
