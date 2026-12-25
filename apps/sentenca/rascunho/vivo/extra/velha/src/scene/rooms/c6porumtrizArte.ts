// A ARTE DE «LOJA DE LOUÇA» (cap. 6, s2, chave «Por um Triz»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6porumtriz.ts.
//  · A LUZ: uma RACHA no teto, funda, com o branco de uma escrita que ninguém alcança no fim dela. Corre de cima do patamar até a torre, some por cima da
//    parede que corta a sala, e continua do outro lado até a porta. O resto é das frases.
//  · A TORRE: um poço aberto na parede, com duas prateleiras que nada segura (só o que está escrito nelas), a pedra clara e a escura cintada de ferro.
//  · A CALHA: um canal de pedra polida num eixo, com a corrente que vem da placa UM.
import { cortaPeca } from '../corteSombra';
import * as THREE from 'three';
import { rng } from '../fundo';
import { fxClock, fxDim } from '../fx';
import { DH, DW, type Kit } from '../kit';
import { chainGeometry } from '../peso';
import { blocoBruto, ecoRalo, enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6, pedraQueSome } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const H = 12;
// a racha, nos dois lados da parede: de (x, z) a (x, z)
const RACHA = [[2.7, -0.7, 0.95, -8.85], [0.5, -11.75, -2.1, -17.5]];
const [S0, N0] = RACHA;
const v2 = (a: number, b: number) => `vec2(${a.toFixed(3)}, ${b.toFixed(3)})`;
const DA_RACHA = /* glsl */ `{
  bool aqui = P6.z > -11.2;
  vec2 ra = aqui ? ${v2(S0[0], S0[1])} : ${v2(N0[0], N0[1])}, rb = aqui ? ${v2(S0[2], S0[3])} : ${v2(N0[2], N0[3])};
  vec2 rd = rb - ra;
  float rt = clamp(dot(P6.xz - ra, rd) / dot(rd, rd), 0.02, 0.98);
  vec3 rl = vec3(ra + rd * rt, 12.4).xzy - P6;
  float rh = length(rl.xz);
  float dc = max(dot(N6, normalize(rl)), 0.0);
  float rk = exp(-rh * rh / 7.5) * (0.4 + 0.6 * smoothstep(-1.0, 11.0, P6.y)) * (0.1 + 0.9 * dc);
  rk *= 0.75 + 0.5 * ru6(vec2(rt * 34.0, 3.0)); // (cai em fios, como passa pela racha)
  if (aqui) {
    if (P6.z < -9.02) {
      float ff = clamp((-9.0 - P6.z) / 2.2, 0.0, 1.0);
      rk *= mix(1.0, 0.55, ff) * (P6.x < -0.32 || P6.x > 2.42 ? 0.25 : 1.0);
      if (N6.z > 0.5 && P6.z < -11.0) rk *= 0.12; // (o fundo do poço, atrás das pedras: escuro, para elas se lerem)
    }
    // a luz bate de chapa na frente da torre, nas prateleiras, nas pedras e na calha
    float tx = (P6.x - 1.05) / 1.9;
    rk += 0.5 * exp(-tx * tx) * smoothstep(-11.0, -9.6, P6.z) * smoothstep(-7.6, -8.8, P6.z) * smoothstep(3.0, 5.4, P6.y) * max(N6.z, 0.0) * (0.75 + 0.5 * ru6(P6.xy * vec2(2.2, 0.5)));
    if (P6.x > 2.38 && P6.z > -9.0 && P6.z < -5.0 && P6.y < 5.05) rk *= 0.03; // (a alcova tem teto)
  } else rk *= 0.5;
  ex6 += 3.4 * rk;
}`;

interface SalaS2 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  rocha: number[][];
  grades: number[][];
  mundo: { entrada: { x: number }; saida: { x: number } };
  prateleiras: { caixa: number[] }[];
}

export function comecaS2() {
  const U = new Luz6(24);
  U.extra = DA_RACHA;
  return {
    U,
    rocha: pedra6(U, { tom: 0.82, alto: [9, 16] }),
    chao: pedra6(U, { chao: true, lajes: [1.35, 0.9], tom: 0.95 }),
    degrau: pedra6(U, { tom: 1.25, amb: 0.085 }),
    pecas: pedra6(U, { geo: true, alto: [9, 16], teto: 0.33 }), // (o feixe soma por cima: mais claro que isto, a pedra caía no marfim)
    parede: pedra6(U, { geo: true, alto: [9, 16], veios: { v: new THREE.Vector2(1.1, 3.0), k: 0.6, raro: 0.5 } }),
    ferro: pedra6(U, { tom: 0.9, liso: 0.7, amb: 0.12, luz: 0.3 }),
  };
}
type Mats = ReturnType<typeof comecaS2>;

export function caixaS2(kit: Kit, A: Mats, S: SalaS2) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const M = new Malha(6201);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const face = (z: number, s: number): Em => (a, h, d) => V(a, h, z + s * d);
  const ex = S.mundo.entrada.x;
  const sx = S.mundo.saida.x;
  paredeDeFolhas(M, sul, X0, X1, 0, H, { alt: 2.8, tem: fora6([[ex - 1.7, 1.6, ex + 1.7, 5.6]]) });
  paredeDeFolhas(M, norte, X0, X1, 0, H, { alt: 2.6, tem: fora6([[sx - 1.75, 0, sx + 1.75, 5.25]]) });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { alt: 2.8, tem: fora6([[-8.6, 1.4, -6.2, 2.5], [-9, 0, -8.4, 5.2]]) });
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H);
  // a parede que corta a sala: a face do sul (o poço da torre e os nichos ficam abertos), o fundo deles, e a face do norte
  const f = face(-9, 1);
  paredeDeFolhas(M, f, -8, -3.72, 0, H, { larg: 0.8 });
  paredeDeFolhas(M, f, -3.7, -0.3, 8.05, H, { larg: 0.8 });
  paredeDeFolhas(M, f, 2.4, 5.4, 8.05, H, { larg: 0.8 });
  paredeDeFolhas(M, f, 5.4, 8, 0, H, { larg: 0.8, alt: 2.2, tem: fora6([[5.6, 2.2, 7.1, 3.0], [5.4, 4.9, 8, 5.35]]) });
  paredeDeFolhas(M, f, -0.28, 1.9, 0, 3.95, { larg: 0.7, alt: 2.4 });
  paredeDeFolhas(M, face(-11.2, 1), -3.7, 5.4, 4.2, H, { larg: 0.7, sai: 0.02 });
  paredeDeFolhas(M, face(-11.5, -1), -8, -3.74, 0, H);
  paredeDeFolhas(M, face(-11.5, -1), -3.7, 5.4, 4.05, H);
  paredeDeFolhas(M, face(-11.5, -1), -0.26, 8, 0, 4.05);
  // as vergas dos nichos e o peitoril da torre: uma pedra inteira de lado a lado, um dedo para fora
  for (const [a, b] of [[-3.72, -0.3], [2.4, 5.42]]) M.caixa(a, 7.6, -9.1, b, 8.05, -8.93, { k: 1.25, q: 0.03, fundo: true });
  M.caixa(-0.34, 3.95, -9.1, 1.9, 4.2, -8.92, { k: 1.3, q: 0.03, fundo: true });
  // a ilharga da torre: de cada lado, pedras em pé, travadas
  for (const [x, s] of [[-0.3, -1], [2.4, 1]] as const)
    for (let y = 8.05, i = 0; y < H - 0.05; i++) {
      const t = Math.min(H, y + 0.9 + M.r() * 0.5);
      const w = i % 2 ? 0.34 : 0.5;
      M.caixa(s < 0 ? x - w : x, y + 0.005, -9.1, s < 0 ? x : x + w, t - 0.005, -8.94, { k: 1.12 + M.r() * 0.2, q: 0.022 });
      y = t;
    }
  // a alcova: a parede do oeste dela, a ponta dessa parede e a laje do teto, em pedras compridas
  paredeDeFolhas(M, (a, h, d) => V(1.9 - d, h, a), -8.94, -5, 0, 5, { larg: 0.7, alt: 2.4 });
  M.bloco([[1.88, 0], [2.4, 0], [2.4, 5], [1.88, 5]], 0, 0.05, face(-5, 1), { k: 1.1 });
  for (let x = 1.86; x < 7.98; ) {
    const t = Math.min(8, x + 1.2 + M.r() * 0.9);
    M.caixa(x + 0.004, 5, -5.2, (8 - t < 0.7 ? 8 : t) - 0.004, 5.34, -4.92, { k: 1.15 + M.r() * 0.2, q: 0.028, fundo: true });
    x = 8 - t < 0.7 ? 8 : t;
  }
  // a porta: a laje onde as três linhas estão, polida e mais escura que a rocha em volta, numa moldura rasa
  {
    const [a0, a1, h0, h1] = [sx - 1.42, sx + 1.42, 3.2, 5.12];
    M.bloco([[a0, h0], [a1, h0], [a1, h1], [a0, h1]], 0, 0.012, norte, { k: 0.62, liso: 1, q: 0.004, lascas: 0 });
    M.ret(a0 - 0.14, a1 + 0.14, h1, h1 + 0.16, 0, 0.09, norte, { k: 1.3 });
    M.ret(a0 - 0.14, a1 + 0.14, h0 - 0.1, h0, 0, 0.09, norte, { k: 1.25 });
    for (const a of [a0 - 0.14, a1]) M.ret(a, a + 0.14, h0, h1, 0, 0.075, norte, { k: 1.15 });
  }
  // o que já se partiu aqui: lascas finas nos cantos, e umas poucas no chão, longe do caminho
  lascas(M, oeste, -7.0, 4, 6203, { alt: 1.1 });
  lascas(M, leste, -3.2, 5, 6204, { alt: 1.3 });
  lascas(M, oeste, -16.4, 5, 6205, { alt: 1.4 });
  lascas(M, leste, -15.6, 4, 6206, { alt: 0.9 });
  // no teto, as pontas das folhas
  const r = rng(6207);
  for (let k = 0; k < 30; k++) {
    const [x, z] = [X0 + 0.5 + r() * (X1 - X0 - 1), Z0 + 0.6 + r() * (Z1 - Z0 - 1.2)];
    const L = z > -9.4 ? S0 : N0;
    const u = Math.max(0, Math.min(1, (z - L[1]) / (L[3] - L[1])));
    if ((z < -8.7 && z > -11.8) || Math.abs(x - (L[0] + (L[2] - L[0]) * u)) < 1.5) continue;
    const [w, h, q] = [0.7 + r() * 1.5, 0.5 + r() * r() * 2.4, r() * 0.4];
    const em: Em = r() < 0.6 ? (a, hh, d) => V(x + d, hh, z + a) : (a, hh, d) => V(x + a, hh, z + d);
    M.bloco([[-w / 2 + 0.15, H - h + q], [w / 2 - 0.1, H - h - q * 0.4], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.09, em, { k: 0.9, costas: true });
  }
  kit.group.add(M.malha(A.parede));
  kit.group.add(gradesS2(A, S), rachaS2(), feixeS2());
}

// AS GRADES: barras de quina, duas travessas com o cravo em cada cruzamento, e a moldura chumbada na pedra
function gradesS2(A: Mats, S: SalaS2) {
  const M = new Malha(6210);
  for (const [x0, y0, z0, x1, y1, z1] of S.grades) {
    const emX = x1 - x0 > z1 - z0;
    const L = emX ? x1 - x0 : z1 - z0;
    const c = emX ? (z0 + z1) / 2 : (x0 + x1) / 2;
    const cx = (a: number, b: number, h0: number, h1: number, d: number, k: number, q = 0.012) =>
      emX ? M.caixa(x0 + a, h0, c - d, x0 + b, h1, c + d, { k, q, liso: 0.8, fundo: true }) : M.caixa(c - d, h0, z0 + a, c + d, h1, z0 + b, { k, q, liso: 0.8, fundo: true });
    const n = Math.max(2, Math.round((L - 0.1) / 0.4));
    const as = Array.from({ length: n - 1 }, (_, i) => 0.05 + ((L - 0.1) * (i + 1)) / n);
    for (const a of as) cx(a - 0.024, a + 0.024, y0, y1, 0.024, 0.95);
    for (const a of [0, L - 0.08]) cx(a, a + 0.08, y0, y1, 0.045, 1.1);
    const hs = y1 - y0 > 6 ? [y0 + 0.02, y0 + 2.5, y0 + 5, y1 - 0.12] : [y0 + 0.02, y0 + (y1 - y0) * 0.52, y1 - 0.12];
    for (const h of hs) {
      cx(0, L, h, h + 0.09, 0.034, 1.15);
      for (const a of as) cx(a - 0.045, a + 0.045, h - 0.005, h + 0.095, 0.052, 1.6, 0.02);
    }
  }
  return M.malha(A.ferro.userData.geo ??= pedra6(A.U, { geo: true, tom: 1.15, amb: 0.14, luz: 0.3 }));
}

// ══ A RACHA ══ um talho de verdade na conta: olhando para cima vê-se a parede de dentro dela clarear até a luz (um desenho por lado)
function rachaS2() {
  const g = new THREE.Group();
  for (const [x0, z0, x1, z1] of RACHA) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, L + 0.6),
      new THREE.ShaderMaterial({
        uniforms: { uL: { value: L }, uS: { value: z0 }, uDim: fxDim },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `varying vec2 vP; varying vec3 vD; void main(){
          vP = position.xy; vec3 o = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; vD = position - o;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vP; varying vec3 vD; uniform float uL; uniform float uS; uniform float uDim;
          float h(float x){ return fract(sin(x * 127.1 + uS) * 43758.5); }
          float n(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h(i), h(i + 1.0), f); }
          float meio(float l){ return 0.34 * (n(l * 0.8 + 3.0) - 0.5) + 0.12 * (n(l * 3.1) - 0.5); }
          float meia(float l){ float u = l / uL + 0.5; return (0.09 + 0.2 * n(l * 1.3 + 9.0) + 0.06 * n(l * 6.0)) * smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.86, u); }
          void main(){
            float a = vP.x - meio(vP.y), w = meia(vP.y);
            float fora = abs(a) - w;
            if (fora > 0.0) {
              // o beiço da racha, claro de um lado
              float b = 0.05 + 0.05 * n(vP.y * 5.0 + 20.0);
              if (fora > b || w < 0.01) discard;
              gl_FragColor = vec4(vec3(a > 0.0 ? 0.3 : 0.12) * uDim, 1.0);
              return;
            }
            // para dentro: até a parede da racha, ou até o fundo, 3 m acima
            vec3 d = vD / max(abs(vD.z), 1e-3);
            float sobe = 3.0, c = 0.96;
            float t = d.x > 0.0 ? (w - a) / max(d.x, 1e-3) : (w + a) / max(-d.x, 1e-3);
            if (t < sobe) {
              float l = vP.y + d.y * t;
              float k = t / sobe;
              c = 0.1 + 0.8 * k * k * (0.7 + 0.5 * n(l * 4.0 + floor(t * 5.0) * 7.0)) + 0.1 * (d.x > 0.0 ? 1.0 : 0.0);
            }
            gl_FragColor = vec4(vec3(c, c, c * 1.02) * uDim, 1.0);
          }`,
      }),
    );
    // (o plano deitado no teto: o y dele corre ao longo da racha, o z para baixo)
    const dir = V(x1 - x0, 0, z1 - z0).normalize();
    const baixo = V(0, -1, 0);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir.clone().cross(baixo), dir, baixo));
    m.position.set((x0 + x1) / 2, H - 0.035, (z0 + z1) / 2);
    g.add(enfeite(m));
  }
  return g;
}

// ══ O FEIXE ══ a luz da racha no ar: véus de través, um atrás do outro, do teto ao chão, e um ao comprido (um desenho). Vê-se de frente e de lado
function feixeS2() {
  const pos: number[] = [];
  const q: number[] = []; // de lado (m), a altura, a semente, a largura em cima
  const nor: number[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, y0: number, L: number, s: number, meio: number) => {
    const n = V(b.z - a.z, 0, a.x - b.x).normalize();
    const c = [[a, y0, -L], [b, y0, L], [b, H - 0.05, L], [a, H - 0.05, -L]] as const;
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [p, y, u] = c[i];
      pos.push(p.x, y, p.z);
      q.push(u, y, s, meio);
      nor.push(n.x, n.y, n.z);
    }
  };
  for (const [k, [x0, z0, x1, z1]] of RACHA.entries()) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.6) / n;
      const [x, z] = [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u];
      quad(V(x - 2, 0, z), V(x + 2, 0, z), 0.02, 2, i + k * 9, 0);
    }
    quad(V(x0, 0, z0), V(x1, 0, z1), 0.02, Math.hypot(x1 - x0, z1 - z0) / 2, 7 + k * 9, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 4));
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { uT: fxClock, uDim: fxDim },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 aQ; varying vec4 vQ; varying float vF; void main(){ vQ = aQ; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(mv.xyz))) * smoothstep(0.4, 2.0, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: /* glsl */ `
        varying vec4 vQ; varying float vF; uniform float uT; uniform float uDim;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main(){
          float a = vQ.x, desce = (12.0 - vQ.y) / 12.0;
          float s = 0.22 + 0.62 * desce;                       // (abre-se ao descer)
          float v = vQ.w > 0.5 ? 0.5 : exp(-a * a / (2.0 * s * s)) * mix(1.0, 0.5, desce);
          // os fios de luz, em pé, que mal se mexem
          float f = n(vec2(a / (0.35 + desce) * 2.6 + vQ.z * 5.0 + uT * 0.02, vQ.y * 0.1 + vQ.z)) * 0.65 + n(vec2(a / (0.35 + desce) * 7.0 + vQ.z * 3.0 - uT * 0.03, 2.0)) * 0.35;
          v *= smoothstep(0.25, 0.75, f) * (1.0 - 0.75 * smoothstep(0.55, 1.0, desce)) * vF * 0.19;
          gl_FragColor = vec4(vec3(v) * uDim, 1.0);
        }`,
    }),
  );
  m.renderOrder = 5;
  return enfeite(m);
}

// ══ AS DUAS PEDRAS ══ a pequena, clara e bruta, inteira; a grande, escura, cortada em esquadro e cintada de ferro
export function pedraPequena(A: Mats, l: number) {
  const m = new THREE.Mesh(blocoBruto(l, l, l, 6221, { k: 2.5, camadas: 2, q: 0.1 }), A.pecas);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function pedraGrande(A: Mats, w: number, h: number, d: number) {
  const M = new Malha(6222);
  const e = 0.035; // (o ferro fica na conta da caixa: a pedra recua)
  M.caixa(-w / 2 + e, -h / 2, -d / 2 + e, w / 2 - e, h / 2 - e, d / 2 - e, { k: 0.42, q: 0.07, fundo: true });
  for (const x of [-0.62, 0.62]) {
    const o = { k: 0.2, liso: 0.8, q: 0.012, fundo: true };
    M.caixa(x - 0.11, -h / 2, d / 2 - e - 0.01, x + 0.11, h / 2, d / 2, o);
    M.caixa(x - 0.11, -h / 2, -d / 2, x + 0.11, h / 2, -d / 2 + e + 0.01, o);
    M.caixa(x - 0.11, h / 2 - e - 0.01, -d / 2 + 0.02, x + 0.11, h / 2, d / 2 - 0.02, o);
    M.caixa(x - 0.11, -h / 2, -d / 2 + 0.02, x + 0.11, -h / 2 + 0.03, d / 2 - 0.02, o);
    for (const y of [-0.8, 0, 0.8]) M.caixa(x - 0.05, y - 0.05, d / 2 - 0.01, x + 0.05, y + 0.05, d / 2 + 0.012, { k: 0.9, liso: 1, q: 0.015 });
  }
  const m = new THREE.Mesh(M.geo(), A.pecas);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const pedraDaTres = (A: Mats, l: number) => pedraQueSome(A.U, blocoBruto(l, l, l, 6223, { k: 1.55, camadas: 2 }), l, l, l);
export function prateleira(A: Mats, c: number[], i: number) {
  const [w, h, d] = [c[3] - c[0], c[4] - c[1], c[5] - c[2]];
  const M = new Malha(6230 + i);
  M.caixa(-w / 2 + 0.01, -h / 2, -d / 2, w / 2 - 0.01, h / 2, d / 2, { k: 1.0, q: 0.02, fundo: true });
  return pedraQueSome(A.U, M.geo(), w, h, d, { passa: true });
}

// ══ A CALHA ══ no grupo que pende: o fundo polido, as duas abas (fora da passagem das pedras) e as cintas; o eixo e os dois cavaletes ficam parados
export function calhaS2(A: Mats, calha: THREE.Group) {
  const M = new Malha(6240);
  M.caixa(-1.45, -0.08, -1.0, 1.45, 0.08, 1.0, { k: 1.75, liso: 0.75, q: 0.02, fundo: true });
  for (const z of [-1.05, 1.05]) M.caixa(-1.45, -0.1, z - 0.045, 1.45, 0.24, z + 0.045, { k: 1.5, q: 0.018, fundo: true });
  for (const x of [-1.12, 0, 1.12]) M.caixa(x - 0.07, -0.14, -1.11, x + 0.07, -0.08, 1.11, { k: 0.45, liso: 0.8, q: 0.012, fundo: true });
  for (const x of [-1.12, 1.12]) M.caixa(x - 0.07, -0.14, 1.09, x + 0.07, 0.27, 1.115, { k: 0.45, liso: 0.8, q: 0.012, fundo: true });
  const m = new THREE.Mesh(M.geo(), A.pecas);
  calha.add(m);
  return m;
}
export function cavaletesS2(kit: Kit, A: Mats, p: THREE.Vector3) {
  const M = new Malha(6241);
  for (const z of [-9.14, -11.12]) {
    const em: Em = (a, h, d) => V(p.x + a, h, z + d);
    M.bloco([[-0.42, 4.2], [0.42, 4.2], [0.15, p.y - 0.1], [-0.15, p.y - 0.1]], -0.07, 0.07, em, { k: 1.05, q: 0.02, costas: true });
  }
  kit.group.add(M.malha(A.pecas));
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.24, 8).rotateX(Math.PI / 2), A.ferro);
  eixo.position.set(p.x, p.y - 0.2, p.z);
  const roda = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 14).rotateX(Math.PI / 2), A.ferro);
  roda.position.set(p.x, p.y - 0.2, -8.96);
  kit.group.add(enfeite(eixo), enfeite(roda));
}
// a corrente da placa UM: sobe na parede do leste, corre por baixo do teto da alcova e morre na roda do eixo
export function correnteS2(kit: Kit, A: Mats) {
  const c = new THREE.Mesh(chainGeometry([V(7.9, 0.02, -8.75), V(7.9, 4.84, -8.75), V(7.7, 4.92, -8.92), V(1.5, 4.92, -8.92), V(1.28, 4.99, -8.92)], 0.17, 0.028), A.ferro);
  kit.group.add(enfeite(c));
  const M = new Malha(6242);
  for (const [x, y, z] of [[7.9, 4.9, -8.86], [5.3, 4.93, -8.95], [2.55, 4.93, -8.95]]) M.caixa(x - 0.09, y - 0.13, z - 0.06, x + 0.09, y + 0.1, z + 0.06, { k: 0.5, liso: 0.7, q: 0.02, fundo: true });
  kit.group.add(enfeite(M.malha(A.pecas)));
}

// ══ O FECHO DO NORTE ══ até a s3 existir: o corredor acaba numa folha lisa, da altura dele, e o claro de alguma coisa atrás escapa rente às ilhargas
export function fechoS2(kit: Kit, U: Luz6, x: number, z: number) {
  const luz = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.65), new THREE.MeshBasicMaterial({ color: 0xb8b8bc, fog: false })));
  luz.position.set(x, 1.325, z + 0.03);
  const M = new Malha(6250);
  M.bloco([[-0.88, 0], [0.88, 0], [0.88, 2.65], [-0.88, 2.65]], 0.04, 0.16, (a, h, d) => V(x + a, h, z + d), { k: 1.05, liso: 1, q: 0.03, lascas: 0 });
  kit.group.add(luz, enfeite(M.malha(pedra6(U, { geo: true, amb: 0.3 }))));
}

// O QUE SE VÊ DE FORA, PELA PORTA DO NORTE (docs/cap6/arte.md, custos). Da s3 (ou do corredor), a vista passa pelo arco dela, pela porta daqui e, para lá da rocha,
// só pelo vão: a cada quadro, uma peça que nenhum raio do olho alcança por essas três aberturas não se desenha. As aberturas são tomadas com folga, e a caixa de cada
// peça também: ela volta antes de poder aparecer. Só se apaga o DESENHO (colisão, alvos e placas não olham para isto), e nunca com o jogador nesta sala.
// `solta` = as peças que se mexem (as pedras, a calha, a lâmina do vão, os ecos): desenham-se sempre.
export function soPelaPorta(kit: Kit, S: { mundo: { saida: { x: number } }; caixa: { Z0: number }; rocha: number[][] }, solta: (o: THREE.Object3D) => boolean) {
  const { x } = S.mundo.saida;
  const F = 0.12;
  const PORTA = [x - DW - F, x + DW + F, -F, DH + DW + F]; // [x0, x1, y0, y1]
  const zP = S.caixa.Z0;
  const zR = S.rocha[0][2]; // (a face norte da rocha)
  const VAO = [S.rocha[0][3] - F, S.rocha[2][0] + F, -F, S.rocha[5][1] + F]; // (entre a rocha do oeste e a do meio, até a verga)
  const pecas: { g: THREE.Group; b: number[] }[] = [];
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  for (const o of [...kit.group.children]) {
    let fica = solta(o);
    o.traverse((q) => void (fica ||= !!(q as THREE.Light).isLight));
    const c = new THREE.Box3().setFromObject(o).applyMatrix4(volta);
    // (fica: o que atravessa a parede da porta, e as malhas da altura da sala, que por uma junta da pedra ainda davam um ponto na tela)
    if (fica || c.isEmpty() || c.min.z < zP - 0.05 || c.max.y - c.min.y > 7) continue;
    const g = new THREE.Group();
    g.name = 'pelaPorta';
    g.add(o);
    kit.group.add(g);
    pecas.push({ g, b: [c.min.x - F, c.max.x + F, c.min.y - F, c.max.y + F, c.min.z, c.max.z] });
  }
  return (olho: THREE.Vector3, dentro: boolean) => {
    const [ex, ey, ez] = [olho.x, olho.y, olho.z];
    if (dentro || ez > zP - 0.6) {
      for (const p of pecas) cortaPeca(p.g, true);
      return;
    }
    // a janela, em inclinações: [x por metro, de e até; y por metro, de e até]
    const corta = (w: number[], a: number[], z: number) => [Math.max(w[0], (a[0] - ex) / (z - ez)), Math.min(w[1], (a[1] - ex) / (z - ez)), Math.max(w[2], (a[2] - ey) / (z - ez)), Math.min(w[3], (a[3] - ey) / (z - ez))];
    let w = [-1e6, 1e6, -1e6, 1e6];
    if (ez < zP - 4.6) w = corta(w, PORTA, zP - 4); // (o arco da s3, a 4 m)
    w = corta(w, PORTA, zP);
    const v = corta(w, VAO, zR);
    for (const { g, b } of pecas) {
      const k = b[4] >= zR ? v : w;
      const [d0, d1] = [b[4] - ez, b[5] - ez];
      const cruza = (de: number, ate: number, e: number, m0: number, m1: number) => de <= ate && Math.min(e + de * d0, e + de * d1) <= m1 && Math.max(e + ate * d0, e + ate * d1) >= m0;
      cortaPeca(g, cruza(k[0], k[1], ex, b[0], b[1]) && cruza(k[2], k[3], ey, b[2], b[3]));
    }
  };
}

export function vidaS2(kit: Kit) {
  const r = rng(6260);
  const ps = RACHA.flatMap(([x0, z0, x1, z1]) => Array.from({ length: 22 }, () => {
    const u = r();
    return V(x0 + (x1 - x0) * u + (r() - 0.5) * 1.3, 1 + r() * 8, z0 + (z1 - z0) * u);
  }));
  kit.group.add(graos(ps));
  return [
    ecoRalo(kit, { seed: 71, comeca: 6, espera: 20, caminho: [{ p: [-7.7, -7.2] }, { p: [-6.0, -4.3], para: 6, olha: 0.4 }, { p: [-3.4, -4.2] }, { p: [1.2, -3.4], para: 4, olha: 2.6 }, { p: [6.8, -2.6] }] }),
    ecoRalo(kit, { seed: 72, comeca: 12, espera: 16, vel: 0.5, caminho: [{ p: [7.2, -14.2] }, { p: [3.6, -14.6], para: 5, olha: -1.6 }, { p: [-1.9, -15.6], para: 8, olha: Math.PI }, { p: [-7.4, -13.4] }] }),
  ];
}
