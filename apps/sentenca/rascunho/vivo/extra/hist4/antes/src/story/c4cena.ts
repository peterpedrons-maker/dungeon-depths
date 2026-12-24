// OS TEXTOS DA CENA DO ESCRIVÃO EM «SEM NOME» (cap. 4, s12; docs/ROTEIRO_CENAS_4-7.md C4.6 e 8.1; docs/cap4/textos.md §15). SÓ TEXTO: nenhum tempo,
// gesto ou câmera mora aqui; quem monta a cena lê daqui. Força 3, o teto do capítulo: nada se acrescenta sem passar pela tabela (HISTORIA.md E3).
//
// A ORDEM: a manga na marca → `apaga`; ele senta e encara → `quer`; a ~2 m, com o dado na mão → a ação `OUVIR` → a fala `pede` → a escolha.
//   3A, entregou: o dado na palma → `mao`; a face lisa → a fala `antes`; o dado no degrau (a ação de sempre, pegar o dado) → a fala `depois` e, no
//      fim dela, a palavra que `ESCAPA`; a manga a apaga; ele vai à frente pelo caminho.
//   3B, ficou (ou foi embora com a mão dele estendida): `baixou` → a fala `espera` e a mesma palavra que `ESCAPA`; ele some entre os nichos.
//   As duas: o dado calado até a sala seguinte, e `li`, depois de ele sumir.
// Pronome, antes da nota: «ele / he / él». Nunca «Foi ela que…» (leria «era ela»).
import { T, type Tx } from '../i18n';

// os pensamentos do jogador (`{ who: 'thought', text }`): quatro em cada ramo
export const C4_PENSA = {
  apaga: T('Apaga só a marca.', 'Only the mark comes off.', 'Borra solo la marca.'),
  quer: T('O que será que ele quer?', 'What does he want?', '¿Qué querrá?'),
  mao: T('A mesma mão que soltou o dado, lá no poço.', 'The same hand that dropped the die, back at the well.', 'La misma mano que soltó el dado, allá en el pozo.'), // (só 3A)
  baixou: T('Só baixou a mão.', 'Just lowered the hand.', 'Solo bajó la mano.'), // (só 3B)
  li: T('Essa eu li. Ou achei que li.', 'That one I could read. Or thought I did.', 'Esa la pude leer. O eso creí.'),
} satisfies Record<string, Tx>;

// a ação (e não «Conversar»: o jogador nunca fala em voz alta) e as duas opções na pedra da pergunta
export const C4_OUVIR: Tx = T('Ouvir', 'Listen', 'Escuchar');
export const C4_ESCOLHA = {
  entregar: T('Entregar o dado', 'Hand over the die', 'Entregar el dado'),
  ficar: T('Ficar com ele', 'Keep it', 'Quedármelo'),
} satisfies Record<string, Tx>;

// as falas dele, em glifos (`{ who: 'escrivao', glyphs }`; ids do léxico). Nenhuma se traduz na tela
export const C4_FALA = {
  pede: ['voce', 'dar', 'dado', 'perg'], // o avesso de «EU DAR DADO», do Poço: DAR se lê aqui, pelo gesto
  antes: ['eu', 'escrever', 'antes'], // (só 3A)
  depois: ['eu', 'esperar', 'voce', 'depois'], // (só 3A) + C4_ESCAPA
  espera: ['eu', 'esperar'], // (só 3B) + C4_ESCAPA
} satisfies Record<string, string[]>;

// A PALAVRA QUE ESCAPA, depois do último glifo de `depois` ou de `espera`, no mesmo balão: minúscula, sem ponto, no idioma de quem joga. Na tinta
// dos glifos dele; nunca a letra do caderno dela, a dos pensamentos nem a das anotações do jogador. Não vai para o caderno
export const C4_ESCAPA: Tx = T('cuidado', 'careful', 'cuidado');
