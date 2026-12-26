// OS TEXTOS DO CAPÍTULO 7 E DOS FINAIS (narrador; HISTORIA.md F7 e G; docs/cap7/textos.md)
import { T, type Tx } from '../i18n';

// s1, «Sem Corrimão» (chave «A Descida»; §2)
export const C7_DESCIDA = {
  conta: 35, // até onde o Contador conta (n5 n5, um a menos da conta redonda); se faltar muro, 11 (n1 n5). Nunca 5, 6 nem 7
  parou: T('Parou de contar.', 'He stopped counting.', 'Dejó de contar.'), // só para quem olhou para ele (marco `contou7`)
  mureta: T('Como no primeiro dia.', 'Like the first day.', 'Como el primer día.'), // quando a vê, até a meia volta (marco `mureta7`)
  // as oito coisas da volta que deixam no lugar a palavra que são; `prender` e `lei` são achados
  coisas: ['porta', 'mesa', 'livro', 'sino', 'placa', 'pedra', 'prender', 'lei'],
};

// s2, «Cadeira Cativa» (chave «O Juiz»; §3): as sete linhas, na ordem em que passam
export const C7_LINHAS: string[][] = [
  ['voce', 'acender', 'casa', 'boato'],
  ['pena', 'igual', 'crime', 'boato'],
  ['voce', 'acender', 'denovo', 'boato'],
  ['trocar', 'alguem', 'voce', 'boato'],
  ['sentenca', 'seguir', 'fogo', 'boato'],
  ['voce', 'atravessar', 'dizer', 'atravessar', 'boato'],
  ['voce', 'condenado'],
];
export const C7_JUIZ: Tx = T('Era isto que a voz lia.', 'This is what the voice was reading.', 'Esto era lo que leía la voz.'); // (marco `juiz7`)

// s3, «De Cara para a Parede» (chave «A Parede Lisa»; §4)
export const C7_PAREDE = {
  frase: ['voce', 'condenado'], // e uma casa vazia
  ordem: ['lancar'], // embaixo, com as 21 gemas (`lancar casa` também vale; e CONFIRMADO no fim de uma ou de outra: a marca cai primeiro)
  mao: T("Não pesa nada. E não solta.", "It weighs nothing. And it won't let go.", 'No pesa nada. Y no suelta.'), // (a mão dela no giz, só na 1ª vez: marco `pergunta7`)
};

// OS FINAIS (§5). `marca` = o que se escreve na casa vazia; `dado` = o que ele diz, uma vez
export type FimId = 'conf' | 'nao' | 'denovo' | 'lancar';
export const C7_FINS: Record<FimId, { marca: string[]; dado?: string[]; pensa?: Tx; cinza?: string[]; poco?: string[][] }> = {
  conf: { marca: ['conf'], dado: ['eu', 'pousar'], pensa: T('Fico.', "I'm staying.", 'Me quedo.'), cinza: ['eu', 'escrever', 'mem'] },
  nao: { marca: ['atravessar'], dado: ['voce', 'ir'], pensa: T('É de manhã.', "It's morning.", 'Es de mañana.') },
  denovo: { marca: ['denovo'], dado: ['eu', 'vir', 'depois'], pensa: T('Sim.', 'Yes.', 'Sí.'), poco: [['voce', 'viver', 'perg'], ['eu', 'dar', 'dado'], ['voce', 'ler']] },
  lancar: { marca: [] }, // nenhuma palavra: nem do dado, nem dele
};
// a folha do final secreto, no chão do Poço, de letra firme (HISTORIA.md G3)
export const C7_FOLHA: Tx = T(
  'Acordei embaixo da luz.\nDesta vez ninguém leu nada para mim.',
  'I woke under the light.\nThis time no one read me anything.',
  'Desperté debajo de la luz.\nEsta vez nadie me leyó nada.',
);
// o último glifo, depois dos créditos (não no secreto)
export const C7_ULTIMO = ['voce', 'ler', 'conf'];
// os créditos, antes da lista dos sons e das letras (§8)
export const C7_CREDITOS: Tx[] = [
  T('Um jogo da Cinco Riscos', 'A game by Cinco Riscos', 'Un juego de Cinco Riscos'),
  T('A quem deixou os seus sons para qualquer um usar, obrigado.', 'To everyone who left their sounds for anyone to use, thank you.', 'A quienes dejaron sus sonidos para que cualquiera los use, gracias.'),
];
