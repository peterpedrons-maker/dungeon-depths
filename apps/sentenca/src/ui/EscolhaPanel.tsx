import { useEffect, useRef, useState } from 'react';
import { escolha, escolhaStore } from '../story/escolha';
import { useStore } from '../story/store';
import { T, tx, useLang } from '../i18n';
import { padRoute } from '../input/gamepad';
import { usePad } from './PadGlyph';
import { QuizKey } from './QuizPanel';

// A ESCOLHA NA PEDRA (story/escolha.ts): duas teclas grandes no rodapé. Mouse ou toque; teclas 1 e 2; no controle, o direcional e A.
export function EscolhaPanel({ onSound }: { onSound?: (name: 'uiblip', v?: number) => void }) {
  const e = useStore(escolhaStore);
  useLang();
  const onPad = usePad();
  const [foc, setFoc] = useState(0);
  const focRef = useRef(0);
  focRef.current = foc;
  const n = e?.opcoes.length ?? 0;
  const aberta = !!e && e.feita < 0;
  useEffect(() => {
    if (!aberta) return;
    setFoc(0);
    const faz = (i: number) => {
      onSound?.('uiblip', 1);
      escolha.faz(i);
    };
    const kd = (ev: KeyboardEvent) => {
      const i = Number(ev.key) - 1;
      if (!(i >= 0 && i < n) || ev.repeat) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      faz(i);
    };
    window.addEventListener('keydown', kd, true);
    const solta = padRoute.add({
      id: 'escolha',
      prio: 30,
      active: () => true,
      stickNav: true,
      button: (b, down) => {
        if (!down) return;
        if (b === 'left' || b === 'up') setFoc((f) => Math.max(0, f - 1));
        else if (b === 'right' || b === 'down') setFoc((f) => Math.min(n - 1, f + 1));
        else if (b === 'a') faz(focRef.current);
      },
    });
    return () => {
      window.removeEventListener('keydown', kd, true);
      solta();
    };
  }, [aberta, n, onSound]);
  if (!e) return null;
  return (
    <div className="quiz">
      <div className={`quiz-opts escolha${e.feita >= 0 ? ' answered' : ''}`} role="group" aria-label={tx(T('A escolha', 'The choice', 'La elección'))}>
        {e.opcoes.map((o, i) => (
          <QuizKey
            key={i}
            n={i}
            className={`${e.feita === i ? 'picked' : ''}${onPad && aberta && foc === i ? ' padfocus' : ''}`}
            disabled={!aberta}
            onPick={() => {
              if (!aberta) return;
              onSound?.('uiblip', 1);
              escolha.faz(i);
            }}
          >
            {!onPad && <i className="hint-pc">{i + 1}</i>}
            <span className="gt">
              {tx(o)}
              <i className="groove" aria-hidden="true" />
            </span>
          </QuizKey>
        ))}
      </div>
    </div>
  );
}
