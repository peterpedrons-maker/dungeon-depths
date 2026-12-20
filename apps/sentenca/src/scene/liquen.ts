// O LÍQUEN DAS SALAS (o capítulo 4 em diante; DIRECAO_DE_ARTE.md §4.2b): a luz fria que substitui o céu. Nasce onde a água passa (as trincas
// molhadas, os escorridos, a linha d'água, o pé das paredes, a beira das poças), mais denso perto da água.
// (cenógrafo, 20/12, DESIGN.md §247: o desenho novo) Antes cada mancha era um quadrado pontilhado com uma nuvem de pontinhos soltos por cima: de
// perto lia como confete ou tinta fosforescente, e numa coluna os pontos ficavam no ar. Agora o líquen é PIXEL ART desenhado: um atlas pequeno
// (128 px, feito uma vez) com COLÔNIAS orgânicas (rosetas de bordo pontilhado, o miolo mais claro), FAIXAS de linha d'água (densas embaixo, rareando
// para cima, com uns fios subindo), FIOS de escorrido (a água que serpenteia e as contas que ela deixa) e PINTAS soltas. Cada pedaço é um quad
// recortado (opaco, sem transparência) na mesma densidade de pixel (~70 px por metro, um pouco mais fina que a pedra), e só os pixels mais claros
// respiram. Quatro tons: o musgo escuro (quase a pedra, só esverdeada), o verde-cobre baixo, o médio e o claro (pouco, em contas).
// Regras: nunca a menos de 1,5 m de uma escrita, de uma lousa ou de um soquete; nunca colado numa casa da Troca (o ✕ é do mesmo verde: a sala
// passa `longe`); nunca pisca nem acompanha o caminho do puzzle. No ESCURO da Casa ele apaga junto (`fxDim`). Um desenho só por sala.
import * as THREE from 'three';
import { fxClock, fxDim } from './fx';
import { configStore } from '../story/config';

const VS = /* glsl */ `
  attribute float aPh;
  varying vec2 vUv; varying float vPh;
  void main(){
    vUv = uv; vPh = aPh;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const FS = /* glsl */ `
  uniform sampler2D uAtlas; uniform float uT; uniform float uMov; uniform float uDim; uniform float uK;
  varying vec2 vUv; varying float vPh;
  void main(){
    vec4 c = texture2D(uAtlas, vUv);
    if (c.a < 0.5) discard;
    // (só as contas claras respiram, devagar e cada colônia no seu tempo; o resto é a cor parada do líquen)
    float resp = c.a > 0.95 ? 0.78 + 0.22 * sin(uT * 0.6 * uMov + vPh) : 1.0;
    float dim = max(uDim, 0.12);
    gl_FragColor = vec4(c.rgb * resp * dim * uK, 1.0);
  }`;

// ── O ATLAS (4 × 4 células de 32 px) ──
const CELL = 32;
const N = 4;
const TONS: [number, number, number][] = [
  [30, 62, 54], // 0 o musgo escuro (a base: quase a pedra molhada)
  [40, 104, 90], // 1 o verde-cobre baixo
  [64, 152, 130], // 2 o médio
  [160, 236, 208], // 3 o claro (as contas: respiram)
];
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
// as células: 0..5 colônias, 6..8 faixas de linha d'água, 9..12 fios de escorrido, 13..15 pintas
export const LQ = { colonia: [0, 1, 2, 3, 4, 5], faixa: [6, 7, 8], fio: [9, 10, 11, 12], pinta: [13, 14, 15] };
let atlas: THREE.CanvasTexture | null = null;
function atlasLiquen() {
  if (atlas) return atlas;
  const S = CELL * N;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d')!;
  const img = g.createImageData(S, S);
  let s = 90417;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  const put = (cell: number, x: number, y: number, tom: number) => {
    if (x < 0 || y < 0 || x >= CELL || y >= CELL) return;
    const px = (cell % N) * CELL + x;
    const py = Math.floor(cell / N) * CELL + y;
    const i = (py * S + px) * 4;
    const c = TONS[tom];
    img.data[i] = c[0];
    img.data[i + 1] = c[1];
    img.data[i + 2] = c[2];
    img.data[i + 3] = tom === 3 ? 255 : 200;
  };
  // o campo de uma colônia: a soma de uns lóbulos (a roseta torta); `f` de 0 (fora) a 1 (o miolo)
  const lobos = (cx: number, cy: number, R: number, n: number) => Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2 + r() * 0.9;
    const d = k === 0 ? 0 : R * (0.35 + r() * 0.4);
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: R * (k === 0 ? 0.75 : 0.4 + r() * 0.35) };
  });
  const campo = (L: { x: number; y: number; r: number }[], x: number, y: number) => {
    let f = 0;
    for (const l of L) f = Math.max(f, 1 - Math.hypot(x - l.x, y - l.y) / l.r);
    return f;
  };
  const colonia = (cell: number, cx: number, cy: number, R: number) => {
    const L = lobos(cx, cy, R, 4 + Math.floor(r() * 3));
    for (let y = 0; y < CELL; y++)
      for (let x = 0; x < CELL; x++) {
        const f = campo(L, x + 0.5, y + 0.5);
        if (f <= 0) continue;
        const b = BAY[(y & 3) * 4 + (x & 3)];
        // (a borda some em degraus de pixel: o pontilhado ordenado, nunca o ruído)
        if (f < 0.32 && b > f * 2.4) continue;
        let tom = f > 0.62 ? 2 : f > 0.3 ? 1 : 0;
        // (a roseta: o anel claro um pouco por dentro da borda, o miolo um tom abaixo, como o líquen de verdade)
        if (f > 0.82) tom = 1;
        if (tom === 2 && r() < 0.1) tom = 3;
        put(cell, x, y, tom);
      }
    // umas contas claras (1 a 2 px juntos) no anel
    for (let k = 0; k < 2 + Math.floor(r() * 3); k++) {
      const l = L[Math.floor(r() * L.length)];
      const a = r() * Math.PI * 2;
      const x = Math.round(l.x + Math.cos(a) * l.r * 0.5);
      const y = Math.round(l.y + Math.sin(a) * l.r * 0.5);
      put(cell, x, y, 3);
      if (r() < 0.5) put(cell, x + 1, y, 3);
    }
  };
  // 0..5: colônias de tamanhos diferentes (uma grande com satélites, duas médias juntas, uma pequena)
  colonia(0, 16, 16, 10);
  colonia(1, 14, 17, 8);
  colonia(1, 23, 10, 4);
  colonia(2, 12, 13, 6);
  colonia(2, 21, 21, 6);
  colonia(3, 16, 16, 5);
  colonia(3, 7, 24, 2.5);
  colonia(4, 17, 15, 12);
  colonia(5, 11, 20, 7);
  colonia(5, 22, 12, 5);
  colonia(5, 24, 24, 2.5);
  // 6..8: as FAIXAS da linha d'água (a borda de baixo da célula é a água): uma fileira de rosetas encavaladas, grossas rente à água, menores e
  // mais ralas para cima (nada de fios em pé: liam como capim)
  for (const cell of [6, 7, 8]) {
    const L: { x: number; y: number; r: number }[] = [];
    for (let x = -2; x < CELL + 4; x += 3 + Math.floor(r() * 3)) L.push({ x, y: CELL - 1 - r() * 3, r: 4 + r() * 5 });
    for (let k = 0; k < 4; k++) L.push({ x: r() * CELL, y: CELL - 9 - r() * 8, r: 2 + r() * 2.5 });
    for (let y = 0; y < CELL; y++)
      for (let x = 0; x < CELL; x++) {
        const f = campo(L, x + 0.5, y + 0.5);
        if (f <= 0) continue;
        const b = BAY[(y & 3) * 4 + (x & 3)];
        if (f < 0.35 && b > f * 2.2) continue;
        let tom = f > 0.6 ? 2 : f > 0.28 ? 1 : 0;
        if (f > 0.85) tom = 1;
        if (tom === 2 && r() < 0.07) tom = 3;
        put(cell, x, y, tom);
      }
  }
  // 9..12: os FIOS de escorrido (de cima a baixo da célula, contínuos de uma para a outra: a célula começa e acaba no meio)
  for (const cell of [9, 10, 11, 12]) {
    let x = 16;
    let w = 1;
    let seco = 0; // (trechos em que a pedra seca: o fio falha)
    for (let y = 0; y < CELL; y++) {
      // (volta para o meio no fim: o fio emenda na célula de baixo)
      const volta = y > CELL - 8 ? Math.sign(16 - x) : 0;
      if (volta) x += volta;
      else if (r() < 0.3) x += r() < 0.5 ? -1 : 1;
      x = Math.max(11, Math.min(21, x));
      if (r() < 0.15) w = 1 + Math.floor(r() * 3);
      if (seco > 0) {
        seco--;
        if (r() < 0.3) put(cell, x, y, 0);
        continue;
      }
      if (r() < 0.06) seco = 2 + Math.floor(r() * 4);
      // (o fio é a pedra MOLHADA, o musgo escuro; o verde aceso só aqui e ali, onde a água para)
      const aceso = r() < 0.3;
      for (let k = 0; k < w; k++) put(cell, x + k - (w >> 1), y, aceso && k === 0 ? 1 : 0);
      if (r() < 0.5) put(cell, x - (w >> 1) - 1, y, 0);
      // (as contas: a água para e o líquen engrossa, uma roseta pequena de lado)
      if (r() < 0.08) {
        const sx = x + (r() < 0.5 ? -2 : 2);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (Math.abs(dx) + Math.abs(dy) < 2 || r() < 0.3) put(cell, sx + dx, y + dy, dx === 0 && dy === 0 ? (r() < 0.5 ? 3 : 2) : 1);
      }
    }
  }
  // 13..15: PINTAS soltas (grupinhos de 1 a 4 px)
  for (const cell of [13, 14, 15]) {
    for (let k = 0; k < 6 + Math.floor(r() * 5); k++) {
      const x = 4 + Math.floor(r() * 24);
      const y = 4 + Math.floor(r() * 24);
      put(cell, x, y, r() < 0.25 ? 2 : 1);
      if (r() < 0.6) put(cell, x + 1, y, 0);
      if (r() < 0.4) put(cell, x, y + 1, r() < 0.3 ? 3 : 1);
    }
  }
  g.putImageData(img, 0, 0);
  atlas = new THREE.CanvasTexture(cv);
  atlas.magFilter = THREE.NearestFilter;
  atlas.minFilter = THREE.NearestFilter;
  atlas.generateMipmaps = false;
  atlas.colorSpace = THREE.SRGBColorSpace;
  return atlas;
}

const PX = 0.45; // o tamanho (m) de uma célula no mundo (~71 px por metro)

export interface Liquen {
  // uma COLÔNIA (com satélites, quando é grande) na superfície de normal `n` (unitária), centrada em `p`; `raio` (m) é o tamanho dela
  mancha(p: THREE.Vector3, n: THREE.Vector3, raio: number, n0?: number): void;
  // um ESCORRIDO: o fio d'água que desce a pedra de `a` a `b` (serpenteando), com as colônias que engrossam embaixo, onde a água junta
  escorrido(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, quantas: number, raio?: number): void;
  // a LINHA D'ÁGUA (ou o pé molhado de uma parede, ou a beira de uma poça no chão): uma faixa de `a` a `b`, a borda de baixo rente à água; no chão
  // (`n` para cima), `para` diz para que lado a faixa cresce (o lado seco)
  faixa(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, o?: { alto?: number; para?: THREE.Vector3; falhas?: number }): void;
  // um FIO numa COLUNA redonda: o meio em (cx, cz), o raio em cada altura `r(y)`, de y0 (pé) a y1, no ângulo `ang` (rad; 0 = +x)
  fioColuna(cx: number, cz: number, r: (y: number) => number, y0: number, y1: number, ang: number): void;
  malha(): THREE.Mesh | null;
  readonly n: number;
}

// `longe`: pontos (x, y, z, r) que o líquen evita (as casas, as escritas); `seed` deixa cada sala com o seu desenho
export function criaLiquen(o: { seed: number; longe?: [number, number, number, number][]; forca?: number }): Liquen {
  const cfg = configStore.get();
  const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const pouco = cfg.quality === 'baixa' ? 0.55 : cfg.quality === 'media' || COARSE ? 0.8 : 1;
  let s = o.seed >>> 0 || 1;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  const P: number[] = [];
  const U: number[] = [];
  const F: number[] = [];
  const idx: number[] = [];
  let feitas = 0;
  let camada = 0; // (cada pedaço um tico mais à frente do anterior: dois pedaços que se cobrem nunca brigam pelo mesmo plano)
  const t1 = new THREE.Vector3();
  const t2 = new THREE.Vector3();
  const w = new THREE.Vector3();
  const c = new THREE.Vector3();
  const livre = (p: THREE.Vector3) => !(o.longe ?? []).some(([x, y, z, rr]) => Math.hypot(p.x - x, p.y - y, p.z - z) < rr);
  const base = (n: THREE.Vector3, up?: THREE.Vector3) => {
    // a base da superfície: t1 «ao longo», t2 «para cima» (no chão, t2 vai para `up`, ou para o norte)
    if (Math.abs(n.y) > 0.7) {
      if (up) t2.copy(up).setY(0).normalize();
      else t2.set(0, 0, -1);
      t1.crossVectors(t2, n).normalize();
    } else {
      t1.set(-n.z, 0, n.x).normalize();
      t2.set(0, 1, 0);
    }
  };
  // um pedaço: a célula `cell` do atlas, no meio `p`, de tamanho `k` (× PX), espelhado ou não
  const quad = (p: THREE.Vector3, n: THREE.Vector3, cell: number, k: number, ph: number, espelho = false, alto = 1) => {
    if (!livre(p)) return;
    const bi = P.length / 3;
    camada = (camada + 1) % 7;
    c.copy(p).addScaledVector(n, 0.01 + camada * 0.0016);
    const hw = (PX * k) / 2;
    const hh = (PX * k * alto) / 2;
    const u0 = (cell % N) / N;
    const v1 = 1 - Math.floor(cell / N) / N;
    const u1 = u0 + 1 / N;
    const v0 = v1 - 1 / N;
    for (const [da, db, u, v] of [
      [-1, -1, espelho ? u1 : u0, v0],
      [1, -1, espelho ? u0 : u1, v0],
      [1, 1, espelho ? u0 : u1, v1],
      [-1, 1, espelho ? u1 : u0, v1],
    ]) {
      w.copy(c).addScaledVector(t1, da * hw).addScaledVector(t2, db * hh);
      P.push(w.x, w.y, w.z);
      U.push(u, v);
      F.push(ph);
    }
    idx.push(bi, bi + 1, bi + 2, bi, bi + 2, bi + 3);
  };
  const pick = (l: number[]) => l[Math.floor(r() * l.length)];
  const L: Liquen = {
    get n() {
      return feitas;
    },
    mancha(p, n, raio) {
      if (!livre(p) || r() > pouco) return;
      feitas++;
      base(n);
      const ph = r() * 6.28;
      // (o tamanho em dois degraus só, para o pixel não mudar de tamanho de uma mancha para a outra)
      const k = raio > 0.07 ? 1 : 0.75;
      quad(p, n, pick(LQ.colonia), k, ph, r() < 0.5);
      // as grandes ganham satélites (a colônia cresce em volta, nunca um disco só)
      if (raio > 0.07) for (let i = 0; i < 1 + Math.floor(r() * 2); i++) {
        const q = p.clone().addScaledVector(t1, (r() - 0.5) * PX * 1.1).addScaledVector(t2, (r() - 0.7) * PX * 0.8);
        quad(q, n, r() < 0.6 ? pick(LQ.pinta) : pick(LQ.colonia), 0.75, ph + r(), r() < 0.5);
      }
    },
    escorrido(a, b, n, quantas, raio = 0.06) {
      if (r() > pouco + 0.1) return;
      base(n);
      const len = a.distanceTo(b);
      const ph = r() * 6.28;
      const f1 = 1.3 + r() * 2;
      const fio = PX * 0.75; // (o fio em células de 0,34 m, uma embaixo da outra)
      const m = Math.max(1, Math.round(len / fio));
      const p = new THREE.Vector3();
      const ao = (t: number) => {
        p.copy(a).lerp(b, t);
        return p.addScaledVector(t1, 0.1 * Math.sin(t * f1 * 3.1 + ph));
      };
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m;
        // (no alto, onde a pedra seca, o fio falha)
        if (t < 0.35 && r() < 0.45 - t) continue;
        quad(ao(t).clone(), n, pick(LQ.fio), 0.75, ph + i * 0.7, false);
      }
      // as colônias: poucas no alto, mais e maiores embaixo, onde a água para
      const nc = Math.max(1, Math.round(quantas * 0.18 * pouco));
      for (let i = 0; i < nc; i++) {
        const t = Math.pow(r(), 0.45);
        const q = ao(t).clone().addScaledVector(t1, (r() - 0.5) * 0.25);
        feitas++;
        quad(q, n, t > 0.7 ? pick(LQ.colonia) : pick(LQ.pinta), t > 0.75 && raio > 0.045 ? 1 : 0.75, ph + r() * 6, r() < 0.5);
      }
      // o pé: a água junta e o líquen se abre numa faixa curta
      const pe = b.clone().addScaledVector(t2, PX * 0.3);
      quad(pe, n, pick(LQ.faixa), 0.75, ph + 1.3, r() < 0.5);
    },
    faixa(a, b, n, op = {}) {
      base(n, op.para);
      const len = a.distanceTo(b);
      const k = op.alto ?? 1;
      const passo = PX * 0.72;
      const m = Math.max(1, Math.round(len / passo));
      const ph = r() * 6.28;
      const p = new THREE.Vector3();
      for (let i = 0; i < m; i++) {
        if (r() < (op.falhas ?? 0.18) || r() > pouco + 0.1) continue;
        feitas++;
        p.copy(a).lerp(b, (i + 0.25 + r() * 0.5) / m).addScaledVector(t2, (PX * k) / 2 - 0.02);
        quad(p, n, pick(LQ.faixa), k, ph + i * 0.9, r() < 0.5);
        // (aqui e ali uma colônia acima da faixa)
        if (r() < 0.25) quad(p.clone().addScaledVector(t2, PX * k * 0.55).addScaledVector(t1, (r() - 0.5) * 0.3), n, pick(LQ.pinta), 0.75, ph + r() * 6, r() < 0.5);
      }
    },
    fioColuna(cx, cz, rr, y0, y1, ang) {
      if (r() > pouco + 0.1) return;
      const fio = PX * 0.6;
      const m = Math.max(1, Math.round((y1 - y0) / fio));
      const ph = r() * 6.28;
      const nn = new THREE.Vector3();
      const p = new THREE.Vector3();
      const em = (y: number, da: number) => {
        const a = ang + da;
        nn.set(Math.cos(a), 0, Math.sin(a));
        p.set(cx + nn.x * rr(y), y, cz + nn.z * rr(y));
        base(nn);
        return p;
      };
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m;
        if (t > 0.7 && r() < (t - 0.6) * 1.5) continue; // (no alto, seco)
        const y = y0 + (y1 - y0) * t;
        const da = 0.12 * Math.sin(t * 7 + ph);
        // (as células do fio são estreitas no meio da célula: o quad, plano, quase não sai da pedra curva)
        quad(em(y, da).clone(), nn.clone(), pick(LQ.fio), 0.6, ph + i, false);
        if (t < 0.45 && r() < 0.35) {
          feitas++;
          quad(em(y, da + (r() - 0.5) * 0.4).clone(), nn.clone(), pick(LQ.pinta), 0.6, ph + r() * 6, r() < 0.5);
        }
      }
    },
    malha() {
      if (!idx.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setAttribute('aPh', new THREE.Float32BufferAttribute(F, 1));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new THREE.ShaderMaterial({
        uniforms: { uAtlas: { value: atlasLiquen() }, uT: fxClock, uDim: fxDim, uMov: { value: cfg.reduceMotion ? 0 : 1 }, uK: { value: o.forca ?? 1 } },
        vertexShader: VS,
        fragmentShader: FS,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const me = new THREE.Mesh(g, m);
      me.userData.noPlan = true;
      me.userData.noCollide = true;
      me.renderOrder = 1;
      return me;
    },
  };
  return L;
}
