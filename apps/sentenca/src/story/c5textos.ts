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

// s9, «Bem Encerado» (§12)
export const C5_ENCERADO = {
  legenda: T('Alguém cuida disto.', 'Someone takes care of this place.', 'Alguien cuida esto.'),
  relevos: [['alguem', 'conf'], ['alguem', 'mem']], // o achado de MEMÓRIA; os glifos não se traduzem
  correntes: [['forte'], ['fraco']],
};

// s10, «Sofá» (chave «Encosta»): a conversa a giz (§13). As respostas ficam na parede, sem balão
export const C5_SOFA = {
  legenda: T('Ninguém com pressa.', 'Nobody in a hurry.', 'Nadie con prisa.'),
  escrevia: ['eu', 'escrever', 'sentenca'], // o que ele apaga ao chegar o jogador (os glifos não se traduzem na tela)
  desvia: ['voce', 'ler'], // a ESCRIVÃO e a QUEM
  esquece: ['eu', 'esquecer'], // a LEMBRAR; a mão para 1,2 s antes do último símbolo (`oposto`)
  gasta: T('cuidad', 'carefu', 'cuidad'), // a de C4_ESCAPA sem a última letra; o texto está certo assim
  voz: T('Eu conheço essa voz.', 'I know that voice.', 'Conozco esa voz.'),
  letras: T('Não sabe ler o que eu escrevo.', "Can't read what I write.", 'No sabe leer lo que escribo.'),
  faltou: T('Faltou uma letra.', "A letter's missing.", 'Le falta una letra.'),
};

// s11, «Casa Cheia» (chave «Quem Vem Lá»; §14). «Ele / It / Él» é o DADO, na mão do eco dela: paga «Ele não estava lá.» (c3cinzas.ts), com as
// mesmas palavras sem o «não». Se uma das duas frases mudar, muda a outra
export const C5_CHEIA = {
  legenda: T('Todos ocupados.', "Everyone's busy.", 'Todos ocupados.'),
  estava: T('Ele estava lá.', 'It was there.', 'Él estaba ahí.'),
};
