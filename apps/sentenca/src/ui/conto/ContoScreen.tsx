// A TELA DO CONTO (protótipo fora do jogo: `?vitrine=conto`; ROTEIRO.md «O Contador conta histórias» e «COMO SE CONTA»). Por cima da vitrine
// do Contador (a sala de teste dele, rooms/contador.ts, no lugar da praça que ainda não existe): «Ouvir» → o véu preto pontilhado cobre a sala
// → a parede da praça aparece e o Contador risca a 1ª história, quadro a quadro, com a legenda em glifos embaixo → no fim, o véu volta e a
// sala reaparece. Embaixo de cada glifo, a ANOTAÇÃO DO JOGADOR a lápis (o jogo nunca traduz; no jogo seriam as notas dele no caderno, §101);
// aqui, três jogadores simulados (historia1.ts `NOTES`), trocados com K ou com o botão.
// Parâmetros (só para teste): `&saber=cap3|tudo|pouco`, `&vel=2` (o conto mais rápido), `&auto=1` (começa sozinho), `&quadro=1..4` (abre
// direto no quadro, já riscado e parado).
import { useEffect, useRef, useState } from 'react';
import { T, tx, useLang } from '../../i18n';
import { FRAMES, NOTES, SABER_NOME, SABER_ORDEM, type Saber } from './historia1';
import { makeConto } from './contoart';
import { PROLOGO } from './prologo';

// (`?vitrine=prologo`: os quatro quadros do PRÓLOGO em mural, ui/conto/prologo.ts, na mesma tela; `?vitrine=conto`: a 1ª história do Contador)
const QUADROS = new URLSearchParams(location.search).get('vitrine') === 'prologo' ? PROLOGO : FRAMES;

const A = {
  ouvir: T('Ouvir', 'Listen', 'Escuchar'),
  pular: T('Espaço · pular', 'Space · skip', 'Espacio · saltar'),
  sair: T('Esc · sair', 'Esc · leave', 'Esc · salir'),
  saber: T('K · anotações', 'K · notes', 'K · anotaciones'),
  tocarPular: T('toque para pular', 'tap to skip', 'toca para saltar'),
  notas: T('anotações', 'notes', 'anotaciones'),
};
const IN_A = 0.5; // o véu cobre a sala
const IN_B = 0.7; // o véu descobre a parede
const OUT_A = 0.7;
const OUT_B = 0.5;
type Phase = 'idle' | 'inA' | 'inB' | 'story' | 'outA' | 'outB';
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export default function ContoScreen() {
  useLang();
  const q = new URLSearchParams(location.search);
  const vel = Math.max(0.25, Math.min(4, Number(q.get('vel') ?? 1) || 1));
  const quadro = Number(q.get('quadro') ?? 0);
  const [saber, setSaber] = useState<Saber>((SABER_ORDEM as string[]).includes(q.get('saber') ?? '') ? (q.get('saber') as Saber) : 'cap3');
  const [phase, setPhase] = useState<Phase>(quadro ? 'story' : 'idle');
  const [words, setWords] = useState<{ id: string; x: number; y: number; span: number; said: boolean }[]>([]);
  const ref = useRef<HTMLCanvasElement>(null);
  const contoRef = useRef(makeConto(QUADROS));
  const phaseRef = useRef<{ p: Phase; t: number }>({ p: phase, t: 0 });
  const go = (p: Phase) => {
    phaseRef.current = { p, t: 0 };
    setPhase(p);
  };

  // o laço: o pintor no tamanho de pixel do jogo (as mesmas linhas da tela: ~280 no PC grande, ~200 no celular), ampliado pelo CSS
  useEffect(() => {
    const conto = contoRef.current;
    const cv = ref.current!;
    const cg = cv.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    let wordsKey = '';
    if (quadro) {
      const fit0 = () => {
        const lines = window.innerHeight >= 600 ? 280 : 200;
        const scale = Math.max(2, Math.round(window.innerHeight / lines));
        conto.resize(Math.ceil(window.innerWidth / scale), Math.ceil(window.innerHeight / scale));
      };
      fit0();
      conto.jump(quadro - 1);
    }
    const tick = (tm: number) => {
      raf = requestAnimationFrame(tick);
      let dt = Math.min(0.05, (tm - last) / 1000);
      last = tm;
      // (só em desenvolvimento, para gravar: `__contoManual = { pending: s }` troca o relógio por passos dados de fora)
      const man = import.meta.env.DEV ? (window as unknown as { __contoManual?: { pending: number } }).__contoManual : undefined;
      if (man) {
        dt = man.pending;
        man.pending = 0;
      }
      const lines = window.innerHeight >= 600 ? 280 : 200;
      const scale = Math.max(2, Math.round(window.innerHeight / lines));
      conto.resize(Math.ceil(window.innerWidth / scale), Math.ceil(window.innerHeight / scale));
      const ph = phaseRef.current;
      ph.t += dt;
      let veil = 0;
      let image = true;
      let run = false;
      if (ph.p === 'idle') {
        veil = 0;
        image = false;
      } else if (ph.p === 'inA') {
        veil = Math.min(1, ph.t / IN_A);
        image = false;
        if (ph.t >= IN_A) {
          conto.restart();
          go('inB');
        }
      } else if (ph.p === 'inB') {
        veil = 1 - Math.min(1, ph.t / IN_B);
        if (ph.t >= IN_B) go('story');
      } else if (ph.p === 'story') {
        run = !quadro;
        if (conto.finished()) go('outA');
      } else if (ph.p === 'outA') {
        veil = Math.min(1, ph.t / OUT_A);
        if (ph.t >= OUT_A) go('outB');
      } else if (ph.p === 'outB') {
        veil = 1 - Math.min(1, ph.t / OUT_B);
        image = false;
        if (ph.t >= OUT_B) go('idle');
      }
      conto.paint(dt * (ph.p === 'story' ? vel : 1), veil, image, run);
      if (cv.width !== conto.canvas.width || cv.height !== conto.canvas.height) {
        cv.width = conto.canvas.width;
        cv.height = conto.canvas.height;
      }
      cg.clearRect(0, 0, cv.width, cv.height);
      cg.drawImage(conto.canvas, 0, 0);
      const show = ph.p === 'story' || (ph.p === 'outA' && ph.t < 0.2);
      const ws = show ? conto.words() : [];
      const key = ws.map((w) => `${w.id}${w.said ? 1 : 0}${w.x.toFixed(3)}`).join('|') + conto.frame();
      if (key !== wordsKey) {
        wordsKey = key;
        setWords(ws);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // o teclado: E (ou Enter) ouve; Espaço pula; K troca o jogador simulado; Esc sai. Pego ANTES do jogo (a vitrine não tem nada para agir)
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const p = phaseRef.current.p;
      const k = e.key.toLowerCase();
      if (p === 'idle') {
        if (k === 'e' || k === 'enter') {
          e.stopImmediatePropagation();
          e.preventDefault();
          start();
        }
        return;
      }
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.repeat) return;
      if (k === ' ' && p === 'story') contoRef.current.skip();
      else if (k === 'k') setSaber((s) => SABER_ORDEM[(SABER_ORDEM.indexOf(s) + 1) % SABER_ORDEM.length]);
      else if (k === 'escape' && (p === 'story' || p === 'inB')) go('outA');
    };
    window.addEventListener('keydown', kd, true);
    const ku = (e: KeyboardEvent) => phaseRef.current.p !== 'idle' && e.stopImmediatePropagation();
    window.addEventListener('keyup', ku, true);
    return () => {
      window.removeEventListener('keydown', kd, true);
      window.removeEventListener('keyup', ku, true);
    };
  }, []);
  const start = () => {
    if (phaseRef.current.p !== 'idle') return;
    try {
      document.exitPointerLock?.();
    } catch {
      /* (sem o mouse preso) */
    }
    go('inA');
  };
  useEffect(() => {
    if (q.get('auto') !== '1' || quadro) return;
    const t = window.setTimeout(start, 2500);
    return () => window.clearTimeout(t);
  }, []);

  const notes = NOTES[saber];
  const open = phase !== 'idle';
  return (
    <div
      className="conto"
      style={{ position: 'absolute', inset: 0, zIndex: 70, pointerEvents: open ? 'auto' : 'none' }}
      onPointerDown={(e) => {
        if (phaseRef.current.p === 'story') {
          e.stopPropagation();
          contoRef.current.skip();
        }
      }}
    >
      <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
      {phase === 'story' &&
        words.map((w, i) => {
          const n = notes[w.id];
          const s = typeof n === 'string' ? n : tx(n);
          if (!w.said || !s) return null;
          return (
            <span key={`${i}-${w.id}`} className="gnote" style={{ fontSize: 'clamp(15px, 1.9vw, 28px)', position: 'absolute', left: `${w.x * 100}%`, top: `${w.y * 100}%`, transform: 'translateX(-50%)', marginTop: 4, maxWidth: `calc(${w.span * 100}vw - 6px)`, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.15, animation: 'tagin 0.25s steps(3) both', textShadow: '2px 2px 0 #05040a' }}>
              {s}
            </span>
          );
        })}
      {phase === 'idle' && (
        <button
          className="ui-stone"
          onClick={start}
          style={{ position: 'absolute', left: '50%', bottom: '14%', transform: 'translateX(-50%)', pointerEvents: 'auto', padding: '6px 18px', fontSize: 'var(--fm, 18px)', color: '#ffd36b', background: '#1d1922', border: '3px solid #05040a', boxShadow: '3px 3px 0 #05040a', cursor: 'pointer' }}
        >
          {coarse ? '' : 'E · '}
          {tx(A.ouvir)}
        </button>
      )}
      {(phase === 'story' || phase === 'inB') && (
        <div style={{ position: 'absolute', right: 10, top: 8, display: 'flex', gap: 10, alignItems: 'center', fontSize: 'var(--fs, 13px)', color: '#cfc6b4', textShadow: '2px 2px 0 #05040a', opacity: 0.8 }}>
          <span>{tx(SABER_NOME[saber])}</span>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setSaber((s) => SABER_ORDEM[(SABER_ORDEM.indexOf(s) + 1) % SABER_ORDEM.length])}
            style={{ font: 'inherit', color: '#ffd36b', background: '#1d1922', border: '2px solid #05040a', padding: '1px 8px', cursor: 'pointer' }}
          >
            {coarse ? tx(A.notas) : tx(A.saber)}
          </button>
          {!coarse && <span>{tx(A.pular)}</span>}
          {!coarse && <span>{tx(A.sair)}</span>}
          {coarse && <span>{tx(A.tocarPular)}</span>}
        </div>
      )}
    </div>
  );
}
