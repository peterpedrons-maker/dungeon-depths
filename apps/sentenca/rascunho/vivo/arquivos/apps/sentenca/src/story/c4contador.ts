// OS TEXTOS DO CONTADOR NO CAPÍTULO 4 (s10 «Os Que Ficaram»; docs/ROTEIRO_CENAS_4-7.md C4.5; docs/cap4/textos.md §17). SÓ TEXTO: a cena da conta, o
// sino e as duas histórias (docs/cap4/historias_contador.md) leem daqui. Tudo força 0: nada do Escrivão, do Juiz, da estrela
// nem do boato (são das histórias seguintes, caps. 5 a 7).
import { T, type Tx } from '../i18n';

// ── A CONTA DOS MORADORES (a 1ª chegada, sem sino). A cabeça é o número que ele está dizendo (base 6). O laço: sobe de um em um até `quase`; um eco some
// no meio do gesto, a cabeça cai para `caiu`, ele recomeça. Depois de umas voltas para em `quase`, olha em volta, toca o próprio peito e diz `fecha`;
// contente; um eco some; recomeça
export const CONTA_QUASE: string[] = ['n5', 'n5']; // trinta e cinco: os ecos da cidade
export const CONTA_CAIU: string[] = ['n5', 'n4']; // trinta e quatro
export const CONTA_FECHA: string[] = ['n1', 'n0', 'n0']; // trinta e seis: a conta redonda, com ele

// ── OS PENSAMENTOS (`{ who: 'thought', text }`, sem travar), uma vez cada
export const CONTADOR_PENSA = {
  peito: T('Esqueceu de contar a si mesmo.', 'He forgot to count himself.', 'Se olvidó de contarse.'), // quando ele toca o peito e fica contente
  sino: T('O sino não tinha badalo.', 'That bell had no clapper.', 'La campana no tenía badajo.'), // a 1ª vez que o sino toca, de longe, depois da s11
  reunidos: T('Estão todos aqui.', "They're all here.", 'Están todos aquí.'), // de volta à praça depois do sino, os ecos reunidos
} satisfies Record<string, Tx>;

// ── AS DUAS HISTÓRIAS (a ação é «Ouvir», `C4_OUVIR` em c4cena.ts). O roteiro, plano a plano, com os balões: docs/cap4/historias_contador.md. Aqui, só a
// narração do Contador: uma linha por vez, embaixo; o jogo nunca a traduz (embaixo de cada glifo, só a anotação do jogador). Afirmações: o sujeito
// primeiro. LANÇAR não aparece (é o segredo), e nenhuma linha diz que a Casa é um dado: isso só o desenho mostra
// 1 · a Casa sendo feita, e por quê (o sino toca depois da s11). Dois pares: casa pequena, crime pequeno; casa grande, crime grande
export const HISTORIA1: string[][] = [
  ['contaveis', 'fazer', 'pequeno', 'casa', 'mem'], // planos 1 e 2: os Contáveis faziam casas pequenas
  ['dado', 'julgar', 'pequeno', 'crime', 'mem'], // planos 4 e 5: o dado julgava os crimes pequenos
  ['contaveis', 'fazer', 'n1', 'grande', 'casa', 'mem'], // plano 11: os Contáveis fizeram uma casa grande
  ['casa', 'julgar', 'grande', 'crime', 'mem'], // plano 13: a Casa julgava os crimes grandes
];
// 2 · uma pessoa entregue à Casa (o sino toca depois do altar da s17). ALGUÉM vira ELE da 1ª para a 2ª linha: é de propósito
export const HISTORIA2: string[][] = [
  ['alguem', 'fazer', 'grande', 'crime', 'mem'], // plano 3: alguém fez um crime grande
  ['casa', 'julgar', 'ele', 'mem'], // plano 8: a Casa o julgou
  ['todos', 'esperar', 'ele', 'mem'], // plano 11: todos esperaram por ele
  ['casa', 'dizer', 'verdade', 'conf'], // planos 12 e 13: a Casa diz a verdade
];
// os nomes delas na lista das Conversas do caderno (o 1º: contar números e contar histórias; em inglês, «recount»)
export const HISTORIA1_TITULO: Tx = T('O Que Ele Contou', 'What He Recounted', 'Lo Que Contó');
export const HISTORIA2_TITULO: Tx = T('Noite em Claro', 'Up All Night', 'Noche en Vela');
