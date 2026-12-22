// O MUSEU DOS NOMES DE VOLTA (docs/cap4/puzzles.md §18; PUZZLES.md, Sala 79; só com o capítulo 4). A regra num lugar só: a sala
// (rooms/bibMuseu.ts) e o verificador (tools/verify_c4_museu.mjs) importam daqui.
// - Com o PESO, cada pedestal do Museu é uma balança entre a COISA (em cima, no prato) e o NOME (a lápide da frente, pendurada do outro lado): o
//   nome pesa o que pesa a coisa dele. O mais pesado desce. O pedestal vazio da CHAVE pende para o nome, sempre.
// - Com a TROCA, seis coisas saem do lugar (os dois pedestais CHAVE, nunca), e há um lugar a mais, o PLINTO do Átrio: tem o prato e não tem nome,
//   não pesa nada.
// - A CONTA de um arranjo: quantos pedestais pendem para o nome, quantos para a coisa, quantos ficam iguais. O nicho abre quando a conta é a dele.

// os pedestais, na ordem do Museu (de quem entra: a fileira do norte, a do sul). O último é o da chave que falta
export const NOMES = ['porta', 'chave', 'livro', 'mesa', 'sino', 'giz', 'dado', 'chave'];
export const VAZIO = 7;
export const CHEIA = 1; // a CHAVE que está lá
export const PLINTO = 8;
export const LUGARES = 9;
// o peso das peças (o do nome é o mesmo). A mesa, grande e de madeira, pesa menos que o sino, de bronze: o tamanho engana, a balança não
export const PESO = { chave: 1, giz: 1, livro: 2, mesa: 3, sino: 4, dado: 5, porta: 6 };
export const DADO = 2; // o dado do jogador (a face do Peso; o eco dela pesa igual)
export const FIXOS = [CHEIA, VAZIO]; // os dois pedestais CHAVE não trocam
export const INICIO = ['porta', 'chave', 'livro', 'mesa', 'sino', 'giz', 'dado', null, null];
// as duas contas talhadas: a do Museu como ele é, e a do nicho
export const CONTA_MUSEU = { nome: 1, coisa: 0, igual: 7 };
export const CONTA_NICHO = { nome: 7, coisa: 0, igual: 1 };

// para onde pende o pedestal `i` com as coisas `em` (e o peso posto em cima, `extra`): -1 = o nome desce, 0 = igual, 1 = a coisa desce
export const pende = (i, em, extra = 0) => (i === PLINTO ? 0 : Math.sign((em[i] ? PESO[em[i]] : 0) + extra - PESO[NOMES[i]]));
// a conta: `extras` = { lugar: peso posto em cima }
export function conta(em, extras = {}) {
  const c = { nome: 0, coisa: 0, igual: 0 };
  for (let i = 0; i < NOMES.length; i++) {
    const s = pende(i, em, extras[i] ?? 0);
    if (s < 0) c.nome++;
    else if (s > 0) c.coisa++;
    else c.igual++;
  }
  return c;
}
export function abre(em, extras = {}) {
  const c = conta(em, extras);
  return c.nome === CONTA_NICHO.nome && c.coisa === CONTA_NICHO.coisa && c.igual === CONTA_NICHO.igual;
}
// a folha dela: a lápide do pedestal vazio sobe (a coisa pesa mais que o nome) e mostra o vão
export const mostraFolha = (em, extras = {}) => pende(VAZIO, em, extras[VAZIO] ?? 0) > 0;
