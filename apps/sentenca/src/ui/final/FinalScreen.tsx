// O QUE VEM DEPOIS DO ÚLTIMO PLANO (docs/cap7/textos.md §5.6 e §8), por cima do jogo já parado: (1) um segundo de preto (branco, no secreto); (2) o cartão de fecho, com a linha e a palavra DELE
// (no secreto, não há: a frase não foi respondida); (3) os créditos, escritos a giz num mural daquele final, por onde a vista passeia (mural.ts, DESIGN.md §316); (4) o último glifo, «voce ler conf» (no secreto, não aparece);
// (5) a tela inicial. Segurar (Espaço, o dedo, o A do controle) apressa os créditos; nada os salta de uma vez.
import { useEffect, useMemo, useRef, useState } from 'react';
import { conquistas } from '../../story/conquistas';
import { T, tx, useLang, type Tx } from '../../i18n';
import { C7_CREDITOS, C7_FINS, C7_PAREDE, C7_ULTIMO, type FimId } from '../../story/c7textos';
import { cardMs } from '../../story/chapters';
import { PART_MS, wordMs } from '../../story/writing';
import { ABRE_S, finalStore, MURAL_S, PAUSA_S, PRETO_S } from '../../story/final';
import { ChapterCard } from '../ChapterCard';
import { WordGlyph } from '../Glyph';
import type { Linha } from './letreiro';
import { criaMural, type Pag } from './mural';
import './final.css';

type Fase = 'nada' | 'cartao' | 'creditos' | 'glifo' | 'fim';
// (Pedro, 27/12: sem o nome dele, só «Cinco Riscos», e a parte criativa toda dita: a ideia, a língua, a direção)
const CRIACAO = T('Ideia original, criação e direção', 'Original idea, creation and direction', 'Idea original, creación y dirección');
const CRIADO = [T('História', 'Story', 'Historia'), T('Mundo', 'World', 'Mundo'), T('Língua e glifos', 'Language and glyphs', 'Lengua y glifos'), T('Puzzles', 'Puzzles', 'Puzles')];
const PRIMEIROS = T('Quem jogou primeiro', 'First to play', 'Quienes jugaron primero');
const TESTADORES: string[] = []; // (vazio = a página não aparece)
const som = (k: string, v = 1) => finalStore.get()?.som?.(k, v); // (docs/cap7/som.md)
// AS PÁGINAS: só os nomes, poucos de cada vez, escritos a giz no próprio desenho (mural.ts). O que cada um fez está na lista inteira (Créditos, na tela inicial: Menus.tsx, CreditosLista)
interface Pagina { secs: number; titulo?: Tx; partes?: Tx[]; nomes?: string[]; fala?: Tx; nota?: Tx; jogo?: boolean }
const PAGINAS: Pagina[] = [
  { secs: 5, jogo: true, nota: C7_CREDITOS[0] },
  { secs: 6.4, titulo: CRIACAO, partes: CRIADO, nomes: ['Cinco Riscos'] },
  ...(TESTADORES.length ? [{ secs: 5, titulo: PRIMEIROS, nomes: TESTADORES }] : []),
  { secs: 4, titulo: T('Instrumentos', 'Instruments', 'Instrumentos'), nomes: ['FluidR3_GM', 'Frank Wen'], nota: T('CC BY 3.0', 'CC BY 3.0', 'CC BY 3.0') },
  { secs: 4.2, titulo: T('Gravações', 'Recordings', 'Grabaciones'), nomes: ['Kenney', 'Vehicle', 'rubberduck', 'Fantozzi', 'qubodup'] },
  { secs: 4, titulo: T('Gravações', 'Recordings', 'Grabaciones'), nomes: ['NenadSimic', 'LEGIT Audio', 'Tsorthan Grove', 'Independent.nu'] },
  { secs: 4, titulo: T('Modelos', 'Models', 'Modelos'), nomes: ['Amarveer', 'Kigha'], nota: T('Amarveer e Kigha: CC BY 4.0', 'Amarveer and Kigha: CC BY 4.0', 'Amarveer y Kigha: CC BY 4.0') },
  { secs: 4.4, titulo: T('Modelos', 'Models', 'Modelos'), nomes: ['Paul Wortmann', 'AnyRPG', 'Quaternius', 'Mixamo', 'Marco Antonio Meireles Carvalho'] },
  { secs: 5.8, fala: C7_CREDITOS[1], nota: T('A lista inteira está em Créditos, na tela inicial.', 'The full list is under Credits, on the title screen.', 'La lista completa está en Créditos, en la pantalla inicial.') },
];
const linhasDe = (p: Pagina): Linha[] => [
  ...(p.jogo ? [{ s: 'SENTENÇA', papel: 'jogo' } as const] : []), // i18n-ok (o nome do jogo)
  ...(p.titulo ? [{ s: tx(p.titulo), papel: 'titulo' } as const] : []),
  ...(p.partes ? [{ s: p.partes.map((x) => tx(x)), papel: 'titulo' } as const] : []),
  ...(p.nomes ? [{ s: p.nomes, papel: 'nome' } as const] : []),
  ...(p.fala ? [{ s: tx(p.fala), papel: 'fala' } as const] : []),
  ...(p.nota ? [{ s: tx(p.nota), papel: p.jogo ? 'titulo' : 'nota' } as const] : []),
];
const COMECA = PAGINAS.map((_, i) => ABRE_S + PAGINAS.slice(0, i).reduce((a, p) => a + p.secs + PAUSA_S, 0));
const PAGS: Pag[] = PAGINAS.map((p, i) => ({ ini: COMECA[i], fim: COMECA[i] + p.secs, linhas: () => linhasDe(p) }));
const ROLO_S = COMECA[PAGINAS.length - 1] + PAGINAS[PAGINAS.length - 1].secs + MURAL_S;
const lida = (l: Linha) => (typeof l.s === 'string' ? l.s : l.s.join(', '));

export default function FinalScreen({ id, fim }: { id: FimId; fim: () => void }) {
  useLang();
  const secreto = id === 'lancar';
  const [fase, setFase] = useState<Fase>('nada');
  const [sai, setSai] = useState(false);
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
  // os créditos: um relógio só (`t`), e o mural faz tudo por ele: a vista, quem anda, e os nomes que se escrevem e se apagam
  useEffect(() => {
    if (fase !== 'creditos') return;
    const m = criaMural(tela.current!, id, PAGS, ROLO_S);
    som('rolo', ROLO_S);
    let raf = 0;
    let t = 0; // (segurar uma tecla apressa este relógio)
    let ant = performance.now();
    let depressa = false;
    let corrido = 0; // quanto tempo andou depressa (s): acima de um toque, não «viu até a última linha»
    const on = () => void (depressa = true);
    const off = () => void (depressa = false);
    const evs: [string, () => void][] = [['keydown', on], ['pointerdown', on], ['keyup', off], ['pointerup', off], ['pointercancel', off], ['blur', off]];
    for (const [e, f] of evs) window.addEventListener(e, f);
    const anda = (agora: number) => {
      const dt = Math.min(0.5, (agora - ant) / 1000); // (num aparelho lento, as páginas continuam a par da música)
      ant = agora;
      const pad = navigator.getGamepads?.().some((g) => g?.buttons[0]?.pressed);
      t += dt * (depressa || pad ? 6 : 1);
      if (depressa || pad) corrido += dt;
      setPag(PAGS.findIndex((p) => t >= p.ini && t < p.fim));
      m.quadro(agora / 1000, Math.min(t, ROLO_S));
      if (t >= ROLO_S && corrido < 1.5) conquistas.fez('creditos');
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
        <canvas ref={tela} className="final-mural" role="img" aria-label={pag >= 0 ? linhasDe(PAGINAS[pag]).map(lida).join('. ') : ''} />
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
