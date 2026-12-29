import { useEffect, useState } from 'react';
import { useStore } from '../story/store';
import { configStore } from '../story/config';
import { quadros } from './quadros';

// (Pedro, 29/12) MOSTRAR FPS (Configurações → Gráficos): no canto da tela, quantos quadros o motor desenhou no último meio segundo
export function Fps() {
  const quer = useStore(configStore).showFps;
  const [v, setV] = useState<number | null>(null);
  useEffect(() => {
    if (!quer) return setV(null);
    let n = quadros.n;
    let t = performance.now();
    const id = window.setInterval(() => {
      const agora = performance.now();
      setV(Math.round(((quadros.n - n) * 1000) / (agora - t)));
      n = quadros.n;
      t = agora;
    }, 500);
    return () => window.clearInterval(id);
  }, [quer]);
  return quer && v !== null ? <div className="fps" aria-hidden="true">{`${v} FPS`}</div> : null;
}
