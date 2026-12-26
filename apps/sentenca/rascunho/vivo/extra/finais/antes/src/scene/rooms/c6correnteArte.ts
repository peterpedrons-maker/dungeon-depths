// A ARTE DE «HORÁRIO DE VISITA» (cap. 6, s6, chave «Corrente de Ar»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6corrente.ts; a regra da gente, em
// ../visitaRegra.js.
//  · CADA UM É UMA LUZ. Quem espera acende o pedaço de chão à frente dos pés e a pedra em que pôs a mão; e essa luz não passa pela pedra. Por isso, de qualquer lugar da
//    sala, quem está do lado de cá se vê inteiro, com o chão dele aceso; quem está do lado de lá é só um vulto, mais apagado quanto mais pedra houver no meio.
//  · A MÃO NA PEDRA, de um lado e do outro: é uma sala de visitas. Quando a pedra não é, a mão que estava nela encontra a outra.
//  · O CHÃO GASTO: três trilhas, polidas de tanto passo, com as covas de quem esperou. Vão até a parede e atravessam as lâminas: elas chegaram depois.
import * as THREE from 'three';
import { fxDim } from '../fx';
import type { EcoPose } from '../ecos';
import type { Kit } from '../kit';
import type { Visita } from '../visitaRegra';
import { enfeite, fora6, lascas, Luz6, paredeDeFolhas, pedra6 } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(3);

export interface SalaS6 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  planta: { teto: number };
  mundo: { entrada: { z: number; y: number }; saida: { x: number } };
  patamar: { rect: number[]; y: number; degraus: { zLow: number; n: number } };
  laminas: { id: string; eixo: string; c: number; de: number; ate: number }[];
  batentes: number[][];
  planos: Record<string, number>;
  faixas: { x: number; laminas: string[] }[];
  avesso: { caixa: number[]; banco: number[]; senta: number[]; nicho: number[] };
}

export function comecaS6(S: SalaS6) {
  const U = new Luz6(14);
  // (aqui a escrita brilha um pouco menos que nas outras salas: numa pedra clara, a gente sumia)
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.7 });
  const uEc = { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }; // cada um: x, z, e de onde até onde a luz dele vai (z): as pedras em volta
  const uEf = { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }; // para onde olha (z), a força
  U.mais = { uEc, uEf };
  U.pars = ' uniform vec4 uEc[6]; uniform vec4 uEf[6];';
  const [sx, sz] = S.avesso.senta;
  const cv = S.laminas[0].c;
  U.extra = /* glsl */ `
    if (P6.x > ${n3(cv)}) for (int i = 0; i < 6; i++) {
      vec4 e = uEc[i];
      if (P6.z < e.z || P6.z > e.w) continue;
      vec3 l = vec3(e.x, 1.2, e.y + uEf[i].x * 0.2) - P6;
      if (N6.y > 0.5) {
        // (no chão: uma mancha comprida, que começa nos pés e vai para onde ele olha)
        vec2 q = vec2(P6.x - e.x, (P6.z - e.y) * uEf[i].x);
        q.y -= 0.24; q.y *= q.y > 0.0 ? 0.92 : 1.75;
        ex6 += uEf[i].y * 2.5 * exp(-dot(q, q) * 3.0);
      } else {
        float d = max(length(l), 0.1);
        ex6 += uEf[i].y * 1.35 * exp(-d * 1.9) * (0.25 + 0.75 * max(dot(N6, l / d), 0.0)) * (P6.y < 2.6 ? 1.0 : exp(-(P6.y - 2.6)));
      }
    }
    else if (P6.z > ${n3(S.avesso.caixa[5] - 0.05)}) {
      // o que não anda: a luz dele enche o canto, e passa por cima da pedra baixa
      vec3 l = vec3(${n3(sx)}, 1.0, ${n3(sz - 0.3)}) - P6;
      float d = max(length(l), 0.15);
      ex6 += 1.25 * exp(-d * 0.95) * (0.3 + 0.7 * max(dot(N6, l / d), 0.0));
    }`;
  // as três trilhas, e as covas de quem esperou diante de cada pedra (dos dois lados: a trilha não diz de qual)
  const trilhas = S.faixas.map((f) => {
    const covas = f.laminas.flatMap((id) => [-0.55, 0.55].map((s) => `g6 = max(g6, 1.0 - smoothstep(0.2, 0.42, length((P6.xz - vec2(${n3(f.x)}, ${n3(S.planos[id] + s)})) * vec2(0.8, 1.15)) + 0.12 * (ru6(P6.xz * 5.0) - 0.5)));`)).join(' ');
    return `{ float t = abs(P6.x - (${n3(f.x)}) - 0.12 * (ru6(vec2(P6.z * 0.35, ${n3(f.x)})) - 0.5)); g6 = max(g6, 0.62 * (1.0 - smoothstep(0.16, 0.5, t + 0.16 * (ru6(P6.xz * 2.3) - 0.5))) * smoothstep(${n3(S.caixa.Z0 + 0.3)}, ${n3(S.caixa.Z0 + 0.9)}, P6.z) * smoothstep(${n3(S.caixa.Z1 - 0.3)}, ${n3(S.caixa.Z1 - 0.9)}, P6.z)); ${covas} }`;
  }).join('\n');
  const GASTO = /* glsl */ `{ float g6 = 0.0; ${trilhas} alb6 = mix(alb6, 0.29 * uTom * 1.6, g6 * 0.8); ex6 += 0.075 * g6; }`;
  return {
    U,
    uEc,
    uEf,
    rocha: pedra6(U, { tom: 0.8 }),
    parede: pedra6(U, { geo: true, alto: [4, 9.5], veios: { v: new THREE.Vector2(0.4, 4.2), k: 0.4, raro: 0.55 } }),
    chao: pedra6(U, { chao: true, lajes: [1.5, 0.95], tom: 0.88, amb: 0.05, extra: GASTO }),
    degrau: pedra6(U, { tom: 1.2, amb: 0.08 }),
    piso: pedra6(U, { lajes: [1.1, 0.9], tom: 1, amb: 0.07 }),
    pecas: pedra6(U, { geo: true, amb: 0.075 }),
    baixa: pedra6(U, { tom: 0.82, veios: { v: new THREE.Vector2(0.75, 2.2), k: 1 } }),
    anda(kit: Kit) {
      U.anda(kit);
    },
  };
}
export type ArteS6 = ReturnType<typeof comecaS6>;

// ══ A SALA ══ (depois do `kit.bake()`)
export function caixaS6(kit: Kit, A: ArteS6, S: SalaS6) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const H = S.planta.teto;
  const [px0, pz0, px1, pz1] = S.patamar.rect;
  const M = new Malha(6900);
  const norte: Em = (a, h, d) => V(a, h, Z0 + d);
  const sul: Em = (a, h, d) => V(a, h, Z1 - d);
  const leste: Em = (a, h, d) => V(X1 - d, h, a);
  const oeste: Em = (a, h, d) => V(X0 + d, h, a);
  const cv = S.laminas[0].c;
  const [xs, ze, ye] = [S.mundo.saida.x, S.mundo.entrada.z, S.mundo.entrada.y];
  const [, nh, nz] = S.avesso.nicho;
  paredeDeFolhas(M, norte, X0, cv - 0.09, 0, H, { larg: 0.8, alt: 3.2 });
  paredeDeFolhas(M, norte, cv + 0.09, X1, 0, H, { alt: 3.4 });
  paredeDeFolhas(M, sul, cv + 0.09, X1, 0, H, { alt: 3.2, tem: fora6([[xs - 1.75, 0, xs + 1.75, 5.2]]) });
  paredeDeFolhas(M, sul, X0, cv - 0.09, 0, H, { larg: 0.7, alt: 3.2, sai: 0.03 });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, { alt: 3.4 });
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H, { larg: 0.8, alt: 2.8, tem: fora6([[ze - 1.75, 0, ze + 1.75, ye + 5.2], [nz - 0.55, nh - 0.55, nz + 0.55, nh + 0.75]]) });
  // no teto, as folhas que não chegaram embaixo, no sentido das de baixo
  const r = M.r;
  for (let k = 0; k < 18; k++) {
    const [x, z] = [cv + 1.2 + r() * (X1 - cv - 2), Z0 + 0.7 + r() * (Z1 - Z0 - 1.4)];
    const [w, h] = [0.9 + r() * 1.9, 0.5 + r() * r() * 2.4];
    const q = r() * 0.4;
    M.bloco([[-w / 2 + 0.15, H - h + q], [w / 2 - 0.1, H - h - q * 0.4], [w / 2, H + 0.1], [-w / 2, H + 0.1]], 0, 0.09, (a, hh, d) => V(x + a, hh, z + d), { k: 0.9, costas: true });
  }
  lascas(M, leste, -3.4, 4, 6901, { alt: 1.2 });
  lascas(M, sul, 4.2, 3, 6902, { alt: 0.9 });
  kit.group.add(M.malha(A.parede));

  const D = new Malha(6903);
  // os dois batentes: pilares inteiros, de uma pedra por trecho, do chão ao teto
  for (const [x0, z0, x1, z1] of S.batentes) for (let y = 0; y < H - 0.01; ) {
    const h = H - y < 2.4 ? H - y : 1.3 + D.r() * 0.8;
    D.caixa(x0 - 0.012, y + 0.004, z0 - 0.012, x1 + 0.012, y + h - 0.004, z1 + 0.012, { k: 1.05 + D.r() * 0.18, q: 0.025 });
    y += h;
  }
  // o patamar: a beira em pedras gastas, e a face dele
  for (const [em, a, b] of [[(a: number, h: number, d: number) => V(px1 - 0.34 + d, h, a), pz0, pz1], [(a: number, h: number, d: number) => V(a, h, pz0 + 0.34 - d), px0, px1 + 0.012]] as [Em, number, number][])
    for (let u = a; u < b - 0.01; ) {
      const w = b - u < 1.5 ? b - u : 0.7 + D.r() * 0.6;
      D.ret(u, u + w, S.patamar.y - 0.17, S.patamar.y + 0.012, 0, 0.375, em, { k: 1.15 + D.r() * 0.15, q: 0.03 });
      for (const [h0, h1] of [[0, 0.62], [0.62, 1.2], [1.2, S.patamar.y - 0.18]]) D.ret(u, u + w, h0, h1, 0.3, 0.35, em, { k: 0.85 + D.r() * 0.2, q: 0.02 });
      u += w;
    }
  // o banco de quem ficou: uma laje gasta no meio, em dois calços
  const [b0, b1, b2, b3] = S.avesso.banco;
  D.caixa(b0 - 0.02, 0.32, b1 - 0.03, b2 + 0.02, 0.452, b3, { k: 1.25, q: 0.035, liso: 0.4 });
  for (const x of [b0 + 0.04, b2 - 0.2]) D.caixa(x, 0, b1 + 0.06, x + 0.16, 0.33, b3, { k: 0.9, q: 0.02 });
  kit.group.add(enfeite(D.malha(A.pecas)));
}

// a soleira de cima da pedra baixa: um remate quebrado, de quem a cortou à altura de um homem
export function remateS6(kit: Kit, A: ArteS6, S: SalaS6) {
  const [x0, , z0, x1, h, z1] = S.avesso.caixa;
  const M = new Malha(6905);
  for (let x = x0; x < x1 - 0.01; ) {
    const w = x1 - x < 0.7 ? x1 - x : 0.3 + M.r() * 0.45;
    const t = 0.02 + M.r() * 0.05;
    M.caixa(x + 0.003, h - 0.05, z0 - 0.004, x + w - 0.003, h + t, z1 + 0.004, { k: 1.15 + M.r() * 0.2, q: 0.018 });
    x += w;
  }
  kit.group.add(enfeite(M.malha(A.pecas)));
}

// ══ A SAÍDA ══ o corredor em folhas; e, enquanto não houver sala depois, uma pedra lisa encostada no fim, com um claro frio em volta
export function saidaS6(kit: Kit, A: ArteS6, S: SalaS6, fecha: boolean) {
  const { Z1 } = S.caixa;
  const x = S.mundo.saida.x;
  const M = new Malha(6906);
  for (const s of [-1, 1]) paredeDeFolhas(M, (a, h, d) => V(x + s * (0.95 - d), h, Z1 + a), 0.5, 3.2, 0, 2.65, { larg: 0.6, alt: 2.4, sai: 0.03 });
  for (let u = 0.5; u < 3.19; ) {
    const t = 3.2 - u < 0.9 ? 3.2 : u + 0.5 + M.r() * 0.5;
    M.ret(u, t, -0.95, 0.95, -0.02, 0.01 + M.r() * 0.04, (a, l, d) => V(x + l, 2.65 - d, Z1 + a), { k: 0.8, q: 0.02 });
    u = t;
  }
  const g = new THREE.Group();
  kit.group.add(g);
  if (fecha) {
    M.ret(-0.74, 0.74, 0, 2.4, 0.05, 0.17, (u, h, d) => V(x + u, h, Z1 + 3.2 - d), { k: 0.95, q: 0.025 });
    const m = new THREE.ShaderMaterial({
      uniforms: { uDim: fxDim },
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vU; uniform float uDim; void main(){ float v = mix(0.4, 0.16, smoothstep(0.1, 0.95, vU.y)); gl_FragColor = vec4(vec3(v, v, v * 1.04) * uDim, 1.0); }',
    });
    const luz = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.65).rotateY(Math.PI), m));
    luz.position.set(x, 1.325, Z1 + 3.18);
    g.add(luz);
  }
  g.add(enfeite(M.malha(A.pecas)));
  return g; // (só se desenha com a porta aberta)
}

// ══ A GENTE ══
// as poses. A mão é a do lado do leste, em todos: de um lado e do outro de uma pedra, ficam uma diante da outra
const espelha = (p: EcoPose): EcoPose => ({ ...p, armR: p.armL, armL: p.armR });
const SOLTO: [number, number, number] = [0.06, 0.08, 0.16];
const ESPERA_: EcoPose = { lean: 0.05, head: 0.22, armR: [0.62, 0.02, 1.35], armL: SOLTO };
const PALMA: EcoPose = { lean: 0.05, head: 0.02, armR: [0.4, 0.02, 1.5], armL: SOLTO }; // (a mão acha a outra; a cabeça ergue-se)
const FICA: EcoPose = { lean: 0.14, head: 0.24, armR: [0.3, 0.02, 1.62], armL: [0.1, 0.06, 0.3] }; // (e as duas cabeças baixam, perto)
export const poseS6 = (d: number) => (d > 0 ? { espera: ESPERA_, palma: PALMA, fica: FICA } : { espera: espelha(ESPERA_), palma: espelha(PALMA), fica: espelha(FICA) });

// O CORPO: os mesmos pontos de cada um, largos, juntam-se numa sombra lisa (o mínimo entre ela e o que está atrás: não se soma), e é dela que as luzes dele se destacam,
// em qualquer pedra. `atraves` = a que se vê pela pedra: mais clara quanto mais pedra houver, e por baixo da escrita. A de cá tapa o que está atrás dela
export function sombraS6(geo: THREE.BufferGeometry, atraves: boolean) {
  const k = { value: 0.013 };
  const uH = { value: 270 };
  const uPerto = { value: 0 }; // (a menos de uns passos: largos e de beira macia, sem contorno, senão cada ponto virava uma conta)
  const m = new THREE.ShaderMaterial({
    uniforms: { uK: k, uH, uPerto },
    depthTest: !atraves,
    depthWrite: !atraves,
    blending: THREE.CustomBlending,
    blendEquation: THREE.MinEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    vertexShader: 'uniform float uH; uniform float uPerto; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec4 m = modelViewMatrix * vec4(0.0, 1.0, 0.0, 1.0); m.z -= 0.2; m = projectionMatrix * m; gl_Position = vec4(p.xy, m.z / m.w * p.w, p.w); gl_PointSize = clamp(mix(mix(0.092, 0.128, smoothstep(1.8, 5.0, p.w)), 0.21, uPerto) * projectionMatrix[1][1] * 0.5 * uH / p.w, 1.0, 160.0); }', // (a profundidade é uma só, a do meio dele: sem riscos por dentro),
    fragmentShader: 'uniform float uK; uniform float uPerto; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(vec3(uK + uPerto * 0.55 * pow(d, 6.0)), 1.0); }',
  });
  const p = enfeite(new THREE.Points(geo, m));
  p.frustumCulled = false;
  p.renderOrder = atraves ? 4 : 5; // (depois da pedra, antes das luzes dele)
  const meio = new THREE.Vector3();
  p.onBeforeRender = (r, _s, cam) => {
    uH.value = r.getRenderTarget()?.height ?? 270;
    if (atraves) return;
    uPerto.value = cam.position.distanceTo(meio.setFromMatrixPosition(p.matrixWorld)) < 2.7 ? 1 : 0;
    m.depthWrite = !uPerto.value;
  };
  return { p, k };
}

// quanta pedra há entre o olho e alguém: `fechada(id)` = a lâmina é, agora
export function pedrasNoMeio(S: SalaS6, fechada: (id: string) => boolean, o: { x: number; z: number }, x: number, z: number) {
  let n = 0;
  for (const l of S.laminas) {
    if (!fechada(l.id)) continue;
    const [a, b, u, v] = l.eixo === 'x' ? [o.x, x, o.z, z] : [o.z, z, o.x, x];
    if ((a - l.c) * (b - l.c) >= 0) continue;
    const t = (l.c - a) / (b - a);
    const q = u + (v - u) * t;
    if (q > l.de && q < l.ate) n++;
  }
  return n;
}
// a luz de cada um, a cada quadro: até a pedra mais próxima, de um lado e do outro
export function luzDaGente(A: ArteS6, S: SalaS6, fechada: (id: string) => boolean, i: number, p: Visita, x: number, k: number, dt: number) {
  const { X1, Z0, Z1 } = S.caixa;
  void X1;
  let [lo, hi] = [Z0 - 1, Z1 + 1];
  for (const id of S.faixas[p.faixa].laminas) {
    if (!fechada(id)) continue;
    const c = S.planos[id];
    if (c < p.z) lo = Math.max(lo, c + 0.05);
    else hi = Math.min(hi, c - 0.05);
  }
  A.uEc.value[i].set(x, p.z, lo, hi);
  const f = A.uEf.value[i];
  f.x += (p.d - f.x) * Math.min(1, dt * 5);
  const quer = 0.62 + 0.55 * k - (p.anda ? 0.12 : 0);
  f.y += (quer - f.y) * Math.min(1, dt * 3);
}
// a s5, pela porta da entrada: a comprida, enquanto é, a esconde inteira de quem está para lá dela (c6retrato.ts lê isto)
export const DA_COMPRIDA = { tapa: () => false };
// o que daqui não se vê da s5: tudo o que está para lá da comprida, enquanto ela é
export function paraLaS6(kit: Kit, S: SalaS6): THREE.Group {
  const G = new THREE.Group();
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  for (const o of [...kit.group.children]) {
    let luz = false;
    o.traverse((q) => void (luz ||= !!(q as THREE.Light).isLight));
    if (luz) continue;
    const b = new THREE.Box3().setFromObject(o).applyMatrix4(volta);
    if (!b.isEmpty() && b.min.x > S.laminas[0].c - 0.02) G.add(o);
  }
  kit.group.add(G);
  return G;
}
