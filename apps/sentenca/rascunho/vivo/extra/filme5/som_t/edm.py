exec(open('/tmp/claude-0/s/744101831698/scratchpad/ed.py').read())
P='/home/user/dungeon-depths/apps/sentenca/src/scene/musicConto.ts'
ed(P,[
("export function deixaConto(n: 1 | 2 | 3 | 4, ato: number, nome: string, vez: number): DeixaConto | null {\n",
"""export function deixaConto(n: 1 | 2 | 3 | 4 | 5, ato: number, nome: string, vez: number): DeixaConto | null {
  if (n === 5) {
    const d = historia5(nome);
    for (const q of d?.notas ?? []) q.vol *= NIVEL5;
    return d;
  }
"""),
])
s=open(P,encoding='utf8').read().rstrip('\n')+"""

// ══ A HISTÓRIA 5 · «TAMANHO ÚNICO» ══ (docs/cap6/historia5.md §6; docs/cap6/som.md) UMA RODA: uma valsa curta em Sol menor, de quatro compassos, que acaba na nota em que começa. Quem a
// toca passa-a ao seguinte, que entra na última nota: o violoncelo (o da manta), o clarinete grave (o alto), o corne-inglês (a pequena), a trompa (o largo).
// O TOQUE NO OMBRO corta-a sempre no mesmo lugar, no DÓ do terceiro compasso. Silêncio. E é o MANTO que a termina: enquanto passa de uns ombros para os outros, dó, lá, FÁ SUSTENIDO; e o
// sol, onde ela acaba e recomeça, cai quando o giz torna a tocar na parede. No plano 14 ela para no fá sustenido, com o giz. Falta uma nota: a harpa dá-a quando o Contador fecha a mão.
const RODA: [number, number][] = [[55, 1], [58, 1], [57, 1], [62, 2], [60, 1], [58, 1], [60, 1], [57, 1], [54, 3]]; // (doze batidas; depois, o sol)
const NIVEL5 = 1.14;

function historia5(nome: string): DeixaConto | null {
  const { out, n, long, pad, ressoa, canta, pizz, harpa, cel, timp } = oficina();
  const cala: DeixaConto = { notas: out, solta: 0.05 };
  // o chão da valsa, compasso a compasso: Sol menor, Si bemol, Dó menor, Ré
  const CHAO: [number, number, number][] = [[43, 55, 58], [46, 53, 58], [48, 55, 63], [50, 54, 57]];
  const valsa = (t: number, b: number, de: number, ate: number, v = 1, h = 1) => {
    for (let k = de; k < ate; k++) {
      const [r, x, y] = CHAO[k % 4];
      const u = t + (k - de) * 3 * b;
      pizz(r, u, 0.5 * v);
      for (const c of [1, 2]) [x, y].forEach((m, i) => (h ? harpa(m, u + c * b, 0.15 * v * h, 0.25 + i * 0.15, Math.max(0.35, b)) : pizz(m, u + c * b, 0.2 * v, 0.2)));
    }
  };
  // a mesma frase, a acabar no manto: dó, lá, fá sustenido, nos instantes do desenho (e o fá sustenido fica à espera)
  const manto = (inst: string, a: number, b: number, fim: number, vol: number, oit = 0, pan = 0) => {
    const o = { verb: 0.55, echo: 0.1, pan };
    n(0, inst, 60 + oit, vol * 0.8, { fadeIn: 0.12, hold: Math.max(0.05, a - 0.2), fadeOut: 0.3, ...o });
    n(a, inst, 57 + oit, vol * 0.9, { fadeIn: 0.05, hold: Math.max(0.05, b - a - 0.13), fadeOut: 0.3, ...o });
    long(inst, 54 + oit, b, fim + 2.5, vol, { fadeIn: 0.06, ...o });
    long('contrabass', 38, b, fim + 2.5, 0.2, { fadeIn: 0.25, verb: 0.5 });
  };
  switch (nome) {
    // ══ ATO 0 · nada além do giz ══ (nem a parede, ao abrir)
    case 'q0':
      return { notas: out, solta: 0.5 };

    // ══ ATO 1 · o violoncelo ══ o manto cai-lhe nos ombros, e está quente
    case 'c5veste': {
      const b = 0.58;
      canta('cello', RODA, 0, b, 0.42, { pan: -0.1, solto: 0.06, verb: 0.55 });
      ([[43, 0], [46, 1], [48, 2], [50, 3]] as const).forEach(([m, k]) => long('contrabass', m - 12, k * 3 * b, (k + 1) * 3 * b + 0.2, 0.24, { fadeIn: 0.3, verb: 0.5 }));
      pad('string_ensemble_1', [55, 58, 62], 0.1, 3 * b + 0.2, 0.13, 0.9);
      pad('string_ensemble_1', [53, 58, 62], 3 * b, 6 * b + 0.2, 0.13, 0.5);
      [55, 62, 67].forEach((m, i) => harpa(m, 0.05 + i * 0.09, 0.2, -0.1 + i * 0.15, 1.6));
      return { notas: out, solta: 0.3 };
    }
    // a mão não obedece: o começo da roda, outra vez, e outra; nunca passa da terceira nota. Vai com a palavra pela luz acima, cada vez mais fraco
    case 'c5prende': {
      let t = 0;
      ([[0.46, 1], [0.4, 0.95], [0.42, 0.85], [0.46, 0.74], [0.52, 0.6], [0.6, 0.45]] as const).forEach(([b, v], i) => {
        canta('cello', [[55, 1], [58, 1], [57, 1]], t, b, 0.38 * v, { pan: -0.1, solto: 0.1, verb: 0.5 });
        pizz(i % 2 ? 38 : 43, t, 0.4 * v);
        t += 3 * b;
      });
      long('contrabass', 31, 0, 9, 0.22, { fadeIn: 0.5, verb: 0.5 });
      long('string_ensemble_1', 62, 0.4, 7, 0.06, { fadeIn: 1.2, verb: 0.85 });
      return { notas: out, solta: 0.12 };
    }
    // a palavra sai pelo buraquinho: um degrau de harpa por palmo de luz (2,7 s)
    case 'c5sobe':
      [55, 58, 62, 67, 70, 74, 79, 82].forEach((m, i) => harpa(m, i * 0.36, 0.16 + 0.008 * i, -0.2 + i * 0.05, 1.3));
      cel(91, 2.72, 0.1, 0.1);
      return { notas: out, soma: true };
    // passam por ele: quase nada, e acaba antes de ela parar
    case 'c5passam':
      canta('cello', [[55, 1], [58, 1], [57, 2]], 0.5, 0.62, 0.17, { pan: -0.1, solto: 0.05, verb: 0.75 });
      n(0.2, 'contrabass', 43, 0.16, { fadeIn: 0.8, hold: 1.0, fadeOut: 1.2, verb: 0.6 });
      return { notas: out, solta: 1.2 };
    // outra palavra sobe, e outra. Ninguém vem
    case 'c5luz':
      canta('cello', [[55, 1], [58, 1], [57, 1.6]], 0, 0.3, 0.26, { pan: -0.05, solto: 0.08, verb: 0.7 });
      [67, 70, 74].forEach((m, i) => harpa(m, i * 0.3, 0.13, 0.1 + i * 0.08, 1.2));
      return { notas: out, soma: true };
    case 'c5vazia':
      long('contrabass', 38, 0, 6, 0.24, { fadeIn: 0.7, verb: 0.6 });
      long('cello', 54, 0.4, 6, 0.13, { fadeIn: 1.0, verb: 0.75 });
      return { notas: out, soma: true };
    // a bota
    case 'c5bota':
      timp(38, 0, 0.26, 1.2);
      return cala;

    // ══ ATO 2 · o clarinete ══ a roda, inteira enfim, no passo das botas; e o segundo toque no ombro corta-a
    case 'c5botas': {
      const b = 0.48;
      canta('cello', RODA, 0, b, 0.42, { pan: -0.15, solto: 0.08, verb: 0.45 });
      valsa(0, b, 0, 4, 0.9);
      timp(43, 0, 0.12, 0.6);
      return { notas: out, solta: 0.2 };
    }
    // O TOQUE: tudo cala, sempre igual (9, 11 e 12)
    case 'c5cala':
      return cala;
    case 'c5escorre9':
      manto('clarinet', 0.72, 1.15, 2.15, 0.38, 0, 0.1);
      return { notas: out, solta: 0.3 };
    case 'c5risca9': {
      const b = 0.5;
      canta('clarinet', RODA, 0, b, 0.42, { pan: 0.1, solto: 0.08, verb: 0.45 });
      valsa(0, b, 0, 4, 0.8);
      [55, 58, 62].forEach((m, i) => harpa(m, i * 0.03, 0.2, 0.1 * i, 1.2));
      // (livre: ri, salta, e pousa no quarto passo)
      [70, 74, 77, 82].forEach((m, i) => harpa(m, 2.22 + i * 0.07, 0.17, 0.2 + i * 0.05, 0.8));
      return { notas: out, solta: 0.1 };
    }
    // o frio
    case 'c5frio':
      n(0, 'clarinet', 55, 0.24, { fadeIn: 0.08, hold: 0.5, fadeOut: 1.4, verb: 0.7, pan: 0.1 });
      return { notas: out, solta: 0.25 };
    // de pontinhos: a mesma roda na celesta, fria e muito lenta; à volta dela, um ponto aqui, outro ali, dos pés para cima. Não chega ao fim
    case 'c5pontos': {
      let t = 0;
      for (const [m, d] of RODA.slice(0, 6)) cel(m + 24, t, 0.27, 0.05), (t += d * 0.66);
      [79, 86, 82, 91, 87, 94, 89, 91, 96, 94].forEach((m, i) => cel(m, 0.17 + i * 0.147, 0.07 + (i % 3) * 0.012, (i % 2 ? 1 : -1) * (0.2 + 0.05 * i)));
      long('contrabass', 43, 0.1, 6, 0.15, { fadeIn: 1.0, verb: 0.7 });
      pad('string_ensemble_1', [67, 70], 0.3, 6, 0.05, 1.4);
      return { notas: out, solta: 0.8 };
    }

    // ══ ATO 3 · o corne-inglês, a trompa ══ cada vez mais depressa; os de antes, por baixo
    case 'c5tamancos': {
      const b = 0.375;
      canta('clarinet', RODA, 0, b, 0.38, { pan: 0.15, solto: 0.08, verb: 0.4 });
      valsa(0, b, 0, 4, 0.85);
      canta('cello', [[55, 3], [58, 3], [60, 3]], 0, b, 0.15, { pan: -0.3, solto: 0.05 });
      return { notas: out, solta: 0.35 };
    }
    case 'c5escorre11':
      manto('english_horn', 0.48, 0.92, 1.9, 0.3, 12, -0.1);
      return { notas: out, solta: 0.3 };
    case 'c5risca11': {
      const b = 0.24;
      canta('english_horn', RODA, 0, b, 0.36, { oit: 1, pan: -0.15, solto: 0.05, verb: 0.35 });
      canta('clarinet', [[55, 3], [58, 1], [57, 1], [58, 1], [55, 1], [58, 1], [60, 1], [57, 3]], 0, b, 0.2, { pan: 0.3, solto: 0.05, verb: 0.35 });
      valsa(0, b, 0, 4, 0.85, 0.8);
      return { notas: out, solta: 0.08 };
    }
    case 'c5escorre12':
      manto('french_horn', 0.4, 0.68, 0.92, 0.42, 0, 0.1);
      return { notas: out, solta: 0.2 };
    // a trompa, e o começo da roda a entrar nos outros, um por compasso; e os cinco dedos caem nas batidas
    case 'c5risca12': {
      const b = 0.2958;
      canta('french_horn', RODA, 0, b, 0.46, { pan: 0.1, solto: 0.05, verb: 0.5 });
      canta('english_horn', [[70, 1], [74, 1], [72, 1], [70, 3], [69, 3]], 3 * b, b, 0.17, { pan: -0.3, solto: 0.05 });
      canta('clarinet', [[63, 1], [67, 1], [65, 1], [66, 3]], 6 * b, b, 0.19, { pan: 0.35, solto: 0.05 });
      canta('cello', [[50, 1], [54, 1], [57, 1]], 9 * b, b, 0.24, { pan: -0.2, solto: 0.05 });
      valsa(0, b, 0, 4, 1);
      ([[31, 0], [34, 3], [36, 6], [38, 9]] as const).forEach(([m, k], i) => long('contrabass', m, k * b, (k + 3) * b + 0.15, 0.2 + 0.04 * i, { fadeIn: 0.08, verb: 0.5 }));
      pad('string_ensemble_1', [54, 57, 62], 8.5 * b, 12.3 * b, 0.12, 0.8);
      for (let k = 0; k < 9; k++) timp(38, (9 + k / 3) * b, 0.05 + k * 0.014, 0.25);
      // (se o plano demorar, fica no fá sustenido)
      long('french_horn', 54, 12 * b, 12 * b + 6, 0.24, { fadeIn: 0.2 });
      return { notas: out, solta: 0.08 };
    }

    // ══ ATO 4 · todos, a única vez ══ a parede não acaba. Para de repente, na nota antes da última
    case 'c5recua': {
      const b = 0.4042;
      canta('french_horn', RODA, 0, b, 0.52, { pan: 0.15, solto: 0.04, verb: 0.6 });
      canta('english_horn', RODA, 0, b, 0.26, { oit: 1, pan: -0.25, solto: 0.04, verb: 0.55 });
      canta('string_ensemble_1', RODA, 0, b, 0.34, { oit: 1, pan: 0, solto: 0.03, verb: 0.7 });
      canta('flute', RODA, 0, b, 0.2, { oit: 2, pan: 0.3, solto: 0.05, verb: 0.6 });
      // (por baixo, os dois primeiros respondem com o começo dela, um compasso depois do outro)
      canta('cello', [[43, 3], [46, 1], [50, 1], [48, 1], [48, 3], [50, 1], [54, 1], [57, 1]], 0, b, 0.36, { pan: -0.2, solto: 0.04 });
      canta('clarinet', [[62, 3], [65, 3], [63, 1], [67, 1], [65, 1], [66, 3]], 0, b, 0.2, { pan: 0.35, solto: 0.04 });
      CHAO.forEach(([r, x, y], k) => {
        const t = k * 3 * b;
        long('contrabass', r - 12, t, t + 3 * b + 0.12, 0.42, { fadeIn: 0.03, verb: 0.5 });
        timp(r > 48 ? r - 12 : r, t, 0.3, 1.2);
        pad('voice_oohs', [x, y, [62, 65, 67, 66][k]], t, t + 3 * b + 0.1, 0.24, 0.25);
        for (const c of [1, 2]) [x, y, y + 12].forEach((m, i) => harpa(m, t + c * b, 0.2, -0.3 + i * 0.3, 0.6));
        pizz(r, t, 0.6);
      });
      n(0, 'tubular_bells', 67, 0.09, { fadeIn: 0.005, fadeOut: 2.4, verb: 1, pan: 0.1 });
      return { notas: out, solta: 0.08 };
    }

    // ══ ATO 5 · só a trompa e o giz ══ a roda, devagar; o fá sustenido acaba com o último risco, e não vem mais nada
    case 'q5':
      canta('french_horn', RODA.slice(0, 8), 0.02, 0.6, 0.34, { pan: 0.05, solto: 0.05, verb: 0.5 });
      n(5.42, 'french_horn', 54, 0.34, { fadeIn: 0.06, hold: 0.72, fadeOut: 0.14, verb: 0.4, pan: 0.05 });
      return { notas: out, solta: 0.09 };
    case 'c5fica':
      return cala;
    // O Contador fecha a mão (1,95 s depois de a parede voltar): a nota que faltava. Uma só, na harpa; as cordas dela ressoam, e a frase acabou
    case 'fecho': {
      const t = 1.95;
      harpa(67, t, 0.62, 0, 4.0);
      harpa(55, t + 0.004, 0.5, -0.05, 4.0);
      harpa(48 - 5, t + 0.008, 0.42, 0.05, 4.0);
      ressoa('orchestral_harp', 67, t + 0.9, 0.1, 5, 1.6, { fadeIn: 0.9 });
      ressoa('contrabass', 31, t + 0.03, 0.22, 7, 2.3, { fadeIn: 0.25, verb: 0.8 }, 1.3175);
      ressoa('cello', 43, t + 0.03, 0.2, 7, 2.3, { fadeIn: 0.35, verb: 0.8 }, 1.2675);
      ressoa('cello', 50, t + 0.05, 0.1, 6, 2.1, { fadeIn: 0.5, verb: 0.8, pan: -0.2 }, 1.2675);
      return { notas: out, solta: 0.1, fecho: true };
    }
  }
  return null;
}
"""
open(P,'w',encoding='utf8').write(s)
