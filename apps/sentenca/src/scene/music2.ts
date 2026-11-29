// A MÚSICA DO CAPÍTULO 2, «O CONTRAPESO» (pedido do Pedro: o capítulo 2 tem a música dele; DESIGN.md §116).
// O capítulo do PESO: mais fundo no dado, mais baixo, mais pesado. A do capítulo 1 (audio.ts, Lá menor, acordes de 16 s, harpa e celesta) é
// a borda, ainda com luz; esta é Ré menor, mais grave e mais lenta (acordes de 20 s), e a cor muda de instrumento:
//  - o PÊNDULO: o pizzicato grave das cordas, fundamental e quinta, devagar, como um contrapeso balançando na corrente; ele não para nunca
//    durante a frase (é o relógio do capítulo);
//  - o CHÃO: o contrabaixo, notas longas;
//  - o AR: o coro "oohs" e as cordas, baixos e abertos;
//  - o PESO que canta: o FAGOTE, um tema curto que sobe e volta para onde estava (lá, ré, mi, FÁ... mi, ré): o que se põe na balança e ela
//    devolve igual; a TROMPA responde de longe, com reverberação, numa nota só;
//  - de vez em quando, o tímpano como um passo pesado, um sino tubular muito baixo, como ferro batendo longe, e a harpa, poucas notas, grave.
// A progressão: Ré menor, Sol menor, Mi bemol maior (o 2º grau abaixado, frígio: é o que dá o peso), Lá maior (que pede volta para o Ré).
// Tudo é gerado como uma LISTA de notas por frase (`phrase2`): o jogo agenda as notas aos poucos (audio.ts) e a faixa de demonstração usa a
// mesma lista (src/scene/audioRender.ts, operação 'note').

export interface Note2 {
  t: number; // segundos desde o começo da frase
  inst: string;
  midi: number;
  vol: number;
  o: { fadeIn?: number; hold?: number; fadeOut?: number; verb?: number; echo?: number; pan?: number };
}

interface Chord2 {
  root: number; // o contrabaixo
  fifth: number; // o pêndulo alterna fundamental e esta
  pad: number[];
  scale: number[]; // a harpa
}
export const PROG2: Chord2[] = [
  { root: 38, fifth: 45, pad: [50, 53, 57], scale: [50, 53, 55, 57, 60, 62] }, // Ré menor
  { root: 43, fifth: 50, pad: [50, 55, 58], scale: [50, 53, 55, 58, 62, 65] }, // Sol menor
  { root: 39, fifth: 46, pad: [51, 55, 58], scale: [51, 55, 58, 60, 63, 67] }, // Mi bemol maior
  { root: 33, fifth: 40, pad: [49, 52, 57], scale: [49, 52, 57, 61, 64, 69] }, // Lá maior (o dó sustenido puxa de volta)
];
export const CHORD2 = 20;

// o tema do fagote: lá, ré, mi, fá (segura), mi, ré (segura) — sobe e volta igual
const THEME: [number, number][] = [
  [45, 1.3],
  [50, 1.3],
  [52, 1.3],
  [53, 3.2],
  [52, 1.5],
  [50, 3.6],
];
// a 2ª vez, num acorde de Mi bemol: o fá sobe ao sol e cai no fá (o peso pende)
const THEME_B: [number, number][] = [
  [46, 1.3],
  [51, 1.3],
  [53, 1.3],
  [55, 3.0],
  [53, 1.4],
  [51, 3.8],
];

// `cycles`: voltas da progressão (cada uma 80 s); `rnd`: o acaso (no jogo, Math.random; na demonstração, uma semente)
export function phrase2(cycles: number, rnd: () => number = Math.random): { notes: Note2[]; len: number } {
  const out: Note2[] = [];
  const r = (a: number, b: number) => a + (b - a) * rnd();
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const n = (t: number, inst: string, midi: number, vol: number, o: Note2['o'] = {}) => out.push({ t, inst, midi, vol, o });
  const chords = cycles * PROG2.length;
  for (let i = 0; i < chords; i++) {
    const c = PROG2[i % PROG2.length];
    const t0 = i * CHORD2;
    // o chão: o contrabaixo renovado a cada ~2,8 s, com a quinta embaixo de vez em quando
    for (let k = 0; k * 2.8 < CHORD2; k++) n(t0 + k * 2.8, 'contrabass', c.root, 0.8, { fadeIn: 0.6, fadeOut: 0.8, verb: 0.45 });
    // o pêndulo: fundamental e quinta, a cada 2,5 s, a 2ª batida mais fraca (o balanço volta)
    for (let k = 0; k * 2.5 < CHORD2; k++) n(t0 + k * 2.5 + 0.05, 'pizzicato_strings', k % 2 === 0 ? c.root + 12 : c.fifth, k % 2 === 0 ? 0.42 : 0.3, { verb: 0.55, pan: k % 2 === 0 ? -0.25 : 0.25 });
    // o ar: coro num acorde, cordas no seguinte, entradas escalonadas
    const pad = i % 2 === 0 ? 'voice_oohs' : 'string_ensemble_1';
    c.pad.forEach((m, j) => {
      for (let k = 0; j * 0.9 + k * 2.6 < CHORD2 + 1.5; k++) n(t0 + j * 0.9 + k * 2.6, pad, m, 0.42, { fadeIn: 1.2, fadeOut: 1.4, verb: 0.85, pan: (j - 1) * 0.4 });
    });
    // o tema: no Ré menor das voltas (o 1º acorde), e a variação no Mi bemol da 2ª volta em diante
    if (i % 4 === 0 || (i % 4 === 2 && i >= 4)) {
      const th = i % 4 === 0 ? THEME : THEME_B;
      let tt = t0 + 3.5;
      for (const [m, d] of th) {
        n(tt, 'bassoon', m, 0.55, { fadeIn: 0.12, hold: Math.max(0.2, d - 0.35), fadeOut: 0.6, verb: 0.6 });
        tt += d;
      }
    }
    // a trompa responde de longe (no Sol menor e no Lá maior): uma nota, crescendo e sumindo
    if (i % 4 === 1 || i % 4 === 3) n(t0 + r(6, 9), 'french_horn', i % 4 === 1 ? 58 : 61, 0.32, { fadeIn: 1.4, hold: 0.8, fadeOut: 1.6, verb: 1.0, echo: 0.25, pan: r(-0.6, 0.6) });
    // o passo pesado: o tímpano no começo de cada volta e, às vezes, no meio
    if (i % 4 === 0) n(t0, 'timpani', 38, 0.32, { fadeOut: 1.0, verb: 0.9 });
    if (rnd() < 0.35) n(t0 + 10, 'timpani', pick([36, 38]), 0.2, { fadeOut: 0.9, verb: 0.9 });
    // a harpa: poucas notas, graves, descendo
    if (rnd() < 0.6) {
      const k0 = 12 + r(0, 4);
      const sc = [...c.scale].reverse();
      const cnt = 3 + Math.floor(rnd() * 2);
      for (let j = 0; j < cnt; j++) n(t0 + k0 + j * r(0.9, 1.3), 'orchestral_harp', sc[j + Math.floor(rnd() * 2)], 0.38, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.75, echo: 0.3, pan: r(-0.4, 0.4) });
    }
    // ferro batendo longe: um sino tubular grave, raro
    if (i % 4 === 2 && rnd() < 0.7) n(t0 + r(4, 14), 'tubular_bells', pick([60, 62]), 0.12, { fadeIn: 0.01, fadeOut: 2.5, verb: 1.0, echo: 0.4, pan: r(-0.7, 0.7) });
  }
  // a coda: o Ré menor, o pêndulo desacelerando (cada batida mais longe da outra) e o fagote fechando no ré
  const tc = chords * CHORD2;
  const c = PROG2[0];
  for (let k = 0; k < 5; k++) n(tc + k * 2.8, 'contrabass', c.root, 0.8 * (1 - k * 0.17), { fadeIn: 0.6, fadeOut: 1.0, verb: 0.5 });
  let tp = tc;
  for (let k = 0; k < 6; k++) {
    n(tc + (tp - tc), 'pizzicato_strings', k % 2 === 0 ? c.root + 12 : c.fifth, 0.38 * (1 - k * 0.13), { verb: 0.6, pan: k % 2 === 0 ? -0.25 : 0.25 });
    tp += 2.5 + k * 0.6;
  }
  c.pad.forEach((m, j) => {
    for (let k = 0; k < 3; k++) n(tc + j * 0.9 + k * 2.6, 'voice_oohs', m, 0.42 * (1 - k * 0.3), { fadeIn: 1.2, fadeOut: 1.6, verb: 0.9, pan: (j - 1) * 0.4 });
  });
  n(tc + 3, 'bassoon', 52, 0.45, { fadeIn: 0.12, hold: 1.0, fadeOut: 0.6, verb: 0.6 });
  n(tc + 4.6, 'bassoon', 50, 0.45, { fadeIn: 0.12, hold: 3.0, fadeOut: 1.4, verb: 0.7 });
  return { notes: out.sort((a, b) => a.t - b.t), len: tc + 14 };
}
