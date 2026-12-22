import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IDK, optLabel, quiz, quizStore } from '../story/quiz';
import { useStore } from '../story/store';
import { WordGlyph } from './Glyph';
import { useUiScale } from './scale';
import { T, tx, useLang } from '../i18n';
import { useSlab } from './uikit';
import { padRoute } from '../input/gamepad';
import { usePad } from './PadGlyph';

// A PERGUNTA DO DADO: o glifo grande ao lado do dado (escrito traço a traço) e, embaixo, as 5 opções em português
// (4 significados embaralhados + "não sei"). No PC: clique ou teclas 1 a 5. Quem diz se acertou é o DADO, não este painel.
export function QuizPanel({ onSound }: { onSound?: (name: 'uiblip', v?: number) => void }) {
  const q = useStore(quizStore);
  useLang();
  const k = useUiScale();
  const asking = q?.phase === 'ask';

  // (DESIGN.md §222) com o CONTROLE: o direcional (ou o analógico) escolhe a resposta, com o mesmo realce do mouse por cima; A responde
  const onPad = usePad();
  const [foc, setFoc] = useState(0);
  const focRef = useRef(0);
  focRef.current = foc;
  const n = q?.options.length ?? 0;
  useEffect(() => {
    if (!asking) return;
    setFoc(0);
    return padRoute.add({
      id: 'quiz',
      prio: 30,
      active: () => true,
      stickNav: true,
      button: (b, down) => {
        if (!down) return;
        if (b === 'left' || b === 'up') setFoc((f) => Math.max(0, f - 1));
        else if (b === 'right' || b === 'down') setFoc((f) => Math.min(n - 1, f + 1));
        else if (b === 'a') {
          onSound?.('uiblip', 1);
          quiz.answer(focRef.current);
        }
      },
    });
  }, [asking, n, onSound]);
  useEffect(() => {
    if (!asking) return;
    const kd = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (!(n >= 1 && n <= 5) || e.repeat) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      onSound?.('uiblip', 1);
      quiz.answer(n - 1);
    };
    window.addEventListener('keydown', kd, true);
    return () => window.removeEventListener('keydown', kd, true);
  }, [asking, onSound]);

  if (!q) return null;
  const ok = q.result === 'ok';
  return (
    <div className="quiz">
      {/* o glifo perguntado; se o jogador acertou, só a marca CONFIRMADO, brilhando */}
      <GlyphPlate key={ok ? 'ok' : 'q'} className={`quiz-glyph${ok ? ' ok' : ''}${q.result === 'bad' ? ' gone' : ''}`}>
        <WordGlyph id={ok ? 'conf' : q.def.word} size={Math.round(84 * k)} color={ok ? '#ffe9a8' : '#f2e6c9'} draw={ok ? 500 : 1150} />
      </GlyphPlate>
      {q.phase !== 'glyph' && (
        <div className={`quiz-opts${q.phase === 'done' ? ' answered' : ''}`} role="group" aria-label={tx(T('O que este símbolo quer dizer?', 'What does this symbol mean?', '¿Qué quiere decir este símbolo?'))}>
          {q.options.map((label, i) => (
            <QuizKey
              key={label}
              n={i}
              className={`${label === IDK ? 'idk' : ''}${q.picked === i ? ' picked' : ''}${onPad && asking && foc === i ? ' padfocus' : ''}`}
              disabled={!asking}
              onPick={() => {
                if (!asking) return;
                onSound?.('uiblip', 1);
                quiz.answer(i);
              }}
            >
              {!onPad && <i className="hint-pc">{i + 1}</i>}
              <span className="gt">
                {optLabel(label)}
                <i className="groove" aria-hidden="true" />
              </span>
            </QuizKey>
          ))}
        </div>
      )}
    </div>
  );
}

// (DESIGN.md §221) a plaquinha de pedra do glifo perguntado e as 5 teclas de pedra (as mesmas teclas pintadas dos menus; "não sei" é a lisa)
function GlyphPlate({ className, children }: { className: string; children: ReactNode }) {
  const paint = useSlab<HTMLDivElement>('plate', 'pergunta');
  return (
    <div ref={paint} className={className} aria-hidden="true">
      {children}
    </div>
  );
}
export function QuizKey({ n, className, disabled, onPick, children }: { n: number; className: string; disabled: boolean; onPick: () => void; children: ReactNode }) {
  const paint = useSlab<HTMLButtonElement>('key', `pergunta-${n}`);
  return (
    <button
      ref={paint}
      className={className}
      disabled={disabled}
      onPointerDown={(e) => {
        e.preventDefault();
        onPick();
      }}
    >
      {children}
    </button>
  );
}
