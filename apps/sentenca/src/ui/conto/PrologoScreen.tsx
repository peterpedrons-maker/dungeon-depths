// A TELA DO PRÓLOGO EM MURAL (docs/PROLOGO_MURAL.md; DESIGN.md §233; story/prologo.ts). Por cima do jogo, que espera no preto: o véu
// pontilhado descobre a parede, os quatro quadros são riscados um a um com a legenda em glifos embaixo (o mesmo pintor do conto do Contador,
// `contoart.ts`; os desenhos, `prologo.ts`), e no fim o véu volta e a cena de acordar começa. Mudo e sem anotação (na 1ª vez o jogador não lê
// nada: é de propósito). Espaço, Enter ou um toque passam para o quadro seguinte; Esc (ou o botão) pula tudo.
import { useEffect, useRef, useState } from 'react';
import { T, tx, useLang } from '../../i18n';
import { prologo } from '../../story/prologo';
import { makeConto } from './contoart';
import { PROLOGO } from './prologo';

const A = {
  passar: T('Espaço · avançar', 'Space · next', 'Espacio · avanzar'),
  pular: T('Esc · pular', 'Esc · skip', 'Esc · saltar'),
  pularToque: T('pular', 'skip', 'saltar'),
};
const IN = 0.9; // o véu descobre a parede
const OUT = 1.1; // o véu cobre de volta
// (Pedro, 20/12) O ACHADO: antes do 1º risco, a câmera vem chegando pelo escuro até a parede lisa, e uma luz de chama acha a parede (sem névoa).
// E o conto um pouco mais depressa (o traço, a pausa com o quadro inteiro e a passagem de um quadro para o outro)
const ACHADO = 3.6; // segundos da chegada (a luz acha a parede, a câmera para nela)
const VEL = 1.4;
const ZOOM0 = 1.55; // o quanto a câmera começa perto do meio da parede (e recua até o quadro inteiro)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
// um ruído suave que se repete (64 × 64): o tremor da chama
const NOISE = (() => {
  const N = 64;
  const g = new Float32Array(16 * 16);
  for (let i = 0; i < g.length; i++) g[i] = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
  const out = new Float32Array(N * N);
  const sm = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const fx = (x / N) * 16;
      const fy = (y / N) * 16;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const tx = sm(fx - x0);
      const ty = sm(fy - y0);
      const v = (a: number, b: number) => g[((b & 15) << 4) | (a & 15)];
      const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * tx;
      const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * tx;
      out[y * N + x] = a + (b - a) * ty;
    }
  return { N, out };
})();
const fogAt = (x: number, y: number) => NOISE.out[(((y % NOISE.N) + NOISE.N) % NOISE.N) * NOISE.N + (((x % NOISE.N) + NOISE.N) % NOISE.N)];
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export default function PrologoScreen() {
  useLang();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ p: 'achado' | 'story' | 'out' | 'fim'; t: number }>({ p: 'achado', t: 0 });
  const contoRef = useRef<ReturnType<typeof makeConto> | null>(null);
  const [hint, setHint] = useState(false);
  const sair = () => {
    if (st.current.p === 'achado' || st.current.p === 'story') st.current = { p: 'out', t: 0 };
  };

  useEffect(() => {
    const conto = (contoRef.current = makeConto(PROLOGO));
    const cv = ref.current!;
    const cg = cv.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    let começou = false;
    const hintT = window.setTimeout(() => setHint(true), 2500);
    const tick = (tm: number) => {
      raf = requestAnimationFrame(tick);
      // (o relógio do desenho anda no tempo de verdade: num aparelho lento o traço não fica em câmera lenta, só dá passos maiores)
      let dt = Math.min(0.25, (tm - last) / 1000);
      last = tm;
      // (só em desenvolvimento, para gravar: `__contoManual = { pending: s }` troca o relógio por passos dados de fora, como no conto)
      const man = import.meta.env.DEV ? (window as unknown as { __contoManual?: { pending: number } }).__contoManual : undefined;
      if (man) {
        dt = man.pending;
        man.pending = 0;
      }
      const lines = window.innerHeight >= 600 ? 280 : 200;
      const scale = Math.max(2, Math.round(window.innerHeight / lines));
      conto.resize(Math.ceil(window.innerWidth / scale), Math.ceil(window.innerHeight / scale));
      if (!começou) {
        começou = true;
        conto.restart();
      }
      const s = st.current;
      s.t += dt;
      let veil = 0;
      let run = false;
      let achado = -1; // (0..1 durante a chegada)
      if (s.p === 'achado') {
        achado = Math.min(1, s.t / ACHADO);
        veil = 1 - Math.min(1, s.t / IN); // (sai do preto do jogo)
        if (s.t >= ACHADO) st.current = { p: 'story', t: 0 };
      } else if (s.p === 'story') {
        run = true;
        if (conto.finished()) st.current = { p: 'out', t: 0 };
      } else if (s.p === 'out') {
        veil = Math.min(1, s.t / OUT);
        if (s.t >= OUT) {
          st.current = { p: 'fim', t: 0 };
          prologo.end();
        }
      } else veil = 1;
      conto.paint(s.p === 'story' ? dt * VEL : dt, veil, true, run);
      if (cv.width !== conto.canvas.width || cv.height !== conto.canvas.height) {
        cv.width = conto.canvas.width;
        cv.height = conto.canvas.height;
      }
      cg.clearRect(0, 0, cv.width, cv.height);
      if (achado < 0) cg.drawImage(conto.canvas, 0, 0);
      else {
        // a câmera chegando: começa perto e um pouco abaixo do meio da parede e recua até ela inteira (devagar no fim, como quem para)
        const W = cv.width;
        const H = cv.height;
        const e = 1 - Math.pow(1 - achado, 3);
        const z = ZOOM0 + (1 - ZOOM0) * e;
        const sw = W / z;
        const sh = H / z;
        const sx = (W - sw) / 2;
        const sy = (H - sh) / 2 + (H - sh) * 0.25 * (1 - e);
        cg.imageSmoothingEnabled = false;
        cg.drawImage(conto.canvas, sx, sy, sw, sh, 0, 0, W, H);
        // (Pedro, 20/12: «a luz que acha a parede») no escuro, uma luz quente e pequena, como a de uma chama levada na mão, vem de baixo à esquerda
        // varrendo a pedra, acha o painel e se abre até ele inteiro; a borda da luz é pontilhada como a luz do jogo, e alguns grãos de pó brilham
        // nela. No fim a luz cobre tudo (igual ao conto sem efeito), para o 1º risco começar sem emenda
        const id = cg.getImageData(0, 0, W, H);
        const d = id.data;
        const tt = s.t;
        const sm = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
        const ea = sm(0, 1, achado);
        const lx = W * (0.02 + 0.48 * ea) + Math.sin(achado * 5.2) * W * 0.05 * (1 - ea);
        const ly = H * (0.78 - 0.3 * ea) + Math.cos(achado * 4.1) * H * 0.05 * (1 - ea);
        const flick = 1 + 0.035 * Math.sin(tt * 17) + 0.025 * Math.sin(tt * 29 + 1.3) + 0.02 * (fogAt(Math.floor(tt * 40), 7) - 0.5);
        const rad = H * (0.24 + 1.5 * Math.pow(sm(0.15, 1, achado), 1.6)) * flick;
        const cheio = sm(0.7, 1, achado); // (no fim a luz vira o quadro inteiro)
        const quente = 1 - sm(0.55, 1, achado); // (o tom de chama passa ao do conto)
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++) {
            const dx = x - lx;
            const dy = (y - ly) * 1.15;
            const q = Math.sqrt(dx * dx + dy * dy) / rad;
            let L = Math.max(0, 1 - q * q);
            L = L * L * (3 - 2 * L);
            const b = BAYER[(y & 3) * 4 + (x & 3)];
            L = Math.max(0, Math.min(1, Math.round(L * 5 + (b - 0.5)) / 5));
            L = L + (1 - L) * cheio;
            const o = (y * W + x) * 4;
            d[o] = Math.min(255, d[o] * L * (1 + 0.22 * quente));
            d[o + 1] = d[o + 1] * L * (1 - 0.04 * quente);
            d[o + 2] = d[o + 2] * L * (1 - 0.3 * quente);
          }
        // os grãos de pó: poucos, só onde a luz já chegou, subindo devagar
        for (let k = 0; k < 14; k++) {
          const px = Math.floor(((k * 0.618 + 0.13) % 1) * W + Math.sin(tt * 0.7 + k) * 6);
          const py = Math.floor((((k * 0.377 + 0.5) % 1) * H - tt * (3 + (k % 4))) % H + H) % H;
          const dx = px - lx;
          const dy = (py - ly) * 1.15;
          const L = 1 - Math.sqrt(dx * dx + dy * dy) / (rad * 0.85);
          const tw = 0.5 + 0.5 * Math.sin(tt * 3 + k * 2.1);
          if (L <= 0 || tw < 0.35 || px < 0 || px >= W) continue;
          const o = (py * W + px) * 4;
          const a = Math.min(1, L * 1.6) * tw * (1 - cheio);
          d[o] += (255 - d[o]) * a * 0.8;
          d[o + 1] += (214 - d[o + 1]) * a * 0.8;
          d[o + 2] += (150 - d[o + 2]) * a * 0.8;
        }
        cg.putImageData(id, 0, 0);
      }
    };
    raf = requestAnimationFrame(tick);
    // o teclado, pego ANTES do jogo (que está parado no preto): Espaço/Enter/E passam o quadro, Esc pula tudo
    const kd = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (st.current.p === 'fim') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.repeat) return;
      if (k === 'escape') sair();
      else if ((k === ' ' || k === 'enter' || k === 'e') && st.current.p === 'achado') st.current = { p: 'story', t: 0 };
      else if ((k === ' ' || k === 'enter' || k === 'e') && st.current.p === 'story') conto.skip();
    };
    const ku = (e: KeyboardEvent) => st.current.p !== 'fim' && e.stopImmediatePropagation();
    window.addEventListener('keydown', kd, true);
    window.addEventListener('keyup', ku, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hintT);
      window.removeEventListener('keydown', kd, true);
      window.removeEventListener('keyup', ku, true);
    };
  }, []);

  return (
    <div
      className="conto prologo"
      style={{ position: 'absolute', inset: 0, zIndex: 70, background: '#05040a', pointerEvents: 'auto' }}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (st.current.p === 'story') contoRef.current?.skip();
      }}
    >
      <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
      {hint && (
        <div style={{ position: 'absolute', right: 10, top: 8, display: 'flex', gap: 12, alignItems: 'center', fontSize: 'var(--fs, 13px)', color: '#cfc6b4', textShadow: '2px 2px 0 #05040a', opacity: 0.7 }}>
          {!coarse && <span>{tx(A.passar)}</span>}
          {!coarse && <span>{tx(A.pular)}</span>}
          {coarse && (
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={sair}
              style={{ font: 'inherit', color: '#ffd36b', background: '#1d1922', border: '2px solid #05040a', padding: '4px 12px', cursor: 'pointer' }}
            >
              {tx(A.pularToque)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
