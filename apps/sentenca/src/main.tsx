// A ENTRADA (DESIGN.md §168). No navegador (não no app instalado), a página de cima é só uma MOLDURA com o jogo num iframe que ocupa tudo:
// o jogo recarrega a página para começar e continuar (save.ts `play`), e recarregar a página de cima tiraria a tela cheia; recarregando só o
// iframe, ela fica (src/fullscreen.ts). Sem moldura: dentro do iframe, no app instalado, no ?bench=1, nos testes automáticos e
// onde não há tela cheia (iPhone).
import { DEMO } from './demo';
import { installCapture } from './install';
import { salvosEmArquivo, STEAM } from './instalado';

// (A VERSÃO DEMO, DESIGN.md §224) o salvamento da demo num espaço próprio do aparelho: toda chave do localStorage ganha o prefixo `demo:`
// (os espaços, o caderno, as configurações...), para não misturar com o jogo completo de quem tiver os dois no mesmo endereço. Antes de
// qualquer outro arquivo do jogo ler o armazenamento (a entrada só carrega o resto depois daqui).
if (DEMO) {
  try {
    const ls = window.localStorage;
    const P = Storage.prototype;
    const { getItem, setItem, removeItem } = P;
    const k = (s: Storage, key: string) => (s === ls ? `demo:${key}` : key);
    P.getItem = function (this: Storage, key: string) {
      return getItem.call(this, k(this, String(key)));
    };
    P.setItem = function (this: Storage, key: string, v: string) {
      setItem.call(this, k(this, String(key)), v);
    };
    P.removeItem = function (this: Storage, key: string) {
      removeItem.call(this, k(this, String(key)));
    };
  } catch {
    /* sem armazenamento: o jogo segue sem salvar */
  }
}

// (docs/STEAM.md §3) o jogo instalado: os salvos num arquivo do computador
if (STEAM) salvosEmArquivo();

// (DESIGN.md §226) o convite para instalar: o evento do navegador chega à página de CIMA (a moldura), às vezes antes de o jogo carregar
if (!STEAM) installCapture();

const q = new URLSearchParams(location.search);
const d = document as Document & { webkitFullscreenEnabled?: boolean };
const shell =
  !STEAM &&
  window.top === window.self &&
  !q.has('bench') &&
  !q.has('semmoldura') &&
  !navigator.webdriver &&
  !!(d.fullscreenEnabled || d.webkitFullscreenEnabled) &&
  !matchMedia('(display-mode: standalone)').matches &&
  !matchMedia('(display-mode: fullscreen)').matches;

if (shell) {
  const f = document.createElement('iframe');
  f.src = location.href;
  f.title = document.title;
  f.allow = 'fullscreen; autoplay; screen-wake-lock; gamepad'; // (gamepad: o controle, DESIGN.md §222)
  f.setAttribute('allowfullscreen', '');
  f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;display:block;background:#000';
  document.documentElement.style.cssText = 'background:#000;overflow:hidden';
  document.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
  document.getElementById('root')?.remove();
  document.body.appendChild(f);
  // o teclado vai para o jogo (sem precisar clicar antes)
  const focus = () => f.contentWindow?.focus();
  f.addEventListener('load', focus);
  window.addEventListener('focus', focus);
  // (o service worker continua registrado pelo jogo dentro do iframe: mesma página, mesmo endereço)
} else {
  void import('./boot');
}
