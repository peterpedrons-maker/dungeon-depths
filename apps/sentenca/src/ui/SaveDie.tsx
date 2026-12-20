import { useEffect, useRef } from 'react';
import { dieRostoCanvas, type RostoLook } from '../scene/dietex';
import { FACES } from '../faces';
import { T, tx } from '../i18n';

// O DADO SALVANDO (pedido do Pedro, DESIGN.md §115): o mesmo dado em 2D da tela de carregamento (ui/loadart.ts, DESIGN.md §83), só a face da
// frente, chapada, com o rosto de afeição neutra. Enquanto o jogo salva, ele dá pulinhos (sempre quadrado) em cima de um sulco
// talhado, e a luz dourada corre pelo sulco da esquerda para a direita, como a frase da tela de carregamento enchendo; ele olha a ponta da luz e
// pisca no fim. Ao lado, «Salvando o jogo» (SaveBadge).
// Desenhado num canvas no tamanho de pixel do desenho (a face tem 64 px) e ampliado em pixels inteiros pelo CSS.

const S = 64; // a face
const D = S + 2; // com o contorno
export const SAVE_DIE_W = D + 16;
export const SAVE_DIE_H = D + 22;

type Look = 'reto' | 'luz' | 'pisca';
const LOOKS: Record<Look, RostoLook> = {
  reto: { ex: 0, ey: 0, by: 0, closed: false },
  luz: { ex: 3, ey: 2, by: 1, closed: false },
  pisca: { ex: 0, ey: 0, by: 0, closed: true },
};
const cache = new Map<Look, HTMLCanvasElement>();
// a face pronta (com o contorno escuro e o brilho do ouro e dos olhos somado), feita uma vez por olhar
function faceOf(look: Look): HTMLCanvasElement {
  const hit = cache.get(look);
  if (hit) return hit;
  const rc = dieRostoCanvas(3, FACES[2].color, false, 0, LOOKS[look]);
  const px = (c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
  const face = px(rc.face);
  const glow = px(rc.glow);
  const c = document.createElement('canvas');
  c.width = D;
  c.height = D;
  const g = c.getContext('2d')!;
  const img = g.createImageData(D, D);
  for (let y = 0; y < D; y++)
    for (let x = 0; x < D; x++) {
      const o = (y * D + x) * 4;
      img.data[o + 3] = 255;
      if (x === 0 || y === 0 || x === D - 1 || y === D - 1) {
        img.data[o] = 5;
        img.data[o + 1] = 4;
        img.data[o + 2] = 8;
        continue;
      }
      const i = ((y - 1) * S + (x - 1)) * 4;
      for (let k = 0; k < 3; k++) img.data[o + k] = Math.min(255, face[i + k] * 0.86 + glow[i + k] * 0.55);
    }
  g.putImageData(img, 0, 0);
  cache.set(look, c);
  return c;
}

// `period`: quanto dura uma volta (pulos + a luz enchendo); `scale`: pixels da tela por pixel do desenho
export function SaveDie({ scale = 1, period = 2.2, className }: { scale?: number; period?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    const t0 = performance.now();
    let raf = 0;
    const GX0 = 8;
    const GX1 = SAVE_DIE_W - 8;
    const GY = SAVE_DIE_H - 4;
    const frame = (now: number) => {
      const t = ((now - t0) / 1000) % period;
      const f = t / period; // 0..1 na volta
      g.clearRect(0, 0, cv.width, cv.height);
      // o sulco talhado: escuro por dentro, uma aresta clara embaixo; a luz dourada corre por ele
      g.fillStyle = '#0b0912';
      g.fillRect(GX0, GY, GX1 - GX0, 2);
      g.fillStyle = '#3a3440';
      g.fillRect(GX0, GY + 2, GX1 - GX0, 1);
      const fill = Math.min(1, f / 0.8);
      const head = GX0 + Math.round((GX1 - GX0) * fill);
      g.fillStyle = '#c98a2a';
      g.fillRect(GX0, GY, head - GX0, 2);
      if (fill < 1) {
        g.fillStyle = '#fff1b0'; // a ponta da luz, mais clara
        g.fillRect(head - 2, GY, 2, 2);
      } else {
        g.fillStyle = '#ffd36b';
        g.fillRect(GX0, GY, GX1 - GX0, 1);
      }
      // dois pulinhos por volta: no ar estica, ao pousar achata
      const hp = (f * 2) % 1;
      const air = Math.sin(Math.PI * Math.min(1, hp / 0.55));
      const hop = hp < 0.55 ? Math.round(air * 9) : 0;
      // (pedido do Pedro) sempre QUADRADO: nada de esticar no ar nem achatar ao pousar, que o deixavam com cara de retângulo
      const h = D;
      const w = D;
      const look: Look = f > 0.86 && f < 0.94 ? 'pisca' : fill < 1 ? 'luz' : 'reto';
      const x = Math.round(SAVE_DIE_W / 2 - w / 2);
      const y = GY - 3 - hop - h;
      // a sombra pontilhada embaixo (encolhe com o pulo)
      g.fillStyle = 'rgba(5, 4, 10, 0.75)';
      const sw = Math.round((w / 2 + 2) * (1 - hop / 24));
      for (let xx = -sw; xx <= sw; xx += 2) g.fillRect(Math.round(SAVE_DIE_W / 2) + xx, GY - 2, 1, 1);
      g.drawImage(faceOf(look), x, y, w, h);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [period]);
  return (
    <canvas
      ref={ref}
      className={className}
      width={SAVE_DIE_W}
      height={SAVE_DIE_H}
      style={{ width: Math.round(SAVE_DIE_W * scale), height: Math.round(SAVE_DIE_H * scale), imageRendering: scale < 1 ? 'auto' : 'pixelated', display: 'block' }}
      aria-hidden="true"
    />
  );
}

// o aviso inteiro: o dado salvando e, ao lado, «Salvando o jogo» na fonte do jogo (pedido do Pedro)
const SAVING = T('Salvando o jogo', 'Saving the game', 'Guardando el juego');
export function SaveBadge({ scale = 1 }: { scale?: number }) {
  return (
    <div className="savebadge" style={{ ['--s' as string]: scale }}>
      <SaveDie scale={scale} />
      <span>{tx(SAVING)}</span>
    </div>
  );
}
