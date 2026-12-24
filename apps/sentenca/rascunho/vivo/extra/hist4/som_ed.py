R='/home/user/dungeon-depths/apps/sentenca/'
T={}
def ed(f,a,b,n=1):
    s=T.get(f) or open(R+f).read()
    assert s.count(a)==n,(f,s.count(a),a[:90]); T[f]=s.replace(a,b)
M='src/scene/musicConto.ts'; A='src/scene/audio.ts'; Q='src/scene/audioRender.ts'; B='tools/build_audio.py'; C='tools/conto_audio.mjs'; K='src/scene/audioCap4.ts'
ed(M,"\ntype O = Note2['o'];\n","""// (a 4ª tem um a mais: o fagote, a voz do homem da barriga quadrada)
export const instDoConto = (n: number) => (n === 4 ? [...CONTO_INST, 'bassoon'] : CONTO_INST);

type O = Note2['o'];
""")
ed(M,"export function deixaConto(n: 1 | 2 | 3, ato","export function deixaConto(n: 1 | 2 | 3 | 4, ato")
ed(M,"  if (n === 3) {\n","""  if (n === 4) {
    const d = historia4(nome);
    for (const q of d?.notas ?? []) q.vol *= NIVEL4;
    return d;
  }
  if (n === 3) {
""")
s=T[M]
s=s.rstrip('\n')+"""

// ══ A HISTÓRIA 4 · «PERGUNTAR NÃO OFENDE» ══ (docs/cap6/historia4.md; docs/cap6/som.md) UMA FRASE QUE PARA NUM DEGRAU: seis notas de quem se faz de inocente, que descem e param no
// SI, um degrau acima do lá, onde a frase acaba. O último degrau é o ponto que desce na parede. Com o dado (plano 2) a nota e o grave descem juntos, e é uma piada. Na 2ª vez (12) o degrau
// já é o SI BEMOL, e o grave também está nele: a nota desce sozinha, e soa errado. Só no fim (14) o grave desce também
const J: [number, number][] = [[76, 2 / 3], [76, 1 / 3], [78, 1], [76, 1], [73, 1], [74, 2 / 3], [73, 1 / 3]]; // (cinco batidas; depois, o degrau)
const JM: [number, number][] = [[76, 2 / 3], [76, 1 / 3], [77, 1], [76, 1], [72, 1], [74, 2 / 3], [72, 1 / 3]]; // (de noite)
const PE4 = 0.625; // o pé dela, batendo: o plano 1 são oito batidas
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
    // o dado rola: a nota não sai do lugar; por cima, um trinado que perde força com ele
    case 'c4rola':
      long('clarinet', 71, 0, 7, 0.24, { fadeIn: 0.12, pan: -0.2, verb: 0.5 });
      long('contrabass', 40, 0, 6, 0.26, { fadeIn: 0.1, verb: 0.4 });
      [0, 0.08, 0.17, 0.27, 0.39, 0.53, 0.7, 0.92].forEach((t, i) => harpa(i % 2 ? 73 : 71, t, 0.26 - i * 0.018, 0.4 - i * 0.06, 0.35));
      for (let k = 0; k < 11; k++) timp(40, k * 0.105, 0.13 - k * 0.008, 0.2);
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
      fag(52, 0.42, 0.4, 0.08);
      fag(45, 0.62, 0.46, 0.24);
      pizz(45, 0.62, 0.5, 0, 0.45);
      const p = 0.36;
      const t = 1.0;
      canta('flute', [...J, [71, 1], [69, 1.5]], t, p, 0.27, { pan: 0.25, solto: 0.05, verb: 0.5 });
      canta('clarinet', [[73, 2 / 3], [73, 1 / 3], [74, 1], [73, 1], [69, 1], [71, 2 / 3], [69, 1 / 3], [68, 1], [64, 1.5]], t, p, 0.22, { pan: -0.25, solto: 0.05, verb: 0.5 });
      ([[45, 52, [61, 64]], [45, 52, [61, 64]], [38, 40, [62, 68]]] as [number, number, number[]][]).forEach(([r, q, h], i) => chao(t + 2 * i * p, r, q, h, 0.85, p));
      const f = t + 6 * p;
      [45, 57].forEach((m) => pizz(m, f, 0.55, 0, 0.5));
      fag(45, f, 0.38, 0.3);
      [57, 61, 64, 69].forEach((m, i) => harpa(m, f + i * 0.03, 0.22, -0.1 + i * 0.1, 1.4));
      return { notas: out, solta: 0.04 };
    }

    // ══ ATO 1 · a acusação grande, e o barulho que não vem ══ a mesma frase, em Lá menor, quase três vezes mais lenta; uma voz por fila que chega
    case 'q1': {
      const p = 1.4;
      const t = 0.3;
      const na = (k: number) => t + k * p;
      canta('cello', [...JM, [60, 3]].map(([m, u], i): [number, number] => [i < 7 ? m - 24 : 48, u]), t, p, 0.4, { pan: -0.15, solto: 0.02, verb: 0.7 });
      canta('french_horn', [...JM.slice(2), [72, 3]] as [number, number][], na(1), p, 0.3, { oit: -1, pan: 0.3, solto: 0.02, verb: 0.75 });
      canta('clarinet', [...JM.slice(4), [72, 3]] as [number, number][], na(3), p, 0.2, { oit: -1, pan: -0.35, solto: 0.02, verb: 0.7 });
      ([[33, 0, 1], [38, 1, 2], [33, 2, 3], [41, 3, 4], [38, 4, 8]] as [number, number, number][]).forEach(([m, u, w], i) => {
        long('contrabass', m, na(u), na(w) + 0.25, 0.3 + 0.03 * i, { fadeIn: 0.25, verb: 0.5 });
        timp(m < 36 ? m + 12 : m, na(u), 0.13 + 0.03 * i, 1.6);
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
      ressoa('cello', 59, 0, 0.26, 2.6, 0.8, { fadeIn: 0.02, pan: -0.15 });
      ressoa('clarinet', 71, 0, 0.24, 2.6, 0.8, { fadeIn: 0.02, pan: 0.1 });
      return { notas: out, solta: 0.05 };

    // ══ ATO 2 · a pergunta, e a resposta ══
    case 'q2':
      return { notas: out, solta: 0.4 };
    // o ponto se parte em dois: a nota do degrau também, meio-tom para cada lado
    case 'c4parte':
      ([[70, 0.02, -0.75], [72, 0.24, 0.75]] as const).forEach(([m, t, p]) => {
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
      long('contrabass', 34, 0, 20, 0.4, { fadeIn: 0.03, verb: 0.65 });
      long('contrabass', 46, 0.1, 20, 0.15, { fadeIn: 0.6, verb: 0.65 });
      long('cello', 46, 0.3, 20, 0.15, { fadeIn: 1.0, pan: -0.2 });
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
      canta('clarinet', JM, 0, b, 0.36, { pan: 0.05, solto: 0.24, verb: 0.5 });
      [58, 53, 58, 53, 58].forEach((m, i) => pizz(m, i * b, 0.36, i % 2 ? 0.2 : -0.1, 0.45));
      long('clarinet', 70, 5 * b, 5 * b + 7, 0.28, { fadeIn: 0.04, pan: 0.05, verb: 0.55 });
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
      ressoa('clarinet', 69, t, 0.4, 5, 1.9, { fadeIn: 0.015, pan: 0.15 });
      ressoa('cello', 57, t, 0.36, 5, 1.9, { fadeIn: 0.015, pan: -0.15 });
      ressoa('string_ensemble_1', 69, t, 0.16, 5, 1.9, { fadeIn: 0.03, pan: 0.3 });
      timp(46, t, 0.32, 3.0);
      ressoa('contrabass', 34, t, 0.44, 5, 2.4, { fadeIn: 0.015, verb: 0.7 }, 1.3175);
      ressoa('french_horn', 46, t, 0.34, 5, 2.0, { fadeIn: 0.03, pan: -0.3 });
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
"""
T[M]=s
# ── o motor
ed(A,"import { CONTO_INST, deixaConto } from","import { CONTO_INST, deixaConto, instDoConto } from")
ed(A,"  conto(n: 1 | 2 | 3, ev: ProEvento, k = 0) {","  conto(n: 1 | 2 | 3 | 4, ev: ProEvento, k = 0) {")
ed(A,"    for (const nome of CONTO_INST) {\n      const raw","    for (const nome of instDoConto(on ? this.contoN : 4)) {\n      const raw")
ed(A,"if (!CONTO_INST.every((i) => this.inst[i])) {","if (!instDoConto(this.contoN).every((i) => this.inst[i])) {")
ed(A,"!this.contoN || !CONTO_INST.includes(name)","!this.contoN || !instDoConto(this.contoN).includes(name)")
ed(A,"    if (!/^c[123]/.test(nome)) return false; // (`c1…`, `c2…`, `c3…`)","    if (!/^c[1234]/.test(nome)) return false; // (`c1…` a `c4…`)")
ed(A,"const BALDE = { entra:","const JUIZ = { puxa: [0, 0.95], solta: [1.05, 1.7], livro: [2.85, 0.55], ela: [3.5, 1.1], ele: [4.7, 1.35], folha: [6.15, 1.15] } as const; // (juiz_gente.mp3, a 4ª)\nconst BALDE = { entra:")
ed(A,"c3baixa'] };","c3baixa'], c4rua: [], c4rola: ['c4quina'], c4vento: ['c4folha', 'c4fio', 'c4atras'], c4vem: [] };")
ed(A,"      case 'c3vazio': s('put2', 0.16, 0.62","""      // ── a 4ª história («Perguntar Não Ofende», docs/cap6/som.md) ── os planos 5, 6 e 8 são silêncio: a respiração, um dado posto na pedra, vento. O dado vai pela laje aos toques
      // a rua, e o pé dela, na batida: nos contratempos da frase; quando ela para no degrau, dobra (3,75 s em diante)
      case 'c4rua':
        s('conto_rua', 0.05, 1, 0, 0.12);
        [0.625, 1.875, 3.125, 3.75, 4.0625, 4.375, 4.6875].forEach((t, i) => s('step_stone_l', i < 3 ? 0.13 : 0.15 + 0.02 * (i - 3), 1.12, t, 0.12, 0.35, 2600));
        break;
      case 'c4rola': s('roll', 0.18, 1.15, 0, 0.15, 0.25, 4600, 1.1); [0.05, 0.22, 0.46, 0.8].forEach((t, i) => s('bounce4', 0.11 - i * 0.018, 1.2 - i * 0.06, t, 0.15, 0.35 - i * 0.1, 4600, 0.15)); break;
      case 'c4quina': break;
      case 'c4cai': s('bounce3', 0.34, 0.9, 0, 0.3, 0, 5000); s('put2', 0.16, 0.8, 0.01, 0.2, 0, 3200); s('put1', 0.12, 1.5, 0.005, 0.2, -0.1, 5200); break; // (o dado e o ponto, num toque só)
      case 'c4livro': juiz('livro', 0.42, 1, 0, 0.2, 0.05); break;
      case 'c4ri': juiz('ela', 0.13, 1, 0, 0.25, 0.25); juiz('ele', 0.12, 1, 0.62, 0.25, -0.2); break;
      case 'c4leem': s('book_open', 0.2, 1, 0, 0.15, 0.05, 5000); s('book_flip2', 0.17, 1, 0.42, 0.15, 0.1, 5000); for (let i = 0; i < 4; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.07 - i * 0.012, 1, 0.55 + i * 0.36, 0.25, 0.15 + i * 0.12, 2400); break;
      // a cidade chega, pelos dois lados, fila por fila
      case 'c4chegam':
        for (let i = 0; i < 22; i++) s(['step_stone_l', 'step_rubble_r', 'step_stone_r', 'step_rubble_l'][i % 4], 0.03 + 0.003 * Math.min(i, 14), 0.78 + ((i * 7) % 5) * 0.045, i * 0.2 + ((i * 3) % 4) * 0.035, 0.4, (i % 2 ? 1 : -1) * (0.8 - i * 0.025), 1500 + i * 40);
        break;
      case 'c4glifo': { const k = this.contoVez.get(nome) ?? 1; s('put1', 0.11 + 0.012 * k, 1.35 - 0.06 * k, 0, 0.25, -0.35 + 0.2 * k, 4200); break; }
      // todos puxam o ar, e o seguram
      case 'c4puxa': juiz('puxa', 0.24, 1, 0, 0.12); break;
      // UM DADO POSTO NA PEDRA: o som mais miúdo do filme, sozinho
      case 'c4posto': s('bounce3', 0.2, 0.86, 0, 0.12, 0, 3600, 0.16); s('put2', 0.08, 0.9, 0.012, 0.1, 0, 2600); break;
      case 'c4parte': s('put1', 0.13, 1.4, 0, 0.25, -0.7, 4600); s('put1', 0.13, 1.5, 0.22, 0.25, 0.7, 4600); break;
      case 'c4viram': [0, 0.42, 0.92, 1.2, 1.52].forEach((t, i) => s(i % 2 ? 'swap2' : 'swap1', 0.08 - i * 0.006, 0.9 + (i % 3) * 0.1, t, 0.2, [-0.6, 0.6, -0.4, 0.1, 0.5][i], 2800)); break;
      case 'c4vento': surge(s('gust', 0.11, 0.62, 0, 0.35, -0.25, 1500), 0.9); surge(s('gust', 0.1, 0.72, 2.5, 0.35, 0.25, 1700), 0.05); break;
      case 'c4folha': juiz('folha', 0.12, 1, 0, 0.3, -0.1, 3800); break;
      case 'c4fio': [0, 0.13, 0.3, 0.44, 0.7, 1.0].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.075 - i * 0.008, 1.7 + (i % 3) * 0.15, t, 0.75, 0.2, 2400)); break;
      case 'c4atras': s('step_stone_r', 0.08, 0.85, 0, 0.25, -0.35, 2200); break;
      // o toque que não é de giz: é pedra, grande, longe da mão de todos
      case 'c4voce': s('boom', 0.4, 0.62, 0, 0.7, 0, 300); s('bounce1', 0.34, 0.42, 0, 0.6, 0, 900); s('step_rubble_l', 0.06, 1.5, 0.2, 0.4, -0.1, 2600); break;
      case 'c4junta': s('put1', 0.13, 1.5, 0.42, 0.25, 0, 4600); break;
      // uma fila dá um passo atrás; a segunda; e a cidade se abre ao meio
      case 'c4recuam':
        for (let i = 0; i < 16; i++) s(i % 2 ? 'step_stone_l' : 'step_rubble_r', 0.085 - 0.002 * i, 0.8 + ((i * 5) % 4) * 0.05, (i < 5 ? 0 : i < 10 ? 0.9 : 1.5) + (i % 5) * 0.075, 0.3, (i % 2 ? 1 : -1) * (0.15 + 0.045 * i), 2000);
        break;
      case 'c4vem': for (let i = 0; i < 7; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.085 + 0.012 * i, 1.02, i * 0.625, 0.25, i % 2 ? 0.06 : -0.06, 2200 + 150 * i); break;
      case 'c4pousa': s('step_stair_l', 0.3, 0.8, 0, 0.3, -0.06, 1900); s('step_stair_r', 0.2, 0.84, 0.05, 0.3, 0.06, 1900); break;
      // o dado, empurrado: três toques, cada um mais adiante
      case 'c4toca': { const k = Math.min(3, this.contoVez.get(nome) ?? 1); s('put2', 0.13 + 0.02 * k, 0.95 - 0.06 * k, 0, 0.18, -0.25 + 0.2 * k, 3000); s('bounce4', 0.08, 0.95, 0.09, 0.18, -0.2 + 0.2 * k, 3200, 0.13); break; }
      // o cinzel, uma vez (a deixa vem 0,2 s antes); e o pó no ombro dele
      case 'c4degrau': s('conto_cinzel', 0.5, 0.92, 0.2, 0.45, -0.1, 4600, 0.42); [0.75, 0.95, 1.25].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.05 - i * 0.012, 1.8, t, 0.3, 0, 3200)); break;
      case 'c4po': [0, 0.16, 0.34, 0.55, 0.8, 1.1].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.1 - i * 0.013, 1.6 + (i % 3) * 0.2, t, 0.35, (i % 2 ? 1 : -1) * 0.08 * i, 3400)); break;
      case 'c4manta': s('c4_pano', 0.22, 0.85, 0, 0.25, 0, 2200, 0.5); s('land', 0.12, 0.9, 0.05, 0.25, 0, 1300, 0.35); break;
      case 'c4alivio': juiz('solta', 0.24, 1, 0, 0.2); break;
      case 'c4vao': for (let i = 0; i < 14; i++) s(i % 2 ? 'step_rubble_l' : 'step_stone_r', 0.055 - i * 0.002, 0.8 + ((i * 5) % 4) * 0.04, i * 0.21 + (i % 3) * 0.04, 0.4, (i % 2 ? 1 : -1) * (0.2 + i * 0.045), 1800 - i * 50); break;
      case 'c4dobra': s('swap1', 0.12, 0.9, 0, 0.15, -0.1, 3200); s('swap2', 0.1, 0.95, 0.6, 0.15, 0.05, 3200); break;
      // vai embora depressa
      case 'c4foge': for (let i = 0; i < 9; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.1 * Math.pow(0.82, i), 1.08, i * 0.27, 0.25 + i * 0.05, 0.1 + i * 0.07, 2600 - i * 180); break;
      case 'c3vazio': s('put2', 0.16, 0.62""")
ed(A,"    const caco = (k: number, vol: number, rate: number, verb: number, pan = 0) =>","    const juiz = (k: keyof typeof JUIZ, vol: number, rate = 1, delay = 0, verb = 0.2, pan = 0, lp = 0) => s('juiz_gente', vol, rate, delay, verb, pan, lp, JUIZ[k][1] / rate, JUIZ[k][0]);\n    const caco = (k: number, vol: number, rate: number, verb: number, pan = 0) =>")
ed(A,"(`q5`: só a 3ª história tem o ato 5)","(`q5`: a 3ª e a 4ª têm o ato 5)")
ed(Q,"'conto', 1 | 2 | 3, ProEvento","'conto', 1 | 2 | 3 | 4, ProEvento")
import re
s=T.get(A); m=re.search(r"export const AUDIO_VERSION = (\d+)|const AUDIO_VERSION = (\d+)",s); print('versao',m.group(0))
v=int(m.group(1) or m.group(2)); T[A]=s.replace(m.group(0),m.group(0).replace(str(v),str(v+1)))
s=open(R+K).read(); i=s.index("'conto_passaros'"); T[K]=s[:i]+"'juiz_gente', "+s[i:]
# ── a leva
ed(B,"# instrumentos reais: uma nota a cada 3 semitons","""# ══ 33ª leva: A 4ª HISTÓRIA DO CONTADOR («Perguntar Não Ofende», docs/cap6/som.md): nada novo para baixar ══════════════════
# A GENTE DO JUIZ (juiz_gente.mp3, seis partes). 0: a cidade PUXA O AR e o segura (0,95 s); 1,05: SOLTA (1,7 s; mikeask, a mesma pessoa em sete alturas); 2,85: o LIVRO no chão, e uma
# folha que assenta (Kenney); 3,5: o riso DELA (Nocturnal_Vanguard/AuraVoice); 4,7: o DELE (Supergeek), seis sílabas; 6,15: a FOLHA na rua, três saltos (rubberduck, papel)
if want('juiz_gente'):
    AR = lambda a, d, r, f1, f2: fade(rd(p('breathing_tired.wav'), a, d, rate(r, 'highpass=f=450,lowpass=f=3800')), f1, f2)
    P = [(nrm(AR(0.12, 0.62, r, 0.3, 0.03)), t, g) for r, t, g in ((0.86, 0.0, 0), (1.0, 0.12, -2), (1.14, 0.2, -4), (0.93, 0.08, -3), (1.25, 0.28, -7), (1.07, 0.05, -5))]
    S = [(nrm(AR(1.27, 0.5, r, 0.06, 0.32)), 1.05 + t, g) for r, t, g in ((0.8, 0.0, 0), (0.92, 0.16, -2), (1.05, 0.36, -4), (0.74, 0.5, -3), (1.16, 0.62, -7), (0.86, 0.8, -6), (0.98, 0.98, -9))]
    liv = lambda n, r, lp: nrm(fade(atk(rd(K + f'/{n}.ogg', af=rate(r, f'highpass=f=70,lowpass=f={lp}'))), 0, 0.08))
    L = [(liv('bookPlace1', 0.8, 4200), 2.85, 0), (liv('bookPlace3', 0.72, 1600), 2.86, -4), (liv('bookFlip3', 0.9, 5200), 3.02, -13)]
    ela = fade(rd(p('group_giggling.ogg'), 0.08, 1.05, rate(1.0, 'highpass=f=220,lowpass=f=3600')), 0.02, 0.35)[:int(1.1 * SR)]
    ele = fade(rd(p('ogalaughter.ogg'), 9.82, 1.3, rate(0.98, 'highpass=f=110,lowpass=f=3000')), 0.02, 0.3)[:int(1.35 * SR)]
    fo = lambda n, r: nrm(fade(rd(C2 + f'/{n}', af=rate(r, 'highpass=f=500,lowpass=f=4200')), 0.03, 0.12))
    F = [(fo('PAPEL3', 1.25), 6.15, -4), (fo('PAPEL2', 1.35), 6.55, 0), (fo('PAPEL3', 1.45), 6.95, -7)]
    wr(at(P + S + L + [(nrm(ela), 3.5, -2), (nrm(ele), 4.7, 0)] + F, 7.3), 'juiz_gente')
# instrumentos reais: uma nota a cada 3 semitons""")
import subprocess,glob
pp=subprocess.run("find /tmp/claude-0/s/744101831698/scratchpad/som/dl/x -name 'paper_0*.ogg'",shell=True,capture_output=True,text=True).stdout.split(); print(pp)
# ── a ferramenta
ed(C,"const H = process.env.HISTORIA === '3' ? 3 :","""// a história 4 (docs/cap6/historia4.md §3; docs/cap6/som.md): até a LISTA4 ter os catorze planos com os sons
const LISTA4 = [
  [5.0, 0, [[0, 'c4rua']]], // 1 as mãos vazias
  [5.5, 0, [[0, 'c4rola'], [1.2, 'c4quina'], [2.4, 'c4cai']]], // 2 o dado, e o ponto com ele
  [4.5, 0, [[1.2, 'c4livro'], [1.9, 'c4ri'], [3.0, 'c4leem']]], // 3 o livro
  [5.5, 1, [[0.4, 'c4chegam'], [2.0, 'c4glifo'], [2.35, 'c4glifo'], [2.7, 'c4glifo'], [3.2, 'c4glifo']]], // 4 a acusação grande
  [6.5, 1, [[1.0, 'c4puxa'], [1.8, 'c4alto'], [5.2, 'c4posto']]], // 5 o barulho que não vem
  [4.5, 1, []], // 6 nada
  [5.5, 2, [[1.4, 'c4parte'], [3.2, 'c4viram']]], // 7 a pergunta
  [5.0, 2, [[0, 'c4vento'], [1.3, 'c4folha'], [3.4, 'c4fio'], [4.2, 'c4atras']]], // 8 a Casa
  [5.5, 2, [[1.8, 'c4voce'], [3.78, 'c4junta']]], // 9 o ponto desce
  [6.5, 3, [[1.4, 'c4recuam'], [3.6, 'c4vem']]], // 10 a cidade se abre
  [5.0, 3, [[1.2, 'c4pousa']]], // 11 as mãos vazias, outra vez
  [7.0, 4, [[0.8, 'c4toca'], [1.28, 'c4toca'], [1.76, 'c4toca'], [4.4, 'c4degrau']]], // 12 ninguém joga
  [5.0, 4, [[0.6, 'c4po'], [2.0, 'c4manta'], [3.0, 'c4alivio'], [3.7, 'c4vao']]], // 13 a manta
  [8.0, 5, [[0.4, 'c4dobra'], [2.4, 'c4olha'], [3.2, 'c4foge'], [5.0, 'c4fim']]], // 14 a palavra que fica
].map(([d, ato, sons]) => ({ d, ato, sons }));
const H = process.env.HISTORIA === '4' ? 4 : process.env.HISTORIA === '3' ? 3 :""")
ed(C,"[cams, esc, variante, H, lista2, lista3]) => {","[cams, esc, variante, H, lista2, lista3, lista4]) => {")
ed(C,"variante, H, LISTA2, LISTA3]);","variante, H, LISTA2, LISTA3, LISTA4]);")
ed(C,"some((q) => q.sons) ? lista3 : C","some((q) => q.sons) ? lista3 : H === 4 && !C.CONTOS[4]?.planos.some((q) => q.sons) ? lista4 : C")
ed(C,"H === 3 ? 8.5 : 6.5","H >= 3 ? 8.5 : 6.5")
ed(C,"com HISTORIA=2 ou 3, a outra","com HISTORIA=2, 3 ou 4, a outra")
b=T[B]
for k in '23':
    f=[q for q in pp if q.endswith(f'paper_0{k}.ogg')][0]
    rel=f.split('/dl/x/')[1]; d=rel.split('/')
    b=b.replace(f"'PAPEL{k}'",f"'{k}'")
base=pp[0].split('/dl/x/')[1].rsplit('/',1)[0]
b=b.replace("rd(C2 + f'/{n}', af=rate(r, 'highpass=f=500","rd(p('x', '%s', f'paper_0{n}.ogg'), af=rate(r, 'highpass=f=500"%base.replace('/',"', '"))
T[B]=b
for f,s in T.items(): open(R+f,'w').write(s)
