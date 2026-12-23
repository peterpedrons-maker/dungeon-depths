// OS TEXTOS DO CAPÍTULO 5 (narrador; docs/cap5/textos.md)
import { T, type Tx } from '../i18n';

// s4, na borda do abismo, ao ver os títulos a giz nas portas aonde ainda não chegou (§3.1)
export const C5_BEIRA: Tx = T('Já está escrito.', 'Already written.', 'Ya está escrito.');

// s6, «Água Parada»: a NOTA (§7)
export const C5_NOTA = {
  legenda: T('Nem uma onda.', 'Not a ripple.', 'Ni una onda.'),
  fala: ['voce', 'ler', 'perg'], // (os glifos não se traduzem na tela)
  letra: T('A letra dela.', 'Her handwriting.', 'La letra de ella.'),
  comEle: T('Estava com ele.', 'He had it.', 'La tenía él.'),
};
