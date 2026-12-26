// A TROCA DE FACE (DESIGN.md §147, pedidos do Pedro, 01/12): nada de número nem nome na tela; o GLIFO JÁ PINTADO NA FACE do dado da mão
// (o de cima, a face escolhida) é que acende, cada face com a sua assinatura, e o dado brilha rápido na cor dela (as luzes que ele já tem):
//  · Fogo: o fogo corre pelo sulco do glifo, traço por traço, como a escrita da parede acendendo, com duas ou três fagulhas;
//  · Peso: o glifo pisca em ouro pesado e fosco com um baque, e o dado afunda um pouco na mão;
//  · Eco: o glifo brilha duas vezes, a segunda mais fraca, como um eco;
//  · as outras (e a face cuja palavra ainda não foi vista): só um brilho curto da marca.
// Este módulo é só o RELÓGIO e as curvas do efeito (0,9 s): o dado (diehud.ts) troca o brilho da face pelas variantes prontas
// (textures.ts, dieFlashTextures) e lê a intensidade; o laço (frame.ts) lê o afundar e a inclinação. Nada é desenhado no quadro, nada é
// alocado, nenhuma luz nova. Não segura a entrada: uma troca nova recomeça do zero. "Reduzir o movimento" tira o afundar e diminui a
// inclinação; "reduzir clarões" deixa os brilhos mais fracos.
import { configStore } from '../../story/config';

export type FlashKind = 'fire' | 'weight' | 'echo' | 'base';
export const FLASH_T = 0.9; // s
export const FIRE_FRAMES = 12; // quadros do fogo correndo pelo glifo

const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const pulse = (t: number, a: number, d: number) => (t <= a || t >= a + d ? 0 : Math.sin(((t - a) / d) * Math.PI));
const T_THUD = 0.12; // o baque do Peso

export function createFaceFlash() {
  let t0 = -1e9;
  let frozen: number | null = null;
  let kind: FlashKind = 'base';
  let still = false;
  let calm = false;
  const now = () => (frozen !== null ? frozen : (performance.now() - t0) / 1000);
  return {
    play(k: FlashKind) {
      const c = configStore.get();
      still = !!c.reduceMotion;
      calm = !!c.reduceFlash;
      kind = k;
      frozen = null;
      t0 = performance.now();
    },
    stop() {
      t0 = -1e9;
      frozen = null;
    },
    kind: () => kind,
    // o instante do efeito (s), ou -1 fora dele
    time() {
      const t = now();
      return t >= 0 && t < FLASH_T ? t : -1;
    },
    // 0..1: o brilho do dado nas luzes da mão (forte no começo; repica no baque do Peso e no eco)
    glow() {
      const t = this.time();
      if (t < 0) return 0;
      const g0 = Math.max(0, 1 - t / 0.38) ** 2;
      const g1 = kind === 'weight' ? 0.55 * pulse(t, T_THUD - 0.02, 0.3) : kind === 'echo' ? 0.4 * pulse(t, 0.4, 0.32) : 0;
      return Math.max(g0, g1) * (calm ? 0.45 : 1);
    },
    // quanto o glifo da face escolhida brilha A MAIS (soma à intensidade normal do brilho dela)
    mark() {
      const t = this.time();
      if (t < 0) return 0;
      const out = 1 - smooth((t - 0.6) / (FLASH_T - 0.6));
      let m: number;
      if (kind === 'fire') m = 2.2 * smooth(t / 0.06) * out;
      else if (kind === 'weight') m = (t < T_THUD ? 0.6 * smooth(t / T_THUD) : 0.6 + 2.4 * Math.exp(-(t - T_THUD) * 9)) * out;
      else if (kind === 'echo') m = 2.4 * pulse(t, 0, 0.32) + 1.1 * pulse(t, 0.4, 0.32);
      else m = 1.4 * pulse(t, 0, 0.5);
      return m * (calm ? 0.6 : 1);
    },
    // o quadro do fogo correndo (0..FIRE_FRAMES-1), ou -1
    fireFrame() {
      const t = this.time();
      if (t < 0 || kind !== 'fire') return -1;
      return Math.round(smooth((t - 0.04) / 0.36) * (FIRE_FRAMES - 1));
    },
    // 0..1: quanto o dado da mão afunda (Peso: logo depois do baque, e volta devagar)
    sink() {
      const t = this.time();
      if (t < 0 || kind !== 'weight' || still) return 0;
      return t < T_THUD ? 0 : t < T_THUD + 0.06 ? (t - T_THUD) / 0.06 : 1 - smooth((t - T_THUD - 0.06) / 0.45);
    },
    // rad: o dado se inclina para a frente durante o efeito, para a face de cima (a escolhida, com o glifo) ficar DE FRENTE para quem olha
    // (§218: era 0,5, e a face nova ainda aparecia deitada, uma fresta no alto do dado; com 0,95 ela fica quase de frente por meio segundo)
    tilt() {
      const t = this.time();
      if (t < 0) return 0;
      return (still ? 0.4 : 0.95) * smooth(t / 0.14) * (1 - smooth((t - 0.6) / (FLASH_T - 0.6)));
    },
    // (testes, gravações) congela o efeito no instante t (s); null solta
    freeze(t: number | null) {
      frozen = t;
      if (t === null) t0 = -1e9;
    },
  };
}
