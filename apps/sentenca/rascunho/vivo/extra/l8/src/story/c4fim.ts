// OS TEXTOS DO FIM DO CAPÍTULO 4 (s16 «Céu Pequeno» e s17 «Quatro Linhas»; docs/ROTEIRO_CENAS_4-7.md 0.7 e C4.8; docs/cap4/textos.md §16). SÓ TEXTO,
// pronto para as salas lerem quando existirem. Todos força 0. Os da face 5 no caderno («Agora são cinco.») moram em `book/book3d.ts`, FACE_THOUGHT.
import { T, type Tx } from '../i18n';

// s16: o último furo e o menor. Uma vez, sem travar, quando o jogador o olha (a luz, não o puzzle). Constata; não conta nem diz «furo»
export const C4_CEU: Tx = T('O céu, cada vez menor.', 'The sky, smaller every time.', 'El cielo, cada vez más pequeño.');

// s17: a linha 4 da acusação, a giz, embaixo das três já lidas (todas terminam em BOATO)
export const C4_LINHA4: string[] = ['trocar', 'alguem', 'voce', 'boato'];

// s17: a virada, depois de lida a linha 4: os dois pensamentos em seguida, na mesma fala. Nada depois deles
export const C4_VIRADA: Tx[] = [
  T('Nenhuma linha minha tem a marca.', 'None of my lines has the mark.', 'Ninguna de mis líneas tiene la marca.'),
  T('Só dizem.', 'They only say it.', 'Solo lo dicen.'),
];
