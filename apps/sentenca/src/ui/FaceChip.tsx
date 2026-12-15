// A PLAQUINHA DA FACE (DESIGN.md §218, pedido do Pedro, 14/12): a face escolhida, sempre à vista e legível de relance, mesmo com o dado lá fora
// (o dado da mão só mostra a face de cima de lado, e some quando é arremessado). No PC, no canto de baixo à direita, perto da mão; no celular, em
// cima do botão GIRAR. Com o dado no mundo, a plaquinha menor ao lado é a face DELE (a que o DE NOVO repete): nada de dica, só o que o jogador
// já fez, à vista. Na troca, um destaque curto com a assinatura da face (a mesma do dado, faceflash.ts): o Fogo tremula em brasa, o Peso cai
// com um baque, o Eco pulsa duas vezes. A face selada só estremece (nada muda).
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../story/store';
import { dieFaceStore } from '../story/dieface';
import { diaryStore } from '../story/diary';
import { progressStore } from '../story/progress';
import { configStore } from '../story/config';
import { chipImage, haloImage } from './facechip';
import { FACES } from '../faces';
import type { CSSProperties } from 'react';

const S_MAIN = 26; // pixels de arte (x --kp na tela)
const S_OUT = 20;

// `call` (DESIGN.md §219): o tutorial guiado do Eco pede para girar até o DE NOVO: a plaquinha pulsa enquanto o passo está ativo
export function FaceChip({ where, call = false }: { where: 'pc' | 'touch'; call?: boolean }) {
  const st = useStore(dieFaceStore);
  useStore(diaryStore); // (a palavra de uma face foi vista: o glifo aparece)
  useStore(progressStore); // (uma face foi liberada)
  const cfg = useStore(configStore);
  // a troca que já tinha acontecido quando a plaquinha apareceu não se repete (ela some nos menus e nas cenas e volta)
  const seen = useRef(st.flash);
  const go = st.flash !== seen.current;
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
  return (
    <div className={`facechip ${where}${cfg.reduceMotion ? ' still' : ''}${cfg.reduceFlash ? ' calm' : ''}${call ? ' call' : ''}`} aria-hidden="true">
      {out > 0 && (
        <div key={`o${out}`} className={`fc-out${st.out ? '' : ' back'}`}>
          <img src={chipImage(out, S_OUT)} alt="" draggable={false} />
        </div>
      )}
      <div key={go ? st.flash : 'x'} className={`fc-main${go ? ` go k-${st.kind}` : ''}`} style={{ '--fcol': FACES[st.face - 1]?.color ?? '#fff' } as CSSProperties}>
        {go && st.kind !== 'nope' && <img className="fc-halo" src={haloImage(st.face, S_MAIN)} alt="" draggable={false} />}
        {go && st.kind === 'echo' && (
          <>
            <i className="fc-ring" />
            <i className="fc-ring r2" />
          </>
        )}
        <img className="fc-face" src={chipImage(st.face, S_MAIN)} alt="" draggable={false} />
      </div>
    </div>
  );
}
