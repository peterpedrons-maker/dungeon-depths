import { useEffect, useMemo, useRef } from 'react';
import { largura, tracaPalavra } from './escapaTraco';

// A PALAVRA QUE ESCAPA (docs/ROTEIRO_CENAS_4-7.md 8.1.6): depois do último glifo, a mão dele continua e escreve umas letras de forma, meio tortas,
// na mesma tinta dos glifos. Fica um instante; a manga passa e ela vira um borrão. Não é glifo: não vai para o caderno, não se anota.
export const ESCAPA_MS = { letra: 190, fica: 1300, manga: 620 };
export const escapaTotal = (s: string) => 350 + s.length * ESCAPA_MS.letra + ESCAPA_MS.fica + ESCAPA_MS.manga;

const Z = 5; // pontos por casa da grade
const TOPO = 2;

export function Escapa({ palavra, tinta, altura, mostrar }: { palavra: string; tinta: string; altura: number; mostrar: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const W = useMemo(() => Math.ceil(largura(palavra) * Z), [palavra]);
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
      // (cada letra leva ESCAPA_MS.letra, e a mão descansa 12% dele entre uma e outra)
      const k = Math.max(0, (ms - 350) / ESCAPA_MS.letra);
      const i = Math.floor(k);
      tracaPalavra(c, palavra, ms < 350 ? 0 : i + Math.min(1, (k - i) / 0.88), { Z, topo: TOPO, tinta, grosso: 3.2 });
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
