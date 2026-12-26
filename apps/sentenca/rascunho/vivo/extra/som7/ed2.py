B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,prs):
    s=open(B+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
s=open(B+'music7.ts').read()
i=s.index("// o secreto: vento e dia. E uma vez"); assert s[i:].count('\nexport')==1
s=s[:i]+'''// ══ O SECRETO ══ (docs/cap7/secreto.md; os tempos: finais/lancarTempos.ts) nem uma nota até ele arremessar. Depois, duas músicas, com um silêncio no meio:
//  · NO AR: o começo do tema do jogo, uma vez por lugar que passa, em roda (a harpa dá uma volta inteira aos ouvidos em cada um), sempre um tom acima e na voz de outro capítulo: a flauta, o
//    fagote, o clarinete, o corne-inglês, as trompas no Juiz. De tom em tom não há chão. No sexto, o Escrivão: a roda abranda, e o cravo diz a pergunta dela, que para na quarta nota, como
//    sempre. Aqui essa nota é o dó sustenido. E a queda corta tudo;
//  · O AMANHECER: do silêncio, a cada trinca junta-se uma nota; cada parede que cai abre um acorde; e lá fora está o Lá maior, e o dó sustenido da pergunta é a terceira dele. O violoncelo diz o
//    tema (é ele). Quando se vê quem espera, a flauta responde: a voz que no Absolver não vem. Seguem as duas até ao fim dos créditos, e as últimas notas, em vez de voltarem para baixo, sobem.
// `n` = a quantas vezes já veio esta deixa (0, 1, 2...)
const RODA = [57, 59, 61, 63, 65, 67]; // (de tom em tom; o que viria a seguir é o Lá)
function secreto(k: string, n: number): Trecho7 | null {
  const F = new Folha();
  switch (k) {
    case 'mao.lanca': { // o braço vai, e a harpa sobe com ele até o primeiro lugar
      const d = DUR.mao - SOLTA;
      F.n(0, 'timpani', 45, 0.42, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.7 });
      F.n(0, 'pizzicato_strings', 45, 0.7, { fadeIn: 0.003, fadeOut: 0.5, verb: 0.4 });
      [45, 52, 57, 60, 64, 69, 72, 76, 81, 84].forEach((m, i) => F.n(d * Math.pow(i / 10, 0.85), 'orchestral_harp', m, 0.26 + 0.016 * i, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.6, pan: -0.5 + 0.1 * i }));
      F.colchao('string_ensemble_1', [57, 64], 0.3, d, 0.2, 1.4);
      return { notas: F.lista };
    }
    case 'ar.lugar': {
      const i = n % 6;
      const D = (LUGARES[i + 1] ?? DUR.ar) - LUGARES[i];
      const u = D / 8;
      const T = RODA[i];
      const roda = (t: number, m: number, v: number, a: number) => F.n(t, 'orchestral_harp', m, v, { fadeIn: 0.004, fadeOut: 0.7, verb: 0.5, pan: 0.75 * Math.sin(a) });
      if (i < 5) {
        const desenho = [0, 7, 12, 15, 19, 15, 12, 7];
        for (let j = 0; j < 16; j++) roda((j * u) / 2, T + desenho[j % 8], (j % 8 ? 0.2 : 0.28) + 0.016 * i, (Math.PI * 2 * j) / 16);
        const tema: [number, number][] = ([[-5, 1], [0, 1], [2, 1], [3, 3], [2, 1], [0, 1]] as [number, number][]).map(([m, d]) => [T + m, d * u]);
        const em = (oit: number) => tema.map(([m, d]) => [m + oit, d] as [number, number]);
        const o = (pan: number): O => ({ pan, verb: 0.55, echo: 0.1 });
        if (i === 0) F.canta(0, 'flute', em(12), 0.46, o(0.1));
        else if (i === 1) (F.canta(0, 'bassoon', em(0), 0.52, o(-0.15)), F.canta(0, 'flute', em(12), 0.2, o(0.3)));
        else if (i === 2) F.canta(0, 'clarinet', em(12), 0.44, o(0.2));
        else if (i === 3) (F.canta(0, 'english_horn', em(12), 0.44, o(-0.1)), F.canta(0, 'cello', em(0), 0.3, o(-0.35)));
        else (F.canta(0, 'french_horn', em(0), 0.58, o(0.15)), F.canta(0, 'string_ensemble_1', em(12), 0.3, o(-0.2)), F.canta(0, 'cello', em(-12), 0.46, o(-0.3)));
        F.colchao('string_ensemble_1', [T, T + 3, T + 7], 0, D, 0.12 + 0.035 * i, 1.25);
        for (const q of [0, 3, 6]) F.n(q * u, 'pizzicato_strings', T - (q ? 12 : 24) + (q === 3 ? 7 : 0), 0.44 + 0.04 * i, { fadeIn: 0.003, fadeOut: 0.4, verb: 0.35, pan: -0.1 });
        F.n(0, 'contrabass', T - 24, 0.34 + 0.05 * i, { fadeIn: 0.04, hold: D - 0.6, fadeOut: 0.6, verb: 0.4 });
        if (i) F.n(0, 'timpani', T - 12 > 48 ? T - 24 : T - 12, 0.1 + 0.05 * i, { fadeIn: 0.005, fadeOut: 0.9, verb: 0.6 });
        if (i === 3) F.n(0, 'marimba', T + 12, 0.16, { fadeIn: 0.003, fadeOut: 0.4, verb: 0.5, pan: 0.4 });
        return { notas: F.lista };
      }
      // o Escrivão: o peso foi-se. A roda abranda, cada nota mais espaçada, sem baixo nenhum
      let t = 0;
      for (let j = 0; t < D - 0.1; t += 0.13 + 0.02 * j, j++) roda(t, T + [0, 7, 12, 15, 19, 15, 12, 7][j % 8], 0.25 - 0.008 * j, (Math.PI * 2 * j) / 16);
      F.colchao('string_ensemble_1', [67, 70, 74], 0, D, 0.16, 0.7);
      F.colchao('voice_oohs', [67, 74], 0, D, 0.13, 0.7);
      ([[0.12, 67], [0.95, 74], [1.6, 75], [2.45, 73]] as [number, number][]).forEach(([a, m]) => {
        F.cravo((a * D) / 3.4, m, 0.62);
        F.n((a * D) / 3.4, 'celesta', m + 12, 0.1, { fadeIn: 0.004, fadeOut: 1, verb: 0.9, echo: 0.2 });
      });
      return { notas: F.lista };
    }
    case 'cai': // a queda corta tudo (só a 1ª vez: as outras são os quiques)
      return { notas: [], corta: 0.16 };
    case 'cala':
      return { notas: [], corta: 0.05 };
    case 'trinca': { // do silêncio: um fio de luz por cada trinca, e nenhum se apaga
      if (!n) return null;
      const m = [69, 64, 76, 61][(n - 1) % 4];
      F.colchao('string_ensemble_1', [m], 0, 5.2, 0.1 + 0.02 * n, 1.5);
      F.n(0, 'vibraphone', m + (m > 67 ? 0 : 12), 0.12, { fadeIn: 0.02, fadeOut: 2, verb: 0.9, pan: n % 2 ? 0.3 : -0.3 });
      return { notas: F.lista };
    }
    case 'cairdado': // o companheiro: as duas notas dele
      F.n(0.75, 'celesta', 81, 0.24, { fadeIn: 0.004, fadeOut: 1, verb: 0.7 });
      F.n(1.1, 'celesta', 85, 0.22, { fadeIn: 0.004, fadeOut: 1.3, verb: 0.8, echo: 0.2 });
      return { notas: F.lista };
    case 'parede': { // cada parede que cai é um acorde: Ré, Si menor, e o Mi que fica aberto até se ver o lado de fora
      const i = Math.min(2, n);
      const D = (PAREDES[i + 1] ?? DUR.abre) - PAREDES[i];
      const [bx, ac] = ([[38, [57, 62, 66]], [35, [59, 62, 66]], [40, [59, 64, 68]]] as [number, number[]][])[i];
      F.chao(bx, 0, D, 0.5 + 0.08 * i, i === 2 ? 0.6 : 1);
      F.colchao('string_ensemble_1', ac, 0, D, 0.3 + 0.05 * i, i === 2 ? 0.7 : 1.2);
      F.colchao('voice_oohs', ac, 0, D, 0.16 + 0.05 * i, i === 2 ? 0.7 : 1.2);
      F.n(0, 'timpani', bx, 0.26 + 0.06 * i, { fadeIn: 0.005, fadeOut: 1.6, verb: 0.8 });
      F.canta(0, 'french_horn', ([[[57, 0.5], [62, 0.5]], [[59, 0.5], [66, 0.5]], [[64, 0.34], [68, 0.3], [71, 0.36]]] as [number, number][][])[i].map(([m, d]) => [m, d * D]), 0.44 + 0.05 * i, { pan: 0.2 });
      if (i === 2) F.harpa(D * 0.45, [52, 59, 64, 68, 71, 76, 80, 83], D * 0.06, 0.26, -0.3, 0.98);
      return { notas: F.lista };
    }
    case 'fora': { // o dia, o ar, e o tema, inteiro e sem pressa, em maior
      if (n) return null;
      const u = DUR.fora / 10;
      F.chao(33, 0, 6 * u, 0.4);
      F.chao(30, 6 * u, 10 * u, 0.38);
      F.colchao('string_ensemble_1', [57, 61, 64], 0, 6 * u, 0.24);
      F.colchao('string_ensemble_1', [57, 61, 66], 6 * u, 10 * u, 0.22);
      F.harpa(0, [57, 64, 69, 73, 76, 81], 0.14, 0.34, -0.3, 0.95);
      F.canta(2 * u, 'cello', ([[52, 1], [57, 1], [59, 1], [61, 3], [59, 1], [57, 1.4]] as [number, number][]).map(([m, d]) => [m, d * u]), 0.6, { pan: -0.12 });
      for (const [q, m] of [[2, 69], [3, 73], [4, 76], [6, 66], [7, 69], [8, 73], [9, 78]]) F.n(q * u, 'orchestral_harp', m, 0.17, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.7, pan: 0.3 });
      return { notas: F.lista, corta: 1.4 };
    }
    case 'folha': { // ele acaba a frase enquanto se lê a folha. Depois espera. E, no alto da encosta, alguém responde
      const u = PESSOA / 10;
      const FIM = DUR.folha + PRETO_S;
      F.chao(38, 0, 4 * u, 0.36);
      F.colchao('string_ensemble_1', [57, 62, 66], 0, 4 * u, 0.2);
      F.chao(33, 4 * u, PESSOA, 0.36, 0.6);
      F.colchao('string_ensemble_1', [57, 61, 64], 4 * u, PESSOA, 0.2, 0.6);
      F.canta(0, 'cello', ([[61, 1], [62, 1], [64, 2], [66, 1], [64, 1], [61, 2.4]] as [number, number][]).map(([m, d]) => [m, d * u]), 0.56, { pan: -0.12 });
      for (const [q, m] of [[0, 69], [1, 74], [2, 78], [4, 69], [5, 73], [6, 76], [8, 81]]) F.n(q * u, 'orchestral_harp', m, 0.16, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.7, pan: 0.3 });
      const w = (FIM - PESSOA) / 8;
      const P = PESSOA;
      F.canta(P, 'flute', ([[76, 1], [81, 1], [83, 1], [85, 3], [83, 1], [81, 1.1]] as [number, number][]).map(([m, d]) => [m, d * w]), 0.44, { pan: 0.22, echo: 0.12 });
      F.chao(30, P, P + 4 * w, 0.36);
      F.colchao('string_ensemble_1', [57, 61, 66], P, P + 4 * w, 0.2);
      F.chao(28, P + 4 * w, FIM, 0.4);
      F.colchao('string_ensemble_1', [57, 59, 64], P + 4 * w, P + 6 * w, 0.22);
      F.colchao('string_ensemble_1', [56, 62, 64], P + 6 * w, FIM, 0.24, 1.2);
      F.canta(P + 3 * w, 'cello', ([[57, 1], [59, 2], [56, 2.2]] as [number, number][]).map(([m, d]) => [m, d * w]), 0.4, { pan: -0.2 });
      for (let j = 0; j < 8; j++) F.n(P + j * w, 'orchestral_harp', [66, 69, 73, 78, 64, 71, 68, 74][j], 0.18, { fadeIn: 0.004, fadeOut: 1.3, verb: 0.7, pan: -0.3 + 0.08 * j });
      return { notas: F.lista, corta: 1.2 };
    }
  }
  return null;
}
// e os créditos dele: as duas vozes, o tema inteiro; outra vez, uma quarta acima (Ré), com todos; e o fim, que sobe. Acaba antes da última página se ir (44 tempos, os quatro últimos já só a soar)
export function creditosSecretos(secs: number): Note2[] {
  const F = new Folha();
  const b = Math.max(0.6, Math.min(1.15, secs / 44));
  const V = (x: [number, number][]) => x.map(([m, d]) => [m, d * b] as [number, number]);
  let t = 0;
  const leito = (H: [number, number[]][], v: number, coro: number) => {
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(r, a, a + 4 * b, 0.42 * v);
      F.colchao('string_ensemble_1', c, a, a + 4 * b, 0.22 * v);
      if (coro) F.colchao('voice_oohs', c, a, a + 4 * b, coro);
      for (let i = 0; i < 8; i++) F.n(a + (i * b) / 2, 'orchestral_harp', c[i % 3] + 12 * (Math.floor(i / 3) % 2) + (i > 5 ? 12 : 0), 0.15 * v, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.65, pan: -0.4 + 0.1 * i });
    });
  };
  const tema: [number, number][] = [[64, 1], [69, 1], [71, 1], [73, 3], [71, 1], [69, 1], [73, 1], [74, 1], [76, 2], [78, 1], [76, 1], [73, 2]];
  leito([[33, [57, 61, 64]], [30, [57, 61, 66]], [38, [57, 62, 66]], [33, [57, 61, 67]]], 1, 0);
  F.canta(t, 'flute', V(tema.map(([m, d]) => [m + 12, d])), 0.4, { pan: 0.22, echo: 0.1 });
  F.canta(t, 'cello', V([[57, 3], [61, 3], [57, 2], [57, 2], [62, 2], [61, 2], [58, 0], [61, 2]].filter(([, d]) => d) as [number, number][]), 0.44, { pan: -0.22 });
  t += 16 * b;
  leito([[38, [57, 62, 66]], [35, [59, 62, 66]], [31, [59, 62, 67]], [40, [56, 62, 64]]], 1.25, 0.16);
  const alto: [number, number][] = [[69, 1], [74, 1], [76, 1], [78, 3], [76, 1], [74, 1], [78, 1], [79, 1], [81, 2], [80, 1], [78, 1], [76, 2]];
  F.canta(t, 'string_ensemble_1', V(alto), 0.4, { pan: -0.1 });
  F.canta(t, 'flute', V(alto.map(([m, d]) => [m + 12, d])), 0.32, { pan: 0.25, echo: 0.1 });
  F.canta(t, 'french_horn', V([[57, 3], [62, 3], [59, 2], [62, 2], [59, 2], [59, 2], [56, 2]]), 0.42, { pan: 0.3 });
  F.canta(t, 'cello', V(alto.map(([m, d]) => [m - 12, d])), 0.5, { pan: -0.25 });
  F.n(t, 'timpani', 38, 0.2, { fadeIn: 0.006, fadeOut: 1.3, verb: 0.8 });
  F.n(t + 12 * b, 'timpani', 40, 0.18, { fadeIn: 0.006, fadeOut: 1.3, verb: 0.8 });
  t += 16 * b;
  leito([[33, [57, 61, 64]], [38, [57, 62, 66]]], 0.95, 0.08);
  F.canta(t, 'flute', V([[76, 1], [81, 1], [83, 1], [85, 3], [86, 1], [83, 1], [88, 4.5]]), 0.38, { pan: 0.2, echo: 0.12 });
  F.canta(t, 'cello', V([[52, 1], [57, 1], [59, 1], [61, 3], [62, 1], [59, 1], [64, 4.5]]), 0.5, { pan: -0.2 });
  t += 8 * b;
  // o Lá maior, e acabou
  F.chao(33, t, t + 3 * b, 0.42, 0.5);
  F.colchao('string_ensemble_1', [57, 61, 64], t, t + 3 * b, 0.22, 0.45);
  F.harpa(t, [45, 52, 57, 61, 64, 69, 73, 76, 81], 0.13, 0.34, -0.35, 0.96);
  F.n(t + 1.3, 'celesta', 88, 0.14, { fadeIn: 0.004, fadeOut: 1.6, verb: 0.9, echo: 0.2 });
  F.n(t, 'timpani', 45, 0.13, { fadeIn: 0.006, fadeOut: 1.4, verb: 0.8 });
  return F.lista;
}
'''
open(B+'music7.ts','w').write(s)
ed('music7.ts',[
("//  · o SECRETO não tem música (só os créditos dele, e no fim).\n","//  · o SECRETO: nem uma nota até ele arremessar o dado; no ar, tudo roda; na queda, nada; e ao amanhecer, as duas vozes juntas, em maior.\n"),
("import { RECUO } from './finais/recuoTempos';\n","import { RECUO } from './finais/recuoTempos';\nimport { DUR, LUGARES, PAREDES, PESSOA, SOLTA } from './finais/lancarTempos';\nimport { PRETO_S } from '../story/final';\n"),
("export const trecho7 = (id: Fim7, k: string): Trecho7 | null => (id === 'conf' ? cumprir(k) : id === 'nao' ? absolver(k) : id === 'denovo' ? repetir(k) : null);","export const trecho7 = (id: Fim7, k: string, n = 0): Trecho7 | null => (id === 'conf' ? cumprir(k) : id === 'nao' ? absolver(k) : id === 'denovo' ? repetir(k) : secreto(k, n));"),
])
ed('audio.ts',[
("dia: number; ant: number } = null;","dia: number; ant: number; vez: Record<string, number> } = null;"),
("dia: Infinity, ant: now };\n      this.laneTo('game'","dia: Infinity, ant: now, vez: {} };\n      this.laneTo('game'"),
("    const f = this.f7;\n    const cred = k === 'creditos';","    const f = this.f7;\n    const n = (f.vez[k] = (f.vez[k] ?? -1) + 1); // (o secreto: 'cai', 'trinca', 'parede' e 'ar.lugar' vêm várias vezes)\n    const cred = k === 'creditos';"),
("{ notas: creditosSecretos(v), corta: 1.2 } : { notas: creditos7(id, v) }) : trecho7(id, k);","{ notas: creditosSecretos(v) } : { notas: creditos7(id, v) }) : trecho7(id, k, n);"),
("      if (k === 'fundo') this.fundo7Vai(FUNDO7.racha, 0.5, 1.25);\n      else if (k === 'batida') this.fundo7Vai(FUNDO7.batidas[Math.min(4, this.fundoN++)], 0.25, 1);\n      else if (k === 'silencio' || k === 'pula') this.fundo7Vai(0, 0.03, 0);",
 "      if (k === 'mao.lanca') this.fundo7Vai(FUNDO7.racha, 0.9, 1.25);\n      else if (k === 'cai') this.fundo7Vai(FUNDO7.batidas[Math.min(4, this.fundoN++)], 0.2, 1);\n      else if (k === 'para' || k === 'cala' || k === 'pula') this.fundo7Vai(0, 0.03, 0);\n      if (k === 'cala') this.contoSeca(1); // (silêncio verdadeiro: nem a cauda)"),
("    sonsFim7(this.mesa(), id, k, v, (g)","    sonsFim7(this.mesa(), id, k, id === 'lancar' ? n : v, (g)"),
])
