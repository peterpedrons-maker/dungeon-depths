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
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export default function PrologoScreen() {
  useLang();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ p: 'in' | 'story' | 'out' | 'fim'; t: number }>({ p: 'in', t: 0 });
  const contoRef = useRef<ReturnType<typeof makeConto> | null>(null);
  const [hint, setHint] = useState(false);
  const sair = () => {
    if (st.current.p === 'in' || st.current.p === 'story') st.current = { p: 'out', t: 0 };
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
      const dt = Math.min(0.25, (tm - last) / 1000);
      last = tm;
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
      if (s.p === 'in') {
        veil = 1 - Math.min(1, s.t / IN);
        if (s.t >= IN) st.current = { p: 'story', t: 0 };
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
      conto.paint(dt, veil, true, run);
      if (cv.width !== conto.canvas.width || cv.height !== conto.canvas.height) {
        cv.width = conto.canvas.width;
        cv.height = conto.canvas.height;
      }
      cg.clearRect(0, 0, cv.width, cv.height);
      cg.drawImage(conto.canvas, 0, 0);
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
