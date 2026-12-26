// O QUE VEM DEPOIS DO ÚLTIMO PLANO (docs/cap7/textos.md §5.6 e §8), por cima do jogo já parado: (1) 2 s de preto (branco, no secreto); (2) o cartão de fecho, com a linha e a palavra DELE
// (no secreto, não há: a frase não foi respondida); (3) os créditos, a subir por cima de um mural a giz daquele final; (4) o último glifo, «voce ler conf» (no secreto, não aparece);
// (5) a tela inicial. Segurar (Espaço, o dedo, o A do controle) apressa os créditos; nada os salta de uma vez.
import { useEffect, useMemo, useRef, useState } from 'react';
import { T, tx, useLang } from '../../i18n';
import { C7_CREDITOS, C7_FINS, C7_PAREDE, C7_ULTIMO, type FimId } from '../../story/c7textos';
import { cardMs } from '../../story/chapters';
import { PART_MS, wordMs } from '../../story/writing';
import { finalStore } from '../../story/final';
import { ChapterCard } from '../ChapterCard';
import { WordGlyph } from '../Glyph';
import { CreditosLista, Logo } from '../Menus';
import { criaMural } from './mural';
import './final.css';

type Fase = 'nada' | 'cartao' | 'creditos' | 'glifo' | 'fim';
const CRIACAO = T('Criação e direção', 'Created and directed by', 'Creación y dirección');
const AUTOR = ''; // (o nome que o Pedro quiser; vazio = a linha não aparece)
const PRIMEIROS = T('Quem jogou primeiro', 'First to play', 'Quienes jugaron primero');
const TESTADORES: string[] = []; // (idem)
const som = (k: string, v = 1) => finalStore.get()?.som?.(k, v); // (docs/cap7/som.md)
const VEL = 22; // px de interface por segundo, a subir (segurar uma tecla acelera)
const DURA = [90, 106]; // e, em segundos, o mínimo e o máximo que eles duram: o texto tem outra altura em cada tela, e a música acaba com eles (docs/cap7/som.md)

export default function FinalScreen({ id, fim }: { id: FimId; fim: () => void }) {
  useLang();
  const secreto = id === 'lancar';
  const [fase, setFase] = useState<Fase>('nada');
  const [sai, setSai] = useState(false);
  const rolo = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const fimRef = useRef(fim);
  fimRef.current = fim;
  const linha = useMemo(() => [...C7_PAREDE.frase, ...C7_FINS[id].marca], [id]);
  useEffect(() => {
    const ts: number[] = [];
    const em = (ms: number, f: () => void) => ts.push(window.setTimeout(f, ms));
    if (fase === 'nada') em(2000, () => setFase(secreto ? 'creditos' : 'cartao'));
    else if (fase === 'cartao') {
      const ms = cardMs(7, 'close') + 1500 + C7_FINS[id].marca.reduce((a, g) => a + wordMs(g), 0);
      em(ms - 1600, () => setSai(true));
      em(ms, () => setFase('creditos'));
    } else if (fase === 'glifo') (som('glifo'), em(1200 + C7_ULTIMO.reduce((a, g) => a + wordMs(g), 0) + 4200, () => setFase('fim')));
    else if (fase === 'fim') (som('fim'), em(1400, () => fimRef.current()));
    return () => ts.forEach((x) => window.clearTimeout(x));
  }, [fase, id, secreto]);
  // os créditos: sobem ao passo deles, e o mural desenha-se ao lado, pelo quanto já subiu
  useEffect(() => {
    if (fase !== 'creditos') return;
    const el = rolo.current!;
    const m = criaMural(tela.current!, id);
    const altura = () => innerHeight + el.offsetHeight;
    const secs = Math.min(DURA[1], Math.max(DURA[0], altura() / (VEL * (parseFloat(getComputedStyle(el).getPropertyValue('--ui')) || 1))));
    som('rolo', secs);
    let raf = 0;
    let y = 0;
    let ant = performance.now();
    let depressa = false;
    const on = () => void (depressa = true);
    const off = () => void (depressa = false);
    const evs: [string, () => void][] = [['keydown', on], ['pointerdown', on], ['keyup', off], ['pointerup', off], ['pointercancel', off], ['blur', off]];
    for (const [e, f] of evs) window.addEventListener(e, f);
    const anda = (agora: number) => {
      const dt = Math.min(0.1, (agora - ant) / 1000);
      ant = agora;
      const pad = navigator.getGamepads?.().some((g) => g?.buttons[0]?.pressed);
      const total = altura();
      y += ((dt * total) / secs) * (depressa || pad ? 6 : 1);
      el.style.transform = `translateY(${-y}px)`;
      m.quadro(agora / 1000, Math.min(1, y / total));
      if (y >= total) return setFase(secreto ? 'fim' : 'glifo');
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
          <div className="final-janela">
            <div ref={rolo} className="roll-txt final-rolo">
              <Logo />
              <p>{tx(C7_CREDITOS[0])}</p>
              {AUTOR && (
                <>
                  <h3>{tx(CRIACAO)}</h3>
                  <p>{AUTOR}</p>
                </>
              )}
              {TESTADORES.length > 0 && (
                <>
                  <h3>{tx(PRIMEIROS)}</h3>
                  {TESTADORES.map((n) => (
                    <p key={n}>{n}</p>
                  ))}
                </>
              )}
              <CreditosLista />
              <p className="final-obrigado">{tx(C7_CREDITOS[1])}</p>
            </div>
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
