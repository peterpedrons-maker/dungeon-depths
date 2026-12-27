// A PLAQUINHA DA FACE (DESIGN.md §218 e §318): a face escolhida, sempre à vista e legível de relance, mesmo com o dado lá fora (o dado da mão só
// mostra a face de cima de lado, e some quando é arremessado). No PC, no canto de baixo à direita, perto da mão; no celular, em cima do botão
// GIRAR. Pedido do Pedro (27/12), duas partes daqui (a terceira é o dado que muda de cor, engine/diehud.ts):
//  · a figura do que a face FAZ (faceicon.ts), com a moldura na cor dela;
//  · na TROCA, a FILEIRA: as faces que o jogador já tem se abrem para a esquerda, na ordem do giro, a escolhida grande e acesa e as outras
//    apagadas; pouco depois se recolhem e fica só a escolhida. A face ainda não liberada não aparece (nada anuncia o que vem).
// Com o dado no mundo, a plaquinha menor ao lado é a face DELE (a que o DE NOVO repete); na fileira aberta, um ponto em cima dela. O destaque da
// troca tem a assinatura da face (o Fogo tremula, o Peso cai com um baque, o Eco pulsa duas vezes). A face selada só estremece.
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../story/store';
import { dieFaceStore } from '../story/dieface';
import { progressStore } from '../story/progress';
import { configStore } from '../story/config';
import { CHIP, chipImage, haloImage } from './facechip';
import { FACES } from '../faces';
import type { CSSProperties } from 'react';

const FILA_MS = 1300; // quanto a fileira fica aberta depois da última troca
const GAP = 3; // (em --kp)

// `call` (DESIGN.md §219): o tutorial guiado do Eco pede para girar até o DE NOVO: a plaquinha pulsa enquanto o passo está ativo
export function FaceChip({ where, call = false }: { where: 'pc' | 'touch'; call?: boolean }) {
  const st = useStore(dieFaceStore);
  useStore(progressStore); // (uma face foi liberada)
  const cfg = useStore(configStore);
  // a troca que já tinha acontecido quando a plaquinha apareceu não se repete (ela some nos menus e nas cenas e volta)
  const seen = useRef(st.flash);
  const go = st.flash !== seen.current;
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (st.flash === seen.current || st.kind === 'nope') return;
    setOpen(true);
    const t = window.setTimeout(() => setOpen(false), FILA_MS);
    return () => window.clearTimeout(t);
  }, [st.flash, st.kind]);
  // a face lá fora: ao voltar para a mão, a plaquinha menor ainda desliza de volta para dentro da grande
  const [gone, setGone] = useState(0);
  const lastOut = useRef(st.out);
  useEffect(() => {
    if (lastOut.current && !st.out) {
      setGone(lastOut.current);
      const t = window.setTimeout(() => setGone(0), 320);
      lastOut.current = st.out;
      return () => window.clearTimeout(t);
    }
    lastOut.current = st.out;
    setGone(0);
  }, [st.out]);
  const out = st.out || gone;
  const mine = FACES.filter((f) => f.unlocked || f.n === st.face).map((f) => f.n);
  // a fileira: cada uma para a esquerda das que vêm depois dela (n pequenas, a grande se estiver entre elas, os vãos)
  const shift = (i: number) => {
    const after = mine.slice(i + 1);
    const big = after.includes(st.face) ? 1 : 0;
    return `calc(var(--fk) * ${-CHIP * big} + var(--kp) * ${-CHIP * (after.length - big) - GAP * after.length})`;
  };
  return (
    <div className={`facechip ${where}${open ? ' open' : ''}${cfg.reduceMotion ? ' still' : ''}${cfg.reduceFlash ? ' calm' : ''}${call ? ' call' : ''}`} aria-hidden="true">
      {out > 0 && (
        <div key={`o${out}`} className={`fc-out${st.out ? '' : ' back'}`}>
          <img src={chipImage(out, true)} alt="" draggable={false} />
        </div>
      )}
      {mine.map((n, i) => {
        const on = n === st.face;
        return (
          <div key={n} className={`fc-item${on ? ' on' : ''}`} style={{ '--fcol': FACES[n - 1]?.color ?? '#fff', transform: open ? `translateX(${shift(i)})` : 'none' } as CSSProperties}>
            {on ? (
              <div key={go ? st.flash : 'x'} className={`fc-main${go ? ` go k-${st.kind}` : ''}`}>
                {go && st.kind !== 'nope' && <img className="fc-halo" src={haloImage(n)} alt="" draggable={false} />}
                {go && st.kind === 'echo' && (
                  <>
                    <i className="fc-ring" />
                    <i className="fc-ring r2" />
                  </>
                )}
                <img className="fc-face" src={chipImage(n, true)} alt="" draggable={false} />
              </div>
            ) : (
              <img className="fc-off" src={chipImage(n, false)} alt="" draggable={false} />
            )}
            {st.out === n && <i className="fc-pip" />}
          </div>
        );
      })}
    </div>
  );
}
