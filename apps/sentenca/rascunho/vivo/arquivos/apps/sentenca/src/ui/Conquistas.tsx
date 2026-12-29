import { useEffect, useRef, useState } from 'react';
import { conquistas, conquistasStore } from '../story/conquistas';
import { CONQUISTAS, type Conquista } from '../story/conquistasTexto';
import { configStore } from '../story/config';
import { useStore } from '../story/store';
import { T, tx, useLang } from '../i18n';
import { Heading, Plaque, useBoard, useMenuKeys, useScrollCue, type UiSound } from './Menus';
import { Plate } from './Plate';
import { useSlab } from './uikit';

// A LISTA DE CONQUISTAS (pedido do Pedro, 28/12: «ele vê lá a quantidade de segredos que tem, e fica procurando»), na tela inicial e na pausa: a grade
// dos 39 ícones, os por ganhar em pedra cinza, e embaixo o nome, o que se faz e quanto falta da escolhida. As OCULTAS ainda não ganhas vão todas
// juntas para o fim, sem ordem que diga nada (docs/CONQUISTAS.md, regra 2: nada conta quantos finais há).
const A = {
  titulo: T('Conquistas', 'Achievements', 'Logros'),
  de: T('de', 'of', 'de'),
  oculta: T('Oculta', 'Hidden', 'Oculto'),
  ocultaTx: T('Só se mostra depois de achada.', 'It only shows once you find it.', 'Solo se muestra cuando lo encuentras.'),
  ganha: T('Desbloqueada em', 'Unlocked on', 'Desbloqueado el'),
  nova: T('Conquista desbloqueada', 'Achievement unlocked', 'Logro desbloqueado'),
  voltar: T('Voltar', 'Back', 'Volver'),
};

// um ícone da folha (public/conquistas.png, de tools/conquistas_icones.mjs): 10 por linha, a casa 0 é a oculta, as 4 linhas de baixo são as por ganhar
function Icone({ n, ganha, className = '' }: { n: number; ganha: boolean; className?: string }) {
  const [c, l] = [n % 10, Math.floor(n / 10) + (ganha ? 0 : 4)];
  return <i className={`cq-ico ${className}`} aria-hidden="true" style={{ backgroundPosition: `${(c / 9) * 100}% ${(l / 7) * 100}%` }} />;
}
const num = (c: Conquista) => Number(c.id.slice(1));

export function ConquistasLista({ onBack, snd }: { onBack: () => void; snd: UiSound }) {
  const lang = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'conquistas', ref);
  const laje = useSlab<HTMLDivElement>('recess', 'laje-conquistas');
  const { ganhas } = useStore(conquistasStore);
  useMenuKeys(true, ref, onBack, snd);
  useScrollCue(ref);
  const tem = (c: Conquista) => !!ganhas[c.id];
  const lista = [...CONQUISTAS.filter((c) => tem(c) || !c.oculta), ...CONQUISTAS.filter((c) => !tem(c) && c.oculta)];
  const [sel, setSel] = useState(0);
  const c = lista[Math.min(sel, lista.length - 1)];
  const [ok, segredo] = [tem(c), !tem(c) && c.oculta];
  const p = ok ? null : conquistas.progresso(c.id);
  const n = CONQUISTAS.filter(tem).length;
  return (
    <div className="mnu-veil">
      <div ref={board} className="board board-w cq">
        <Heading name="conquistas">
          {tx(A.titulo)}
          <span className="cq-n">
            {n} {tx(A.de)} {CONQUISTAS.length}
          </span>
        </Heading>
        <div ref={laje} className="opts-wrap">
          <div className="opts">
            <div className="cq-grade" data-grid>
              {lista.map((q, i) => {
                const g = tem(q);
                const s = !g && q.oculta;
                return (
                  <button
                    key={q.id}
                    data-nav
                    className={`cq-casa${i === sel ? ' on' : ''}`}
                    aria-label={s ? tx(A.oculta) : tx(q.nome)}
                    onFocus={() => setSel(i)}
                    onMouseEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
                    onClick={() => setSel(i)}
                  >
                    <Icone n={s ? 0 : num(q)} ganha={g} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="cq-det" aria-live="polite">
          <Icone n={segredo ? 0 : num(c)} ganha={ok} className="grande" />
          <div>
            <b className={ok ? 'ok' : ''}>{segredo ? tx(A.oculta) : tx(c.nome)}</b>
            <p>{segredo ? tx(A.ocultaTx) : tx(c.texto)}</p>
            {ok && (
              <small>
                {tx(A.ganha)} {new Date(ganhas[c.id]).toLocaleDateString(lang === 'pt' ? 'pt-BR' : lang)}
              </small>
            )}
            {p && (
              <small className="cq-barra">
                <i style={{ '--t': p[1] ? p[0] / p[1] : 0 } as React.CSSProperties} />
                {p[0]} {tx(A.de)} {p[1]}
              </small>
            )}
          </div>
        </div>
        <div className="row-btns">
          <Plaque onClick={onBack} snd={snd} k="voltar">
            {tx(A.voltar)}
          </Plaque>
        </div>
      </div>
    </div>
  );
}

// O AVISO no canto, uma de cada vez, só num momento calmo (`calmo`, App.tsx). Desligado nas configurações, a fila esvazia em silêncio
export function ConquistaAviso({ calmo, onSound }: { calmo: boolean; onSound: () => void }) {
  useLang();
  const { avisar } = useStore(conquistasStore);
  const quer = useStore(configStore).achNotice;
  const [id, setId] = useState<string | null>(null);
  const som = useRef(onSound);
  som.current = onSound;
  const prox = avisar[0];
  useEffect(() => {
    if (id || !prox) return;
    if (!quer) return conquistas.avisada(prox);
    if (!calmo) return;
    const t = window.setTimeout(() => {
      setId(prox);
      som.current();
      conquistas.avisada(prox);
    }, 900); // (não em cima do instante em que se ganha)
    return () => window.clearTimeout(t);
  }, [id, prox, quer, calmo]);
  useEffect(() => {
    if (!id) return;
    const t = window.setTimeout(() => setId(null), 4600);
    return () => window.clearTimeout(t);
  }, [id]);
  const c = CONQUISTAS.find((q) => q.id === id);
  if (!c) return null;
  return (
    <Plate key={c.id} name="conquista" className={`cq-aviso${calmo ? '' : ' some'}`}>
      <Icone n={num(c)} ganha />
      <span>
        <small>{tx(A.nova)}</small>
        <b>{tx(c.nome)}</b>
      </span>
    </Plate>
  );
}
