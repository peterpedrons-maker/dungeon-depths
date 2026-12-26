// A REGRA DA VOLTA A «O ARQUIVO ALTO» (a gema 4 do capítulo 6; docs/cap6/gema4.md, docs/cap6/puzzles.md), sem Three.js: a mesma para o jogo
// (rooms/c2arquivoVolta.ts) e para os verificadores (tools/verify_c6_gema4*.mjs). As tábuas são as do bloco SALA de rooms/c2arquivo.ts.
//  · uma cinza = a lista das tábuas queimadas; um DESCANSO = o dado parado na balança: { q: a cinza, r: a tábua riscada | 'crime' | null, lado: -1 | 1 | 0 } (o prato
//    do dado de Peso; 0 = nenhum). Com o dado cravado, ele não pesa.
//  · conta o descanso com CINZA NOVA desde o que contou antes; ao quarto que conta, a Casa julga os quatro.
//  · certo = os pratos iguais e exatamente a conta da lei (duas) das tábuas de pé a dizer a verdade; com o CRIME riscado, nunca: a lisa confirma o peso dele.
const NUM = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const UNID = { grande: 2, pequeno: 1, dado: 2 };
export const ENTALHES = 4;
const pesoDe = (w) => (w[0] in NUM ? NUM[w[0]] * UNID[w[1]] : UNID[w[0]]);
export const pesoCrime = (S) => pesoDe(S.lisa.w.slice(2, -1));

export function descanso(S, { q, r = null, lado = 0 }) {
  const fora = new Set(q);
  const crime = pesoCrime(S);
  const pratos = [0, 0];
  const poe = (l, p) => void (pratos[l < 0 ? 0 : 1] += p);
  if (r !== 'crime') poe(S.pedra.lado, crime);
  if (lado) poe(lado, S.dado);
  const n = (tam) => q.filter((i) => S.frases[i].tam === tam).length;
  const verdades = [];
  S.frases.forEach((f, i) => {
    if (fora.has(i) || i === r) return; // (em cinza, ou riscada: não pesa e não diz nada)
    poe(f.lado, S.tam[f.tam].peso);
    const diz = f.w[0] === 'acender' ? n(f.w[2] === 'grande' ? 'G' : 'P') === NUM[f.w[1]] : pesoDe(f.w.slice(2, -1)) === crime;
    if (diz) verdades.push(i);
  });
  return { pratos, verdades, certo: r !== 'crime' && pratos[0] === pratos[1] && verdades.length === S.lei.k };
}
const chave = (q) => [...q].sort((a, b) => a - b).join();
// o descanso `d` conta, depois dos que já contaram?
export const conta = (antes, d) => d.q.length > 0 && chave(d.q) !== chave(antes.length ? antes[antes.length - 1].q : []);
// os quatro, julgados juntos
export const aceita = (S, ds) => ds.length === ENTALHES && ds.every((d) => descanso(S, d).certo);
