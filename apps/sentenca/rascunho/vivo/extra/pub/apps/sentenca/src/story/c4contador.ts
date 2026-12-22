// OS TEXTOS DO CONTADOR NO CAPÍTULO 4 (s10 «Os Que Ficaram»; docs/ROTEIRO_CENAS_4-7.md C4.5; docs/cap4/textos.md §17). SÓ TEXTO: a cena da conta, o
// sino e a história 1 («a Casa e a lei antiga», o desenho em `ui/conto/historia1.ts`) leem daqui. Tudo força 0: nada do Escrivão, do Juiz, da estrela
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

// ── A HISTÓRIA 1 (a ação é «Ouvir», `C4_OUVIR` em c4cena.ts). As legendas, uma por quadro; o jogo nunca as traduz (embaixo de cada glifo, só a
// anotação do jogador). Afirmações: o sujeito primeiro. As duas primeiras são um par: a mesma frase, PEQUENO e depois UM GRANDE
export const HISTORIA1: string[][] = [
  ['contaveis', 'fazer', 'pequeno', 'casa', 'mem'], // a cidade: os Contáveis faziam casas pequenas
  ['contaveis', 'fazer', 'n1', 'grande', 'casa', 'mem'], // a Casa: fizeram uma casa grande
  ['casa', 'julgar', 'alguem', 'mem'], // o julgamento: a Casa julgava alguém (LANÇAR não: é o segredo)
  ['casa', 'dizer', 'verdade', 'conf'], // a Casa pousa: a Casa diz a verdade, confirmado
];
// o nome dela na lista das Conversas do caderno (contar números e contar histórias; em inglês, «recount»)
export const HISTORIA1_TITULO: Tx = T('O Que Ele Contou', 'What He Recounted', 'Lo Que Contó');
