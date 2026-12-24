// A MÚSICA DO CAPÍTULO 4, «Água na Pedra» (pedido do Pedro: o capítulo 4 tem a música dele; DESIGN.md §242).
// O começo da 2ª metade do mundo: o templo antigo engolido pela rocha, a água escorrendo, o líquen frio, o fogo como a única luz quente; e a
// face da TROCA (a coisa troca de lugar levando o que é dela). Mais antiga, mais funda e mais lenta que as de cima: DÓ MENOR, mais uma quinta
// abaixo (Lá menor no capítulo 1, Ré menor no 2, Sol menor no 3), com o lá natural do modo dórico no acorde de Fá (o modo antigo; e o «fogo»
// da progressão), e sem a sensível (o Sol é menor: nada puxa de volta com pressa). Acordes de 18 s, seis por volta (~108 s):
// Dó menor, Lá bemol, Fá maior, Dó menor, Si bemol, Sol menor (suspenso, o dó que cai no si bemol).
//  - a TROCA: o CORNE-INGLÊS canta o tema do jogo (sol, dó, ré, MI BEMOL... ré, dó) em cima e à esquerda, e o VIOLONCELO, embaixo e à
//    direita, uma linha que sobe e volta com ele (mi bemol, fá, SOL, fá, mi bemol). No 2º Dó menor da volta os dois TROCAM DE LUGAR, cada um
//    levando o que é seu: o corne-inglês desce uma oitava e vai para a direita com o tema dele; o violoncelo sobe uma oitava e vai para a
//    esquerda com a linha dele; agora ele canta por cima. (Contraponto inversível: as décimas e as décimas terceiras viram sextas e terças;
//    nada soa errado de nenhum dos dois jeitos.) Um tímpano grave e um sino muito longe marcam o instante da troca, como a pedra que mudou de
//    lugar. Na volta seguinte eles começam onde ficaram e trocam de volta;
//  - a ÁGUA: a harpa no agudo, uma nota de cada vez e sem pulso, como gotas que caem quando caem, com muito eco;
//  - o LÍQUEN: o VIBRAFONE, frio, duas notas longas por acorde (uma nona, uma quarta), entrando devagar;
//  - o FOGO: no Fá maior (o lá natural) a harpa sobe grave e morna, como brasa;
//  - o chão: o contrabaixo bem grave; o templo: o coro «aahs» em quinta aberta nos Dó menor, as cordas nos outros; de vez em quando a garrafa
//    soprada, o ar da caverna.
// Como a do capítulo 2: uma LISTA de notas por frase (audio.ts agenda; a faixa de demonstração usa a mesma lista).
import type { Note2 } from './music2';

export const CHORD4 = 18;

interface Chord4 {
  root: number; // o contrabaixo
  pad: number[];
  sus?: [number, number]; // (o Sol suspenso: esta nota do acorde vira a outra na metade)
  vib: number[]; // as notas frias do vibrafone (duas por acorde)
  drops: number[]; // as gotas da harpa (até o ré 6: a gravação mais aguda da harpa é o dó 6)
}
export const PROG4: Chord4[] = [
  { root: 36, pad: [48, 55, 63], vib: [62, 67], drops: [72, 75, 79, 84, 86] }, // Dó menor (a quinta aberta embaixo, a terça em cima)
  { root: 32, pad: [51, 56, 60], vib: [70, 75], drops: [72, 75, 80, 84] }, // Lá bemol
  { root: 29, pad: [53, 57, 60], vib: [67, 72], drops: [72, 77, 81, 84] }, // Fá maior (o lá natural: o modo dórico)
  { root: 36, pad: [48, 55, 63], vib: [65, 70], drops: [72, 75, 79, 84, 86] }, // Dó menor (a troca)
  { root: 34, pad: [50, 53, 58], vib: [65, 72], drops: [74, 77, 82, 86] }, // Si bemol
  { root: 31, pad: [50, 55, 60], sus: [60, 58], vib: [62, 69], drops: [74, 79, 82, 86] }, // Sol menor, suspenso
];

// o tema (nota, duração em s) no corne-inglês, e a linha do violoncelo por baixo (as mesmas entradas; a 1ª nota dele segura duas do tema)
const THEME: [number, number][] = [
  [67, 1.4],
  [72, 1.4],
  [74, 1.4],
  [75, 3.4],
  [74, 1.6],
  [72, 3.8],
];
const LINE: [number, number][] = [
  [51, 2.8],
  [53, 1.4],
  [55, 3.4],
  [53, 1.6],
  [51, 3.8],
];

// `cycles`: voltas da progressão (cada uma 108 s); `rnd`: o acaso (no jogo, Math.random; na demonstração, uma semente)
export function phrase4(cycles: number, rnd: () => number = Math.random): { notes: Note2[]; len: number } {
  const out: Note2[] = [];
  const r = (a: number, b: number) => a + (b - a) * rnd();
  const n = (t: number, inst: string, midi: number, vol: number, o: Note2['o'] = {}) => out.push({ t, inst, midi, vol, o });
  const sing = (t: number, inst: string, notes: [number, number][], shift: number, vol: number, o: Note2['o']) => {
    let tt = t;
    for (const [m, d] of notes) {
      n(tt, inst, m + shift, vol, { fadeIn: 0.14, hold: Math.max(0.2, d - 0.5), fadeOut: 0.7, ...o });
      tt += d;
    }
  };
  // as gotas: notas soltas, sem pulso, cada uma com o seu lugar no estéreo
  const drip = (t: number, m: number, vol: number) => n(t, 'orchestral_harp', m, vol, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.95, echo: 0.5, pan: r(-0.7, 0.7) });
  const chords = cycles * PROG4.length;
  for (let i = 0; i < chords; i++) {
    const c = PROG4[i % PROG4.length];
    const ci = i % PROG4.length;
    const round = Math.floor(i / PROG4.length);
    const t0 = i * CHORD4;
    // o chão: o contrabaixo, renovado a cada ~3 s
    for (let k = 0; k * 3 < CHORD4; k++) n(t0 + k * 3, 'contrabass', c.root, 0.75, { fadeIn: 0.8, fadeOut: 0.9, verb: 0.5 });
    // o templo: o coro nos Dó menor, as cordas nos outros, entradas escalonadas e lentas
    const pad = c.pad[0] === 48 ? 'choir_aahs' : 'string_ensemble_1';
    c.pad.forEach((m0, j) => {
      for (let k = 0; j * 1.1 + k * 2.6 < CHORD4 + 1.5; k++) {
        const at = j * 1.1 + k * 2.6;
        const m = c.sus && m0 === c.sus[0] && at >= CHORD4 / 2 ? c.sus[1] : m0;
        n(t0 + at, pad, m, 0.42, { fadeIn: 1.4, fadeOut: 1.5, verb: 0.9, pan: (j - 1) * 0.45 });
      }
    });
    // a troca: o tema e a linha nos dois Dó menor da volta; no 2º, cada um no lugar do outro (e na volta seguinte, de volta)
    if (ci === 0 || ci === 3) {
      const swapped = (round + (ci === 3 ? 1 : 0)) % 2 === 1;
      const ts = t0 + 3;
      if (ci === 3) {
        // a pedra que mudou de lugar: o tímpano grave e, muito longe, um sino
        n(t0 + 0.4, 'timpani', 36, 0.26, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.95 });
        n(t0 + 0.5, 'tubular_bells', 60, 0.07, { fadeIn: 0.01, fadeOut: 2.5, verb: 1.0, echo: 0.4, pan: 0 });
      }
      sing(ts, 'english_horn', THEME, swapped ? -12 : 0, 0.56, { verb: 0.65, echo: 0.15, pan: swapped ? 0.4 : -0.4 });
      sing(ts, 'cello', LINE, swapped ? 12 : 0, swapped ? 0.42 : 0.5, { verb: 0.6, echo: 0.1, pan: swapped ? -0.4 : 0.4 });
    }
    // a água: gotas soltas, mais nos acordes sem tema
    const drops = ci === 0 || ci === 3 ? 2 : 3 + Math.floor(rnd() * 2);
    for (let j = 0; j < drops; j++) drip(t0 + r(1, CHORD4 - 1), c.drops[Math.floor(rnd() * c.drops.length)], r(0.18, 0.27));
    // o líquen: duas notas frias, longas, entrando devagar
    const v0 = t0 + r(1.5, 5);
    n(v0, 'vibraphone', c.vib[0], 0.26, { fadeIn: 0.6, fadeOut: 2.0, verb: 0.9, echo: 0.2, pan: r(-0.5, 0.5) });
    n(v0 + r(1.8, 3.2), 'vibraphone', c.vib[1], 0.22, { fadeIn: 0.6, fadeOut: 2.0, verb: 0.9, echo: 0.2, pan: r(-0.5, 0.5) });
    if (ci !== 0 && ci !== 3 && rnd() < 0.5) n(t0 + r(9, 12), 'vibraphone', c.vib[0] + 12, 0.1, { fadeIn: 0.8, fadeOut: 2.0, verb: 1.0, echo: 0.3, pan: r(-0.6, 0.6) });
    // o fogo: no Fá maior a harpa sobe grave e morna, devagar
    if (ci === 2) [53, 57, 60, 65, 69].forEach((m, j) => n(t0 + 5 + j * 0.9, 'orchestral_harp', m, 0.34 - j * 0.02, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.7, echo: 0.2, pan: -0.2 + j * 0.1 }));
    // o ar da caverna: a garrafa soprada, rara, no Lá bemol
    if (ci === 1 && rnd() < 0.6) n(t0 + r(6, 10), 'blown_bottle', 63, 0.1, { fadeIn: 1.0, hold: 0.6, fadeOut: 0.9, verb: 1.0, echo: 0.2, pan: r(-0.6, 0.6) });
    // o passo da pedra: o tímpano no começo de cada volta
    if (ci === 0) n(t0, 'timpani', 36, 0.24, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.9 });
  }
  // a coda: o Dó em quinta aberta (sem terça: o modo antigo), o corne-inglês diz «sol, dó» e o violoncelo responde do outro lado, uma oitava
  // abaixo; uma última gota e o líquen
  const tc = chords * CHORD4;
  for (let k = 0; k < 5; k++) n(tc + k * 3, 'contrabass', 36, 0.75 * (1 - k * 0.17), { fadeIn: 0.8, fadeOut: 1.0, verb: 0.55 });
  [48, 55].forEach((m, j) => {
    for (let k = 0; k < 4; k++) n(tc + j * 1.1 + k * 2.6, 'choir_aahs', m, 0.34 * (1 - k * 0.22), { fadeIn: 1.4, fadeOut: 1.6, verb: 0.95, pan: (j - 0.5) * 0.5 });
  });
  sing(tc + 2, 'english_horn', [[67, 1.4], [72, 3.4]], 0, 0.4, { verb: 0.75, echo: 0.2, pan: -0.3 });
  sing(tc + 6, 'cello', [[55, 1.4], [60, 3.6]], 0, 0.36, { verb: 0.75, echo: 0.15, pan: 0.3 });
  n(tc + 9.5, 'vibraphone', 67, 0.16, { fadeIn: 0.8, fadeOut: 2.2, verb: 1.0, echo: 0.3, pan: 0.2 });
  drip(tc + 11, 84, 0.16);
  return { notes: out.sort((a, b) => a.t - b.t), len: tc + 14 };
}
