// AS CONVERSAS NO CADERNO (ideia do Pedro, 16/12; DESIGN.md §232). Cada cena em que alguém FALA com o jogador em glifos (o Escrivão, o dado)
// fica guardada no caderno, na seção «Conversas»: o índice dela lista os LUGARES, por capítulo, só os já ouvidos; cada conversa tem uma folha
// dupla POR TRECHO DE FALA, com o QUADRO do momento exato daquelas falas no alto da página da esquerda (o Escrivão na boca do poço com as falas
// dele; o dado no chão com as dele) e as falas embaixo, glifo por glifo, com a ANOTAÇÃO DO JOGADOR embaixo de cada um (a atual: a página
// «melhora» sozinha conforme ele aprende; o jogo nunca traduz). Momento sem fala não vira página.
//  · Este arquivo é só o registro (o que existe, em que ordem, com que quadro). Quem desenha é `book/pages.ts`; quem marca como ouvido é
//    `diary.hearTalk` (chamado onde uma fala em glifos termina de aparecer: ui/DialogueBox.tsx e ui/BoatoBubble.tsx).
//  · Um trecho é reconhecido pela FALA (a sequência de glifos); `sala` só desempata falas iguais em lugares diferentes (os altares).
//  · Os quadros são imagens pequenas (100×50, já em tons de tinta do caderno) em `public/conversas/<id>.png`, feitas por
//    `tools/conversas_quadros.mjs`; só carregam quando a página é aberta.
//  · Ficam de fora, de propósito: os PEDIDOS do dado («BRASEIRO ONDE ?», «VOCÊ ABRIR LIVRO») e as perguntas dele («VOCÊ SABER ?»), que são
//    interface, não conversa; e os murmúrios soltos. As histórias do Contador (cap. 4 em diante) entram aqui, com os desenhos dele.

import { T, type Tx } from '../i18n';
import { HISTORIA1, HISTORIA1_TITULO, HISTORIA2, HISTORIA2_TITULO } from './c4contador';
import { HISTORIA3, HISTORIA3_BALAO1, HISTORIA3_BALAO2, HISTORIA3_TITULO } from './c5contador';
import { C5_LICENCA, C5_SOFA } from './c5textos';
import { C7_FINS, C7_LINHAS, C7_PAREDE } from './c7textos';
import { HISTORIA4, HISTORIA4_PAREDE, HISTORIA4_TITULO, HISTORIA5, HISTORIA5_TITULO } from './c6contador';
import { C6_LIMIAR, C6_PASSOS, C6_VARAL } from './c6textos';
import type { Flag } from './progress';
declare const __ATE__: number; // (o playtest: só até este capítulo; ../demo.ts)

export interface ConvPart {
  id: string; // (salvo no aparelho: não mudar) também o nome do arquivo do quadro
  falas: string[][]; // as falas do trecho (ids do léxico), uma por linha; no máximo 6 fileiras de 2 glifos (2 na esquerda, 4 na direita)
  sala?: string; // só para desempatar falas iguais em salas diferentes (o nome da sala sem «Sala N · »)
  depois?: false; // (saves antigos) este trecho é opcional: não se supõe ouvido
}
export interface Conv {
  id: string;
  cap: number; // (0 = antes do jogo: o prólogo em mural)
  lugar: string; // a sala (a chave, em português, sem «Sala N · »): o título, traduzido por `roomTitle`
  titulo?: Tx; // um título próprio, quando a conversa não é de sala nenhuma (o prólogo)
  sempre?: true; // (saves antigos) entra para todo mundo que já começou a jogar
  // (saves de antes desta seção) a conversa conta como ouvida se o jogador já passou por esta sala (um lugar aonde só se chega depois da cena);
  // sem `depois`, vale «visitou o lugar e seguiu adiante»; `false` = não dá para saber (cena opcional): fica para quando ele ouvir de novo
  depois?: string | false;
  // (saves de antes de esta conversa entrar no registro) o marco que só a própria cena dá: quem o tem já a viveu (os altares dos caps. 4 e 5)
  marco?: Flag;
  parts: ConvPart[];
}

export const CONVERSAS: Conv[] = [
  // ── antes do jogo: O PRÓLOGO (docs/PROLOGO_MURAL.md; DESIGN.md §233, §261). O filme a giz: ficam no caderno os quatro momentos em que alguém
  // fala (os balões). Não se «ouve»: entra inteiro quando o prólogo toca ou é pulado (story/prologo.ts) ──
  {
    id: 'prologo',
    cap: 0,
    lugar: '',
    titulo: T('Antes da Luz', 'Before the Light', 'Antes de la Luz'),
    sempre: true,
    parts: [
      { id: 'pro-1', sala: '—', falas: [['eu'], ['eu']] }, // a cabra, antes do dado
      { id: 'pro-2', sala: '—', falas: [['ver']] }, // a criança e a estrela
      { id: 'pro-3', sala: '—', falas: [['casa'], ['acender', 'casa'], ['alguem', 'acender', 'casa']] }, // o boato, de boca em boca
      { id: 'pro-4', sala: '—', falas: [['voce']] }, // o cerco
    ],
  },
  // ── capítulo 1 ──
  {
    id: 'poco',
    cap: 1,
    lugar: 'O Poço',
    parts: [
      { id: 'poco-a', falas: [['voce', 'viver', 'perg']] }, // o Escrivão na boca do poço
      { id: 'poco-b', falas: [['eu', 'dar', 'dado'], ['voce', 'ler']] }, // a mão dele com o dado
      { id: 'poco-c', falas: [['eu', 'cair'], ['voce', 'ajudar', 'eu', 'perg']] }, // o dado no chão
      { id: 'vest-a', falas: [['voce', 'condenado', 'boato'], ['eu', 'ajudar', 'voce'], ['acender', 'brasa']] }, // (o dado já na mão, ainda no Poço)
      { id: 'vest-b', falas: [['voce', 'acender', 'conf'], ['eu', 'sentir', 'alegria']] },
    ],
  },
  {
    id: 'tribunal',
    cap: 1,
    lugar: 'O Tribunal dos Rumores',
    depois: 'A Placa',
    parts: [{ id: 'trib-a', sala: 'O Tribunal dos Rumores', falas: [['eu', 'dentro'], ['voce', 'esperar'], ['igual']] }],
  },
  ...(__ATE__ >= 2
    ? ([
  // ── capítulo 2 ──
  {
    id: 'giz',
    cap: 2,
    lugar: 'A Biblioteca',
    depois: 'O Arquivo Alto',
    parts: [
      { id: 'giz-a', falas: [['eu', 'escrever', 'sentenca'], ['voce', 'ler', 'sentenca', 'perg']] }, // ele escreve no friso
      { id: 'giz-b', falas: [['eu', 'esperar', 'voce']] }, // a linha pequena, embaixo
      { id: 'giz-c', falas: [['voce', 'escrever']] }, // o dado, com o giz deixado
      { id: 'museu-a', depois: false, falas: [['voce']] }, // (o Museu dos Nomes, opcional) o dado diante do pedestal vazio
    ],
  },
  {
    id: 'estreia',
    cap: 2,
    lugar: 'A Balança Grande',
    depois: 'A Varanda',
    parts: [{ id: 'eco-a', sala: 'A Balança Grande', falas: [['eu', 'dentro'], ['voce', 'esperar'], ['denovo']] }],
  },
      ] as Conv[])
    : []),
  ...(__ATE__ >= 3
    ? ([
  // ── capítulo 3 ──
  {
    id: 'cinzas',
    cap: 3,
    lugar: 'Cinzas',
    parts: [{ id: 'cinzas-a', falas: [['eu', 'ver', 'voce', 'acender', 'conf']] }],
  },
  {
    id: 'sempre',
    cap: 3,
    lugar: 'Sempre Embaixo da Luz',
    parts: [{ id: 'sempre-a', falas: [['voce', 'ler', 'perg']] }], // a voz dele, de longe, e a volta dela
  },
  {
    id: 'todos',
    cap: 3,
    lugar: 'Todos Contra Mim',
    depois: false, // (o fim do capítulo 3: ainda não há sala depois dela)
    parts: [{ id: 'troca-a', sala: 'Todos Contra Mim', falas: [['eu', 'dentro'], ['voce', 'esperar'], ['trocar']] }],
  },
      ] as Conv[])
    : []),
  ...(__ATE__ >= 4
    ? ([
  // ── capítulo 4: o Escrivão pede o dado e o devolve, ou espera (rooms/semnomeCena.ts): as falas dele nos dois caminhos; a palavra que escapa não se guarda ──
  {
    id: 'semnome',
    cap: 4,
    lugar: 'Sem Nome',
    depois: false,
    parts: [
      { id: 'semnome-a', sala: 'Sem Nome', falas: [['voce', 'dar', 'dado', 'perg']] },
      { id: 'semnome-b', sala: 'Sem Nome', falas: [['eu', 'escrever', 'antes'], ['eu', 'esperar', 'voce', 'depois'], ['eu', 'esperar']] },
    ],
  },
  // ── AS HISTÓRIAS DO CONTADOR (docs/cap4/historias_contador.md): uma folha por linha dele, e uma para os balões do desenho. Entram
  // inteiras quando o filme acaba ou é pulado (story/conto.ts) ──
  {
    id: 'conto1',
    cap: 4,
    lugar: 'Os Que Ficaram',
    titulo: HISTORIA1_TITULO,
    depois: false,
    parts: [
      { id: 'conto1-a', sala: '—', falas: [HISTORIA1[0]] },
      { id: 'conto1-b', sala: '—', falas: [HISTORIA1[1]] },
      { id: 'conto1-c', sala: '—', falas: [['ele'], ['ele']] },
      { id: 'conto1-d', sala: '—', falas: [HISTORIA1[2]] },
      { id: 'conto1-e', sala: '—', falas: [HISTORIA1[3]] },
    ],
  },
  {
    id: 'conto2',
    cap: 4,
    lugar: 'Os Que Ficaram',
    titulo: HISTORIA2_TITULO,
    depois: false,
    parts: [
      { id: 'conto2-a', sala: '—', falas: [HISTORIA2[0]] },
      { id: 'conto2-b', sala: '—', falas: [['eu'], ['ele'], ['ele'], ['ele']] },
      { id: 'conto2-c', sala: '—', falas: [HISTORIA2[1]] },
      { id: 'conto2-d', sala: '—', falas: [HISTORIA2[2]] },
      { id: 'conto2-e', sala: '—', falas: [HISTORIA2[3]] },
    ],
  },
  // o altar do fim do capítulo 4: o dado entra, e volta (rooms/c4quatrolinhas.ts; as falas são as do ritual, rooms/c2altareco.ts)
  {
    id: 'deslizar',
    cap: 4,
    lugar: 'Quatro Linhas',
    depois: false,
    marco: 'deslizar',
    parts: [{ id: 'deslizar-a', sala: 'Quatro Linhas', falas: [['eu', 'dentro'], ['voce', 'esperar'], ['seguir']] }],
  },
      ] as Conv[])
    : []),
  ...(__ATE__ >= 5
    ? ([
  // ── capítulo 5: na beira do lago, depois da nota dela (rooms/notaCena.ts) ──
  {
    id: 'nota',
    cap: 5,
    lugar: 'Água Parada',
    depois: false,
    marco: 'nota5',
    parts: [{ id: 'nota-a', sala: 'Água Parada', falas: [['voce', 'ler', 'perg']] }],
  },
  // ── a 3ª história dele, na mesma praça (docs/cap5/historia_estrela.md, seção 8): os dois balões e os dois números iguais ──
  {
    id: 'conto3',
    cap: 5,
    lugar: 'Os Que Ficaram',
    titulo: HISTORIA3_TITULO,
    depois: false,
    parts: [
      { id: 'conto3-a', sala: '—', falas: [HISTORIA3_BALAO1] },
      { id: 'conto3-b', sala: '—', falas: [HISTORIA3[0]] },
      { id: 'conto3-c', sala: '—', falas: [HISTORIA3[1]] },
      { id: 'conto3-d', sala: '—', falas: [HISTORIA3_BALAO2] },
    ],
  },
  // o dado diz que o conhece, uma vez no jogo inteiro (docs/cap5/textos.md §8; rooms/licencaCena.ts)
  { id: 'licenca', cap: 5, lugar: 'Com Licença', depois: false, parts: [{ id: 'licenca-a', falas: [C5_LICENCA.dado] }] },
  // a conversa a giz do sofá: só o que ele respondeu (docs/cap5/textos.md §13; rooms/sofaCena.ts)
  { id: 'sofa', cap: 5, lugar: 'Encosta', depois: false, parts: [{ id: 'sofa-a', sala: 'Encosta', falas: [C5_SOFA.desvia] }, { id: 'sofa-b', falas: [C5_SOFA.esquece] }] },
  // o altar do fim do capítulo 5 (docs/cap5/textos.md §17.8; rooms/c5cincolinhas.ts)
  {
    id: 'atravessar',
    cap: 5,
    lugar: 'Cinco Linhas',
    depois: false,
    marco: 'atravessar',
    parts: [{ id: 'atravessar-a', sala: 'Cinco Linhas', falas: [['eu', 'dentro'], ['voce', 'esperar'], ['atravessar']] }],
  },
      ] as Conv[])
    : []),
  ...(__ATE__ >= 6
    ? ([
  // ── capítulo 6: a 4ª história dele, na mesma praça (docs/cap6/historia4.md, seção 10): as três linhas dele e o que ficou na parede ──
  {
    id: 'conto4',
    cap: 6,
    lugar: 'Os Que Ficaram',
    titulo: HISTORIA4_TITULO,
    depois: false,
    parts: [
      { id: 'conto4-a', sala: '—', falas: [HISTORIA4[0]] },
      { id: 'conto4-b', sala: '—', falas: [HISTORIA4_PAREDE.casa] },
      { id: 'conto4-c', sala: '—', falas: [HISTORIA4[1]] },
      { id: 'conto4-d', sala: '—', falas: [HISTORIA4_PAREDE.pergunta, HISTORIA4[2]] },
      { id: 'conto4-e', sala: '—', falas: [HISTORIA4_PAREDE.fim] },
    ],
  },
  // a 5ª história dele (docs/cap6/historia5.md §12): a sombra do fim não fica aqui
  {
    id: 'conto5',
    cap: 6,
    lugar: 'Os Que Ficaram',
    titulo: HISTORIA5_TITULO,
    depois: false,
    parts: [
      { id: 'conto5-a', sala: '—', falas: [['voce']] },
      { id: 'conto5-b', sala: '—', falas: [HISTORIA5[0]] },
      { id: 'conto5-c', sala: '—', falas: [HISTORIA5[1]] },
      { id: 'conto5-d', sala: '—', falas: [HISTORIA5[2]] },
    ],
  },
  // «Roupa no Varal»: a frase do Contador e o que ela respondeu a giz (docs/cap6/textos.md §10.6; rooms/varalCena.ts). Os números dele, não
  {
    id: 'varal',
    cap: 6,
    lugar: 'Lá no Fundo',
    depois: false,
    parts: [
      { id: 'varal-a', sala: 'Lá no Fundo', falas: [C6_VARAL.cabeca] },
      { id: 'varal-b', sala: 'Lá no Fundo', falas: [C6_VARAL.desvia] },
      { id: 'varal-c', sala: 'Lá no Fundo', falas: [C6_VARAL.esquece] },
      { id: 'varal-d', sala: 'Lá no Fundo', falas: [C6_VARAL.devolve] },
    ],
  },
  // «Depois de Você»: a última fala do Escrivão para ele (docs/cap6/textos.md §16.6; rooms/limiarCena.ts)
  { id: 'limiar', cap: 6, lugar: 'Passo Curto', depois: false, parts: [{ id: 'limiar-a', sala: 'Passo Curto', falas: [C6_LIMIAR.fala] }] },
  // o último altar: o que o dado diz antes de entrar (na volta não diz nada) e, no lugar da palavra nova, a linha 6 (docs/cap6/textos.md §17.8). A linha não é uma fala:
  // a sala chama `diary.hearTalk(C6_PASSOS.linha, 'Vinte Passos')` quando ela se lê
  {
    id: 'silencio',
    cap: 6,
    lugar: 'Vinte Passos',
    depois: false,
    marco: 'cap6',
    parts: [{ id: 'silencio-a', sala: 'Vinte Passos', falas: C6_PASSOS.dado }, { id: 'silencio-b', sala: 'Vinte Passos', falas: [C6_PASSOS.linha] }],
  },
      ] as Conv[])
    : []),
  ...(__ATE__ >= 7
    ? ([
  // ── capítulo 7 (docs/cap7/textos.md §7): a sentença inteira, a linha que ficou por ele, e o que disse cada final já visto (entram pelos marcos: scene.ts `onMilestone` e, os finais, ao recarregar) ──
  { id: 'veredito-a', cap: 7, lugar: 'O Juiz', depois: false, marco: 'juiz7', parts: [{ id: 'veredito-a', sala: 'O Juiz', falas: C7_LINHAS }] },
  { id: 'veredito-b', cap: 7, lugar: 'A Parede Lisa', depois: false, marco: 'parede7', parts: [{ id: 'veredito-b', sala: 'A Parede Lisa', falas: [C7_PAREDE.frase] }] },
  { id: 'fim-conf', cap: 7, lugar: 'A Parede Lisa', depois: false, marco: 'fimconf', parts: [{ id: 'fim-conf', sala: '—', falas: [[...C7_PAREDE.frase, 'conf'], C7_FINS.conf.dado!, C7_FINS.conf.cinza!] }] },
  { id: 'fim-nao', cap: 7, lugar: 'A Parede Lisa', depois: false, marco: 'fimnao', parts: [{ id: 'fim-nao', sala: '—', falas: [[...C7_PAREDE.frase, 'atravessar'], C7_FINS.nao.dado!] }] },
  { id: 'fim-denovo', cap: 7, lugar: 'A Parede Lisa', depois: false, marco: 'fimdenovo', parts: [{ id: 'fim-denovo', sala: '—', falas: [[...C7_PAREDE.frase, 'denovo'], C7_FINS.denovo.dado!, ...C7_FINS.denovo.poco!] }] },
  { id: 'fim-lancar', cap: 7, lugar: 'A Parede Lisa', depois: false, marco: 'fimlancar', parts: [{ id: 'fim-lancar', sala: '—', falas: [C7_PAREDE.ordem] }] },
      ] as Conv[])
    : []),
];

// «Sala 4 · O Fio de Fogo» → «O Fio de Fogo»
export const baseRoom = (name: string) => name.replace(/^Sala \d+ · /, '');
const sig = (l: string[]) => l.join(' ');

// os trechos (ids) em que uma fala aparece, na sala dada: uma fala ouvida marca o trecho inteiro (as falas dele vêm juntas, em sequência)
export function partsHeard(words: string[], room: string): string[] {
  const s = sig(words);
  const here = baseRoom(room || '');
  const out: string[] = [];
  for (const c of CONVERSAS) for (const p of c.parts) if ((!p.sala || p.sala === here) && p.falas.some((l) => sig(l) === s)) out.push(p.id);
  // (uma fala que existe em mais de um trecho, como o «VOCÊ LER ?» do Poço e o do poço de eco: fica com o da sala, se houver; senão, o 1º)
  if (out.length > 1) {
    const local = out.filter((id) => CONVERSAS.some((c) => c.lugar === here && c.parts.some((p) => p.id === id)));
    return local.length ? local : out.slice(0, 1);
  }
  return out;
}

// (saves de antes da seção) o que o jogador com certeza já ouviu, pelas salas por onde passou (na ordem em que as visitou)
export function convsFromRooms(rooms: string[]): string[] {
  const seen = rooms.map(baseRoom);
  const out: string[] = [];
  for (const c of CONVERSAS) {
    if (c.depois === false) continue;
    const ok = c.sempre ? seen.length > 0 : c.depois ? seen.includes(c.depois) : seen.indexOf(c.lugar) >= 0 && seen.indexOf(c.lugar) < seen.length - 1;
    if (ok) for (const p of c.parts) if (p.depois !== false) out.push(p.id);
  }
  return out;
}

// (saves de antes de a conversa entrar no registro) o que ele já viveu, pelos marcos que só a própria cena dá
export const convsFromMarcos = (tem: (f: Flag) => boolean): string[] => CONVERSAS.flatMap((c) => (c.marco && tem(c.marco) ? c.parts.map((p) => p.id) : []));

// os trechos ouvidos, na ordem do registro, cada um com a conversa dele
export function heardParts(convs: string[] | undefined): { conv: Conv; part: ConvPart; first: boolean }[] {
  const out: { conv: Conv; part: ConvPart; first: boolean }[] = [];
  const set = new Set(convs ?? []);
  for (const c of CONVERSAS) {
    let first = true;
    for (const p of c.parts) {
      if (!set.has(p.id)) continue;
      out.push({ conv: c, part: p, first });
      first = false;
    }
  }
  return out;
}

// ── os quadros: carregam só quando a página pede (book/pages.ts); `onQuadro` avisa o caderno para redesenhar a página quando um chega ──
const quadros = new Map<string, HTMLImageElement | null>(); // null = pedido, ainda não chegou (ou falhou)
let aviso: (() => void) | null = null;
export const onQuadro = (fn: (() => void) | null) => {
  aviso = fn;
};
export function quadro(id: string): HTMLImageElement | null {
  const q = quadros.get(id);
  if (q !== undefined) return q;
  quadros.set(id, null);
  const img = new Image();
  img.onload = () => {
    quadros.set(id, img);
    aviso?.();
  };
  img.src = `${import.meta.env.BASE_URL}conversas/${id}.png`;
  return null;
}
