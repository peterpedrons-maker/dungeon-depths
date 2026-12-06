// O DIRECIONAL DO CELULAR: um círculo no canto de baixo à esquerda; arrastar o pino anda na direção da tela, até a borda corre.
import { useRef, useState } from 'react';
import { entrada } from '../cena/entrada';

const RAIO = 50; // px que o pino anda até a borda

export function Direcional() {
  const base = useRef<HTMLDivElement>(null);
  const dedo = useRef<number | null>(null);
  const [pino, setPino] = useState({ x: 0, y: 0 });
  const mover = (cx: number, cy: number) => {
    const r = base.current!.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const l = Math.hypot(dx, dy);
    if (l > RAIO) (dx *= RAIO / l), (dy *= RAIO / l);
    setPino({ x: dx, y: dy });
    entrada.toque.x = dx / RAIO;
    entrada.toque.y = -dy / RAIO;
  };
  const soltar = () => {
    dedo.current = null;
    setPino({ x: 0, y: 0 });
    entrada.toque.x = entrada.toque.y = 0;
  };
  return (
    <div
      className="dir"
      ref={base}
      onPointerDown={(e) => {
        dedo.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        mover(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => e.pointerId === dedo.current && mover(e.clientX, e.clientY)}
      onPointerUp={(e) => e.pointerId === dedo.current && soltar()}
      onPointerCancel={soltar}
    >
      <div className="pino" style={{ transform: `translate(${pino.x}px, ${pino.y}px)` }} />
    </div>
  );
}
