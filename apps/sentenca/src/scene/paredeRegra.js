// O QUE A PAREDE LISA RESPONDE AO QUE SE ESCREVE NELA (cap. 7, s3; docs/cap7/textos.md §4.3; LINGUA.md, «Um verbo no lugar da marca»; HISTORIA.md G). JavaScript puro, sem
// Three.js: a sala (rooms/c7parede.ts) e o verificador (tools/verify_c7_parede.mjs) usam ESTE arquivo.
//
// Entrada: `casa` = a casa vazia de «VOCÊ CONDENADO ▢»; `fila` = as casas de baixo, da esquerda para a direita. Em cada uma: null = vazia · '' = tem giz e não se lê · 'id' = o símbolo.
// Uma palavra composta ocupa uma casa por símbolo: LANÇAR é IR + DADO: a ordem são duas casas (LANÇAR CASA, com SALA + MUITOS, são quatro, e também vale). `gemas` = ele tem as 21.
// Saída: { faz, casa, fila, cai }: o que acontece; se a casa se lê; quantas casas da fila (das cheias) se leem; `cai` = a marca do fim cai sozinha antes de a ordem valer.
//   'nada'      não há giz                        'pergunta'  antes de a parede ler, a mão dela desce
//   'conf' 'nao' 'denovo' 'lancar'  os finais      'desbota'   qualquer outra coisa, sempre igual
//
// A LEITURA HONESTA DE CADA UMA (e o que se decidiu onde a língua deixava dúvida):
//  · na casa, a marca ou o verbo valem para a frase inteira: CONFIRMADO, NÃO, DE NOVO. FICAR escreve-se igual a CONFIRMADO, e a frase com ele diz a mesma coisa: ele fica.
//  · um verbo qualquer na casa (VOCÊ CONDENADO ABRIR) também «vale para a frase», mas a Casa só sabe fazer três coisas a uma sentença: confirmá-la, riscá-la, repeti-la. O resto não é
//    resposta. BOATO na casa diz que a frase é um boato, que é o que ela já é sem marca: não responde. MEMÓRIA idem.
//  · A PERGUNTA vem antes de tudo e em qualquer lugar da frase: quem põe a marca já perguntou, e ela não espera o resto. Vale também dentro das compostas (QUEM = ALGUÉM + PERGUNTA).
//  · a casa responde primeiro, porque é a sentença, e está em cima. Se a casa responde, o que está embaixo não conta.
//  · embaixo é outra frase. Copiar lá a sentença inteira, com resposta e tudo («VOCÊ CONDENADO NÃO»), não responde à de cima, que continua sem marca: desbota.
//  · LANÇAR é uma ORDEM, e basta: na sala só há uma coisa para lançar (Pedro, 26/12: quatro símbolos eram demais, mesmo para um segredo). Quem disser o quê, LANÇAR CASA, diz o mesmo.
//    O verbo vem primeiro. «CASA LANÇAR» diz que a Casa lança (uma afirmação), «VOCÊ LANÇAR CASA» conta uma coisa: desbotam.
//  · CONFIRMADO no fim da ordem é o hábito de todas as portas do jogo, e não a desmente: a marca cai, a ordem fica. As outras mudam o que ela diz: BOATO desmente-a, NÃO risca-a, DE NOVO
//    pede um segundo lance antes de haver o primeiro: desbotam.
//  · LANÇAR pede a casa de cima VAZIA: é lá que o dado entra. Com outra coisa escrita nela, desbota.
//  · uma casa que não se lê pára a leitura: o que vem depois não conta, e a frase não responde.
import { simbolos } from './sofaRegra.js';

export const RESPONDE = { conf: 'conf', atravessar: 'nao', denovo: 'denovo' };
export const ORDENS = [['lancar'], ['lancar', 'casa']];
export const GEMAS = 21;

export function leParede({ casa = null, fila = [], gemas = false }, lex) {
  const cheias = fila.filter((q) => q !== null);
  const torta = cheias.indexOf('');
  const lidas = torta < 0 ? cheias.length : torta;
  const out = (faz, cai = false) => ({ faz, casa: !!casa, fila: lidas, cai });
  if (casa === null && !cheias.length) return out('nada');
  if (casa === 'perg' || cheias.includes('perg')) return out('pergunta');
  if (casa && Object.hasOwn(RESPONDE, casa)) return out(RESPONDE[casa]);
  const n = cheias.length;
  if (casa === null && gemas && torta < 0)
    for (const o of ORDENS) {
      const ordem = o.flatMap((w) => simbolos(w, lex));
      const cai = n === ordem.length + 1 && cheias[n - 1] === 'conf';
      if ((n === ordem.length || cai) && ordem.every((q, i) => cheias[i] === q)) return out('lancar', cai);
    }
  return out('desbota');
}

// as 21, todas: `ids` = as gemas do jogo, `tem` = se ele tem aquela. Uma lista que não seja a das 21 nunca abre o secreto
export const temTodas = (ids, tem) => ids.length === GEMAS && new Set(ids).size === GEMAS && ids.every((q) => tem(q));

// o que se leu em cada casa (0 = a de cima; null = vazia), no modo de `leParede`. `cheias` = as casas de baixo que têm giz. Sem nada em casa nenhuma (só riscos na pedra), há giz e não se lê
export function daLousa(lidas) {
  const cheias = lidas.flatMap((q, i) => (i && q !== null ? [i] : []));
  return { casa: lidas[0], fila: lidas[0] === null && !cheias.length ? [''] : cheias.map((i) => lidas[i]), cheias };
}
