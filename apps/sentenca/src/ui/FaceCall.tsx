// O SÍMBOLO DA TROCA (DESIGN.md §218, pedido do Pedro, 14/12): a cada troca de face, o glifo da face nova aparece grande, centralizado na parte
// de baixo da tela (acima do lugar da caixa de conversa e do aviso de ação), com o dado na mão ou lá fora: entra rápido, fica ~0,8 s e some.
// Uma troca seguida o substitui na hora (a chave muda, a animação recomeça). A face selada não chama nada (a plaquinha do canto só estremece).
// Aparece onde a plaquinha aparece (o App decide); a troca que já tinha acontecido quando ele montou não se repete.
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../story/store';
import { dieFaceStore } from '../story/dieface';
import { configStore } from '../story/config';
import { glyphImage, glowImage } from './facechip';

const S = 26; // o mesmo quadro da plaquinha: o mesmo glifo, pixel a pixel, só maior
const LIFE = 1150; // ms (a animação de CSS dura 1,1 s)

export function FaceCall({ lift }: { lift?: boolean }) {
  const st = useStore(dieFaceStore);
  const cfg = useStore(configStore);
  const seen = useRef(st.flash);
  const [show, setShow] = useState<{ n: number; face: number; kind: string } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (st.flash === seen.current) return;
    seen.current = st.flash;
    if (st.kind === 'nope') return; // (a face selada: nada muda, nada se anuncia; um símbolo que estava na tela continua o seu tempo)
    setShow({ n: st.flash, face: st.face, kind: st.kind });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShow(null), LIFE);
  }, [st.flash, st.kind, st.face]);
  if (!show) return null;
  return (
    <div
      key={show.n}
      className={`facecall k-${show.kind}${lift ? ' lift' : ''}${cfg.reduceMotion ? ' still' : ''}${cfg.reduceFlash ? ' calm' : ''}`}
      aria-hidden="true"
    >
      <img className="fcl-glow" src={glowImage(show.face, S)} alt="" draggable={false} />
      <img className="fcl-glyph" src={glyphImage(show.face, S)} alt="" draggable={false} />
    </div>
  );
}
