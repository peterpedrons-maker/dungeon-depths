// AS PEÇAS DOS CAPÍTULOS FUNDOS (5, 6 e 7) e da CASA QUE VIRA FRASE: só para as salas-quadro de estilo (`?vitrine=cap5`, `cap6`, `cap7`,
// `casafrase`; docs/cap5/arte.md, docs/cap6/arte.md, docs/cap7/arte.md, docs/casa_frase.md). Nada do jogo usa isto ainda.
//  · as PALETAS propostas dos capítulos 5, 6 e 7 (e as duas da casa-frase): registradas no `PALETTES` só quando a sala-quadro é montada
//    (`usePalette`), para nenhuma sala do jogo mudar sem a chave;
//  · a ROCHA POR CÓDIGO (DIRECAO_DE_ARTE.md §9: "uma caixa deformada por ruído, com faces chapadas"): `rockGeo`, polida (normais suaves) ou
//    lascada (faces chapadas), com a UV em metros;
//  · as FAIXAS DE GLIFOS: uma linha de escrita dos Contáveis desenhada num canvas com o desenho exato da fonte (`drawGlyphPart`), para a
//    escrita que É a luz (cap. 6), as marcas enormes (cap. 7) e a Casa que se desfaz em frase;
//  · a NUVEM DE GLIFOS: muitos glifos soltos no ar numa malha só (um desenho), que respiram devagar no shader.
import * as THREE from 'three';
import { MEIO, VELHO } from './pedra';
import { drawGlyphPart } from '../book/font';
import { glyphsOf, type GlyphDef } from '../story/lexicon';
import { PALETTES } from './palettes';
import { fxClock } from './fx';

// ══ AS PALETAS ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// A regra de sempre (palettes.ts): ficam o fogo (5), o dourado da escrita acesa (4), o marfim das frases apagadas (1), as cores dela (6) e a
// cal (1): 17 cores que nunca saem. O resto, a PEDRA, é o que encolhe capítulo a capítulo.
const FIXED = [
  // o FOGO
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8',
  // o DOURADO da escrita acesa
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  // o MARFIM das frases apagadas
  '#d6cbb0',
  // ELA (o roxo e o vermelho)
  '#4a3a7a', '#7a5ab0', '#b18cff', '#4a1020', '#a02840', '#ff4d6d',
  // a CAL (o verde-limão do escuro da Casa)
  '#7fffb0',
];
// CAPÍTULO 5 · DESLIZAR (32 = 15 de pedra + 17 fixas): rocha polida e escura, violeta frio; o claro frio do polimento (o reflexo); a pedra
// acesa pela chama passa por um malva e por três terracotas apagadas (sem eles a pedra violeta acesa caía no vermelho do fogo e fazia um anel
// vermelho em volta de cada chama)
export const PALETTE_CAP5 = [
  '#000000', '#0f0d17', '#181524', '#231f33', '#302a45', '#433b5e', '#5c527c', '#7c729c',
  '#b4aed0', '#ffffff',
  '#4a3440', '#5e3a30', '#8a5440', '#b07a5a', '#d8a070',
  ...FIXED,
];
// CAPÍTULO 6 · ATRAVESSAR (26 = 9 + 17): quase sem cor. Seis cinzas neutros de rocha e o branco da escrita (que é a luz) em três degraus.
// Nenhum tom de pedra morna: o fogo fica na paleta (é a chama que o jogador carrega), mas a pedra acesa por ele cai nos cinzas (testei um
// marrom: a luz branca da escrita na pedra cinza caía nele e o capítulo ficava sujo de marrom)
export const PALETTE_CAP6 = [
  '#000000', '#0e0e10', '#1e1e22', '#36363b', '#5e5e64', '#828286',
  '#a8a6a0', '#efebe0', '#ffffff',
  ...FIXED,
];
// CAPÍTULO 7 · O VEREDITO (25 = 8 + 17): sem paleta de pedra. Oito degraus de cinza, do preto ao branco da luz do poço (uma luz só)
export const PALETTE_CAP7 = [
  '#000000', '#0c0c0e', '#1a1a1d', '#2e2e32', '#4c4c52', '#7a7a80', '#b4b4b8', '#ffffff',
  ...FIXED,
];
// A CASA QUE VIRA FRASE, 1º momento (fim do cap. 6 / começo do 7): a paleta do 6 com SETE tons da pedra do capítulo 1 que ainda resistem
// (três da pedra e quatro dela acesa pela chama: sem esses, o arco perto do braseiro caía no vermelho do fogo)
// (a cantaria lembrada perde a cor junto com a forma)
export const PALETTE_CASA1 = [...PALETTE_CAP6, '#3a2a28', '#5a4540', '#7a5e54', '#8a5a44', '#b08060', '#7a3420', '#a05030'];
// ÚLTIMA CHAMADA (cap. 6, s12): a do 6 com três tons entre a brasa e a chama, para a pedra fina que o fogo atravessa, e quatro de pedra morna, para a luz que passa pelos vãos dela. Só ali: nas outras
// salas do capítulo a pedra perto do fogo continua a cair nos cinzas
export const PALETTE_SEDA = [...PALETTE_CAP6, '#7c4424', '#c4702a', '#ffd46a', '#44302a', '#64442c', '#735943', '#9a785a'];
// (chaves das paletas das salas-quadro: 5, 6, 7 e, para a casa-frase, 61 e 62; nenhuma sala do jogo usa capítulo acima de 2)
// AS SALAS LISAS (cap. 6, s13 e s14): a do 6 com seis cinzas a mais entre os dela, para a luz descer pela pedra polida sem faixas
// (e sem o cinza morno dele, que manchava a pedra de verde)
export const PALETTE_BRANCO = [...PALETTE_CAP6.filter((c) => c !== '#a8a6a0'), '#484850', '#707078', '#96969c', '#a9a9b2', '#bebec6', '#d6d6de'];
// (a s13 é a mais branca das duas: mais dois claros, frios, entre a pedra e o marfim do papel; e o marfim na sombra, só do papel)
export const PALETTE_BRANCO13 = [...PALETTE_BRANCO, '#cacad2', '#e6e6ee', '#cfc8b6'];
// A DESCIDA (cap. 7, s1): a Casa lembra-se de si. Os cinzas do 7 e, de cada capítulo, só os tons que ainda lhe ficaram (a pedra morna; a molhada e a ferrugem; o azul do vazio; o
// verde-cobre; o violeta). Mais abaixo, a paleta passa à do 7, e não há cor nenhuma
export const PALETTE_LEMBRA = [
  ...PALETTE_CAP7, '#3b3b41', '#60606a', '#96969c', '#d6d6da',
  '#2c2220', '#46352f', '#64504a', '#86604a', '#b08060',
  '#222b28', '#3b4743', '#5a6a64', '#5e3626', '#8a5434',
  '#141b2a', '#263350', '#42557a', '#7088ac',
  '#1c3a34', '#3a7466', '#7cc4aa',
  '#262036', '#463e60', '#7c729c',
];
// O BRASEIRO (o último plano do final Cumprir): a da descida sem os quatro azuis, que apanhavam o manto dela à luz do fogo, e com três roxos dele, do fundo da dobra ao pano aceso
export const PALETTE_BRASEIRO = [...PALETTE_LEMBRA.filter((c) => !['#141b2a', '#263350', '#42557a', '#7088ac'].includes(c)), '#2e2350', '#3a2d66', '#6a559c'];
// A MANHÃ (o final Absolver): a única luz de dia do jogo. Sem o roxo dela nem o verde da cal: o céu, o capim, a pedra ao sol, o couro e o papel, e o dado (que é só um dado)
export const PALETTE_MANHA = [
  '#000000', '#16161a', '#2c2a2c', '#46423f', '#645e58', '#857d73', '#a89f91', '#c9c1b1', '#e6e0d2', '#ffffff',
  '#6d8da6', '#92b1c6', '#b4cddb', '#d3e3ea', '#ecf2f0', '#bccfe0', '#ffe9bf', '#7f9c98', '#9fbdb8', '#74946a', '#9486c2', '#e6c04e', '#68864f', '#8aa56a', '#9fb664', '#b6cc7e', '#2f4020', '#4a6230', '#5f7a38',
  '#28301f', '#3c4a2a', '#586a35', '#7a8a45', '#a0a95c', '#c8c680', '#e6dfa6',
  '#3a2418', '#5e3b24', '#8a5a34', '#b98a58', '#dcbc84', '#f0deb4',
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#d4ac4e', '#2a2438', '#43386a',
];
// A MÃO DELE (o final secreto): os cinzas das salas lisas com cinco tons de pele. É a única coisa viva do quadro
export const PALETTE_MAO = [...PALETTE_BRANCO, '#38221c', '#5e3c30', '#855a46', '#b07e62', '#d2a488', '#ecccb6'];
// O AMANHECER (o final secreto): o fim da noite no alto (azul, com as últimas estrelas), o rosa e o ouro ao pé, a erva molhada ainda na sombra, a pedra lisa ao primeiro sol; e ela (o manto) e o dado
export const PALETTE_AMANHECE = [
  '#000000', '#121318', '#1f222b', '#2f333e', '#444855', '#5d6170', '#7a7d8c', '#9a9cab', '#bcbcc8', '#dcd9de', '#ffffff',
  '#1c2542', '#2c3a60', '#435683', '#6476a4', '#8c95bd', '#b3aecb', '#d8bccb', '#f0c4b8', '#ffd2a4', '#ffe6b8', '#fff6dc', '#e89a86', '#c0788a', '#8a5f86',
  '#131f22', '#1d3230', '#2a483e', '#3d624a', '#5a7f56', '#85a068', '#b6c186',
  '#4a3d42', '#6e5a58', '#94796e', '#c09c86', '#d8b496', '#e6c4a2',
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#a87a28', '#d4ac4e', '#2a2050', '#4a3a7a', '#7a5ab0', '#4a1020', '#a02840',
];
// A QUEDA (o final secreto): os cinzas das salas lisas sem o marfim, que punha uma nódoa creme onde a luz do dado bate na pedra; e os vermelhos dele
const PALETTE_QUEDA = [...PALETTE_BRANCO.filter((c) => c !== '#d6cbb0' && c !== '#efebe0'), '#3c1210', '#7c2016', '#b4604e', '#dca094', '#e8e8ee']; // (os dois rosados: o couro a clarear quando o dado se parte)
const OWN: Record<number, string[]> = { 76: PALETTE_QUEDA, 75: PALETTE_AMANHECE, 74: PALETTE_MAO, 73: PALETTE_BRASEIRO, 72: PALETTE_MANHA, 71: PALETTE_LEMBRA, 5: PALETTE_CAP5, 6: PALETTE_CAP6, 7: PALETTE_CAP7, 61: PALETTE_CASA1, 62: PALETTE_CAP7, 63: PALETTE_SEDA, 64: PALETTE_BRANCO, 65: PALETTE_BRANCO13 };
export function usePalette(ch: number) {
  if (!PALETTES[ch] && OWN[ch]) PALETTES[ch] = OWN[ch];
  return ch;
}

// NO AR (o final secreto): a paleta de cada lugar mais os vermelhos e o ouro do dado das gemas, para ele ser o mesmo em todos (chaves 80 + a do lugar)
const DO_DADO = ['#3c1210', '#5a1a10', '#7c2016', '#a8321a', '#a87a28', '#d4ac4e'];
export function paletaComDado(ch: number) {
  usePalette(ch);
  PALETTES[80 + ch] ??= [...new Set([...(PALETTES[ch] ?? PALETTES[1]), ...DO_DADO])];
  return 80 + ch;
}

// ══ RUÍDO ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function h3(x: number, y: number, z: number, s: number) {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 13.13) * 43758.5453;
  return v - Math.floor(v);
}
export function noise3(x: number, y: number, z: number, s = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fy = y - yi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);
  const L = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (i: number, j: number, k: number) => h3(xi + i, yi + j, zi + k, s);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
export function fbm(x: number, y: number, z: number, s = 0, oct = 3) {
  let a = 0;
  let k = 1;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    a += noise3(x * f, y * f, z * f, s + i * 7) * k;
    k *= 0.5;
    f *= 2.03;
  }
  return a;
}

// ══ TEXTURAS ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
export function pxTex(c: HTMLCanvasElement, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const hex = (r: number, g: number, b: number) => `rgb(${Math.max(0, Math.min(255, Math.round(r)))},${Math.max(0, Math.min(255, Math.round(g)))},${Math.max(0, Math.min(255, Math.round(b)))})`;

// ROCHA EM CAMADAS (a pedra polida mostra os estratos): faixas horizontais de tom, veios finos claros que correm meio tortos, e pontinhos.
// `base` = a cor do meio [r, g, b]; `px` = pixels do ladrilho (64 = 2 m)
export function strataTexture(seed: number, base: [number, number, number], o: { px?: number; bands?: number; veins?: number; speck?: number; vertical?: boolean } = {}) {
  const M = o.px ?? 64; // (a medida do desenho: as faixas e os veios ficam do tamanho de sempre)
  const E = VELHO ? 1 : MEIO ? 2 : 4; // (§333) quantos pixels de verdade em cada um: a régua da cantaria
  const N = M * E;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  const r = rng(seed);
  const bands = o.bands ?? 5;
  const ph = r() * 10;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const a = (o.vertical ? x : y) / E;
      const b = (o.vertical ? y : x) / E;
      // as camadas: uma onda lenta (o estrato), com a borda que treme
      const wob = Math.sin((b / M) * Math.PI * 2 + ph) * 1.5 + noise3(b * 0.15, a * 0.05, seed, 3) * 2;
      const band = Math.sin(((a + wob) / M) * Math.PI * 2 * bands + ph) * 0.5 + 0.5;
      const fine = noise3(b * 0.4, a * 0.9, seed * 0.1, 1);
      let k = 0.86 + band * 0.16 + fine * 0.05;
      if (r() < (o.speck ?? 0.02)) k *= r() < 0.5 ? 0.82 : 1.12;
      const i = (y * N + x) * 4;
      img.data[i] = base[0] * k;
      img.data[i + 1] = base[1] * k;
      img.data[i + 2] = base[2] * k;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  // os VEIOS claros (um ou dois por ladrilho), finos e meio tortos, que continuam na borda
  g.fillStyle = hex(base[0] * 1.55 + 18, base[1] * 1.55 + 18, base[2] * 1.55 + 22);
  for (let v = 0; v < (o.veins ?? 2); v++) {
    let a = r() * N;
    const slope = (r() - 0.5) * 0.5;
    let grosso = 1;
    for (let b = 0; b < N; b++) {
      a += slope + (r() - 0.5) * 0.9;
      if (r() < 0.06) grosso = 1 + Math.floor(r() * Math.max(1, E - 1)); // (o veio engrossa e afina pelo caminho)
      const aa = ((Math.round(a) % N) + N) % N;
      if (r() < 0.85) (o.vertical ? g.fillRect(aa, b, grosso, 1) : g.fillRect(b, aa, 1, grosso));
    }
  }
  return pxTex(c);
}

// ── A ROCHA POLIDA e A CALHA (cap. 5): do quadro de estilo (rooms/cap5estilo.ts); o abismo (abismo.ts) usa as mesmas ──
// o material da rocha POLIDA: o brilho comprido da chama na pedra lisa (Phong, normais suaves); o tom é o violeta frio do capítulo
export function polished(tex: THREE.Texture, color = 0xffffff, shine = 70, spec = 0x5a5070) {
  return new THREE.MeshPhongMaterial({ map: tex, color, shininess: shine, specular: spec });
}

// o fundo da calha: polido no sentido da descida (riscos compridos), com os DOIS SULCOS (os trilhos) a 0,4 m do meio, a borda clara de cada um
// pegando luz. 4 m por ladrilho, 32 px por metro
export function slideTexture(seed: number) {
  const W = 128;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const r = rng(seed);
  const streak: number[] = [];
  for (let x = 0; x < W; x++) streak.push(0.9 + r() * 0.12 + Math.sin(x * 0.7) * 0.02);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = streak[x] * (0.97 + Math.sin((y / H) * Math.PI * 2 * 2 + x * 0.05) * 0.03);
      const i = (y * W + x) * 4;
      img.data[i] = 120 * k;
      img.data[i + 1] = 108 * k;
      img.data[i + 2] = 158 * k;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  // os sulcos: escuro no meio, claro na borda de cima (o polimento de quem desceu)
  for (const off of [-0.4, 0.4]) {
    const x = Math.round(W / 2 + (off * W) / 4);
    g.fillStyle = '#16121f';
    g.fillRect(x - 1, 0, 3, H);
    g.fillStyle = '#8a80a8';
    g.fillRect(x - 2, 0, 1, H);
    g.fillRect(x + 2, 0, 1, H);
  }
  return pxTex(c);
}

// O PÓ do chão (cap. 6): cinza fino e quase liso, com uma ondulação leve (o pó que assentou, ninguém pisou)
export function dustTexture(seed: number, base: [number, number, number]) {
  const N = 64;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  const r = rng(seed);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const rip = Math.sin((x + noise3(x * 0.1, y * 0.1, seed) * 6) * 0.45) * 0.04;
      const k = 0.92 + rip + noise3(x * 0.3, y * 0.3, seed, 2) * 0.05 + (r() < 0.03 ? 0.08 : 0);
      const i = (y * N + x) * 4;
      img.data[i] = base[0] * k;
      img.data[i + 1] = base[1] * k;
      img.data[i + 2] = base[2] * k;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return pxTex(c);
}

// ══ A ROCHA POR CÓDIGO ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// Uma caixa subdividida, deformada por ruído (o deslocamento depende só da posição: as costuras da caixa não abrem). `smooth`: normais suaves
// (a rocha POLIDA, que pega um reflexo comprido); sem isso, faces chapadas (a rocha lascada, que lê em facetas no pixel). `taper` afina o alto
// (0..1), `lean` inclina (m de deslocamento em x no alto). UV em metros (`tile` m por ladrilho), projetada pela face.
export function rockGeo(w: number, h: number, d: number, o: { seed?: number; amp?: number; freq?: number; seg?: number; smooth?: boolean; taper?: number; lean?: number; leanZ?: number; tile?: number; flatBottom?: boolean } = {}) {
  const seg = o.seg ?? 6;
  const sx = Math.max(1, Math.round(seg * Math.min(3, w / Math.max(w, h, d) * 2)));
  const sy = Math.max(1, Math.round(seg * Math.min(3, h / Math.max(w, h, d) * 2)));
  const sz = Math.max(1, Math.round(seg * Math.min(3, d / Math.max(w, h, d) * 2)));
  let geo: THREE.BufferGeometry = new THREE.BoxGeometry(w, h, d, sx, sy, sz);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const amp = o.amp ?? 0.25;
  const fr = o.freq ?? 0.6;
  const s = o.seed ?? 1;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const t = (y + h / 2) / h; // 0 embaixo, 1 no alto
    const n1 = fbm(x * fr, y * fr, z * fr, s, 3);
    const n2 = fbm(x * fr + 9, y * fr + 3, z * fr - 5, s + 1, 2);
    const n3 = fbm(x * fr - 4, y * fr + 7, z * fr + 2, s + 2, 2);
    const tp = 1 - (o.taper ?? 0) * t;
    let ny = y + n2 * amp * 0.6;
    if (o.flatBottom && y < -h / 2 + 1e-3) ny = y;
    p.setXYZ(i, x * tp + n1 * amp + (o.lean ?? 0) * t * t, ny, z * tp + n3 * amp + (o.leanZ ?? 0) * t * t);
  }
  if (!o.smooth) geo = geo.toNonIndexed();
  geo.computeVertexNormals();
  worldUV(geo, o.tile ?? 2);
  return geo;
}

// UV em metros projetada pela face (a face olha mais para x, y ou z): sem esticar em lugar nenhum
export function worldUV(geo: THREE.BufferGeometry, tile = 2, off: [number, number, number] = [0, 0, 0]) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    const x = p.getX(i) + off[0];
    const y = p.getY(i) + off[1];
    const z = p.getZ(i) + off[2];
    let u: number;
    let v: number;
    if (ay >= ax && ay >= az) [u, v] = [x, z];
    else if (ax >= az) [u, v] = [z, y];
    else [u, v] = [x, y];
    uv[i * 2] = u / tile;
    uv[i * 2 + 1] = v / tile;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ══ A ESCRITA COMO LUZ ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
export const GCELL = 64; // pixels por símbolo nas faixas (a 0,35 m por símbolo dá ~180 px/m: o traço continua nítido no pixel do jogo)
const GAP = 0.4; // (em símbolos) o espaço entre palavras
// os símbolos de uma lista de palavras, com o espaço entre as palavras (null = espaço)
export function glyphSeq(words: string[]) {
  const out: (GlyphDef | null)[] = [];
  words.forEach((w, i) => {
    if (i) out.push(null);
    out.push(...glyphsOf(w));
  });
  return out;
}
// UMA FAIXA DE ESCRITA num canvas: os símbolos das palavras em fila, no desenho exato. `ink` = a cor do traço; `halo` = um brilho estreito em
// volta do traço (a escrita que é luz); `groove` = o sulco escuro por baixo (a escrita talhada); `fade` = de 0 a 1, quanto do traço falha
// (escrita velha); `lines` = várias linhas (frases) seguidas, com um espaço maior entre elas
export function glyphStrip(lines: string[][], o: { ink?: string; halo?: string; groove?: string; thick?: number; fade?: number; seed?: number; cell?: number; lineGap?: number } = {}) {
  const C = o.cell ?? GCELL;
  const seq: (GlyphDef | null | 'brk')[] = [];
  lines.forEach((l, i) => {
    if (i) seq.push('brk');
    seq.push(...glyphSeq(l));
  });
  const unit = (q: GlyphDef | null | 'brk') => (q === 'brk' ? o.lineGap ?? 1.6 : q === null ? GAP : 1);
  const units = seq.reduce((a, q) => a + unit(q), 0);
  const W = Math.ceil(units * C);
  const H = C;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const size = (C / 0.86) * 0.94 * 0.86; // (o símbolo ocupa a célula, com uma margem)
  const r = rng(o.seed ?? 7);
  let x = 0;
  for (const q of seq) {
    const u = unit(q);
    if (q && q !== 'brk') {
      const cx = x + C / 2;
      const cy = H / 2;
      if (o.halo) {
        drawGlyphPart(g, q, cx, cy, size, o.halo.replace('A', '0.10'), 1, 9);
        drawGlyphPart(g, q, cx, cy, size, o.halo.replace('A', '0.22'), 1, 5);
      }
      if (o.groove) drawGlyphPart(g, q, cx, cy, size, o.groove, 1, (o.thick ?? 2) + 3);
      drawGlyphPart(g, q, cx, cy, size, o.ink ?? '#efebe0', 1, o.thick ?? 2);
      if (o.fade) {
        // a escrita falha: apaga pedacinhos do traço
        g.globalCompositeOperation = 'destination-out';
        for (let k = 0; k < 40 * o.fade; k++) g.fillRect(Math.round(x + r() * C), Math.round(r() * H), 2 + Math.round(r() * 3), 2 + Math.round(r() * 3));
        g.globalCompositeOperation = 'source-over';
      }
    }
    x += u * C;
  }
  return { canvas: c, units, tex: pxTex(c, false) };
}

// O ATLAS dos símbolos (para a nuvem de glifos): todos os símbolos distintos das palavras dadas, um por célula, em 8 colunas
export function glyphAtlas(words: string[], o: { ink?: string; halo?: string; thick?: number; cell?: number } = {}) {
  const C = o.cell ?? GCELL;
  const seen = new Map<string, GlyphDef>();
  for (const w of words) for (const d of glyphsOf(w)) seen.set(JSON.stringify(d), d);
  const defs = [...seen.values()];
  const cols = 8;
  const rows = Math.ceil(defs.length / cols);
  const c = document.createElement('canvas');
  c.width = cols * C;
  c.height = rows * C;
  const g = c.getContext('2d')!;
  const size = (C / 0.86) * 0.94 * 0.86;
  defs.forEach((d, i) => {
    const cx = (i % cols) * C + C / 2;
    const cy = Math.floor(i / cols) * C + C / 2;
    if (o.halo) {
      drawGlyphPart(g, d, cx, cy, size, o.halo.replace('A', '0.10'), 1, 9);
      drawGlyphPart(g, d, cx, cy, size, o.halo.replace('A', '0.22'), 1, 5);
    }
    drawGlyphPart(g, d, cx, cy, size, o.ink ?? '#efebe0', 1, o.thick ?? 2);
  });
  const tex = pxTex(c, false);
  tex.flipY = true;
  return { tex, n: defs.length, uv: (i: number): [number, number, number, number] => {
    const k = i % defs.length;
    const u0 = (k % cols) / cols;
    const v1 = 1 - Math.floor(k / cols) / rows;
    return [u0, v1 - 1 / rows, u0 + 1 / cols, v1];
  } };
}

// A NUVEM DE GLIFOS: quadradinhos de escrita soltos no ar (uma malha só, um desenho). Cada um: centro, para onde olha, tamanho, giro no
// próprio plano e as UVs no atlas. No shader, cada um respira (sobe e desce uns cm, devagar, cada um no seu tempo)
export interface GlyphQuad {
  p: THREE.Vector3;
  n: THREE.Vector3;
  s: number;
  roll?: number;
  uv: [number, number, number, number];
  bob?: number; // amplitude (m)
}
export function glyphCloud(quads: GlyphQuad[], tex: THREE.Texture, color = 0xffffff, opacity = 1, additive = false) {
  const pos = new Float32Array(quads.length * 4 * 3);
  const uvs = new Float32Array(quads.length * 4 * 2);
  const ph = new Float32Array(quads.length * 4 * 2);
  const idx: number[] = [];
  const up = new THREE.Vector3();
  const right = new THREE.Vector3();
  quads.forEach((q, k) => {
    const n = q.n.clone().normalize();
    up.set(0, 1, 0);
    if (Math.abs(n.y) > 0.95) up.set(0, 0, -1);
    right.crossVectors(up, n).normalize();
    up.crossVectors(n, right).normalize();
    const cr = Math.cos(q.roll ?? 0);
    const sr = Math.sin(q.roll ?? 0);
    const R = right.clone().multiplyScalar(cr).addScaledVector(up, sr);
    const U = up.clone().multiplyScalar(cr).addScaledVector(right, -sr);
    const h = q.s / 2;
    const corners = [[-h, -h], [h, -h], [h, h], [-h, h]];
    const [u0, v0, u1, v1] = q.uv;
    const cuv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    const pk = Math.random() * 6.28;
    corners.forEach(([a, b], j) => {
      const o = (k * 4 + j) * 3;
      pos[o] = q.p.x + R.x * a + U.x * b;
      pos[o + 1] = q.p.y + R.y * a + U.y * b;
      pos[o + 2] = q.p.z + R.z * a + U.z * b;
      uvs[(k * 4 + j) * 2] = cuv[j][0];
      uvs[(k * 4 + j) * 2 + 1] = cuv[j][1];
      ph[(k * 4 + j) * 2] = pk;
      ph[(k * 4 + j) * 2 + 1] = q.bob ?? 0.04;
    });
    const b = k * 4;
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('aPh', new THREE.BufferAttribute(ph, 2));
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity, alphaTest: additive ? 0 : 0.35, side: THREE.DoubleSide, depthWrite: !additive, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = fxClock;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aPh; uniform float uT;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += sin(uT * 0.55 + aPh.x) * aPh.y; transformed.x += cos(uT * 0.37 + aPh.x * 1.7) * aPh.y * 0.5;');
  };
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = additive ? 4 : 0;
  return m;
}

// UMA FAIXA DE ESCRITA COMO PLANO no mundo: começa em `a`, corre na direção `dir` por `len` m (a textura se repete), com `h` m de altura, a
// face virada para `n`. Material sem luz (a escrita É a luz) ou com luz (`lit`: a escrita na pedra, que recebe a luz da sala)
export function stripMesh(strip: { canvas: HTMLCanvasElement; units: number }, a: THREE.Vector3, dir: THREE.Vector3, n: THREE.Vector3, len: number, h: number, o: { color?: number; opacity?: number; lit?: boolean; offset?: number; taper?: number; additive?: boolean } = {}) {
  const tex = pxTex(strip.canvas, true);
  tex.wrapT = THREE.ClampToEdgeWrapping;
  const stripLen = strip.units * h; // (um símbolo é quadrado: h m de largura)
  tex.repeat.set(len / stripLen, 1);
  tex.offset.set(o.offset ?? 0, 0);
  const d = dir.clone().normalize();
  const up = new THREE.Vector3().crossVectors(n.clone().normalize(), d).normalize();
  const t = o.taper ?? 1; // o fim da faixa mais fino (as linhas que convergem para o centro)
  const P = [a.clone().addScaledVector(up, -h / 2), a.clone().addScaledVector(d, len).addScaledVector(up, (-h / 2) * t), a.clone().addScaledVector(d, len).addScaledVector(up, (h / 2) * t), a.clone().addScaledVector(up, h / 2)];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.flatMap((v) => [v.x, v.y, v.z])), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Array(4).fill([n.x, n.y, n.z]).flat()), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const mat = o.lit
    ? new THREE.MeshLambertMaterial({ map: tex, color: o.color ?? 0xffffff, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
    : new THREE.MeshBasicMaterial({ map: tex, color: o.color ?? 0xffffff, transparent: true, opacity: o.opacity ?? 1, alphaTest: o.additive ? 0 : 0.3, side: THREE.DoubleSide, depthWrite: !o.additive, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const m = new THREE.Mesh(geo, mat);
  if (o.additive) m.renderOrder = 4;
  return m;
}
