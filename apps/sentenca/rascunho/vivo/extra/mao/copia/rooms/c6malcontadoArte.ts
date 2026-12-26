// A ARTE DE «CEMITÉRIO DE ELEFANTES» (cap. 6, s10, chave «Mal Contado»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6malcontado.ts; a regra, em
// ../contaRegra.js; os rastros, em ../engine/entao.ts.
//  · O CAMPO: os dados de pedra, cada um onde pousou, meio enterrados no pó. A parede do norte ali são três pilares, e o campo segue para lá deles, até sumir no claro:
//    contra esse claro cada dado é uma sombra enorme, e a gente parada na passarela dá a medida. Só pedra: nada neles acende, nem se parece com outra coisa da sala.
//  · A MÁQUINA: ferro e pedra gastos, uma peça para cada gesto. O sulco escuro no chão é a corrente; de cada placa sai uma vareta até a garra do cocho de onde se tira; da garra
//    a calha leva aonde a pedra vai. O peso desce um dente por vez, à vista de todo o pátio.
//  · A luz do pátio cai em cima dos cochos: as pedras claras, no fundo escuro deles, contam-se de longe.
import * as THREE from 'three';
import { fxDim } from '../fx';
import { rng } from '../fundo';
import type { Kit } from '../kit';
import { enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);
const cl = (v: number) => Math.max(0, Math.min(1, v));

export interface SalaS10 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { z: number; y: number }; saida: { z: number } };
  passarela: { rect: number[]; y: number; degraus: { x0: number; n: number } };
  muro: number[];
  cochos: { p: number[]; alto: number }[];
  cocho: number;
  bracos: { id: string; de: number; para: number; p: number[] }[];
  sino: { p: number[]; peso: number[] };
  marcos: { id: string; p: number[] }[];
  rastros: string[][];
  dados: number[][];
}
const LONGE = 3.4; // (quanto o campo segue para lá dos pilares, m)
const PILARES = [[-3.15, 0.95], [0.95, 0.8], [4.75, 1.0]]; // x do meio, largura
const VERGA = 8.6;

export function comecaS10(S: SalaS10) {
  const U = new Luz6(14);
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.55 });
  const [, , , bz] = S.muro;
  U.pars = /* glsl */ `
    float campo10(vec3 P, vec3 N, float oc){
      // o claro do fundo: frio, rasante, entra pelos pilares e do alto do campo
      float z = smoothstep(${n3(bz + 2.4)}, ${n3(bz - 2.2)}, P.z);
      float ceu = max(dot(N, vec3(-0.18, 0.86, -0.47)), 0.0);
      float l = z * (2.1 * ceu * ceu + 0.5 * max(-N.z, 0.0)) * oc * mix(1.0, 0.45, smoothstep(4.0, 11.0, P.y));
      // o que volta do pátio, na face que se vê da passarela
      l += z * 0.36 * max(dot(N, vec3(0.42, 0.22, 0.88)), 0.0) * (0.45 + 0.55 * oc);
      // a luz do pátio: cai em cima da fila dos cochos, e um pouco na coluna do peso
      vec2 q = (P.xz - vec2(0.0, -5.3)) / vec2(8.6, 3.3);
      vec2 c = (P.xz - vec2(0.5, -0.8)) / vec2(1.5, 1.7);
      float y = exp(-dot(q, q) * 1.5) + 0.75 * exp(-dot(c, c) * 1.6);
      float fr = max(dot(N, vec3(0.0, 0.5, -0.866)), 0.0);
      return l + y * (1.0 - z) * (0.24 + 0.72 * max(N.y, 0.0) + 0.42 * fr) * (P.y > 4.0 ? exp(-(P.y - 4.0) * 0.5) : 1.0);
    }`;
  const LUZ = 'ex6 += campo10(P6, N6, 1.0);';
  U.extra = '';
  const b = { luz: 0 };
  // o sulco dos rastros: a corrente gastou o chão por onde corre
  const onde = new Map<string, number[]>([['S', S.sino.p], ...S.marcos.map((m) => [m.id, m.p] as [string, number[]]), ...S.bracos.map((q) => [q.id, q.p] as [string, number[]])]);
  const TRECHOS = S.rastros.flatMap((r) => r.slice(1).map((id, i) => [...onde.get(r[i])!, ...onde.get(id)!]));
  const REGOS = TRECHOS.map(([ax, az, cx, cz]) => '{ vec2 a = P6.xz - vec2(' + n3(ax) + ', ' + n3(az) + '), e = vec2(' + n3(cx - ax) + ', ' + n3(cz - az) + '); s10 = min(s10, length(a - e * clamp(dot(a, e) / dot(e, e), 0.0, 1.0))); }').join(' '); // i18n-ok (GLSL)
  const SULCO = `{ float s10 = 9.0; ${REGOS}
    s10 += 0.02 * (ru6(P6.xz * 11.0) - 0.5);
    alb6 = s10 < 0.17 ? 0.055 * uTom : alb6 * (1.0 + 0.55 * step(s10, 0.205)); }`;
  return {
    U,
    rocha: pedra6(U, { ...b, tom: 0.8, extra: LUZ }),
    parede: pedra6(U, { ...b, geo: true, amb: 0.05, alto: [3, 9], extra: LUZ }),
    chao: pedra6(U, { ...b, chao: true, lajes: [1.2, 0.95], tom: 0.8, amb: 0.045, extra: LUZ + SULCO }),
    pecas: pedra6(U, { ...b, geo: true, amb: 0.055, extra: LUZ }),
    ferro: pedra6(U, { ...b, geo: true, tom: 0.62, liso: 0.75, amb: 0.09, extra: LUZ }),
    degrau: pedra6(U, { ...b, tom: 1.05, amb: 0.055, extra: LUZ }),
    cocho: pedra6(U, { ...b, tom: 0.9, amb: 0.055, extra: LUZ }),
    pele: { luz: 0, extra: LUZ },
    peso: pedra6(U, { ...b, geo: true, tom: 1.5, amb: 0.2, extra: LUZ }),
    dado: deDado(U),
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS10 = ReturnType<typeof comecaS10>;

// A PEDRA DOS DADOS: `aD` = o lugar na face (em lados do dado, do meio), quantas covas ela tem, e quanto do céu este ponto vê. As covas são rasas e gastas, e a luz entra
// nelas como numa cova
function deDado(U: Luz6) {
  const m = pedra6(U, {
    geo: true,
    luz: 0,
    amb: 0.035,
    relevo: 0.07,
    extra: /* glsl */ `{
      vec3 px = dFdx(P6), py = dFdy(P6);
      vec2 ux = dFdx(vD10.xy), uy = dFdy(vD10.xy);
      float dt = ux.x * uy.y - ux.y * uy.x;
      if (vD10.z > 0.5 && abs(dt) > 1e-9) {
        vec2 ce = clamp(floor(vD10.xy / 0.25 + 0.5), -1.0, 1.0);
        int n = int(vD10.z + 0.5);
        int q = n == 1 ? 16 : n == 2 ? 257 : n == 3 ? 273 : n == 4 ? 325 : n == 5 ? 341 : 365;
        int k = int(ce.x + 1.0) + 3 * int(ce.y + 1.0);
        if (((q >> k) & 1) == 1) {
          vec2 d = (vD10.xy - ce * 0.25) / 0.088;
          float e = length(d) + 0.16 * (ru6(P6.xy * 5.0 + P6.z * 5.0) - 0.5);
          vec3 T = normalize((px * uy.y - py * ux.y) / dt), B = normalize((py * ux.x - px * uy.x) / dt);
          if (e < 1.0) {
            N6 = normalize(N6 * sqrt(max(0.05, 1.0 - 0.8 * e * e)) - (T * d.x + B * d.y) * 0.88);
            alb6 *= 0.3 + 0.35 * e * e;
          } else if (e < 1.17) alb6 *= 1.4;
        }
      }
      ex6 += campo10(P6, N6, vD10.w);
      if (vD10.z > 0.5) alb6 *= 0.74 + 0.5 * ru6(vec2(P6.x + P6.z * 0.7, P6.y * 0.6 + P6.z * 0.4) * 1.1); // (manchas largas: a pedra não é de um tom só)
      alb6 *= mix(0.72, 1.0, smoothstep(0.0, 0.8, P6.y)); // (o pé, manchado do pó)
    }`,
  });
  const com = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    com.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aD; varying vec4 vD10;').replace('#include <project_vertex>', '#include <project_vertex>\nvD10 = aD;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vD10;');
  };
  const chave = m.customProgramCacheKey;
  m.customProgramCacheKey = () => `${chave.call(m)}|dado10`;
  return m;
}

interface Cubo {
  m: THREE.Matrix4;
  inv: THREE.Matrix4;
  l: number;
}
const cubo = ([x, z, l, ry, rz]: number[]): Cubo => {
  const m = new THREE.Matrix4().compose(V(x, l * 0.34, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rz * 0.6, ry, rz)), V(1, 1, 1));
  return { m, inv: m.clone().invert(), l };
};
// (o raio de p para d bate nalgum dos cubos?)
function tapado(cs: Cubo[], p: THREE.Vector3, d: THREE.Vector3) {
  const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
  return cs.some((c) => {
    a.copy(p).applyMatrix4(c.inv);
    b.copy(d).transformDirection(c.inv);
    let [t0, t1] = [0.02, 30];
    for (const e of ['x', 'y', 'z'] as const) {
      const h = c.l * 0.485;
      if (Math.abs(b[e]) < 1e-6) {
        if (Math.abs(a[e]) > h) return false;
        continue;
      }
      const [u, v] = [(-h - a[e]) / b[e], (h - a[e]) / b[e]];
      [t0, t1] = [Math.max(t0, Math.min(u, v)), Math.min(t1, Math.max(u, v))];
      if (t0 > t1) return false;
    }
    return true;
  });
}
const CEUS = [V(-0.18, 0.86, -0.47), V(-0.5, 0.75, -0.4), V(0.2, 0.75, -0.62), V(-0.15, 0.6, -0.78), V(0.05, 1, -0.1)].map((v) => v.normalize());
const ve = (cs: Cubo[], p: THREE.Vector3) => 1 - CEUS.filter((d) => tapado(cs, p, d)).length / CEUS.length;

// UM DADO: um cubo de quinas gastas, com pedaços partidos. Só tira pedra, nunca sai do cubo (a colisão é a dele)
function pedraDado(c: Cubo, cs: Cubo[], seed: number, k: number, N = 15) {
  const r = rng(seed);
  const l = c.l;
  const R = 0.055 + r() * 0.03;
  // os pedaços que faltam: planos que cortam cantos e quinas
  const cortes = Array.from({ length: 6 }, (_, i) => {
    const n = V(r() < 0.5 ? -1 : 1, r() < 0.5 ? -1 : 1, r() < 0.5 ? -1 : 1);
    if (i > 2) n.setComponent((r() * 3) | 0, (r() - 0.5) * 0.3);
    n.x *= 0.6 + r() * 0.8;
    n.y *= 0.6 + r() * 0.8;
    const canto = (Math.abs(n.x) + Math.abs(n.y) + Math.abs(n.z)) / 2;
    n.x /= 1;
    const L = n.length();
    return { n: n.clone().normalize(), d: canto / L - (0.05 + r() * (i > 2 ? 0.05 : 0.13)) };
  });
  // as faces: as opostas somam sete
  const [a, b0, e] = [[1, 2, 3], [2, 6, 3], [3, 1, 5], [4, 5, 1], [5, 3, 6], [6, 4, 2]][seed % 6];
  const FACES: [THREE.Vector3, THREE.Vector3, THREE.Vector3, number][] = [
    [V(0, 1, 0), V(1, 0, 0), V(0, 0, -1), a],
    [V(0, -1, 0), V(1, 0, 0), V(0, 0, 1), 7 - a],
    [V(0, 0, 1), V(1, 0, 0), V(0, 1, 0), b0],
    [V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0), 7 - b0],
    [V(1, 0, 0), V(0, 0, -1), V(0, 1, 0), e],
    [V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0), 7 - e],
  ];
  const pos: number[] = [];
  const nor: number[] = [];
  const tom: number[] = [];
  const uv: number[] = [];
  const aD: number[] = [];
  for (const [n, u, v, faz] of FACES) {
    const [ou, ov, tf] = [r() * 3, r() * 3, k * (0.92 + r() * 0.16)];
    const P: THREE.Vector3[] = [];
    const Q: THREE.Vector3[] = [];
    // (a malha aperta junto das quinas)
    const g = (i: number) => {
      const t = (i / N) * 2 - 1;
      return 0.5 * Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.5));
    };
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const p = V(0, 0, 0).addScaledVector(n, 0.5).addScaledVector(u, g(i)).addScaledVector(v, g(j));
        const dentro = p.clone().clamp(V(-0.5 + R, -0.5 + R, -0.5 + R), V(0.5 - R, 0.5 - R, 0.5 - R));
        const f = p.clone().sub(dentro);
        if (f.length() > R) p.copy(dentro).addScaledVector(f.normalize(), R);
        for (const q of cortes) {
          const s = p.dot(q.n) - q.d;
          if (s > 0) p.addScaledVector(q.n, -s);
        }
        P.push(p.clone().multiplyScalar(l).applyMatrix4(c.m));
        Q.push(V(g(i), g(j), 0));
      }
    // (a normal de cada canto: a média das faces dele; as que mal se dobram ficam lisas)
    const NN = P.map(() => V(0, 0, 0));
    const T: number[][] = [];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const o = j * (N + 1) + i;
        T.push([o, o + 1, o + N + 2], [o, o + N + 2, o + N + 1]);
      }
    const fora = n.clone().transformDirection(c.m);
    const tn = T.map(([x, y, z]) => {
      const q = P[y].clone().sub(P[x]).cross(P[z].clone().sub(P[x]));
      if (q.dot(fora) < 0) q.negate();
      if (q.lengthSq() > 1e-12) q.normalize();
      for (const w of [x, y, z]) NN[w].add(q);
      return q;
    });
    const luz = P.map((p, i) => ve(cs, p.clone().addScaledVector(NN[i].clone().normalize(), 0.03)));
    T.forEach((t, i) => {
      if (t.every((w) => P[w].y < -0.05)) return;
      const inv = P[t[1]].clone().sub(P[t[0]]).cross(P[t[2]].clone().sub(P[t[0]])).dot(fora) < 0;
      for (const w of inv ? [t[0], t[2], t[1]] : t) {
        const nn = NN[w].clone().normalize();
        if (nn.dot(tn[i]) < 0.93) nn.copy(tn[i]);
        pos.push(P[w].x, P[w].y, P[w].z);
        nor.push(nn.x, nn.y, nn.z);
        tom.push(tf, 0.25);
        uv.push((Q[w].x * l) / 4 + ou, (Q[w].y * l) / 4 + ov);
        aD.push(Q[w].x, Q[w].y, faz, luz[w]);
      }
    });
  }
  return { pos, nor, tom, uv, aD };
}

// ══ O CAMPO ══ os dados da sala, os três que ficam para lá dos pilares, e o pó em volta deles
export function campoS10(kit: Kit, A: ArteS10, S: SalaS10) {
  const { X0, X1, Z0 } = S.caixa;
  const [mx, , mx1, bz] = S.muro;
  void mx;
  const longe = [[-4.5, Z0 - 2.1, 2.7, 0.7, 0.25], [-0.9, Z0 - 1.9, 2.1, 0.2, -0.45], [3.0, Z0 - 2.0, 3.1, -0.5, 0.3], [6.7, Z0 - 1.7, 1.9, 0.9, 0.2]];
  const cs = [...S.dados, ...longe].map(cubo);
  const J = { pos: [] as number[], nor: [] as number[], tom: [] as number[], uv: [] as number[], aD: [] as number[] };
  cs.forEach((c, i) => {
    const g = pedraDado(c, cs.filter((q) => q !== c), 7500 + i, [1.35, 1.5, 1.25, 1.4, 1.2, 1.45][i % 6], i < 6 ? 12 : 8);
    for (const k of Object.keys(J) as (keyof typeof J)[]) for (const v of g[k]) J[k].push(v);
  });
  // o pó: um chão que sobe um dedo aqui e ali, e um palmo encostado em cada dado e no pé das paredes
  const [nx, nz] = [50, 32];
  const [x0, x1, z0, z1] = [mx1, X1, Z0 - LONGE, bz - 0.02];
  const r2 = (x: number, z: number) => 0.5 + 0.5 * Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.4) * Math.sin(z * 1.9 + Math.sin(x * 0.9) * 1.7);
  const p = V(0, 0, 0);
  const H = Array.from({ length: (nx + 1) * (nz + 1) }, (_, o) => {
    const [x, z] = [x0 + ((x1 - x0) * (o % (nx + 1))) / nx, z0 + ((z1 - z0) * Math.floor(o / (nx + 1))) / nz];
    let d = Math.min(x - x0, x1 - x, z1 - z) + 0.12;
    let q = 1;
    for (const c of cs) {
      p.set(x, 0, z).applyMatrix4(c.inv);
      const e = V(Math.max(0, Math.abs(p.x) - c.l / 2), Math.max(0, Math.abs(p.y) - c.l / 2), Math.max(0, Math.abs(p.z) - c.l / 2)).length();
      if (e < d) d = e;
      if (e < 0.9) q = Math.min(q, 0.35 + (0.65 * e) / 0.9);
    }
    const y = 0.012 + 0.05 * r2(x, z) + 0.17 * Math.exp(-d * 4.2);
    const c = ve(cs, V(x, y + 0.03, z));
    return { v: V(x, y, z), k: q, c };
  });
  const no = H.map((_, o) => {
    const [i, j] = [o % (nx + 1), Math.floor(o / (nx + 1))];
    const a = (u: number, w: number) => H[Math.max(0, Math.min(nz, w)) * (nx + 1) + Math.max(0, Math.min(nx, u))].v;
    return V(a(i - 1, j).y - a(i + 1, j).y, (2 * (x1 - x0)) / nx, a(i, j - 1).y - a(i, j + 1).y).normalize();
  });
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const o = j * (nx + 1) + i;
      for (const w of [o, o + nx + 1, o + nx + 2, o, o + nx + 2, o + 1]) {
        const { v, k, c } = H[w];
        J.pos.push(v.x, v.y, v.z);
        J.nor.push(no[w].x, no[w].y, no[w].z);
        J.tom.push(0.95 * k, 0.7);
        J.uv.push(v.x / 4, v.z / 4);
        J.aD.push(0, 0, 0, c);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(J.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(J.nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(J.uv, 2));
  g.setAttribute('tom5', new THREE.Float32BufferAttribute(J.tom, 2));
  g.setAttribute('aD', new THREE.Float32BufferAttribute(J.aD, 4));
  kit.group.add(enfeite(new THREE.Mesh(g, A.dado)));

  // o claro do fundo: uma névoa fria rente ao chão, e nela, cada vez mais apagados, os que já não se contam
  const m = new THREE.ShaderMaterial({
    uniforms: { uDim: fxDim },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec2 vQ; uniform float uDim;
      float h(float n){ return fract(sin(n * 78.233) * 43758.5453); }
      float fila(vec2 q, float w, float s, float k){
        float c = floor(q.x / w); float o = 0.0;
        for (float i = -1.0; i < 1.5; i += 1.0) {
          float n = c + i + k * 31.0; float l = s * (0.7 + 0.6 * h(n));
          vec2 p = q - vec2((c + i + 0.5 + 0.5 * (h(n + 3.0) - 0.5)) * w, l * 0.32);
          float a = (h(n + 7.0) - 0.5) * 1.3; p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
          o = max(o, step(max(abs(p.x), abs(p.y)), l * 0.5));
        }
        return o;
      }
      void main(){
        float v = 0.012 + 0.46 * exp(-max(vQ.y, 0.0) * 0.31);
        // (outros pilares, ao longe: dois renques)
        v *= 1.0 - 0.3 * step(abs(fract(vQ.x / 2.3 + 0.2) - 0.5), 0.085);
        v *= 1.0 - 0.4 * step(abs(fract(vQ.x / 3.7 + 0.61) - 0.5), 0.09);
        v *= 1.0 - 0.28 * fila(vQ + vec2(0.0, -0.5), 1.7, 1.25, 1.0);
        v *= 1.0 - 0.42 * fila(vQ, 2.6, 2.0, 2.0);
        gl_FragColor = vec4(vec3(v, v, v * 1.05) * uDim, 1.0);
      }`,
  });
  const f = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1, 11), m));
  f.geometry.translate(0, 5.5, 0);
  f.position.set((X0 + X1) / 2, 0, Z0 - LONGE);
  kit.group.add(f);
  // poucos grãos no claro
  const r = rng(7531);
  kit.group.add(graos(Array.from({ length: 46 }, () => V(mx1 + 0.4 + r() * 13, 0.5 + r() * 4.6, Z0 - 0.6 + r() * 6.4)), 0xe4e6ea, 0.7));
}

// ══ A SALA ══ (depois do `kit.bake()`)
export function caixaS10(kit: Kit, A: ArteS10, S: SalaS10) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const M = new Malha(7510);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const [mx0, , mx1, bz] = S.muro;
  const PY = S.passarela.y;
  const [px0, pz0, px1, pz1] = S.passarela.rect;
  const [ze, zs] = [S.mundo.entrada.z, S.mundo.saida.z];
  const o = { larg: 1.05, alt: 3.6, sai: 0.05 };
  paredeDeFolhas(M, sul, X0, X1, 0, H, o);
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { ...o, tem: fora6([[ze - 1.75, 0, ze + 1.75, PY + 5.2]]) });
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H, { ...o, tem: fora6([[zs - 1.75, 0, zs + 1.75, 5.2]]) });
  paredeDeFolhas(M, norte, X0, mx1, 0, H, { ...o, larg: 0.8 });
  paredeDeFolhas(M, norte, mx1, X1, VERGA + 0.9, H, o);
  // os lados e o pé do campo, para lá dos pilares
  paredeDeFolhas(M, (a, h, d) => V(X1 - d, h, a), Z0 - LONGE, Z0, 0, VERGA + 0.9, { ...o, sai: 0.03 });
  paredeDeFolhas(M, (a, h, d) => V(mx1 - 0.1 + d, h, a), Z0 - LONGE, Z0, 0, VERGA + 0.9, { ...o, sai: 0.03 });
  // o teto, em folhas que não chegaram embaixo
  const r = M.r;
  for (let k = 0; k < 16; k++) {
    const [x, z] = [X0 + 1 + r() * (X1 - X0 - 2), Z0 + 1 + r() * (Z1 - Z0 - 2)];
    const [w, h] = [1 + r() * 2.2, 0.8 + r() * r() * 3.4];
    M.bloco([[-w / 2 + 0.15, H - h + r() * 0.4], [w / 2 - 0.1, H - h], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.1, (a, hh, d) => V(x + a, hh, z + d), { k: 0.9, costas: true });
  }
  lascas(M, sul, 3.2, 4, 7511, { alt: 1.1 });
  lascas(M, sul, -6.6, 3, 7512, { alt: 1.4 });
  kit.group.add(M.malha(A.parede));

  const D = new Malha(7513);
  // OS TRÊS PILARES e a verga: pedras inteiras, uma por trecho, gastas no pé
  for (const [x, w] of PILARES) for (let y = 0; y < VERGA - 0.01; ) {
    const h = VERGA - y < 2.6 ? VERGA - y : 1.5 + D.r() * 1.0;
    const e = 0.03 * D.r();
    D.caixa(x - w / 2 + e, y + 0.005, Z0 - 0.62, x + w / 2 - e, y + h - 0.005, Z0 - 0.002, { k: 1 + D.r() * 0.2, q: 0.05 });
    y += h;
  }
  for (const [x, w] of PILARES) D.caixa(x - w / 2 - 0.14, VERGA - 0.42, Z0 - 0.7, x + w / 2 + 0.14, VERGA, Z0 - 0.001, { k: 1.15, q: 0.05, fundo: true });
  const juntas = [mx1 - 0.1, ...PILARES.map((p) => p[0]), X1 + 0.05];
  for (let i = 0; i < juntas.length - 1; i++) D.caixa(juntas[i] + 0.006, VERGA, Z0 - 0.66, juntas[i + 1] - 0.006, VERGA + 0.95, Z0 - 0.001, { k: 0.95 + D.r() * 0.15, q: 0.05, fundo: true });

  // A PASSARELA: capas gastas em cima, a face do pátio em fiadas; a mureta com o remate
  const fia = (em: Em, a: number, b: number, hs: number[], d: number, k = 0.9) => {
    for (let i = 0; i < hs.length - 1; i++) {
      let u = a - (i % 2 ? 0.4 : 0);
      while (u < b - 0.01) {
        const t = b - u < 1.3 ? b : u + 0.8 + D.r() * 0.7;
        D.ret(Math.max(a, u), t, hs[i], hs[i + 1], 0, d, em, { k: k * (0.9 + D.r() * 0.2), q: 0.022 });
        u = t;
      }
    }
  };
  // (as bocas por onde as calhas passam por baixo da passarela)
  const bocas = S.bracos.filter((b) => b.para < 0).map((b) => S.cochos[b.de].p[0] + 0.72);
  const face: Em = (a, h, d) => V(a, h, pz1 + d);
  const cortesB = [px0, ...[...bocas].sort((a, b) => a - b).flatMap((x) => [x - 0.24, x + 0.24]), px1];
  for (let i = 0; i < cortesB.length; i += 2) fia(face, cortesB[i], cortesB[i + 1], [0, 0.3, 0.62, PY - 0.13], 0.012);
  for (const x of bocas) {
    D.ret(x - 0.24, x + 0.24, 0.62, PY - 0.13, 0, 0.012, face, { k: 1, q: 0.02 });
    D.ret(x - 0.22, x + 0.22, 0.02, 0.61, 0, 0.004, face, { k: 0.05, q: 0.001, liso: 1 }); // (o escuro dentro)
    for (const s of [-1, 1]) D.ret(Math.min(x + s * 0.24, x + s * 0.32), Math.max(x + s * 0.24, x + s * 0.32), 0, 0.68, 0, 0.03, face, { k: 1.2, q: 0.012 });
    D.ret(x - 0.32, x + 0.32, 0.62, 0.72, 0, 0.035, face, { k: 1.3, q: 0.015 });
  }
  for (let u = px0; u < px1 - 0.01; ) {
    const t = px1 - u < 1.4 ? px1 : u + 0.8 + D.r() * 0.6;
    D.ret(u, t, PY - 0.13, PY + 0.012, -0.34, 0.03, face, { k: 1.25 + D.r() * 0.15, q: 0.028, lascas: 0.25 });
    u = t;
  }
  const mur: Em = (a, h, d) => V(a, h, pz0 + 0.14 + d);
  fia(mur, px0, px1, [PY, PY + 0.4], 0.01, 1);
  for (let u = px0; u < px1 - 0.01; ) {
    const t = px1 - u < 1.5 ? px1 : u + 0.9 + D.r() * 0.7;
    D.caixa(u + 0.004, PY + 0.39, pz0 - 0.03, t - 0.004, PY + 0.51, pz0 + 0.17, { k: 1.35 + D.r() * 0.15, q: 0.03 });
    u = t;
  }
  // (do lado do campo, a face da passarela)
  fia((a, h, d) => V(a, h, pz0 - d), px0, px1, [0, 0.4, 0.75, PY + 0.39], 0.012, 0.85);
  // os degraus, e o muro que separa o campo da saída
  const dg = S.passarela.degraus;
  const passo = (px0 - dg.x0) / dg.n;
  for (let k = 0; k < dg.n; k++) {
    const [x, y] = [dg.x0 + k * passo, ((k + 1) * PY) / dg.n];
    D.ret(pz0, pz1 + 0.012, y - 0.09, y + 0.01, -0.16, 0.014, (a, h, d) => V(x - d, h, a), { k: 1.35, q: 0.022, lascas: 0.2 });
  }
  for (const [em, d] of [[(a: number, h: number, q: number) => V(mx0 - q, h, a), 0.012], [(a: number, h: number, q: number) => V(mx1 + q, h, a), 0.012]] as [Em, number][]) fia(em, Z0, bz, [0, 0.5, 0.95, 1.4], d);
  for (let u = Z0; u < bz - 0.01; ) {
    const t = bz - u < 1.5 ? bz : u + 0.9 + D.r() * 0.7;
    D.caixa(mx0 - 0.03, 1.39, u + 0.004, mx1 + 0.03, 1.51, t - 0.004, { k: 0.95 + D.r() * 0.12, q: 0.03 });
    u = t;
  }

  // OS COCHOS: um pé de duas pedras, e a bacia, com o fundo escuro
  const L = S.cocho / 2;
  for (const c of S.cochos) {
    const [x, z] = c.p;
    const [a, b] = [x - L, x + L];
    for (const [em, u0, u1] of [[(u: number, h: number, d: number) => V(u, h, z + L + d), a, b], [(u: number, h: number, d: number) => V(x + L + d, h, u), z - L, z + L], [(u: number, h: number, d: number) => V(x - L - d, h, u), z - L, z + L]] as [Em, number, number][]) {
      D.ret(u0, u1, 0, 0.14, 0, 0.03, em, { k: 1, q: 0.025 });
      D.ret(u0 + 0.02, u1 - 0.02, c.alto - 0.2, c.alto + 0.09, 0, 0.022, em, { k: 1.25, q: 0.025 });
    }
    const tras: Em = (u, h, d) => V(u, h, z - L - d);
    D.ret(a, b, 0, 0.1, 0, 0.025, tras, { k: 1, q: 0.02 });
    D.ret(a + 0.02, b - 0.02, c.alto - 0.02, c.alto + 0.09, 0, 0.012, tras, { k: 1.25, q: 0.02 });
    for (const [x0, z0, x1, z1] of [[a, z - L, b, z - L + 0.1], [a, z + L - 0.1, b, z + L], [a, z - L + 0.1, a + 0.1, z + L - 0.1], [b - 0.1, z - L + 0.1, b, z + L - 0.1]]) D.caixa(x0, c.alto, z0, x1, c.alto + 0.096, z1, { k: 1.45, q: 0.022 });
    D.ret(a + 0.1, b - 0.1, z - L + 0.1, z + L - 0.1, 0, 0.004, (u, l, d) => V(u, c.alto + d, l), { k: 0.16, q: 0.002, liso: 0.8 });
  }
  kit.group.add(enfeite(D.malha(A.pecas)));
}

// uma calha de `p` a `q` (o fundo dela 13 cm abaixo da linha), aberta em cima, com dois cavaletes
export function calhaS10(D: Malha, p: THREE.Vector3, q: THREE.Vector3, w: number, raio: number) {
  const d = q.clone().sub(p);
  const c = d.length();
  d.normalize();
  const lado = V(-d.z, 0, d.x).normalize();
  const cima = lado.clone().cross(d);
  if (cima.y < 0) cima.negate();
  const em: Em = (a, l, h) => p.clone().addScaledVector(d, a).addScaledVector(lado, l).addScaledVector(cima, h - raio);
  D.ret(0, c, -w / 2, w / 2, -0.062, -0.035, em, { k: 0.3, q: 0.004, liso: 0.6, costas: true });
  for (const s of [-1, 1]) D.ret(0, c, s > 0 ? w / 2 - 0.045 : -w / 2, s > 0 ? w / 2 : -w / 2 + 0.045, -0.062, 0.004, em, { k: 1.5, q: 0.012, costas: true, lascas: 0 });
  const n = c > 5 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const m = p.clone().addScaledVector(d, c * ((i + 0.5) / n));
    const y = m.y - raio - 0.06;
    if (y < 0.12) continue;
    D.caixa(m.x - 0.045, 0, m.z - 0.045, m.x + 0.045, y, m.z + 0.045, { k: 0.95, q: 0.012 });
    D.caixa(m.x - 0.09, 0, m.z - 0.09, m.x + 0.09, 0.05, m.z + 0.09, { k: 1.05, q: 0.012 });
  }
}

// ══ OS BRAÇOS ══ a placa no chão, a vareta que sai dela, e a garra na beira do cocho de onde se tira. Devolve as garras, que se mexem
export function bracosS10(kit: Kit, A: ArteS10, S: SalaS10) {
  const M = new Malha(7520);
  const L = S.cocho / 2;
  const garras = S.bracos.map((b) => {
    const c = S.cochos[b.de];
    const [x, z] = b.p;
    const s = Math.abs(x - c.p[0]) < 0.1 ? 1 : Math.sign(x - c.p[0]);
    const gx = c.p[0] + s * 0.45; // (num canto: não passa por cima das pedras, que se contam)
    const gz = c.p[1] + L + 0.035;
    // a placa: um caixilho e a chapa solta dentro
    M.caixa(x - 0.35, 0, z - 0.35, x + 0.35, 0.03, z + 0.35, { k: 0.75, q: 0.012 });
    M.caixa(x - 0.27, 0.02, z - 0.27, x + 0.27, 0.05, z + 0.27, { k: 1.7, q: 0.02, liso: 0.8 });
    // a vareta, rente ao chão, com um passador no meio
    const [de, ate] = [V(x, 0, z - 0.33), V(gx, 0, gz)];
    const v = ate.clone().sub(de);
    const l = v.length();
    v.normalize();
    const lado = V(-v.z, 0, v.x);
    const em: Em = (a, t, d) => de.clone().addScaledVector(v, a).addScaledVector(lado, t).setY(d);
    M.ret(0, l, -0.03, 0.03, 0, 0.05, em, { k: 1.5, q: 0.01, liso: 0.8, lascas: 0 });
    for (const u of [0.3, 0.72]) M.ret(l * u - 0.05, l * u + 0.05, -0.085, 0.085, 0, 0.07, em, { k: 0.9, q: 0.014 });
    // a haste que sobe pela face do cocho, e o olhal da garra
    const y = c.alto + 0.4;
    M.caixa(gx - 0.03, 0, gz - 0.02, gx + 0.03, y + 0.05, gz + 0.035, { k: 1.3, q: 0.01, liso: 0.7 });
    M.caixa(gx - 0.065, y - 0.05, gz - 0.035, gx + 0.065, y + 0.075, gz + 0.05, { k: 1.6, q: 0.016, liso: 0.7 });
    const G = new Malha(7530);
    G.caixa(-0.025, -0.02, -0.46, 0.025, 0.025, 0.02, { k: 1.6, q: 0.008, liso: 0.7, fundo: true });
    for (const t of [-1, 1]) G.caixa(t * 0.085 - 0.017, -0.13, -0.48, t * 0.085 + 0.017, 0.0, -0.44, { k: 1.6, q: 0.006, liso: 0.7, fundo: true });
    G.caixa(-0.1, -0.02, -0.485, 0.1, 0.02, -0.435, { k: 1.5, q: 0.006, liso: 0.7, fundo: true });
    const g = enfeite(new THREE.Mesh(G.geo(), A.ferro));
    g.position.set(gx, y, gz);
    kit.group.add(g);
    return { g, t: 9 };
  });
  // O SINO: a chapa grande, a vareta dela à bigorna, a coluna com os oito dentes e a roldana
  const [sx, sz] = S.sino.p;
  const [px, pz] = S.sino.peso;
  M.caixa(sx - 0.45, 0, sz - 0.45, sx + 0.45, 0.035, sz + 0.45, { k: 0.75, q: 0.014 });
  M.caixa(sx - 0.35, 0.02, sz - 0.35, sx + 0.35, 0.06, sz + 0.35, { k: 1.8, q: 0.03, liso: 0.8 });
  M.caixa(px - 0.3, 0, pz - 0.6, px + 0.3, 0.07, pz - 0.15, { k: 1.4, q: 0.03, liso: 0.6 });
  M.caixa(sx - 0.05, 0, sz + 0.4, sx + 0.05, 0.05, pz - 0.58, { k: 1.5, q: 0.012, liso: 0.8 });
  // (os trilhos do peso, e um dente a cada um e meio segundos de descida)
  for (const s of [-1, 1]) M.caixa(px + s * 0.17 - 0.025, 0.05, pz - 0.2, px + s * 0.17 + 0.025, 4.5, pz - 0.15, { k: 1.25, q: 0.01, liso: 0.7 });
  M.caixa(px - 0.07, 4.36, pz - 0.44, px + 0.07, 4.52, pz + 0.1, { k: 1.2, q: 0.02, liso: 0.6, fundo: true });
  M.caixa(px - 0.05, 4.22, pz - 0.46, px + 0.05, 4.44, pz - 0.26, { k: 1.5, q: 0.03, liso: 0.6, fundo: true });
  kit.group.add(enfeite(M.malha(A.ferro)));
  const C = new Malha(7521);
  for (let y = 0; y < 4.59; ) {
    const h = 4.6 - y < 1.1 ? 4.6 - y : 0.7 + C.r() * 0.4;
    C.caixa(px - 0.315, y + 0.004, pz - 0.165, px + 0.315, y + h - 0.004, pz + 0.315, { k: 0.6 + C.r() * 0.2, q: 0.03 });
    y += h;
  }
  C.caixa(px - 0.4, 0, pz - 0.2, px + 0.4, 0.16, pz + 0.4, { k: 1.15, q: 0.035 });
  for (let k = 0; k <= 8; k++) {
    const y = 0.32 + (3.6 * k) / 8;
    for (const s of [-1, 1]) C.caixa(px + s * 0.265 - 0.04, y - 0.02, pz - 0.21, px + s * 0.265 + 0.04, y + 0.02, pz - 0.16, { k: 1.8, q: 0.008, liso: 0.5, fundo: true });
  }
  for (const m of S.marcos) C.caixa(m.p[0] - 0.13, 0, m.p[1] - 0.13, m.p[0] + 0.13, 0.03, m.p[1] + 0.13, { k: 1.7, q: 0.02, liso: 0.5 });
  kit.group.add(enfeite(C.malha(A.pecas)));

  return {
    garras,
    // (a luz chegou à placa: a garra desce na bacia, fecha, e levanta)
    age(i: number) {
      garras[i].t = 0;
    },
    anda(dt: number) {
      for (const q of garras) {
        if (q.t > 1) continue;
        q.t = Math.min(1.01, q.t + dt / 0.9);
        const u = cl(q.t);
        q.g.rotation.x = u < 0.14 ? 0.3 * (u / 0.14) * -1 : u < 0.4 ? -0.3 + 1.35 * ((u - 0.14) / 0.26) : 1.05 * (1 - (u - 0.4) / 0.6) ** 2;
      }
    },
  };
}
// O PESO: um bloco de ferro com o anel em cima, no meio do zero (42 × 50 × 42 cm)
export function pesoS10() {
  const M = new Malha(7522);
  M.caixa(-0.21, -0.25, -0.21, 0.21, 0.13, 0.21, { k: 1.25, q: 0.045, liso: 0.35, fundo: true });
  M.caixa(-0.16, 0.12, -0.16, 0.16, 0.2, 0.16, { k: 0.8, q: 0.03, liso: 0.5 });
  M.caixa(-0.045, 0.19, -0.045, 0.045, 0.27, 0.045, { k: 1, q: 0.015, liso: 0.5 });
  return M.geo();
}
// a corrente dele: elos deitados e de pé, de 1 m; a sala mostra só o trecho entre ele e a roldana
export function correnteS10(alto: number) {
  const M = new Malha(7523);
  const n = Math.round(alto / 0.09);
  for (let i = 0; i < n; i++) {
    const y = (i + 0.5) * 0.09;
    const [a, b] = i % 2 ? [0.03, 0.011] : [0.011, 0.03];
    M.caixa(-a, y - 0.052, -b, a, y + 0.052, b, { k: 1.7, q: 0.006, liso: 0.7, fundo: true });
  }
  return M.geo();
}

// ══ A SAÍDA ══ (enquanto a s11 não há) o corredor em folhas, e no fim dele uma pedra lisa com o claro frio em volta
export function saidaS10(kit: Kit, A: ArteS10, S: SalaS10) {
  const { X0 } = S.caixa;
  const z = S.mundo.saida.z;
  const M = new Malha(7524);
  for (const s of [-1, 1]) paredeDeFolhas(M, (a, h, d) => V(X0 - a, h, z + s * (0.95 - d)), 0.5, 3.2, 0, 2.65, { larg: 0.6, alt: 2.4, sai: 0.03 });
  for (let u = 0.5; u < 3.19; ) {
    const t = 3.2 - u < 0.9 ? 3.2 : u + 0.5 + M.r() * 0.5;
    M.ret(u, t, -0.95, 0.95, -0.02, 0.01 + M.r() * 0.04, (a, l, d) => V(X0 - a, 2.65 - d, z + l), { k: 0.8, q: 0.02 });
    u = t;
  }
  M.ret(-0.74, 0.74, 0, 2.4, 0.05, 0.17, (u, h, d) => V(X0 - 3.2 + d, h, z + u), { k: 0.95, q: 0.025 });
  const m = new THREE.ShaderMaterial({
    uniforms: { uDim: fxDim },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vU; uniform float uDim; void main(){ float v = mix(0.4, 0.16, smoothstep(0.1, 0.95, vU.y)); gl_FragColor = vec4(vec3(v, v, v * 1.04) * uDim, 1.0); }',
  });
  const g = new THREE.Group();
  const luz = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.65).rotateY(Math.PI / 2), m));
  luz.position.set(X0 - 3.18, 1.325, z);
  g.add(luz, enfeite(M.malha(A.pecas)));
  kit.group.add(g);
  return g; // (só se desenha com a porta aberta)
}
