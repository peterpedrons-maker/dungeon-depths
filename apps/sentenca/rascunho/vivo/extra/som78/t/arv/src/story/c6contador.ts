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
