// INSTALAR O JOGO (DESIGN.md §226): no celular, no navegador, um convite para instalar (tela cheia de verdade, deitado, sem a barra do
// navegador, abre mais rápido). Android/Chrome e afins dão o evento `beforeinstallprompt`: ele é guardado (sem a faixa do navegador) e o
// «Instalar» da tábua chama o `prompt()` dele. Sem o evento (outro navegador, ou ele ainda não veio), a tábua ensina o menu do navegador; no
// iPhone/iPad (Safari, sem API) ensina o Compartilhar → «Adicionar à Tela de Início».
// No navegador, o jogo roda numa MOLDURA (main.tsx: um iframe do próprio jogo) e o evento chega à página de CIMA, que pode tê-lo recebido antes
// de o jogo carregar no iframe. Por isso o que se guarda mora na janela de cima (`window.__sentencaInstalar`, mesma origem), e o `installCapture()`
// roda no começo do main.tsx, antes de tudo. Este arquivo não importa nada do jogo e não lê o armazenamento ao carregar: o main.tsx o carrega
// ANTES do ajuste do `localStorage` da demo (o prefixo `demo:`).
import { STEAM } from './instalado';

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
interface Hub {
  ev: BIP | null; // o evento guardado (Android/Chrome)
  done: boolean; // instalou (agora, nesta visita)
  shown: boolean; // a tábua já apareceu sozinha nesta visita (a moldura vive entre os recarregamentos do jogo)
  subs: Set<() => void>;
}
type HubWin = Window & { __sentencaInstalar?: Hub };

const KEY = 'mdd-instalar'; // «nunca» (instalou) ou o momento até quando o «Agora não» cala o convite
const SNOOZE_DAYS = 5;

function host(): HubWin {
  try {
    if (window.top && window.top !== window.self && window.top.document) return window.top as HubWin;
  } catch {
    /* outra origem: a própria janela */
  }
  return window as HubWin;
}
function hub(): Hub {
  const w = host();
  return (w.__sentencaInstalar ??= { ev: null, done: false, shown: false, subs: new Set() });
}
// (um jogo que recarregou no iframe deixa a função velha na lista: ela falha e sai)
const ping = () =>
  hub().subs.forEach((f, _, set) => {
    try {
      f();
    } catch {
      set.delete(f);
    }
  });

// (main.tsx, na página de cima e no jogo) guarda o evento e marca a instalação
export function installCapture() {
  const w = window as HubWin;
  if (host() !== w) return; // no iframe, quem escuta é a página de cima
  const h = hub();
  w.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // (sem a faixa do próprio navegador: o convite é a tábua do jogo)
    h.ev = e as BIP;
    ping();
  });
  w.addEventListener('appinstalled', () => {
    h.ev = null;
    h.done = true;
    remember('nunca');
    ping();
  });
}

function remember(v: string) {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* sem armazenamento */
  }
}
function recall(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

// o jogo dá para instalar AQUI: aparelho de toque, no navegador (não instalado), fora das telas de teste
export function installable(): boolean {
  if (STEAM) return false;
  const standalone =
    matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone || hub().done) return false;
  const touch = matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
  if (!touch) return false;
  const q = new URLSearchParams(location.search);
  if (['bench', 'demo', 'lab', 'vitrine', 'ir'].some((k) => q.has(k))) return false; // (as telas de teste e as pré-visualizações)
  return true;
}

// o convite aparece SOZINHO (na tela inicial): instalável, nunca instalado, fora do «Agora não», uma vez por visita
export function inviteDue(): boolean {
  if (!installable() || hub().shown) return false;
  if (new URLSearchParams(location.search).get('instalar') === '0') return false;
  const r = recall();
  if (r === 'nunca') return false;
  const until = Number(r);
  return !(until > Date.now());
}
export const markShown = () => void (hub().shown = true);
export const snooze = () => remember(String(Date.now() + SNOOZE_DAYS * 864e5));

// o que a tábua mostra: o botão do navegador (Android com o evento), as instruções do Safari ou as do menu do navegador
export type InstallWay = 'prompt' | 'ios' | 'menu';
export const installWay = (): InstallWay => (hub().ev ? 'prompt' : isIOS() ? 'ios' : 'menu');

export function onInstallChange(f: () => void): () => void {
  const h = hub();
  h.subs.add(f);
  return () => h.subs.delete(f);
}

// «Instalar»: a janela do próprio navegador. true = aceitou
export async function runPrompt(): Promise<boolean> {
  const h = hub();
  const ev = h.ev;
  if (!ev) return false;
  h.ev = null; // (o evento só serve uma vez)
  try {
    await ev.prompt();
    const r = await ev.userChoice;
    if (r.outcome === 'accepted') {
      h.done = true;
      remember('nunca');
      ping();
      return true;
    }
  } catch {
    /* o navegador recusou */
  }
  snooze();
  ping();
  return false;
}
