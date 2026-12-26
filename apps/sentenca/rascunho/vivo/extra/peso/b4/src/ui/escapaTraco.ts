// AS LETRAS QUE A MÃO DELE FAZ SEM SABER (cap. 4, a palavra que escapa no balão, ui/Escapa.tsx; cap. 5, a palavra gasta na parede, scene/rooms/sofaCena.ts):
// o mesmo traço nos dois lugares, letra de forma meio torta, de quem não tem o costume destas curvas. Não é glifo.
// cada letra numa grade de 5 × 8 (a linha de base em y = 6), em traços retos: só as letras que a palavra usa nos três idiomas
export const TRACOS: Record<string, number[][]> = {
  a: [[4, 2.2, 1.3, 2, 0, 3.6, 0.4, 5.6, 2.2, 6, 3.8, 4.8], [4, 2, 4, 5.2, 4.7, 6]],
  c: [[3.8, 2.7, 2.2, 1.9, 0.5, 3, 0.3, 4.8, 1.7, 6, 3.8, 5.4]],
  d: [[3.8, 2.6, 1.6, 2.1, 0.2, 3.8, 0.8, 5.7, 2.4, 6, 3.8, 5], [4, -0.8, 3.9, 6]],
  e: [[0.4, 4, 3.8, 3.7, 3.2, 2.2, 1.5, 2, 0.3, 3.6, 0.6, 5.4, 2.2, 6, 3.9, 5.3]],
  f: [[4, -0.2, 2.5, -0.7, 1.6, 0.6, 1.5, 6], [0.2, 2.3, 3.4, 2.1]],
  i: [[1.8, 2.1, 1.9, 6], [1.7, 0.1, 1.9, 0.4]],
  l: [[1.6, -0.8, 1.7, 5.4, 2.7, 6]],
  o: [[2.2, 2, 0.4, 3.2, 0.6, 5.3, 2.3, 6, 3.9, 4.9, 3.7, 2.8, 2, 1.9]],
  r: [[0.8, 2.1, 0.9, 6], [0.9, 3.7, 2.2, 2.2, 3.7, 2.4]],
  u: [[0.5, 2.1, 0.4, 4.9, 1.7, 6, 3.7, 5], [3.8, 2, 3.9, 6]],
};
export const LARG: Record<string, number> = { i: 3.2, l: 3.6, f: 4.4 };
export const largura = (palavra: string) => [...palavra].reduce((a, c) => a + (LARG[c] ?? 5.6), 0) + 2; // (em casas da grade)

// desenha a palavra até a letra e a fração `ate` (2,5 = duas letras inteiras e metade da terceira); `Z` pontos por casa da grade, a linha 0 da grade em `topo` casas.
// Devolve onde está a ponta do giz (em pontos), para a mão ir junto
export function tracaPalavra(c: CanvasRenderingContext2D, palavra: string, ate: number, o: { Z: number; topo: number; tinta: string; grosso: number }): [number, number] {
  const { Z, topo } = o;
  c.strokeStyle = o.tinta;
  c.lineWidth = o.grosso;
  c.lineCap = c.lineJoin = 'round';
  let x = 1;
  let ponta: [number, number] = [Z, (topo + 4) * Z];
  [...palavra].forEach((ch, i) => {
    const tr = TRACOS[ch];
    const u = Math.max(0, Math.min(1, ate - i));
    if (tr && u > 0) {
      // (a mão não tem o costume destas curvas: cada letra um pouco fora da linha e inclinada)
      const dy = [0.2, -0.35, 0.3, -0.1, 0.4, -0.3, 0.15][i % 7];
      const inc = [0.02, -0.06, 0.05, 0.09, -0.04, 0.06, -0.02][i % 7];
      const P = (px: number, py: number): [number, number] => [(x + px + (6 - py) * inc) * Z, (topo + py + dy) * Z];
      const comp = tr.map((s) => {
        let L = 0;
        for (let k = 2; k < s.length; k += 2) L += Math.hypot(s[k] - s[k - 2], s[k + 1] - s[k - 1]);
        return L;
      });
      let resta = comp.reduce((a, b) => a + b, 0) * u;
      tr.forEach((s) => {
        if (resta <= 0) return;
        c.beginPath();
        c.moveTo(...P(s[0], s[1]));
        for (let k = 2; k < s.length && resta > 0; k += 2) {
          const L = Math.hypot(s[k] - s[k - 2], s[k + 1] - s[k - 1]);
          const f = Math.min(1, resta / L);
          ponta = P(s[k - 2] + (s[k] - s[k - 2]) * f, s[k - 1] + (s[k + 1] - s[k - 1]) * f);
          c.lineTo(...ponta);
          resta -= L;
        }
        c.stroke();
      });
    }
    x += LARG[ch] ?? 5.6;
  });
  return ponta;
}
