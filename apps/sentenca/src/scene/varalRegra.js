// O QUE ELA FAZ COM O QUE SE ESCREVE PARA ELA NA 2ª CONVERSA A GIZ (cap. 6, s8 «Lá no Fundo», na tela «Roupa no Varal»; docs/cap6/textos.md §10.3). JavaScript puro: a cena
// (rooms/varalCena.ts) e o verificador (tools/verify_c6_fundo.mjs) usam ESTE arquivo. As regras são as do Sofá (sofaRegra.js), com duas respostas novas:
//   'devolve'  VOCÊ e VIVER (ou VIDA): ela escreve a mesma pergunta embaixo
//   'nome'     VOCÊ e NOME: o giz se ergue e a mão fica no ar, sem riscar (com ou sem QUEM: vem antes de `desvia`)
// E uma que aqui não existe: a frase que ele apagava no Sofá ('copia') é «qualquer outra coisa» ('le').
import { entende } from './sofaRegra.js';

export function entende6(casas, lex) {
  const r = entende(casas, lex);
  if (!['copia', 'desvia', 'le', 'fica'].includes(r.faz)) return r; // (as do Sofá que vêm primeiro: a condenação e a memória; e o que não se lê)
  const s = casas.filter(Boolean);
  if (s.includes('voce')) {
    if (s.includes('nome')) return { ...r, faz: 'nome' };
    // (VIDA sozinha, ou dentro de VIVER; não a de ALEGRIA e TRISTEZA, que são VIDA com MAIS e com MENOS)
    if (s.some((w, i) => w === 'vida' && s[i + 1] !== 'mais' && s[i + 1] !== 'menos')) return { ...r, faz: 'devolve' };
  }
  return r.faz === 'copia' ? { ...r, faz: 'le' } : r;
}
