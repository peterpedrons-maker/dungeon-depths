import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { tx, useLang } from '../i18n';
import { CARD_LINE, CARD_OUT, chapter } from '../story/chapters';
import { diaryStore } from '../story/diary';
import { glyphsOf } from '../story/lexicon';
import { PART_MS, scribbleFor, wordMs } from '../story/writing';
import { Glyph, WordGlyph } from './Glyph';

// O CARTÃO DE CAPÍTULO (DESIGN.md §122; docs/cap2/cena_entre_capitulos.md §5): o número do capítulo em glifo e o nome dele na fonte do jogo.
// DESDE §191 (pedido do Pedro) ele fica POR CIMA DA IMAGEM, como o nome de um lugar em Hollow Knight ou Dark Souls: a tela não escurece mais, só
// uma faixa escura e macia atrás das letras segura a leitura; o jogo continua por baixo (ele andando, a cor mudando) e o cartão some devagar
// quando o motor manda (`out`, pelo relógio do jogo; com a tela de fim da demonstração por cima ele fica). O de ABERTURA é maior (o capítulo novo,
// no meio da descida). No cartão de FECHO, embaixo, a linha da acusação a GIZ DE VERDADE (o traço frio,
// tremido e falhado, sem brilho: o giz é boato, §111), escrita traço a traço, sem mão nenhuma à vista, e, embaixo de cada símbolo, a anotação
// dele a lápis, se houver (como a Cópia do caderno, §101: o capítulo lido do jeito que ele lê; o caderno nunca corrige, o cartão também não).
// O cartão está fora do mundo: não manda nada ao caderno.
const CHALK = '#dfe6e8'; // o branco frio do giz (o do mundo, `chalk` em makeInscription)

// `linha`: a linha do fecho dita por quem chama (o fim do jogo: a sentença com a palavra que o jogador escreveu)
export function ChapterCard({ n, kind, out, stay, linha, onSound }: { n: number; kind: 'close' | 'open'; out?: boolean; stay?: boolean; linha?: string[]; onSound?: (name: 'write', v?: number) => void }) {
  useLang();
  const c0 = chapter(n);
  const c = useMemo(() => (c0 && linha ? { ...c0, line: linha } : c0), [c0, linha]);
  const [step, setStep] = useState(0); // 0 a faixa entrando, 1 número e nome, 2 a linha sendo escrita
  useEffect(() => {
    const a = window.setTimeout(() => setStep(1), 250);
    const b = window.setTimeout(() => setStep(2), CARD_LINE);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);
  // a anotação de cada símbolo, como está no caderno (a 1ª linha; nada se ele não anotou)
  const notes = useMemo(() => {
    const all = diaryStore.get().notes;
    return (c?.line ?? []).map((id) => (all[id] ?? '').split('\n')[0].trim());
  }, [c]);
  // o atraso de cada palavra (uma depois da outra, como nas falas): cada uma só entra (e começa a se escrever) na hora dela
  const delays = useMemo(() => {
    let at = 0;
    return (c?.line ?? []).map((id) => {
      const d = at;
      at += wordMs(id);
      return d;
    });
  }, [c]);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (step !== 2 || kind !== 'close' || !c) return;
    // o giz riscando enquanto a linha se escreve
    scribbleFor(
      c.line.reduce((a, id) => a + wordMs(id), 0),
      onSound,
    );
    const ts = delays.map((d, k) => window.setTimeout(() => setShown(k + 1), d));
    return () => ts.forEach((x) => window.clearTimeout(x));
    // (onSound fora das dependências: o cartão escreve uma vez só)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, kind, c, delays]);
  if (!c) return null;
  return (
    <div className={`chcard ${kind}${out ? ' out' : ''}${stay ? ' fim' : ''}`} style={{ '--chout': `${CARD_OUT}ms` } as CSSProperties}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        {/* o giz: borda roída e falhas, como o traço do giz no mundo */}
        <filter id="chalk-rough" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feComponentTransfer in="n" result="holes">
            <feFuncA type="discrete" tableValues="1 1 1 0.35 1 1 0.2 1" />
          </feComponentTransfer>
          <feComposite in="d" in2="holes" operator="in" />
        </filter>
      </svg>
      {/* a faixa escura e macia atrás das letras (a leitura sobre a imagem): já tem o tamanho do cartão inteiro desde o começo */}
      <div className="chcard-band">
        <div className={`chcard-head${step >= 1 ? ' on' : ''}`}>
          <div className="chcard-num">
            {c.num.flatMap(glyphsOf).map((g, k) => (
              <Glyph key={k} g={g} size={kind === 'open' ? 104 : 84} color="#e9c46a" />
            ))}
          </div>
          <div className="chcard-title">{tx(c.title)}</div>
        </div>
        {kind === 'close' && (
          <div className="chcard-line">
            {c.line.map((id, k) => (
              <div key={k} className="chcard-word">
                <span className="chcard-chalk">{step >= 2 && k < shown && <WordGlyph id={id} size={64} color={CHALK} draw={PART_MS} />}</span>
                {/* (a anotação entra quando a palavra acaba de se escrever; antes, só guarda o lugar) */}
                {step >= 2 && k < shown ? (
                  <span className="chcard-note" style={{ animationDelay: `${wordMs(id)}ms` }}>
                    {notes[k]}
                  </span>
                ) : (
                  <span className="chcard-note off">{notes[k]}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
