import { useEffect, useMemo, useRef } from 'react';

// A PALAVRA QUE ESCAPA (docs/ROTEIRO_CENAS_4-7.md 8.1.6): depois do último glifo, a mão dele continua e escreve umas letras de forma, meio tortas,
// na mesma tinta dos glifos. Fica um instante; a manga passa e ela vira um borrão. Não é glifo: não vai para o caderno, não se anota.
export const ESCAPA_MS = { letra: 190, fica: 1300, manga: 620 };
export const escapaTotal = (s: string) => 350 + s.length * ESCAPA_MS.letra + ESCAPA_MS.fica + ESCAPA_MS.manga;

// cada letra numa grade de 5 × 8 (a linha de base em y = 6), em traços retos: só as letras que a palavra usa nos três idiomas
const TRACOS: Record<string, number[][]> = {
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
const LARG: Record<string, number> = { i: 3.2, l: 3.6, f: 4.4 };
const Z = 5; // pontos por casa da grade
const TOPO = 2;

export function Escapa({ palavra, tinta, altura, mostrar }: { palavra: string; tinta: string; altura: number; mostrar: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const W = useMemo(() => Math.ceil(([...palavra].reduce((a, c) => a + (LARG[c] ?? 5.6), 0) + 2) * Z), [palavra]);
  const Hc = 10 * Z;
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !mostrar) return;
    const g = cv.getContext('2d')!;
    const t0 = performance.now();
    const n = palavra.length;
    const fimEscrita = 350 + n * ESCAPA_MS.letra;
    let raf = 0;
    const base = document.createElement('canvas'); // (a palavra inteira, para o borrão)
    base.width = W;
    base.height = Hc;
    const escreve = (c: CanvasRenderingContext2D, ms: number) => {
      c.clearRect(0, 0, W, Hc);
      c.strokeStyle = tinta;
      c.lineWidth = 3.2;
      c.lineCap = c.lineJoin = 'round';
      let x = 1;
      [...palavra].forEach((ch, i) => {
        const tr = TRACOS[ch];
        const u = Math.max(0, Math.min(1, (ms - 350 - i * ESCAPA_MS.letra) / (ESCAPA_MS.letra * 0.88)));
        if (tr && u > 0) {
          // (a mão não tem o costume destas curvas: cada letra um pouco fora da linha e inclinada)
          const dy = [0.2, -0.35, 0.3, -0.1, 0.4, -0.3, 0.15][i % 7];
          const inc = [0.02, -0.06, 0.05, 0.09, -0.04, 0.06, -0.02][i % 7];
          const P = (px: number, py: number): [number, number] => [(x + px + (6 - py) * inc) * Z, (TOPO + py + dy) * Z];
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
              c.lineTo(...P(s[k - 2] + (s[k] - s[k - 2]) * f, s[k - 1] + (s[k + 1] - s[k - 1]) * f));
              resta -= L;
            }
            c.stroke();
          });
        }
        x += LARG[ch] ?? 5.6;
      });
    };
    escreve(base.getContext('2d')!, 1e9);
    const quadro = () => {
      const ms = performance.now() - t0;
      if (ms < fimEscrita + ESCAPA_MS.fica) escreve(g, ms);
      else {
        // A MANGA: passa da esquerda para a direita; atrás dela a tinta fica arrastada, em faixas, quase sem forma
        const u = Math.min(1, (ms - fimEscrita - ESCAPA_MS.fica) / ESCAPA_MS.manga);
        const x0 = Math.round(W * 1.05 * (u * u * (3 - 2 * u)));
        g.clearRect(0, 0, W, Hc);
        if (x0 < W) g.drawImage(base, x0, 0, W - x0, Hc, x0, 0, W - x0, Hc);
        g.save();
        g.beginPath();
        g.rect(0, 0, x0, Hc);
        g.clip();
        for (let y = 0; y < Hc; y += 2) {
          // (cada faixa arrasta um pedaço de outra altura da palavra: sobra a mancha, não as linhas das letras)
          for (let k = 0; k < 12; k++) {
            const r = Math.abs(Math.sin(y * 12.9898 + k * 78.233) * 43758.5453) % 1;
            const de = Math.max(TOPO * Z, Math.min((TOPO + 6) * Z, y + Math.round((r - 0.5) * 16)));
            g.globalAlpha = 0.075 * (1 - k / 16) * (0.3 + r) * Math.min(1, Math.max(0, (Hc - y) / 14)) * Math.min(1, y / 12);
            g.drawImage(base, 0, de, W, 2, k * 3 + r * 26 - 14, y, W, 2);
          }
        }
        g.restore();
        if (u >= 1) return;
      }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, [mostrar, palavra, tinta, W, Hc]);
  return <canvas ref={ref} width={W} height={Hc} style={{ height: altura, width: (altura * W) / Hc, imageRendering: 'pixelated', alignSelf: 'center' }} aria-hidden="true" />;
}
