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

// s8, «Com Licença»: ele espera (§8)
export const C5_LICENCA = {
  legenda: T('Pedra gasta de tanto passo.', 'Stone worn down by footsteps.', 'Piedra gastada de tanto paso.'),
  naoSumiu: T('Desta vez não sumiu.', 'No vanishing, this time.', 'Esta vez no desapareció.'),
  dado: ['eu', 'lembrar', 'ele'], // (uma vez no jogo inteiro; os glifos não se traduzem na tela)
  outros: T('Agora conta outros passos.', 'Now he counts other steps.', 'Ahora cuenta otros pasos.'),
};
