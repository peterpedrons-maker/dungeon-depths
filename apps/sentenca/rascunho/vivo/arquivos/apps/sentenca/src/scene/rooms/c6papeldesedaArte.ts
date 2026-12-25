// A ARTE DE «ÚLTIMA CHAMADA» (cap. 6, s12, chave «Papel de Seda»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6papeldeseda.ts; a regra, em ../sedaRegra.js.
//  · AS FOLHAS são a única coisa fina e a única coisa quente da sala: pedra que a luz atravessa. Com fogo atrás, a folha acende por dentro (o miolo mais claro, a beira grossa, fibras);
//    sem fogo atrás, é pedra cinza e lisa, como a outra. Todas iguais: nenhuma diz nada que as outras não digam.
//  · A LUZ É A DOS DOIS FOGOS, na conta: passa pelos vãos entre as folhas, quase nada através delas, e desenha a fila no chão e nas paredes. Riscada uma folha, a luz entra por ali.
//  · O RESTO É QUIETO: um quarto de pedra lisa, gasto onde se fica em pé a olhar.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6, pontosDoQueNaoE, Desfaz } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';
import { cabe, luzDoMural, type Alturas, type Forma } from './c6retratoMural';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(4);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export interface SalaS12 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { x: number; y: number }; saida: { z: number } };
  patamar: { rect: number[]; y: number; degraus: { n: number; fundo: number } };
  fila: { z: number; larg: number; alto: number; grosso: number; nivel: number };
  folhas: { x: number }[];
  braseiros: { e: number[]; f: number[] };
  viga: { y0: number; y1: number; x0: number; x1: number; prof: number; pilar: number };
  nicho: number[];
}

// ══ A LUZ ══
export function comecaS12(S: SalaS12) {
  const U = new Luz6(8);
  // (a escrita alumia pouco: a luz daqui é a do fogo, e a sombra da fila tem de se ler)
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.4 });
  const fogo = { value: [S.braseiros.e, S.braseiros.f].map(([x, z]) => new THREE.Vector4(x, 1.45, z, 0)) }; // (w = quanto arde)
  const ha = { value: new Float32Array(S.folhas.length).fill(1) }; // quanto há de cada folha
  U.mais = { uF12: fogo, uH12: ha };
  const F = S.fila;
  const G = S.viga;
  U.pars = /* glsl */ `
    uniform vec4 uF12[2]; uniform float uH12[${S.folhas.length}];
    // quanto da luz do fogo f chega a P: a fila (as folhas, a viga, os pilares) está no meio
    float fila12(vec3 f, vec3 P){
      float a = f.z - ${n3(F.z)}, b = P.z - ${n3(F.z)};
      if (a * b > 0.0 || abs(b) < 0.3) return 1.0;
      vec3 q = mix(f, P, a / (a - b));
      float p = 0.035 + 0.045 * abs(b / a); // (a chama tem corpo: a sombra desmancha-se ao longe)
      if (q.x < ${n3(G.x0 - 0.1)} || q.x > ${n3(G.x1 + 0.1)}) return 1.0;
      if (q.y > ${n3(G.y0)}) return smoothstep(${n3(G.y1 - 0.1)}, ${n3(G.y1 + 0.3)}, q.y);
      float t = smoothstep(${n3(G.x0 + G.pilar)}, ${n3(G.x0 + G.pilar)} + p, q.x) * smoothstep(${n3(G.x1 - G.pilar)}, ${n3(G.x1 - G.pilar)} - p, q.x);
      float c = 1.0;
      ${S.folhas.map((d, i) => `c *= 1.0 - 0.9 * uH12[${i}] * smoothstep(${n3(F.larg / 2)} + p, ${n3(F.larg / 2)} - p, abs(q.x - ${n3(d.x)}));`).join('\n      ')}
      return t * mix(1.0, c, smoothstep(${n3(F.alto)} + p, ${n3(F.alto)} - p, q.y));
    }
    float fogo12(vec3 P, vec3 N){
      float s = 0.0;
      for (int i = 0; i < 2; i++) {
        if (uF12[i].w < 0.01) continue;
        vec3 l = uF12[i].xyz - P;
        float d2 = dot(l, l), c = dot(N, l) / sqrt(d2);
        if (c < -0.05) continue;
        s += uF12[i].w * (0.3 + 0.7 * max(c, 0.0)) / (1.0 + 0.085 * d2) * fila12(uF12[i].xyz, P);
      }
      return s;
    }`;
  U.extra = 'ex6 += 1.5 * fogo12(P6, N6);';
  const b = { luz: 0, alto: [4.5, 10.5] as [number, number] };
  // (o chão: gasto e liso onde se fica em pé, dos dois lados da fila, e no caminho que dá a volta)
  const gasto = `{
    float ao = abs(P6.z - ${n3(F.z)}), dx = abs(P6.x - ${n3((G.x0 + G.x1) / 2)});
    float g12 = exp(-pow((ao - 1.7) / 0.62, 2.0)) * smoothstep(5.6, 4.2, dx);
    g12 = max(g12, exp(-pow((P6.x - ${n3(G.x0 - 1.5)}) / 0.7, 2.0)) * smoothstep(3.0, 1.8, ao) * 0.8);
    alb6 *= 1.0 + 0.24 * g12 * (0.45 + 0.55 * ru6(P6.xz * 1.9));
    alb6 *= 1.0 - 0.45 * exp(-ao * 5.0) * smoothstep(5.2, 5.0, dx);
  }`;
  return {
    U,
    fogo,
    ha,
    rocha: pedra6(U, { ...b, tom: 0.85, amb: 0.045 }),
    parede: pedra6(U, { ...b, geo: true, tom: 1.0, liso: 0, amb: 0.05, relevo: 0.07 }),
    chao: pedra6(U, { ...b, lajes: [1.9, 1.5], tom: 1.0, amb: 0.045, relevo: 0.06, extra: gasto }),
    pecas: pedra6(U, { ...b, geo: true, amb: 0.055 }),
    degrau: pedra6(U, { ...b, tom: 1.1, amb: 0.05 }),
    nicho: pedra6(U, { ...b, tom: 1.75, amb: 0.085 }), // (fica do lado escuro da sala, e tem de se achar)
    pele: { ...b, tom: 1.05, amb: 0.055 },
    // (`arde` = quanto arde cada fogo; `fora` = o que falta de cada folha, 0 a 1)
    anda(kit: Kit, arde: number[], fora: number[], t: number, dim: number) {
      arde.forEach((k, i) => (fogo.value[i].w = k * dim * (1 + 0.03 * Math.sin(t * 6.1 + i * 2.1) + 0.022 * Math.sin(t * 10.7 + i * 4.7))));
      fora.forEach((k, i) => (ha.value[i] = 1 - k));
      U.anda(kit);
    },
  };
}
export type ArteS12 = ReturnType<typeof comecaS12>;

// ══ AS FOLHAS ══ uma placa de 8 cm de beira lascada; a mesma malha dos dois lados (de cada vez só se vê um)
export function folhaS12(kit: Kit, A: ArteS12, S: SalaS12, i: number) {
  const F = S.fila;
  const [w, h, g] = [F.larg, F.alto, F.grosso];
  const x = S.folhas[i].x;
  const D = new Desfaz(w, h);
  const geo = placa(w, h, g, 7800 + i);
  const p = geo.attributes.position as THREE.BufferAttribute;
  geo.setAttribute('aQ', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, k) => [p.getX(k) + w / 2, p.getY(k) + h / 2]).flat(), 2));
  const mat = pedra6(A.U, { luz: 0, amb: 0.06, liso: 0.8, lisa: true, relevo: 0.04, desfaz: D, tom: 1.12 });
  // por trás, a luz: o miolo, onde se talhou, é o mais fino; a beira e o pé, mais grossos; e umas fibras, como no papel de seda. A cor anda pelos tons do fogo da paleta, do escuro ao
  // claro, sem passar pelo vermelho
  const LUZ = /* glsl */ `
    {
      float f12 = max(uF12[0].w, uF12[1].w);
      vec2 q12 = P6.xy - vec2(${n3(x)}, 0.0);
      vec2 dq = q12 - vec2(0.0, ${n3(F.nivel)});
      bool cara = abs(N6.z) > 0.5;
      vec4 F12 = N6.z < 0.0 ? uF12[1] : uF12[0];
      if (!cara) F12 = uF12[0].w > uF12[1].w ? uF12[0] : uF12[1];
      // a escrita também alumia um pouco a folha dela (sem fogo atrás)
      float fb = pow(1.0 - abs(2.0 * ru6(vec2(q12.x * 1.9 + 0.8 * q12.y, q12.y * 2.6 - 0.6 * q12.x) + ${n3(i * 4.7)}) - 1.0), 10.0);
      float lg = length(dq);
      float mb = smoothstep(0.42, 0.78, lg); // (no miolo, onde está o talho, ela é lisa)
      float nb = ru6(q12 * vec2(1.7, 1.3) + ${n3(i * 7.3)}) * 0.55 + ru6(q12 * vec2(5.0, 3.4) + ${n3(i * 3.1 + 5)}) * 0.45;
      v6 *= 0.7 * (0.92 + 1.3 * (nb - 0.5) * (0.3 + 0.7 * mb) - 0.5 * fb * mb + 0.12 * (ru6(q12 * vec2(34.0, 21.0)) - 0.5));
      v6 += 0.045 * exp(-dot(dq, dq) * 3.2) * uDimA * f12;
      vec3 cor12 = v6 * uTin;
      if (F12.w > 0.01) {
        float r2 = dot(P6.xy - F12.xy, P6.xy - F12.xy);
        float g = 0.2 + 0.74 / (1.0 + 0.2 * r2);
        float nuvem = ru6(q12 * vec2(1.7, 1.3) + ${n3(i * 7.3)}) * 0.6 + ru6(q12 * vec2(4.6, 3.1) + ${n3(i * 3.1 + 5)}) * 0.4;
        float fio = pow(1.0 - abs(2.0 * ru6(vec2(q12.x * 1.6 + 0.9 * q12.y, q12.y * 2.4 - 0.7 * q12.x) + ${n3(i * 11.7)}) - 1.0), 9.0);
        float fio2 = pow(1.0 - abs(2.0 * ru6(vec2(q12.x * 2.3 - 1.3 * q12.y, q12.y * 1.7 + q12.x) + ${n3(i * 5.9 + 30)}) - 1.0), 12.0);
        float miolo = smoothstep(1.05, 0.3, length(dq * vec2(1.0, 0.86)));
        float ent = min(min(${n3(w / 2)} - abs(q12.x), ${n3(h)} - q12.y), q12.y * 0.7);
        g *= 0.8 + 0.2 * miolo + 0.5 * (nuvem - 0.5) * (1.0 - 0.6 * miolo) - 0.26 * max(fio, fio2) * (1.0 - 0.6 * miolo);
        g += (ru6(q12 * vec2(34.0, 21.0)) - 0.5) * 0.09 + (ru6(q12 * 71.0) - 0.5) * 0.07; // (o grão)
        g *= mix(0.3, 1.0, smoothstep(-0.02, 0.2, ent + 0.05 * (ru6(q12 * 7.0) - 0.5)));
        if (!cara) g = 0.5 * g + 0.16;
        g *= F12.w;
        // (os degraus da paleta: a pedra no escuro, o castanho e o dourado do fogo)
        vec3 c0 = vec3(0.0130, 0.0130, 0.0160), c1 = vec3(0.1441, 0.0685, 0.0103), c2 = vec3(0.3916, 0.1946, 0.0212), c3 = vec3(0.6584, 0.4125, 0.0762);
        vec3 cg = g < 0.42 ? mix(c0, c1, smoothstep(0.06, 0.42, g)) : g < 0.82 ? mix(c1, c2, (g - 0.42) / 0.4) : mix(c2, c3, clamp((g - 0.82) / 0.5, 0.0, 0.5));
        cor12 = mix(cor12, cg, smoothstep(0.0, 0.25, F12.w));
      }
      outgoingLight = cor12 + frente6 * uDimA * 0.8;
    }`;
  const [antes, chave] = [mat.onBeforeCompile.bind(mat), mat.customProgramCacheKey.bind(mat)];
  mat.onBeforeCompile = (sh, r) => {
    antes(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('outgoingLight = v6 * uTin;', LUZ);
  };
  mat.customProgramCacheKey = () => `${chave()}|folha12|${i}`;
  const pedra = new THREE.Mesh(geo, mat);
  pedra.position.set(x, h / 2, F.z);
  pedra.userData.noPlan = true;
  const resto = enfeite(new THREE.Mesh(geo, mat));
  resto.position.copy(pedra.position);
  resto.visible = false;
  const pg = new THREE.PlaneGeometry(w, h);
  pg.setAttribute('aQ', new THREE.Float32BufferAttribute([0, h, w, h, 0, 0, w, 0], 2));
  pg.setAttribute('aS', new THREE.Float32BufferAttribute([w, h, w, h, w, h, w, h], 2));
  const pontos = pontosDoQueNaoE(D, pg, { passo: 0.1, alto: 5 });
  pontos.position.copy(pedra.position);
  void kit;
  return {
    pedra,
    some: [resto, pontos] as THREE.Object3D[],
    D,
    risca(on: boolean, onde?: THREE.Vector3) {
      D.risca(on, on ? (onde ? [onde.x - x + w / 2, onde.y] : [w / 2, F.nivel]) : undefined);
      resto.visible = on;
    },
    anda(dt: number) {
      if (D.anda(dt) && D.aberta) resto.visible = false;
    },
  };
}
// a placa: duas faces de contorno quebrado (nunca fora da caixa dela), e a beira entre elas
function placa(w: number, h: number, g: number, seed: number) {
  const M = new Malha(seed);
  const r = M.r;
  const c: [number, number][] = [];
  const lado = (a: [number, number], b: [number, number], n: number) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(dx, dy);
    for (let k = 0; k < n; k++) {
      const t = k ? (k + (r() - 0.5) * 0.7) / n : 0;
      const e = k ? r() * r() * 0.032 : 0.012 + r() * 0.03; // (para dentro)
      c.push([a[0] + dx * t - (dy / L) * e + (k ? 0 : (dx / L) * e), a[1] + dy * t + (dx / L) * e + (k ? 0 : (dy / L) * e)]);
    }
  };
  const [x, y] = [w / 2, h / 2];
  lado([-x, -y], [x, -y], 3);
  lado([x, -y], [x, y], 11);
  lado([x, y], [-x, y], 8);
  lado([-x, y], [-x, -y], 11);
  const pos: number[] = [];
  const nor: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3) => {
    const vira = b.clone().sub(a).cross(d.clone().sub(a)).dot(n) < 0;
    for (const q of vira ? [a, d, b] : [a, b, d]) (pos.push(q.x, q.y, q.z), nor.push(n.x, n.y, n.z));
  };
  const pt = (q: [number, number], z: number, k = 1) => V(q[0] * k, q[1] * k, z);
  for (let i = 0; i < c.length; i++) {
    const [p, q] = [c[i], c[(i + 1) % c.length]];
    const fora = V(q[1] - p[1], p[0] - q[0], 0).normalize();
    for (const s of [-1, 1]) {
      tri(V(0, 0, (s * g) / 2), pt(p, (s * g) / 2, 0.988), pt(q, (s * g) / 2, 0.988), V(0, 0, s));
      const n = fora.clone().add(V(0, 0, s)).normalize();
      tri(pt(p, (s * g) / 2, 0.988), pt(q, (s * g) / 2, 0.988), pt(q, s * g * 0.3), n);
      tri(pt(p, (s * g) / 2, 0.988), pt(q, s * g * 0.3), pt(p, s * g * 0.3), n);
    }
    tri(pt(p, -g * 0.3), pt(q, -g * 0.3), pt(q, g * 0.3), fora);
    tri(pt(p, -g * 0.3), pt(q, g * 0.3), pt(p, g * 0.3), fora);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  return geo;
}

// ══ A SALA ══ (depois do `kit.bake()`)
export function caixaS12(kit: Kit, A: ArteS12, S: SalaS12) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const PY = S.patamar.y;
  const M = new Malha(7820);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const [xe, zs] = [S.mundo.entrada.x, S.mundo.saida.z];
  const [nx, ny] = S.nicho;
  // (folhas largas e lisas: a sombra da fila tem de se ler nelas)
  const o = { larg: 1.35, alt: 4.2, sai: 0.03 };
  paredeDeFolhas(M, norte, X0, X1, 0, H, { ...o, tem: fora6([[xe - 1.75, 0, xe + 1.75, PY + 4.9]]) });
  paredeDeFolhas(M, sul, X0, X1, 0, H, { ...o, tem: fora6([[nx - 0.55, ny - 0.6, nx + 0.55, ny + 0.6], [nx - 1.3, 2.15, nx + 1.3, 2.85]]) });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, o);
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H, { ...o, tem: fora6([[zs - 2.2, 0, zs + 2.2, 4.7]]) });
  // o teto: lajes de parede a parede
  for (let z = Z0; z < Z1 - 0.01; ) {
    const e = Z1 - z < 2 ? Z1 : z + 1.3 + M.r() * 0.8;
    for (let x = X0; x < X1 - 0.01; ) {
      const g = X1 - x < 4 ? X1 : x + 2.4 + M.r() * 2;
      M.ret(x, g, z, e, 0, 0.03 + M.r() * 0.08, (a, l, d) => V(a, H - d, l), { k: 0.8 + M.r() * 0.2, q: 0.03 });
      x = g;
    }
    z = e;
  }
  kit.group.add(M.malha(A.parede));

  const P = new Malha(7821);
  // ── o patamar ── lajes por cima, pedras em volta, a mureta e os degraus de focinho gasto
  const fiada = (a0: number, a1: number, h0: number, h1: number, d: number, em: Em, k: number, larg = 0.8) => {
    for (let u = a0; u < a1 - 0.01; ) {
      const t = a1 - u < larg * 1.3 ? a1 : u + larg * (0.7 + P.r() * 0.6);
      P.ret(u, t, h0, h1, -0.02, d + P.r() * 0.012, em, { k: k * (0.92 + P.r() * 0.18), q: 0.022 });
      u = t;
    }
  };
  const MU = 0.15; // (a grossura da mureta)
  for (const [z0, z1] of [[pz0, pz0 + 0.9], [pz0 + 0.9, pz1]]) fiada(px0 + MU, px1 - MU, z0, z1, 0.004, (a, l, d) => V(a, PY + d, l), 1.02, 1.0);
  const TOPO = PY + 0.9;
  for (const s of [-1, 1]) {
    const xf = s < 0 ? px0 : px1;
    const em: Em = (a, h, d) => V(xf + s * d, h, a);
    fiada(pz0, pz1, 0, PY * 0.5, 0.0, em, 0.8);
    fiada(pz0, pz1, PY * 0.5, PY, 0.0, em, 0.86);
    const x0 = s < 0 ? px0 : px1 - MU;
    for (const [a, b] of [[pz0, pz0 + 0.95], [pz0 + 0.95, pz1]]) P.caixa(x0, PY, a + 0.004, x0 + MU, TOPO - 0.09, b - 0.004, { k: 0.95 + P.r() * 0.12, q: 0.02 });
    P.caixa(x0 - 0.012, TOPO - 0.09, pz0, x0 + MU + 0.012, TOPO, pz1 + 0.012, { k: 1.2, q: 0.025, fundo: true });
  }
  const { n, fundo } = S.patamar.degraus;
  fiada(px0, px1, 0, PY, 0.0, (a, h, d) => V(a, h, pz1 + d), 0.85);
  for (let k = 0; k < n; k++) {
    const y = PY * (1 - (k + 1) / (n + 1));
    const z = pz1 + k * fundo;
    for (let u = px0; u < px1 - 0.01; ) {
      const t = px1 - u < 1.3 ? px1 : u + 0.9 + P.r() * 0.5;
      P.caixa(u + 0.003, 0, z - 0.02, t - 0.003, y + 0.006, z + fundo + 0.008, { k: 1.05 + P.r() * 0.14, q: 0.024 });
      u = t;
    }
  }
  // ── a viga e os dois pilares ── três pedras compridas em cima de dois pés; a cornija, um fio só
  const G = S.viga;
  const [vz0, vz1] = [S.fila.z - G.prof / 2, S.fila.z + G.prof / 2];
  const juntas = [G.x0, G.x0 + 2.35, G.x1 - 2.35, G.x1];
  for (let i = 0; i < 3; i++) P.caixa(juntas[i] + 0.004, G.y0 + 0.004, vz0 + 0.02, juntas[i + 1] - 0.004, G.y1 - 0.14, vz1 - 0.02, { k: 0.92 + P.r() * 0.1, q: 0.03, fundo: true, liso: 0.35 });
  for (let u = G.x0; u < G.x1 - 0.01; ) {
    const t = G.x1 - u < 2.4 ? G.x1 : u + 1.5 + P.r() * 0.8;
    P.caixa(u + 0.003, G.y1 - 0.15, vz0 - 0.02, t - 0.003, G.y1, vz1 + 0.02, { k: 1.08 + P.r() * 0.1, q: 0.028, fundo: true });
    u = t;
  }
  for (const x of [G.x0, G.x1 - G.pilar]) {
    let y = 0;
    for (const t of [0.3, 1.25, 2.2, G.y0]) {
      const f = y === 0 ? 0 : 0.018;
      P.caixa(x + f, y, vz0 + f, x + G.pilar - f, t - 0.004, vz1 - f, { k: (y === 0 ? 0.8 : 1) * (0.92 + P.r() * 0.14), q: 0.024, liso: 0.3 });
      y = t;
    }
  }
  // o rego em que a fila assenta: um dedo de pedra de cada lado, de pilar a pilar
  for (const s of [-1, 1])
    for (let u = G.x0 + G.pilar; u < G.x1 - G.pilar - 0.01; ) {
      const t = G.x1 - G.pilar - u < 1.8 ? G.x1 - G.pilar : u + 1.1 + P.r() * 0.7;
      const z = S.fila.z + s * 0.09;
      P.caixa(u + 0.003, 0, Math.min(z, z + s * 0.1), t - 0.003, 0.022, Math.max(z, z + s * 0.1), { k: 1.15 + P.r() * 0.12, q: 0.01 });
      u = t;
    }
  lascas(P, norte, 5.7, 3, 7822, { alt: 0.8, k: 0.95 });
  lascas(P, sul, 2.6, 3, 7823, { alt: 0.7, k: 0.95 });
  kit.group.add(enfeite(P.malha(A.pecas)));
  // o pó que a luz apanha, rente à fila, dos dois lados
  const r = P.r;
  const g = enfeite(graos(Array.from({ length: 34 }, () => V(1.4 + (r() - 0.5) * 9, 0.6 + r() * 3.6, S.fila.z + (r() - 0.5) * 6)), 0xe8e6de, 0.55));
  kit.group.add(g);
}

// ══ AS FIGURAS DA VIGA ══ em relevo raso, uma de cada lado: UMA SALA com CINCO LIVROS (a da entrada); UM DADO entre DUAS MESAS (a do fundo). A mesma conta de alturas do mural da s5
const PPM = 150;
const [FL, FH] = [5.6, 1.42];
interface Peca {
  f: Forma;
  tom: number;
  vao?: boolean;
}
const ret = (x0: number, y0: number, x1: number, y1: number, z: number, q = 0.02): Forma => cabe((x, y) => {
  const d = Math.min(x - x0, x1 - x, y - y0, y1 - y);
  return d < 0 ? -1 : z * (0.45 + 0.55 * Math.sqrt(cl(d / q)));
}, x0, y0, x1, y1);
const [CORTE, VAO, CAMPO, CLARO] = [0.46, 0.035, 0.12, 1];
const PISO = 0.12;

// UM LIVRO ABERTO, de pé, virado para quem olha: as duas folhas que descem para a lombada, a capa que sobra em volta, e três riscos em cada uma (de longe, só o claro)
const livro = (cx: number, y0: number): Peca[] => {
  const [W, A0] = [0.29, 0.52];
  // (as folhas sobem da lombada, fazem barriga e tornam a descer: é a beira de cima que diz livro)
  const sobe = (a: number) => 0.085 * Math.sin(Math.pow(cl(a / W), 0.62) * 2.35);
  const dentro = (a: number, h: number, e: number) => a < W + e && h > sobe(a) - e * 0.8 && h < A0 - 0.06 + sobe(a) + e * 0.5;
  const linha = (a: number, h: number) => a > W * 0.24 && a < W * 0.84 && [0.13, 0.235, 0.34].some((v) => Math.abs(h - sobe(a) - v) < 0.013);
  const q = [cx - W - 0.04, y0 - 0.03, cx + W + 0.04, y0 + A0 + 0.08] as const;
  return [
    { f: cabe((x, y) => (dentro(Math.abs(x - cx), y - y0, 0.032) ? 0.022 : -1), ...q), tom: 0.36 },
    { f: cabe((x, y) => {
      const [a, h] = [Math.abs(x - cx), y - y0];
      return a < 0.009 || !dentro(a, h, 0) ? -1 : 0.032 + 0.4 * sobe(a);
    }, ...q), tom: CLARO },
    { f: cabe((x, y) => (linha(Math.abs(x - cx), y - y0) ? 0.034 + 0.4 * sobe(Math.abs(x - cx)) : -1), ...q), tom: 0.44 },
  ];
};
// A SALA, em corte: o chão, as duas paredes, o teto; o vão da porta, ao fundo, num canto
const [SX0, SX1, SY1] = [0.3, 5.3, 1.3];
const PORTA = 4.72;
const naSala = (x: number, y: number) => x > SX0 + 0.13 && x < SX1 - 0.13 && y > PISO && y < SY1 - 0.13;
const arco = (x: number, y: number, e: number) => {
  const [a, h] = [Math.abs(x - PORTA), y - PISO];
  return h < 0.56 ? 0.21 + e - a : 0.21 + e - Math.hypot(a, h - 0.56);
};
const SALA_: Peca[] = [
  { f: cabe((x, y) => (naSala(x, y) ? 0.004 : -1), SX0, 0, SX1, SY1), tom: VAO, vao: true },
  { f: cabe((x, y) => {
    if (naSala(x, y) || x < SX0 || x > SX1 || y > SY1) return -1;
    const d = Math.min(x - SX0, SX1 - x, SY1 - y, y + 0.02);
    const i = Math.max(SX0 + 0.13 - x, x - SX1 + 0.13, PISO - y, y - SY1 + 0.13);
    return 0.03 + 0.03 * Math.sqrt(cl(Math.min(d, i) / 0.018));
  }, SX0, 0, SX1, SY1), tom: CORTE },
  { f: cabe((x, y) => (y < PISO || arco(x, y, 0.07) < 0 || arco(x, y, 0) > 0 ? -1 : 0.03), PORTA - 0.32, PISO, PORTA + 0.32, 1.1), tom: 0.3 },
  ...[0.86, 1.62, 2.38, 3.14, 3.9].flatMap((x) => livro(x, PISO + 0.045)),
];
// UMA MESA, de frente: o tampo grosso, a cinta, duas pernas que afinam
const mesa = (cx: number): Peca[] => [
  ...[-1, 1].map((s): Peca => ({ f: cabe((x, y) => {
    const u = s * (x - cx);
    const t = (y - PISO) / 0.8;
    const [a, b] = [0.56 + 0.03 * (1 - t), 0.7];
    if (t < 0 || t > 1 || u < a || u > b) return -1;
    return 0.028 + 0.03 * Math.sqrt(cl(Math.min(u - a, b - u) / 0.03));
  }, cx - 0.75, PISO, cx + 0.75, PISO + 0.8), tom: 0.94 })),
  { f: ret(cx - 0.6, PISO + 0.68, cx + 0.6, PISO + 0.82, 0.036), tom: 0.6 },
  { f: ret(cx - 0.84, PISO + 0.8, cx + 0.84, PISO + 0.96, 0.075, 0.03), tom: CLARO },
];
// O DADO, pousado no chão entre as duas: a face de um ponto de frente; o tampo e o lado, lisos
const dado = (cx: number): Peca[] => {
  const [a, d] = [0.46, 0.15];
  const x0 = cx - (a + d) / 2;
  const [y0, y1] = [PISO, PISO + a];
  return [
    { f: cabe((x, y) => (y < y1 || y > y1 + d * 0.8 || x < x0 + (y - y1) / 0.8 || x > x0 + a + (y - y1) / 0.8 ? -1 : 0.052), x0, y1, x0 + a + d, y1 + d), tom: CLARO },
    { f: cabe((x, y) => (x < x0 + a || x > x0 + a + d || y < y0 + (x - x0 - a) * 0.8 || y > y1 + (x - x0 - a) * 0.8 ? -1 : 0.045), x0 + a, y0, x0 + a + d, y1 + d), tom: 0.4 },
    { f: ret(x0, y0, x0 + a, y1, 0.07, 0.05), tom: 0.86 },
    { f: cabe((x, y) => (Math.hypot(x - x0 - a / 2, y - y0 - a / 2) < 0.068 ? 0.0705 : -1), x0, y0, x0 + a, y1), tom: 0.03 },
  ];
};
const MESAS: Peca[] = [
  { f: ret(SX0, 0, SX1, PISO, 0.06), tom: CORTE },
  ...mesa(1.35), ...mesa(4.25), ...dado(2.8),
];

export function figurasS12(kit: Kit, A: ArteS12, S: SalaS12) {
  const G = S.viga;
  const cx = (G.x0 + G.x1) / 2;
  const y0 = G.y0 + 0.07;
  const [w, h] = [Math.round(FL * PPM), Math.round(FH * PPM)];
  return ([['e', SALA_, -1], ['f', MESAS, 1]] as const).map(([lado, pecas, s]) => {
    const R: Alturas = { w, h, ppm: PPM, a0: 0, h0: 0, z: new Float32Array(w * h).fill(0.006), tom: new Float32Array(w * h).fill(CAMPO) };
    const marca = new Uint8Array(w * h);
    for (const { f, tom, vao } of pecas) {
      const [a0, b0, a1, b1] = f.ate!;
      for (let j = Math.max(0, Math.floor(b0 * PPM)); j < Math.min(h, b1 * PPM + 1); j++)
        for (let i = Math.max(0, Math.floor(a0 * PPM)); i < Math.min(w, a1 * PPM + 1); i++) {
          const z = f((i + 0.5) / PPM, (j + 0.5) / PPM);
          const q = j * w + i;
          if (z < 0 || (!vao && marca[q] && z <= R.z[q])) continue;
          (R.z[q] = z), (R.tom[q] = tom);
          marca[q] = 1;
        }
    }
    const t = new THREE.DataTexture(luzDoMural(R, [FL / 2, 1000], 0.95), w, h, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    // (a luz do relevo é a mesma com fogo e sem ele: conta-se sempre, dos dois lados; o fogo só a aquece um pouco)
    const mat = pedra6(A.U, { luz: 0, liso: 1, lisa: true, amb: 0.09, alto: [60, 80], extra: /* glsl */ `
      if (abs(vG6.z) > 0.5) {
        vec4 mu = texture2D(uMu, vec2(${s < 0 ? `${n3(cx + FL / 2)} - P6.x` : `P6.x - ${n3(cx - FL / 2)}`}, P6.y - ${n3(y0)}) / vec2(${n3(FL)}, ${n3(FH)}));
        vec2 n9 = (mu.rg * 255.0 - 127.5) / 127.0;
        vec3 l9 = vec3(n9, sqrt(max(0.04, 1.0 - dot(n9, n9))));
        alb6 = 0.62 * mu.b * 1.25 * mu.a * (0.86 + 0.2 * t6.r);
        float fr = max(dot(l9, normalize(vec3(0.14, 0.62, 0.7))), 0.0);
        ex6 = 0.42 * ex6 + 0.2 + 1.05 * fr * fr;
      }` });
    const [antes, chave] = [mat.onBeforeCompile.bind(mat), mat.customProgramCacheKey.bind(mat)];
    mat.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.uniforms.uMu = { value: t };
      sh.fragmentShader = `uniform sampler2D uMu;\n${sh.fragmentShader}`;
    };
    mat.customProgramCacheKey = () => `${chave()}|viga12|${lado}`;
    const m = enfeite(new THREE.Mesh(new THREE.BoxGeometry(FL, FH, 0.05), mat));
    m.position.set(cx, y0 + FH / 2, S.fila.z + s * (G.prof / 2 + 0.012));
    kit.group.add(m);
    kit.surfaces.push(m);
    return { m, lado };
  });
}
