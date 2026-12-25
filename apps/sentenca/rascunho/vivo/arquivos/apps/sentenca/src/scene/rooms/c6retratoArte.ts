// A ARTE DE «NATUREZA-MORTA» (cap. 6, s5, chave «Retrato»; docs/cap6/arte.md). A sala, as colisões e o bloco SALA ficam em c6retrato.ts; o relevo, em c6retratoMural.ts.
//  · O MURAL É A SALA: tudo o mais fica no escuro e parado. A luz sai da palavra ao lado das figuras e dos pontos do corpo delas: a pequena não tem nenhum, e só
//    recebe a luz das outras.
//  · O POÇO: 35 m de pedra que muda. Embaixo, as folhas do capítulo; depois lajes finas, rocha bruta, e a cantaria que alguém levantou por cima dela. No fim, duas
//    janelas acesas. A luz do alto é quente: é a da cidade.
import * as THREE from 'three';
import { fxDim } from '../fx';
import type { CorridorDress } from '../connector';
import type { Kit } from '../kit';
import { enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { alturaEm, alturasDoMural, FACE, luzDoMural, NICHO, PEANHA, type Alturas } from './c6retratoMural';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);

export interface SalaS5 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { z: number; y: number }; saida: { z: number } };
  terraco: { rect: number[]; y: number; degraus: { z0: number; z1: number; n: number; piso: number } };
  mural: { caixa: number[]; figuras: number[][]; glifo: number[] };
  elevador: { rect: number[]; baixo: number; alto: number; teto: number; parede: number; vao: number[]; h: number };
}
// um material com mais um uniforme, declarado no alto do shader
function com<M extends THREE.Material>(m: M, nome: string, tipo: string, valor: { value: unknown }): M {
  const [antes, chave] = [m.onBeforeCompile.bind(m), m.customProgramCacheKey.bind(m)];
  m.onBeforeCompile = (sh, r) => {
    antes(sh, r);
    sh.uniforms[nome] = valor;
    sh.fragmentShader = `uniform ${tipo} ${nome};\n${sh.fragmentShader}`;
  };
  m.customProgramCacheKey = () => `${chave()}|${nome}`;
  return m;
}
// a luz quente da cidade: a pedra do alto do poço (e a do corredor até ela) muda de cor aos poucos; `w` = GLSL, de 0 a 1
export function aquece<M extends THREE.Material>(m: M, w: string): M {
  const [antes, chave] = [m.onBeforeCompile.bind(m), m.customProgramCacheKey.bind(m)];
  m.onBeforeCompile = (sh, r) => {
    antes(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(0.333)) * vec3(1.95, 0.98, 0.13), ${w});\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `${chave()}|quente${w}`;
  return m;
}

// as duas janelas da cidade, no alto do poço: [-1 = na parede do norte, a quantos metros do canto do oeste, a altura]
const JANELAS: [number, number, number][] = [[-1, 1.05, 34.1], [1, 1.75, 37.3]];

export function comecaS5(S: SalaS5) {
  const U = new Luz6(10);
  const E = S.elevador;
  const [gx, gy, gs] = S.mural.glifo;
  const zf = S.mural.caixa[5];
  const N = V(0, 0, 1);
  U.linha(V(gx - gs * 0.4, gy, zf), V(gx + gs * 0.4, gy, zf), N, { forca: 2.3, alcance: 7 }); // (a palavra)
  const [, b, c] = S.mural.figuras;
  U.linha(V(c[0], NICHO.h0 + 0.5, zf + 0.2), V(c[0], NICHO.h0 + 1.7, zf + 0.2), N, { forca: 0.55, alcance: 3.6 }); // (os pontos da velha, muitos)
  U.linha(V(b[0], NICHO.h0 + 0.5, zf + 0.2), V(b[0], NICHO.h0 + 2.0, zf + 0.2), N, { forca: 0.4, alcance: 3.6 }); // (e os da grande)
  // o poço tem a luz dele: a que anda com a laje, a da boca de baixo e a que cai do alto. uX.x = a altura da laje
  const P = new Luz6(1);
  const mz = (E.vao[0] + E.vao[1]) / 2;
  P.extra = /* glsl */ `{
    float d = P6.y - uX.x - 1.5;
    ex6 += mix(0.62, 0.3, smoothstep(${n3(E.alto - 8)}, ${n3(E.alto)}, P6.y)) * exp(-d * d / 5.5);
    ex6 += 0.5 * exp(-max(P6.y - ${n3(E.baixo)}, 0.0) * 0.5) * 0.7;
    float q = max(0.0, ${n3(E.alto + 1.4)} - P6.y);
    ex6 += 0.16 * exp(-q * 0.2);
    ${JANELAS.map(([s, dx, h]) => `{ vec3 l = vec3(${n3(E.rect[0] + E.parede + dx)}, ${n3(h)}, ${n3(s < 0 ? E.rect[1] + E.parede + 0.25 : E.rect[3] - E.parede - 0.25)}) - P6; float d = max(length(l), 0.12); ex6 += 1.5 * exp(-d * 0.85) * (0.25 + 0.75 * max(dot(N6, l / d), 0.0)); }`).join('\n    ')}
    ex6 *= exp(-max(P6.x - ${n3(E.rect[2] - 0.3)}, 0.0) * 0.36); // (pelo corredor, ela acaba)
    ex6 *= 0.72 + 0.5 * ru6(vec2(P6.x + P6.z, P6.y * 0.7) * 0.9);
  }`;
  const QUENTE = `smoothstep(${n3(E.alto - 13)}, ${n3(E.alto - 2)}, vP6.y)`; // i18n-ok
  return {
    U,
    P,
    mz,
    rocha: pedra6(U, { tom: 0.8 }),
    parede: pedra6(U, { geo: true, alto: [4.5, 10], veios: { v: new THREE.Vector2(0.4, 4.6), k: 0.45, raro: 0.55 } }),
    chao: pedra6(U, { lajes: [1.5, 0.95], tom: 0.9, amb: 0.055 }),
    degrau: pedra6(U, { tom: 1.15, amb: 0.08 }),
    pecas: pedra6(U, { geo: true, amb: 0.08 }),
    piso: pedra6(P, { amb: 0.05, tom: 1.1, lajes: [0.9, 0.95] }),
    corr: pedra6(P, { geo: true, amb: 0.045 }),
    poco: aquece(pedra6(P, { geo: true, amb: 0.05, alto: [900, 999] }), QUENTE),
    laje: aquece(pedra6(P, { amb: 0.12, alto: [900, 999], tom: 1.25, liso: 0.35 }), QUENTE),
    ferro: aquece(pedra6(P, { geo: true, amb: 0.1, alto: [900, 999] }), QUENTE),
    anda(kit: Kit, cabY: number) {
      U.anda(kit);
      P.anda(kit);
      P.uX.value.x = cabY;
    },
  };
}
export type ArteS5 = ReturnType<typeof comecaS5>;

// ══ O MURAL ══ a laje de 10 cm com os três nichos, o relevo (uma malha de verdade, onde há figura) e os furos caiados
export function muralS5(kit: Kit, A: ArteS5, S: SalaS5) {
  const C = S.mural.caixa;
  const [x0, y0, z0, x1, y1, z1] = C;
  const cx = S.mural.figuras.map((f) => f[0]);
  const { A: Z, furos } = alturasDoMural(C, cx);
  const t = new THREE.DataTexture(luzDoMural(Z, [S.mural.glifo[0], S.mural.glifo[1]]), Z.w, Z.h, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  const DESENHO = /* glsl */ `
    if (vG6.z > 0.05) {
      vec4 mu = texture2D(uMu, (P6.xy - vec2(${n3(x0)}, ${n3(y0)})) / vec2(${n3(x1 - x0)}, ${n3(y1 - y0)}));
      vec2 n = (mu.rg * 255.0 - 127.5) / 127.0;
      N6 = normalize(vec3(n, sqrt(max(0.04, 1.0 - dot(n, n)))));
      alb6 = 0.43 * mu.a * mu.b * 1.25 * (0.86 + 0.2 * t6.r);
      // a luz da palavra corre rente à parede e pega de lado em tudo o que sai dela: nas três, com a mesma força (é o que dá corpo às figuras)
      // (só dentro dos nichos: a laje em volta tem a luz dela)
      float oco = 0.0;
      ${cx.map((c) => `{ float u = (P6.x - ${n3(c)}) / ${n3(NICHO.w / 2)}; oco = max(oco, step(abs(u), 1.0) * step(P6.y, ${n3(NICHO.h1)} - ${n3(NICHO.flecha)} * u * u) * step(${n3(PEANHA.h0)}, P6.y)); }`).join('\n      ')} // i18n-ok
      vec3 lm = normalize(vec3(0.72, 0.42, 0.42));
      float fr = max(dot(N6, lm), 0.0);
      ex6 += (0.12 + 2.5 * fr * fr) * smoothstep(-6.5, 0.5, P6.x) * oco;
    } else alb6 *= 0.6;`;
  const mat = com(pedra6(A.U, { liso: 1, amb: 0.1, extra: DESENHO }), 'uMu', 'sampler2D', { value: t });

  // a laje, menos os nichos e as peanhas: tiras em pé (a frente é uma só: o desenho não tem emenda)
  const M = new Malha(6700);
  const em: Em = (a, h, d) => V(a, h, z0 + d);
  const o = { q: 0.0008, lascas: 0 };
  const D1 = z1 - z0;
  const tira = (a0: number, a1: number, h0: number, h1: number, topo?: [number, number]) => void (h1 > h0 && M.bloco([[a0, topo ? topo[0] : h0], [a1, topo ? topo[1] : h0], [a1, h1], [a0, h1]], 0, D1, em, o));
  const bordas = [x0, ...cx.flatMap((c) => [c - NICHO.w / 2, c + NICHO.w / 2]), x1];
  for (let i = 0; i < bordas.length; i += 2) tira(bordas[i], bordas[i + 1], y0, y1);
  for (const c of cx) {
    const N = 10;
    const alto = (u: number) => NICHO.h1 - NICHO.flecha * u * u;
    for (let i = 0; i < N; i++) {
      const [u, v] = [-1 + (2 * i) / N, -1 + (2 * (i + 1)) / N];
      tira(c + (u * NICHO.w) / 2, c + (v * NICHO.w) / 2, 0, y1, [alto(u), alto(v)]);
    }
    tira(c - NICHO.w / 2, c + NICHO.w / 2, PEANHA.h1, NICHO.h0);
    tira(c - NICHO.w / 2, c + NICHO.w / 2, y0, PEANHA.h0);
    for (const s of [-1, 1]) {
      const [a, b] = [c + (s * PEANHA.w) / 2, c + (s * NICHO.w) / 2];
      tira(Math.min(a, b), Math.max(a, b), PEANHA.h0, PEANHA.h1);
    }
  }
  const laje = enfeite(M.malha(mat));
  kit.surfaces.push(laje); // (o giz risca nela)
  kit.group.add(laje);
  const fundo = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.02, y1 - y0 - 0.02), mat));
  fundo.position.set((x0 + x1) / 2, (y0 + y1) / 2, z0 + 0.003);
  kit.group.add(fundo, enfeite(new THREE.Mesh(relevo(Z, cx, z0 + 0.004), mat)));

  // OS PONTOS DO CORPO: furos rasos, caiados. São escrita, e são a luz
  const g = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 7), new THREE.ShaderMaterial({
    uniforms: { uDim: fxDim },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uDim; void main(){ gl_FragColor = vec4(vec3(0.97, 0.97, 0.95) * uDim, 1.0); }',
  }), furos.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  furos.forEach((f, i) => {
    const e = 0.02;
    const h = alturaEm(Z, f.a, f.h);
    const n = V((alturaEm(Z, f.a - e, f.h) - alturaEm(Z, f.a + e, f.h)) / (2 * e), (alturaEm(Z, f.a, f.h - e) - alturaEm(Z, f.a, f.h + e)) / (2 * e), 1.6).normalize();
    q.setFromUnitVectors(V(0, 0, 1), n);
    g.setMatrixAt(i, m.compose(V(f.a, f.h, z0 + 0.004 + h).addScaledVector(n, 0.007), q, V(f.r * 1.5, f.r * 1.5, 1)));
  });
  g.frustumCulled = false;
  kit.group.add(enfeite(g));

  // a pedra em volta dele: duas folhas altas, uma de cada lado, e a soleira onde ele assenta
  const R = new Malha(6701);
  const W: Em = (a, h, d) => V(a, h, z0 + d);
  R.ret(x0 - 0.02, x1 + 0.02, y0 - 0.14, y0 - 0.004, 0, FACE + 0.055, W, { k: 1.15, q: 0.02, lascas: 0.05 });
  R.ret(x0 - 0.02, x1 + 0.02, y1 + 0.004, y1 + 0.2, 0, FACE + 0.075, W, { k: 1.1, q: 0.025, lascas: 0.05 });
  for (const [a, b] of [[x0 - 0.3, x0 - 0.004], [x1 + 0.004, x1 + 0.3]]) R.ret(a, b, 0, y1 + 0.2, 0, FACE + 0.035, W, { k: 1, q: 0.025, lascas: 0.1 });
  kit.group.add(enfeite(R.malha(A.pecas)));
}
// a malha do relevo: um quadradinho de 3,4 cm onde há figura (a luz vem do desenho; aqui, só a fundura)
function relevo(Z: Alturas, cx: number[], z: number) {
  const P = 0.034;
  const [pos, idx]: [number[], number[]] = [[], []];
  const area = (a0: number, a1: number, h0: number, h1: number) => {
    const [nx, ny] = [Math.round((a1 - a0) / P), Math.round((h1 - h0) / P)];
    const id = new Map<number, number>();
    const alto = (i: number, j: number) => (i <= 0 || j <= 0 || i >= nx || j >= ny ? 0 : alturaEm(Z, a0 + ((a1 - a0) * i) / nx, h0 + ((h1 - h0) * j) / ny));
    const v = (i: number, j: number) => {
      const k = j * (nx + 1) + i;
      if (!id.has(k)) {
        id.set(k, pos.length / 3);
        const h = alto(i, j);
        pos.push(a0 + ((a1 - a0) * i) / nx, h0 + ((h1 - h0) * j) / ny, z + (h > 0.006 ? h : 0));
      }
      return id.get(k)!;
    };
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        if (Math.max(alto(i, j), alto(i + 1, j), alto(i, j + 1), alto(i + 1, j + 1)) < 0.006) continue;
        const [a, b, c, d] = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)];
        idx.push(a, b, c, a, c, d);
      }
  };
  for (const c of cx) {
    area(c - 0.56, c + 0.56, NICHO.h0, NICHO.h1 - 0.14);
    area(c - 0.45, c + 0.45, PEANHA.h0, PEANHA.h1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.setIndex(idx);
  return g;
}

// ══ A SALA EM VOLTA ══ (depois do `kit.bake()`)
export function caixaS5(kit: Kit, A: ArteS5, S: SalaS5) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const E = S.elevador;
  const T = S.terraco;
  const [mx0, my0, , mx1, my1] = S.mural.caixa;
  const [va, vb] = E.vao;
  const M = new Malha(6710);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const zs = S.mundo.saida.z;
  const ze = S.mundo.entrada.z;
  // (o norte: folhas largas e quietas dos dois lados do mural; por cima dele, só três)
  paredeDeFolhas(M, norte, T.rect[2], mx0 - 0.3, 0, H, { larg: 1.1, alt: 4 });
  paredeDeFolhas(M, norte, X0, T.rect[2], T.y, H, { larg: 1.1, alt: 4 });
  paredeDeFolhas(M, norte, mx1 + 0.3, X1, 0, H, { larg: 1.1, alt: 4 });
  paredeDeFolhas(M, norte, mx0 - 0.3, mx1 + 0.3, my1 + 0.2, H, { larg: 2.2, alt: 5 });
  paredeDeFolhas(M, norte, mx0, mx1, 0, my0 - 0.14, { larg: 1.3, alt: 3, sai: 0.03 });
  paredeDeFolhas(M, sul, X0, X1, 0, H, { alt: 3.4 });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { alt: 3.4, tem: fora6([[zs - 1.75, 0, zs + 1.75, 5.2]]) });
  paredeDeFolhas(M, oeste, vb + 0.36, Z1, T.y, H, { alt: 3.4, tem: fora6([[ze - 1.75, 0, ze + 1.75, T.y + 5.2]]) });
  paredeDeFolhas(M, oeste, Z0, va - 0.36, T.y, H, { larg: 0.7, alt: 3 });
  paredeDeFolhas(M, oeste, va - 0.36, vb + 0.36, T.y + E.h + 0.42, H, { alt: 3 });
  // no teto, as pontas das folhas que não chegaram embaixo
  const r = M.r;
  for (let k = 0; k < 20; k++) {
    const [x, z] = [X0 + 0.5 + r() * (X1 - X0 - 1), Z0 + 1.6 + r() * (Z1 - Z0 - 2.3)];
    const [w, h] = [0.8 + r() * 1.7, 0.7 + r() * r() * 3];
    const em: Em = r() < 0.6 ? (a, hh, d) => V(x + d, hh, z + a) : (a, hh, d) => V(x + a, hh, z + d);
    const q = r() * 0.5;
    M.bloco([[-w / 2 + 0.15, H - h + q], [w / 2 - 0.1, H - h - q * 0.4], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.09, em, { k: 0.9, costas: true });
  }
  lascas(M, sul, 3.4, 5, 6711, { alt: 1.3 });
  lascas(M, leste, -4.6, 4, 6712, { alt: 1.1 });
  kit.group.add(M.malha(A.parede));

  // O TERRAÇO: a beira gasta, em pedras; e os degraus
  const D = new Malha(6713);
  const beira: Em = (a, h, d) => V(T.rect[2] - 0.34 + d, h, a);
  const [dz0, dz1] = [T.degraus.z0, T.degraus.z1];
  for (const [a, b] of [[T.rect[1], dz0], [dz1, T.rect[3]]]) {
    for (let u = a; u < b - 0.01; ) {
      const w = b - u < 1.7 ? b - u : 0.8 + D.r() * 0.7;
      D.ret(u, u + w, T.y - 0.17, T.y + 0.012, 0, 0.375, beira, { k: 1.15 + D.r() * 0.15, q: 0.03 });
      D.ret(u, u + w, 0, T.y - 0.18, 0.3, 0.352, beira, { k: 0.82 + D.r() * 0.2, q: 0.02 });
      u += w;
    }
  }
  for (let k = 0; k <= T.degraus.n - 1; k++) {
    const x = T.rect[2] + k * T.degraus.piso;
    const y = T.y - (k * T.y) / T.degraus.n;
    for (let u = dz0; u < dz1 - 0.01; ) {
      const w = dz1 - u < 1.9 ? dz1 - u : 1 + D.r() * 0.6;
      if (k) D.caixa(x - T.degraus.piso - 0.01, y - 0.16, u + 0.004, x + 0.018, y + 0.01, u + w - 0.004, { k: 1.1 + D.r() * 0.14, q: 0.018 });
      else D.caixa(x - 0.34, y - 0.16, u + 0.004, x + 0.018, y + 0.01, u + w - 0.004, { k: 1.15 + D.r() * 0.14, q: 0.018 });
      u += w;
    }
  }
  // A BOCA DO CORREDOR DO ELEVADOR: duas ombreiras inteiras e uma verga pesada, de quem passava carga por ali
  for (const [a, b] of [[va - 0.36, va], [vb, vb + 0.36]]) D.ret(a, b, T.y, T.y + E.h, -0.44, 0.1, oeste, { k: 1.12, q: 0.035, lascas: 0.3 });
  D.ret(va - 0.46, vb + 0.46, T.y + E.h, T.y + E.h + 0.42, -0.44, 0.15, oeste, { k: 1.2, q: 0.04, lascas: 0.3 });
  kit.group.add(D.malha(A.pecas));
}

// ══ O POÇO ══
const FERRO = { liso: 0.7, lascas: 0 };
const CORTE = 7; // (m) até aqui, vê-se do corredor de baixo
// (o alto vai num grupo à parte: de dentro da sala não se vê, e não se desenha)
export function pocoS5(kit: Kit, A: ArteS5, S: SalaS5): THREE.Group {
  const E = S.elevador;
  const [px0, pz0, px1, pz1] = E.rect;
  const W = E.parede;
  const [dx0, dz0, dx1, dz1] = [px0 + W, pz0 + W, px1 - W, pz1 - W];
  const [va, vb] = E.vao;
  const mz = A.mz;
  const T = E.teto;
  const F = 0.09; // (a pedra fica para trás do plano onde a laje corre)
  let M = new Malha(6720);
  const alto = new THREE.Group();
  kit.group.add(alto);
  const N: Em = (a, h, d) => V(a, h, dz0 - F + d);
  const Su: Em = (a, h, d) => V(a, h, dz1 + F - d);
  const L: Em = (a, h, d) => V(dx1 + F - d, h, a);
  const O: Em = (a, h, d) => V(dx0 - F + d, h, a);
  // os trechos de parede, com os canais: o do contrapeso, a leste; os das duas correntes, a oeste
  const G = 0.82;
  const c = 0.6;
  const g = 0.11;
  const lados: [Em, number, number, number, number][] = [
    [N, dx0 - F, dx1 + F, 0, T],
    [Su, dx0 - F, dx1 + F, 0, T],
    [L, dz0 - F, mz - G, 0, T],
    [L, mz + G, dz1 + F, 0, T],
    [O, dz0 - F, mz - c - g, 0, T],
    [O, mz - c + g, mz + c - g, 0, T],
    [O, mz + c + g, dz1 + F, 0, T],
  ];
  // a boca de cada andar: o que da parede cai nela não se faz
  const boca = (em: Em) => (em === L ? E.baixo : em === O ? E.alto : -99);
  const corta = (em: Em, a: number, b: number, h0: number, h1: number, fn: (a: number, b: number, h0: number, h1: number) => void) => {
    const y = boca(em);
    if (h1 <= y || h0 >= y + E.h || b <= va || a >= vb) return fn(a, b, h0, h1);
    if (a < va) fn(a, va, h0, h1);
    if (b > vb) fn(vb, b, h0, h1);
    const [p, q] = [Math.max(a, va), Math.min(b, vb)];
    if (h0 < y - 0.02) fn(p, q, h0, y);
    if (h1 > y + E.h + 0.02) fn(p, q, y + E.h, h1);
  };
  const deitadas = (em: Em, a0: number, a1: number, h0: number, h1: number, e: () => number, larg: number, k: number, sai: number, q: number, raso = false) => {
    for (let y = h0; y < h1 - 0.01; ) {
      const h = h1 - y < 0.16 ? h1 - y : Math.min(h1 - y, e());
      for (let a = a0; a < a1 - 0.01; ) {
        const w = a1 - a < larg * 0.8 ? a1 - a : Math.min(a1 - a, larg * (0.5 + M.r() * 0.9));
        M.ret(a, a + w, y, y + h, -0.03, 0.012 + M.r() * sai, em, { k: k * (0.82 + M.r() * 0.34), q, lascas: 0.1, raso });
        a += w;
      }
      y += h;
    }
  };
  for (const [em, a, b] of lados) corta(em, a, b, 0, CORTE, (p, q, h0, h1) => paredeDeFolhas(M, em, p, q, h0, h1, { larg: 0.62, alt: 3.2, sai: 0.045 }));
  M.ret(dx0 - F, dx1 + F, dz0 - F, dz1 + F, -0.02, 0.01, (a, b, d) => V(a, 0.3 + d, b), { k: 0.5 });
  kit.group.add(enfeite(M.malha(A.poco)));
  M = new Malha(6719);
  for (const [em, a, b] of lados) {
    // de baixo para cima: as folhas do capítulo; um banco de lajes finas; a rocha bruta; outro banco, mais escuro; a cantaria; e, no alto, a parede da cidade
    paredeDeFolhas(M, em, a, b, CORTE, 10, { larg: 0.62, alt: 3.2, sai: 0.045 });
    deitadas(em, a, b, 10, 13.4, () => 0.09 + M.r() * 0.12, 1.6, 1.05, 0.06, 0.012);
    paredeDeFolhas(M, em, a, b, 13.4, 21, { larg: 1.35, alt: 1.7, sai: 0.065, k: 0.86 });
    deitadas(em, a, b, 21, 24.6, () => 0.07 + M.r() * 0.08, 2.2, 0.66, 0.06, 0.01);
    deitadas(em, a, b, 24.6, 32.2, () => 0.42 + M.r() * 0.12, 0.85, 1.0, 0.03, 0.03, true);
    corta(em, a, b, 32.2, T, (p, q, h0, h1) => deitadas(em, p, q, h0, h1, () => 0.29, 0.62, 1.12, 0.014, 0.02, true));
  }
  // o fundo dos canais
  for (const [em, a, b] of [[L, mz - G, mz + G], [O, mz - c - g, mz - c + g], [O, mz + c - g, mz + c + g]] as [Em, number, number][])
    corta(em, a, b, 0, T, (p, q, h0, h1) => { for (let y = h0; y < h1 - 0.01; y += 3) M.ret(p, q, y, Math.min(h1, y + 3), -0.12, -0.07, em, { k: 0.4, liso: 0.6, q: 0.002, lascas: 0 }); });
  // um veio claro que atravessa a rocha bruta, de lado a lado, e sobe
  for (const [em, a, b, y0, s] of [[N, dx0 - F, dx1 + F, 16.2, 1], [Su, dx0 - F, dx1 + F, 17.6, -1]] as [Em, number, number, number, number][])
    for (let i = 0; i < 9; i++) {
      const [u, v] = [a + ((b - a) * i) / 9, a + ((b - a) * (i + 1)) / 9];
      const y = (t: number) => y0 + s * (t - a) * 0.42 + 0.16 * Math.sin(t * 5.1);
      const e = 0.035 + M.r() * 0.05;
      M.bloco([[u, y(u) - e], [v, y(v) - e], [v, y(v) + e], [u, y(u) + e]], 0.02, 0.085, em, { k: 2.6, liso: 0.5, q: 0.01, raso: true });
    }
  // o teto (a rocha onde as roldanas se prendem)
  M.ret(dx0 - F, dx1 + F, dz0 - F, dz1 + F, -0.02, 0.03, (a, b, d) => V(a, T - d, b), { k: 0.7 });
  alto.add(enfeite(M.malha(A.poco)));

  // as molduras das duas bocas, por dentro
  const Q = new Malha(6721);
  for (const [em, y] of [[L, E.baixo], [O, E.alto]] as [Em, number][]) {
    for (const [a, b] of [[va - 0.2, va], [vb, vb + 0.2]]) Q.ret(a, b, y, y + E.h, -0.1, F - 0.005, em, { k: 1.25, q: 0.025 });
    Q.ret(va - 0.3, vb + 0.3, y + E.h, y + E.h + 0.32, -0.1, F - 0.005, em, { k: 1.3, q: 0.03 });
    // (a grossura da parede)
    const x = em === L ? [px1 - W - F, px1 + 0.02] : [px0 - 0.02, px0 + W + F];
    for (const s of [-1, 1]) for (const [h0, h1] of [[0, 0.95], [0.95, 1.75], [1.75, E.h]]) Q.ret(x[0], x[1], y + h0, y + h1, -0.02, 0.012, (a, h, d) => V(a, h, (s < 0 ? va : vb) - s * d), { k: 1.05 + Q.r() * 0.1, q: 0.018 });
    Q.ret(x[0], x[1], va, vb, -0.02, 0.01, (a, b, d) => V(a, y + E.h - d, b), { k: 0.8, q: 0.018 });
    Q.ret(x[0], x[1], va, vb, -0.05, 0.004, (a, b, d) => V(a, y + d, b), { k: 1.1, q: 0.01 });
  }
  // os trilhos do contrapeso
  for (const s of [-1, 1]) for (let y = E.baixo + E.h + 0.34; y < T - 0.1; y += 2.4) Q.ret(mz + s * 0.79 - 0.025, mz + s * 0.79 + 0.025, y, Math.min(T, y + 2.4), -0.07, 0.03, L, { k: 0.9, q: 0.006, ...FERRO });
  kit.group.add(enfeite(Q.malha(A.ferro)));

  // AS JANELAS: a cidade encostou nela. Acendem-se de longe, no escuro lá de cima
  const J = new Malha(6722);
  const vidro: number[] = [];
  for (const [em, a, h] of JANELAS.map(([s, x, y]): [Em, number, number] => [s < 0 ? N : Su, dx0 + x, y])) {
    const [w, t] = [0.27, 0.4];
    for (const [p, q, y0, y1] of [[a - w - 0.09, a - w, h - t, h + t], [a + w, a + w + 0.09, h - t, h + t], [a - w - 0.13, a + w + 0.13, h + t, h + t + 0.13], [a - w - 0.13, a + w + 0.13, h - t - 0.09, h - t]]) J.ret(p, q, y0, y1, 0, F - 0.004, em, { k: 1.5, q: 0.012, lascas: 0 });
    J.ret(a - 0.022, a + 0.022, h - t, h + t, 0.02, F - 0.02, em, { k: 0.5, q: 0.004, lascas: 0 });
    J.ret(a - w, a + w, h - 0.02, h + 0.02, 0.02, F - 0.022, em, { k: 0.5, q: 0.004, lascas: 0 });
    const p = [em(a - w, h - t, 0.05), em(a + w, h - t, 0.05), em(a + w, h + t, 0.05), em(a - w, h + t, 0.05)];
    for (const i of [0, 1, 2, 0, 2, 3]) vidro.push(p[i].x, p[i].y, p[i].z);
  }
  alto.add(enfeite(J.malha(A.ferro)));
  const vg = new THREE.BufferGeometry();
  vg.setAttribute('position', new THREE.Float32BufferAttribute(vidro, 3));
  const vm = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uDim: fxDim },
    vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float vY; uniform float uDim; void main(){ gl_FragColor = vec4(vec3(1.0, 0.44, 0.07) * uDim, 1.0); }',
  });
  alto.add(enfeite(new THREE.Mesh(vg, vm)));

  // O CORREDOR DE BAIXO, até a sala
  const K = new Malha(6723);
  const xs = S.caixa.X0 - 0.44;
  for (const s of [-1, 1]) paredeDeFolhas(K, (a, h, d) => V(a, h, (s < 0 ? va : vb) - s * d), px1, xs, E.baixo, E.baixo + E.h, { larg: 0.7, alt: 2.4, sai: 0.03 });
  for (let x = px1; x < xs - 0.01; ) {
    const w = xs - x < 0.9 ? xs - x : 0.5 + K.r() * 0.5;
    K.ret(x, x + w, va, vb, -0.02, 0.01 + K.r() * 0.04, (a, l, d) => V(a, E.baixo + E.h - d, l), { k: 0.8, q: 0.02 });
    x += w;
  }
  kit.group.add(enfeite(K.malha(A.corr)));
  return alto;
}

// ══ AS CORRENTES ══ os elos correm com o que elas puxam: as do oeste com a laje, as do leste com o contrapeso
export function correntesS5(kit: Kit, A: ArteS5, S: SalaS5) {
  const E = S.elevador;
  const [px0, , px1] = E.rect;
  const W = E.parede;
  const uS = { value: new THREE.Vector2() }; // quanto cada par já correu (m)
  const uL = A.P.uX;
  const [pos, uv, sig]: number[][] = [[], [], []];
  const fita = (x: number, z: number, y0: number, y1: number, par: number) => {
    for (const [ux, uz, f] of [[1, 0, 0], [0, 1, 0.5]]) {
      const e = 0.055;
      const p = [[-e, y0], [e, y0], [e, y1], [-e, y1]];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        pos.push(x + ux * p[i][0], p[i][1], z + uz * p[i][0]);
        uv.push(p[i][0] / e, p[i][1] / 0.2 + f);
        sig.push(par);
      }
    }
  };
  for (const s of [-1, 1]) {
    fita(px0 + W - 0.075, A.mz + s * 0.6, E.baixo - 0.6, E.teto - 0.02, 0);
    fita(px1 - W + 0.06, A.mz + s * 0.6, E.baixo + E.h + 0.05, E.teto - 0.02, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aPar', new THREE.Float32BufferAttribute(sig, 1));
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uS, uL, uC: { value: 0 }, uDim: fxDim },
    vertexShader: 'attribute float aPar; uniform vec2 uS; varying vec2 vU; varying float vY; varying float vF; void main(){ vU = uv - vec2(0.0, (aPar < 0.5 ? uS.x : uS.y) / 0.2); vY = position.y; vF = aPar; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vU; varying float vY; varying float vF; uniform vec4 uL; uniform float uC; uniform float uDim;
      void main(){
        // um elo: um anel comprido; entre um e outro, o do lado, de perfil
        float t = fract(vU.y) - 0.5;
        vec2 p = vec2(vU.x * 0.055, t * 0.2);
        vec2 q = vec2(p.x, max(abs(p.y) - 0.042, 0.0));
        float d = abs(length(q) - 0.036);
        if (d > 0.0125) discard;
        // (acima do contrapeso, e acima da laje; embaixo dela a corrente pende, frouxa)
        if (vF > 0.5 && vY < uC) discard;
        float lz = 0.10 + 0.34 * exp(-pow(vY - uL.x - 1.5, 2.0) / 6.0) + 0.2 * exp(-max(0.0, ${n3(E.alto + 1.4)} - vY) * 0.2) + 0.2 * exp(-max(vY - ${n3(E.baixo)}, 0.0) * 0.4);
        lz *= 0.62 + 0.55 * step(p.x, 0.0) + 0.5 * smoothstep(0.012, 0.0, d);
        float w = smoothstep(${n3(E.alto - 13)}, ${n3(E.alto - 2)}, vY);
        lz = min(lz, 0.42);
        gl_FragColor = vec4(mix(vec3(lz), lz * vec3(1.95, 0.98, 0.13), w) * uDim, 1.0); // i18n-ok
      }`, // i18n-ok
  });
  const malha = enfeite(new THREE.Mesh(g, m));
  malha.frustumCulled = false;
  kit.group.add(malha);
  return (cabY: number, contraY: number) => {
    uS.value.set(cabY, contraY);
    m.uniforms.uC.value = contraY + 0.6;
  };
}
// o contrapeso: três pedras claras, empilhadas, presas por duas tiras de ferro. (no meio do zero: x = para dentro do poço)
export function contrapesoS5(A: ArteS5) {
  const M = new Malha(6724);
  for (const [y0, y1, k] of [[-0.65, -0.21, 2.0], [-0.2, 0.2, 2.2], [0.21, 0.65, 2.1]]) M.caixa(-0.07, y0, -0.74, 0.07, y1, 0.74, { k, q: 0.02, fundo: true });
  for (const z of [-0.6, 0.6]) M.caixa(-0.085, -0.67, z - 0.05, 0.06, 0.72, z + 0.05, { k: 0.75, q: 0.008, ...FERRO, fundo: true });
  return enfeite(M.malha(A.ferro));
}
// a guarnição da laje: a beira de ferro, as duas travessas gastas onde se pisa, e as quatro sapatas onde as correntes se prendem
export function guarnicaoS5(A: ArteS5, S: SalaS5) {
  const E = S.elevador;
  const [px0, pz0, px1, pz1] = E.rect;
  const W = E.parede + 0.03;
  const [x0, z0, x1, z1] = [px0 + W, pz0 + W, px1 - W, pz1 - W];
  const M = new Malha(6725);
  const f = { k: 0.8, q: 0.008, ...FERRO };
  for (const [a, b, c, d] of [[x0, z0, x1, z0 + 0.1], [x0, z1 - 0.1, x1, z1], [x0, z0 + 0.1, x0 + 0.1, z1 - 0.1], [x1 - 0.1, z0 + 0.1, x1, z1 - 0.1]]) M.caixa(a, -0.26, b, c, 0.012, d, { ...f, fundo: true });
  for (const z of [A.mz - 0.6, A.mz + 0.6]) M.caixa(x0 + 0.1, -0.05, z - 0.05, x1 - 0.1, 0.009, z + 0.05, f);
  for (const z of [A.mz - 0.6, A.mz + 0.6]) M.caixa(x0 - 0.05, -0.2, z - 0.075, x0 + 0.06, 0.17, z + 0.075, { ...f, k: 1 });
  // as pedras dela, entre os ferros
  const L = 5;
  for (let i = 0; i < L; i++) M.caixa(x0 + 0.105 + ((x1 - x0 - 0.21) * i) / L, -0.03, z0 + 0.105, x0 + 0.1 + ((x1 - x0 - 0.21) * (i + 1)) / L - 0.006, 0.005, z1 - 0.105, { k: 1.1 + M.r() * 0.3, q: 0.012, liso: 0.25 });
  return enfeite(M.malha(A.ferro));
}

// ══ O CORREDOR DE CIMA ══ (do poço ao do cais) é da cidade: cantaria em fiadas, com a luz quente que vem do poço
export function corredorDaCidade(): (pts: [number, number][], y: number) => CorridorDress {
  return (pts, y) => ({
    plain: true,
    build(c) {
      const U = new Luz6(2);
      const quente = (m: THREE.MeshLambertMaterial) => aquece(m, '1.0');
      const geo = quente(pedra6(U, { geo: true, amb: 0.1, macia: true, alto: [900, 999] }));
      const chao = quente(pedra6(U, { macia: true, amb: 0.1, lajes: [0.9, 0.95], tom: 1, alto: [900, 999] }));
      const M = new Malha(6730);
      const W = c.w / 2;
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.05) continue;
        const [dx, dz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const p = (u: number, h: number, l: number) => V(a[0] + dx * u - dz * l, y + h, a[1] + dz * u + dx * l);
        for (const s of [-1, 1]) M.fiadas((u, h, d) => p(u, h, s * (W - d)), { a0: 0, a1: L, h0: 0, h1: c.h, fiada: 0.44, larg: 0.8, d: 0.025 });
        for (let u = 0; u < L - 0.01; ) {
          const t = L - u < 0.9 ? L : u + 0.5 + M.r() * 0.4;
          M.bloco([[u, -W], [t, -W], [t, W], [u, W]], -0.02, 0.01 + M.r() * 0.04, (q, l, d) => p(q, c.h - d, l), { k: 0.8, q: 0.02 });
          u = t;
        }
        const g = new THREE.PlaneGeometry(dx ? L : 2 * W, dx ? 2 * W : L).rotateX(-Math.PI / 2).translate((a[0] + b[0]) / 2, y + 0.006, (a[1] + b[1]) / 2);
        c.kit.group.add(enfeite(new THREE.Mesh(g, chao)));
      }
      // a moldura da ponta do cais: duas ombreiras e a verga, da pedra clara das portas da cidade
      {
        const [b, a] = [pts[pts.length - 1], pts[pts.length - 2]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [dx, dz] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const p = (u: number, h: number, l: number) => V(a[0] + dx * u - dz * l, y + h, a[1] + dz * u + dx * l);
        for (const s of [-1, 1]) for (const [h0, h1, e] of [[0, 0.7, 0.34], [0.7, 1.25, 0.26], [1.25, 1.95, 0.36], [1.95, 2.42, 0.27]]) M.ret(L - 0.34 - e, L - 0.34, h0, h1, -0.02, 0.075, (u, h, d) => p(u, h, s * (W - d)), { k: 1.12, q: 0.02 });
        // (as paredes deste corredor acabavam no mesmo plano da parede do cais, com outra pedra, e trocavam-lhe a textura a um palmo da moldura: recuam para dentro dela)
        const v = V(0, 0, 0);
        c.kit.group.updateMatrixWorld(true);
        for (const o of c.kit.group.children) {
          const q = o as THREE.Mesh;
          if (!q.isMesh) continue;
          const P = q.geometry.attributes.position;
          for (let i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i).applyMatrix4(q.matrixWorld);
            const [ex, ez] = [v.x - b[0], v.z - b[1]];
            const lado = Math.abs(ez * dx - ex * dz);
            if (Math.abs(ex * dx + ez * dz) > 0.01 || (lado < W - 0.01 && v.y < y + c.h - 0.01)) continue;
            v.x -= dx * 0.04;
            v.z -= dz * 0.04;
            q.worldToLocal(v);
            P.setXYZ(i, v.x, v.y, v.z);
          }
        }
        M.bloco([[L - 0.72, -W], [L - 0.34, -W], [L - 0.34, W], [L - 0.72, W]], -0.02, 0.2, (u, l, d) => p(u, c.h - d, l), { k: 1.1, q: 0.03 });
      }
      const [q, o] = [pts[0], pts[1]];
      const L = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
      const f = V(q[0] + ((q[0] - o[0]) / L) * 0.8, y + 0.5, q[1] + ((q[1] - o[1]) / L) * 0.8);
      U.linha(f, f.clone().setY(y + 2.4), null, { forca: 0.9, alcance: 5 });
      c.kit.group.add(enfeite(M.malha(geo)));
    },
  });
}
// uns grãos parados na luz da palavra: aqui, nem o pó anda
export function vidaS5(kit: Kit, S: SalaS5) {
  const M = new Malha(6740);
  const [gx, gy] = S.mural.glifo;
  const ps = Array.from({ length: 26 }, () => V(gx - 2.6 + M.r() * 3.4, gy - 1.4 + M.r() * 2.4, S.mural.caixa[5] + 0.4 + M.r() * 1.7));
  kit.group.add(graos(ps, 0xe8e6de, 0.55));
}
