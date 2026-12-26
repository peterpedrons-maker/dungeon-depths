// A MÚSICA DO CAPÍTULO 5, «Degrau por Degrau» (pedido do Pedro; docs/cap5/som.md, «A música do capítulo»).
// O capítulo desce por dentro do corpo e da água, com o abismo no meio, e a face é a de DESLIZAR (e a palavra dela, ENTÃO: uma coisa leva à outra). Mais uma
// quinta abaixo (Lá menor, Ré, Sol, Dó): FÁ MENOR. A peça inteira é UMA DESCIDA:
//  - o CHÃO: o contrabaixo desce a escala de Fá menor inteira, um degrau por acorde, sem nunca subir: fá, mi bemol, ré bemol, dó... (o abismo)... si
//    bemol, lá bemol, sol... e o FÁ, uma oitava abaixo de onde começou. É lá que ela acaba;
//  - o TEMA do jogo (dó, fá, sol, LÁ BEMOL... sol, fá) é dito inteiro uma vez só, no começo. Depois só o FIM dele, três notas que caem, escorregando um degrau a
//    cada acorde, junto com o chão, até a última cair em casa;
//  - quem canta: em cima do abismo a FLAUTA no grave, quase só ar, fria; embaixo dele o VIOLONCELO, o corpo. No fim ele diz o tema inteiro, sozinho, no fundo;
//  - o ENTÃO: antes de cada canto a HARPA escorrega, cada nota mais perto da outra, e é a última dela que solta a voz seguinte;
//  - o ABISMO, no meio: o chão acaba. A harpa cai de ponta a ponta e some longe; ficam uma nota de cordas muito fina (o dó da borda, que atravessa), a garrafa
//    soprada (o ar que sobe) e o tímpano em dois toques surdos, o coração. Até o contrabaixo achar o chão, mais embaixo;
//  - o fim é de verdade: o mi natural, que só aparece no acorde antes do último, puxa para o fá; ele chega, o tímpano o assenta, e acabou.
// Só instrumentos que o jogo já carrega. Uma frase = UMA descida (não se repete por dentro). Uma LISTA de notas, como a dos capítulos 2 a 4.
// (HISTORIA.md E2: sem voz humana no canto, sem o cravo nem a pergunta do Escrivão: a música não diz nada sobre ele)
import type { Note2 } from './music2';

export const CHORD5 = 14;

interface Passo5 {
  chao: number | null; // o contrabaixo (null = o abismo)
  pad: number[];
  vira?: number[]; // o acorde da segunda metade
  corre: number[]; // a harpa que escorrega
  cai: [number, number, number] | null; // o fim do tema, neste degrau
}
export const DESCIDA5: Passo5[] = [
  { chao: 41, pad: [53, 56, 60], corre: [], cai: null }, // Fá menor (o tema inteiro)
  { chao: 39, pad: [55, 58, 63], corre: [82, 79, 75, 70, 67], cai: [67, 65, 63] }, // Mi bemol
  { chao: 37, pad: [53, 56, 60], corre: [84, 80, 77, 72, 68, 65], cai: [65, 63, 61] }, // Ré bemol (o acorde do começo, com o chão mais embaixo)
  { chao: 36, pad: [55, 60, 65], vira: [55, 60, 63], corre: [79, 75, 72, 67], cai: [63, 61, 60] }, // Dó menor: a borda
  { chao: null, pad: [], corre: [84, 82, 80, 79, 77, 75, 73, 72, 70, 68, 67, 65, 63, 61, 60, 58, 56, 55, 53], cai: null }, // o abismo
  { chao: 34, pad: [53, 58, 61], corre: [77, 73, 70, 65, 61], cai: [61, 60, 58] }, // Si bemol menor: o chão, mais embaixo
  { chao: 32, pad: [51, 56, 60], corre: [80, 75, 72, 68, 63, 60], cai: [60, 58, 56] }, // Lá bemol: o fogo de quem está lá embaixo
  { chao: 31, pad: [53, 58, 61], vira: [52, 55, 60], corre: [73, 70, 67, 61], cai: [58, 56, 55] }, // Sol, e o Dó maior por cima dele (o mi natural)
];

export function phrase5(rnd: () => number = Math.random): { notes: Note2[]; len: number } {
  const out: Note2[] = [];
  const r = (a: number, b: number) => a + (b - a) * rnd();
  const n = (t: number, inst: string, midi: number, vol: number, o: Note2['o'] = {}) => out.push({ t, inst, midi, vol, o });
  const canta = (t: number, inst: string, notas: [number, number][], vol: number, o: Note2['o']) => {
    let tt = t;
    for (const [m, d] of notas) {
      n(tt, inst, m, vol, { fadeIn: 0.16, hold: Math.max(0.2, d - 0.5), fadeOut: 0.75, ...o });
      tt += d;
    }
  };
  // um acorde sustentado de `a` a `b` (as gravações têm ~3 s: renovado e cruzado)
  const colchao = (inst: string, ms: number[], a: number, b: number, vol: number) =>
    ms.forEach((m, j) => {
      for (let t = a + j * 0.9; t < b; t += 2.6) n(t, inst, m, vol, { fadeIn: 1.35, fadeOut: 1.5, verb: 0.85, pan: (j - 1) * 0.42 });
    });
  // o coração: dois toques surdos, o segundo mais fraco
  const coracao = (t: number, vol: number) => {
    n(t, 'timpani', 41, vol, { fadeIn: 0.006, fadeOut: 0.6, verb: 0.55 });
    n(t + 0.36, 'timpani', 41, vol * 0.6, { fadeIn: 0.006, fadeOut: 0.6, verb: 0.55 });
  };
  // a harpa que escorrega: cada nota mais perto da outra; devolve quando a última soa
  const escorrega = (t: number, notas: number[], d0: number, d1: number, v0: number, v1: number, pan: number) => {
    let tt = t;
    notas.forEach((m, i) => {
      const u = notas.length > 1 ? i / (notas.length - 1) : 0;
      n(tt, 'orchestral_harp', m, v0 + (v1 - v0) * u, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.6 + 0.3 * u, echo: 0.18, pan: pan * (1 - 2 * u) });
      if (i < notas.length - 1) tt += d0 + (d1 - d0) * u;
    });
    return tt;
  };
  DESCIDA5.forEach((c, i) => {
    const t0 = i * CHORD5;
    const lado = i % 2 ? 0.35 : -0.35;
    const fundo = i > 4; // (embaixo do abismo)
    if (c.chao === null) {
      // ── O ABISMO ──
      escorrega(t0 + 0.6, c.corre, 0.2, 0.085, 0.4, 0.07, 0.6);
      for (let k = 0; k < 5; k++) n(t0 + 0.4 + k * 2.6, 'string_ensemble_1', 72, 0.22, { fadeIn: 1.35, fadeOut: 1.5, verb: 1, pan: 0.25 });
      n(t0 + 4.4, 'blown_bottle', 65, 0.24, { fadeIn: 1.1, hold: 0.5, fadeOut: 1.1, verb: 1, echo: 0.2, pan: -0.4 });
      n(t0 + 8.6, 'blown_bottle', 60, 0.22, { fadeIn: 1.1, hold: 0.5, fadeOut: 1.1, verb: 1, echo: 0.2, pan: 0.4 });
      coracao(t0 + 3.6, 0.26);
      coracao(t0 + 7.2, 0.3);
      coracao(t0 + 10.8, 0.34);
      return;
    }
    // o chão: renovado a cada ~3 s; embaixo do abismo o violoncelo o dobra uma oitava acima (para ele não sumir numa caixa de som pequena)
    for (let k = 0; k * 2.8 < CHORD5 - 0.6; k++) {
      n(t0 + k * 2.8, 'contrabass', c.chao, c.chao === 41 ? 0.54 : fundo ? 0.68 : 0.56, { fadeIn: 0.7, fadeOut: 0.9, verb: 0.45 });
      if (fundo) n(t0 + k * 2.8 + 0.1, 'cello', c.chao + 12, 0.2, { fadeIn: 0.9, fadeOut: 1, verb: 0.5 });
    }
    if (i === 5) n(t0, 'timpani', 34, 0.3, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9 }); // (o pé acha o chão)
    else if (i !== 0) coracao(t0 + 0.15, 0.12);
    // o ar: em cima as cordas; embaixo o coro de boca fechada, mais perto
    const quem = fundo ? 'voice_oohs' : 'string_ensemble_1';
    const vp = fundo ? 0.36 : 0.33;
    if (c.vira) {
      const ponto = i === 3 ? 7.4 : 7.8;
      colchao(quem, c.pad, t0, t0 + ponto - 1.6, vp);
      colchao(quem, c.vira, t0 + ponto, t0 + CHORD5 - 1.4, vp);
    } else colchao(quem, c.pad, t0, t0 + CHORD5 - 1.2, vp);
    if (i === 0) {
      canta(t0 + 2.4, 'flute', [[60, 1.4], [65, 1.4], [67, 1.4], [68, 3], [67, 1.5], [65, 3]], 0.58, { verb: 0.75, echo: 0.18, pan: -0.25 });
      return;
    }
    // o ENTÃO: a harpa escorrega, e a última nota dela solta a voz
    const fim = escorrega(t0 + 1.4, c.corre, 0.52, 0.2, 0.36, 0.26, lado);
    const [a, b, d] = c.cai!;
    if (!fundo) canta(fim + 0.35, 'flute', [[a, 1.7], [b, 1.6], [d, 3]], [0, 0.56, 0.52, 0.42][i], { verb: 0.8, echo: 0.2, pan: -lado * 0.7 });
    else canta(fim + 0.35, 'cello', [[a, 1.9], [b, 1.8], [d, 3]], 0.5, { verb: 0.55, echo: 0.08, pan: -lado * 0.5 });
    // uma gota: a última nota do canto, muito em cima, um tempo depois (na borda, nenhuma: o que vem é a queda)
    if (i !== 3) n(t0 + r(10.6, 12), 'celesta', d + (d < 60 ? 36 : 24), 0.13, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.9, echo: 0.45, pan: r(-0.6, 0.6) });
    // (o Lá bemol: a harpa grave e morna, como brasa)
    if (i === 6) [56, 60, 63, 68].forEach((m, j) => n(t0 + 9.4 + j * 0.75, 'orchestral_harp', m, 0.26 - j * 0.02, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.65, pan: -0.2 + j * 0.13 }));
  });
  // ── O FUNDO: o fá, uma oitava abaixo do começo. O violoncelo diz o tema inteiro, sozinho, lá embaixo; e a última nota é o chão ──
  const tc = DESCIDA5.length * CHORD5;
  n(tc, 'timpani', 41, 0.24, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9 });
  for (let k = 0; k < 6; k++) n(tc + k * 2.8, 'contrabass', 29, 0.78 * (1 - k * 0.09), { fadeIn: k ? 0.7 : 0.25, fadeOut: 0.95, verb: 0.5 });
  for (let k = 0; k < 5; k++) n(tc + k * 2.8 + 0.1, 'cello', 41, 0.2 * (1 - k * 0.12), { fadeIn: 0.8, fadeOut: 1, verb: 0.5 });
  colchao('voice_oohs', [53, 56, 60], tc, tc + 6.5, 0.3);
  canta(tc + 2.2, 'cello', [[48, 1.5], [53, 1.5], [55, 1.5], [56, 2.8], [55, 1.7], [53, 3]], 0.56, { verb: 0.55, echo: 0.06, pan: 0.1 });
  // o fim: o fá e o dó, sem mais nada (nem a terça); a harpa, e o tímpano que o assenta
  const tf = tc + 14.6;
  n(tf, 'timpani', 41, 0.2, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9 });
  [41, 48, 53].forEach((m, j) => n(tf + 0.02 + j * 0.05, 'cello', m, 0.4, { fadeIn: 0.12, hold: 0.8, fadeOut: 1.9, verb: 0.75, pan: (j - 1) * 0.2 }));
  n(tf, 'orchestral_harp', 53, 0.34, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.8 });
  n(tf + 0.5, 'orchestral_harp', 65, 0.2, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.9, pan: 0.2 });
  return { notes: out.sort((a, b) => a.t - b.t), len: tf + 7.5 };
}
