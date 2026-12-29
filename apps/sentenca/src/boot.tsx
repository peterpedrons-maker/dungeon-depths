import { STEAM } from './instalado';
import { createRoot } from 'react-dom/client';
import App from './App';
import { limpaAntigos } from './story/avisos';
import { Quebrou } from './ui/Quebrou';
import './index.css';
import './ui/frames.css';
import { forceFullscreen } from './fullscreen';
import { startGamepad } from './input/gamepad';

limpaAntigos();
createRoot(document.getElementById('root')!).render(<Quebrou onde="jogo"><App /></Quebrou>);
forceFullscreen(); // (§168) a tela cheia forçada: o próximo gesto a pede de novo se ela caiu
startGamepad(); // (§222) o controle

// PWA: registra o service worker (só no build) e entrega a ele a lista do que já carregou,
// pra o jogo abrir offline mesmo na primeira visita.
if ('serviceWorker' in navigator && import.meta.env.PROD && !STEAM) {
  // (§168: este arquivo é importado pela entrada depois que a página já pode ter terminado de carregar: o `load` pode já ter passado)
  const registerSw = () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        const urls = [location.href, ...performance.getEntriesByType('resource').map((e) => e.name)];
        reg.active?.postMessage({ type: 'cache', urls });
      })
      .catch(() => {});
  };
  if (document.readyState === 'complete') registerSw();
  else window.addEventListener('load', registerSw);
}
