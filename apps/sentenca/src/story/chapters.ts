import { T, type Tx } from '../i18n';
import { wordMs } from './writing';

// OS CAPÍTULOS (DESIGN.md §122; docs/cap2/cena_entre_capitulos.md §5.1, aprovado pelo Pedro): cada capítulo leva o nome da PARTE DA ACUSAÇÃO que
// ele conta e o número em glifo (UM, DOIS… e, na base 6, UM ZERO no 6 e UM UM no 7). A linha é a da acusação, a giz, no cartão de FECHO; o cartão
// de ABERTURA nunca mostra a linha do capítulo novo (só o número e o nome). O capítulo 1 não ganha cartão no começo do jogo: só no fim.
export interface ChapterDef {
  n: number;
  num: string[]; // o número em glifo (ids do léxico)
  title: Tx;
  line: string[]; // a linha da acusação (ids do léxico)
}

export const CHAPTERS: ChapterDef[] = [
  { n: 1, num: ['n1'], title: T('O Ato', 'The Act', 'El Acto'), line: ['voce', 'acender', 'casa', 'boato'] },
  { n: 2, num: ['n2'], title: T('A Medida', 'The Measure', 'La Medida'), line: ['pena', 'igual', 'crime', 'boato'] },
  { n: 3, num: ['n3'], title: T('As Testemunhas', 'The Witnesses', 'Los Testigos'), line: ['voce', 'acender', 'denovo', 'boato'] },
  { n: 4, num: ['n4'], title: T('O Nome', 'The Name', 'El Nombre'), line: ['trocar', 'alguem', 'voce', 'boato'] },
  { n: 5, num: ['n5'], title: T('A Ordem', 'The Order', 'El Orden'), line: ['sentenca', 'seguir', 'fogo', 'boato'] },
  { n: 6, num: ['n1', 'n0'], title: T('O Silêncio', 'The Silence', 'El Silencio'), line: ['voce', 'atravessar', 'dizer', 'atravessar', 'boato'] },
  { n: 7, num: ['n1', 'n1'], title: T('O Veredito', 'The Verdict', 'El Veredicto'), line: ['voce', 'condenado'] },
];

export const chapter = (n: number) => CHAPTERS[n - 1];

// os tempos do cartão (ui/ChapterCard.tsx), aqui para o motor saber quanto esperar
export const CARD_FADE = 1200; // ms até o escuro
export const CARD_TITLE = 1100; // ms entre o escuro e o número e o nome
export const CARD_HOLD = 2600; // ms com a linha inteira à vista
export const cardMs = (n: number, kind: 'close' | 'open') => {
  const c = chapter(n);
  const line = kind === 'close' && c ? c.line.reduce((a, id) => a + wordMs(id), 0) : 0;
  return CARD_FADE + CARD_TITLE + 900 + line + CARD_HOLD;
};
