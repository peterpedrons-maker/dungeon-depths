// OS GLIFOS DE LONGE (DESIGN.md §236): as mipmaps «nítidas» das texturas de escrita talhada (inscrições, frases acendíveis, molduras).
//
// O problema: a tela tem ~200–280 linhas, e uma palavra a 2–3 m é desenhada com a textura reduzida 2 a 6 vezes. A mipmap comum (a média de
// cada bloco de 2×2) mistura o traço claro da cal com o sulco escuro em volta e com o vazio transparente: a cal vira um marrom médio, o sulco
// some (fica com menos de um pixel), e a escrita se perde na pedra (pior na pedra clara, sob luz quente, e na paleta do capítulo 2).
//
// O conserto (como a «dica» das fontes pequenas): cada nível da mipmap é refeito com TRÊS classes de texel, sem meio-tom entre elas:
//   · CLARO (a cal, o marfim, o giz): fica claro se o traço cobre ao menos ~30% do bloco (o traço engorda um pouco de longe, não apaga);
//   · ESCURO (o sulco): onde havia sulco ou escrita, e em volta de todo texel claro (um contorno de 1 texel em CADA nível: o traço claro
//     sempre tem um fio escuro que o separa da parede, de perto ou de longe);
//   · VAZIO (transparente), com a cor do sulco por baixo (sem franja preta no filtro).
// O nível 0 (de perto) é o desenho de sempre, intocado. A cor de cada classe é a média das cores daquela classe no bloco (a cal gasta, a cal
// verde do escuro, o marfim: cada um continua com a sua cor).
//
// A memória (§225): os níveis NÃO ficam guardados. São feitos na hora em que a textura vai para a placa e soltos logo depois (`onUpdate`);
// se a textura subir de novo (perda de contexto), são refeitos do canvas.
import * as THREE from 'three';

const LIGHT_A = 100; // alfa mínimo de um texel de escrita
const LIGHT_L = 110; // luminância (0..255) a partir da qual o texel é CLARO
const COVER = 0.3; // fração do bloco que o traço claro precisa cobrir para o texel do nível de baixo ser claro
const INK = 0.3; // fração do bloco (claro + escuro) para ele ser escrita (senão, vazio)

function levelsOf(img: ImageData, rimA: number, maxLevels = 5): ImageData[] {
  const W0 = img.width;
  const H0 = img.height;
  const d0 = img.data;
  // cobertura (0..1) de claro e de escuro no nível 0, e as cores somadas por classe
  let w = W0;
  let h = H0;
  let cl = new Float32Array(w * h);
  let ck = new Float32Array(w * h);
  let sl = new Float32Array(w * h * 3); // soma das cores claras (ponderada pela cobertura)
  let sk = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const a = d0[o + 3];
    if (a < LIGHT_A) continue;
    const L = 0.299 * d0[o] + 0.587 * d0[o + 1] + 0.114 * d0[o + 2];
    if (L >= LIGHT_L) {
      cl[i] = 1;
      sl[i * 3] = d0[o];
      sl[i * 3 + 1] = d0[o + 1];
      sl[i * 3 + 2] = d0[o + 2];
    } else {
      ck[i] = 1;
      sk[i * 3] = d0[o];
      sk[i * 3 + 1] = d0[o + 1];
      sk[i * 3 + 2] = d0[o + 2];
    }
  }
  const out: ImageData[] = [img];
  while ((w > 1 || h > 1) && out.length < maxLevels) {
    const nw = Math.max(1, w >> 1);
    const nh = Math.max(1, h >> 1);
    const ncl = new Float32Array(nw * nh);
    const nck = new Float32Array(nw * nh);
    const nsl = new Float32Array(nw * nh * 3);
    const nsk = new Float32Array(nw * nh * 3);
    for (let y = 0; y < nh; y++)
      for (let x = 0; x < nw; x++) {
        // (a média dos quatro, escrita por extenso: é a conta mais repetida da subida das texturas; o que é vazio nos quatro já é zero; §317)
        const j = y * nw + x;
        const x0 = Math.min(w - 1, x * 2);
        const x1 = Math.min(w - 1, x * 2 + 1);
        const l0 = Math.min(h - 1, y * 2) * w;
        const l1 = Math.min(h - 1, y * 2 + 1) * w;
        const a = l0 + x0;
        const b = l0 + x1;
        const c = l1 + x0;
        const e = l1 + x1;
        const L = cl[a] + cl[b] + cl[c] + cl[e];
        const K = ck[a] + ck[b] + ck[c] + ck[e];
        if (L > 0) {
          ncl[j] = L / 4;
          for (let q = 0; q < 3; q++) nsl[j * 3 + q] = (sl[a * 3 + q] + sl[b * 3 + q] + sl[c * 3 + q] + sl[e * 3 + q]) / 4;
        }
        if (K > 0) {
          nck[j] = K / 4;
          for (let q = 0; q < 3; q++) nsk[j * 3 + q] = (sk[a * 3 + q] + sk[b * 3 + q] + sk[c * 3 + q] + sk[e * 3 + q]) / 4;
        }
      }
    w = nw;
    h = nh;
    cl = ncl;
    ck = nck;
    sl = nsl;
    sk = nsk;
    // a imagem do nível: três classes, e o contorno escuro em volta do claro
    const im = new ImageData(w, h);
    const d = im.data;
    const cls = new Uint8Array(w * h); // 0 vazio, 1 escuro, 2 claro
    for (let i = 0; i < w * h; i++) cls[i] = cl[i] >= COVER ? 2 : cl[i] + ck[i] >= INK ? 1 : 0;
    // a cor escura de reserva (o contorno que nasce onde não havia sulco): a média do sulco de toda a palavra, ou um quase-preto
    let kr = 0;
    let kg = 0;
    let kb = 0;
    let kn = 0;
    for (let i = 0; i < w * h; i++)
      if (ck[i] > 0) {
        kr += sk[i * 3] / ck[i];
        kg += sk[i * 3 + 1] / ck[i];
        kb += sk[i * 3 + 2] / ck[i];
        kn++;
      }
    const K = kn ? [kr / kn, kg / kn, kb / kn] : [21, 17, 15];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const o = i * 4;
        let c = cls[i];
        let rim = false;
        if (c === 0) {
          // vizinho claro (nas 4 direções) → contorno
          if ((x > 0 && cls[i - 1] === 2) || (x < w - 1 && cls[i + 1] === 2) || (y > 0 && cls[i - w] === 2) || (y < h - 1 && cls[i + w] === 2)) {
            c = 1;
            rim = true;
          }
        }
        if (c === 2) {
          d[o] = sl[i * 3] / cl[i];
          d[o + 1] = sl[i * 3 + 1] / cl[i];
          d[o + 2] = sl[i * 3 + 2] / cl[i];
          d[o + 3] = 255;
        } else if (c === 1) {
          const has = ck[i] > 0.001;
          d[o] = has ? sk[i * 3] / ck[i] : K[0];
          d[o + 1] = has ? sk[i * 3 + 1] / ck[i] : K[1];
          d[o + 2] = has ? sk[i * 3 + 2] / ck[i] : K[2];
          d[o + 3] = rim && !has ? rimA : 255;
        } else {
          d[o] = K[0];
          d[o + 1] = K[1];
          d[o + 2] = K[2];
          d[o + 3] = 0;
        }
      }
    out.push(im);
  }
  return out;
}

// Liga as mipmaps nítidas numa textura de canvas ESTÁTICA (não use em canvas que é redesenhado). `rimA`: o alfa do contorno que nasce onde não
// havia sulco (o giz, que não é talhado: um fio mais leve, 0..255).
export function crispGlyphMips(t: THREE.Texture, rimA = 255): THREE.Texture {
  let cache: ImageData[] | null = null;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  Object.defineProperty(t, 'mipmaps', {
    configurable: true,
    get: () => {
      if (cache) return cache;
      const c = t.image as HTMLCanvasElement;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g || !c.width || !c.height) return [];
      cache = levelsOf(g.getImageData(0, 0, c.width, c.height), rimA);
      return cache;
    },
    set: () => {},
  });
  const prev = t.onUpdate;
  t.onUpdate = (tt: THREE.Texture) => {
    cache = null; // (já está na placa: solta os níveis)
    prev?.(tt);
  };
  return t;
}
