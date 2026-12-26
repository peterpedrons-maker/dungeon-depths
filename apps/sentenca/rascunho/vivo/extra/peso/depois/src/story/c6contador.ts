// OS TEXTOS DO CONTADOR NO CAPÍTULO 6: a 4ª história, «Perguntar Não Ofende» (o roteiro aprovado, plano a plano: docs/cap6/historia4.md). SÓ TEXTO, irmão de
// c4contador.ts e c5contador.ts. O que está escrito na PAREDE das acusações é o que conta a história; o Contador diz só três linhas. O jogo nunca as traduz
import { T, type Tx } from '../i18n';

export const HISTORIA4: string[][] = [
  ['dado', 'dizer', 'verdade', 'mem'], // planos 2 e 3: o dado dizia a verdade
  ['dado', 'esperar', 'mem'], // plano 6: o dado esperou
  ['casa', 'dizer', 'voce', 'mem'], // plano 10: a Casa disse «você»
];
// o que está na parede, na ordem (a última palavra é a marca)
export const HISTORIA4_PAREDE = {
  livro: ['ele', 'pegar', 'livro', 'boato'], // 1 (e `conf` no 2 e no 3)
  casa: ['alguem', 'acender', 'casa', 'boato'], // 4 e 6
  pergunta: ['alguem', 'acender', 'casa', 'perg'], // 7
  voce: ['voce', 'acender', 'casa', 'boato'], // 9 a 11
  fim: ['voce', 'acender', 'casa', 'conf'], // 12 a 14
} satisfies Record<string, string[]>;
export const HISTORIA4_TITULO: Tx = T('Perguntar Não Ofende', 'No Harm in Asking', 'Preguntar No Ofende');

// A 5ª HISTÓRIA, «Tamanho Único» (o roteiro aprovado: docs/cap6/historia5.md). O Contador diz três linhas; o resto está na parede, e o jogo nunca o traduz
export const HISTORIA5: string[][] = [
  ['escrivao', 'escrever', 'voce', 'mem'], // plano 6: o Escrivão escrevia «você»
  ['ninguem', 'vir', 'mem'], // plano 7: ninguém veio
  ['alguem', 'vir', 'depois', 'mem'], // plano 11: alguém veio depois
];
export const HISTORIA5_TITULO: Tx = T('Tamanho Único', 'One Size Fits All', 'Talla Única');
// a parede do filme 5: os autos, um pedaço por Escrivão (docs/cap6/historia5.md §5.1; narrador)
export const PAREDE5: string[][][] = [
  [['voce', 'ver', 'grande', 'sala'], ['voce', 'ler', 'agora'], ['voce', 'esperar', 'alguem'], ['voce', 'ver', 'ninguem']], // 1º, que não se vê
  [['voce', 'colocar', 'mesa'], ['voce', 'ver', 'todos', 'vir'], ['voce', 'esperar', 'sino'], ['voce', 'fazer', 'grande', 'mesa']], // 2º, o da manta
  [['voce', 'ler', 'livro'], ['voce', 'abrir', 'pequeno', 'porta'], ['voce', 'contar', 'sala']], // 3º, o altíssimo
  [['voce', 'ver', 'dentro'], ['voce', 'dizer', 'medo'], ['voce', 'ver', 'grande', 'porta']], // 4º, a pequena
  [['voce', 'abrir', 'porta'], ['voce', 'colocar', 'livro', 'dentro'], ['voce', 'ver', 'todos', 'ir'], ['voce', 'esperar', 'agora']], // 5º, o largo
];
