// A ENTRADA (DESIGN.md §168). No navegador (não no app instalado), a página de cima é só uma MOLDURA com o jogo num iframe que ocupa tudo:
// o jogo recarrega a página para começar e continuar (save.ts `play`), e recarregar a página de cima tiraria a tela cheia; recarregando só o
// iframe, ela fica (src/fullscreen.ts). Sem moldura: dentro do iframe, no app instalado, no ?admin=1, no ?bench=1, nos testes automáticos e
// onde não há tela cheia (iPhone).
const q = new URLSearchParams(location.search);
const d = document as Document & { webkitFullscreenEnabled?: boolean };
const shell =
  window.top === window.self &&
  !q.has('admin') &&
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
