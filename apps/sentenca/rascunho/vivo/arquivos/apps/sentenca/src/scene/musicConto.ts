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
  return nome === 'abre' || n === 1 ? historia1(ato, nome, vez) : historia2(nome, vez); // (a parede abre igual nas duas)
}

// os gestos de escrever que as duas histórias dividem: cada deixa começa com uma folha em branco (`out`)
function oficina() {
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
  return { out, B, n, long, pad, ressoa, canta, pizz, harpa, cel, timp, rua, FA, DO, SIB };
}

function historia1(ato: number, nome: string, vez: number): DeixaConto | null {
  const { out, B, n, long, pad, ressoa, canta, pizz, harpa, cel, timp, rua, FA, DO, SIB } = oficina();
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

// ══ A HISTÓRIA 2 · «NOITE EM CLARO» ══ A mesma cidade e o mesmo tema, uma geração depois. O TEMA nunca chega à última nota: a seca o corta, o homem o pergunta e
// ninguém responde, a rua o leva em Fá menor até o pé da Casa, os que esperam o cantam a noite toda. Quando a Casa assenta ele sobe inteiro, a festa o esquece, e
// só na colher ele volta, com o lá bemol, e acaba: num Fá sem terça, nem claro nem escuro
function historia2(nome: string, vez: number): DeixaConto | null {
  const { out, B, n, long, pad, ressoa, canta, pizz, harpa, cel, timp, rua, FA, DO, SIB } = oficina();
  const soma = { notas: out, soma: true };
  switch (nome) {
    // ══ ATO 0 · a água, e a seca ══
    // a água corre (a harpa), e a cantiga do menino anda com ela no clarinete: é o homem, agora
    case 'q0': {
      const b = 0.5;
      long('contrabass', 41, 0, 9, 0.36, { fadeIn: 0.6, verb: 0.5 });
      pad('voice_oohs', [53, 60], 0, 9, 0.17, 0.8);
      const onda = [[53, 60, 65, 69, 65, 60], [53, 60, 65, 69, 65, 60], [58, 62, 65, 70, 65, 62], [55, 60, 64, 67, 64, 60]];
      for (let c = 0; c < 8; c++) onda[c % 4].forEach((m, j) => harpa(m, c * 2 * b + (j * b) / 3, (c < 4 ? 0.19 : 0.14) + (j ? 0 : 0.05), -0.4 + j * 0.14, 0.8));
      canta('clarinet', TEMA, 2 * b * 0.25, b, 0.27, { pan: -0.15, verb: 0.6 });
      return { notas: out, solta: 1.0 };
    }
    // o mesmo caminho sem água: a música se desfaz no eco dela, e não vem outra. Só um fio alto (o lá bemol), e duas notas secas, como coisa que ficou no fundo
    case 'c2seca':
      long('string_ensemble_1', 80, 0.9, 9, 0.035, { fadeIn: 1.4, verb: 0.95 });
      pizz(56, 1.7, 0.2, 0.3, 0.8);
      pizz(41, 2.9, 0.34, -0.2, 0.8);
      return { notas: out, solta: 0.9 };

    // ══ ATO 1 · quem foi ══
    // a comporta arrebentada; o começo do tema, meio-tom abaixo, no clarinete grave
    case 'q1':
      long('contrabass', 37, 0, 10, 0.36, { fadeIn: 0.5, verb: 0.65 });
      pad('string_ensemble_1', [53, 56, 60], 0.2, 10, 0.11, 1.2);
      canta('clarinet', [[68, 1], [72, 1], [73, 2.6]], 2.1, 0.5, 0.2, { oit: -1, verb: 0.85, solto: 0.3 });
      return { notas: out, solta: 0.8 };
    // a cidade chega e para (os passos são do motor: c2passos): o baixo anda com ela e para junto
    case 'c2passos':
      [0, 0.38, 0.8, 1.26, 1.78].forEach((t, i) => pizz([49, 48, 44, 41, 37][i], t, 0.4 - i * 0.02, -0.4 + i * 0.12, 0.6));
      return soma;
    // EU: três notas que sobem, inteiras, e param no ar: uma pergunta
    case 'c2eu':
      long('contrabass', 45, 0, 7, 0.28, { fadeIn: 0.4, verb: 0.55 });
      pad('string_ensemble_1', [60, 65], 0, 7, 0.1, 0.7);
      canta('english_horn', [[69, 1], [72, 1], [74, 2.2]], 0.12, 0.38, 0.34, { pan: -0.1, solto: 0.25, verb: 0.65 });
      return { notas: out, solta: 0.6 };
    // a tábua no pilar onde ela se partiu: outra vez a mesma pergunta, mais baixo. Ninguém responde
    case 'c2pilar':
      canta('english_horn', [[69, 1], [72, 1], [74, 2.8]], 0.45, 0.36, 0.26, { pan: -0.1, solto: 0.5, verb: 0.75 });
      return soma;
    // ELE: o primeiro dedo. As duas notas que não combinam, as da cidade partida
    case 'c2ele':
      pizz(47, 0, 0.62, 0.35, 0.6);
      pizz(53, 0.02, 0.5, 0.45, 0.6);
      timp(41, 0, 0.18, 1.2);
      long('contrabass', 35, 0, 6, 0.32, { fadeIn: 0.05, verb: 0.55 });
      pad('string_ensemble_1', [59, 65], 0.05, 6, 0.1, 0.5);
      return { notas: out, solta: 0.3 };
    // depois outro, depois todos
    case 'c2eles':
      [0, 0.2, 0.37, 0.51, 0.62, 0.71].forEach((t, i) => {
        pizz(i % 2 ? 47 : 53, t, 0.44 + i * 0.03, i % 2 ? -0.5 : 0.5, 0.5);
        if (i > 1) pizz(i % 2 ? 59 : 54, t + 0.02, 0.3, i % 2 ? 0.3 : -0.3, 0.5);
      });
      for (let k = 0; k < 7; k++) timp(41, 0.1 + k * 0.1, 0.04 + k * 0.025, 0.4);
      return soma;
    // o EU racha e vira pó: a nota que ele segurava cai meio-tom, e a harpa a deixa escorrer
    case 'c2racha':
      timp(37, 0, 0.26, 2.2);
      ressoa('contrabass', 37, 0, 0.42, 5, 2.2);
      ressoa('string_ensemble_1', 53, 0, 0.15, 5, 2.4, { fadeIn: 0.1, pan: -0.3 });
      ressoa('string_ensemble_1', 56, 0, 0.15, 5, 2.4, { fadeIn: 0.1, pan: 0.3 });
      canta('english_horn', [[74, 0.5], [73, 3]], 0.02, 0.4, 0.24, { pan: -0.1, solto: 0.9, verb: 0.85 });
      [80, 77, 73, 72, 68, 65, 61, 60].forEach((m, i) => harpa(m, 0.12 + i * 0.12 + i * i * 0.012, 0.2 - i * 0.014, 0.3 - i * 0.08, 1.2));
      return { notas: out, solta: 0.3 };

    // ══ ATO 2 · a subida, a faixa, a tábua ══
    // de longe: o passo de todos no grave, e o tema em Fá menor no violoncelo, no andar de quem carrega. A última nota cai no plano da faixa
    case 'q2':
      for (let i = 0; i < 8; i++) {
        const g = [41, 36, 37, 36][i % 4];
        n(i * B, 'contrabass', g, 0.42, { fadeIn: 0.02, hold: 0.25, fadeOut: 0.5, verb: 0.7 });
        if (i % 2 === 0) timp(g, i * B, 0.17, 1.2);
      }
      pad('voice_oohs', [53, 60], 0, 7, 0.17, 0.8);
      canta('cello', [[69, 1], [72, 1], [74, 2], [72, 1], [68, 1.8]], 0, B, 0.42, { oit: -1, verb: 0.8, pan: -0.1 });
      canta('clarinet', [[69, 1], [72, 1], [74, 2], [72, 1], [68, 1.8]], 0, B, 0.13, { oit: -1, verb: 0.9, pan: 0.2 });
      return { notas: out, pulso: B, solta: 0.7 };
    // a faixa, no pulso dela: o resto do tema, na harpa e na flauta, sem sombra nenhuma. É a coisa mais mansa das duas histórias
    case 'c2pano': {
      const b = 0.62;
      [46, 53, 58, 62, 65].forEach((m, i) => harpa(m, i * 0.09, 0.26, -0.3 + i * 0.12, 1.6));
      [45, 53, 60, 65].forEach((m, i) => harpa(m, 2 * b + i * 0.09, 0.24, -0.3 + i * 0.12, 1.6));
      pad('string_ensemble_1', [58, 62, 65], 0.05, 2 * b + 0.3, 0.13, 0.4);
      pad('string_ensemble_1', [57, 60, 65], 2 * b, 6, 0.12, 0.4);
      long('contrabass', 34, 0, 2 * b + 0.2, 0.28, { fadeIn: 0.2, verb: 0.55 });
      long('contrabass', 33, 2 * b, 6, 0.28, { fadeIn: 0.2, verb: 0.55 });
      canta('flute', [[72, 1], [69, 1], [67, 2.5]], 0.1, b, 0.3, { verb: 0.65, echo: 0.12, solto: 0.15 });
      return { notas: out, solta: 0.6 };
    }
    // o dedo escorrega
    case 'c2dedo':
      harpa(72, 0.05, 0.2, 0.1, 1.6);
      harpa(64, 0.5, 0.16, 0, 2.2);
      return { notas: out, solta: 1.1 };
    // a tábua na beira: tudo parado. Um grave, as vozes da cidade de boca fechada, e o pulso dele
    case 'c2tabua':
      long('contrabass', 37, 0, 9, 0.36, { fadeIn: 0.4, verb: 0.7 });
      pad('voice_oohs', [53, 56, 60], 0.2, 9, 0.17, 0.9);
      for (let i = 0; i < 9; i++) timp(37, 0.3 + i * 0.9, i % 2 ? 0.07 : 0.1, 0.9);
      canta('clarinet', [[68, 2], [67, 3]], 0.9, 0.55, 0.15, { oit: -1, verb: 0.9, solto: 0.3 });
      return { notas: out, solta: 0.8 };
    // os quatro acenam: uma nota só, que diz sim
    case 'c2aceno':
      timp(41, 0, 0.17, 0.9);
      pizz(41, 0, 0.5, 0, 0.7);
      pizz(53, 0.01, 0.3, 0, 0.7);
      return { notas: out, solta: 0.5 };
    // as mãos se levantam: NENHUM som. (O que havia já era só o eco do aceno)
    case 'c2maos':
      return { notas: out, solta: 0.35 };

    // ══ ATO 3 · a Casa rola, e a cidade espera ══
    case 'q3': // (se a corda não vier: o grave do compasso)
      long('contrabass', 38, 0, 5, 0.3, { fadeIn: 0.2, verb: 0.55 });
      return { notas: out, solta: 0.4 };
    // a mesma corda, o mesmo canto de quem puxa, sem a melodia: dois puxões, sem pressa
    case 'c2puxam': {
      const b = 0.5;
      for (let i = 0; i < 2; i++) {
        const t = i * 2 * b;
        timp(38, t, 0.3);
        n(t, 'contrabass', 38, 0.48, { fadeIn: 0.02, hold: 0.45, fadeOut: 0.45, verb: 0.5 });
        [38, 45].forEach((m, k) => pizz(m, t + k * b, 0.48, k ? 0.2 : -0.2, 0.5));
        timp(36, t + b, 0.18, 0.7);
        for (const m of [50, 57, 62]) n(t + b, 'choir_aahs', m, 0.24, { fadeIn: 0.05, hold: 0.3, fadeOut: 0.55, verb: 0.85, pan: (m % 5) * 0.2 - 0.4 });
      }
      return { notas: out, solta: 0.3 };
    }
    // a trava sai, e ela se inclina: tudo sobe por baixo, e para na quina
    case 'c2trava':
      for (let k = 0; k < 9; k++) timp(41, k * 0.1, 0.05 + k * 0.026, 0.3);
      [41, 42, 43, 44].forEach((m, i) => n(i * 0.22, 'cello', m, 0.2 + i * 0.06, { fadeIn: 0.06, hold: 0.14, fadeOut: 0.18, verb: 0.55, pan: -0.2 }));
      long('contrabass', 29, 0, 1.8, 0.4, { fadeIn: 0.6, verb: 0.55 });
      return { notas: out, solta: 0.3 };
    // na quina, nada: o mesmo fio da história 1
    case 'c2quina':
      long('string_ensemble_1', 84, 0.12, 6, 0.045, { fadeIn: 0.6, verb: 0.95 });
      return { notas: out, solta: 0.5 };
    // e cai: o baque, sem dizer se é bom ou mau (Fá e dó)
    case 'c2cai':
      timp(41, 0, 0.55, 2.4);
      timp(36, 0.03, 0.3, 2.0);
      ressoa('contrabass', 41, 0, 0.6, 5, 2.4, { fadeIn: 0.01 });
      ressoa('contrabass', 29, 0, 0.5, 5, 2.4, { fadeIn: 0.01 });
      [53, 60].forEach((m, i) => ressoa('choir_aahs', m, 0.03, 0.28, 5, 2.0, { fadeIn: 0.06, pan: i ? 0.35 : -0.35 }));
      ressoa('french_horn', 53, 0, 0.3, 4, 1.6, { pan: 0.2 });
      return { notas: out, solta: 0.15 };
    // por dentro: o chão vira parede, a parede vira teto (os tombos do conto_casa.mp3: 0,1; 1,5; 2,9; 4,3 s). O baixo não acha o lugar
    case 'c2dentro':
      [0.1, 1.5, 2.9, 4.3].forEach((t, i) => {
        timp([41, 40, 42, 41][i], t, 0.3 - i * 0.05, 1.6);
        n(t, 'contrabass', [29, 28, 30, 29][i], 0.55 - i * 0.07, { fadeIn: 0.05, hold: 0.5, fadeOut: 1.3, verb: 0.7 });
        n(t + 0.35, 'cello', [41, 40, 42, 41][i], 0.24 - i * 0.03, { fadeIn: 0.4, hold: 0.1, fadeOut: 0.8, verb: 0.7, pan: i % 2 ? 0.45 : -0.45 });
      });
      long('string_ensemble_1', 53, 0.2, 7, 0.09, { fadeIn: 1.2 });
      long('string_ensemble_1', 54, 1.2, 5.4, 0.06, { fadeIn: 1.2, pan: 0.4 });
      return { notas: out, solta: 0.9 };
    // o que a boca mostra quando passa: estrelas (a celesta, alta); o chão com as luzinhas (a harpa, no meio); estrelas outra vez, mais longe
    case 'c2boca':
      if (vez % 2) [84, 92, 91].forEach((m, i) => cel(m, i * 0.16, (vez > 1 ? 0.1 : 0.15) - i * 0.015, 0.5 - i * 0.4));
      else [60, 65, 68, 72].forEach((m, i) => harpa(m, i * 0.11, 0.2, -0.4 + i * 0.25, 1.2));
      return soma;
    // A VIGÍLIA: o tema inteiro, na voz da cidade sentada no chão, de boca fechada. O dia está na primeira metade; a sombra, na segunda; a última nota espera
    case 'c2espera': {
      const c = 4 * B;
      canta('voice_oohs', TEMA_SOMBRA.slice(0, 5), 0.15, B, 0.42, { verb: 0.85, solto: 0.1, pan: -0.1 });
      long('voice_oohs', 67, 0.15 + 6 * B, 8, 0.34, { fadeIn: 0.1 });
      let t = 0.15;
      for (const [m, d] of TEMA_SOMBRA) harpa(m - 12, t, 0.2, 0.2, 1.2), (t += d * B);
      long('contrabass', 34, 0, c + 0.3, 0.38, { fadeIn: 0.5, verb: 0.65 });
      long('contrabass', 37, c + 0.1, 8, 0.4, { fadeIn: 0.4, verb: 0.65 });
      pad('string_ensemble_1', [53, 58, 62], 0.1, c + 0.3, 0.1, 0.8);
      pad('string_ensemble_1', [53, 56, 60], c, 8, 0.11, 0.6);
      return { notas: out, solta: 1.3 };
    }
    // amanhece: o fá menor se abre num dó que pede volta
    case 'c2aurora':
      long('contrabass', 36, 0, 3, 0.26, { fadeIn: 0.4, verb: 0.65 });
      pad('string_ensemble_1', [60, 65, 67], 0, 3, 0.12, 0.5);
      return { notas: out, solta: 1.0 };
    // ELA ASSENTA: a rima do dado de mão (c1para), do tamanho da Casa. E o tema sobe, inteiro e claro, até a nota do sol
    case 'c2assenta': {
      timp(41, 0, 0.5, 2.4);
      timp(41, 0.42, 0.16, 1.4);
      long('contrabass', 41, 0, 7, 0.5, { fadeIn: 0.02, verb: 0.6 });
      long('contrabass', 29, 0, 4, 0.28, { fadeIn: 0.02, verb: 0.6 });
      [53, 60, 65, 69, 72, 77].forEach((m, i) => harpa(m, 0.03 + i * 0.07, 0.3 - i * 0.015, -0.3 + i * 0.12, 1.6));
      n(0.03, 'tubular_bells', 77, 0.1, { fadeIn: 0.005, fadeOut: 2.6, verb: 1 });
      pad('choir_aahs', [53, 57, 60, 65], 0.05, 7, 0.2, 0.3);
      const b = 0.42;
      canta('french_horn', [[69, 1], [72, 1], [74, 4]], 0.9, b, 0.42, { oit: -1, pan: 0.25, verb: 0.8, solto: 0.5 });
      canta('string_ensemble_1', [[69, 1], [72, 1], [74, 4]], 0.9, b, 0.24, { pan: -0.15, verb: 0.8, solto: 0.5 });
      return { notas: out, solta: 0.2 };
    }

    // ══ ATO 4 · a boca, a água, a festa, a colher ══
    // a boca de luz, parada, sem ninguém: a mesma quina de antes, de dentro. (O dó no fundo pede volta)
    case 'q4':
      long('contrabass', 36, 0, 8, 0.24, { fadeIn: 0.7, verb: 0.65 });
      long('string_ensemble_1', 72, 0.1, 8, 0.07, { fadeIn: 0.8, verb: 0.95 });
      return { notas: out, solta: 1.0 };
    // uma cabeça. Outra. Muitas: cada uma é uma voz do coro, de um lado da boca
    case 'c2cabecas':
      [[60, 0, 0], [64, 0.5, -0.5], [67, 0.85, 0.5], [58, 1.1, -0.25], [72, 1.3, 0.25], [70, 1.5, -0.6], [62, 1.7, 0.6]].forEach(([m, t, p], i) => {
        long('choir_aahs', m, t, 7, 0.2 + i * 0.012, { fadeIn: 0.3, pan: p, verb: 0.85 });
        harpa(m + 12, t, 0.13, p, 1.0);
      });
      return soma;
    // a corda desce até perto de nós
    case 'c2desce':
      [84, 81, 77, 74, 72, 69, 65, 62, 60, 57, 53].forEach((m, i) => harpa(m, i * 0.1, 0.23 - i * 0.004, 0.2 - i * 0.04, 1.2));
      long('contrabass', 34, 0, 6, 0.44, { fadeIn: 0.15, verb: 0.6 });
      pad('choir_aahs', [58, 62, 65, 70], 0, 6, 0.21, 0.35);
      pad('string_ensemble_1', [62, 65, 70], 0, 6, 0.13, 0.4);
      return { notas: out, solta: 0.8 };
    case 'c2encaixa':
      harpa(65, 0.03, 0.24, -0.1);
      harpa(72, 0.03 + B / 3, 0.22, 0.1);
      return soma;
    // a água volta: Fá, o chão da rua, e as três notas que perguntavam, agora respondidas pela flauta
    case 'c2volta':
      timp(41, 0, 0.16, 1.4);
      [53, 60, 65, 69, 72, 77].forEach((m, i) => harpa(m, i * 0.06, 0.24, -0.4 + i * 0.14, 1.2));
      long('contrabass', 41, 0, 6, 0.32, { fadeIn: 0.1, verb: 0.5 });
      pad('voice_oohs', [53, 60], 0, 7, 0.17, 0.4);
      [FA, SIB, DO, FA].forEach((c, i) => rua(i * 2 * B, c[0], c[1], 0.85));
      canta('clarinet', [[69, 1], [72, 1], [74, 2]], 0, B, 0.26, { pan: -0.25 });
      canta('flute', [[77, 1.5], [79, 0.5], [77, 1]], B, B, 0.18, { pan: 0.25, solto: 0.08 });
      return { notas: out, pulso: B, solta: 0.8 };
    // A FESTA: a cantiga da rua da história 1, com todo mundo dentro
    case 'c2festa': {
      const T = 2 / 3;
      [FA, SIB, DO, FA, FA, SIB, DO, FA].forEach((c, i) => rua(i * 2 * B, c[0], c[1], 1.05));
      canta('flute', [[69, T], [70, 1 - T], [72, 1], [74, T], [72, 1 - T], [70, 1], [67, T], [69, 1 - T], [64, 1], [65, 2.4]], 0, B, 0.27, { pan: 0.25, solto: 0.08 });
      canta('clarinet', [[65, T], [67, 1 - T], [69, 1], [70, T], [69, 1 - T], [67, 1], [64, T], [65, 1 - T], [58, 1], [57, 2.4]], 0, B, 0.2, { pan: -0.25, solto: 0.08 });
      pad('voice_oohs', [53, 60], 0, 12, 0.16, 0.5);
      long('contrabass', 41, 0, 12, 0.24, { fadeIn: 0.3, verb: 0.5 });
      return { notas: out, pulso: B, espera: true, solta: 0.5 };
    }
    // a colher cobre a Casa: a festa fica longe, e só ele ouve o tema, com o lá bemol. A última nota é a câmera indo até a boca
    case 'c2colher': {
      const c = 4 * B;
      canta('flute', TEMA_SOMBRA.slice(0, 5), 0, B, 0.3, { solto: 0.1, verb: 0.75, echo: 0.2, pan: 0.05 });
      canta('flute', [[67, 4.4]], 6 * B, B, 0.29, { solto: 0.6, verb: 0.85, echo: 0.2, pan: 0.05 });
      let t = 0;
      for (const [m, d] of TEMA_SOMBRA) harpa(m - 12, t, 0.26, -0.2, 1.3), (t += d * B);
      long('contrabass', 34, 0, c + 0.2, 0.42, { fadeIn: 0.25, verb: 0.6 });
      pad('voice_oohs', [53, 58, 62], 0, c + 0.3, 0.22, 0.6);
      long('contrabass', 37, c, 14, 0.46, { fadeIn: 0.5, verb: 0.65 });
      pad('string_ensemble_1', [53, 56, 60], c, 14, 0.15, 0.9);
      return { notas: out, pulso: B, espera: true, solta: 1.0 };
    }
    // o preto da boca é a tela: a frase acaba (sol, FÁ) num Fá SEM TERÇA, aberto e fundo como o buraco; o lá bemol vem depois, sozinho, lá em cima
    case 'c2preto':
    case 'fecho': {
      timp(41, 0, 0.16, 2.8);
      [41, 48, 53, 60, 65, 72].forEach((m, i) => harpa(m, i * 0.1, 0.26 - i * 0.01, -0.3 + i * 0.12, 3.0));
      n(0.02, 'tubular_bells', 65, 0.13, { fadeIn: 0.005, fadeOut: 3.0, verb: 1, pan: 0.2 });
      ressoa('contrabass', 41, 0, 0.36, 7, 2.5, { verb: 0.8 });
      ressoa('contrabass', 29, 0, 0.3, 7, 2.5, { verb: 0.8 });
      [48, 53].forEach((m, i) => ressoa('cello', m, 0.02, 0.22, 7, 2.5, { fadeIn: 0.12, pan: i ? 0.3 : -0.3 }));
      [53, 60].forEach((m, i) => ressoa('voice_oohs', m, 0.05, 0.28, 7, 2.5, { fadeIn: 0.25, pan: i ? 0.35 : -0.35 }));
      ressoa('string_ensemble_1', 60, 0.05, 0.14, 7, 2.5, { fadeIn: 0.2 });
      ressoa('flute', 65, 0, 0.24, 6, 2.1, { fadeIn: 0.06, pan: 0.05, echo: 0.15 });
      harpa(80, 3 * B, 0.15, 0.3, 2.8);
      cel(92, 5 * B, 0.05, 0.35);
      return { notas: out, espera: nome === 'c2preto', solta: 0.8, fecho: true };
    }
  }
  return null;
}
