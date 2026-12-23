// OS TEXTOS DO CONTADOR NO CAPÍTULO 5: a 3ª história, «Balde de Água Fria» (o roteiro, plano a plano: docs/cap5/historia_estrela.md). SÓ TEXTO, irmão de
// c4contador.ts. Aqui ele não narra em frases: diz um número, duas vezes o mesmo (base 6). O jogo nunca o traduz. Ainda fora do jogo
import { T, type Tx } from '../i18n';

export const HISTORIA3: string[][] = [
  ['n4', 'n3'], // plano 4: vinte e sete, os baldes que subiram
  ['n4', 'n3'], // plano 10: vinte e sete, os baldes que voltaram cheios
];
// os balões: fala de gente, sem marca
export const HISTORIA3_BALAO1: string[] = ['acender', 'casa']; // plano 2: a palavra que vem sozinha pela rua
export const HISTORIA3_BALAO2: string[] = ['alguem', 'acender', 'casa']; // planos 11 e 13: a palavra que cresceu enquanto eles subiam
export const HISTORIA3_TITULO: Tx = T('Balde de Água Fria', 'Cold Water', 'Balde de Agua Fría');
