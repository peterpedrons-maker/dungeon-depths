import { createRoot } from 'react-dom/client';
import App from './App';
import { stats } from './story/stats';
import { players } from './story/players';
import { reports } from './story/relatorios';
import { Admin } from './ui/Admin';
import { Quebrou } from './ui/Quebrou';
import './index.css';
import './ui/frames.css';
import { forceFullscreen } from './fullscreen';
import { startGamepad } from './input/gamepad';

// ?admin=1: a TELA DE ADMINISTRADOR do Pedro (ui/Admin.tsx, DESIGN.md §108) no lugar do jogo; nada de motor, nada contado
const ADMIN = import.meta.env.MODE !== 'demo' && new URLSearchParams(location.search).has('admin'); // (na demo, §224, não existe: a condição por extenso, para o Vite a cortar no próprio arquivo)
createRoot(document.getElementById('root')!).render(ADMIN ? <Admin /> : <Quebrou onde="jogo"><App /></Quebrou>);
if (!ADMIN) {
  stats.view(); // abriu o jogo (as estatísticas do Pedro, DESIGN.md §107: só no jogo publicado)
  players.session(); // (e a linha deste aparelho no Supabase, §108)
  reports.start(); // (e os relatórios de erro automáticos, §148: só no jogo publicado)
  forceFullscreen(); // (§168) a tela cheia forçada: o próximo gesto a pede de novo se ela caiu
  startGamepad(); // (§222) o controle
}

// PWA: registra o service worker (só no build) e entrega a ele a lista do que já carregou,
// pra o jogo abrir offline mesmo na primeira visita.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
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
