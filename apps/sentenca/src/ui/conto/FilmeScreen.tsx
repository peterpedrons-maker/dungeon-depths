// A TELA DOS FILMES DO CONTADOR (story/conto.ts; pedido do Pedro, 23/12: «no mesmo estilo que a abertura»). Por cima da praça: o preto pontilhado
// cobre a sala, a parede aparece, o Contador risca o 1º desenho, ele CRESCE até tomar a tela e a história acontece lá dentro (contosvivos.ts, pintada
// por telaviva.ts); no fim ele volta para a parede e a praça reaparece. Embaixo, o que o Contador diz, em glifos, e embaixo de cada um a ANOTAÇÃO DO
// JOGADOR (o jogo nunca traduz). Espaço, Enter ou um toque passam o plano; Esc (ou o botão) pula tudo.
import { useEffect, useRef, useState } from 'react';
import { T, tx, useLang } from '../../i18n';
import { configStore } from '../../story/config';
import { conto as pedido, contoStore } from '../../story/conto';
import { diary, diaryStore } from '../../story/diary';
import { glyphsOf } from '../../story/lexicon';
import { shortNote } from '../../story/reading';
import { useStore } from '../../story/store';
import { makeConto } from './contoart';
import { CONTOS } from './contosvivos';
import { FILME5 } from './filme5';
import { border, type CFrame } from './moldura';
import { glifoPx, makeTela, tintaDe } from './telaviva';
import { riscando } from './vivo';

const A = {
  passar: T('Espaço · avançar', 'Space · next', 'Espacio · avanzar'),
  pular: T('Esc · pular', 'Esc · skip', 'Esc · saltar'),
  pularToque: T('pular', 'skip', 'saltar'),
};
const COBRE = 0.6; // o véu cobre a praça
const PAREDE = 0.8; // e descobre a parede lisa
const RISCA = 2.6; // o giz risca o 1º desenho
const ENTRA = 1.5; // o desenho cresce até a tela inteira
const VOLTA = 1.9; // e, no fim, volta para a parede
const PARADO = 1.4; // o desenho fica um instante nela
const SAI = 0.7; // o véu cobre
const DESCOBRE = 0.6; // e a praça reaparece
const QPS = 24; // (num aparelho lento, 12)
const PALAVRA = 0.42; // de uma palavra da legenda à outra
type Fase = 'cobre' | 'parede' | 'risca' | 'entra' | 'filme' | 'volta' | 'parado' | 'sai' | 'descobre' | 'fim';
const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
interface Pal {
  id: string;
  x: number;
}

export default function FilmeScreen() {
  useLang();
  const notas = useStore(configStore).glyphNotes;
  useStore(diaryStore);
  const n = useRef(contoStore.get()?.n ?? 1).current;
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ p: Fase; t: number }>({ p: 'cobre', t: 0 });
  const passar = useRef<() => void>(() => {});
  const [hint, setHint] = useState(false);
  const [leg, setLeg] = useState<{ ws: Pal[]; y: number; ditas: number }>({ ws: [], y: 0, ditas: 0 });
  const vai = (p: Fase) => {
    st.current = { p, t: 0 };
  };
  const pular = () => {
    const p = st.current.p;
    if (p === 'sai' || p === 'descobre' || p === 'fim') return;
    if (p !== 'cobre') pedido.som()?.ev('pular');
    if (p !== 'parado') pedido.pulou();
    vai(p === 'cobre' ? 'descobre' : 'sai');
  };

  useEffect(() => {
    const F = n === 5 ? FILME5 : CONTOS[n];
    const quadros: CFrame[] = [
      { items: border(), line: [], draw: RISCA, vivo: (t) => (F.abre ? F.abre(t) : riscando(F.planos[0].f(0, 0), (t / RISCA) ** 1.4)) },
      { items: border(), line: [], draw: 0.2, vivo: () => F.fim() },
    ];
    const parede = makeConto(quadros, { braseiros: true });
    const tela = makeTela();
    let pl = 0;
    let pt = 0;
    let pintado = -1;
    let custo = 0;
    let qps = QPS;
    let ato = -1;
    // a legenda de agora: a linha, há quanto tempo ela está na tela, e a imagem dela (refeita só quando uma palavra nova é dita)
    let linha = -1;
    let linhaT = 0;
    let chave = '';
    const legC = document.createElement('canvas');
    const legG = legC.getContext('2d')!;
    const cv = ref.current!;
    const cg = cv.getContext('2d')!;
    const planoDe = (k: number, t: number) => {
      const passo = Math.floor(t * 12 + 1e-6);
      tela.pinta(F.planos[k].f(t, passo), passo);
    };
    const entraNo = (k: number, t: number) => {
      pl = k;
      pt = t;
      pintado = -1;
    };
    passar.current = () => {
      const p = st.current.p;
      if (p === 'parede' || p === 'risca' || p === 'entra') {
        vai('filme');
        entraNo(0, 0);
      } else if (p === 'filme') {
        if (pl < F.planos.length - 1) entraNo(pl + 1, 0);
        else vai('volta');
      } else if (p === 'parado') vai('sai');
    };
    // a faixa da legenda: glifos em pixels inteiros (telaviva.ts), a giz, sobre um escurecido que nasce de baixo
    const legenda = (W: number, H: number) => {
      const ws = linha < 0 ? [] : F.linhas[linha];
      const ditas = Math.min(ws.length, Math.floor(linhaT / PALAVRA + 1));
      const k = `${linha}|${ditas}|${W}x${H}`;
      if (k !== chave) {
        chave = k;
        legC.width = W;
        legC.height = H;
        const out: Pal[] = [];
        let y = 0;
        if (ws.length) {
          const u = Math.max(4, 2 * Math.round((H / 84) * (H < 260 ? 1.25 : 1)));
          const alt = Math.round(u * 1.65) * 2 + 3;
          y = H - Math.round(alt * 0.5) - Math.round(H * (notas ? 0.075 : 0.045));
          const gl = ws.map((id) => glyphsOf(id).map((d) => ({ d, t: tintaDe(d, u) })));
          const larg = gl.map((g) => g.reduce((a, m, i) => a + (i ? Math.round(u * 0.75) : 0) + m.t.x1 - m.t.x0 + 1, 0));
          const soma = larg.reduce((a, b) => a + b, 0);
          const vao = ws.length > 1 ? Math.min(u * 6, Math.floor((W * 0.9 - soma) / (ws.length - 1))) : 0;
          const topo = y - alt;
          for (let yy = Math.max(0, topo); yy < H; yy++) {
            legG.fillStyle = `rgba(5,4,10,${(0.8 * Math.min(1, (yy - topo) / (alt * 0.6))).toFixed(3)})`;
            legG.fillRect(0, yy, W, 1);
          }
          let x = Math.round((W - soma - vao * (ws.length - 1)) / 2);
          gl.forEach((g, i) => {
            const x0 = x;
            g.forEach((m, j) => {
              if (j) x += Math.round(u * 0.75);
              const w = m.t.x1 - m.t.x0;
              if (i < ditas) {
                const cx = x + w / 2;
                legG.fillStyle = '#05040a';
                for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) glifoPx((px, py) => legG.fillRect(px + a, py + b, 1, 1), m.d, cx, y, u);
                legG.fillStyle = '#eae6e0';
                glifoPx((px, py) => legG.fillRect(px, py, 1, 1), m.d, cx, y, u);
              }
              x += w + 1;
            });
            out.push({ id: ws[i], x: (x0 + x) / 2 / W });
            x += vao;
          });
          y += Math.round(alt / 2);
        }
        for (const id of ws.slice(0, ditas)) diary.markSeen(id);
        setLeg({ ws: out, y: y / H, ditas });
      }
      if (ws.length) cg.drawImage(legC, 0, 0);
    };
    let raf = 0;
    let last = performance.now();
    let faseAntes: Fase | '' = '';
    let começou = false;
    const hintT = window.setTimeout(() => setHint(true), 2500);
    const som = pedido.som();
    const tick = (tm: number) => {
      raf = requestAnimationFrame(tick);
      let dt = Math.min(0.25, (tm - last) / 1000);
      last = tm;
      // (só em desenvolvimento, para gravar: `__contoManual = { pending: s }` troca o relógio por passos dados de fora, como no prólogo)
      const man = import.meta.env.DEV ? (window as unknown as { __contoManual?: { pending: number } }).__contoManual : undefined;
      if (man) {
        dt = man.pending;
        man.pending = 0;
      }
      const linhas = window.innerHeight >= 600 ? 360 : 210;
      const scale = Math.max(1, Math.round(window.innerHeight / linhas));
      const W = Math.ceil(window.innerWidth / scale);
      const H = Math.ceil(window.innerHeight / scale);
      if (cv.width !== W || cv.height !== H) {
        parede.resize(W, H);
        tela.resize(W, H);
        cv.width = W;
        cv.height = H;
        pintado = -1;
        if (st.current.p === 'volta' || st.current.p === 'parado' || st.current.p === 'sai') parede.jump(1);
      }
      if (!começou) {
        começou = true;
        parede.restart();
        parede.fogo(1, 1);
      }
      const s = st.current;
      const t0 = s.t;
      s.t += dt;
      if (s.p !== faseAntes) {
        faseAntes = s.p;
        if (s.p === 'cobre') som?.ev('prepara');
        else if (s.p === 'volta') parede.jump(1);
        else if (s.p === 'descobre') pedido.cobre(false);
      }
      cg.imageSmoothingEnabled = false;
      let veu = 0;
      let run = false;
      let naTela = false;
      let imagem = true;
      if (s.p === 'cobre') {
        veu = Math.min(1, s.t / COBRE);
        imagem = false;
        if (s.t >= COBRE) {
          pedido.cobre(true);
          vai('parede');
        }
      } else if (s.p === 'parede') {
        veu = 1 - Math.min(1, s.t / PAREDE);
        if (s.t > 0.4 && t0 <= 0.4) planoDe(0, 0); // (aquece o pintor)
        if (s.t >= PAREDE) vai('risca');
      } else if (s.p === 'risca') {
        run = true;
        if (s.t >= RISCA) vai('entra');
      } else if (s.p === 'entra') {
        if (s.t >= ENTRA) {
          vai('filme');
          entraNo(0, 0);
        }
      } else if (s.p === 'filme') {
        naTela = true;
        const de = pt;
        pt += dt;
        const P = F.planos[pl];
        if (P.ato !== ato) som?.ev('quadro', (ato = P.ato));
        for (const [a, nome] of P.sons ?? []) if ((de < a && pt >= a) || (de === 0 && a === 0)) som?.fx(nome);
        const l = P.leg && pt >= (P.leg[1] ?? 0) && pt < (P.leg[2] ?? 99) ? P.leg[0] : -1;
        if (l !== linha) {
          linha = l;
          linhaT = 0;
        } else linhaT += dt;
        if (pt >= P.d) {
          if (pl < F.planos.length - 1) entraNo(pl + 1, Math.min(0.1, pt - P.d));
          else vai('volta');
        }
      } else if (s.p === 'volta') {
        if (s.t >= VOLTA) vai('parado');
      } else if (s.p === 'parado') {
        if (s.t >= PARADO) vai('sai');
      } else if (s.p === 'sai') {
        veu = Math.min(1, s.t / SAI);
        naTela = false;
        if (s.t >= SAI) vai('descobre');
      } else if (s.p === 'descobre') {
        veu = 1 - Math.min(1, s.t / DESCOBRE);
        imagem = false;
        if (s.t >= DESCOBRE) {
          vai('fim');
          som?.ev('fim');
          pedido.end();
          return;
        }
      } else return;
      if (st.current.p !== 'filme') linha = -1;
      if (import.meta.env.DEV) (window as unknown as { __conto?: unknown }).__conto = { fase: st.current.p, pl, pt };
      som?.cena({ fogo: naTela || !imagem ? [0, 0] : [1, 1], vento: 0, giz: { f: 0, on: s.p === 'risca' && (F.giz ? F.giz(s.t) : s.t < RISCA - 0.15 && Math.sin(s.t * 13) > -0.75), x: 0.5 + 0.3 * Math.sin(s.t * 5.3), y: 0.5 + 0.2 * Math.sin(s.t * 8.1), n: Math.floor(s.t * 6), dots: 0, leg: 0, legX: 0.5, wipe: false } });
      if (naTela && st.current.p === 'filme') {
        const q = Math.floor(pt * (man ? QPS : qps) + 1e-6);
        if (q !== pintado) {
          pintado = q;
          const t = performance.now();
          planoDe(pl, pt);
          custo += (performance.now() - t - custo) * 0.15;
          qps = custo > 30 ? 12 : custo < 20 ? QPS : qps;
        }
        cg.drawImage(tela.canvas, 0, 0);
        legenda(W, H);
        return;
      }
      legenda(W, H); // (sem linha: limpa as anotações)
      parede.paint(dt, veu, imagem, run);
      if (s.p === 'entra' || s.p === 'volta') {
        // o desenho cresce: a parede se aproxima até a caixa dele cobrir a tela (na volta, ao contrário), como no prólogo
        const e = Math.max(0, Math.min(1, s.p === 'entra' ? s.t / ENTRA : 1 - s.t / VOLTA));
        const k = e * e * (3 - 2 * e);
        const c = parede.caixa();
        const q = tela.escala();
        const z = Math.pow(q.sc / c.sc, k);
        const px = c.bx + 60 * c.sc;
        const py = c.by + 25 * c.sc;
        const cx = px + (W / 2 - px) * k;
        const ty = q.by + 25 * q.sc;
        const cy = py + (ty - py) * k;
        cg.fillStyle = '#05040a';
        cg.fillRect(0, 0, W, H);
        cg.drawImage(parede.canvas, cx - px * z, cy - py * z, W * z, H * z);
        const mostra = Math.max(0, Math.min(1, F.volta && s.p === 'volta' ? (e - 0.2) / 0.3 : F.abre && s.p === 'entra' ? (e > 0.3 ? 1 : 0) : (e - 0.55) / 0.4));
        if (mostra > 0) {
          if (s.p === 'entra') planoDe(0, 0);
          else tela.pinta(F.volta ? F.volta(e) : F.fim(), Math.floor(s.t * 12));
          const zt = (c.sc * z) / q.sc;
          cg.globalAlpha = Math.round(mostra * 6) / 6;
          const furo = !!F.abre && s.p === 'entra'; // (a 4ª: a cena abre-se por dentro do ponto de giz, um círculo que cresce)
          if (furo) {
            const r = Math.round(3.8 * c.sc * z + (Math.hypot(W, H) * 0.62 - 3.8 * c.sc) * ((e - 0.3) / 0.68) ** 2.2);
            cg.save();
            cg.beginPath();
            for (let y = -r; y <= r; y++) cg.rect(Math.round(cx) - Math.round(Math.sqrt(r * r - y * y)), Math.round(cy) + y, 2 * Math.round(Math.sqrt(r * r - y * y)), 1);
            cg.clip();
          }
          cg.drawImage(tela.canvas, cx - (W / 2) * zt, cy - ty * zt, W * zt, H * zt);
          if (furo) cg.restore();
          cg.globalAlpha = 1;
        }
      } else {
        cg.clearRect(0, 0, W, H);
        cg.drawImage(parede.canvas, 0, 0);
      }
    };
    if (import.meta.env.DEV) (window as unknown as { __contoPlano?: (k: number, t?: number) => void }).__contoPlano = (k, t = 0) => (pedido.cobre(true), vai('filme'), entraNo(k, t)); // (para as capturas)
    raf = requestAnimationFrame(tick);
    const kd = (e: KeyboardEvent) => {
      if (st.current.p === 'fim') return;
      const k = e.key.toLowerCase();
      pedido.som()?.destrava();
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.repeat) return;
      if (k === 'escape') pular();
      else if (k === ' ' || k === 'enter' || k === 'e') passar.current();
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
      className="conto"
      style={{ position: 'absolute', inset: 0, zIndex: 70, pointerEvents: 'auto' }}
      onPointerDown={(e) => {
        e.stopPropagation();
        pedido.som()?.destrava();
        passar.current();
      }}
    >
      <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated' }} />
      {notas &&
        leg.ws.slice(0, leg.ditas).map((w, i) => {
          const a = shortNote(w.id, 11);
          return a ? (
            <span key={`${i}-${w.id}`} className="gnote" style={{ position: 'absolute', left: `${w.x * 100}%`, top: `${leg.y * 100}%`, transform: 'translateX(-50%)', marginTop: 5, fontSize: 'clamp(13px, 1.6vw, 24px)' }}>
              {a}
            </span>
          ) : null;
        })}
      {hint && (
        <div style={{ position: 'absolute', right: 10, top: 8, display: 'flex', gap: 12, alignItems: 'center', fontSize: 'var(--fs, 13px)', color: '#cfc6b4', textShadow: '2px 2px 0 #05040a', opacity: 0.7 }}>
          {!coarse && <span>{tx(A.passar)}</span>}
          {!coarse && <span>{tx(A.pular)}</span>}
          {coarse && (
            <button onPointerDown={(e) => e.stopPropagation()} onClick={pular} style={{ font: 'inherit', color: '#ffd36b', background: '#1d1922', border: '2px solid #05040a', padding: '4px 12px', cursor: 'pointer' }}>
              {tx(A.pularToque)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
