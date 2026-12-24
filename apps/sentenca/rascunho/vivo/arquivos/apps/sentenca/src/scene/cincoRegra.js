// A REGRA DE «CINCO LINHAS» (capítulo 5, s16; docs/cap5/puzzles.md §16). Num lugar só: a sala (rooms/c5cincolinhas.ts) e o verificador
// (tools/verify_c5_cincolinhas.mjs) chamam daqui. Sem Three.js.
// O DADO É A PALAVRA. Cada placa do chão guarda o glifo da face que ficou para cima nela; a luz da alavanca corre pelas placas, na ordem, e a porta obedece:
//   ACENDER (Fogo)      acende mais uma chama na linha da vez (a sexta apaga todas: conta-se em seis, como na s9)
//   IGUAL (Peso)        a linha da vez fica igual à de cima
//   DE NOVO (Eco)       tudo o que a luz já leu antes desta placa acontece de novo, desde a primeira
//   EM VEZ DE (Troca)   a linha da vez troca com a de cima
//   ENTÃO (Deslizar)    passa-se à linha seguinte (depois da última não há linha: a luz morre)
// Na 1ª linha não há linha de cima: IGUAL e EM VEZ DE não fazem nada. Uma placa lisa: a luz morre nela.
export const FACE = { 3: 'acender', 2: 'igual', 1: 'denovo', 4: 'trocar', 5: 'seguir' };
export const LINHAS = 5;
export const BASE = 6;
export const MAX_PASSOS = 400; // (a luz que não acaba também morre)

// a corrida inteira: os passos (que placa, que palavra, que linha, as chamas DEPOIS dele) e como acabou
export function corre(placas) {
  const c = new Array(LINHAS).fill(0);
  const passos = [];
  let linha = 0;
  let morreu = false;
  const le = (ate, fundo) => {
    for (let i = 0; i < ate && !morreu; i++) {
      const w = placas[i];
      if (passos.length >= MAX_PASSOS || !w) {
        morreu = true;
        passos.push({ i, w: w ?? null, linha, c: [...c], fundo, morre: true });
        return;
      }
      if (w === 'acender') c[linha] = (c[linha] + 1) % BASE;
      else if (w === 'igual' && linha > 0) c[linha] = c[linha - 1];
      else if (w === 'trocar' && linha > 0) [c[linha], c[linha - 1]] = [c[linha - 1], c[linha]];
      else if (w === 'seguir' && ++linha >= LINHAS) morreu = true;
      passos.push({ i, w, linha: Math.min(linha, LINHAS - 1), c: [...c], fundo, morre: morreu });
      if (w === 'denovo') le(i, fundo + 1);
    }
  };
  le(placas.length, 0);
  return { passos, c, linha: Math.min(linha, LINHAS - 1), morreu };
}
export const aceita = (S, r) => !r.morreu && r.c.every((v, k) => v === S.pede[k]);
