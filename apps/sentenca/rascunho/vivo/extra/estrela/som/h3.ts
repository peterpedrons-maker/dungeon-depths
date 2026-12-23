
// ══ A HISTÓRIA 3 · «BALDE DE ÁGUA FRIA» (capítulo 5; docs/cap5/som.md) ══ Sol menor: a mesma rua, noutra casa do teclado. O tema dela não é uma melodia que
// se canta: é uma PALAVRA que passa de boca em boca (`PALAVRA`): três notas que descem depressa e um salto, um compasso só, sempre o mesmo ritmo. Cada porta
// que se abre diz uma nota dela; a fila a leva de mão em mão; diante da Casa ela acaba, no sol, e não há mais nada. As mesmas notas, descendo devagar em vez de
// saltar, são a luz fria. Na volta ela ganha uma nota na frente (ALGUÉM, `PALAVRA2`), fala por cima de si mesma, e a água não a apaga
const PALAVRA: [number, number][][] = [
  [[70, 1], [69, 0.5], [67, 0.5], [74, 2]],
  [[72, 1], [70, 0.5], [69, 0.5], [72, 2]],
  [[70, 1], [69, 0.5], [67, 0.5], [75, 2]],
  [[74, 1], [72, 0.5], [69, 0.5], [67, 2]],
];
const PALAVRA2: [number, number][] = [[62, 0.5], [67, 0.5], ...PALAVRA[0]];
// a batida dos baldes: o balde muda de mãos no 2 e no 4 de cada compasso (a cada 0,75 s, os tempos do plano 4)
const BALDE = 0.375;

function historia3(nome: string, vez: number): DeixaConto | null {
  const { out, n, long, pad, ressoa, canta, pizz, harpa, cel, timp } = oficina();
  const soma = { notas: out, soma: true };
  const b = BALDE;
  // um compasso da fila: o pé no 1 e no 3 (`r`, a raiz), as mãos no 2 e no 4 (`h`, o acorde). `c` = quanta gente (1 só o pé .. 4 todos)
  const fila = (t: number, r: number, h: number[], c: number, v = 1) => {
    pizz(r, t, 0.6 * v, -0.2, 0.35);
    pizz(r + 7 > 50 ? r - 5 : r + 7, t + 2 * b, 0.46 * v, -0.1, 0.35);
    n(t, 'contrabass', r > 40 ? r - 12 : r, 0.34 * v, { fadeIn: 0.015, hold: 0.3, fadeOut: 0.4, verb: 0.35 });
    if (c > 1) for (const k of [1, 3]) h.forEach((m, i) => pizz(m, t + k * b + i * 0.008, 0.34 * v, 0.1 + i * 0.2, 0.4));
    if (c > 2) for (let k = 0; k < 8; k++) harpa(h[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12, t + (k * b) / 2, (k % 2 ? 0.1 : 0.15) * v, 0.35 - (k % 4) * 0.1, 0.4);
    if (c > 3) {
      timp(r, t, 0.2 * v, 0.7);
      timp(r, t + 3 * b, 0.1 * v, 0.5);
    }
  };
  const SOL: [number, number[]] = [43, [55, 58, 62]];
  const FA3: [number, number[]] = [41, [53, 57, 60]];
  const MIB: [number, number[]] = [39, [55, 58, 63]];
  const RE: [number, number[]] = [38, [54, 57, 60]];
  switch (nome) {
    // a janela cresce na parede: é noite. As estrelas são pontos de harpa
    case 'abre':
      long('contrabass', 31, 0, 3.6, 0.3, { fadeIn: 1.0, verb: 0.55 });
      pad('voice_oohs', [55, 62], 0.1, 3.2, 0.13, 1.1);
      [[74, 0.5], [79, 0.85], [70, 1.15]].forEach(([m, t], i) => harpa(m, t, 0.16, -0.3 + i * 0.3, 1.6));
      return { notas: out, solta: 0.3 };

    // ══ ATO 0 · o clarão, e a palavra sozinha ══
    // quem dorme: uma nota grave, e mais nada
    case 'q0':
      long('contrabass', 31, 0, 9, 0.34, { fadeIn: 0.8, verb: 0.6 });
      long('cello', 43, 0.3, 9, 0.1, { fadeIn: 1.2, verb: 0.8 });
      return { notas: out, solta: 1.2 };
    // a janela branca: nenhum som. A nota também some
    case 'c3clarao':
      return { notas: out, solta: 0.12 };
    // o baque: a mesma nota, meio-tom acima. Ela fica por baixo da rua inteira
    case 'c3baque':
      timp(44, 0, 0.2, 2.6);
      long('contrabass', 32, 0.05, 14, 0.42, { fadeIn: 0.12, verb: 0.65 });
      long('contrabass', 44, 0.4, 14, 0.13, { fadeIn: 1.5, verb: 0.65 });
      long('cello', 44, 0.6, 14, 0.12, { fadeIn: 1.6, verb: 0.8 });
      return { notas: out, solta: 0.1 };
    // cada porta que se abre diz uma nota da palavra; quando ela sai do quadro, a última (o salto). Ninguém ainda a disse inteira
    case 'c3porta':
    case 'c3sai': {
      const k = nome === 'c3sai' ? 3 : Math.min(3, vez) - 1;
      const m = [58, 57, 55, 62][k];
      harpa(m, 0.06, 0.27 + 0.03 * k, [0.35, 0, -0.35, -0.6][k], 1.8);
      pizz(m, 0.06, 0.3 + 0.04 * k, [0.35, 0, -0.35, -0.6][k], 0.7);
      return soma;
    }

    // ══ ATO 1 · os baldes ══ (três compassos, quatro, três: 4,5 + 6 + 4,5 s, os tempos dos planos)
    // cada balde que entra na água soma um instrumento: o pé; as mãos; a harpa; o tambor
    case 'q1':
      fila(0, ...SOL, 1);
      n(1.0 * b, 'pizzicato_strings', 55, 0.3, { fadeIn: 0.003, fadeOut: 0.6, hold: 0.2, verb: 0.4 });
      fila(4 * b, ...SOL, 2);
      for (let k = 1; k < 8; k++) harpa([67, 70, 74][k % 3], (4 + k / 2) * b, k % 2 ? 0.1 : 0.14, 0.35 - (k % 4) * 0.1, 0.4);
      fila(8 * b, ...RE, 4);
      canta('clarinet', [[62, 1], [66, 1], [69, 1], [72, 1]], 8 * b, b, 0.17, { pan: -0.2, solto: 0.08 });
      for (let k = 0; k < 6; k++) timp(38, (10 + k / 3) * b, 0.05 + k * 0.025, 0.3);
      for (let i = 3; i < 6; i++) fila(4 * i * b, ...SOL, 4, 0.8); // (se o plano demorar)
      return { notas: out, pulso: 2 * b, solta: 0.25 };
    // a fila: a palavra inteira, de um instrumento ao outro a cada compasso, como o balde
    case 'c3fila': {
      [SOL, FA3, MIB, RE].forEach((c, i) => fila(4 * i * b, ...c, 4, 1.02));
      long('contrabass', 31, 0, 6.2, 0.16, { fadeIn: 0.1, verb: 0.4 });
      canta('clarinet', PALAVRA[0], 0, b, 0.3, { pan: -0.4, solto: 0.06 });
      canta('french_horn', PALAVRA[1], 4 * b, b, 0.42, { oit: -1, pan: -0.1, solto: 0.06, verb: 0.65 });
      canta('flute', PALAVRA[2], 8 * b, b, 0.27, { pan: 0.2, solto: 0.06 });
      canta('clarinet', PALAVRA[2], 8 * b, b, 0.2, { oit: -1, pan: 0, solto: 0.06 });
      canta('french_horn', PALAVRA[3], 12 * b, b, 0.42, { oit: -1, pan: 0.4, solto: 0.06, verb: 0.65 });
      canta('clarinet', PALAVRA[3], 12 * b, b, 0.24, { pan: 0.3, solto: 0.06 });
      [[55, 62], [57, 60], [58, 63], [57, 62]].forEach((a, i) => pad('voice_oohs', a, 4 * i * b, 4 * (i + 1) * b + 0.2, 0.1 + 0.02 * i, 0.3));
      [SOL, FA3, SOL].forEach((c, i) => fila((16 + 4 * i) * b, ...c, 4, 0.8)); // (se o plano demorar)
      return { notas: out, pulso: 2 * b, espera: true, folga: 0.2, solta: 0.3 };
    }
    // a subida: longe, e cada compasso um degrau acima; quando correm, tudo dobra
    case 'c3sobem': {
      const G: [number, number[], number][] = [[36, [55, 60, 63], 5], [38, [57, 62, 65], 7], [39, [58, 63, 67], 8]];
      G.forEach(([r, h, d], i) => {
        const t = 4 * i * b;
        fila(t, r, h, 4, 0.72 + 0.16 * i);
        const cel1 = PALAVRA[0].map(([m, u]): [number, number] => [m + d, u]);
        canta('clarinet', cel1, t, b, 0.18 + 0.03 * i, { oit: -1, pan: -0.25, solto: 0.05 });
        canta(i < 1 ? 'french_horn' : 'flute', cel1, t, b, i < 1 ? 0.24 : 0.18 + 0.05 * (i - 1), { oit: i < 1 ? -1 : 0, pan: 0.2, solto: 0.05 });
        if (i > 0) canta('french_horn', cel1, t, b, 0.26 + 0.08 * i, { oit: -1, pan: 0.3, solto: 0.05, verb: 0.7 });
        pad('string_ensemble_1', h, t, t + 4 * b + 0.15, 0.06 + 0.035 * i, 0.35);
      });
      for (let k = 0; k < 12; k++) pizz(k % 2 ? 51 : 39, (6 + k / 2) * b, 0.2 + k * 0.02, k % 2 ? 0.3 : -0.3, 0.35);
      for (let k = 0; k < 8; k++) timp(39, (8 + k / 2) * b, 0.07 + k * 0.012, 0.3);
      for (let i = 3; i < 5; i++) fila(4 * i * b, 39, [58, 63, 67], 4, 0.9); // (se o plano demorar)
      return { notas: out, pulso: 2 * b, espera: true, folga: 0.2, solta: 0.3 };
    }

    // ══ ATO 2 · não há fogo ══
    // a chegada: sete batidas em cima do ré, a palavra partida em pedaços que correm. Falta uma nota
    case 'q2': {
      long('contrabass', 38, 0, 5, 0.42, { fadeIn: 0.03, verb: 0.45 });
      long('contrabass', 26, 0, 5, 0.3, { fadeIn: 0.03, verb: 0.45 });
      [62, 66, 69, 72].forEach((m, i) => n(0, 'string_ensemble_1', m, 0.17, { fadeIn: 2.3, hold: 0.4, fadeOut: 0.3, verb: 0.7, pan: -0.45 + i * 0.3 }));
      for (let k = 0; k < 7; k++) {
        pizz(k % 2 ? 50 : 38, k * b, 0.48 + k * 0.02, k % 2 ? 0.25 : -0.25, 0.35);
        pizz(k % 2 ? 57 : 54, (k + 0.5) * b, 0.28 + k * 0.02, 0.1, 0.35);
      }
      for (let k = 0; k < 21; k++) timp(38, (k * b) / 3, 0.05 + k * 0.009, 0.25);
      const corre: [number, number][] = [74, 72, 70, 69, 74, 72, 70, 69, 74, 75, 77, 74, 75, 77].map((m) => [m, 0.5]);
      canta('clarinet', corre, 0, b, 0.24, { pan: -0.3, solto: 0.04 });
      canta('french_horn', [[62, 2], [62, 2], [66, 1], [69, 2]], 0, b, 0.36, { pan: 0.3, solto: 0.06, verb: 0.65 });
      canta('flute', corre.slice(8), 4 * b, b, 0.22, { pan: 0.15, solto: 0.04 });
      return { notas: out, pulso: 2 * b, espera: true, folga: 0.2, solta: 0.25 };
    }
    // os braços param: a frase acaba, na nota dela. Um sol só, sem acorde, e ele morre sozinho
    case 'c3param':
      pizz(43, 0, 0.62, -0.1, 0.8);
      pizz(55, 0.005, 0.42, 0.1, 0.8);
      [43, 55, 67].forEach((m, i) => harpa(m, i * 0.012, 0.36 - i * 0.04, -0.1 + i * 0.1, 2.6));
      ressoa('contrabass', 43, 0, 0.36, 4.5, 1.2, { fadeIn: 0.012, verb: 0.85 });
      ressoa('clarinet', 67, 0, 0.22, 3.4, 0.95, { fadeIn: 0.03, pan: -0.2 });
      ressoa('flute', 67, 0, 0.14, 3.4, 0.95, { fadeIn: 0.04, pan: 0.2 });
      return { notas: out, solta: 0.06 };
    // o vento, e uma nota grave
    case 'c3vento':
      long('contrabass', 31, 0.2, 9, 0.26, { fadeIn: 1.6, verb: 0.65 });
      return { notas: out, solta: 1.2 };
    // a mão na pedra, e tira depressa: uma nota curta. Outra vez, e deixa: ela se abre
    case 'c3encosta':
      harpa(62, 0.03, 0.2, -0.05, 0.35);
      return soma;
    case 'c3deixa':
      [58, 65].forEach((m, i) => harpa(m, 0.04 + i * 0.14, 0.24, -0.1 + i * 0.2, 2.4));
      long('voice_oohs', 58, 0.2, 7, 0.13, { fadeIn: 1.4, pan: -0.2 });
      long('voice_oohs', 65, 0.4, 7, 0.11, { fadeIn: 1.6, pan: 0.2 });
      return soma;
    // as duas mãos abertas: a palavra, devagar, que em vez de saltar desce para casa. Não era nada
    case 'c3palmas':
      canta('clarinet', [[70, 1], [69, 0.5], [67, 0.5], [65, 2.6]], 0.05, 0.46, 0.22, { pan: -0.1, solto: 0.5, verb: 0.75 });
      long('voice_oohs', 62, 0.1, 4, 0.12, { fadeIn: 0.7 });
      harpa(46, 0.05, 0.22, 0, 2.6);
      return soma;

    // ══ ATO 3 · a luz fria ══
    case 'q3':
      pad('voice_oohs', [58, 65], 0, 4, 0.12, 0.8); // (se o fio demorar)
      long('contrabass', 34, 0, 4, 0.2, { fadeIn: 0.9, verb: 0.65 });
      return { notas: out, solta: 1.4 };
    // um ponto, uma nota, a cada meio segundo: a palavra de novo, só que caindo, um degrau mais baixo a cada volta
    case 'c3fio': {
      const L = [94, 93, 91, 86, 89, 87, 86, 82, 86, 84, 82, 77, 82, 81, 79, 74];
      L.forEach((m, i) => cel(m, i * 0.5, 0.2 - (i % 4 ? 0.035 : 0) + i * 0.002, 0.25 * Math.sin(i * 1.3)));
      [[34, [58, 65]], [31, [58, 62]], [39, [55, 63]], [38, [57, 62]]].forEach(([r, h], i) => {
        long('contrabass', r as number, i * 2, i * 2 + 2.3, 0.22, { fadeIn: 0.4, verb: 0.65 });
        pad('voice_oohs', h as number[], i * 2, i * 2 + 2.3, 0.13, 0.5);
      });
      return { notas: out, solta: 1.0 };
    }
    // a mão dela na luz
    case 'c3mao':
      [58, 65, 70, 74, 77].forEach((m, i) => harpa(m, 0.03 + i * 0.085, 0.2 - i * 0.012, -0.3 + i * 0.15, 2.0));
      return soma;
    // o braço pousa no ombro
    case 'c3ombro':
      pad('string_ensemble_1', [55, 58, 63], 0, 3.4, 0.12, 0.6);
      long('cello', 51, 0, 3.4, 0.2, { fadeIn: 0.4, pan: -0.2 });
      return soma;
    // pela trinca, para baixo: cada nota mais longe da outra, e mais funda. (A última é de `c3some`)
    case 'c3trinca': {
      const L: [number, number][] = [[79, 0], [77, 0.42], [74, 0.88], [70, 1.38], [67, 1.92], [65, 2.5], [62, 3.12], [58, 3.76]];
      L.forEach(([m, t], i) => {
        if (i < 5) cel(m, t, 0.19 - i * 0.012, 0.1);
        if (i > 2) harpa(m, t, 0.1 + i * 0.025, 0.05, 2.0);
      });
      long('contrabass', 43, 0, 1.6, 0.2, { fadeIn: 0.4, verb: 0.75 });
      long('contrabass', 39, 1.3, 3.0, 0.24, { fadeIn: 0.4, verb: 0.8 });
      long('contrabass', 36, 2.7, 7, 0.28, { fadeIn: 0.4, verb: 0.9 });
      long('voice_oohs', 55, 0.2, 3.4, 0.09, { fadeIn: 0.8, verb: 1 });
      return { notas: out, solta: 1.0 };
    }
    // a luz some: a nota mais grave de todas
    case 'c3some':
      harpa(43, 0.02, 0.3, 0, 3.0);
      ressoa('contrabass', 31, 0, 0.42, 4, 1.6, { fadeIn: 0.05, verb: 1 });
      return { notas: out, solta: 0.8 };

    // ══ ATO 4 · a volta ══
    // a mesma palavra, no passo de quem volta: só a harpa
    case 'q4': {
      const d = 0.625;
      let t = 0.25;
      for (const c of [...PALAVRA, PALAVRA[0], PALAVRA[1]]) for (const [m, u] of c) harpa(m, t, 0.29, 0.05, 1.5), (t += u * d);
      [43, 41, 39, 38, 43, 41].forEach((m, i) => {
        harpa(m, 0.25 + i * 4 * d, 0.27, -0.25, 2.2);
        harpa(m + 12, 0.25 + (i * 4 + 2) * d, 0.17, -0.15, 1.6);
      });
      return { notas: out, solta: 2.2 };
    }
    // a praça: a palavra já está lá, com uma nota a mais na frente. Cinco batidas em cima de quatro: cada roda a diz num tempo, e nenhuma espera a outra
    case 'c3praca': {
      long('contrabass', 31, 0, 11.6, 0.24, { fadeIn: 0.9, verb: 0.5 });
      pad('voice_oohs', [55, 62], 0.2, 11.6, 0.09, 1.4);
      const R: [number, number, number, number, number][] = [[0.4, 0, -0.55, 0.23, 6], [1.0, -1, 0.55, 0.22, 5], [2.1, 0, 0.2, 0.15, 5], [2.9, -1, -0.2, 0.17, 4], [3.6, 1, 0.75, 0.08, 4]];
      R.forEach(([t0, oit, p, v, voltas], i) => {
        let t = t0;
        for (let k = 0; k < voltas; k++) {
          const w = v * (t > 5.8 ? 0.55 : Math.min(1, 0.75 + t * 0.06)); // (no plano 12, mais longe)
          for (const [m, u] of PALAVRA2) (i % 2 ? pizz(m + oit * 12, t, w * 1.7, p, 0.5) : harpa(m + oit * 12, t, w, p, 0.7)), (t += u * b);
          t += (i % 3) * 0.5 * b;
        }
      });
      return { notas: out, solta: 1.4 };
    }
    // e agora na boca dele: a palavra inteira, numa voz só
    case 'c3fala':
      canta('cello', PALAVRA2, 0.05, 0.36, 0.46, { oit: -1, pan: -0.15, solto: 0.08, verb: 0.5 });
      canta('clarinet', PALAVRA2, 0.05, 0.36, 0.22, { oit: 0, pan: -0.1, solto: 0.08, verb: 0.55 });
      timp(43, 0.05, 0.12, 1.0);
      return soma;
    // ela ergue o balde cheio: a flauta, sozinha, por cima do murmúrio. Ele não para para ouvir
    case 'c3cheio':
      canta('flute', [[62, 1], [67, 1], [74, 4.2]], 0.05, 0.42, 0.3, { pan: 0.1, solto: 0.5, verb: 0.75, echo: 0.15 });
      return soma;
    case 'c3baixa':
      canta('flute', [[72, 1], [70, 1], [69, 2.2]], 0.05, 0.4, 0.24, { pan: 0.1, solto: 0.7, verb: 0.85, echo: 0.15 });
      return soma;

    // ══ ATO 5 · a palavra na água ══ a harpa sozinha
    case 'q5':
      harpa(43, 0.1, 0.27, -0.2, 2.6);
      harpa(50, 0.5, 0.2, -0.1, 2.2);
      harpa(62, 0.95, 0.2, 0.05, 2.0);
      return { notas: out, solta: 1.0 };
    // a água cai em cima dela: as notas se partem e se espalham; na água mansa, elas voltam devagar, na ordem
    case 'c3despeja': {
      [86, 82, 79, 74, 70, 67].forEach((m, i) => harpa(m, 0.03 + i * 0.055, 0.17 + i * 0.012, 0.3 - i * 0.1, 0.8));
      const Q: [number, number][] = [[82, 0.4], [69, 0.47], [79, 0.52], [86, 0.63], [70, 0.72], [81, 0.8], [74, 0.94], [67, 1.03], [93, 1.18], [77, 1.36], [81, 1.56], [86, 1.8]];
      Q.forEach(([m, t], i) => harpa(m, t, 0.27 * Math.pow(0.88, i), (i % 2 ? 1 : -1) * (0.15 + i * 0.06), 0.7));
      harpa(55, 0.4, 0.24, -0.1, 1.8);
      let t = 2.0;
      for (const [m, u] of PALAVRA[0]) harpa(m, t, 0.18 + (t - 2) * 0.05, 0, 1.6), (t += u * 0.4);
      return { notas: out, solta: 0.8 };
    }
    // o balde vazio na laje; os glifos se juntam: a palavra vai dizer a última nota
    case 'c3vazio':
      harpa(38, 0.02, 0.24, -0.2, 2.0);
      harpa(50, 0.03, 0.2, -0.1, 2.0);
      harpa(74, 0.2, 0.27, 0, 1.4);
      harpa(72, 0.76, 0.27, 0, 1.2);
      harpa(69, 1.03, 0.28, 0, 1.2);
      harpa(57, 0.76, 0.17, -0.1, 1.4);
      return soma;
    // inteira outra vez: ré, dó, lá, SOL. O tema chega ao fim, num Sol menor inteiro: um ataque só, que ressoa sozinho por cima da parede
    case 'c3inteiros':
    case 'fecho': {
      timp(43, 0, 0.2, 2.8);
      [43, 50, 55, 58, 62, 67, 70, 74].forEach((m, i) => harpa(m, i * 0.07, 0.33 - i * 0.012, -0.35 + i * 0.1, 3.0));
      n(0.02, 'tubular_bells', 67, 0.12, { fadeIn: 0.005, fadeOut: 3.0, verb: 1, pan: 0.2 });
      ressoa('contrabass', 43, 0, 0.36, 7, 2.4, { verb: 0.8 });
      ressoa('contrabass', 31, 0, 0.32, 7, 2.3, { verb: 0.8 });
      ressoa('cello', 50, 0.02, 0.25, 7, 2.4, { fadeIn: 0.12, pan: -0.25 });
      [55, 58, 62].forEach((m, i) => ressoa('string_ensemble_1', m, 0.03 + i * 0.03, 0.18, 7, 2.4, { fadeIn: 0.18, pan: -0.3 + i * 0.3 }));
      [55, 62].forEach((m, i) => ressoa('voice_oohs', m, 0.05, 0.25, 7, 2.4, { fadeIn: 0.25, pan: i ? 0.3 : -0.3 }));
      ressoa('flute', 67, 0, 0.21, 6, 2.0, { fadeIn: 0.06, pan: 0.1, echo: 0.15 });
      harpa(82, 1.95, 0.13, 0.3, 2.6);
      cel(86, 3.0, 0.05, 0.35);
      return { notas: out, solta: 0.8, fecho: true };
    }
  }
  return null;
}
