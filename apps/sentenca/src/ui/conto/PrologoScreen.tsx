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
const OUT = 1.1; // o véu cobre de volta (quando o jogador pula)
// (Pedro, 20/12) O FIM: um VENTO. Uma rajada leve, o fogo quase apaga e volta; outra, forte, e ele apaga de vez (o da esquerda, logo o da
// direita, a brasa some); tudo preto, 1,5 s de preto, e a cena de acordar começa (ele abre o olho no chão do poço)
const VENTO = 5.0;
const ESCURO = 1.5;
const sino = (t: number, a: number, b: number) => (t > a && t < b ? Math.sin(((t - a) / (b - a)) * Math.PI) : 0);
// (Pedro, 20/12) O ACHADO: antes do 1º risco, no escuro, o fogo tenta pegar no braseiro a giz da esquerda (faísca, chaminha que morre), pega
// de vez, o da direita pega atrás, e a luz deles mostra a parede lisa enquanto a câmera recua até ela inteira (contoart.ts, `braseiros`)
// E o conto um pouco mais depressa (o traço, a pausa com o quadro inteiro e a passagem de um quadro para o outro)
const ACHADO = 4.0; // segundos da chegada (os braseiros acendem, a câmera para na parede)
const VEL = 1.4;
const ZOOM0 = 1.2; // o quanto a câmera começa perto do meio da parede (e recua até o quadro inteiro)
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
// (DESIGN.md §238) O SOM: os momentos do isqueiro na chegada (as três tentativas e os dois fogos pegando) e dos fogos apagando no vento, nos
// mesmos tempos do desenho abaixo; o resto (a música de cada quadro, o vento, o crepitar, o giz) segue os eventos e o estado de cada quadro
const FAISCA = [0.5, 0.85, 1.25];
const PEGA = [1.85, 2.15];
const APAGA = [3.55, 3.85];
type ProEv = Parameters<NonNullable<ReturnType<typeof prologo.som>>['ev']>[0];

export default function PrologoScreen() {
  useLang();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ p: 'achado' | 'story' | 'vento' | 'escuro' | 'out' | 'fim'; t: number }>({ p: 'achado', t: 0 });
  const contoRef = useRef<ReturnType<typeof makeConto> | null>(null);
  const [hint, setHint] = useState(false);
  const sair = () => {
    if (st.current.p === 'achado' || st.current.p === 'story' || st.current.p === 'vento') st.current = { p: 'out', t: 0 };
  };

  useEffect(() => {
    const conto = (contoRef.current = makeConto(PROLOGO, { braseiros: true }));
    const cv = ref.current!;
    const cg = cv.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    let começou = false;
    const hintT = window.setTimeout(() => setHint(true), 2500);
    // o som (§238): os eventos (com o relógio da tela, para a faixa de demonstração: `__proLog`, só em desenvolvimento) e o estado de cada quadro
    let clock = 0;
    let lastP = '';
    let lastF = -1;
    let fA = 0;
    let fB = 0;
    let vv = 0;
    const som = (e: ProEv, n = 0) => {
      prologo.som()?.ev(e, n);
      if (import.meta.env.DEV) (window as unknown as { __proLog?: unknown[] }).__proLog?.push([+clock.toFixed(3), 'ev', e, n]);
    };
    const fogo = (a: number, b: number) => {
      fA = a;
      fB = b;
      conto.fogo(a, b);
    };
    const vento = (v: number) => {
      vv = v;
      conto.vento(v);
    };
    const cruzou = (t0: number, t1: number, at: number) => t0 < at && t1 >= at;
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
      const t0 = s.t;
      s.t += dt;
      clock += dt;
      // (§238) a fase mudou: o som da fase nova
      if (s.p !== lastP) {
        if (s.p === 'achado') som('achado');
        else if (s.p === 'vento') som('vento');
        else if (s.p === 'escuro') som('escuro');
        else if (s.p === 'out') som('pular');
        lastP = s.p;
      }
      if (s.p === 'story' && conto.frame() !== lastF) {
        lastF = conto.frame();
        som('quadro', lastF);
      }
      if (s.p === 'achado') {
        FAISCA.forEach((a, i) => cruzou(t0, s.t, a) && som('faisca', i));
        PEGA.forEach((a, i) => cruzou(t0, s.t, a) && som('pega', i));
      } else if (s.p === 'vento') APAGA.forEach((a, i) => cruzou(t0, s.t, a) && som('apaga', i));
      if (import.meta.env.DEV) (window as unknown as { __prologoFase?: string }).__prologoFase = s.p; // (para as capturas)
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
        fogo(esq, pega(2.15));
      } else if (s.p === 'story') {
        run = true;
        if (conto.finished()) st.current = { p: 'vento', t: 0 };
      } else if (s.p === 'vento') {
        const t = s.t;
        const r1 = 0.55 * sino(t, 0.3, 2.3); // a rajada leve
        const r2 = t > 2.9 ? Math.min(1, (t - 2.9) / 0.5) : 0; // a forte, que fica
        vento(Math.max(r1, r2));
        // o fogo: encolhe com a 1ª e volta; com a 2ª luta um pouco e apaga, primeiro o da esquerda; um instante só de brasa; nada
        const morre = (a: number) => (t < a ? 1 - 0.55 * r2 : t < a + 0.4 ? 0.45 * (1 - (t - a) / 0.4) + 0.04 : t < a + 0.8 ? 0.04 * (1 - (t - a - 0.4) / 0.4) : 0);
        const luta = 1 - 0.9 * r1 + 0.08 * Math.sin(t * 6) * r2;
        fogo(Math.min(luta, morre(3.55)), Math.min(luta, morre(3.85)));
        veil = Math.max(0, Math.min(1, (t - 4.5) / 0.4));
        if (t >= VENTO) st.current = { p: 'escuro', t: 0 };
      } else if (s.p === 'escuro') {
        veil = 1;
        if (s.t >= ESCURO) {
          st.current = { p: 'fim', t: 0 };
          prologo.end();
        }
      } else if (s.p === 'out') {
        veil = Math.min(1, s.t / OUT);
        if (s.t >= OUT) {
          st.current = { p: 'fim', t: 0 };
          prologo.end();
        }
      } else veil = 1;
      if (s.p === 'story') fogo(1, 1);
      conto.paint(s.p === 'story' ? dt * VEL : dt, veil, s.p !== 'escuro', run);
      // (§238) o estado do mural para o som: o fogo, o vento e a ponta do giz (só enquanto o conto anda)
      const giz = s.p === 'story' ? conto.pen() : null;
      prologo.som()?.cena({ fogo: [fA, fB], vento: vv * (1 - 0.6 * veil), giz }); // (o vento já baixa com o véu: no preto, silêncio)
      if (import.meta.env.DEV) (window as unknown as { __proLog?: unknown[] }).__proLog?.push([+clock.toFixed(3), 'cena', [+fA.toFixed(3), +fB.toFixed(3)], +vv.toFixed(3), giz]);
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
      prologo.som()?.destrava(); // (§238: a tecla não chega ao jogo, que é quem libera o som no 1º gesto)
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
        prologo.som()?.destrava(); // (§238: o toque não chega ao jogo, que é quem libera o som no 1º gesto)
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
              onPointerDown={(e) => {
                e.stopPropagation();
                prologo.som()?.destrava();
              }}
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
