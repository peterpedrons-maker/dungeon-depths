import './loadtrab.antes';
import { DieLife } from '../scene/dielife';
import { makeLoadArt } from './loadart';
import { makeLoadVida } from './loadvida';

// A TELA DE CARREGAMENTO QUE NÃO PARA (DESIGN.md §341, Pedro: «ele dá uma congelada na tela durante 1, 2 segundos, e depois continua avançando»). Montar uma sala é um trabalho
// só, que o navegador não larga a meio; enquanto isso nada mais se mexia, nem a barra. Aqui o desenho da tela (o mesmo de ui/loadart.ts) corre numa linha separada, com o canvas
// dela: o motor só diz até onde a barra pode ir, e a luz, o pó e o rosto do dado andam sempre, esteja o motor a fazer o que estiver.
// O acabamento é o do pós-processo (engine/post.ts, `uBack`): o brilho, o pontilhado e a paleta do jogo, ponto a ponto.
export type ParaTela =
  | { k: 'abre'; canvas: OffscreenCanvas; lut: Uint8Array<ArrayBuffer>; n: number }
  | { k: 'tam'; w: number; h: number }
  | { k: 'mostra'; sim: boolean; volta?: boolean } // (`volta`: a luz corre a frase de novo)
  | { k: 'p'; p: number; brilho: number }
  | { k: 'lut'; lut: Uint8Array<ArrayBuffer> } // (a paleta do capítulo onde o jogo salvo está)
  | { k: 'vai' }; // o dado sai pulando e a parede escurece
export type DaTela = { k: 'viva' } | { k: 'simbolo'; i: number; n: number } | { k: 'inteira' } | { k: 'acesa' };

const eu = globalThis as unknown as { onmessage: ((e: MessageEvent<ParaTela>) => void) | null; postMessage(m: DaTela): void; requestAnimationFrame(f: (t: number) => void): number };
const art = makeLoadArt(true);
const vida = makeLoadVida(art);
let dado = new DieLife();
let g: OffscreenCanvasRenderingContext2D | null = null;
let lut = new Uint8Array(0);
let N = 48;
let [W, H] = [0, 0];
let img: ImageData | null = null;
let ligada = false;
let alvo = 0;
let mostrada = 0;
let goT = -1;
let brilho = 1;
let t = 0;
let antes = 0;
let acesa = false;
const tons = new Float32Array(256); // (a conta do brilho, por tom)
let tonsDe = -1;
const bayer2 = (x: number, y: number) => {
  const v = Math.floor(x) / 2 + Math.floor(y) * Math.floor(y) * 0.75;
  return v - Math.floor(v);
};
let trama = new Float32Array(0);

const quadro = (agora: number) => {
  if (!ligada) return;
  eu.requestAnimationFrame(quadro);
  if (!g || !W) return;
  if (antes && agora - antes < 14) return; // (até ~60 por segundo: num monitor de 144 não há mais o que ver)
  const dt = Math.max(0, Math.min(0.1, (agora - (antes || agora)) / 1000));
  antes = agora;
  t += dt;
  mostrada = Math.min(alvo, mostrada + dt / 1.4);
  if (goT >= 0) goT += dt;
  dado.update({ dt, t, idle: false, target: vida.alvo(mostrada, dt), busy: false, face: 1, lively: true });
  const ev = art.paint(dt, mostrada, goT >= 0 ? Math.min(1, goT / 0.45) : 0, dado.out);
  if (ev.glyph >= 0) {
    vida.chegou();
    eu.postMessage({ k: 'simbolo', i: ev.glyph, n: ev.n });
  }
  if (ev.done) {
    dado.react('perk');
    eu.postMessage({ k: 'inteira' });
  }
  if (!acesa && art.allDone()) {
    acesa = true;
    eu.postMessage({ k: 'acesa' });
  }
  const de = art.pontos();
  if (!img || img.width !== W || img.height !== H) img = new ImageData(W, H);
  if (tonsDe !== brilho) {
    for (let i = 0; i < 256; i++) tons[i] = Math.pow(Math.min(1, Math.pow(i / 255, 2.2) * brilho), 1 / 2.2);
    tonsDe = brilho;
  }
  const d = img.data;
  const casa = (v: number) => (v <= 0 ? 0 : v >= 1 ? N - 1 : Math.floor(v * N));
  for (let i = 0, q = 0; q < d.length; i++, q += 4) {
    const b = trama[i];
    const o = ((casa(tons[de[q + 2]] + b) * N + casa(tons[de[q + 1]] + b)) * N + casa(tons[de[q]] + b)) * 4;
    d[q] = lut[o];
    d[q + 1] = lut[o + 1];
    d[q + 2] = lut[o + 2];
    d[q + 3] = 255;
  }
  g.putImageData(img, 0, 0);
};

eu.onmessage = ({ data: m }) => {
  if (m.k === 'abre') {
    g = m.canvas.getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D;
    lut = m.lut;
    N = m.n;
    eu.postMessage({ k: 'viva' });
  } else if (m.k === 'tam') {
    [W, H] = [m.w, m.h];
    g!.canvas.width = W;
    g!.canvas.height = H;
    art.resize(W, H);
    trama = new Float32Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const v = H - 1 - y; // (na placa, a linha 0 é a de baixo)
        trama[y * W + x] = (bayer2(0.5 * x, 0.5 * v) * 0.25 + bayer2(x, v) - 0.47) * 0.035;
      }
  } else if (m.k === 'mostra') {
    if (m.volta) {
      art.reset();
      dado = new DieLife();
      alvo = mostrada = 0;
      acesa = false;
    }
    goT = -1;
    antes = 0;
    if (m.sim && !ligada) {
      ligada = true;
      eu.requestAnimationFrame(quadro);
    } else if (!m.sim) ligada = false;
  } else if (m.k === 'p') {
    alvo = m.p;
    brilho = m.brilho;
  } else if (m.k === 'lut') {
    lut = m.lut;
  } else if (m.k === 'vai') {
    goT = 0;
    dado.hop(3.6);
  }
};
