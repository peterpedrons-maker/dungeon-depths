// O JOGO INSTALADO (docs/STEAM.md §3): `vite build --mode steam`, dentro da janela do Electron (`instalavel/`). A ponte (`instalavel/ponte.cjs`) dá ao
// jogo só o que está aqui: os salvos em arquivo, a tela cheia da janela, o idioma da Steam e o sair. Nos outros modos, `STEAM` é `false` e tudo isto
// some do pacote. Este arquivo não importa nada do jogo.
declare const __INSTALADO__: boolean; // (vite.config.ts: o modo `steam`, e a demo montada com SENTENCA_INSTALADO=1)
export const STEAM = __INSTALADO__;
declare const __PLAYTEST__: boolean;
export const PLAYTEST = __PLAYTEST__; // (a versão de teste, com «Relatar um problema»: src/story/relato.ts)

export interface Resolucoes {
  lista: [number, number][]; // as que servem neste monitor, no modo de agora (janela ou tela cheia)
  atual: [number, number];
}
interface Ponte {
  salvos(): Record<string, string>;
  grava(k: string, v: string | null): void;
  gravaAgora(): void;
  tela(cheia: boolean): void;
  telaCheia(): boolean;
  resolucao?(): Resolucoes;
  poeResolucao?(l: number, a: number): void;
  aoMudarTela(f: (cheia: boolean) => void): void;
  aoFalhar?(f: (sim: boolean) => void): void;
  relata?(r: unknown): Promise<'foi' | 'guardado' | 'cheio' | 'falhou'>;
  temLoja?(): boolean;
  loja?(): void;
  idioma(): string;
  sair(): void;
}
const ponte = () => (window as unknown as { instalado?: Ponte }).instalado;

// o `localStorage` do jogo passa a ser o arquivo: lido uma vez, no começo; cada escrita vai para lá. Antes de qualquer outro arquivo ler o armazenamento
export function salvosEmArquivo() {
  const p = ponte();
  if (!p) return;
  const ls = window.localStorage;
  const m = new Map(Object.entries(p.salvos()));
  const P = Storage.prototype;
  const { getItem, setItem, removeItem } = P;
  P.getItem = function (this: Storage, k: string) {
    return this === ls ? (m.get(String(k)) ?? null) : getItem.call(this, k);
  };
  P.setItem = function (this: Storage, k: string, v: string) {
    if (this !== ls) return setItem.call(this, k, v);
    if (m.get(String(k)) === String(v)) return;
    m.set(String(k), String(v));
    p.grava(String(k), String(v));
  };
  P.removeItem = function (this: Storage, k: string) {
    if (this !== ls) return removeItem.call(this, k);
    if (m.delete(String(k))) p.grava(String(k), null);
  };
}

// a tela cheia é a da janela: não precisa de gesto do jogador, e não cai quando a página recarrega
let cheia: boolean | null = null;
const ouvem = new Set<() => void>();
export const janela = {
  cheia: () => (cheia ??= ponte()?.telaCheia() ?? false),
  poe(v: boolean) {
    if (janela.cheia() === v) return;
    cheia = v;
    ponte()?.tela(v);
    ouvem.forEach((f) => f());
  },
  // (F11 ou Alt+Enter: a janela muda sozinha)
  ouve(f: () => void) {
    if (!ouvem.size)
      ponte()?.aoMudarTela((v) => {
        if (v === cheia) return;
        cheia = v;
        ouvem.forEach((g) => g());
      });
    ouvem.add(f);
    return () => void ouvem.delete(f);
  },
};
// (Configurações → Gráficos) a resolução: o tamanho da janela, ou a da tela cheia (instalavel/resolucao.cjs)
export const resolucoes = () => ponte()?.resolucao?.() ?? null;
export const poeResolucao = (l: number, a: number) => ponte()?.poeResolucao?.(l, a);
// o computador não conseguiu escrever o arquivo do salvo (disco cheio, arquivo preso): a tela avisa até ele conseguir
export const aoFalharSalvo = (f: (sim: boolean) => void) => ponte()?.aoFalhar?.(f);
// (a demo) a página do jogo completo na Steam: só existe quando a demo foi montada com o número dele
export const temLoja = () => ponte()?.temLoja?.() ?? false;
export const abreLoja = () => ponte()?.loja?.();
export const idiomaDaSteam = () => ponte()?.idioma() ?? '';
export const relataPelaJanela = async (r: unknown) => (await ponte()?.relata?.(r)) ?? ('falhou' as const);
export function sairDoJogo() {
  ponte()?.gravaAgora();
  ponte()?.sair();
}
