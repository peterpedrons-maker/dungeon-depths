import { useEffect, useRef, useState } from 'react';
import { T, tx } from '../i18n';
import { SaveBadge } from './SaveDie';

// O AVISO DE SALVAMENTO AUTOMÁTICO (pedido do Pedro, DESIGN.md §115), como nos outros jogos: ao abrir o jogo, uma vez por sessão, depois da
// abertura da editora e antes da tela inicial, quando o jogo já está pronto por trás. O escuro, o dado 2D salvando (o mesmo do canto da tela) e
// duas linhas. Fica 4,5 s na tela (contando só os quadros desenhados); depois de um instante, um toque, clique ou tecla pula.
const L1 = T('Este jogo salva sozinho.', 'This game saves automatically.', 'Este juego se guarda solo.');
const L2 = T(
  'Quando este dado aparecer no canto da tela, o jogo está salvando. Não feche o jogo nessa hora.',
  "When this die appears in the corner of the screen, the game is saving. Don't close the game while it's there.",
  'Cuando este dado aparezca en la esquina de la pantalla, el juego se está guardando. No cierres el juego en ese momento.',
);

export function AutosaveNotice({ onDone }: { onDone: () => void }) {
  const [out, setOut] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const t0 = useRef(performance.now());
  const leave = () => setOut(true);
  useEffect(() => {
    // o tempo conta só os quadros desenhados (um engasgo do carregamento não come o aviso): 4,5 s na tela
    let shown = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      shown += Math.min(0.05, (now - last) / 1000);
      last = now;
      if (shown >= 4.5) leave();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && e.repeat) return;
      if (performance.now() - t0.current > 800) leave();
    };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
    };
  }, []);
  useEffect(() => {
    if (!out) return;
    const t = window.setTimeout(() => doneRef.current(), 450);
    return () => window.clearTimeout(t);
  }, [out]);
  // (Pedro, 20/12) no celular, o dado do aviso no tamanho de 1 (o de 2 tomava quase metade da tela deitada)
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const scale = typeof window !== 'undefined' && window.innerHeight >= (coarse ? 640 : 380) ? 2 : 1;
  return (
    <div className={`autosave${out ? ' out' : ''}`} role="status">
      <SaveBadge scale={scale} />
      <b>{tx(L1)}</b>
      <span>{tx(L2)}</span>
    </div>
  );
}
