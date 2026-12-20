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
// (Pedro, 20/12) O ACHADO: antes do 1º risco, no escuro, o fogo tenta pegar no braseiro a giz da esquerda (faísca, chaminha que morre), pega
// de vez, o da direita pega atrás, e a luz deles mostra a parede lisa enquanto a câmera recua até ela inteira (contoart.ts, `braseiros`)
// E o conto um pouco mais depressa (o traço, a pausa com o quadro inteiro e a passagem de um quadro para o outro)
const ACHADO = 4.0; // segundos da chegada (os braseiros acendem, a câmera para na parede)
const VEL = 1.4;
const ZOOM0 = 1.2; // o quanto a câmera começa perto do meio da parede (e recua até o quadro inteiro)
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
    const conto = (contoRef.current = makeConto(PROLOGO, { braseiros: true }));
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
        // (Pedro, 20/12) o fogo TENTA pegar, como quem risca um isqueiro: uma faísca, apaga; uma chaminha, treme e morre; outra, quase; e de
        // repente pega de vez (com um susto de claridade) e o outro braseiro pega logo atrás, e a luz mostra a parede toda
        const t = s.t;
        const tenta = (a: number, d: number, k: number) => (t >= a && t < a + d ? k * Math.sin(((t - a) / d) * Math.PI) * (0.75 + 0.25 * Math.sin(t * 60)) : 0);
        const pega = (a: number) => { if (t < a) return 0; const q = Math.min(1, (t - a) / 0.7); return q * q * (3 - 2 * q) + 0.3 * Math.sin(Math.min(1, (t - a) / 0.45) * Math.PI); };
        const esq = Math.max(tenta(0.5, 0.12, 0.22), tenta(0.85, 0.22, 0.32), tenta(1.25, 0.38, 0.42), pega(1.85));
        conto.fogo(esq, pega(2.15));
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
      if (achado < 0) conto.fogo(1, 1);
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
