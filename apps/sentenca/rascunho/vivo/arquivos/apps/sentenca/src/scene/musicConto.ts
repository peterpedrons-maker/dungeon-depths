// A MÚSICA DOS FILMES DO CONTADOR (docs/cap4/historias_contador.md; docs/cap4/som.md, «Os filmes do Contador»). Da família de «Antes da Luz» (musicPrologo.ts:
// os mesmos instrumentos gravados, a mesma sala), com outro caráter: é DIA. Fá maior, o relativo do Ré menor do prólogo; clarinete, pizzicato e trompa, que lá
// não tocam.
// NENHUM RELÓGIO PRÓPRIO. A música é uma lista de DEIXAS: o ato que muda (`q0`..`q4`) e os sons de dentro dos planos (`c1corda`, `c1luz`...) chamam cada um
// o seu trecho (audio.ts, `contoDeixa`), e cada trecho sabe segurar uns segundos a mais. Um plano mais longo, mais curto ou pulado não corta nada. Tudo anda
// no mesmo pulso (PULSO): com `espera`, o trecho novo entra na batida seguinte do que está tocando.
//
// O TEMA DO MENINO (`TEMA`): seis notas de brincar de roda (lá, dó, RÉ... dó, lá, SOL), que sobem e param numa nota que não acaba a frase: uma ideia. Nasce na
// flauta sozinha, no silêncio (ato 2); vira o canto de quem puxa a corda, no grave; cresce com os anos; é a luz que entra; é a cidade inteira diante da Casa
// pronta. Na sombra, UMA nota muda: o lá desce meio-tom (`TEMA_SOMBRA`). É por essa porta que a história 2 entra.
// Não usa o tema do jogo (o da estrela) nem o do Escrivão, nem o cravo dele.
import type { Note2 } from './music2';

export interface DeixaConto {
  notas: Note2[];
  pulso?: number; // (s) a batida deste trecho; sem ela, ele não tem pulso
  espera?: boolean; // entra na próxima batida do trecho que está tocando
  solta?: number; // (s) em quanto tempo o anterior some
  soma?: boolean; // toca por cima, sem soltar nada
  fecho?: boolean; // o ÚLTIMO ACORDE do filme: ninguém o solta (só quem pula); ressoa por cima da volta à parede até sumir na cidade
}

export const PULSO = 0.65;
// (nota, em batidas)
export const TEMA: [number, number][] = [[69, 1], [72, 1], [74, 2], [72, 1], [69, 1], [67, 2]];
export const TEMA_SOMBRA: [number, number][] = [[69, 1], [72, 1], [74, 2], [72, 1], [68, 1], [67, 2]];

// os instrumentos que os filmes usam (os de um capítulo só são decodificados quando o filme começa e soltos quando ele acaba)
export const CONTO_INST = ['contrabass', 'cello', 'orchestral_harp', 'celesta', 'flute', 'string_ensemble_1', 'voice_oohs', 'choir_aahs', 'tubular_bells', 'timpani', 'clarinet', 'pizzicato_strings', 'french_horn', 'english_horn'];

type O = Note2['o'];

// `nome` = 'abre' (o desenho cresce na parede), `q` + ato, ou o som do plano; `vez` = quantas vezes ele já soou neste ato (1 = a primeira)
export function deixaConto(n: 1 | 2, ato: number, nome: string, vez: number): DeixaConto | null {
  return n === 1 ? historia1(ato, nome, vez) : null; // (a história 2, «Noite em Claro»: entra aqui, no mesmo formato)
}

function historia1(ato: number, nome: string, vez: number): DeixaConto | null {
  const out: Note2[] = [];
  const B = PULSO;
  const n = (t: number, inst: string, midi: number, vol: number, o: O = {}) => out.push({ t, inst, midi, vol, o });
  // uma nota longa de [a, b] s (as gravações têm ~3 s: renovada e cruzada, como em musicPrologo.ts)
  const long = (inst: string, midi: number, a: number, b: number, vol: number, o: O = {}) => {
    for (let at = a, first = true; at < b - 0.5; at += 2.4, first = false) {
      const end = Math.min(at + 3.0, b);
      const fi = first ? (o.fadeIn ?? 0.6) : 0.9;
      const fo = Math.max(0.4, Math.min(1.3, end - at - fi));
      n(at, inst, midi, vol, { verb: 0.8, ...o, fadeIn: fi, fadeOut: fo, hold: Math.max(0, end - at - fi - fo) });
    }
  };
  const pad = (inst: string, ms: number[], a: number, b: number, vol: number, fadeIn = 0.8) => ms.forEach((m, i) => long(inst, m, a + i * 0.06, b, vol, { fadeIn, verb: 0.85, pan: (i - (ms.length - 1) / 2) * 0.4 }));
  // uma nota que RESSOA: entra e morre sozinha, em `secs` s, como uma corda solta (as gravações têm ~3 s: pedaços cruzados, cada um mais fraco)
  const ressoa = (inst: string, midi: number, t: number, vol: number, secs: number, tau: number, o: O = {}) => {
    const p = 1.3;
    for (let u = 0; u < secs; u += p) n(t + u, inst, midi, vol * Math.exp(-u / tau), { verb: 0.9, ...o, fadeIn: u ? p : (o.fadeIn ?? 0.04), hold: u ? 0.05 : Math.max(0, p - (o.fadeIn ?? 0.04)), fadeOut: p });
  };
  // uma frase cantada: (nota, batidas), ligada; `solo` = quanto a nota se solta antes da próxima
  const canta = (inst: string, notas: [number, number][], t: number, b: number, vol: number, o: O & { oit?: number; solto?: number } = {}) => {
    const { oit = 0, solto = 0.12, ...r } = o;
    let at = t;
    for (const [m, d] of notas) {
      const s = d * b;
      n(at, inst, m + oit * 12, vol, { fadeIn: 0.05, hold: Math.max(0.05, s - 0.05 - solto), fadeOut: solto + 0.22, verb: 0.6, echo: 0.12, ...r });
      at += s;
    }
    return at;
  };
  const pizz = (m: number, t: number, vol: number, pan = -0.15, verb = 0.4) => n(t, 'pizzicato_strings', m, vol, { fadeIn: 0.003, fadeOut: 0.7, hold: 0.25, verb, pan });
  const harpa = (m: number, t: number, vol: number, pan = 0.2, fo = 1.1) => n(t, 'orchestral_harp', m, vol, { fadeIn: 0.004, fadeOut: fo, verb: 0.65, echo: 0.2, pan });
  const cel = (m: number, t: number, vol: number, pan = 0) => n(t, 'celesta', m, vol, { fadeIn: 0.005, fadeOut: 0.9, verb: 0.9, echo: 0.4, pan });
  const timp = (m: number, t: number, vol: number, fo = 1.0) => n(t, 'timpani', m, vol, { fadeIn: 0.003, fadeOut: fo, verb: 0.7 });
  // o CHÃO DA RUA: um compasso de quatro batidas em três (o balanço de quem anda carregando coisa). `f` = baixo, quinta; `h` = o acorde da harpa, no contratempo
  const rua = (t: number, f: [number, number], h: [number, number], v = 1) => {
    pizz(f[0], t, 0.62 * v);
    pizz(f[1], t + B, 0.44 * v, 0.1);
    for (const u of [2 / 3, 5 / 3]) for (const m of h) harpa(m, t + u * B, 0.2 * v, m === h[0] ? 0.3 : 0.45, 0.45);
  };
  const FA: [[number, number], [number, number]] = [[41, 48], [65, 69]];
  const DO: [[number, number], [number, number]] = [[36, 43], [64, 70]];
  const SIB: [[number, number], [number, number]] = [[46, 53], [65, 70]];
  // O CANTO DA CORDA: um compasso de quatro batidas; a 1ª é o pé que firma, a 3ª é o puxão (`raiz2` = o baixo dela)
  const puxa = (t: number, raiz: number, v: number, vozes: number[] = [], raiz2 = raiz) => {
    timp(raiz, t, 0.3 * v);
    timp(raiz2, t + 2 * B, 0.19 * v, 0.7);
    n(t, 'contrabass', raiz, 0.46 * v, { fadeIn: 0.02, hold: 0.6, fadeOut: 0.6, verb: 0.4 });
    n(t + 2 * B, 'contrabass', raiz2, 0.38 * v, { fadeIn: 0.02, hold: 0.5, fadeOut: 0.6, verb: 0.4 });
    [raiz, raiz + 7, raiz2, raiz2 + 7].forEach((m, k) => pizz(m, t + k * B, (k % 2 ? 0.34 : 0.5) * v, k % 2 ? 0.2 : -0.2));
    for (const m of vozes) n(t + 2 * B, 'choir_aahs', m, 0.24 * v, { fadeIn: 0.05, hold: 0.45, fadeOut: 0.6, verb: 0.8, pan: (m % 5) * 0.2 - 0.4 });
  };

  switch (nome) {
    // o desenho cresce na parede (~1,3 s até o filme): a luz do dia chegando, sem melodia
    case 'abre':
      long('contrabass', 41, 0, 3.5, 0.34, { fadeIn: 1.0, verb: 0.5 });
      pad('voice_oohs', [53, 60], 0, 3.2, 0.2, 1.1);
      harpa(60, 0.75, 0.2, -0.2);
      harpa(65, 1.1, 0.24, 0);
      return { notas: out, solta: 0.3 };

    // ══ ATO 0 · a cidade e a lei pequena ══
    // a rua de dia: a cantiga no clarinete (quatro compassos de quatro batidas, 10,4 s); se o plano demorar, sobra o chão dela
    case 'q0': {
      long('contrabass', 41, 0, 15.6, 0.26, { fadeIn: 0.5, verb: 0.5 });
      pad('voice_oohs', [53, 60], 0.1, 15.6, 0.16, 1.0); // (sem a terça: serve em todos os acordes da cantiga)
      const base = [FA, FA, DO, DO, FA, SIB, DO, FA];
      base.forEach((c, i) => rua(i * 2 * B, c[0], c[1]));
      [FA, SIB, DO, FA].forEach((c, i) => rua((8 + i) * 2 * B, c[0], c[1], 0.7));
      const T = 2 / 3;
      canta('clarinet', [[69, T], [70, 1 - T], [72, 1], [69, T], [67, 1 - T], [65, 1], [67, T], [69, 1 - T], [70, 1], [67, 1], [60, 1], [69, T], [70, 1 - T], [72, 1], [74, T], [72, 1 - T], [70, 1], [67, T], [69, 1 - T], [64, 1], [65, 1.8]], 0, B, 0.23, { pan: -0.2, solto: 0.08 });
      return { notas: out, pulso: B, solta: 1.0 };
    }
    // o último tijolo: um fecho pequeno
    case 'c1tijolo':
      harpa(77, 0.05, 0.26, 0.1);
      harpa(84, 0.05 + B / 3, 0.22, 0.2);
      return { notas: out, soma: true };
    // o jarro cai: a cantiga para no meio. Os dois se apontam: duas notas que não combinam, uma de cada lado
    case 'jarro':
      if (ato !== 0) return null;
      [[47, 0.95, -0.6], [53, 1.3, 0.6], [47, 1.85, -0.6], [53, 2.15, 0.6]].forEach(([m, t, p], i) => {
        pizz(m, t, 0.6 - i * 0.04, p, 0.6);
        pizz(m + 12 > 60 ? m : m + 12, t + 0.02, 0.26, p, 0.6);
      });
      pad('string_ensemble_1', [59, 65], 0.5, 7, 0.09, 1.2);
      return { notas: out, solta: 0.14 };
    // o dado rola e perde força: a harpa vai parando com ele
    case 'c1rola':
      [0, 0.09, 0.19, 0.3, 0.43, 0.58, 0.76].forEach((t, i) => harpa(i % 2 ? 68 : 65, t, 0.28 - i * 0.022, 0.4 - i * 0.07, 0.4));
      long('cello', 48, 0, 3, 0.12, { fadeIn: 0.5 });
      return { notas: out, solta: 0.5 };
    // na quina, nada: só um fio, muito alto
    case 'c1quina':
      long('string_ensemble_1', 84, 0.1, 6, 0.045, { fadeIn: 0.6, verb: 0.95 });
      return { notas: out, solta: 0.12 };
    // parou: a briga acabou. A cantiga volta em duas vozes (o clarinete embaixo, a flauta em cima), e fecha
    case 'c1para': {
      n(0, 'contrabass', 41, 0.5, { fadeIn: 0.02, hold: 1.0, fadeOut: 1.0, verb: 0.5 });
      timp(41, 0, 0.2);
      [65, 69, 72, 77].forEach((m, i) => harpa(m, 0.02 + i * 0.05, 0.3 - i * 0.02, -0.1 + i * 0.1, 1.4));
      n(0.02, 'tubular_bells', 77, 0.07, { fadeIn: 0.005, fadeOut: 2.0, verb: 1 });
      pad('voice_oohs', [53, 57, 60], 0, 2.4, 0.24, 0.3);
      const t = 2 * B;
      const T = 2 / 3;
      [FA, SIB, DO, FA].forEach((c, i) => rua(t + i * 2 * B, c[0], c[1], 0.95));
      canta('flute', [[69, T], [70, 1 - T], [72, 1], [74, T], [72, 1 - T], [70, 1], [67, T], [69, 1 - T], [64, 1], [65, 2.4]], t, B, 0.26, { pan: 0.25, solto: 0.08 });
      canta('clarinet', [[65, T], [67, 1 - T], [69, 1], [70, T], [69, 1 - T], [67, 1], [64, T], [65, 1 - T], [58, 1], [57, 2.4]], t, B, 0.16, { pan: -0.25, solto: 0.08 });
      pad('voice_oohs', [53, 60], t, t + 8 * B, 0.15, 0.8);
      long('contrabass', 41, t + 6 * B, 13, 0.3, { fadeIn: 0.4, verb: 0.5 });
      pad('voice_oohs', [53, 57, 60], t + 8 * B, 13, 0.14, 0.8);
      return { notas: out, pulso: B, solta: 0.2 };
    }
    // o caco encaixa (o dó serve em qualquer acorde da cantiga)
    case 'c1encaixa':
      harpa(72, 0.03, 0.24, -0.1);
      harpa(84, 0.03 + B / 3, 0.22, 0.1);
      return { notas: out, soma: true };

    // ══ ATO 1 · o celeiro e a cidade partida: o chão some ══
    // o escuro do celeiro: um grave que não é o da cantiga; as pegadas, em trítono, indo embora para a porta; o começo da cantiga, sem cor, que para
    case 'q1': {
      long('contrabass', 28, 0.35, 9, 0.34, { fadeIn: 0.5, verb: 0.6 });
      n(0.35, 'timpani', 40, 0.24, { fadeIn: 0.02, fadeOut: 2.0, verb: 0.95 });
      pad('string_ensemble_1', [52, 53], 0.6, 9, 0.12, 1.6);
      for (let i = 0; i < 7; i++) pizz(i % 2 ? 46 : 40, 1.2 + i * B, 0.5 * Math.pow(0.86, i), 0.3 - i * 0.05, 0.4 + i * 0.09);
      canta('clarinet', [[68, 0.67], [70, 0.33], [71, 2.2]], 2.15, B, 0.15, { verb: 0.95, echo: 0.3, solto: 0.3 });
      return { notas: out, solta: 0.4 };
    }
    // a cidade partida, de cima: o MESMO começo da cantiga dos dois lados, em dois tons que nunca se encontram (Fá à esquerda, Si à direita), cada vez mais
    // perto um do outro, até falarem juntos; e param, com o murmúrio, sem resolver
    case 'balao': {
      if (ato !== 1 || vez > 1) return null;
      const esq = (t: number, k: number, v: number) => (canta('clarinet', [[69, 0.67], [70, 0.33], [72, 1]], t, k, 0.24 * v, { pan: -0.75, solto: 0.04, verb: 0.45 }), pizz(41, t, 0.6 * v, -0.6), pizz(48, t + k, 0.45 * v, -0.6));
      const dir = (t: number, k: number, v: number) => (canta('english_horn', [[63, 0.67], [64, 0.33], [66, 1]], t, k, 0.25 * v, { pan: 0.75, solto: 0.04, verb: 0.45 }), pizz(47, t, 0.6 * v, 0.6), pizz(54, t + k, 0.45 * v, 0.6));
      esq(0, 0.42, 0.8);
      dir(0.9, 0.42, 0.8);
      esq(1.75, 0.36, 0.85);
      dir(2.35, 0.33, 0.9);
      esq(2.85, 0.28, 0.95);
      dir(3.25, 0.26, 1);
      esq(3.6, 0.24, 1);
      dir(3.78, 0.24, 1);
      esq(4.05, 0.2, 1);
      dir(4.1, 0.2, 1);
      for (const [m, p] of [[65, -0.6], [72, -0.4], [66, 0.4], [71, 0.6]]) n(1.7, 'string_ensemble_1', m, 0.2, { fadeIn: 2.5, hold: 0.25, fadeOut: 0.12, verb: 0.6, pan: p });
      for (let k = 0; k < 14; k++) timp(41, 3.05 + k * 0.1, 0.03 + k * 0.014, 0.25);
      long('contrabass', 35, 0.9, 4.5, 0.3, { fadeIn: 1.2, verb: 0.4 });
      long('contrabass', 29, 5.2, 12, 0.3, { fadeIn: 1.2, verb: 0.7 }); // (só se o plano demorar)
      return { notas: out, solta: 0.5 };
    }
    // o caco do tamanho de uma porta: o fundo do poço da história
    case 'c1cacoGrande':
      timp(41, 0, 0.34, 1.8);
      long('contrabass', 29, 0, 9, 0.36, { fadeIn: 0.03, verb: 0.65 });
      long('cello', 48, 0.1, 9, 0.12, { fadeIn: 0.8, pan: -0.2 });
      return { notas: out, solta: 0.4 };
    // o dado, ao lado: um pontinho lá em cima. A velha balança a cabeça: não, não
    case 'c1dadoMiudo':
      cel(89, 0.02, 0.16, 0.15);
      for (const [m, t] of [[56, 1.0], [55, 1.38], [56, 1.95], [55, 2.33]]) n(t, 'cello', m, t < 1.9 ? 0.26 : 0.2, { fadeIn: 0.06, hold: 0.16, fadeOut: 0.4, verb: 0.75, pan: 0.1 });
      return { notas: out, soma: true };

    // ══ ATO 2 · a ideia do menino ══
    // antes: os dois lados ainda resmungam, baixo
    case 'q2': {
      long('contrabass', 38, 0, 9, 0.38, { fadeIn: 0.6, verb: 0.6 });
      pad('voice_oohs', [50, 57], 0.1, 9, 0.17, 0.9);
      for (let i = 0; i < 20; i++) pizz(i % 2 ? 58 : 57, 0.3 + i * 0.325, 0.3 * (i % 4 === 0 ? 1 : 0.7), i % 2 ? 0.55 : -0.55, 0.5);
      return { notas: out, solta: 0.6 };
    }
    // TUDO CALA. E então ele: uma flauta sozinha, sem chão nenhum
    case 'c1cala': {
      const b = 0.45;
      canta('flute', TEMA, 0.85, b, 0.34, { solto: 0.1, verb: 0.55, echo: 0.1 });
      // (se o plano demorar: outra vez, na harpa, como quem repete para si)
      let t = 0.85 + 10 * b;
      for (const [m, d] of TEMA) harpa(m, t, 0.24, 0, 1.0), (t += d * b);
      return { notas: out, solta: 0.1, pulso: b };
    }
    // o contorno fica no lugar do morro: embaixo do sol que não acaba, um chão
    case 'c1traco':
      [53, 60, 65, 67, 72].forEach((m, i) => harpa(m, 0.05 + i * 0.14, 0.24, -0.3 + i * 0.12, 1.5));
      long('contrabass', 41, 0.1, 8, 0.34, { fadeIn: 1.0, verb: 0.6 });
      pad('string_ensemble_1', [60, 65, 67], 0.3, 8, 0.14, 1.2);
      cel(84, 0.8, 0.1, 0.3);
      return { notas: out, soma: true };

    // ══ ATO 3 · a obra ══
    // (o corpo jogado para trás, antes do puxão; e, se a corda não vier, o trabalho começa assim mesmo)
    case 'q3':
      long('contrabass', 38, 0, 2 * B + 0.4, 0.4, { fadeIn: 0.25, verb: 0.5 });
      trabalho(2 * B);
      return { notas: out, pulso: B, solta: 0.6 };
    // a corda estica: o tema do menino no grave, em Ré menor, no passo de quem puxa
    case 'c1corda':
      if (vez > 1) return null;
      trabalho(0);
      return { notas: out, pulso: B, solta: 0.25 };
    // os anos: a mesma melodia, e a cada compasso mais gente
    case 'c1martelos': {
      const c = 4 * B;
      puxa(0, 41, 0.9, [53, 58], 46);
      canta('french_horn', TEMA, 0, B, 0.5, { oit: -1, pan: 0.25, verb: 0.75 });
      canta('clarinet', TEMA, 0, B, 0.2, { oit: 0, pan: -0.25 });
      puxa(c, 45, 0.92, [55, 60], 36);
      pad('string_ensemble_1', [60, 65], 0.4, c, 0.12, 1.2);
      pad('string_ensemble_1', [60, 65], c, c + 2 * B + 0.2, 0.16, 0.4);
      pad('string_ensemble_1', [60, 64], c + 2 * B, 2 * c + 0.2, 0.18, 0.3);
      // (o 3º ano: a melodia sobe uma oitava nas cordas, e o coro entra)
      puxa(2 * c, 38, 1, [58, 62, 65], 46);
      canta('string_ensemble_1', TEMA, 2 * c, B, 0.32, { pan: 0, verb: 0.7 });
      canta('french_horn', TEMA, 2 * c, B, 0.44, { oit: -1, pan: 0.25, verb: 0.75 });
      canta('flute', TEMA, 2 * c, B, 0.14, { oit: 1, pan: -0.2, verb: 0.75 });
      pad('choir_aahs', [57, 62, 65], 2 * c, 2 * c + 2 * B + 0.2, 0.2, 0.3);
      pad('choir_aahs', [58, 62, 65], 2 * c + 2 * B, 3 * c, 0.22, 0.3);
      puxa(3 * c, 36, 0.9, [55, 60]);
      pad('choir_aahs', [55, 60, 65], 3 * c, 4 * c, 0.2, 0.3);
      // (mais, se o plano demorar)
      puxa(4 * c, 41, 0.8, [53, 60]);
      pad('voice_oohs', [53, 57, 60], 4 * c, 6 * c, 0.2, 0.6);
      puxa(5 * c, 41, 0.6);
      return { notas: out, pulso: B, espera: true, solta: 0.5 };
    }
    // dentro da Casa, no escuro: tudo parado sobre a nota que pede volta
    case 'c1batida':
      timp(36, 0, vez > 1 ? 0.22 : 0.26, 1.6);
      if (vez > 1) return { notas: out, soma: true };
      long('contrabass', 36, 0, 9, 0.32, { fadeIn: 0.05, verb: 0.6 });
      pad('string_ensemble_1', [60, 62, 67], 0.2, 9, 0.11, 0.9);
      return { notas: out, solta: 0.3 };
    // A LUZ entra: o Fá maior inteiro, e o tema do menino correndo nela
    case 'c1luz': {
      timp(41, 0, 0.36, 1.8);
      long('contrabass', 41, 0, 9, 0.5, { fadeIn: 0.05, verb: 0.6 });
      long('contrabass', 29, 0, 6, 0.18, { fadeIn: 0.05, verb: 0.6 });
      [53, 60, 65, 69, 72, 77, 81, 84].forEach((m, i) => harpa(m, i * 0.065, 0.32 - i * 0.015, -0.4 + i * 0.11, 1.4));
      n(0.03, 'tubular_bells', 77, 0.12, { fadeIn: 0.005, fadeOut: 2.4, verb: 1 });
      pad('choir_aahs', [53, 60, 65, 69], 0.05, 9, 0.24, 0.35);
      pad('string_ensemble_1', [65, 69, 72], 0.1, 9, 0.16, 0.5);
      const f = canta('flute', TEMA, 0.6, 0.29, 0.27, { oit: 1, solto: 0.05, verb: 0.75, echo: 0.25 });
      canta('flute', [[72, 1], [74, 1], [77, 4]], f, 0.29, 0.25, { oit: 0, solto: 0.05, verb: 0.75, echo: 0.25 });
      let t = 0.6;
      for (const [m, d] of TEMA) cel(m + 12, t, 0.11, 0.3), (t += d * 0.29);
      return { notas: out, solta: 0.45 };
    }

    // ══ ATO 4 · a Casa pronta, e a sombra ══
    // a cidade inteira canta a ideia do menino: começa perto (o caco no chão) e abre com a câmera que recua
    case 'q4': {
      const c = 4 * B;
      const v = [0.85, 1.2];
      timp(41, 0, 0.28, 1.4);
      timp(41, 2 * B, 0.16);
      timp(45, c, 0.36, 1.4);
      for (let k = 0; k < 6; k++) timp(36, c + 2 * B + (k * B) / 3, 0.12 + k * 0.03, 0.4);
      long('contrabass', 41, 0, 2 * B + 0.3, 0.6, { fadeIn: 0.05, verb: 0.5 });
      long('contrabass', 34, 2 * B, c + 0.3, 0.6, { fadeIn: 0.2, verb: 0.5 });
      long('contrabass', 33, c, c + 2 * B + 0.3, 0.64, { fadeIn: 0.15, verb: 0.5 });
      long('contrabass', 36, c + 2 * B, 2 * c + 0.4, 0.66, { fadeIn: 0.15, verb: 0.5 });
      [[53, 57, 60], [53, 58, 62], [53, 57, 60], [52, 55, 60]].forEach((a, i) => pad('choir_aahs', a, i * 2 * B, (i + 1) * 2 * B + 0.45, 0.25 + i * 0.045, 0.35));
      TEMA.reduce((at, [m, d], i) => {
        const k = v[i < 3 ? 0 : 1];
        n(at, 'string_ensemble_1', m, 0.34 * k, { fadeIn: 0.08, hold: d * B - 0.2, fadeOut: 0.35, verb: 0.75, pan: -0.15 });
        n(at, 'french_horn', m - 12, 0.44 * k, { fadeIn: 0.06, hold: d * B - 0.2, fadeOut: 0.35, verb: 0.75, pan: 0.25 });
        if (i > 2) n(at, 'flute', m + 12, 0.15, { fadeIn: 0.08, hold: d * B - 0.2, fadeOut: 0.35, verb: 0.8, pan: 0.1 });
        return at + d * B;
      }, 0);
      n(0, 'tubular_bells', 65, 0.12, { fadeIn: 0.005, fadeOut: 2.4, verb: 1, pan: 0.2 });
      n(c, 'tubular_bells', 72, 0.13, { fadeIn: 0.005, fadeOut: 2.4, verb: 1, pan: 0.2 });
      // a harpa, em ondas, por baixo
      [[53, 57, 60, 65, 69, 65], [58, 62, 65, 70, 74, 70], [57, 60, 65, 69, 72, 69], [55, 60, 64, 67, 72, 76]].forEach((a, i) => a.forEach((m, j) => harpa(m, i * 2 * B + (j * B) / 3, 0.2 + i * 0.02, -0.4 + j * 0.12, 0.9)));
      // (se o plano demorar: o acorde assenta)
      long('contrabass', 41, 2 * c, 4.5 * c, 0.5, { fadeIn: 0.2, verb: 0.5 });
      pad('choir_aahs', [53, 57, 60, 65], 2 * c, 4.5 * c, 0.24, 0.4);
      return { notas: out, pulso: B, solta: 0.7 };
    }
    // a tarde: a roda das crianças, leve. Na resposta, uma nota desce meio-tom (o lá vira lá bemol) e o chão vira o de outra história. O sol da melodia fica
    // no ar, e só a sombra o resolve
    case 'c1criancas': {
      if (ato !== 4) return null;
      const c = 4 * B;
      canta('flute', TEMA_SOMBRA.slice(0, 5), 0, B, 0.28, { solto: 0.1, verb: 0.7, echo: 0.2, pan: 0.1 });
      canta('flute', [[67, 4.6]], 6 * B, B, 0.28, { solto: 0.6, verb: 0.8, echo: 0.2, pan: 0.1 });
      let t = 0;
      for (const [m, d] of TEMA_SOMBRA) harpa(m - 12, t, 0.26, -0.2, 1.2), (t += d * B);
      long('contrabass', 34, 0, c + 0.2, 0.44, { fadeIn: 0.2, verb: 0.55 });
      pad('voice_oohs', [53, 58, 62], 0, c + 0.3, 0.24, 0.5);
      long('contrabass', 37, c, 16, 0.5, { fadeIn: 0.5, verb: 0.65 });
      long('contrabass', 25, c, 16, 0.4, { fadeIn: 0.9, verb: 0.65 });
      pad('string_ensemble_1', [53, 56, 60], c, 16, 0.17, 1.0);
      long('voice_oohs', 49, c + 0.3, 16, 0.24, { fadeIn: 1.2 });
      n(c + 2 * B, 'timpani', 37, 0.14, { fadeIn: 0.05, fadeOut: 2.2, verb: 1 });
      return { notas: out, pulso: B, espera: true, solta: 0.8 };
    }
    // a sombra cobre o dado: a frase do menino, que em toda a história parava no sol sem acabar, ACABA: sol, FÁ, em Fá menor (o acorde do lá bemol). Um ataque
    // só, e ele ressoa sozinho por cima da volta à parede. (`fecho`: o último plano foi pulado)
    case 'c1sombra':
    case 'fecho': {
      timp(41, 0, 0.2, 2.6);
      [41, 48, 53, 56, 60, 65, 68, 72].forEach((m, i) => harpa(m, i * 0.075, 0.31 - i * 0.013, -0.35 + i * 0.1, 3.0));
      n(0.02, 'tubular_bells', 65, 0.13, { fadeIn: 0.005, fadeOut: 3.0, verb: 1, pan: 0.2 });
      ressoa('contrabass', 41, 0, 0.42, 7, 2.3, { verb: 0.8 });
      ressoa('contrabass', 29, 0, 0.3, 7, 2.1, { verb: 0.8 });
      ressoa('cello', 48, 0.02, 0.26, 7, 2.3, { fadeIn: 0.12, pan: -0.25 });
      [53, 56, 60].forEach((m, i) => ressoa('string_ensemble_1', m, 0.03 + i * 0.03, 0.2, 7, 2.4, { fadeIn: 0.18, pan: -0.3 + i * 0.3 }));
      [53, 60].forEach((m, i) => ressoa('voice_oohs', m, 0.05, 0.26, 7, 2.4, { fadeIn: 0.25, pan: i ? 0.3 : -0.3 }));
      ressoa('flute', 65, 0, 0.24, 6, 2.0, { fadeIn: 0.06, pan: 0.1, echo: 0.15 });
      harpa(80, 3 * B, 0.13, 0.3, 2.6);
      cel(84, 4 * B, 0.05, 0.35);
      return { notas: out, espera: nome === 'c1sombra', solta: 0.8, fecho: true };
    }
  }
  return null;

  // o trabalho: dois compassos no grave; se o plano demorar, mais dois, com a trompa
  function trabalho(t0: number) {
    const c = 4 * B;
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * c;
      puxa(t, i % 2 ? 36 : 38, 0.9, i % 2 ? [55, 60] : [50, 57]);
      canta('cello', i % 2 ? TEMA.slice(3) : TEMA.slice(0, 3), t, B, 0.44, { oit: -1, pan: -0.2, verb: 0.5 });
      canta('clarinet', i % 2 ? TEMA.slice(3) : TEMA.slice(0, 3), t, B, 0.27, { oit: -1, pan: 0.2, verb: 0.5 });
      if (i > 1) canta('french_horn', i % 2 ? TEMA.slice(3) : TEMA.slice(0, 3), t, B, 0.24, { oit: -1, pan: 0.35, verb: 0.7 });
    }
  }
}
