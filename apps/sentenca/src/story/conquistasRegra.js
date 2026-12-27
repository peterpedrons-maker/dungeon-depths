// AS REGRAS DAS CONQUISTAS (docs/CONQUISTAS.md: a lista, os textos e o porquê). JavaScript puro porque o verificador (tools/verify_conquistas.mjs) corre as
// mesmas regras fora do jogo. Cada uma lê só o que `Vivido` traz (conquistas.ts monta-o do salvo e dos contadores) e diz se foi ganha.
// Os números internos são públicos na Steam: aqui, e em todo lugar, só S01 a S39.

// as folhas que as constelações do capítulo 1 dão (C1, C2, C3 e C5); as outras dão uma gema de nome c6 a c12
const FOLHA_DO_CEU = ['p10', 'p13', 'p16', 'p18'];
const DE_VOLTA = ['volta', 'museu', 'seguir', 'arquivo'];
// o altar do fim de cada capítulo, e a sala que ele fecha (S33: nenhuma recusa nela)
export const FECHA = {
  peso: 'O Tribunal dos Rumores',
  eco: 'A Balança Grande',
  troca: 'Todos Contra Mim',
  deslizar: 'Quatro Linhas',
  atravessar: 'Cinco Linhas',
  cap6: 'Vinte Passos',
};
const tem = (f) => (v) => !!v.flags[f];
const gemas = (n) => (v) => v.gemas.length >= n;

export const REGRAS = {
  S01: tem('intro'),
  S02: (v) => v.brasas > 0,
  S03: tem('caderno'),
  S04: tem('cap1'),
  S05: tem('cap2'),
  S06: tem('cap3'),
  S07: tem('cap4'),
  S08: (v) => !!(v.flags.fim5 || v.flags.cap6abre),
  S09: tem('cap6'),
  S10: tem('cap7abre'),
  S11: (v) => v.salasTodas.length > 0 && v.salasTodas.every((s) => v.salas.includes(s)),
  S12: gemas(1),
  S13: gemas(3),
  S14: gemas(6),
  S15: gemas(10),
  S16: gemas(15),
  S17: gemas(21),
  S18: (v) => v.gemas.some((g) => /^c\d+$/.test(g)) || v.folhas.some((p) => FOLHA_DO_CEU.includes(p)),
  S19: (v) => v.gemas.some((g) => DE_VOLTA.includes(g)),
  S20: (v) => v.folhas.length > 0,
  S21: (v) => v.folhasTodas.length > 0 && v.folhasTodas.every((p) => v.folhas.includes(p)),
  S22: (v) => v.fez.mapa, // (fora do tutorial: quem avisa é o livro)
  S23: (v) => v.perguntas.some((q) => q.ok),
  S24: (v) => v.perguntas.length > 0 && v.perguntas.every((q) => q.ok),
  S25: (v) => v.perguntas.length > 0 && v.perguntas.every((q) => q.ok && q.vezes === 1),
  S26: (v) => v.fez.naosei,
  S27: (v) => v.fez.giz,
  S28: (v) => v.fez.conversa,
  S29: (v) => v.historias.length > 0,
  S30: (v) => v.historias.length >= 5,
  S31: (v) => v.recusas > 0,
  S32: (v) => v.recusas >= 50,
  S33: (v) => v.fez.deprimeira,
  S34: (v) => v.fez.abismo,
  S35: tem('fimconf'),
  S36: tem('fimnao'),
  S37: tem('fimdenovo'),
  S38: tem('fimlancar'),
  S39: (v) => v.fez.creditos,
};
