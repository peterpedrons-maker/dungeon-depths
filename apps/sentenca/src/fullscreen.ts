// TELA CHEIA (DESIGN.md §168): o navegador SEMPRE sai da tela cheia quando a página recarrega, e o jogo recarrega a página para começar,
// continuar ou voltar à tela inicial (save.ts `play`, scene.ts `toTitle`). Por isso, no navegador (não no app instalado), a página de cima vira
// uma MOLDURA: um iframe do próprio jogo ocupando tudo (main.tsx). A tela cheia é pedida na página de cima e o jogo recarrega dentro do iframe,
// sem sair dela. E a tela cheia é FORÇADA (pedido do Pedro, 06/12): se o jogador quer tela cheia (o padrão no PC) e ela caiu, o próximo clique
// ou tecla a pede de novo (o navegador só deixa pedir dentro de um gesto do jogador).
import { janela, STEAM } from './instalado';
import { config, configStore } from './story/config';

type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void; webkitFullscreenEnabled?: boolean };

// o jogo dentro da moldura (mesma origem): a tela cheia é a da página de cima
export const inFrame = (() => {
  try {
    return window.top !== window.self && !!window.top?.document;
  } catch {
    return false;
  }
})();
const topDoc = (): FsDoc => (inFrame ? (window.top!.document as FsDoc) : (document as FsDoc));

// o app instalado (PWA) já abre em tela cheia ou sem barra: não precisa de nada
export const standalone = () =>
  !STEAM &&
  (  matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

export const fsEnabled = () => {
  if (STEAM) return true;
  const d = topDoc();
  return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
};
export const isFull = () => {
  if (STEAM) return janela.cheia();
  const d = topDoc();
  return !!(d.fullscreenElement || d.webkitFullscreenElement);
};

export function enterFull(): Promise<void> {
  if (STEAM) {
    janela.poe(true);
    return Promise.resolve();
  }
  if (isFull() || !fsEnabled()) return Promise.resolve();
  const el = topDoc().documentElement as FsEl;
  let p: Promise<void> | void;
  try {
    p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen?.();
  } catch {
    return Promise.resolve();
  }
  return Promise.resolve(p)
    .then(() => {
      // no PC (Chrome/Edge): o Esc vai para o jogo (abre a pausa) e sair da tela cheia é SEGURAR o Esc
      // (13/12) o pedido tem de vir da página de CIMA: o jogo roda num iframe (a moldura) e o navegador recusa o pedido feito de dentro dele,
      // e aí o Esc tirava o jogo da tela cheia (ao sair da lousa-painel, por exemplo)
      const nav = (inFrame ? window.top!.navigator : navigator) as Navigator & { keyboard?: { lock?: (k: string[]) => Promise<void> } };
      const kb = nav.keyboard;
      void kb?.lock?.(['Escape']).catch(() => {});
      // no celular: deitado
      const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
      void o?.lock?.('landscape').catch(() => {});
    })
    .catch(() => {});
}

export function exitFull() {
  if (!isFull()) return;
  if (STEAM) return janela.poe(false);
  const d = topDoc();
  try {
    if (d.exitFullscreen) void d.exitFullscreen().catch(() => {});
    else d.webkitExitFullscreen?.();
  } catch {
    /* ok */
  }
}

export function onFullChange(cb: () => void): () => void {
  if (STEAM) return janela.ouve(cb);
  const d = topDoc();
  d.addEventListener('fullscreenchange', cb);
  d.addEventListener('webkitfullscreenchange', cb);
  return () => {
    d.removeEventListener('fullscreenchange', cb);
    d.removeEventListener('webkitfullscreenchange', cb);
  };
}

// a escolha do jogador (Configurações → Gráficos → Modo de tela): grava e aplica
export function setWantFull(on: boolean) {
  config.set('fullscreen', on);
  if (on) void enterFull();
  else exitFull();
}

// FORÇAR: a cada gesto do jogador (clique, toque, tecla que não é o Esc), se ele quer tela cheia e ela não está, pede de novo.
let forcing = false;
export function forceFullscreen() {
  if (STEAM) {
    // no jogo instalado: a janela abre como ele a deixou, e o que ele muda nela (F11, Alt+Enter) fica nas Configurações
    if (configStore.get().fullscreen !== isFull()) void (configStore.get().fullscreen ? enterFull() : exitFull());
    onFullChange(() => configStore.get().fullscreen !== isFull() && config.set('fullscreen', isFull()));
    return;
  }
  if (forcing || standalone() || navigator.webdriver) return; // (nos testes automáticos, não: a tela cheia mudaria o tamanho da janela)
  forcing = true;
  const tryFull = () => {
    if (!configStore.get().fullscreen || isFull() || !fsEnabled()) return;
    void enterFull();
  };
  // DEPOIS do que o jogo faz com o mesmo gesto (um tique depois, no soltar): pedir a tela cheia gasta o gesto, e o navegador recusaria prender o
  // mouse (o jogo o prende no apertar, input.ts, e no «Continuar» da pausa); prendendo antes, os dois dão certo
  const later = () => window.setTimeout(tryFull, 0);
  window.addEventListener('pointerup', later, true);
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' && !e.repeat) later();
    },
    true,
  );
}
