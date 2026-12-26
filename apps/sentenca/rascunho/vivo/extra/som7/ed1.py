B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
f=B+'music7.ts'; s=open(f).read()
i=s.index("// ══ OS CRÉDITOS ══"); j=s.index("// o último glifo, «voce ler conf»")
novo='''// ══ O VEREDITO E OS CRÉDITOS ══ uma peça só, com três cores. O cartão é a abertura dela, e os créditos começam no tempo forte a que ela leva.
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
@@DENOVO@@
  // (a dominante fica à espera do glifo)
  const D = { conf: [56, 59, 64], nao: [59, 62, 65], denovo: [57, 61, 64] }[cor];
  F.colchao('string_ensemble_1', D, t, t + 2 * b, 0.2, 0.5);
  F.chao(cor === 'conf' ? 28 : cor === 'nao' ? 31 : 33, t, t + 2 * b, 0.3, 0.7);
  return F.lista;
}
'''
velho=s[i:j]
den=[l for l in velho.split('\n') if l.startswith("  else parte([[38, [57, 62, 66]]")]
assert len(den)==1
novo=novo.replace('@@DENOVO@@',den[0])
s=s[:i]+novo+s[j:]
a="import { RECUO } from './finais/recuoTempos';\n"; assert s.count(a)==1
s=s.replace(a,a+"import { CARD_LINE } from '../story/chapters';\nimport { wordMs } from '../story/writing';\nimport { C7_FINS, C7_PAREDE } from '../story/c7textos';\n")
open(f,'w').write(s)
f=B+'audio.ts'; s=open(f).read()
a="        : k === 'rolo' ? { notas: id === 'lancar' ? creditosSecretos(v) : creditos7(id, v), corta: 1.2 } : trecho7(id, k);"
assert s.count(a)==1
s=s.replace(a,"        : k === 'veredito' && id !== 'lancar' ? { notas: veredito7(id, v), corta: 0.9 } // (o cartão; os créditos seguem-se sem cortar nada: são a mesma peça)\n        : k === 'rolo' ? (id === 'lancar' ? { notas: creditosSecretos(v), corta: 1.2 } : { notas: creditos7(id, v) }) : trecho7(id, k);")
import re
m=re.search(r"import \{([^}]*)\} from './music7';",s); assert m
s=s.replace(m.group(0),m.group(0).replace('trecho7','trecho7, veredito7'))
open(f,'w').write(s)
f=B+'audioFim7.ts'; s=open(f).read()
a="    // ══ CUMPRIR ══\n    case 'conf.confirmado':"; assert s.count(a)==1
s=s.replace(a,"""    // ══ O CARTÃO DO VEREDITO, igual nos três ══ (`v` = quanto ele dura): a porta mais pesada do jogo, quando o nome entra; e outra vez, maior, com a palavra dele. (A música: music7.ts, `veredito7`)
    case 'conf.veredito':
    case 'nao.veredito':
    case 'denovo.veredito':
      [[0.25, 0.75], [palavras7(id as 'conf')[2], 1]].forEach(([t, f]) => {
        M.s('boom', 0.62 * f, 0.58, t, 1, 0, 340);
        M.s('door_shut', 0.42 * f, 0.5, t, 0.9, 0, 800);
        M.s('land', 0.26 * f, 0.42, t, 0.9, 0, 500);
      });
      return;

    // ══ CUMPRIR ══
    case 'conf.confirmado':""")
a="import type { Fim7 } from './music7';"; assert s.count(a)==1
s=s.replace(a,"import { palavras7, type Fim7 } from './music7';")
open(f,'w').write(s)
