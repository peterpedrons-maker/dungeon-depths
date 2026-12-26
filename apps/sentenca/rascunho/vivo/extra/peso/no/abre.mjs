console.warn = () => {};
import { monta } from './casca.mjs';
export async function abre({ pacote, cel = false, ir, busca = '', config = {} }) {
  const W = monta({ cel, busca: `?cap6=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt${busca}`, config: { ...(cel ? { quality: 'media', shadows: 'baixas' } : { quality: 'alta', shadows: 'altas' }), ...config } });
  globalThis.__noCatchUp = true;
  const { createScene } = await import(pacote);
  createScene(W.canvas, {});
  for (let k = 0; k < 40; k++) { W.quadro(); await W.dorme(5); }
  return { W, M: globalThis.__mdd };
}
