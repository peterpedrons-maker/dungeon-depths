// A TRILHA DO TRAILER de «Sentença» (docs/TRAILER_ROTEIRO.md, seção «Áudio»): as CAMADAS gravadas com o próprio motor de som do jogo.
// Roda o jogo em desenvolvimento (Chromium do Playwright), e cada camada é um `__mdd.renderAudio` (src/scene/audioRender.ts: a mesma classe
// Sfx, os mesmos arquivos de public/audio, num OfflineAudioContext), na linha do tempo EXATA do roteiro. O sorteio do motor (os estalos do
// fogo, as rajadas do vento, a reverberação) usa uma semente fixa: rodar de novo dá a mesma faixa.
// Quem mistura e masteriza é tools/trailer_audio.py (que chama este arquivo).
//   node tools/trailer_audio.mjs <pasta de saída>   (sobe um vite na porta 5311 se TRAILER_URL não estiver respondendo)
import { createRequire } from 'module';
import { writeFileSync, mkdirSync } from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
const require = createRequire(new URL('../package.json', import.meta.url));
const { chromium } = require('playwright');
const APP = fileURLToPath(new URL('..', import.meta.url));
const OUT = (process.argv[2] ?? fileURLToPath(new URL('./trailer/out/audio/', import.meta.url))).replace(/\/?$/, '/');
mkdirSync(OUT, { recursive: true });
const URL0 = process.env.TRAILER_URL ?? 'http://127.0.0.1:5311/';

// ── A LINHA DO TEMPO (s), copiada da tabela do roteiro. Se um tempo mudar lá, muda aqui (e tudo que depende dele anda junto) ──
export const T = {
  len: 91.0, // 1:31
  drop: 1.1, // 1 · preto: a gota
  well: 4.0, // 2 · o poço (o vento lá em cima)
  fall: 10.0, // 3 · o dado caindo
  hit: 14.0, // 3→4 · o impacto, no corte seco
  glyphs: [15.2, 16.4, 17.6], // 4 · VOCÊ · CONDENADO · BOATO acendendo
  walk: 19.4, // 5 · os passos no corredor (e a tocha passando)
  wall: 25.0, // 6 · a parede de escrita; a música entra
  burn: 28.0, // 6 · a linha pega fogo (e corre glifo a glifo)
  close: 32.0, // 7 · o glifo queimando de perto
  black1: 35.0, // 8 · «You were sentenced…»
  cuts: [39.0, 40.2, 41.4, 42.6, 43.8], // 9 · porta, balança, corrente, ponte levadiça, braseiros (1,2 s cada)
  book: 45.0, // 10 · o caderno
  learn: 49.0, // 11 · «Learn it.»
  rift: 51.0, // 12 · a fenda: a música some, só o vento
  chalk: 58.0, // 13 · o giz
  counter: 67.0, // 14 · o Contador
  black3: 71.0, // 15 · «Write back.»
  back: 74.0, // 16 · a música volta, forte
  chair: 80.0, // 17 · a cátedra: o acorde longo
  cut: 87.0, // 17→18 · corte para o preto (a linha termina)
  logo: 87.05, // 18 · o baque do dado no logo
};

const r3 = (x) => +x.toFixed(3);
// uma camada = uma lista de operações do renderAudio (com `g` = ganho da camada, para nenhuma estourar o 16 bits)
function layer(g = 1) {
  const ops = [
    [0, 'musicTest', { restNow: 9999 }], // (a música do jogo não toca sozinha: aqui tudo é escrito à mão)
    [0, 'ambient', { calm: false, size: 0.6 }], // (e a Casa não «respira» por sorteio)
  ];
  const L = {
    ops,
    N: (t, inst, midi, vol, o = {}) => ops.push([r3(t), 'note', inst, midi, vol * g, { fadeIn: 0.02, fadeOut: 0.8, verb: 0.6, ...o }]),
    S: (t, name, vol = 1, rate = 1, verb = 0.35, pan = 0) => ops.push([r3(t), 'sample', name, vol * g, rate, verb, pan]),
    P: (t, name, v = 1, key) => ops.push([r3(t), 'play', name, v, key]),
    op: (...o) => ops.push([r3(o[0]), ...o.slice(1)]),
    // uma nota longa feita das notas gravadas, emendadas (cada gravação dura ~3 s); `v1` = volume no fim (crescendo)
    pad: (t0, t1, inst, midi, vol, o = {}, v1 = vol) => {
      for (let t = t0; t < t1 - 0.3; t += 2.2) {
        const k = t1 - t0 > 0 ? (t - t0) / (t1 - t0) : 0;
        L.N(t, inst, midi, vol + (v1 - vol) * k, { fadeOut: 1.4, verb: 0.75, ...o, fadeIn: t === t0 ? (o.fadeIn ?? 1.6) : 1.0 });
      }
    },
  };
  return L;
}

// ── 1. A MÚSICA (as duas do jogo juntas: o Ré menor e o pêndulo do capítulo 2, «O Contrapeso», music2.ts; a harpa, a celesta, o violoncelo e
// as cordas/coro do capítulo 1, audio.ts; o tema lá-ré-mi-FÁ-mi-ré é o mesmo das duas e da tela inicial) ──
const M = layer(0.85);
{
  const { N, S, pad } = M;
  // a progressão do capítulo 2: Ré menor, Sol menor, Mi bemol maior, Lá maior (PROG2)
  const CH = {
    Dm: { root: 38, low: 26, fifth: 45, pad: [50, 53, 57], up: [62, 65, 69], tim: 38 },
    Gm: { root: 43, low: 31, fifth: 50, pad: [50, 55, 58], up: [62, 67, 70], tim: 43 },
    Eb: { root: 39, low: 27, fifth: 46, pad: [51, 55, 58], up: [63, 67, 70], tim: 39 },
    A: { root: 33, low: 33, fifth: 40, pad: [49, 52, 57], up: [61, 64, 69], tim: 33 },
  };
  // o tema (nota, início, duração): fagote, a trompa uma oitava acima, o violoncelo junto quando é forte
  const theme = (notes, vol, strong = false) => {
    for (const [m, t, d] of notes) {
      const o = { fadeIn: 0.05, hold: Math.max(0.1, d - 0.3), fadeOut: 0.35, verb: 0.6 };
      N(t, 'bassoon', m, vol, o);
      N(t, 'french_horn', m + 12, vol * 0.62, { ...o, verb: 0.75 });
      if (strong) {
        N(t, 'cello', m, vol * 0.5, o);
        N(t, 'string_ensemble_1', m + 24, vol * 0.22, { ...o, verb: 0.8 });
      }
    }
  };

  // ── 6–8 (0:25–0:39): a música entra, baixa. O chão em Ré, o coro, e o tema no fagote, devagar, como no capítulo 2 ──
  const w = T.wall;
  pad(w, w + 8, 'contrabass', 38, 0.22, { fadeIn: 3.5 }, 0.3);
  pad(w + 0.4, w + 8, 'cello', 38, 0.12, { fadeIn: 3 }, 0.2);
  CH.Dm.pad.forEach((m, i) => pad(w + 1.2 + i * 0.6, w + 8, 'choir_aahs', m, 0.05, { fadeIn: 2.5, pan: (i - 1) * 0.35 }, 0.09));
  theme([[45, w + 1.4, 1.2], [50, w + 2.6, 1.2], [52, w + 3.8, 1.2], [53, w + 5.0, 2.2], [52, w + 7.2, 0.8], [50, w + 8.0, 2.0]], 0.36);
  // 7 (o glifo de perto): o Sol menor; a celesta de longe
  pad(w + 8, w + 10.5, 'contrabass', 43, 0.3, { fadeIn: 0.8 });
  CH.Gm.pad.forEach((m, i) => pad(w + 8 + i * 0.3, w + 10.5, 'string_ensemble_1', m, 0.08, { fadeIn: 1.2, pan: (i - 1) * 0.35 }, 0.1));
  N(T.close + 0.5, 'celesta', 81, 0.16, { fadeIn: 0.005, verb: 0.85, echo: 0.4, pan: 0.3 });
  // 8 (o preto do 1º texto): o Mi bemol (o peso) e o Lá maior que pede a volta; a trompa responde de longe; o tímpano rufa até o corte
  const b = T.black1;
  pad(b + 0.5, b + 2.2, 'contrabass', 39, 0.32, { fadeIn: 0.6 });
  CH.Eb.pad.forEach((m, i) => pad(b + 0.5 + i * 0.2, b + 2.2, 'string_ensemble_1', m, 0.11, { fadeIn: 0.8, pan: (i - 1) * 0.35 }));
  N(b + 0.6, 'french_horn', 58, 0.26, { fadeIn: 1.0, hold: 0.6, fadeOut: 1.2, verb: 1.0, echo: 0.25, pan: -0.4 });
  pad(b + 2.2, T.cuts[0], 'contrabass', 33, 0.34, { fadeIn: 0.4 });
  CH.A.pad.forEach((m, i) => pad(b + 2.2 + i * 0.15, T.cuts[0], 'string_ensemble_1', m, 0.12, { fadeIn: 0.6, fadeOut: 0.5, pan: (i - 1) * 0.35 }, 0.16));
  [61, 64].forEach((m, i) => N(b + 2.4 + i * 0.3, 'choir_aahs', m, 0.1, { fadeIn: 0.8, verb: 0.8 }));
  [57, 61, 64, 69, 73, 76, 81].forEach((m, k) => N(b + 2.5 + k * 0.17, 'orchestral_harp', m, 0.26, { fadeIn: 0.004, verb: 0.8, echo: 0.2, pan: -0.3 + k * 0.1 }));
  for (let t = b + 2.4, k = 0; t < T.cuts[0] - 0.06; k++) {
    N(t, 'timpani', 33, 0.08 + 0.42 * ((t - b - 2.4) / (T.cuts[0] - b - 2.4)), { verb: 0.5, fadeOut: 0.3 });
    t += Math.max(0.07, 0.26 - k * 0.02);
  }

  // ── 9 (0:39–0:45): os cortes no ritmo. Pulso de 0,6 s (100 por minuto): um golpe em cada corte, o pêndulo do capítulo 2 em toda batida, as
  // cordas em colcheias, o tema inteiro na trompa e no fagote. Ré menor, Sol menor, Mi bemol (o caderno abre no Mi bemol) e o Lá da luz ──
  const c = T.cuts;
  const BEAT = 0.6;
  const bars = [[c[0], CH.Dm], [c[2], CH.Gm], [c[4], CH.Eb]];
  bars.forEach(([t0, ch], i) => {
    const t1 = i < 2 ? bars[i + 1][0] : t0 + 2.4;
    pad(t0, t1, 'contrabass', ch.root, 0.42, { fadeIn: 0.05 });
    pad(t0, t1, 'contrabass', ch.low, 0.22, { fadeIn: 0.05 });
    ch.pad.forEach((m, j) => pad(t0 + j * 0.1, t1, 'choir_aahs', m, 0.08, { fadeIn: 0.5, pan: (j - 1) * 0.4 }, 0.1));
    for (let k = 0; t0 + k * BEAT < t1 - 0.01; k++) N(t0 + k * BEAT + 0.01, 'pizzicato_strings', k % 2 === 0 ? ch.root + 12 : ch.fifth, k % 2 === 0 ? 0.46 : 0.34, { fadeIn: 0.004, fadeOut: 0.4, verb: 0.5, pan: k % 2 === 0 ? -0.25 : 0.25 });
    // as cordas em colcheias (até o caderno abrir)
    const pat = [ch.up[0], ch.up[2], ch.up[1], ch.up[2]];
    for (let k = 0; t0 + k * 0.3 < Math.min(t1, T.book) - 0.01; k++) N(t0 + k * 0.3, 'string_ensemble_1', pat[k % 4], 0.09 + 0.012 * i + (k % 2 === 0 ? 0.02 : 0), { fadeIn: 0.01, hold: 0.13, fadeOut: 0.16, verb: 0.4, pan: k % 2 ? 0.2 : -0.2 });
  });
  for (const [i, t] of c.entries()) {
    const ch = t < c[2] ? CH.Dm : t < c[4] ? CH.Gm : CH.Eb;
    N(t, 'timpani', ch.tim, 0.72, { verb: 0.6, fadeOut: 1.0 });
    S(t, 'boom', 0.3, 1.1 - 0.03 * i, 0.45);
  }
  theme([[45, c[0], 0.6], [50, c[0] + 0.6, 0.6], [52, c[1], 0.6], [53, c[1] + 0.6, 1.2], [52, c[2] + 0.6, 0.6], [50, c[3], 1.2], [46, c[4], 0.6], [51, c[4] + 0.6, 0.6], [53, c[4] + 1.2, 0.6], [55, c[4] + 1.8, 1.2], [52, c[4] + 3.0, 2.0]], 0.4);
  // 10 (o caderno): as colcheias param; a harpa sobe no Mi bemol; o Lá maior (a luz) com a celesta, como os furos de luz no mapa
  [51, 55, 58, 63, 67, 70, 75].forEach((m, k) => N(T.book + 0.05 + k * 0.15, 'orchestral_harp', m, 0.26, { fadeIn: 0.004, verb: 0.75, echo: 0.25, pan: -0.3 + k * 0.1 }));
  const la = c[4] + 2.4; // (46,2) o Lá
  pad(la, T.learn, 'contrabass', 33, 0.36, { fadeIn: 0.1 });
  CH.A.pad.forEach((m, j) => pad(la + j * 0.15, T.learn, 'choir_aahs', m, 0.09, { fadeIn: 0.6, pan: (j - 1) * 0.4 }, 0.12));
  [69, 73, 76].forEach((m, j) => pad(la + 0.3 + j * 0.2, T.learn, 'string_ensemble_1', m, 0.05, { fadeIn: 1.0, pan: (j - 1) * 0.3 }, 0.09));
  [[81, 0.3], [85, 0.75], [88, 1.2], [93, 2.0]].forEach(([m, d]) => N(la + d, 'celesta', m, 0.17, { fadeIn: 0.005, verb: 0.85, echo: 0.45, pan: rnd(m) }));
  for (let t = la + 1.9, k = 0; t < T.learn - 0.05; k++) {
    N(t, 'timpani', 33, 0.08 + 0.4 * ((t - la - 1.9) / (T.learn - la - 1.9)), { verb: 0.5, fadeOut: 0.3 });
    t += Math.max(0.07, 0.22 - k * 0.02);
  }
  // 11 («Learn it.»): o golpe em Ré menor, que soa e vai embora (na fenda, a música some)
  const l = T.learn;
  N(l, 'timpani', 38, 0.95, { verb: 0.75, fadeOut: 1.6 });
  N(l, 'contrabass', 26, 0.6, { verb: 0.7, fadeOut: 2.2 });
  N(l, 'cello', 38, 0.4, { verb: 0.7, fadeOut: 2.0 });
  S(l, 'boom', 0.55, 0.75, 0.6);
  [50, 57, 62, 65].forEach((m, i) => N(l, 'choir_aahs', m, 0.13, { fadeIn: 0.01, fadeOut: 2.2, verb: 0.9, pan: (i - 1.5) * 0.3 }));
  [62, 65, 69, 74].forEach((m, i) => N(l, 'string_ensemble_1', m, 0.08, { fadeIn: 0.01, fadeOut: 2.0, verb: 0.9, pan: (i - 1.5) * 0.3 }));
  N(l, 'french_horn', 62, 0.3, { fadeIn: 0.03, fadeOut: 1.8, verb: 0.9 });
  [74, 69, 65, 62].forEach((m, k) => N(l + 0.9 + k * 0.28, 'orchestral_harp', m, 0.2 - k * 0.02, { fadeIn: 0.004, verb: 0.85, echo: 0.3, pan: 0.3 - k * 0.15 }));

  // ── 16 (1:14–1:20): a música volta, forte. Pulso de 0,5 s; os quatro acordes do capítulo 2 em 1,5 s cada; o tema forte, que agora SOBE até o
  // lá (o tema B da tela inicial: olhar para cima) e cai no Ré da cátedra ──
  const B = T.back;
  const seq = [[B, CH.Dm], [B + 1.5, CH.Gm], [B + 3.0, CH.Eb], [B + 4.5, CH.A]];
  seq.forEach(([t0, ch], i) => {
    const t1 = t0 + 1.5;
    N(t0, 'contrabass', ch.root, 0.5, { fadeIn: 0.03, hold: 1.2, fadeOut: 0.5, verb: 0.45 });
    N(t0, 'contrabass', ch.low, 0.3, { fadeIn: 0.03, hold: 1.2, fadeOut: 0.5, verb: 0.45 });
    N(t0, 'cello', ch.root + 12, 0.3, { fadeIn: 0.05, hold: 1.1, fadeOut: 0.5, verb: 0.5 });
    ch.pad.forEach((m, j) => {
      N(t0 + j * 0.04, 'choir_aahs', m, 0.12 + 0.01 * i, { fadeIn: 0.15, hold: 1.1, fadeOut: 0.6, verb: 0.8, pan: (j - 1) * 0.4 });
      N(t0 + j * 0.04, 'voice_oohs', m + 12, 0.08, { fadeIn: 0.2, hold: 1.0, fadeOut: 0.6, verb: 0.8, pan: (1 - j) * 0.4 });
    });
    for (let k = 0; k < 3; k++) N(t0 + k * 0.5 + 0.01, 'pizzicato_strings', k % 2 === 0 ? ch.root + 12 : ch.fifth, k === 0 ? 0.55 : 0.4, { fadeIn: 0.004, fadeOut: 0.4, verb: 0.5, pan: k % 2 === 0 ? -0.25 : 0.25 });
    const pat = [ch.up[0], ch.up[2], ch.up[1], ch.up[2], ch.up[0] + 12, ch.up[2]];
    for (let k = 0; k < 6; k++) N(t0 + k * 0.25, 'string_ensemble_1', pat[k], 0.12 + 0.015 * i + (k % 2 === 0 ? 0.025 : 0), { fadeIn: 0.01, hold: 0.1, fadeOut: 0.14, verb: 0.4, pan: k % 2 ? 0.25 : -0.25 });
    N(t0, 'timpani', ch.tim, i === 0 ? 1.0 : 0.62, { verb: 0.6, fadeOut: 0.9 });
    [ch.pad[0] + 12, ch.pad[1] + 12, ch.pad[2] + 12, ch.pad[0] + 24].forEach((m, k) => N(t0 + 0.75 + k * 0.12, 'orchestral_harp', m, 0.22, { fadeIn: 0.004, verb: 0.7, echo: 0.2, pan: -0.4 + k * 0.25 }));
  });
  S(B, 'boom', 0.75, 0.7, 0.6);
  N(B, 'contrabass', 26, 0.55, { verb: 0.7, fadeOut: 1.8 });
  N(B, 'tubular_bells', 62, 0.26, { verb: 0.9, echo: 0.3 });
  for (let t = B + 4.6, k = 0; t < T.chair - 0.05; k++) {
    N(t, 'timpani', 33, 0.12 + 0.5 * ((t - B - 4.6) / (T.chair - B - 4.6)), { verb: 0.5, fadeOut: 0.3 });
    t += Math.max(0.07, 0.2 - k * 0.015);
  }
  theme([[45, B, 0.5], [50, B + 0.5, 0.5], [52, B + 1.0, 0.5], [53, B + 1.5, 1.0], [50, B + 2.5, 0.5], [46, B + 3.0, 0.5], [51, B + 3.5, 0.5], [53, B + 4.0, 0.5], [55, B + 4.5, 0.75], [57, B + 5.25, 0.75]], 0.5, true);

  // ── 17 (1:20–1:27): o ACORDE LONGO. O Ré aberto da tela inicial (ré, lá, mi: sem a terça), e no meio a luz entra (o fá sustenido: Ré maior);
  // cresce até o corte. Os sinos, a harpa subindo, a celesta faiscando enquanto o losango talha a linha ──
  const C = T.chair;
  const E = T.cut + 0.4; // (o corte manda: tudo que passa de 1:27 é cortado na mistura)
  N(C, 'timpani', 38, 0.75, { verb: 0.8, fadeOut: 2.0 });
  S(C, 'boom', 0.5, 0.65, 0.7);
  pad(C, E, 'contrabass', 26, 0.42, { fadeIn: 0.05 }, 0.5);
  pad(C, E, 'contrabass', 38, 0.3, { fadeIn: 0.05 }, 0.38);
  pad(C, E, 'cello', 50, 0.18, { fadeIn: 0.3 }, 0.3);
  [50, 57, 62, 64].forEach((m, i) => pad(C + i * 0.15, E, 'choir_aahs', m, 0.1, { fadeIn: 0.5, pan: (i - 1.5) * 0.3 }, 0.16));
  [57, 62, 69].forEach((m, i) => pad(C + 0.4 + i * 0.2, E, 'voice_oohs', m, 0.07, { fadeIn: 1.0, pan: (1 - i) * 0.35 }, 0.12));
  [62, 69, 74, 76].forEach((m, i) => pad(C + 0.2 + i * 0.25, E, 'string_ensemble_1', m, 0.06, { fadeIn: 1.2, pan: (i - 1.5) * 0.3 }, 0.14));
  pad(C, E, 'french_horn', 62, 0.22, { fadeIn: 0.1 }, 0.3);
  pad(C, C + 3, 'bassoon', 50, 0.25, { fadeIn: 0.1 });
  // a luz enche o assento: o fá sustenido entra (cordas, coro, trompa)
  const lux = C + 3.0;
  pad(lux, E, 'string_ensemble_1', 78, 0.05, { fadeIn: 1.6, pan: 0.3 }, 0.12);
  pad(lux + 0.3, E, 'choir_aahs', 66, 0.06, { fadeIn: 1.4 }, 0.13);
  pad(lux + 0.6, E, 'french_horn', 66, 0.12, { fadeIn: 1.2, pan: -0.2 }, 0.22);
  N(C + 0.05, 'tubular_bells', 74, 0.3, { verb: 0.95, echo: 0.3, pan: -0.15 });
  N(lux - 0.4, 'tubular_bells', 81, 0.2, { verb: 0.95, echo: 0.3, pan: 0.2 });
  N(C + 5.4, 'tubular_bells', 78, 0.18, { verb: 0.95, echo: 0.3 });
  [50, 57, 62, 64, 69, 74, 76, 81].forEach((m, k) => N(C + 0.25 + k * 0.2, 'orchestral_harp', m, 0.24, { fadeIn: 0.004, verb: 0.8, echo: 0.25, pan: -0.4 + k * 0.1 }));
  [[86, 3.4], [90, 4.3], [88, 5.1], [93, 5.9]].forEach(([m, d]) => N(C + d, 'celesta', m, 0.13, { fadeIn: 0.005, verb: 0.9, echo: 0.4, pan: rnd(m) }));
  for (let t = T.cut - 1.9, k = 0; t < T.cut - 0.03; k++) {
    N(t, 'timpani', 38, 0.1 + 0.55 * ((t - T.cut + 1.9) / 1.9), { verb: 0.5, fadeOut: 0.3 });
    t += Math.max(0.065, 0.22 - k * 0.012);
  }
}
function rnd(m) {
  return ((m * 7919) % 100) / 100 - 0.5; // (um pan fixo por nota, sem sorteio)
}

// ── 2. OS EFEITOS (só gravações: os pacotes CC0 do jogo, pelas mesmas funções que o jogo chama) ──
const X = layer(1);
{
  const { N, S, P, op } = X;
  // 3: o dado despencando (o assobio do ar caindo, como o 'shaftFall' do jogo) e o BAQUE, no corte seco
  S(T.hit - 0.95, 'sweep', 0.55, 0.8, 0.6);
  S(T.hit, 'land', 1.0, 0.6, 0.8);
  S(T.hit + 0.005, 'boom', 0.95, 0.72, 0.6);
  N(T.hit, 'timpani', 36, 0.7, { verb: 0.75, fadeOut: 1.6 });
  N(T.hit, 'contrabass', 26, 0.5, { verb: 0.7, fadeOut: 2.2 });
  // 4: a escrita acendendo (a mesma do jogo, `glyph(i, n)`: a celesta que sobe e a harpa por baixo; no último, a harpa assenta)
  const glyph = (t, i, n, pan, k = 2.2) => {
    const SCALE = [69, 72, 74, 76, 79, 81, 84, 86, 88];
    const u = n <= 1 ? 0 : i / (n - 1);
    const m = SCALE[Math.min(SCALE.length - 1, Math.round(u * Math.min(SCALE.length - 1, n + 1)))];
    N(t, 'celesta', m, 0.13 * k, { fadeIn: 0.005, fadeOut: 0.7, verb: 0.55, echo: 0.18, pan });
    N(t + 0.01, 'orchestral_harp', m - 12, 0.12 * k, { fadeIn: 0.004, fadeOut: 0.8, verb: 0.5, pan });
    if (i === n - 1) [57, 64, 69].forEach((mm, j) => N(t + 0.16 + j * 0.07, 'orchestral_harp', mm, 0.16 * k, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.7, echo: 0.2, pan: pan * 0.5 }));
  };
  T.glyphs.forEach((t, i) => glyph(t, i, 3, (i - 1) * 0.3, 1.6));
  // 5–6: os passos na pedra (sempre a mesma gravação, pé esquerdo e direito), devagar, até parar diante da parede
  op(T.walk, 'steps', 'stone', 12, 0.62);
  // 6: a linha pega fogo e o fogo corre no traço, glifo a glifo (a chama pegando com o corpo grave; a assinatura do Fogo, o sopro e os
  // estalos correndo no sulco; e a luz da escrita)
  P(T.burn, 'ignite', 1);
  for (let i = 0; i < 7; i++) {
    const t = T.burn + 0.35 + i * 0.48;
    const pan = -0.5 + i / 6;
    S(t, 'face_fire', 0.5, 0.96 + 0.02 * (i % 3), 0.3, pan);
    glyph(t + 0.05, i, 7, pan, 1.6);
  }
  // 10: o caderno (o fecho, o couro, o papel)
  P(T.book, 'bookLatch');
  P(T.book + 0.2, 'bookOpen');
  P(T.book + 1.3, 'uiflip');
  P(T.book + 2.15, 'uiflip');
  P(T.book + 3.0, 'uiflip');
  // 13: o sopro quando o eco escreve (a garrafa soprada da tela inicial, quase vento)
  N(T.chalk + 6.0, 'blown_bottle', 69, 0.14, { fadeIn: 0.9, hold: 0.3, fadeOut: 1.1, verb: 0.95, echo: 0.2, pan: 0.25 });
  // 16: o corredor se desfaz: a pedra se acomoda e arrasta, e os glifos voam para o fundo (o ar levando)
  P(T.back + 0.05, 'houseSettle', 1);
  S(T.back + 0.5, 'heavy_drag', 0.55, 0.8, 0.5, 0.2);
  [[0.9, -0.5, 0.95], [1.8, 0.45, 1.1], [2.7, -0.3, 1.0], [3.6, 0.35, 1.15], [4.5, 0, 1.05]].forEach(([d, pan, r]) => S(T.back + d, 'sweep', 0.36, r, 0.6, pan));
  S(T.back + 2.3, 'settle', 0.4, 0.8, 0.5, -0.3);
  S(T.back + 3.4, 'stone_fall', 0.45, 0.9, 0.5, 0.3);
  S(T.back + 4.2, 'step_rubble_l', 0.3, 1.1, 0.4, -0.4);
  S(T.back + 4.4, 'step_rubble_r', 0.25, 1.3, 0.4, 0.4);
}

// 9: os mecanismos, em duas camadas que se alternam (na mistura, cada uma só soa no plano dela: o corte da imagem corta o som)
const A9 = layer(1);
const B9 = layer(1);
{
  const c = T.cuts;
  // a porta de pedra subindo (o arrasto, a trava lá em cima, o violoncelo grave da porta)
  A9.P(c[0], 'door');
  // o prato da balança afundando: o travessão geme, a coluna corre, e o prato bate no fim do curso
  B9.P(c[1], 'panMove', 1.1);
  B9.P(c[1] + 0.62, 'panStop', 1);
  // a corrente correndo na roda (o puxão e o laço da corrente, depressa)
  A9.P(c[2], 'chainRun', 1.1);
  A9.op(c[2], 'chain', 1, 0.2);
  A9.op(c[2] + 1.0, 'chain', 0);
  // a ponte levadiça caindo no lugar: a corrente solta, o peso bate (pedra e ferro), o grampo trava
  B9.op(c[3], 'chain', 0.9, -0.2);
  B9.op(c[3] + 0.45, 'chain', 0);
  B9.P(c[3] + 0.5, 'weightDown', 1);
  B9.P(c[3] + 0.56, 'bridgeLock', 1);
  // os braseiros acendendo em fila no chão, da esquerda para a direita (o 1º com o corpo grave)
  A9.P(c[4] + 0.05, 'ignite', 1);
  [0.25, 0.45, 0.65, 0.85].forEach((d, i) => {
    A9.S(c[4] + d, i % 2 ? 'ignite_small' : 'ignite', 0.75 - i * 0.07, 1.02 + 0.03 * i, 0.3, -0.45 + i * 0.3);
  });
  A9.S(c[4] + 0.4, 'crackle', 0.4, 1, 0.25, 0.2);
}

// ── 3. O AMBIENTE (o vento do poço e da fenda, com as rajadas do jogo; a tocha passando e o fogo de perto), pelo motor do ambiente ──
const AM = layer(1);
{
  const { op, S } = AM;
  // o poço: o vento lá em cima (longe: o vento baixo é abafado) e a sala grande
  op(T.well - 0.6, 'ambient', { wind: 0.42, size: 1, calm: false });
  op(T.hit - 0.5, 'ambient', { wind: 0.5 });
  op(T.hit + 0.05, 'ambient', { wind: 0, size: 0.35 });
  // a tocha na parede passa (vem da frente, fica do lado e fica para trás)
  for (let t = T.walk + 1.0; t <= T.walk + 5.6; t += 0.1) {
    const u = (t - T.walk - 1.0) / 4.6;
    op(t, 'fire', Math.max(0, Math.sin(Math.PI * u)) * 0.75, -0.1 + 0.9 * u);
  }
  op(T.walk + 5.7, 'fire', 0);
  // a linha queimando, e o glifo de perto
  for (let t = T.burn; t <= T.close; t += 0.25) op(t, 'fire', 0.25 + 0.35 * ((t - T.burn) / (T.close - T.burn)), 0);
  op(T.close, 'fire', 1, 0);
  S(T.close + 0.05, 'crackle', 0.4, 1, 0.2, 0.1);
  op(T.black1 + 0.1, 'fire', 0);
  // a fenda: o vento (mais perto e mais claro que o do poço), que baixa um pouco enquanto o giz fala
  op(T.rift - 0.8, 'ambient', { wind: 0.62, size: 1 });
  op(T.chalk, 'ambient', { wind: 0.45 });
  op(T.black3 - 0.6, 'ambient', { wind: 0.35 });
  op(T.black3 + 0.3, 'ambient', { wind: 0 });
}

// 18: o baque do dado, uma vez (o mesmo do plano 3, para o trailer fechar onde abriu)
const LG = layer(1);
{
  const { N, S } = LG;
  S(T.logo, 'land', 1.0, 0.6, 0.85);
  S(T.logo + 0.005, 'boom', 1.0, 0.7, 0.7);
  N(T.logo, 'timpani', 36, 0.75, { verb: 0.85, fadeOut: 2.2 });
  N(T.logo, 'contrabass', 26, 0.5, { verb: 0.8, fadeOut: 3.0 });
}

const STEMS = { musica: M, efeitos: X, mec_a: A9, mec_b: B9, ambiente: AM, logo: LG };

// ── gravar ──
async function up(url) {
  try {
    return (await fetch(url)).ok;
  } catch {
    return false;
  }
}
let vite = null;
if (!(await up(URL0))) {
  const port = new URL(URL0).port || '5311';
  vite = spawn('npx', ['vite', '--port', port, '--host', '127.0.0.1', '--strictPort'], { cwd: APP, stdio: 'ignore', detached: true });
  for (let i = 0; i < 120 && !(await up(URL0)); i++) await new Promise((r) => setTimeout(r, 500));
}
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
try {
  const ctx = await browser.newContext({ viewport: { width: 480, height: 270 } });
  // a semente: o sorteio do motor (estalos, rajadas, a reverberação) sai sempre igual
  await ctx.addInitScript(() => {
    let s = 0x5e47e2a;
    window.__semente = (n) => (s = n); // (cada camada recomeça da sua semente: o que o jogo sorteou ao carregar não muda nada)
    Math.random = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await page.goto(URL0 + '?intro=0&titulo=0&splash=0&lang=en', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__mdd, null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  // (o jogo para de desenhar: a gravação não precisa da imagem, e a placa de vídeo de software roubava quase todo o tempo)
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
  });
  // (TRAILER_CAMADAS=musica,logo grava só essas)
  const only = process.env.TRAILER_CAMADAS?.split(',');
  for (const [name, L] of Object.entries(STEMS)) {
    if (only && !only.includes(name)) continue;
    const seed = [...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 0x5e47e2a);
    const b64 = await page.evaluate(([secs, ops, seed]) => (window.__semente(seed), window.__mdd.renderAudio(secs, ops, true)), [T.len, L.ops, seed]);
    writeFileSync(OUT + name + '.wav', Buffer.from(b64, 'base64'));
    console.log('camada', name, L.ops.length, 'operações');
  }
} finally {
  await browser.close();
  if (vite) process.kill(-vite.pid);
}
writeFileSync(OUT + 'linha_do_tempo.json', JSON.stringify(T, null, 1));
