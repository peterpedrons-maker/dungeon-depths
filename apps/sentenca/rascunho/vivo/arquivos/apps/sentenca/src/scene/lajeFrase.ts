// A LAJE DAS FRASES (DESIGN.md §325, pedido do Pedro, 28/12: «a frase dos glifos na parede possui uma borda estranha»). Antes, a frase confirmada, o
// parágrafo e o rótulo tinham uma moldura de fio de cal: o mesmo traço dos glifos, na língua em que a linha em volta do símbolo MUDA o sentido dele.
// Agora é pedra: uma laje cortada, encostada na parede, com a escrita dentro. A cal é só da escrita. A gramática continua a mesma:
//  · 'lavrada' (a CONFIRMADA): a laje inteira, de quinas vivas, com um sulco cego em volta, da cor da própria pedra;
//  · 'gasta' (os BOATOS): a laje lascada nas beiras, rachada, sem sulco;
//  · 'rotulo': o ladrilho do nome de um pedestal.
import * as THREE from 'three';

export type LajeTipo = 'lavrada' | 'gasta' | 'rotulo';
const BORDA = 5; // px de folga em volta (a sombra e as lascas)
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const cache = new Map<string, { mat: THREE.MeshLambertMaterial; geo: THREE.PlaneGeometry }>();

function pinta(w: number, h: number, tipo: LajeTipo, seed: number, ppm: number) {
  const w0 = Math.max(8, Math.round(w * ppm));
  const h0 = Math.max(8, Math.round(h * ppm));
  const W = w0 + 2 * BORDA;
  const H = h0 + 2 * BORDA;
  const gasta = tipo === 'gasta';
  let s = (seed * 7919 + 17) >>> 0;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  // o corte: cada beira entra um tanto (a gasta, em lascas de alguns centímetros); as quinas, em diagonal
  const lasca = (n: number, k: number) => {
    const out = new Int8Array(n);
    let i = 0;
    while (i < n) {
      const l = 3 + Math.floor(r() * (gasta ? 13 : 40));
      const v = gasta ? (r() < 0.5 ? 0 : 1 + Math.floor(r() * 2.6)) : r() < 0.12 ? 1 : 0;
      for (let j = i; j < Math.min(n, i + l); j++) out[j] = v;
      i += l;
    }
    return k ? out : out.reverse();
  };
  const [cima, baixo, esq, dir] = [lasca(w0, 1), lasca(w0, 0), lasca(h0, 1), lasca(h0, 0)];
  const quina = [0, 0, 0, 0].map(() => (gasta ? 2 + Math.floor(r() * (h0 > 40 ? 9 : 5)) : 1));
  const dentro = (px: number, py: number) => {
    const x = px - BORDA;
    const y = py - BORDA;
    if (x < 0 || y < 0 || x >= w0 || y >= h0) return false;
    if (y < cima[x] || y >= h0 - baixo[x] || x < esq[y] || x >= w0 - dir[y]) return false;
    const [a, b] = [x, w0 - 1 - x];
    const [c, d] = [y, h0 - 1 - y];
    return a + c >= quina[0] && b + c >= quina[1] && a + d >= quina[2] && b + d >= quina[3];
  };
  const M = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) M[y * W + x] = dentro(x, y) ? 1 : 0;
  const m = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : M[y * W + x]);
  // as rachaduras da gasta: do alto ou de baixo para dentro, a morrer no meio
  const fenda = new Uint8Array(W * H);
  if (gasta)
    for (let n = 0; n < 1 + Math.round(w0 / 170); n++) {
      let x = BORDA + w0 * (0.08 + 0.84 * r());
      const alto = r() < 0.5;
      let y = alto ? BORDA : BORDA + h0 - 1;
      let dx = (r() - 0.5) * 1.2;
      for (let k = 0; k < h0 * (0.35 + 0.4 * r()); k++) {
        if (m(Math.round(x), Math.round(y))) fenda[Math.round(y) * W + Math.round(x)] = 1;
        if (r() < 0.22) dx = (r() - 0.5) * 2;
        x += dx * 0.7;
        y += alto ? 1 : -1;
      }
    }
  const manchas = Array.from({ length: 4 + Math.round(w0 / 60) }, () => [r() * W, r() * H, 10 + r() * 26, r() < 0.5 ? -1 : 1]);
  const sulco = tipo === 'lavrada' ? 5 : -1;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const d = img.data;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const q = (y * W + x) * 4;
      if (!m(x, y)) {
        // a sombra na parede: embaixo e à direita, em pontinhos onde acaba
        const s1 = m(x - 1, y - 1) || m(x - 1, y - 2) || m(x, y - 1) || m(x, y - 2);
        const s2 = m(x - 2, y - 4) || m(x - 1, y - 3) || m(x, y - 3) || m(x + 1, y - 2) || m(x + 1, y);
        if (s1 || (s2 && (x + y) % 2)) {
          d[q] = 12;
          d[q + 1] = 9;
          d[q + 2] = 10;
          d[q + 3] = s1 ? 215 : 150;
        }
        continue;
      }
      let k = 0.98 + (hash((x >> 1) * 3 + seed, (y >> 1) * 7 + 5) - 0.5) * 0.2 + (hash(x + seed, y * 3) - 0.5) * 0.08;
      for (const [bx, by, br, sg] of manchas) {
        const dd = Math.hypot(x - bx, (y - by) * 1.3) / br;
        if (dd < 1) k += sg * 0.16 * (1 - dd);
      }
      // o cinzel: riscos curtos e baixos, numa direção só
      const cz = hash(Math.floor((x + y * 0.8) / 9) + seed, Math.floor((y - x * 0.8) / 2));
      if (cz > 0.8) k *= 0.8;
      else if (cz < 0.14) k *= 1.16;
      // os poros
      if (hash((x >> 1) + seed * 3, (y >> 1) * 5 + 1) > 0.982) k *= 0.6;
      // a quina: a de cima pega a luz, a de baixo fica na sombra
      if (!m(x, y - 1)) k *= 1.9;
      else if (!m(x, y - 2)) k *= 1.45;
      else if (!m(x, y + 1)) k *= 0.36;
      else if (!m(x, y + 2) || !m(x, y + 3)) k *= 0.55;
      else if (!m(x - 1, y)) k *= 1.4;
      else if (!m(x + 1, y) || !m(x + 2, y)) k *= 0.6;
      const xx = x - BORDA;
      const yy = y - BORDA;
      if (sulco > 0) {
        // o sulco cego: um fio fundo e, na beira que pega a luz, outro mais claro (pedra, nunca cal)
        const a = Math.min(xx, w0 - 1 - xx);
        const b = Math.min(yy, h0 - 1 - yy);
        const e = Math.min(a, b);
        if (e === sulco) k *= 0.36;
        else if (e === sulco + 1) k *= (a < b ? xx < w0 / 2 : yy < h0 / 2) ? 1.45 : 0.9;
      }
      if (fenda[y * W + x]) k *= 0.34;
      else if (y > 0 && x > 0 && fenda[y * W + x - 1]) k *= 1.25;
      d[q] = Math.min(255, 64 * k);
      d[q + 1] = Math.min(255, 64 * k);
      d[q + 2] = Math.min(255, 72 * k);
      d[q + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return { c, mw: W / ppm, mh: H / ppm };
}

// a laje, no tamanho útil w × h (m), de frente para +z. O material é de pedra: não acompanha o brilho da escrita
export function lajeFrase(w: number, h: number, tipo: LajeTipo, seed = 1): THREE.Mesh {
  const ppm = tipo === 'rotulo' ? 150 : 110;
  const v = seed % 5;
  const key = `${tipo}|${Math.round(w * ppm)}|${Math.round(h * ppm)}|${v}`;
  let e = cache.get(key);
  if (!e) {
    const { c, mw, mh } = pinta(w, h, tipo, v + 1, ppm);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    t.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    e = { mat, geo: new THREE.PlaneGeometry(mw, mh) };
    cache.set(key, e);
  }
  const mesh = new THREE.Mesh(e.geo, e.mat);
  mesh.renderOrder = 0.5; // (por cima das manchas da parede, por baixo da escrita)
  return mesh;
}
