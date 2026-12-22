// A MÚSICA DO PRÓLOGO, «Antes da Luz» (pedido do Pedro, 20/12; DESIGN.md §238; refeita por ATOS para o filme a giz, §261). Em SEÇÕES que a tela do
// prólogo dispara (ui/conto/PrologoScreen.tsx → story/prologo.ts → audio.ts `prologo`): cada seção é uma LISTA de notas (como a do capítulo 2,
// music2.ts), agendada inteira quando o evento chega; um ato novo (ou o jogador adiantando a cena) solta o que a seção anterior ainda tinha.
// Os tempos de dentro de cada ato são os dos planos dele (ui/conto/prologovivo.ts): quem mudar a duração de um plano acerta aqui.
// Os instrumentos são os do jogo (FluidR3_GM): o contrabaixo e o coro «oohs» da tela inicial, a harpa, a celesta, a flauta, as cordas, o violoncelo,
// o sino tubular, o tímpano e a garrafa soprada (o ar do poço). Nada do capítulo 2 (fagote, trompa, pizzicato: decodificados só lá, §225).
// Ré menor, o tom da tela inicial e do capítulo 2; a melodia é o TEMA do jogo (lá, ré, mi, FÁ... mi, RÉ). O único Ré maior é o da lei cumprida
// (o ato 1); na mão que para, o tema fica sem o fim; na queda, sobram só as duas primeiras notas dele.
import type { Note2 } from './music2';

export type ProSecao = 'pega0' | 'pega1' | 'q0' | 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'vento';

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
    // ATO 0 · a cidade viva (18 s: a descida 8,4, a praça 5,2, a mesa 4,4): o tema inteiro, devagar; na mesa, ele em Sol menor, de perto
    case 'q0':
      long('contrabass', 38, 0, 7.2, 0.58, { fadeIn: 0.8, verb: 0.55 });
      long('contrabass', 34, 7.0, 10.9, 0.52, { fadeIn: 0.6, verb: 0.55 });
      long('contrabass', 31, 10.7, 14.5, 0.5, { fadeIn: 0.5, verb: 0.55 });
      long('contrabass', 33, 14.3, 18.4, 0.5, { fadeIn: 0.5, verb: 0.55 });
      pad('voice_oohs', [50, 53, 57], 0.2, 7.3, 0.32);
      pad('voice_oohs', [50, 53, 58], 7.0, 10.9, 0.3, 0.9);
      pad('voice_oohs', [55, 58, 62], 10.7, 14.5, 0.28, 0.8);
      pad('string_ensemble_1', [57, 61, 64], 14.2, 18.4, 0.18, 1.0);
      harp([[69, 0.8], [74, 1.9], [76, 2.7], [77, 3.6, true], [76, 5.5], [74, 6.4, true]], 0.42, -0.15);
      cel(86, 7.6, 0.15, -0.4);
      cel(89, 8.5, 0.13, 0.35);
      flute([[74, 9.0, 0.8], [77, 9.9, 0.8], [81, 10.7, 1.6], [79, 12.4, 0.7], [77, 13.1, 0.9]], 0.25);
      harp([[74, 13.9], [76, 14.6], [77, 15.3], [76, 16.2], [73, 17.0, true]], 0.36, 0.1);
      cel(93, 15.5, 0.12, 0.2); // (a estrela pisca na janela)
      break;
    // ATO 1 · a lei (17,55 s): a briga 0–4,3, a mão que sacode 4,3–6,65, o dado no ar –9,25 (o alto em 7,95), a laje –13,15 (bate em 9,67; para no
    // UM em 11,8), em paz –17,55. As duas vozes se contradizem; o rufo; o silêncio do alto; a batida; e o Ré MAIOR, o único do prólogo: a lei vale
    case 'q1': {
      [0.2, 1.3, 2.4, 3.3].forEach((t) => n(t, 'contrabass', 38, 0.44, { fadeIn: 0.02, hold: 0.15, fadeOut: 0.5, verb: 0.4 }));
      for (const [m, t, p] of [[62, 0.35, -0.5], [65, 0.6, -0.5], [63, 0.95, 0.5], [66, 1.2, 0.5], [62, 1.6, -0.5], [65, 1.8, -0.5], [69, 2.0, -0.5], [63, 2.3, 0.5], [66, 2.5, 0.5], [70, 2.7, 0.5], [69, 3.1, -0.5], [70, 3.35, 0.5]]) n(t, 'orchestral_harp', m, 0.34, { fadeIn: 0.003, fadeOut: 0.35, verb: 0.45, pan: p });
      for (let k = 0; k < 14; k++) n(4.65 + k * 0.1, 'timpani', 33, 0.07 + k * 0.013, { fadeIn: 0.004, fadeOut: 0.3, verb: 0.5 });
      n(6.28, 'timpani', 38, 0.34, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.7 });
      [62, 65, 69, 74, 77, 81, 86].forEach((m, i) => n(6.4 + i * 0.13, 'orchestral_harp', m, 0.34 - i * 0.015, { fadeIn: 0.003, fadeOut: 0.8, verb: 0.8, echo: 0.3, pan: -0.3 + i * 0.1 }));
      long('string_ensemble_1', 81, 6.7, 9.5, 0.1, { fadeIn: 0.8, verb: 0.95 });
      cel(93, 7.95, 0.16, 0);
      n(9.67, 'timpani', 38, 0.42, { fadeIn: 0.003, fadeOut: 1.2, verb: 0.8 });
      n(9.67, 'contrabass', 38, 0.6, { fadeIn: 0.02, hold: 0.5, fadeOut: 1.0, verb: 0.5 });
      n(10.37, 'timpani', 38, 0.24, { fadeIn: 0.003, fadeOut: 0.8, verb: 0.7 });
      n(10.81, 'timpani', 38, 0.15, { fadeIn: 0.003, fadeOut: 0.6, verb: 0.7 });
      n(11.8, 'tubular_bells', 74, 0.15, { fadeIn: 0.005, fadeOut: 1.6, verb: 1 });
      long('contrabass', 38, 11.8, 18.0, 0.5, { fadeIn: 0.5, verb: 0.55 });
      pad('voice_oohs', [54, 57, 62], 11.8, 15.4, 0.32, 0.8);
      pad('voice_oohs', [55, 59, 62], 15.2, 18.0, 0.3, 0.8);
      flute([[69, 12.9, 0.65], [74, 13.6, 0.6], [76, 14.2, 0.6], [78, 14.8, 1.3], [76, 16.2, 0.6], [74, 16.8, 1.2]], 0.3);
      harp([[62, 13.2], [66, 13.7], [69, 14.2], [67, 15.4], [71, 15.9], [69, 16.8, true]], 0.26, -0.2);
      break;
    }
    // ATO 2 · a estrela (20 s): a criança aponta 0–3,5, o cometa –5,3, passa –7,15, vai bater –8,1, O GOLPE em 8,4 (até 12,3), a onda –15,6, o
    // silêncio –20. A flauta sobe; as cordas abrem; no golpe, o Lá maior rachado; depois a celesta desce, fria
    case 'q2': {
      long('contrabass', 31, 0, 3.6, 0.5, { fadeIn: 0.8, verb: 0.55 });
      pad('voice_oohs', [55, 58, 62], 0.1, 3.7, 0.28);
      flute([[69, 0.6, 0.65], [74, 1.35, 0.6], [76, 2.0, 0.6], [77, 2.7, 0.8]], 0.3);
      long('contrabass', 34, 3.5, 5.5, 0.6, { fadeIn: 0.1, verb: 0.55 });
      long('contrabass', 36, 5.3, 8.3, 0.62, { fadeIn: 0.2, verb: 0.55 });
      pad('string_ensemble_1', [58, 62, 65, 70], 3.5, 5.6, 0.28, 0.25);
      pad('string_ensemble_1', [60, 64, 67, 72], 5.3, 8.35, 0.32, 0.3);
      flute([[79, 3.6, 0.8], [81, 4.6, 0.9], [82, 5.6, 0.8], [84, 6.5, 1.6]], 0.3);
      for (let k = 0; k < 16; k++) n(6.75 + k * 0.095, 'timpani', 33, 0.06 + k * 0.021, { fadeIn: 0.004, fadeOut: 0.3, verb: 0.6 });
      n(8.4, 'timpani', 33, 0.75, { fadeIn: 0.002, fadeOut: 2.4, verb: 0.9 });
      n(8.42, 'timpani', 38, 0.45, { fadeIn: 0.002, fadeOut: 2.0, verb: 0.9 });
      long('contrabass', 33, 8.4, 12.8, 0.8, { fadeIn: 0.02, verb: 0.7 });
      n(8.4, 'tubular_bells', 57, 0.34, { fadeIn: 0.003, fadeOut: 2.6, verb: 1 });
      n(8.4, 'tubular_bells', 58, 0.16, { fadeIn: 0.003, fadeOut: 2.2, verb: 1, pan: 0.3 });
      pad('string_ensemble_1', [57, 61, 64, 69, 73], 8.4, 12.6, 0.26, 0.05);
      pad('voice_oohs', [57, 61, 64], 8.6, 12.8, 0.34, 0.4);
      [93, 88, 85, 81, 78, 76, 73, 69].forEach((m, i) => cel(m, 9.9 + i * 0.42, 0.13 - i * 0.006, i % 2 ? 0.45 : -0.45));
      long('contrabass', 34, 12.4, 15.8, 0.62, { fadeIn: 0.3, verb: 0.6 });
      pad('string_ensemble_1', [58, 62, 65], 12.4, 15.8, 0.22, 0.4);
      n(12.6, 'timpani', 34, 0.3, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.9 });
      long('contrabass', 38, 15.6, 20.4, 0.42, { fadeIn: 0.9, verb: 0.6 });
      pad('voice_oohs', [50, 57], 15.6, 20.4, 0.28, 1.0);
      cel(86, 16.4, 0.11, 0.3);
      cel(81, 17.6, 0.1, -0.3);
      harp([[69, 17.0, true], [74, 18.4, true]], 0.32, 0);
      break;
    }
    // ATO 3 · o boato (11,3 s: 3,1 · 3,2 · 5,0): o começo do tema passa de boca em boca e muda; na praça, todas as vozes ao mesmo tempo; e a frase
    // inteira (8,8 s), no grave
    case 'q3':
      long('contrabass', 38, 0, 3.3, 0.5, { fadeIn: 0.7, verb: 0.55 });
      long('contrabass', 39, 3.1, 6.5, 0.5, { fadeIn: 0.3, verb: 0.55 });
      long('contrabass', 33, 6.3, 11.6, 0.52, { fadeIn: 0.3, verb: 0.6 });
      pad('voice_oohs', [50, 53, 57], 0.1, 3.3, 0.27);
      pad('voice_oohs', [51, 55, 58], 3.1, 6.5, 0.27, 0.6);
      pad('voice_oohs', [52, 57, 58], 6.3, 11.6, 0.26, 0.8);
      harp([[69, 0.8], [74, 1.3], [76, 1.8], [77, 2.3, true]], 0.38, -0.4);
      [[82, 3.7], [87, 4.2], [89, 4.7], [91, 5.2]].forEach(([m, t]) => cel(m, t, 0.15, 0.4));
      for (let k = 0; k < 13; k++) {
        const m = [69, 74, 75, 77, 70, 75, 76, 79, 69, 73, 77, 82, 70][k];
        n(6.55 + k * 0.17, k % 3 === 0 ? 'celesta' : 'orchestral_harp', m, k % 3 === 0 ? 0.1 : 0.2, { fadeIn: 0.003, fadeOut: 0.4, verb: 0.6, pan: Math.sin(k * 2.3) * 0.7 });
      }
      n(8.8, 'timpani', 33, 0.34, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9 });
      for (const [m, t, d] of [[45, 8.8, 0.4], [50, 9.25, 0.35], [51, 9.6, 0.35], [53, 10.0, 1.3]]) n(t, 'cello', m, 0.42, { fadeIn: 0.05, hold: d, fadeOut: 0.6, verb: 0.7 });
      break;
    // ATO 4 · a mão que para (15,9 s): ela pega o dado 0–3,8; sobe, sacode, e PARA em 5,05 (–8,6); devolve –12,2 (o dado na laje em 9,9); olha a Casa.
    // O tema começa e fica sem o fim: a mão para, e a música para com ela; só um fio agudo
    case 'q4':
      long('contrabass', 38, 0, 5.0, 0.48, { fadeIn: 0.9, verb: 0.55 });
      pad('voice_oohs', [50, 57], 0.2, 5.0, 0.24, 1.0);
      harp([[69, 0.8], [74, 2.0], [76, 3.0]], 0.36, 0);
      for (let k = 0; k < 7; k++) n(4.35 + k * 0.1, 'timpani', 33, 0.05 + k * 0.016, { fadeIn: 0.004, fadeOut: 0.22, verb: 0.4 });
      long('string_ensemble_1', 88, 5.1, 9.0, 0.055, { fadeIn: 1.2, verb: 0.95 });
      n(9.9, 'contrabass', 34, 0.46, { fadeIn: 0.05, hold: 1.0, fadeOut: 1.2, verb: 0.6 });
      for (const [m, t] of [[57, 9.9], [55, 10.7], [53, 11.5]]) n(t, 'cello', m, 0.27, { fadeIn: 0.2, hold: 0.45, fadeOut: 0.7, verb: 0.8, pan: -0.15 });
      long('contrabass', 33, 12.1, 16.3, 0.55, { fadeIn: 0.5, verb: 0.6 });
      pad('voice_oohs', [52, 57, 61], 12.2, 16.3, 0.3, 1.0);
      pad('string_ensemble_1', [64, 69], 13.0, 16.3, 0.13, 1.2);
      n(13.4, 'tubular_bells', 57, 0.13, { fadeIn: 0.005, fadeOut: 2.0, verb: 1 });
      break;
    // ATO 5 · a chuva (19,3 s): a briga de novo, sem a lei 0–5,2 (a corda arrebenta em 2,55); o céu se fecha –9,2; o rosto –19,3 (o 1º pingo em 10,35,
    // os olhos se fecham 13,3–14,5, VOCÊ em 15,15, a chuva o lava desde 15,9). A mesma discussão do ato 1, mais apertada, cortada pela corda; não vem
    // o Ré maior: vem a chuva (a celesta, gota a gota). O tema, na flauta, sobe com o rosto e para no FÁ, de olhos fechados: a última nota não chega
    case 'q5': {
      [0.2, 0.85, 1.45, 1.95, 2.3].forEach((t, i) => n(t, 'contrabass', 38, 0.42 + i * 0.03, { fadeIn: 0.02, hold: 0.12, fadeOut: 0.4, verb: 0.4 }));
      for (const [m, t, p] of [[62, 0.3, -0.5], [65, 0.5, -0.5], [63, 0.75, 0.5], [66, 0.95, 0.5], [62, 1.5, -0.5], [65, 1.62, -0.5], [63, 1.75, 0.5], [66, 1.87, 0.5], [69, 2.0, -0.5], [70, 2.12, 0.5], [74, 2.25, -0.5], [75, 2.38, 0.5]]) n(t, 'orchestral_harp', m, 0.34, { fadeIn: 0.003, fadeOut: 0.3, verb: 0.45, pan: p });
      n(2.56, 'timpani', 33, 0.46, { fadeIn: 0.003, fadeOut: 1.8, verb: 0.9 });
      long('contrabass', 34, 2.6, 7.4, 0.42, { fadeIn: 0.5, verb: 0.6 });
      for (const [m, t] of [[58, 3.3], [57, 4.0], [53, 4.7]]) n(t, 'cello', m, 0.28, { fadeIn: 0.15, hold: 0.4, fadeOut: 0.7, verb: 0.8, pan: -0.2 });
      long('contrabass', 31, 7.2, 10.4, 0.46, { fadeIn: 0.4, verb: 0.6 });
      pad('string_ensemble_1', [55, 58, 62], 5.3, 10.2, 0.2, 1.2);
      // (a chuva: gotas que se juntam, ralas, depois mais juntas, e ralas de novo quando os olhos se fecham)
      let t = 5.5;
      for (let k = 0; t < 14.6; k++) {
        cel([81, 86, 77, 89, 82, 74, 84, 79][(k * 5) % 8], t, 0.075 + 0.02 * (k % 3), Math.sin(k * 2.4) * 0.7);
        t += t < 9 ? 0.46 - 0.05 * (t - 5.5) : t < 13 ? 0.3 + 0.07 * (k % 3) : 0.55;
      }
      long('contrabass', 38, 10.2, 15.2, 0.44, { fadeIn: 0.6, verb: 0.6 });
      pad('voice_oohs', [50, 53, 57], 9.4, 13.2, 0.28, 1.2);
      pad('voice_oohs', [48, 53, 57], 13.0, 16.2, 0.28, 0.8);
      flute([[69, 10.4, 0.9], [74, 11.3, 0.9], [76, 12.2, 1.0], [77, 13.2, 2.4]], 0.27);
      n(15.15, 'orchestral_harp', 50, 0.34, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.9, echo: 0.4 });
      long('contrabass', 33, 15.9, 19.8, 0.36, { fadeIn: 0.4, verb: 0.7 });
      cel(81, 18.3, 0.07, -0.3); // (a rua vazia: uma gota só)
      [77, 74, 70, 65, 62, 58, 53].forEach((m, i) => n(16.0 + i * 0.27, 'orchestral_harp', m, 0.22 - i * 0.02, { fadeIn: 0.004, fadeOut: 0.8, verb: 0.9, echo: 0.3, pan: 0.3 - i * 0.1 }));
      break;
    }
    // ATO 6 · o tempo passa (21,5 s: a praça 0–10,6; a mesa –17,2, a criança some em 11,95, os dois em 14,1 e 14,95, a candeia em 15,9; ninguém –21,5).
    // O tema dá voltas, cada vez mais depressa, e a cada volta PERDE UMA NOTA (cada pessoa que some); na mesa, sobra uma nota de cada vez; no fim, uma só
    case 'q6': {
      long('contrabass', 38, 0, 5.4, 0.46, { fadeIn: 0.8, verb: 0.55 });
      long('contrabass', 36, 5.2, 8.2, 0.48, { fadeIn: 0.3, verb: 0.55 });
      long('contrabass', 34, 8.0, 10.9, 0.5, { fadeIn: 0.3, verb: 0.55 });
      pad('voice_oohs', [50, 53, 57], 0.2, 5.4, 0.26);
      pad('voice_oohs', [48, 52, 55], 5.2, 8.2, 0.26, 0.6);
      pad('voice_oohs', [50, 53, 58], 8.0, 10.9, 0.25, 0.6);
      const tema = [69, 74, 76, 77, 76, 74];
      const fica = [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 5], [0, 1, 3, 5], [0, 1, 3], [0, 3], [0]];
      const passo = [0.44, 0.34, 0.26, 0.21, 0.2, 0.3];
      let at = 0.5;
      fica.forEach((f, v) => {
        tema.forEach((m, k) => {
          if (f.includes(k)) n(at, 'orchestral_harp', m, 0.36 - v * 0.018, { fadeIn: 0.003, fadeOut: 0.9, verb: 0.8, echo: 0.35, pan: -0.25 + k * 0.1 });
          at += passo[v];
        });
        at += 0.1;
      });
      // o relógio: um toque grave que aperta e depois afrouxa
      for (let u = 2.2, d = 0.62; u < 9.6; u += d) {
        n(u, 'timpani', 38, 0.07, { fadeIn: 0.003, fadeOut: 0.2, verb: 0.35 });
        d = u < 6.4 ? Math.max(0.2, d * 0.9) : d * 1.14;
      }
      // a mesa
      long('contrabass', 31, 10.7, 14.3, 0.38, { fadeIn: 0.6, verb: 0.6 });
      long('contrabass', 33, 14.1, 17.4, 0.36, { fadeIn: 0.5, verb: 0.6 });
      pad('string_ensemble_1', [55, 58, 62], 10.8, 14.2, 0.15, 1.0);
      pad('string_ensemble_1', [57, 64], 14.0, 17.2, 0.13, 0.8);
      harp([[77, 11.0], [76, 11.6], [74, 12.4, true]], 0.3, 0);
      harp([[69, 14.15, true]], 0.28, -0.3);
      harp([[62, 15.0, true]], 0.26, 0.3);
      // ninguém
      long('contrabass', 38, 17.2, 21.9, 0.34, { fadeIn: 0.8, verb: 0.6 });
      long('voice_oohs', 57, 17.6, 21.6, 0.17, { fadeIn: 1.2, verb: 0.95 });
      n(18.0, 'blown_bottle', 69, 0.13, { fadeIn: 0.7, hold: 0.8, fadeOut: 0.9, verb: 0.95 });
      n(20.3, 'celesta', 81, 0.12, { fadeIn: 0.005, fadeOut: 1.2, verb: 0.95, echo: 0.6 });
      break;
    }
    // ATO 7 · a queda (10,65 s): os balões (0,7 … 2,88) batem um a um, cada vez mais perto; o chão se abre em 4,05; o arpejo despenca (4,4); o chão
    // vazio; a luz redonda lá em cima; e só as duas primeiras notas do tema (lá, ré): «você, agora»
    case 'q7': {
      long('contrabass', 38, 0, 4.1, 0.46, { fadeIn: 0.6, verb: 0.5 });
      [0.7, 1.25, 1.7, 2.05, 2.35, 2.55, 2.72, 2.88].forEach((t, i) => {
        n(t, 'orchestral_harp', 50 + (i % 2), 0.28 + i * 0.02, { fadeIn: 0.003, fadeOut: 0.45, verb: 0.5, pan: i % 2 ? 0.5 : -0.5 });
        n(t, 'timpani', 38, 0.09 + i * 0.022, { fadeIn: 0.004, fadeOut: 0.4, verb: 0.6 });
      });
      pad('string_ensemble_1', [62, 63, 68], 2.0, 4.15, 0.24, 1.4);
      n(4.05, 'timpani', 33, 0.5, { fadeIn: 0.003, fadeOut: 1.8, verb: 0.95 });
      const fall = [86, 81, 77, 74, 69, 65, 62, 57, 53, 50, 45];
      const gaps = [0.26, 0.24, 0.22, 0.2, 0.18, 0.16, 0.15, 0.14, 0.13, 0.12];
      let t = 4.4;
      fall.forEach((m, i) => {
        n(t, 'orchestral_harp', m, 0.4 - i * 0.012, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.8, echo: 0.3, pan: 0.35 - i * 0.08 });
        t += gaps[i] ?? 0;
      });
      long('contrabass', 26, 4.4, 12.4, 0.5, { fadeIn: 0.8, verb: 0.6 });
      pad('string_ensemble_1', [50, 53, 57], 4.9, 8.2, 0.24);
      pad('voice_oohs', [50, 57, 62], 8.0, 12.4, 0.29, 1.0);
      cel(86, 6.6, 0.12, 0);
      cel(93, 7.4, 0.1, 0);
      harp([[69, 8.9, true], [74, 10.1, true]], 0.36, 0);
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
