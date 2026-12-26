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
  folga?: number; // (com `espera`) quanto a deixa pode atrasar, em batidas, e ainda entrar na que acabou de passar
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
// (a 4ª tem um a mais: o fagote, a voz do homem da barriga quadrada)
export const instDoConto = (n: number) => (n === 4 ? [...CONTO_INST, 'bassoon'] : CONTO_INST);

type O = Note2['o'];

// `nome` = 'abre' (o desenho cresce na parede), `q` + ato, ou o som do plano; `vez` = quantas vezes ele já soou neste ato (1 = a primeira)
export function deixaConto(n: 1 | 2 | 3 | 4 | 5, ato: number, nome: string, vez: number): DeixaConto | null {
  if (n === 5) {
    const d = historia5(nome);
    for (const q of d?.notas ?? []) q.vol *= NIVEL5;
    return d;
  }
  if (n === 4) {
    const d = historia4(nome);
    for (const q of d?.notas ?? []) q.vol *= NIVEL4;
    return d;
  }
  if (n === 3) {
    const d = historia3(nome, vez);
    for (const q of d?.notas ?? []) q.vol *= 1.14; // (o nível das duas primeiras, medido)
    return d;
  }
  return nome === 'abre' || n === 1 ? historia1(ato, nome, vez) : historia2(nome, vez); // (a parede abre igual nas duas primeiras)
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
  // (`p` = de quanto em quanto ela se renova. Duas voltas da mesma gravação podem se cancelar no cruzamento, e a cauda pulsa: na história 3 ele foi escolhido para o
  // grave de cada nota, medindo; as outras duas ficam como foram aprovadas)
  const ressoa = (inst: string, midi: number, t: number, vol: number, secs: number, tau: number, o: O = {}, p = 1.3) => {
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
  // (`r2`, `h2` = a segunda metade, quando o acorde muda no meio)
  const fila = (t: number, r: number, h: number[], c: number, v = 1, r2 = 0, h2 = h) => {
    pizz(r, t, 0.6 * v, -0.2, 0.35);
    pizz(r2 || (r + 7 > 50 ? r - 5 : r + 7), t + 2 * b, 0.46 * v, -0.1, 0.35);
    n(t, 'contrabass', r > 40 ? r - 12 : r, 0.34 * v, { fadeIn: 0.015, hold: 0.3, fadeOut: 0.4, verb: 0.35 });
    if (c > 1) for (const k of [1, 3]) (k < 2 ? h : h2).forEach((m, i) => pizz(m, t + k * b + i * 0.008, 0.34 * v, 0.1 + i * 0.2, 0.4));
    if (c > 2) for (let k = 0; k < 8; k++) harpa((k < 4 ? h : h2)[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12, t + (k * b) / 2, (k % 2 ? 0.1 : 0.15) * v, 0.35 - (k % 4) * 0.1, 0.4);
    if (c > 3) {
      timp(r, t, 0.2 * v, 0.7);
      timp(r2 || r, t + 3 * b, 0.1 * v, 0.5);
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
      long('contrabass', 31, 0, 9, 0.2, { fadeIn: 0.8, verb: 0.6 });
      long('cello', 43, 0.3, 9, 0.07, { fadeIn: 1.2, verb: 0.8 });
      return { notas: out, solta: 1.2 };
    // a janela branca: nenhum som. A nota também some
    case 'c3clarao':
      return { notas: out, solta: 0.12 };
    // o baque: a mesma nota, meio-tom acima. Ela fica por baixo da rua inteira
    case 'c3baque':
      timp(44, 0, 0.2, 2.6);
      long('contrabass', 32, 0.05, 14, 0.27, { fadeIn: 0.12, verb: 0.65 });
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
      [SOL, FA3, MIB].forEach((c, i) => fila(4 * i * b, ...c, 4, 1.15));
      fila(12 * b, ...RE, 4, 1.15, ...SOL);
      long('contrabass', 31, 0, 6.2, 0.16, { fadeIn: 0.1, verb: 0.4 });
      canta('clarinet', PALAVRA[0], 0, b, 0.37, { pan: -0.4, solto: 0.06 });
      canta('french_horn', PALAVRA[1], 4 * b, b, 0.52, { oit: -1, pan: -0.1, solto: 0.06, verb: 0.65 });
      canta('flute', PALAVRA[2], 8 * b, b, 0.33, { pan: 0.2, solto: 0.06 });
      canta('clarinet', PALAVRA[2], 8 * b, b, 0.24, { oit: -1, pan: 0, solto: 0.06 });
      canta('french_horn', PALAVRA[3], 12 * b, b, 0.52, { oit: -1, pan: 0.4, solto: 0.06, verb: 0.65 });
      canta('clarinet', PALAVRA[3], 12 * b, b, 0.28, { pan: 0.3, solto: 0.06 });
      ([[[55, 62], 0, 4], [[57, 60], 4, 8], [[58, 63], 8, 12], [[57, 60], 12, 14], [[55, 62], 14, 16]] as [number[], number, number][]).forEach(([a, u, w], i) => pad('voice_oohs', a, u * b, w * b + 0.2, 0.12 + 0.02 * i, 0.25));
      [SOL, FA3, SOL].forEach((c, i) => fila((16 + 4 * i) * b, ...c, 4, 0.8)); // (se o plano demorar)
      return { notas: out, pulso: 2 * b, espera: true, folga: 0.2, solta: 0.3 };
    }
    // a subida: longe, e cada compasso um degrau acima; quando correm, tudo dobra
    case 'c3sobem': {
      const G: [number, number[], number[]][] = [[36, [55, 60, 63], [75, 74, 72, 79]], [38, [57, 62, 65], [77, 76, 74, 81]], [39, [58, 63, 67], [79, 77, 75, 82]]];
      G.forEach(([r, h, ms], i) => {
        const t = 4 * i * b;
        fila(t, r, h, 4, 0.85 + 0.16 * i);
        const cel1 = PALAVRA[0].map(([, u], k): [number, number] => [ms[k], u]);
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
      const corre: [number, number][] = [74, 72, 70, 69, 74, 72, 70, 69, 74, 76, 78, 74, 76, 78].map((m) => [m, 0.5]);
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
      ressoa('contrabass', 43, 0, 0.36, 4.5, 1.2, { fadeIn: 0.012, verb: 0.85 }, 1.3175);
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
      L.forEach((m, i) => cel(m, i * 0.5, 0.33 - (i % 4 ? 0.05 : 0) + i * 0.002, 0.25 * Math.sin(i * 1.3)));
      [[34, [58, 65]], [41, [58, 62]], [43, [58, 62]], [39, [55, 62]]].forEach(([r, h], i) => {
        const fim = i * 2 + (i < 3 ? 2.3 : 5); // (o último fica, se a trinca demorar)
        long('contrabass', r as number, i * 2, fim, 0.17, { fadeIn: 0.4, verb: 0.65 });
        pad('voice_oohs', h as number[], i * 2, fim, 0.13, 0.5);
      });
      return { notas: out, solta: 1.0 };
    }
    // a mão dela na luz
    case 'c3mao':
      [58, 65, 70, 74, 77].forEach((m, i) => harpa(m, 0.03 + i * 0.085, 0.2 - i * 0.012, -0.3 + i * 0.15, 2.0));
      return soma;
    // o braço pousa no ombro
    case 'c3ombro':
      pad('string_ensemble_1', [55, 58, 62], 0, 3.4, 0.13, 0.6);
      long('cello', 50, 0, 3.4, 0.2, { fadeIn: 0.4, pan: -0.2 });
      return soma;
    // pela trinca, para baixo: cada nota mais longe da outra, e mais funda. (A última é de `c3some`)
    case 'c3trinca': {
      const L: [number, number][] = [[79, 0], [77, 0.42], [74, 0.88], [70, 1.38], [67, 1.92], [65, 2.5], [62, 3.12], [58, 3.76]];
      L.forEach(([m, t], i) => {
        if (i < 5) cel(m, t, 0.28 - i * 0.02, 0.1);
        if (i > 2) harpa(m, t, 0.12 + i * 0.03, 0.05, 2.0);
      });
      long('contrabass', 43, 0, 1.6, 0.2, { fadeIn: 0.4, verb: 0.75 });
      long('contrabass', 39, 1.3, 3.0, 0.2, { fadeIn: 0.4, verb: 0.8 });
      long('contrabass', 36, 2.7, 7, 0.17, { fadeIn: 0.4, verb: 0.9 });
      long('voice_oohs', 55, 0.2, 3.4, 0.09, { fadeIn: 0.8, verb: 1 });
      return { notas: out, solta: 1.0 };
    }
    // a luz some: a nota mais grave de todas
    case 'c3some':
      harpa(43, 0.02, 0.4, 0, 3.0);
      ressoa('contrabass', 31, 0, 0.32, 4, 1.6, { fadeIn: 0.05, verb: 1 }, 1.3175);
      return { notas: out, solta: 0.8 };

    // ══ ATO 4 · a volta ══
    // a mesma palavra, no passo de quem volta: só a harpa
    case 'q4': {
      const d = 0.625;
      let t = 0.25;
      for (const c of [...PALAVRA, PALAVRA[0], PALAVRA[1]]) for (const [m, u] of c) harpa(m, t, 0.42, 0.05, 1.5), (t += u * d);
      [43, 41, 39, 38, 43, 41].forEach((m, i) => {
        harpa(m, 0.25 + i * 4 * d, 0.34, -0.25, 2.2);
        harpa(m + 12, 0.25 + (i * 4 + 2) * d, 0.17, -0.15, 1.6);
      });
      return { notas: out, solta: 2.2 };
    }
    // a praça: a palavra já está lá, com uma nota a mais na frente. Cinco batidas em cima de quatro: cada roda a diz num tempo, e nenhuma espera a outra
    case 'c3praca': {
      long('contrabass', 31, 0, 11.6, 0.18, { fadeIn: 0.9, verb: 0.5 });
      pad('voice_oohs', [55, 62], 0.2, 11.6, 0.09, 1.4);
      const R: [number, number, number, number, number][] = [[0.4, 0, -0.55, 0.23, 6], [1.0, -1, 0.55, 0.22, 5], [2.1, 0, 0.2, 0.15, 5], [2.9, -1, -0.2, 0.17, 4], [3.6, 1, 0.75, 0.08, 4]];
      R.forEach(([t0, oit, p, v, voltas], i) => {
        let t = t0;
        for (let k = 0; k < voltas; k++) {
          const w = 1.2 * v * (t > 5.8 ? 0.55 : Math.min(1, 0.75 + t * 0.06)); // (no plano 12, mais longe)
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
      Q.forEach(([m, t], i) => harpa(m, t, 0.35 * Math.pow(0.88, i), (i % 2 ? 1 : -1) * (0.15 + i * 0.06), 0.7));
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
      ressoa('contrabass', 43, 0, 0.34, 7, 2.4, { verb: 0.8 }, 1.3175);
      ressoa('contrabass', 31, 0, 0.3, 7, 2.3, { verb: 0.8 }, 1.3175);
      ressoa('cello', 50, 0.02, 0.25, 7, 2.4, { fadeIn: 0.12, pan: -0.25 }, 1.2675);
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

// ══ A HISTÓRIA 4 · «PERGUNTAR NÃO OFENDE» ══ (docs/cap6/historia4.md; docs/cap6/som.md) UMA FRASE QUE PARA NUM DEGRAU: seis notas de quem se faz de inocente, que descem e param no
// SI, um degrau acima do lá, onde a frase acaba. O último degrau é o ponto que desce na parede. Com o dado (plano 2) a nota e o grave descem juntos, e é uma piada. Na 2ª vez (12) o degrau
// já é o SI BEMOL, e o grave também está nele: a nota desce sozinha, e soa errado. Só no fim (14) o grave desce também
const J: [number, number][] = [[76, 2 / 3], [76, 1 / 3], [78, 1], [76, 1], [73, 1], [74, 2 / 3], [73, 1 / 3]]; // (cinco batidas; depois, o degrau)
const JM: [number, number][] = [[76, 2 / 3], [76, 1 / 3], [77, 1], [76, 1], [72, 1], [74, 2 / 3], [72, 1 / 3]]; // (de noite)
const PE4 = 0.6684; // o pé dela, batendo (`bate`, ui/conto/perguntar4.ts: 2π/9,4): ele cai no contratempo da frase
const ANDA4 = 0.766; // o passo do da manta, contente (`fase`, ui/conto/perguntar6.ts): dois pés por batida
const NIVEL4 = 1.14; // (o nível das outras três, medido)

function historia4(nome: string): DeixaConto | null {
  const { out, n, long, pad, ressoa, canta, pizz, harpa, cel, timp } = oficina();
  const soma = { notas: out, soma: true };
  const b = PE4;
  const fag = (m: number, t: number, vol: number, hold = 0.12, pan = -0.15) => n(t, 'bassoon', m, vol, { fadeIn: 0.012, hold, fadeOut: 0.16, verb: 0.35, pan });
  // o chão da comédia: o fagote e o pizzicato no pé, a harpa no contratempo
  const chao = (t: number, r: number, q: number, h: number[], v = 1, p = b) => {
    fag(r, t, 0.34 * v);
    pizz(r, t, 0.55 * v);
    pizz(q, t + p, 0.42 * v, 0.1);
    for (const u of [2 / 3, 5 / 3]) h.forEach((m, i) => harpa(m, t + u * p, 0.17 * v, 0.3 + i * 0.12, 0.4));
  };
  switch (nome) {
    // o ponto fica sozinho no alto da parede: a nota do degrau, sozinha
    case 'abre':
      long('contrabass', 45, 0, 3.4, 0.24, { fadeIn: 1.0, verb: 0.5 });
      pad('voice_oohs', [57, 64], 0, 3.2, 0.17, 1.1);
      harpa(71, 1.1, 0.26, 0, 2.0);
      return { notas: out, solta: 0.3 };

    // ══ ATO 0 · o dado que dizia a verdade ══ em Lá maior
    // uma batida, e a frase, de mãos vazias; para no degrau, e o pé dela é que continua
    case 'q0':
      chao(0, 45, 52, [61, 64]);
      chao(2 * b, 45, 52, [61, 64]);
      chao(4 * b, 40, 47, [62, 68]);
      fag(40, 6 * b, 0.3);
      pizz(40, 6 * b, 0.5);
      canta('clarinet', J, b, b, 0.32, { pan: -0.2, solto: 0.22, verb: 0.45 });
      long('clarinet', 71, 6 * b, 6 * b + 7, 0.26, { fadeIn: 0.04, pan: -0.2, verb: 0.5 });
      return { notas: out, solta: 0.8 };
    // o livro escorrega por baixo da roupa (o fagote, de meio em meio tom), e um jeito de anca o põe no lugar (0,7 s depois)
    case 'c4escapa':
      [57, 56, 55, 54].forEach((m, i) => fag(m, 0.08 + i * 0.13, 0.3 - i * 0.02, 0.06));
      fag(57, 0.7, 0.42, 0.07);
      pizz(57, 0.7, 0.5, -0.1, 0.4);
      return soma;
    // o dado rola: a nota não sai do lugar; por cima, um trinado que perde força com ele
    case 'c4rola':
      long('clarinet', 71, 0, 7, 0.24, { fadeIn: 0.12, pan: -0.2, verb: 0.5 });
      long('contrabass', 40, 0, 6, 0.26, { fadeIn: 0.1, verb: 0.4 });
      [0, 0.07, 0.15, 0.24, 0.35, 0.48, 0.63, 0.8].forEach((t, i) => harpa(i % 2 ? 71 : 73, t, 0.26 - i * 0.018, 0.4 - i * 0.06, 0.35));
      for (let k = 0; k < 9; k++) timp(40, k * 0.1, 0.13 - k * 0.008, 0.2);
      return { notas: out, solta: 0.25 };
    // na quina: só ela, um fio
    case 'c4quina':
      long('clarinet', 71, 0, 7, 0.13, { fadeIn: 0.1, pan: -0.1, verb: 0.75 });
      return { notas: out, solta: 0.1 };
    // caiu, e o ponto com ele: a nota desce o degrau, o grave desce com ela. E a frase recomeça, com a maior cara de pau
    case 'c4cai': {
      n(0, 'clarinet', 69, 0.36, { fadeIn: 0.01, hold: 0.42, fadeOut: 0.3, verb: 0.5, pan: -0.15 });
      fag(45, 0, 0.42, 0.3);
      n(0, 'contrabass', 33, 0.42, { fadeIn: 0.01, hold: 0.35, fadeOut: 0.5, verb: 0.4 });
      timp(45, 0, 0.24, 0.8);
      [45, 57].forEach((m) => pizz(m, 0, 0.6, 0, 0.45));
      [57, 61, 64, 69, 73, 76].forEach((m, i) => harpa(m, 0.01 + i * 0.022, 0.27 - i * 0.015, -0.2 + i * 0.1, 1.0));
      const c: [number, number, number[]][] = [[45, 52, [61, 64]], [38, 45, [62, 66]], [45, 52, [61, 64]], [40, 47, [62, 68]]];
      canta('clarinet', J, b, b, 0.31, { pan: -0.2, solto: 0.26, verb: 0.45 });
      c.slice(0, 3).forEach(([r, q, h], i) => chao((1 + 2 * i) * b, r, q, h, 0.85));
      long('clarinet', 71, 6 * b, 6 * b + 7, 0.25, { fadeIn: 0.04, pan: -0.2, verb: 0.5 });
      pizz(40, 6 * b, 0.5);
      return { notas: out, solta: 0.05 };
    }
    // o livro no chão: a frase engole a última nota. O fagote confessa. E os dois saem lendo, cada um numa voz
    case 'c4livro': {
      fag(52, 0.2, 0.4, 0.06);
      fag(45, 0.37, 0.46, 0.2);
      pizz(45, 0.37, 0.5, 0, 0.45);
      const p = 0.34;
      const t = 1.05;
      canta('flute', [[76, 1], [73, 1], [74, 2 / 3], [73, 1 / 3], [71, 1], [69, 2]], t, p, 0.27, { pan: 0.25, solto: 0.05, verb: 0.5 });
      canta('clarinet', [[73, 1], [69, 1], [71, 2 / 3], [69, 1 / 3], [68, 1], [64, 2]], t, p, 0.22, { pan: -0.25, solto: 0.05, verb: 0.5 });
      chao(t, 45, 52, [61, 64], 0.85, p);
      chao(t + 2 * p, 38, 40, [62, 68], 0.85, p);
      const f = t + 4 * p;
      [45, 57].forEach((m) => pizz(m, f, 0.55, 0, 0.5));
      fag(45, f, 0.38, 0.25);
      [57, 61, 64, 69].forEach((m, i) => harpa(m, f + i * 0.03, 0.22, -0.1 + i * 0.1, 1.2));
      return { notas: out, solta: 0.04 };
    }

    // ══ ATO 1 · a acusação grande, e o barulho que não vem ══ a mesma frase, em Lá menor, quase três vezes mais lenta; uma voz por fila que chega
    case 'q1': {
      const p = 1.4;
      const t = 0.3;
      const na = (k: number) => t + k * p;
      canta('cello', [...JM, [60, 3]].map(([m, u], i): [number, number] => [i < 7 ? m - 24 : 48, u]), t, p, 0.32, { pan: -0.15, solto: 0.02, verb: 0.7 });
      canta('french_horn', [...JM.slice(2), [72, 3]] as [number, number][], na(1), p, 0.3, { oit: -1, pan: 0.3, solto: 0.02, verb: 0.75 });
      canta('clarinet', [...JM.slice(4), [72, 3]] as [number, number][], na(3), p, 0.2, { oit: -1, pan: -0.35, solto: 0.02, verb: 0.7 });
      ([[33, 0, 1], [38, 1, 2], [33, 2, 3], [41, 3, 4], [38, 4, 8]] as [number, number, number][]).forEach(([m, u, w], i) => {
        long('contrabass', m, na(u), na(w) + 0.25, 0.17 + 0.06 * i, { fadeIn: 0.25, verb: 0.5 });
        timp(m < 36 ? m + 12 : m, na(u), 0.07 + 0.045 * i, 1.6);
      });
      ([[[57, 60], 2, 3], [[57, 60], 3, 4], [[57, 62], 4, 8]] as [number[], number, number][]).forEach(([h, u, w], i) => pad('voice_oohs', h, na(u), na(w) + 0.3, 0.15 + 0.03 * i, 0.7));
      ([[[60, 65, 69], 3, 4], [[62, 65, 69], 4, 8]] as [number[], number, number][]).forEach(([h, u, w], i) => pad('string_ensemble_1', h, na(u), na(w) + 0.3, 0.12 + 0.05 * i, 0.8));
      pad('choir_aahs', [62, 65], na(4), na(8), 0.17, 1.0);
      for (let k = 0; k < 16; k++) timp(38, na(4) + (k * p) / 16, 0.03 + k * 0.009, 0.3);
      return { notas: out, solta: 0.9 };
    }
    // as cabeças param no alto: tudo cala, menos a nota do degrau, sozinha, até acabar. (Depois, nada, até o fim do plano 6)
    case 'c4alto':
      harpa(71, 0, 0.3, 0, 2.0);
      harpa(59, 0, 0.2, 0, 2.0);
      ressoa('cello', 59, 0, 0.27, 2.5, 0.7, { fadeIn: 0.02, pan: -0.15, verb: 0.6 });
      ressoa('clarinet', 71, 0, 0.26, 2.5, 0.7, { fadeIn: 0.02, pan: 0.1, verb: 0.6 });
      return { notas: out, solta: 0.05 };

    // ══ ATO 2 · a pergunta, e a resposta ══
    case 'q2':
      return { notas: out, solta: 0.4 };
    // o ponto se parte em dois: a nota do degrau também, meio-tom para cada lado
    case 'c4parte':
      ([[70, 0, -0.75], [72, 0.1, 0.75]] as const).forEach(([m, t, p]) => {
        harpa(m, t, 0.38, p, 2.2);
        pizz(m - 12, t, 0.42, p, 0.7);
      });
      return soma;
    // as cabeças, uma por uma: de um lado, do outro, e a pergunta vai embora com elas
    case 'c4viram':
      ([[58, 0, -0.6], [60, 0.42, 0.6], [58, 0.92, -0.45], [60, 1.52, 0.45]] as const).forEach(([m, t, p], i) => harpa(m, t, 0.3 - i * 0.05, p, 1.4));
      return soma;
    // a Casa: nenhuma nota
    case 'c4vento':
      return { notas: out, solta: 0.7 };
    // o ponto de ALGUÉM desce: um grave que não é de ninguém. O chão já não é o lá: é o si bemol. (Fica até ele pousar os calcanhares)
    case 'c4voce':
      timp(46, 0, 0.3, 3.0);
      timp(41, 0, 0.12, 2.6);
      long('contrabass', 34, 0, 20, 0.31, { fadeIn: 0.03, verb: 0.65 });
      long('contrabass', 46, 0.1, 20, 0.11, { fadeIn: 0.6, verb: 0.65 });
      long('cello', 46, 0.3, 20, 0.12, { fadeIn: 1.0, pan: -0.2 });
      return { notas: out, solta: 0.3 };
    // os dois pontos juntam-se: as duas notas numa só
    case 'c4junta':
      harpa(70, 0.0, 0.17, -0.6, 0.6);
      harpa(72, 0.03, 0.17, 0.6, 0.6);
      harpa(70, 0.42, 0.28, 0, 2.2);
      cel(82, 0.42, 0.14, 0);
      return soma;

    // ══ ATO 3 · ele vem contente ══ (`q3` não tem nota: o grave continua)
    // a cidade se abre: duas vozes, uma por fila que recua
    case 'c4recuam':
      long('voice_oohs', 58, 0, 9, 0.14, { fadeIn: 0.8, pan: -0.45 });
      long('voice_oohs', 65, 0.9, 9, 0.13, { fadeIn: 0.8, pan: 0.45 });
      return soma;
    // a frase do começo, no clarinete, no passo dele. Por cima daquele grave ela flutua
    case 'c4vem':
      canta('clarinet', JM, 0, ANDA4, 0.5, { pan: 0.05, solto: 0.24, verb: 0.5 });
      [58, 53, 58, 53, 58].forEach((m, i) => pizz(m, i * ANDA4, 0.36, i % 2 ? 0.2 : -0.1, 0.45));
      long('clarinet', 70, 5 * ANDA4, 5 * ANDA4 + 7, 0.28, { fadeIn: 0.04, pan: 0.05, verb: 0.55 });
      return soma;
    // os calcanhares pousam: a frase para ali. O grave se apaga sozinho
    case 'c4pousa':
      pizz(46, 0, 0.5, 0, 0.5);
      ressoa('contrabass', 34, 0, 0.36, 4.0, 1.1, { fadeIn: 0.03, verb: 0.65 }, 1.3175);
      return { notas: out, solta: 0.09 };

    // ══ ATO 4 · ninguém joga ══ nada, até o ponto descer
    case 'q4':
      return { notas: out, solta: 0.5 };
    // (a deixa vem 0,2 s antes do toque: a nota do degrau, e ela desce) O grave não a acompanha: fica no si bemol, e o lá não tem onde pousar
    case 'c4degrau': {
      const t = 0.17;
      for (const [inst, m, v] of [['clarinet', 70, 0.3], ['cello', 58, 0.3]] as const) n(0, inst, m, v, { fadeIn: 0.015, hold: 0.12, fadeOut: 0.07, verb: 0.4 });
      ressoa('clarinet', 69, t, 0.5, 5, 2.6, { fadeIn: 0.015, pan: 0.15 });
      ressoa('cello', 57, t, 0.5, 5, 2.6, { fadeIn: 0.015, pan: -0.15 });
      ressoa('string_ensemble_1', 69, t, 0.22, 5, 2.6, { fadeIn: 0.03, pan: 0.3 });
      timp(46, t, 0.32, 3.0);
      ressoa('contrabass', 34, t, 0.38, 5, 2.2, { fadeIn: 0.015, verb: 0.7 }, 1.3175);
      ressoa('french_horn', 46, t, 0.28, 5, 2.0, { fadeIn: 0.03, pan: -0.3 });
      ressoa('voice_oohs', 58, t, 0.24, 5, 2.0, { fadeIn: 0.06, pan: 0.35 });
      long('contrabass', 34, 4, 22, 0.17, { fadeIn: 1.5, verb: 0.7 });
      return { notas: out, solta: 0.3 };
    }
    // ele se desfaz: a frase também, nota por nota, cada vez mais longe uma da outra; não chega ao degrau
    case 'c4po':
      ([[76, 0.05], [76, 0.4], [77, 0.9], [76, 1.55], [72, 2.35], [74, 3.35]] as const).forEach(([m, t], i) => {
        harpa(m, t, 0.32 - i * 0.04, (i % 2 ? 0.1 : -0.1) * (1 + i), 1.8);
        cel(m + 12, t + 0.02, 0.1 - i * 0.013, (i % 2 ? 0.15 : -0.15) * (1 + i));
      });
      return soma;

    // ══ ATO 5 · a palavra que fica ══ a harpa, com a da trança; por baixo, um fio daquele grave
    case 'q5':
      long('contrabass', 34, 0, 16, 0.17, { fadeIn: 0.8, verb: 0.7 });
      harpa(46, 0.1, 0.26, -0.2, 2.6);
      harpa(53, 0.55, 0.17, -0.1, 2.2);
      {
        let t = 0.15;
        for (const [m, u] of JM) harpa(m, t, 0.3, 0.05, 1.5), (t += u * 0.45);
      }
      return { notas: out, solta: 1.6 };
    // ela olha: o degrau. E ele fica
    case 'c4olha':
      harpa(70, 0.02, 0.34, 0.05, 2.6);
      harpa(58, 0.02, 0.2, -0.05, 2.6);
      harpa(46, 1.75, 0.22, -0.2, 1.6);
      harpa(70, 1.78, 0.2, 0.05, 1.4);
      return soma;
    // a palavra, de frente: o degrau desce, e o grave desce com ele. Um ataque só, em Lá menor inteiro, que ressoa sozinho por cima da parede
    case 'c4fim':
    case 'fecho': {
      timp(45, 0, 0.22, 2.8);
      [45, 52, 57, 60, 64, 69, 72, 76].forEach((m, i) => harpa(m, i * 0.06, 0.33 - i * 0.012, -0.35 + i * 0.1, 3.0));
      n(0.02, 'tubular_bells', 69, 0.1, { fadeIn: 0.005, fadeOut: 3.0, verb: 1, pan: 0.2 });
      ressoa('contrabass', 33, 0, 0.36, 7, 2.4, { verb: 0.8 }, 1.3175);
      ressoa('contrabass', 45, 0, 0.3, 7, 2.4, { verb: 0.8 }, 1.3175);
      ressoa('cello', 52, 0.02, 0.24, 7, 2.4, { fadeIn: 0.12, pan: -0.25 }, 1.2675);
      [57, 60, 64].forEach((m, i) => ressoa('string_ensemble_1', m, 0.03 + i * 0.03, 0.18, 7, 2.4, { fadeIn: 0.18, pan: -0.3 + i * 0.3 }));
      [57, 64].forEach((m, i) => ressoa('voice_oohs', m, 0.05, 0.24, 7, 2.4, { fadeIn: 0.25, pan: i ? 0.3 : -0.3 }));
      ressoa('clarinet', 69, 0, 0.22, 6, 2.0, { fadeIn: 0.05, pan: 0.1, echo: 0.15 });
      return { notas: out, solta: 0.7, fecho: true };
    }
  }
  return null;
}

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
    case 'c5solta':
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
