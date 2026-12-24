// A ARTE DE «FOLHA DE ROSTO» (cap. 6, s1, chave «Papel em Pé»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6papelempe.ts.
//  · AS LÂMINAS são de c6kit.ts com a pedra de c6arte.ts: a frase de cada uma é a luz da cela. A lisa é a única sem lasca, sem veio e sem luz.
//  · A FRESTA: um corte reto na lisa; dali para fora a rocha se abre, e quem encosta nela vê a parede inteira do fundo da s15 (`paredeDoFundo`): fiada
//    sobre fiada de pedra saliente, cada uma com a sua linha. É a coisa mais clara do capítulo. Uma réstia dela entra na sala.
//  · A ÁGUA desce por uma racha da parede do norte, corre rente ao patamar e some na trinca.
import * as THREE from 'three';
import { superficie } from '../agua';
import { glyphStrip, rng } from '../fundo';
import { fxClock, fxDim } from '../fx';
import type { Kit } from '../kit';
import { chainGeometry } from '../peso';
import { ecoRalo, enfeite, graos, lascas, Luz6, paredeDeFolhas, pedra6, texturaFolhas } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// a réstia da fresta: um leque que se abre para dentro, desce até o chão e para na lâmina do oeste (uX.x = quanto ela está aberta)
const RESTIA = /* glsl */ `{
  float dx = P6.x + 7.0;
  if (dx > 0.02 && P6.x < mix(-1.9, 3.1, uX.x)) {
    float meia = 0.2 + dx * 0.15;
    float fz = 1.0 - smoothstep(meia * 0.75, meia * 1.1, abs(P6.z + 2.5));
    float baixo = 0.9 - max(dx - 0.6, 0.0) * 0.5;
    float fy = smoothstep(baixo - 0.1, baixo + 0.15, P6.y) * (1.0 - smoothstep(6.2, 7.0 + dx * 0.1, P6.y));
    ex6 += fz * fy * (N6.y > 0.6 ? 0.95 : 0.62 * max(-N6.x, 0.0)) * (1.0 - dx * 0.035);
  }
}`;

export interface SalaS1 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  fresta: { z: number[]; y: number[]; fundo: { x: number; z: number[]; y: number[] } };
  agua: { x: number[]; z: number[]; trinca: number };
  misula: { rect: number[]; y: number; alto: number };
  placa: { p: number[]; pedra: number[] };
}

export function comecaS1() {
  const U = new Luz6();
  U.extra = RESTIA;
  return {
    U,
    rocha: pedra6(U, { tom: 0.8 }),
    lisa: pedra6(U, { liso: 1, tom: 1.05, amb: 0.19 }),
    chao: pedra6(U, {
      chao: true, lajes: [1.5, 0.95], tom: 0.92,
      extra: '{ vec2 q = abs(P6.xz - vec2(3.7, -13.0)) - vec2(0.3, 4.9); ex6 -= 0.2 * (1.0 - smoothstep(0.0, 0.3, length(max(q, 0.0)) + 0.12 * (ru6(P6.xz * 5.0) - 0.5))); }',
    }),
    degrau: pedra6(U, { tom: 1.18, amb: 0.2 }),
    pecas: pedra6(U, { geo: true }),
  };
}
type Mats = ReturnType<typeof comecaS1>;

// ══ A CAIXA DA SALA ══ (antes do `kit.bake()`)
export function caixaS1(kit: Kit, A: Mats, S: SalaS1) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const M = new Malha(6101);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const fora = (r: [number, number, number, number][]) => (a0: number, a1: number, h0: number, h1: number) => !r.some(([x0, y0, x1, y1]) => a1 > x0 && a0 < x1 && h1 > y0 && h0 < y1);
  paredeDeFolhas(M, sul, X0, X1, 0, H);
  // (a porta e a frase dela ficam em pedra lisa; o filete desce por uma lasca funda)
  paredeDeFolhas(M, norte, X0, X1, 0, H, { alt: 2.6, tem: fora([[-1.75, 0, 1.75, 4.3], [3.25, 0, 4.15, 3.2]]) });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { tem: fora([[-16.75, 0, -13.25, 5.6]]) });
  paredeDeFolhas(M, oeste, Z0, -9.15, 0, H);
  // no teto, as pontas das folhas que não chegaram embaixo
  const r = rng(6102);
  for (let k = 0; k < 34; k++) {
    const [x, z] = [X0 + 0.4 + r() * (X1 - X0 - 0.8), Z0 + 0.6 + r() * (Z1 - Z0 - 1.2)];
    const [w, h] = [0.7 + r() * 1.7, 0.8 + r() * r() * 4.2];
    const em: Em = r() < 0.62 ? (a, hh, d) => V(x + d, hh, z + a) : (a, hh, d) => V(x + a, hh, z + d);
    const q = r() * 0.5;
    M.bloco([[-w / 2 + 0.15, H - h + q], [w / 2 - 0.1, H - h - q * 0.4], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.09, em, { k: 0.9, costas: true });
  }
  // as lascas de uma lâmina que se partiu: no canto do sudeste, atrás de quem desce
  lascas(M, sul, 4.4, 5, 6103, { alt: 1.5 });
  lascas(M, leste, -4.4, 3, 6104, { alt: 1.0 });
  lascas(M, norte, -6.6, 5, 6105, { alt: 1.3 });
  kit.group.add(M.malha(A.pecas));
}

// ══ A FRESTA ══
export function frestaS1(kit: Kit, A: Mats, S: SalaS1) {
  const { X0 } = S.caixa;
  const [z0, z1] = S.fresta.z;
  const [y0, y1] = S.fresta.y;
  const F = S.fresta.fundo;
  const zm = (z0 + z1) / 2;
  const XB = -11; // onde a rocha acaba e a s15 começa
  const xa = X0 - 0.14;
  // a goela: do corte de meio metro, a rocha se abre para os lados (o peitoril e o alto ficam retos: o que ele esconde continua escondido)
  const M = new Malha(6110);
  const N = 7;
  const larg = (u: number) => 0.25 + 1.75 * Math.pow(u, 1.25);
  for (const s of [-1, 1])
    for (let i = 0; i < N; i++) {
      const [u, v] = [i / N, (i + 1) / N];
      const X = (t: number) => xa + (XB - xa) * t;
      let h = y0 - 0.02;
      while (h < y1) {
        const t = Math.min(y1 + 0.02, h + 0.7 + M.r() * 1.6);
        const [ja, jb] = i ? [(M.r() - 0.2) * 0.05, (M.r() - 0.2) * 0.05] : [0, 0];
        const p = (tt: number, hh: number, j: number) => V(X(tt), hh, zm + s * (larg(tt) + j));
        const ps = [p(u, h, ja), p(v, h, jb), p(v, t, jb), p(u, t, ja)];
        M.face(ps, V(-0.4, 0, -s), 0.95 + M.r() * 0.25, ps.map((q) => [q.x / 4, q.y / 4]));
        h = t;
      }
    }
  for (const [y, n] of [[y0, 1], [y1, -1]] as const)
    for (let i = 0; i < N; i++) {
      const [u, v] = [i / N, (i + 1) / N];
      const X = (t: number) => xa + (XB - xa) * t;
      const ps = [V(X(u), y, zm - larg(u) - 0.06), V(X(v), y, zm - larg(v) - 0.06), V(X(v), y, zm + larg(v) + 0.06), V(X(u), y, zm + larg(u) + 0.06)];
      M.face(ps, V(0, n, 0), n > 0 ? 1.15 : 0.7, ps.map((q) => [q.z / 4, q.x / 4]));
    }
  kit.group.add(M.malha(pedra6(A.U, { geo: true, lado: THREE.DoubleSide })));
  A.U.linha(V(XB - 0.4, y0 + 0.4, zm), V(XB - 0.4, y1 - 0.4, zm), null, { forca: 2.4, alcance: 4.8 });
  kit.group.add(paredeDoFundo(F, XB));
}

// A PAREDE DO FUNDO DA S15: fiadas de pedra, cada uma com a sua saída, e uma linha inteira de escrita em cada (as frases com CONFIRMADO do capítulo,
// docs/cap6/textos.md §3.7). A luz é dela: cada linha acende a sua pedra, o alto da fiada de baixo e as paredes dos lados. Um desenho só
function paredeDoFundo(F: SalaS1['fresta']['fundo'], XB: number) {
  const FR = [['tempo', 'ir', 'conf'], ['sino', 'dizer', 'tempo', 'conf'], ['n2', 'pequeno', 'igual', 'grande', 'conf'], ['todos', 'ir', 'conf'], ['dizer', 'igual', 'fazer', 'conf'], ['n1', 'mais', 'n1', 'igual', 'n2', 'conf'], ['fogo', 'ir', 'escuro', 'vir', 'conf'], ['alguem', 'vir', 'depois', 'conf']];
  // as oito linhas numa folha: cada uma dá a volta certa na largura (repete sem emenda)
  const [W, CEL] = [1024, 64];
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [W, CEL * 8];
  const g = cv.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, CEL * 8);
  const prop = FR.map((f, i) => {
    const s = glyphStrip([f, FR[(i + 3) % 8], FR[(i + 5) % 8], []], { ink: '#fff', thick: 6, seed: 6170 + i }).canvas;
    const alt = Math.min(CEL - 14, (W * s.height) / s.width);
    g.drawImage(s, 0, i * CEL + (CEL - alt) / 2, W, alt);
    return W / alt;
  });
  const at = new THREE.CanvasTexture(cv);
  at.wrapS = THREE.RepeatWrapping;
  at.minFilter = THREE.LinearMipmapLinearFilter;
  at.magFilter = THREE.LinearFilter;
  at.anisotropy = 4;

  const pos: number[] = [];
  const uv: number[] = [];
  const dado: number[] = []; // a luz, o tom, se tem escrita, se a camada da pedra corre em pé
  const r = rng(6111);
  const quad = (p: THREE.Vector3[], q: [number, number][] | null, luz: number | number[], tom: number, pe = 0) => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(p[i].x, p[i].y, p[i].z);
      uv.push(...(q ? q[i] : [0, 0]));
      dado.push(Array.isArray(luz) ? luz[i] : luz, tom, q ? 1 : 0, pe);
    }
  };
  const [zA, zB] = F.z;
  const [yA, yB] = F.y;
  const passo = [1, 0.86, 1.5, 0.86, 1, 1.18, 0.86, 1.34, 0.86];
  let y = yA;
  const sai = (k: number) => 0.14 + 0.62 * ((k * 0.618) % 1) * (k % 2 ? 1 : 0.55) + (passo[k % passo.length] > 1.3 ? 0.3 : 0);
  for (let k = 0; y < yB - 0.3; k++) {
    const h = 1.12 * passo[k % passo.length];
    const li = (k * 3) % 8;
    const P = prop[li] * h * 0.68; // (de quantos em quantos metros a linha se repete)
    const alt = 0.68 * h * (CEL / (W / prop[li])); // (a célula inteira, com as margens)
    const v0 = 1 - (li + 1) / 8;
    const base = sai(k);
    const topo = 0.8 - 0.62 * Math.max(0, Math.min(1, (sai(k + 1) - base) * 2.2)); // (a fiada de cima, mais para fora, faz sombra nesta)
    const des = r() * P;
    let z = zA;
    // o alto mais escuro: a parede não acaba, some
    const some = 1 - 0.55 * THREE.MathUtils.smoothstep(y, 1.5, 8);
    while (z < zB - 0.01) {
      const w = Math.min(zB - z, 1.1 + r() * 2.7);
      const b = zB - z - w < 0.6 ? zB : z + w;
      const x = F.x + base + (r() - 0.5) * 0.16;
      const [a0, a1, h0, h1] = [z + 0.015, b - 0.015, y + 0.05, y + h - 0.03];
      const tom = (0.72 + r() * 0.5) * some;
      const U = (zz: number, yy: number): [number, number] => [-(zz + des) / P, v0 + ((yy - (y + h / 2)) / alt + 0.5) / 8];
      quad([V(x, h0, a1), V(x, h0, a0), V(x, h1, a0), V(x, h1, a1)], [U(a1, h0), U(a0, h0), U(a0, h1), U(a1, h1)], [0.86, 0.86, topo, topo], tom);
      quad([V(x, h1, a1), V(x, h1, a0), V(F.x, h1, a0), V(F.x, h1, a1)], null, [1.7, 1.7, 0.6, 0.6], tom); // o alto da fiada, aceso pela linha de cima
      quad([V(x, h0, a0), V(x, h0, a1), V(F.x, h0, a1), V(F.x, h0, a0)], null, 0.05, tom);
      for (const [zz, s] of [[a0, 1], [a1, -1]] as const) quad(s > 0 ? [V(F.x, h0, zz), V(x, h0, zz), V(x, h1, zz), V(F.x, h1, zz)] : [V(x, h0, zz), V(F.x, h0, zz), V(F.x, h1, zz), V(x, h1, zz)], null, 0.5, tom);
      z = b;
    }
    y += h;
  }
  // o vão atrás das fiadas, e o resto da câmara: as duas paredes dos lados e o teto, que só têm a luz que vem dela
  quad([V(F.x, yA, zB), V(F.x, yA, zA), V(F.x, yB, zA), V(F.x, yB, zB)], null, 0.1, 0.6);
  const N = 6;
  for (let i = 0; i < N; i++) {
    const X = (t: number) => F.x + (XB - F.x) * t;
    const [u, v] = [i / N, (i + 1) / N];
    const L = (t: number) => 0.95 * Math.exp(-t * 2.9);
    quad([V(X(u), yA, zA), V(X(v), yA, zA), V(X(v), yB, zA), V(X(u), yB, zA)], null, [L(u), L(v), L(v), L(u)], 0.8, 1);
    quad([V(X(v), yA, zB), V(X(u), yA, zB), V(X(u), yB, zB), V(X(v), yB, zB)], null, [L(v), L(u), L(u), L(v)], 0.8, 1);
    quad([V(X(u), yB, zA), V(X(v), yB, zA), V(X(v), yB, zB), V(X(u), yB, zB)], null, [L(u) * 0.85, L(v) * 0.85, L(v) * 0.85, L(u) * 0.85], 0.8, 1);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  G.setAttribute('aD', new THREE.Float32BufferAttribute(dado, 4));
  const m = new THREE.Mesh(
    G,
    new THREE.ShaderMaterial({
      uniforms: { uAt: { value: at }, uTx: { value: texturaFolhas() }, uDim: fxDim },
      side: THREE.DoubleSide,
      vertexShader: 'attribute vec4 aD; varying vec4 vD; varying vec2 vU; varying vec3 vP; varying float vZ; void main(){ vD = aD; vU = uv; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: /* glsl */ `
        uniform sampler2D uAt; uniform sampler2D uTx; uniform float uDim; varying vec4 vD; varying vec2 vU; varying vec3 vP; varying float vZ;
        void main(){
          // (deitadas: as camadas da pedra correm com as linhas)
          vec2 q = vD.w > 0.5 ? vec2(vP.x + vP.z, vP.y) / vec2(4.0, 8.0) : vec2(vP.y + vP.x, vP.z) / vec2(4.0, 8.0);
          float t = texture2D(uTx, q).r;
          float l = min(0.6 * vD.y * t * vD.x, 0.4);
          if (vD.z > 0.5) {
            float halo = texture2D(uAt, vU, 3.4).r;
            float a = texture2D(uAt, vU).r;
            l += halo * 0.3 * vD.y;
            l = mix(l, 0.95, smoothstep(0.16, 0.5, a));
          }
          // o ar entre aqui e lá, claro do que ela dá
          l = mix(l, 0.07, clamp((vZ - 10.0) / 42.0, 0.0, 0.5));
          gl_FragColor = vec4(vec3(l, l, l * 1.03) * uDim, 1.0);
        }`,
    }),
  );
  return enfeite(m);
}

// ══ A ÁGUA ══ desce por uma racha da parede do norte, corre no chão e some
export function aguaS1(kit: Kit, S: SalaS1, A: Mats) {
  const [xa, xb] = S.agua.x;
  const [z0, zf] = [S.caixa.Z0 + 0.02, S.agua.trinca];
  // o corpo dela: uma folha de beira torta, mais larga onde cai e onde some
  const N = 30;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const z = z0 + (zf - z0) * u;
    const w = 0.24 + 0.1 * Math.sin(u * 9 + 1) + 0.05 * Math.sin(u * 23) + 0.12 * Math.exp(-u * 9);
    const c = (xa + xb) / 2 + 0.07 * Math.sin(u * 7 + 0.6);
    pos.push(Math.max(xa, c - w), 0.014, z, c, 0.018, z, Math.min(xb, c + w), 0.014, z);
    uv.push(0, z - z0, w, z - z0, 2 * w, z - z0);
    if (i) for (const j of [0, 1]) idx.push(3 * i - 3 + j, 3 * i + j, 3 * i - 2 + j, 3 * i - 2 + j, 3 * i + j, 3 * i + 1 + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const surf = superficie(kit, {
    geo: g, flow: [0, 0.55], turb: 0.42, scale: 1.7, foam: 0.015, edgeFoam: 0.05, width: 0.55,
    deep: 0x0b0b0d, lit: 0x4c4c50, env: 0x2c2c30, foamColor: 0x8a8a8c, f0: 0.12, opacidade: 0.45, turva: 0.35, espelha: 0.35,
    source: [(xa + xb) / 2, z0 + 0.16, 0.3, 0.7], borda: { x: (xa + xb) / 2, z: zf, len: 0.7, desce: 0.05 },
  });
  enfeite(surf.mesh);
  // o filete: a parede molhada em volta, e a água fina que escorre nela
  const y1 = 2.55;
  const fil = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, y1).translate(3.7, y1 / 2, S.caixa.Z0 + 0.02),
    new THREE.ShaderMaterial({
      uniforms: { uT: fxClock, uDim: fxDim },
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
      depthWrite: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = vec2((uv.x - 0.5) * 0.86, (1.0 - uv.y) * 2.55); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        varying vec2 vU; uniform float uT; uniform float uDim;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main(){
          float y = vU.y; // (0 = a racha, no alto)
          float x = vU.x + 0.05 * sin(y * 2.7 + 0.5) + 0.02 * sin(y * 7.0);
          float w = 0.05 + 0.09 * y;
          float d = abs(x) - w * (0.8 + 0.4 * n(vec2(y * 3.0, 2.0)));
          if (d > 0.1 || (d > 0.04 && n(vec2(x, y) * 26.0) > 0.5)) discard;
          float t = sqrt(y + 0.05) * 2.6;
          float f = n(vec2(x * 34.0, (t - uT * 1.7) * 2.2)) * 0.6 + n(vec2(x * 60.0 + 7.0, (t - uT * 2.1) * 4.0)) * 0.4;
          float c = d > 0.0 ? 0.008 : 0.02 + 0.5 * smoothstep(0.52, 0.78, f);
          gl_FragColor = vec4(vec3(c) * uDim, 1.0);
        }`,
    }),
  );
  kit.group.add(enfeite(fil));
  // a trinca: um talho preto que cruza o caminho dela, com as beiras lascadas
  const p: number[] = [];
  const r = rng(6120);
  const n = 11;
  const M = new Malha(6121);
  const chao: Em = (a, h, d) => V(a, d, h);
  let ant: number[] | null = null;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = xa - 0.2 + u * (xb - xa + 1.15);
    const c = zf + 0.05 + 0.16 * (u - 0.4) + (r() - 0.5) * 0.09;
    const w = (0.035 + 0.12 * Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 2) * (0.8 + r() * 0.4) + (u > 0.8 ? -0.02 : 0);
    const q = [x, c - w, c + w];
    if (ant) {
      p.push(ant[0], 0.021, ant[1], ant[0], 0.021, ant[2], q[0], 0.021, q[2], ant[0], 0.021, ant[1], q[0], 0.021, q[2], q[0], 0.021, q[1]);
      if (x > xb - 0.05 || r() < 0.55) M.bloco([[ant[0], ant[2]], [q[0] - 0.02, q[2]], [q[0] - 0.05, q[2] + 0.05 + r() * 0.1], [ant[0] + 0.03, ant[2] + 0.04 + r() * 0.12]], 0, 0.03 + r() * 0.03, chao, { k: 1.25, q: 0.012 });
    }
    ant = q;
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  kit.group.add(enfeite(new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }))));
  kit.group.add(M.malha(A.pecas));
  return surf;
}

// ══ A MÍSULA ══ camadas de pedra que saem da parede, cada uma um pouco mais; dentro da caixa de sempre
export function misulaS1(A: Mats, S: SalaS1) {
  const [x0, z0, x1, z1] = S.misula.rect;
  const y = S.misula.y;
  const M = new Malha(6130);
  M.caixa(x0, y - 0.95, z0, x1, y, z1, { k: 1.3, q: 0.035, fundo: true });
  // (as juntas da frente: três fiadas, a de cima saliente um nada)
  M.caixa(x0 - 0.0, y - 0.16, z0 - 0.028, x1 + 0.028, y - 0.0, z1, { k: 1.42, q: 0.02, fundo: true });
  M.caixa(x0, y - 0.95, z0 - 0.02, x1 + 0.02, y - 0.86, z1, { k: 1.1, q: 0.02, fundo: true });
  // (o claro que a réstia e a lisa devolvem: a pedra em cima dela se lê de baixo)
  A.U.linha(V(x0 + 0.4, y + 0.7, z0 - 1.3), V(x1 - 0.4, y + 0.7, z0 - 1.3), null, { forca: 1.0, alcance: 4 });
  return M.malha(A.pecas);
}
export function correnteS1(L: number) {
  return chainGeometry([V(0, L / 2, 0), V(0, -L / 2, 0)], 0.17, 0.03);
}

// ══ OS ECOS e o ar da réstia ══
export function vidaS1(kit: Kit) {
  const ecos = [
    // um entra pela parede do leste, para onde a lâmina está, e segue pelas celas do norte
    ecoRalo(kit, { seed: 61, comeca: 4, espera: 14, caminho: [{ p: [6.2, -11.9] }, { p: [3.9, -12.1], para: 5, olha: -1.3 }, { p: [0.4, -12.6], para: 7, olha: 2.6 }, { p: [-6.2, -12.2] }] }),
    // o outro sai da parede do sul, para no meio da cela e vai-se para o leste, pela lâmina e pela rocha (fora da linha da fresta e da mísula, e nunca na direção da porta: não é um guia)
    ecoRalo(kit, { seed: 62, comeca: 21, espera: 22, vel: 0.48, caminho: [{ p: [1.9, -0.3] }, { p: [1.7, -7.0], para: 9, olha: 3.0 }, { p: [5.6, -7.6], para: 4, olha: 1.2 }, { p: [6.8, -7.8] }] }),
  ];
  const r = rng(6140);
  const ps = Array.from({ length: 46 }, () => {
    const u = r();
    const x = -6.8 + 4.4 * u;
    return V(x, 0.5 + r() * 4.6, -2.5 + (r() - 0.5) * (0.5 + 1.1 * u));
  });
  kit.group.add(graos(ps));
  return ecos;
}
