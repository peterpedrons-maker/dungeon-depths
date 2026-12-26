// O QUE VEM DEPOIS DO ÚLTIMO PLANO (docs/cap7/textos.md §5.6 e §8), por cima do jogo já parado: (1) um segundo de preto (branco, no secreto); (2) o cartão de fecho, com a linha e a palavra DELE
// (no secreto, não há: a frase não foi respondida); (3) os créditos, em poucas páginas, ao lado de um mural a giz daquele final; (4) o último glifo, «voce ler conf» (no secreto, não aparece);
// (5) a tela inicial. Segurar (Espaço, o dedo, o A do controle) apressa os créditos; nada os salta de uma vez.
import { useEffect, useMemo, useRef, useState } from 'react';
import { T, tx, useLang, type Tx } from '../../i18n';
import { C7_CREDITOS, C7_FINS, C7_PAREDE, C7_ULTIMO, type FimId } from '../../story/c7textos';
import { cardMs } from '../../story/chapters';
import { PART_MS, wordMs } from '../../story/writing';
import { finalStore, MURAL_S, PAGINA_VAI, PAGINA_VEM, PAUSA_S, PRETO_S } from '../../story/final';
import { ChapterCard } from '../ChapterCard';
import { WordGlyph } from '../Glyph';
import { Logo } from '../Menus';
import { criaMural } from './mural';
import './final.css';

type Fase = 'nada' | 'cartao' | 'creditos' | 'glifo' | 'fim';
const CRIACAO = T('Criação e direção', 'Created and directed by', 'Creación y dirección');
const AUTOR = ''; // (o nome que o Pedro quiser; vazio = a linha não aparece)
const PRIMEIROS = T('Quem jogou primeiro', 'First to play', 'Quienes jugaron primero');
const TESTADORES: string[] = []; // (idem)
const som = (k: string, v = 1) => finalStore.get()?.som?.(k, v); // (docs/cap7/som.md)
// AS PÁGINAS: só os nomes, poucas linhas de cada vez. O que cada um fez está na lista inteira (Créditos, na tela inicial: Menus.tsx, CreditosLista)
interface Pagina { secs: number; titulo?: Tx; linhas: (string | Tx)[]; nota?: Tx }
const PAGINAS: Pagina[] = [
  { secs: 5, linhas: [C7_CREDITOS[0]] }, // (com o logotipo)
  ...(AUTOR ? [{ secs: 4.5, titulo: CRIACAO, linhas: [AUTOR] }] : []),
  ...(TESTADORES.length ? [{ secs: 5.5, titulo: PRIMEIROS, linhas: TESTADORES }] : []),
  { secs: 4.5, titulo: T('Instrumentos', 'Instruments', 'Instrumentos'), linhas: ['FluidR3_GM', 'Frank Wen'], nota: T('CC BY 3.0', 'CC BY 3.0', 'CC BY 3.0') },
  { secs: 5.5, titulo: T('Gravações', 'Recordings', 'Grabaciones'), linhas: ['Kenney · Vehicle · rubberduck', 'Fantozzi · qubodup · NenadSimic', 'LEGIT Audio · Tsorthan Grove', 'Independent.nu'] },
  { secs: 5.5, titulo: T('Modelos', 'Models', 'Modelos'), linhas: ['Amarveer · Kigha', 'Paul Wortmann · AnyRPG', 'Quaternius · Mixamo', 'Marco Antonio Meireles Carvalho'], nota: T('Amarveer e Kigha: CC BY 4.0', 'Amarveer and Kigha: CC BY 4.0', 'Amarveer y Kigha: CC BY 4.0') },
  { secs: 6.5, linhas: [C7_CREDITOS[1]], nota: T('A lista inteira está em Créditos, na tela inicial.', 'The full list is under Credits, on the title screen.', 'La lista completa está en Créditos, en la pantalla inicial.') },
];
const COMECA = PAGINAS.map((_, i) => PAUSA_S + PAGINAS.slice(0, i).reduce((a, p) => a + p.secs + PAUSA_S, 0));
const ROLO_S = COMECA[PAGINAS.length - 1] + PAGINAS[PAGINAS.length - 1].secs + MURAL_S;

export default function FinalScreen({ id, fim }: { id: FimId; fim: () => void }) {
  useLang();
  const secreto = id === 'lancar';
  const [fase, setFase] = useState<Fase>('nada');
  const [sai, setSai] = useState(false);
  const janela = useRef<HTMLDivElement>(null);
  const [pag, setPag] = useState(-1);
  const tela = useRef<HTMLCanvasElement>(null);
  const fimRef = useRef(fim);
  fimRef.current = fim;
  const linha = useMemo(() => [...C7_PAREDE.frase, ...C7_FINS[id].marca], [id]);
  useEffect(() => {
    const ts: number[] = [];
    const em = (ms: number, f: () => void) => ts.push(window.setTimeout(f, ms));
    if (fase === 'nada') em(PRETO_S * 1000, () => setFase(secreto ? 'creditos' : 'cartao'));
    else if (fase === 'cartao') {
      const ms = cardMs(7, 'close') + 1500 + C7_FINS[id].marca.reduce((a, g) => a + wordMs(g), 0);
      som('veredito', ms / 1000); // (o som começa com o cartão, e já traz a música dos créditos)
      em(ms - 1600, () => setSai(true));
      em(ms, () => setFase('creditos'));
    } else if (fase === 'glifo') (som('glifo'), em(1200 + C7_ULTIMO.reduce((a, g) => a + wordMs(g), 0) + 4200, () => setFase('fim')));
    else if (fase === 'fim') (som('fim'), em(1400, () => fimRef.current()));
    return () => ts.forEach((x) => window.clearTimeout(x));
  }, [fase, id, secreto]);
  // os créditos: uma página de cada vez, riscada e levada como giz; o mural desenha-se ao lado, pelo quanto já passou
  useEffect(() => {
    if (fase !== 'creditos') return;
    const m = criaMural(tela.current!, id);
    som('rolo', ROLO_S);
    let raf = 0;
    let t = 0; // (segurar uma tecla apressa este relógio)
    let ant = performance.now();
    let depressa = false;
    const on = () => void (depressa = true);
    const off = () => void (depressa = false);
    const evs: [string, () => void][] = [['keydown', on], ['pointerdown', on], ['keyup', off], ['pointerup', off], ['pointercancel', off], ['blur', off]];
    for (const [e, f] of evs) window.addEventListener(e, f);
    const passo = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 14) / 14; // (aos degraus, como o resto do jogo)
    const anda = (agora: number) => {
      const dt = Math.min(0.5, (agora - ant) / 1000); // (num aparelho lento, as páginas continuam a par da música)
      ant = agora;
      const pad = navigator.getGamepads?.().some((g) => g?.buttons[0]?.pressed);
      t += dt * (depressa || pad ? 6 : 1);
      const i = COMECA.findIndex((c, k) => t >= c && t < c + PAGINAS[k].secs);
      setPag(i);
      const el = janela.current;
      if (el && i >= 0) {
        const u = t - COMECA[i];
        el.style.setProperty('--vem', `${passo(u / PAGINA_VEM) * 120}%`);
        el.style.setProperty('--vai', `${passo((u - PAGINAS[i].secs + PAGINA_VAI) / PAGINA_VAI) * 120 - 20}%`);
      }
      m.quadro(agora / 1000, Math.min(1, t / ROLO_S));
      if (t >= ROLO_S) return setFase(secreto ? 'fim' : 'glifo');
      raf = requestAnimationFrame(anda);
    };
    raf = requestAnimationFrame(anda);
    return () => {
      cancelAnimationFrame(raf);
      for (const [e, f] of evs) window.removeEventListener(e, f);
      m.solta();
    };
  }, [fase, id, secreto]);
  const atrasos = useMemo(() => {
    let at = 1200;
    return C7_ULTIMO.map((g) => ((at += wordMs(g)), at - wordMs(g)));
  }, []);
  const [vistos, setVistos] = useState(0);
  useEffect(() => {
    if (fase !== 'glifo') return;
    const ts = atrasos.map((d, k) => window.setTimeout(() => (som(`palavra${k}`), setVistos(k + 1)), d));
    return () => ts.forEach((x) => window.clearTimeout(x));
  }, [fase, atrasos]);
  return (
    <div className={`final-tela${secreto ? ' branco' : ''} f-${fase}`}>
      {fase === 'cartao' && <ChapterCard n={7} kind="close" linha={linha} out={sai} />}
      {fase === 'creditos' && (
        <>
          <canvas ref={tela} className="final-mural" />
          <div ref={janela} className="final-janela">
            {pag >= 0 && (
              <div key={pag} className="final-pag">
                {pag === 0 && <Logo />}
                {PAGINAS[pag].titulo && <h3>{tx(PAGINAS[pag].titulo!)}</h3>}
                {PAGINAS[pag].linhas.map((l, k) => (
                  <p key={k}>{typeof l === 'string' ? l : tx(l)}</p>
                ))}
                {PAGINAS[pag].nota && <small>{tx(PAGINAS[pag].nota!)}</small>}
              </div>
            )}
          </div>
        </>
      )}
      {fase === 'glifo' && (
        <div className="final-glifo">
          {C7_ULTIMO.map((g, k) => (
            <span key={g}>{k < vistos && <WordGlyph id={g} size={96} color="#dfe6e8" draw={PART_MS} />}</span>
          ))}
        </div>
      )}
    </div>
  );
}
