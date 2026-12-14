// A ÁGUA DE «ENCHARCADA» (a s16 do capítulo 3; DESIGN.md §215; PUZZLES.md Sala 60). JavaScript puro, sem dependências: a sala
// (rooms/c3encharcada.ts) e o verificador (tools/verify_c3_encharcada.mjs) usam ESTE arquivo, como a conta de «No Fundo» (nofundoConta.js). Os tipos
// estão em encharcadaAgua.d.ts.
//
// A cisterna tem bacias do mesmo tamanho, lado a lado; o nível de cada uma se mede em UNIDADES (U por marca da régua: a marca tem 0,5 m e a unidade,
// 12,5 cm). As COMPORTAS (na ordem da lista, sempre a mesma):
//   - «igual», entre duas bacias: aberta, a água passa da mais cheia para a mais vazia, uma unidade por passo, enquanto a diferença for de duas
//     unidades ou mais (assim, de um passo a outro, nunca se troca de lado);
//   - «menos», o ralo de uma bacia: aberto, a bacia perde uma unidade por passo até o fundo.
// Quem diz se a comporta está aberta é a sala (`aberta(i, L)`, chamada com os níveis DE AGORA, depois de a comporta anterior já ter andado): o fogo
// que acende a palavra dela (e se afoga quando a água chega na cesta), ou o peso na tampa do ralo. O MESMO passo anda no jogo (um a cada `PASSO_S`
// segundos) e no verificador (até assentar).

export const U = 4; // unidades por marca
export const MARCA = 0.5; // m
export const PASSO_S = 0.1; // s por passo, no jogo

// um passo: cada comporta aberta move uma unidade (na ordem); devolve true se alguma água andou. `L` muda no lugar.
export function passo(L, comportas, aberta) {
  let andou = false;
  for (let i = 0; i < comportas.length; i++) {
    const c = comportas[i];
    if (!aberta(i, L)) continue;
    if (c.tipo === 'igual') {
      const [a, b] = L[c.a] >= L[c.b] ? [c.a, c.b] : [c.b, c.a];
      if (L[a] - L[b] >= 2) {
        L[a]--;
        L[b]++;
        andou = true;
      }
    } else if (c.tipo === 'menos') {
      if (L[c.a] > 0) {
        L[c.a]--;
        andou = true;
      }
    }
  }
  return andou;
}

// até a água parar (no verificador; no jogo, o mesmo passo anda pelo relógio)
export function assenta(L0, comportas, aberta, max = 4000) {
  const L = L0.slice();
  for (let i = 0; i < max; i++) if (!passo(L, comportas, aberta)) return L;
  throw new Error('a água não assentou');
}

// a cesta de um braseiro numa bacia está debaixo da água? (a água na altura da cesta já a cobre)
export const afogada = (L, bacia, marca) => L[bacia] >= marca * U;
