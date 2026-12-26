// A MÚSICA DO ÚLTIMO ALTAR DO CAPÍTULO 6, «Voltou Igual» (docs/cap6/som.md §17; docs/cap6/textos.md §17.7). A primeira em quinze salas.
// O altar não deu nada; a parede responde com um caminho, e o caminho vai dar à sala 1. A peça faz o mesmo:
//  - o TOM volta a Lá, o do capítulo 1 e o da nota do cartão (cada capítulo tinha descido uma quinta: Lá, Ré, Sol, Dó, Fá). A 1ª fileira É a nota do cartão, o Lá mais grave;
//  - a ESCADA: uma nota por fileira, sempre a subir. Quem marca o tempo é a sala, fileira a fileira (`fileira6`): aqui não há relógio nenhum. São vinte degraus escritos; com menos
//    fileiras, salta alguns no caminho, e chega sempre ao mesmo mi; com mais, repete degraus;
//  - a LUZ (`volta6`, quando a fresta alarga): Fá maior com a sétima, claro e sem descanso; por cima, o tema do jogo inteiro, na flauta (o frio do abismo, cap. 5) com o violoncelo (o corpo) uma
//    oitava abaixo: as duas vozes do capítulo 5, que lá se revezavam, pela primeira vez juntas;
//  - os DEGRAUS: o chão sobe a escala, um grau por acorde (no capítulo 5 descia), e o fim do tema dele, três notas que caíam, aqui são três que sobem;
//  - VOLTOU IGUAL: o tema volta com as MESMAS notas, na mesma altura; só o chão embaixo é outro (Ré menor). E uma última vez, só o violoncelo, sem acorde nenhum;
//  - acaba onde começou: a nota do cartão, sozinha, até o fim. Nenhuma sensível, nenhuma cadência: não é vitória nem aviso.
// Não tocam os sinos nem a celesta (são do altar que dá), nem o cravo (é do Escrivão). Só instrumentos que o jogo mantém carregados.
import type { Note2 } from './music2';

// os vinte degraus: os primeiros são os harmônicos do Lá grave; daí para cima, a escala, até o mi (a 1ª nota do tema)
export const ESCADA6 = [33, 40, 45, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];

// a fileira `i` (0, 1, 2...) de `n`: as notas dela, a partir de agora. `chao` = quanto passou desde o último arco do chão (s): ele se renova sozinho enquanto as fileiras saem
export function fileira6(i: number, n: number, chao: number): { notes: Note2[]; arco: boolean } {
  const out: Note2[] = [];
  const p = (inst: string, midi: number, vol: number, o: Note2['o'], t = 0) => out.push({ t, inst, midi, vol, o });
  const u = Math.max(0, Math.min(1, i / Math.max(1, n - 1)));
  const k = Math.round(u * (ESCADA6.length - 1));
  const m = ESCADA6[k];
  const pan = -0.45 + 0.9 * u; // (a escada sobe pela parede)
  p('orchestral_harp', m, k < 2 ? 0.62 : 0.4 + 0.2 * u, { fadeIn: 0.004, fadeOut: 1.3, verb: 0.55 + 0.25 * u, pan });
  if (k < 2) p('orchestral_harp', m + 12, 0.2, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.6, pan }); // (para a 1ª se ouvir também num celular)
  // a pedra que fica de fora: as notas do acorde continuam soando
  if (k > 1 && [0, 4, 9].includes(m % 12)) p(m < 57 ? 'cello' : 'string_ensemble_1', m, m < 57 ? 0.24 : 0.2 + 0.1 * u, { fadeIn: 0.5, hold: 0.7, fadeOut: 1.6, verb: 0.7, pan: pan * 0.6 });
  const arco = i === 0 || chao > 2.3;
  if (arco) {
    p('contrabass', 33, 0.56, { fadeIn: i ? 0.8 : 0.06, fadeOut: 1.1, verb: 0.6 });
    p('cello', i ? 45 : 33, i ? 0.2 : 0.36, { fadeIn: i ? 0.8 : 0.12, fadeOut: 1.1, verb: 0.6 });
  }
  return { notes: out, arco };
}

// o tema do jogo, em Lá menor: mi, lá, si, DÓ... si, lá
const TEMA6: [number, number][] = [[64, 1.3], [69, 1.3], [71, 1.3], [72, 3], [71, 1.5], [69, 3.1]];
interface Passo6 {
  chao: number;
  pad: number[];
  dur: number;
  sobe?: [number, number, number]; // três notas que sobem
  harpa: number[];
}
const SUBIDA6: Passo6[] = [
  { chao: 29, pad: [57, 60, 64], dur: 14.4, harpa: [53, 57, 60, 64, 67, 69] }, // Fá com a sétima: a luz, e o tema
  { chao: 31, pad: [55, 59, 64], dur: 11.2, sobe: [67, 69, 71], harpa: [55, 59, 62, 64, 67, 71] }, // Mi menor sobre o Sol
  { chao: 33, pad: [57, 60, 64], dur: 11.2, sobe: [69, 71, 72], harpa: [57, 60, 64, 67, 69, 72] }, // Lá menor
  { chao: 36, pad: [55, 60, 64], dur: 11.2, sobe: [72, 74, 76], harpa: [60, 64, 67, 71, 74, 76] }, // Dó: o mais alto
  { chao: 38, pad: [57, 60, 65], dur: 14.4, harpa: [57, 62, 65, 69] }, // Ré menor: o tema outra vez, igual
  { chao: 40, pad: [55, 59, 64], dur: 9.6, harpa: [52, 59, 64, 67] }, // Mi menor (o sol é natural: nada puxa)
];

export function volta6(): { notes: Note2[]; len: number } {
  const out: Note2[] = [];
  const n = (t: number, inst: string, midi: number, vol: number, o: Note2['o'] = {}) => out.push({ t, inst, midi, vol, o });
  const canta = (t: number, inst: string, notas: [number, number][], vol: number, o: Note2['o']) => {
    let tt = t;
    for (const [m, d] of notas) {
      n(tt, inst, m, vol, { fadeIn: 0.16, hold: Math.max(0.2, d - 0.5), fadeOut: 0.8, ...o });
      tt += d;
    }
  };
  // (as gravações têm ~3 s: cada voz se renova antes de a outra arcada acabar, e a última do acorde cruza com a primeira do seguinte: nenhum buraco nas emendas)
  const renova = (d: number, cada: number) => {
    const K = Math.ceil(d / cada);
    return Array.from({ length: K }, (_, k) => (k * d) / K);
  };
  const colchao = (inst: string, ms: number[], a: number, d: number, vol: number) =>
    ms.forEach((m, j) => {
      for (const t of renova(d, 2)) n(a + j * 0.6 + t, inst, m, vol, { fadeIn: 1.2, fadeOut: 1.4, verb: 0.85, pan: (j - 1) * 0.42 });
    });
  // o chão, e o violoncelo uma oitava acima, as arcadas dele entre as do contrabaixo (e para o chão não sumir numa caixa de som pequena)
  const chao = (m: number, a: number, d: number, vol: number) => {
    const c = renova(d, 2.4);
    for (const t of c) {
      n(a + t, 'contrabass', m, vol, { fadeIn: 0.7, fadeOut: 0.9, verb: 0.45 });
      n(a + t + c[1] / 2, 'cello', m + 12, 0.36 * vol, { fadeIn: 0.9, fadeOut: 1, verb: 0.5 });
    }
  };
  const uma8 = (x: [number, number][], d: number) => x.map(([m, s]) => [m + d, s] as [number, number]);
  let t0 = 0;
  SUBIDA6.forEach((c, i) => {
    const lado = i % 2 ? 0.35 : -0.35;
    const tema = !c.sobe && i < 5;
    chao(c.chao, t0, c.dur, [0.6, 0.6, 0.58, 0.5, 0.48, 0.48][i]);
    // o ar: as cordas; no Fá, também o coro de boca fechada, que é a luz a chegar
    colchao('string_ensemble_1', c.pad, t0, c.dur, i === 0 ? 0.24 : 0.27);
    if (i === 0 || i === 3) colchao('voice_oohs', c.pad, t0 + 0.3, c.dur, i ? 0.2 : 0.24);
    // a harpa continua a subir, cada vez mais devagar: 0,4 s como as fileiras; depois 0,8
    const d = i === 0 ? 0.4 : 0.8;
    const h0 = t0 + (c.sobe ? 0.4 : 0);
    c.harpa.forEach((m, j) => n(h0 + j * d, 'orchestral_harp', m, 0.34 - 0.015 * j, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.75, echo: 0.15, pan: lado * (1 - j / 3) }));
    if (tema) {
      if (i === 0) canta(t0 + 1.6, 'flute', TEMA6, 0.54, { verb: 0.8, echo: 0.15, pan: -0.22 });
      canta(t0 + 1.6, 'cello', uma8(TEMA6, -12), i ? 0.54 : 0.44, { verb: 0.6, pan: 0.18 });
    } else if (c.sobe) {
      const [a, b, e] = c.sobe;
      canta(t0 + 5.4, i === 2 ? 'cello' : 'flute', (i === 2 ? [[a - 12, 1.5], [b - 12, 1.4], [e - 12, 2.8]] : [[a, 1.5], [b, 1.4], [e, 2.8]]) as [number, number][], i === 2 ? 0.5 : 0.48, { verb: 0.8, echo: 0.15, pan: -lado * 0.7 });
    }
    t0 += c.dur;
  });
  // ── VOLTOU IGUAL: o Lá, uma quinta vazia que se apaga, e o violoncelo sozinho ──
  chao(33, t0, 14.4, 0.5);
  colchao('string_ensemble_1', [57, 64], t0, 3.6, 0.24);
  [45, 52, 57, 64].forEach((m, j) => n(t0 + j * 0.8, 'orchestral_harp', m, 0.32 - 0.03 * j, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.75, pan: -0.2 + 0.13 * j }));
  canta(t0 + 3.6, 'cello', uma8(TEMA6, -12), 0.5, { verb: 0.6, pan: 0.05 });
  // a nota do cartão, com o fim dela
  const tf = t0 + 14.6;
  n(tf, 'orchestral_harp', 33, 0.5, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.8 });
  n(tf, 'orchestral_harp', 45, 0.2, { fadeIn: 0.004, fadeOut: 1.8, verb: 0.8 });
  n(tf + 0.1, 'cello', 33, 0.38, { fadeIn: 1.35, hold: 0.55, fadeOut: 1.7, verb: 0.8 });
  // (e ela se apaga devagar: cada arcada mais fraca, até não se saber quando acabou)
  [0.4, 0.27, 0.16, 0.08].forEach((v, k) => n(tf + 2 + 1.75 * k, 'contrabass', 33, v, { fadeIn: 1.3, hold: 0, fadeOut: 1.6, verb: 1 }));
  n(tf + 4.6, 'cello', 45, 0.05, { fadeIn: 1.3, hold: 0, fadeOut: 1.6, verb: 1 });
  return { notes: out.sort((a, b) => a.t - b.t), len: tf + 13 };
}
