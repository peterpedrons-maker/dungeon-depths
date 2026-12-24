// OS TEXTOS DO CAPÍTULO 6 (narrador; HISTORIA.md F6; docs/cap6/textos.md)
import { T, type Tx } from '../i18n';

// s4, «A Mais Nova» («Quarto de Hóspedes» na tela), diante da tábua dela
export const C6_DELA: Tx = T('A dela tem a marca.', 'Hers has the mark.', 'La de ella tiene la marca.');

// s5, «Natureza-Morta» (chave «Retrato»; docs/cap6/textos.md §8.1)
export const C6_RETRATO = {
  legenda: T('Seco como papel.', 'Dry as paper.', 'Seco como papel.'),
  mural: ['vida'], // o achado: o glifo ao lado da mesma pessoa em três idades (os glifos não se traduzem na tela)
  riscam: [['eu', 'pequeno', 'mem'], ['ele', 'grande', 'agora']], // as frases das lâminas, sem marca: riscam-se
  // depois de fechar a p45, uma vez (o marco `vida6`). Relê o `voce viver perg` do Poço sem o traduzir: quem quiser, acha a fala nas Conversas do caderno
  pergunta: T('Foi a primeira coisa que me perguntaram.', "It's the first thing I was asked.", 'Fue lo primero que me preguntaron.'),
};

// s6, «Horário de Visita» (chave «Corrente de Ar»; docs/cap6/textos.md §8.2). Nenhum pensamento. As frases que são peça do puzzle são da sala; estas são as outras lâminas
export const C6_CORRENTE = {
  legenda: T('Passos que não são meus.', 'Footsteps, not mine.', 'Pasos que no son míos.'),
  riscam: [['alguem', 'vir', 'alguem', 'ir'], ['eu', 'esperar', 'ele'], ['ninguem', 'ver', 'eu'], ['tempo', 'ir', 'eu', 'esperar']],
  ficam: [['todos', 'ir', 'conf']], // (com a marca: o dado quica)
};
