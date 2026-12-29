// RELATAR UM PROBLEMA (pedido do Pedro, 29/12; docs/STEAM.md §3 item 7): só na versão de PLAYTEST. O jogador escreve com as palavras dele, e vão junto a sala, a versão,
// o computador e uma foto da tela. A página do jogo continua sem internet nenhuma: ela entrega o relato à janela (instalavel/correio.cjs), que o manda ao canal do Pedro
// ou, sem rede, o guarda e tenta depois. Nunca vai: nome, e-mail, o que o jogador escreveu no caderno.
import { PLAYTEST, relataPelaJanela } from '../instalado';
import { configStore } from './config';
import { progressStore } from './progress';
import { saves } from './save';

declare const __VERSAO__: string;
export const RELATO_MAX = 1500;
export type RelatoTipo = 'erro' | 'preso' | 'texto' | 'ideia';
export interface Relato {
  tipo: RelatoTipo;
  texto: string;
  foto: string | null; // data URL (JPEG)
  versao: string;
  onde: { sala: string; capitulo: number; x: number; z: number; altura: number; resolvida: boolean; minutos: number; naTelaInicial: boolean } | null;
  imagem: string;
  video: string;
  tela: string;
  idioma: string;
  ultimoErro: string;
  marcos: string[];
}

// A FOTO: o motor chama `foto.tira` logo depois de desenhar um quadro (a imagem ainda está no canvas): o jogo como estava, sem o menu por cima
export const foto: { tira: ((c: HTMLCanvasElement) => void) | null } = { tira: null };
export const fotografa = () =>
  new Promise<string | null>((ok) => {
    if (!PLAYTEST) return ok(null);
    const t = window.setTimeout(() => ((foto.tira = null), ok(null)), 2500);
    foto.tira = (c) => {
      foto.tira = null;
      window.clearTimeout(t);
      try {
        const k = Math.min(1, 1280 / c.width);
        const d = document.createElement('canvas');
        d.width = Math.round(c.width * k);
        d.height = Math.round(c.height * k);
        const g = d.getContext('2d')!;
        g.imageSmoothingEnabled = k < 1;
        g.drawImage(c, 0, 0, d.width, d.height);
        ok(d.toDataURL('image/jpeg', 0.85));
      } catch {
        ok(null);
      }
    };
  });

const placa = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    const e = g?.getExtension('WEBGL_debug_renderer_info');
    const nome = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : '?';
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return nome.slice(0, 160);
  } catch {
    return '?';
  }
};

export type RelatoFim = 'foi' | 'guardado' | 'cheio' | 'falhou';
export async function relata(tipo: RelatoTipo, texto: string, imagem: string | null, naTelaInicial: boolean): Promise<RelatoFim> {
  const m = saves.meta();
  const c = configStore.get();
  let erro = '';
  try {
    erro = (localStorage.getItem('mdd-erro') ?? '').slice(0, 900);
  } catch {
    /* sem o erro */
  }
  const r: Relato = {
    tipo,
    texto: texto.trim().slice(0, RELATO_MAX),
    foto: imagem,
    versao: __VERSAO__,
    onde: m
      ? { sala: String(m.roomName ?? '?'), capitulo: m.chapter, x: +m.x.toFixed(2), z: +m.z.toFixed(2), altura: +m.feet.toFixed(2), resolvida: !!m.solvedHere, minutos: Math.round((m.time ?? 0) / 60), naTelaInicial }
      : null,
    imagem: `${c.quality} / ${c.shadows} / ${c.pixel}`,
    video: placa(),
    tela: `${window.innerWidth}×${window.innerHeight} (×${window.devicePixelRatio})`,
    idioma: c.lang,
    ultimoErro: erro,
    marcos: Object.keys(progressStore.get().flags),
  };
  return relataPelaJanela(r).catch(() => 'falhou' as const);
}
