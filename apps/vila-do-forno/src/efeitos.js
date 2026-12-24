// OS DESENHOS DAS SKILLS: os quadros de public/efeitos.png (feitos por tools/efeitos.py) ganham a cor do elemento aqui; e a luz que o golpe joga no chão e nos bichos.
import MAPA from './ui/efeitos.json';
// oito degraus, do mais claro ao mais escuro: 1 a 5 é o corpo, 6 a 8 a fumaça e o contorno
export const GAMAS = {
  fogo: ['#fffbe0', '#ffe070', '#ffa830', '#f06020', '#a82c28', '#6c5060', '#4c3848', '#302438'], agua: ['#ffffff', '#b8f0ff', '#5cc0f8', '#2f7ee0', '#1c4ca8', '#dce8f4', '#a8c0d8', '#183868'], gelo: ['#ffffff', '#e4fbff', '#a4e4fc', '#5cb4e8', '#2c74b4', '#d0e8f8', '#a0c4e0', '#24507c'],
  folha: ['#ffffff', '#e4ffc0', '#a8e070', '#5cac58', '#2c6c50', '#4c6850', '#345444', '#1c3c30'], terra: ['#fff0d4', '#ecd0a0', '#c8a070', '#946c48', '#644434', '#6c5040', '#543830', '#3c2428'], ceu: ['#ffffff', '#e8f6ff', '#98ccff', '#5c84f8', '#4c48c8', '#8088b0', '#6070a0', '#201850'],
  luz: ['#ffffff', '#fff8c4', '#ffe070', '#ffb84c', '#d884c8', '#c0a0c8', '#9078a8', '#5c3c6c'], nuvem: ['#ffffff', '#eef4ff', '#ccd8f0', '#a4b4d8', '#8090bc', '#a4b4d8', '#8090bc', '#5c6c98'], fumaca: ['#d0c4c0', '#a89c98', '#807074', '#584c54', '#3c303c', '#584c54', '#443840', '#2c2430'],
  esporo: ['#ffffe0', '#e0f898', '#b8a8f8', '#8c6cd0', '#5c3c98', '#8c6cd0', '#6c4cac', '#402c6c'], rosa: ['#fff0f4', '#ffb8cc', '#ff84a4', '#d85078', '#8c2c58', '#a86080', '#84446c', '#4c2040'],
};
GAMAS.lama = ['#e0b080', '#b07c4c', '#8c5c38', '#68402c', '#442820', '#68402c', '#50302a', '#301c1c']; GAMAS.arco = GAMAS.luz; GAMAS.lingua = GAMAS.rosa;
const CLARAO = { fogo: [255, 132, 44], agua: [60, 140, 255], gelo: [110, 200, 255], folha: [130, 235, 80], terra: [226, 150, 84], ceu: [120, 160, 255], luz: [255, 216, 110], nuvem: [170, 190, 240], fumaca: [150, 110, 110], esporo: [180, 150, 255], rosa: [255, 120, 160], lama: [170, 110, 60] }; CLARAO.arco = CLARAO.luz; CLARAO.lingua = CLARAO.rosa;
export const clarao = (cor) => CLARAO[cor] ?? CLARAO.luz;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let folha = null, larga = 0; const tiras = new Map(), luzes = new Map(), novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const usaFolha = (im) => { const c = novo(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data; larga = im.width; folha = new Uint8Array(im.width * im.height); for (let k = 0; k < folha.length; k++) folha[k] = Math.round(d[k * 4] / 31); };
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// os quadros de um desenho, já na cor pedida, lado a lado
const tira = (nome, cor) => {
  const k = nome + cor; let c = tiras.get(k); if (c) return c; const { w, h, q } = MAPA[nome], G = (GAMAS[cor] ?? GAMAS.luz).map(rgb); c = novo(w * q.length, h); const g = c.getContext('2d'), id = g.createImageData(c.width, h), o = id.data;
  q.forEach(([x, y], n) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = folha[(y + j) * larga + x + i]; if (!v) continue; const e = (j * c.width + n * w + i) * 4, a = G[v - 1]; o[e] = a[0]; o[e + 1] = a[1]; o[e + 2] = a[2]; o[e + 3] = 255; } }); g.putImageData(id, 0, 0); tiras.set(k, c); return c;
};
export const adianta = (cores) => { for (const [n, c] of cores) if (folha) tira(n, c); }; // prepara antes, para não engasgar na hora do golpe
// desenha um quadro com o pé (ou o meio) em x, y. k = 0..1; vira = espelhado
export const quadro = (g, nome, cor, k, x, y, vira) => { if (!folha) return; const m = MAPA[nome], t = tira(nome, cor), n = Math.min(m.q.length - 1, Math.floor(k * m.q.length)); if (vira) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(t, n * m.w, 0, m.w, m.h, -Math.round(m.x), Math.round(y - m.y), m.w, m.h); g.restore(); } else g.drawImage(t, n * m.w, 0, m.w, m.h, Math.round(x - m.x), Math.round(y - m.y), m.w, m.h); };
// a luz: uma mancha redonda em seis degraus, com pontinhos entre um e outro, somada ao que está embaixo
export const luz = (g, cor, x, y, r, forca) => {
  if (forca < 0.03 || r < 6) return; const R = Math.min(176, Math.max(16, Math.ceil(r / 16) * 16)), k = cor + R; let c = luzes.get(k);
  if (!c) { c = novo(R * 2, R * 2); const q = c.getContext('2d'), id = q.createImageData(R * 2, R * 2), o = id.data, [a, b, d] = clarao(cor); for (let j = 0; j < R * 2; j++) for (let i = 0; i < R * 2; i++) { const f = 1 - Math.hypot(i + 0.5 - R, j + 0.5 - R) / R; if (f <= 0) continue; const v = Math.floor(f * f * (3 - 2 * f) * 6 + BAYER[((j & 3) << 2) | (i & 3)] / 16) / 6, e = (j * R * 2 + i) * 4; o[e] = a; o[e + 1] = b; o[e + 2] = d; o[e + 3] = v * 255; } q.putImageData(id, 0, 0); luzes.set(k, c); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, forca) * 0.62; g.drawImage(c, Math.round(x - r), Math.round(y - r * 0.62), Math.round(r * 2), Math.round(r * 1.24)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
};
