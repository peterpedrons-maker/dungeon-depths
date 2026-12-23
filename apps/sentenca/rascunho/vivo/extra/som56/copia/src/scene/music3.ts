// A MÚSICA DO CAPÍTULO 3, «De Novo» (pedido do Pedro: o capítulo 3 tem a música dele; DESIGN.md §242).
// O capítulo do ECO: o que se faz volta, de longe, um pouco depois e um pouco diferente. A do capítulo 1 (audio.ts) é Lá menor; a do 2
// (music2.ts), Ré menor, uma quinta abaixo; esta desce mais uma quinta, SOL MENOR (cada capítulo uma quinta mais fundo na Casa). O tema é o
// mesmo do jogo (lá, ré, mi, FÁ... mi, ré; aqui ré, sol, lá, SI BEMOL... lá, sol), e a cor muda de instrumento:
//  - o RELÓGIO: a MARIMBA (madeira batida, as contas do ábaco do Contador), uma figura de três toques num compasso de seis casas
//    (x x . x . .); e a CÓPIA dela, do outro lado, mais baixa e com mais sala, que sai de passo UMA CASA POR ACORDE (como a «Clapping Music»
//    de Steve Reich): no 1º acorde as duas batem juntas, no 2º o eco vem uma casa atrasado, no 3º duas... e no 7º (a volta seguinte) elas
//    se encontram de novo. Seis acordes, seis casas: o dado;
//  - a VOZ: o CLARINETE canta o tema e o ECO dele responde de longe, um compasso depois (4,2 s), as mesmas notas, mais fraco e do outro lado;
//    na 2ª vez (no Si bemol) o eco volta DIFERENTE: a última nota cai no fá em vez de voltar ao sol (o boato muda a frase ao passar). Na volta
//    seguinte é o clarinete que já canta a frase mudada, e o eco que devolve a de antes: o que volta nunca é o que foi;
//  - a TESTEMUNHA: no Dó menor a flauta, lá longe, começa o tema e para no meio (sol, dó, ré, mi bemol...), e o eco repete só o começo;
//  - os ECOS MUDOS: pontos de celesta, cada um com a sua sombra um instante depois, mais fraca e do outro lado;
//  - o chão (o contrabaixo) e o ar (o coro «oohs» e as cordas, num acorde cada), como nos outros capítulos.
// A progressão (seis acordes de 16,8 s, uma volta de ~101 s): Sol menor, Mi bemol, Si bemol, Fá, Dó menor, Ré maior (que puxa de volta).
// Tudo é uma LISTA de notas por frase (como a do capítulo 2): o jogo agenda as notas aos poucos (audio.ts) e a faixa de demonstração usa a
// mesma lista (src/scene/audioRender.ts).
import type { Note2 } from './music2';

const SLOT = 0.7; // uma casa
const BAR = 6 * SLOT; // o compasso de seis casas (4,2 s)
export const CHORD3 = 4 * BAR; // 16,8 s
const HITS = [0, 1, 3]; // a figura da marimba: x x . x . .

interface Chord3 {
  root: number; // o contrabaixo
  pad: number[];
  fig: [number, number, number]; // as três notas da marimba
}
export const PROG3: Chord3[] = [
  { root: 43, pad: [55, 58, 62], fig: [62, 67, 70] }, // Sol menor
  { root: 39, pad: [55, 58, 63], fig: [63, 67, 70] }, // Mi bemol maior
  { root: 34, pad: [53, 58, 62], fig: [62, 65, 70] }, // Si bemol maior
  { root: 41, pad: [53, 57, 60], fig: [60, 65, 69] }, // Fá maior
  { root: 36, pad: [55, 60, 63], fig: [60, 63, 67] }, // Dó menor
  { root: 38, pad: [54, 57, 62], fig: [62, 66, 69] }, // Ré maior (o fá sustenido puxa de volta para o sol)
];

// o tema (nota, casas): ré, sol, lá, SI BEMOL (segura), lá, sol (segura)
const THEME: [number, number][] = [
  [62, 2],
  [67, 2],
  [69, 2],
  [70, 5],
  [69, 2],
  [67, 6],
];
// a frase mudada: a última nota cai no fá
const CHANGED: [number, number][] = [...THEME.slice(0, 5), [65, 6]];

// `cycles`: voltas da progressão (cada uma ~101 s); `rnd`: o acaso (no jogo, Math.random; na demonstração, uma semente)
export function phrase3(cycles: number, rnd: () => number = Math.random): { notes: Note2[]; len: number } {
  const out: Note2[] = [];
  const r = (a: number, b: number) => a + (b - a) * rnd();
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const n = (t: number, inst: string, midi: number, vol: number, o: Note2['o'] = {}) => out.push({ t, inst, midi, vol, o });
  // o clarinete (ou o eco dele): cada nota segura as casas dela
  const sing = (t: number, notes: [number, number][], vol: number, o: Note2['o'], inst = 'clarinet') => {
    let tt = t;
    for (const [m, d] of notes) {
      n(tt, inst, m, vol, { fadeIn: 0.1, hold: Math.max(0.2, d * SLOT - 0.4), fadeOut: 0.55, ...o });
      tt += d * SLOT;
    }
  };
  const LEAD = { verb: 0.55, pan: -0.25 };
  const FAR = { verb: 1.0, echo: 0.3, pan: 0.5 };
  const chords = cycles * PROG3.length;
  for (let i = 0; i < chords; i++) {
    const c = PROG3[i % PROG3.length];
    const ci = i % PROG3.length;
    const round = Math.floor(i / PROG3.length);
    const t0 = i * CHORD3;
    // o chão: o contrabaixo renovado a cada ~2,8 s
    for (let k = 0; k * 2.8 < CHORD3; k++) n(t0 + k * 2.8, 'contrabass', c.root, 0.72, { fadeIn: 0.6, fadeOut: 0.8, verb: 0.45 });
    // o ar: coro num acorde, cordas no seguinte, entradas escalonadas
    const pad = i % 2 === 0 ? 'voice_oohs' : 'string_ensemble_1';
    c.pad.forEach((m, j) => {
      for (let k = 0; j * 0.8 + k * 2.6 < CHORD3 + 1.5; k++) n(t0 + j * 0.8 + k * 2.6, pad, m, 0.36, { fadeIn: 1.2, fadeOut: 1.4, verb: 0.85, pan: (j - 1) * 0.4 });
    });
    // o relógio: a marimba e a cópia dela, que sai de passo uma casa por acorde (e volta ao passo depois de seis)
    const lag = ci;
    for (let b = 0; b < 4; b++) {
      HITS.forEach((h, j) => {
        const acc = h === 0 ? 1.15 : 1;
        n(t0 + b * BAR + h * SLOT, 'marimba', c.fig[j], 0.3 * acc, { fadeIn: 0.003, fadeOut: 0.5, verb: 0.5, pan: -0.3 });
        // (no passo, a cópia bate junto e quase some dentro da primeira)
        n(t0 + b * BAR + ((h + lag) % 6) * SLOT, 'marimba', c.fig[j], (lag === 0 ? 0.1 : 0.18) * acc, { fadeIn: 0.003, fadeOut: 0.6, verb: 0.9, echo: 0.2, pan: 0.45 });
      });
    }
    // a voz e o eco: no Sol menor e no Si bemol de cada volta
    if (ci === 0 || ci === 2) {
      // (o que vai e o que volta: na 1ª volta o eco devolve igual no Sol menor e muda a frase no Si bemol; na seguinte o clarinete já canta
      // a mudada e o eco devolve a de antes)
      const odd = round % 2 === 1;
      const lead = odd ? CHANGED : THEME;
      const back = odd || ci === 0 ? THEME : CHANGED;
      sing(t0 + 2 * SLOT, lead, 0.5, LEAD);
      sing(t0 + 2 * SLOT + BAR, back, 0.24, FAR);
    }
    // a testemunha: no Dó menor, a flauta lá longe começa o tema e para no meio; o eco repete só o começo
    if (ci === 4) {
      sing(t0 + 3 * SLOT, [[67, 2], [72, 2], [74, 2], [75, 5]], 0.26, { verb: 0.95, echo: 0.35, pan: 0.35 }, 'flute');
      sing(t0 + 3 * SLOT + BAR, [[67, 2], [72, 3]], 0.16, { verb: 1.0, echo: 0.3, pan: -0.5 }, 'clarinet');
    }
    // os ecos mudos: pontos de celesta, cada um com a sua sombra
    if (ci % 2 === 1) {
      const cnt = 2 + Math.floor(rnd() * 2);
      for (let j = 0; j < cnt; j++) {
        const at = t0 + r(2, CHORD3 - 3);
        const m = pick(c.pad) + 24;
        const p = r(-0.6, 0.6);
        n(at, 'celesta', m, 0.15, { fadeIn: 0.005, fadeOut: 0.8, verb: 0.85, echo: 0.3, pan: p });
        n(at + SLOT, 'celesta', m, 0.07, { fadeIn: 0.005, fadeOut: 0.8, verb: 1.0, echo: 0.3, pan: -p });
      }
    }
    // o passo do relógio: o tímpano no começo de cada volta e no Ré maior (a volta pedindo para fechar)
    if (ci === 0) n(t0, 'timpani', 43, 0.26, { fadeOut: 1.0, verb: 0.9 });
    if (ci === 5) n(t0, 'timpani', 38, 0.22, { fadeOut: 1.0, verb: 0.9 });
  }
  // a coda: o Sol menor; a marimba conta mais três compassos, cada um mais fraco, e a cópia vai ficando para trás; o clarinete diz só «ré, sol»
  // e o eco devolve duas vezes, cada vez mais longe
  const tc = chords * CHORD3;
  const c = PROG3[0];
  for (let k = 0; k < 5; k++) n(tc + k * 2.8, 'contrabass', c.root, 0.72 * (1 - k * 0.17), { fadeIn: 0.6, fadeOut: 1.0, verb: 0.5 });
  c.pad.forEach((m, j) => {
    for (let k = 0; k < 3; k++) n(tc + j * 0.8 + k * 2.6, 'voice_oohs', m, 0.36 * (1 - k * 0.3), { fadeIn: 1.2, fadeOut: 1.6, verb: 0.9, pan: (j - 1) * 0.4 });
  });
  for (let b = 0; b < 3; b++) {
    const k = 1 - b * 0.3;
    HITS.forEach((h, j) => {
      n(tc + b * BAR + h * SLOT, 'marimba', c.fig[j], 0.28 * k, { fadeIn: 0.003, fadeOut: 0.5, verb: 0.55, pan: -0.3 });
      n(tc + b * BAR + (h + b + 1) * SLOT, 'marimba', c.fig[j], 0.16 * k, { fadeIn: 0.003, fadeOut: 0.6, verb: 0.95, echo: 0.25, pan: 0.45 });
    });
  }
  sing(tc + 2.8, [[62, 2], [67, 5]], 0.42, LEAD);
  sing(tc + 2.8 + BAR * 0.75, [[62, 2], [67, 5]], 0.2, FAR);
  sing(tc + 2.8 + BAR * 1.5, [[62, 2], [67, 4]], 0.1, { verb: 1.0, echo: 0.35, pan: -0.6 });
  return { notes: out.sort((a, b) => a.t - b.t), len: tc + 14 };
}
