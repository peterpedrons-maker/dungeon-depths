// A ARTE DE «ÚLTIMA CHAMADA» (cap. 6, s12, chave «Papel de Seda»; docs/cap6/arte.md). O puzzle, as colisões e o bloco SALA ficam em c6papeldeseda.ts; a regra, em ../sedaRegra.js.
//  · AS FOLHAS são a única coisa fina e a única coisa quente da sala: pedra que a luz atravessa. Com fogo atrás, a folha acende por dentro (o miolo mais claro, a beira grossa, fibras);
//    sem fogo atrás, é pedra cinza e lisa, como a outra. Todas iguais: nenhuma diz nada que as outras não digam.
//  · A LUZ É A DOS DOIS FOGOS, na conta: passa pelos vãos entre as folhas, quase nada através delas, e desenha a fila no chão e nas paredes. Riscada uma folha, a luz entra por ali.
//  · O RESTO É QUIETO: um quarto de pedra lisa, gasto onde se fica em pé a olhar.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { enfeite, fora6, graos, lascas, Luz6, paredeDeFolhas, pedra6, pontosDoQueNaoE, Desfaz } from './c6arte';
import { Malha, type Em } from './c5quasesemsomArte';
import { alturaEm, cabe, luzDoMural, type Alturas, type Forma } from './c6retratoMural';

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

// a parede: escura e húmida no pé, e riscos claros onde a água desceu
const UMIDA = /* glsl */ `{
  float a12 = abs(vG6.x) > abs(vG6.z) ? P6.z + 30.0 : P6.x;
  alb6 *= mix(0.52, 1.0, smoothstep(0.0, 1.1, P6.y - 0.7 * ru6(vec2(a12 * 0.9, 3.0))));
  float es = ru6(vec2(a12 * 2.6, P6.y * 0.16 + 5.0)) * 0.6 + ru6(vec2(a12 * 7.0, P6.y * 0.3)) * 0.4;
  alb6 *= 1.0 + 0.55 * smoothstep(0.56, 0.74, es) - 0.4 * smoothstep(0.44, 0.28, es);
}`;

// ══ A LUZ ══
export function comecaS12(S: SalaS12) {
  const U = new Luz6(8);
  // (a escrita alumia pouco: a luz daqui é a do fogo, e a sombra da fila tem de se ler)
  const linha = U.linha.bind(U);
  U.linha = (a, b, n, o = {}) => linha(a, b, n, { ...o, forca: (o.forca ?? 1) * 0.4 });
  const fogo = { value: [S.braseiros.e, S.braseiros.f].map(([x, z]) => new THREE.Vector4(x, 1.45, z, 0)) }; // (w = quanto arde)
  const ha = { value: new Float32Array(S.folhas.length).fill(1) }; // quanto há de cada folha
  const quente = { value: 1 }; // (só com quem joga cá dentro: vista da 11, a paleta é a do capítulo, e a pedra morna caía no dourado)
  U.mais = { uF12: fogo, uH12: ha, uQ12: quente };
  const F = S.fila;
  const G = S.viga;
  U.pars = /* glsl */ `${PONTO}
    uniform float uQ12; uniform vec4 uF12[2]; uniform float uH12[${S.folhas.length}];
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
    float fg12 = 0.0;
    float fogo12(vec3 P, vec3 N){
      float s = 0.0;
      for (int i = 0; i < 2; i++) {
        if (uF12[i].w < 0.01) continue;
        vec3 l = uF12[i].xyz - P;
        float d2 = dot(l, l), c = dot(N, l) / sqrt(d2);
        if (c < -0.05) continue;
        s += uF12[i].w * (0.3 + 0.7 * max(c, 0.0)) / (1.0 + 0.055 * d2) * fila12(uF12[i].xyz, P);
      }
      return s;
    }`;
  U.extra = 'fg12 = fogo12(P6, N6); ex6 += 1.5 * fg12;';
  // (onde a luz do fogo bate de verdade, a pedra aquece; no resto da sala continua cinza)
  const aquece = <T extends THREE.Material>(m: T): T => {
    const [antes, chave] = [m.onBeforeCompile.bind(m), m.customProgramCacheKey.bind(m)];
    m.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('outgoingLight = v6 * uTin;', 'outgoingLight = v6 * uTin * (ponto12() < uQ12 * smoothstep(0.07, 0.2, fg12 + 0.05 * (ru6(P6.xz * 2.2 + P6.y * 1.6) - 0.5)) * smoothstep(4.9, 2.9, P6.y) ? vec3(1.52, 0.87, 0.5) : vec3(1.0));');
    };
    m.customProgramCacheKey = () => `${chave()}|quente12`;
    return m;
  };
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
    rocha: aquece(pedra6(U, { ...b, tom: 0.85, amb: 0.045 })),
    parede: aquece(pedra6(U, { ...b, geo: true, tom: 1.05, amb: 0.062, relevo: 0.12, extra: UMIDA, veios: { v: new THREE.Vector2(0.5, 5.3), k: 0.42, raro: 0.52 } })),
    chao: aquece(pedra6(U, { ...b, lajes: [1.9, 1.5], tom: 1.0, amb: 0.045, relevo: 0.06, extra: gasto })),
    pecas: aquece(pedra6(U, { ...b, geo: true, amb: 0.055 })),
    // (a viga: uma luz rasante que é só dela, a mesma das figuras, para o talhe da pedra se ver também do lado sem fogo)
    viga: aquece(pedra6(U, { ...b, geo: true, amb: 0.055, relevo: 0.05, extra: 'if (P6.y > 3.0) { float f9 = max(dot(vec3(N6.z < 0.0 ? -N6.x : N6.x, N6.y, abs(N6.z)), normalize(vec3(0.4, 0.66, 0.62))), 0.0); ex6 += 0.04 + 0.62 * f9 * f9; }' })),
    degrau: pedra6(U, { ...b, tom: 1.1, amb: 0.05 }),
    nicho: pedra6(U, { ...b, tom: 1.9, amb: 0.2 }), // (fica do lado escuro da sala, e tem de se achar)
    pele: { ...b, tom: 1.05, amb: 0.055 },
    // (`arde` = quanto arde cada fogo; `fora` = o que falta de cada folha, 0 a 1)
    anda(kit: Kit, arde: number[], fora: number[], t: number, dim: number, dentro: boolean) {
      quente.value = dentro ? 1 : 0;
      arde.forEach((k, i) => (fogo.value[i].w = k * dim * (1 + 0.03 * Math.sin(t * 6.1 + i * 2.1) + 0.022 * Math.sin(t * 10.7 + i * 4.7))));
      fora.forEach((k, i) => (ha.value[i] = 1 - k));
      U.anda(kit);
    },
  };
}
export type ArteS12 = ReturnType<typeof comecaS12>;

// (os tons por onde a luz cai, da beira à chama; `PALETTE_SEDA`, fundo.ts)
// (o quarto tom vai um pouco abaixo do dele: com o brilho em volta das coisas claras, no canto escuro de uma pedra, caía num ponto vermelho)
const RAMPA = ['#1e1e22', '#44302a', '#7c4424', '#c4702a', '#ffb636', '#ffd46a', '#fff3a8'].map((h, k) => `vec3(${new THREE.Color(h).multiplyScalar(k === 4 ? 0.8 : k === 5 ? 0.92 : 1).toArray().map(n3).join(', ')})`);
// o pontilhado de 4 × 4 do jogo, para passar de um tom a outro dentro de um material
const PONTO = /* glsl */ `
  float ponto12(){
    vec2 a = floor(mod(gl_FragCoord.xy, 4.0)), b = floor(a * 0.5), c = mod(a, 2.0);
    return fract(b.x * 0.5 + b.y * b.y * 0.75) * 0.25 + fract(c.x * 0.5 + c.y * c.y * 0.75) + 0.03;
  }`;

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
  // por trás, a luz: nasce onde está a chama e cai em seis tons até à beira; a folha longe do fogo, mais apagada que a de perto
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
        // de onde se está, a chama vê-se através da pedra: uma mancha mais clara no sítio dela, que anda com quem anda
        vec3 olho = (uInv * vec4(cameraPosition, 1.0)).xyz;
        vec3 vai = F12.xyz - olho;
        vec2 ve = olho.xy + vai.xy * clamp((P6.z - olho.z) / (abs(vai.z) < 0.1 ? 0.1 : vai.z), 0.0, 1.0);
        vec2 ch = F12.xy + 0.05 * vec2(sin(uT * 5.3) + sin(uT * 8.9 + 1.0), sin(uT * 6.7 + 2.0));
        float r2 = dot(P6.xy - ch, P6.xy - ch), v2 = dot(P6.xy - ve, P6.xy - ve);
        float perto = 1.0 / (1.0 + 0.62 * r2);
        float g = 1.0 + 4.7 * perto + 0.9 * exp(-v2 * 5.0) * (0.35 + 0.65 * perto);
        // a pedra: nuvens largas, veios que se dobram, e fibras finas; tudo mais escuro contra a luz
        vec2 dob = q12 + 0.34 * (vec2(ru6(q12 * 1.7 + ${n3(i * 7.3)}), ru6(q12 * 1.7 + ${n3(i * 7.3 + 40)})) - 0.5);
        float nuvem = ru6(dob * vec2(2.3, 1.5) + ${n3(i * 7.3)}) * 0.6 + ru6(dob * vec2(6.0, 3.6) + ${n3(i * 3.1 + 5)}) * 0.4;
        float v_a = abs(2.0 * ru6(vec2(dob.x * 1.5 + 0.9 * dob.y, dob.y * 1.9 - 0.7 * dob.x) + ${n3(i * 11.7)}) - 1.0);
        float v_b = abs(2.0 * ru6(vec2(dob.x * 3.1 - 1.7 * dob.y, dob.y * 2.6 + 1.2 * dob.x) + ${n3(i * 5.9 + 30)}) - 1.0);
        float veio = max(smoothstep(0.075, 0.0, v_a), 0.65 * smoothstep(0.07, 0.0, v_b)) + 0.4 * smoothstep(0.3, 0.0, v_a);
        float fibra = ru6(vec2(dob.x * 26.0 + 9.0 * dob.y, dob.y * 3.0)) - 0.5;
        float letra = smoothstep(1.2, 0.38, length(dq * vec2(1.0, 0.8)) + 0.7 * (nuvem - 0.5)); // (em volta do talho a pedra é mais limpa)
        g += (2.3 * (nuvem - 0.5) + 0.55 * fibra) * (1.0 - 0.55 * letra) - 1.05 * min(veio, 1.0) * (1.0 - 0.6 * letra);
        g += 0.35 * (ru6(q12 * 38.0) - 0.5);
        // a beira: a luz morre a chegar lá, e no último dedo, onde a pedra é um fio, passa outra vez
        float ent = min(min(${n3(w / 2)} - abs(q12.x), ${n3(h)} - q12.y), q12.y) + 0.03 * (ru6(q12 * 9.0) - 0.5);
        g -= 1.5 * smoothstep(0.3, 0.02, ent);
        g += 1.7 * smoothstep(0.045, 0.012, ent);
        if (!cara) g = 1.0 + 2.4 * perto + 1.2 * nuvem;
        g = mix(g, min(g, 3.12), letra); // (e nunca tão clara que coma a letra)
        g = clamp(g * (0.25 + 0.75 * F12.w), 0.0, 5.99);
        // a rampa da paleta, do escuro à chama, pontilhada entre um tom e o outro
        float gi = floor(g) + step(ponto12(), smoothstep(0.12, 0.88, fract(g)));
        vec3 cg = ${RAMPA.map((c, k) => (k < RAMPA.length - 1 ? `gi < ${k}.5 ? ${c} : ` : c)).join('')};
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
  const o = { larg: 1.05, alt: 2.7, sai: 0.085 };
  paredeDeFolhas(M, norte, X0, X1, 0, H, { ...o, tem: fora6([[xe - 1.75, 0, xe + 1.75, PY + 4.9]]) });
  paredeDeFolhas(M, sul, X0, X1, 0, H, { ...o, tem: fora6([[nx - 0.55, ny - 0.6, nx + 0.55, ny + 0.6], [nx - 1.3, 2.15, nx + 1.3, 2.85]]) });
  paredeDeFolhas(M, leste, Z0, Z1, 0, H, o);
  paredeDeFolhas(M, oeste, Z0, Z1, 0, H, { ...o, tem: fora6([[zs - 2.2, 0, zs + 2.2, 4.7]]) });
  // a meia altura, a rocha recua: um degrau comido, com a borda partida, em volta da sala toda
  const degrauDaRocha = (em: Em, a0: number, a1: number, fora: [number, number][]) => {
    for (let a = a0; a < a1 - 0.01; ) {
      const e = a1 - a < 1 ? a1 : a + 0.5 + M.r() * 1.1;
      const [m, y, d] = [(a + e) / 2, 4.95 + (M.r() - 0.5) * 0.16, 0.13 + M.r() * 0.15];
      if (M.r() > 0.12 && !fora.some(([p, q]) => m > p && m < q)) {
        M.ret(a, e, y, y + 0.3 + M.r() * 0.2, -0.02, d, em, { k: 1.05 + M.r() * 0.2, q: 0.045, lascas: 0.45 });
        if (M.r() > 0.35) M.ret(a + 0.06, e - 0.05, y - 0.22 - M.r() * 0.25, y, -0.02, d * 0.55, em, { k: 0.9 + M.r() * 0.15, q: 0.035, lascas: 0.4 });
      }
      a = e;
    }
  };
  degrauDaRocha(norte, X0, X1, [[xe - 2.1, xe + 2.1]]);
  degrauDaRocha(sul, X0, X1, []);
  degrauDaRocha(leste, Z0, Z1, []);
  degrauDaRocha(oeste, Z0, Z1, []);
  // o teto: quatro nervuras de pedra de parede a parede, e entre elas as lajes, umas mais fundas que outras
  for (let z = Z0 + 1.9; z < Z1 - 1; z += 3.2)
    for (let x = X0; x < X1 - 0.01; ) {
      const e = X1 - x < 3 ? X1 : x + 1.9 + M.r() * 1.3;
      M.ret(x, e, z - 0.28, z + 0.28, 0, 0.46 + M.r() * 0.03, (a, l, d) => V(a, H - d, l), { k: 1.1 + M.r() * 0.2, q: 0.05, lascas: 0.3 });
      x = e;
    }
  for (let z = Z0; z < Z1 - 0.01; ) {
    const e = Z1 - z < 2 ? Z1 : z + 1.3 + M.r() * 0.8;
    for (let x = X0; x < X1 - 0.01; ) {
      const g = X1 - x < 4 ? X1 : x + 2.4 + M.r() * 2;
      M.ret(x, g, z, e, 0, 0.03 + M.r() * 0.16, (a, l, d) => V(a, H - d, l), { k: 0.8 + M.r() * 0.2, q: 0.03 });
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
  const W = new Malha(7829);
  const [ca, cb] = [(G.x0 + G.x1) / 2 - FL / 2, (G.x0 + G.x1) / 2 + FL / 2];
  const [yv0, yv1] = [G.y0 + 0.004, G.y1 - 0.14];
  W.caixa(ca - 0.004, yv0, vz0 + 0.02, cb + 0.004, yv1, vz1 - 0.02, { k: 0.8, q: 0.02, fundo: true });
  // dos dois lados da figura, cantaria picada: cada pedra com o filete liso em volta e o miolo a sair, partido aqui e ali
  for (const [x0, x1, corte] of [[G.x0, ca, 0.42], [cb, G.x1, 0.6]]) {
    const ym = yv0 + 0.8;
    for (const [y0, y1, cs] of [[yv0, ym, [0, corte, 1]], [ym, yv1, [0, 1 - corte * 0.55, 1]]] as [number, number, number[]][])
      for (let i = 0; i < cs.length - 1; i++) {
        const [a, b] = [x0 + (x1 - x0) * cs[i], x0 + (x1 - x0) * cs[i + 1]];
        W.caixa(a + 0.005, y0 + 0.004, vz0 + 0.03, b - 0.005, y1 - 0.004, vz1 - 0.03, { k: 1.0 + W.r() * 0.12, q: 0.016, fundo: true, liso: 0.5 });
        for (const s of [-1, 1]) {
          const em: Em = (u, h, d) => V(u, h, s < 0 ? vz0 + 0.03 - d : vz1 - 0.03 + d);
          const f = 0.075;
          const [p, q] = [a + f, b - f];
          const m = p + (q - p) * (0.35 + W.r() * 0.3);
          const t = (W.r() - 0.5) * 0.12;
          for (const [u, v, e, g] of [[p, m, 0, t], [m, q, t, 0]]) // (o miolo, em dois planos)
            W.bloco([[u, y0 + f], [v - (g ? 0 : 0), y0 + f], [v + g, y1 - f], [u + (u === m ? e : 0), y1 - f]], -0.01, 0.028 + W.r() * 0.03, em, { k: 0.92 + W.r() * 0.22, q: 0.03, lascas: 0.4 });
        }
      }
  }
  for (let u = G.x0; u < G.x1 - 0.01; ) {
    const t = G.x1 - u < 2.4 ? G.x1 : u + 1.5 + P.r() * 0.8;
    W.caixa(u + 0.003, G.y1 - 0.15, vz0 - 0.05, t - 0.003, G.y1, vz1 + 0.05, { k: 1.08 + P.r() * 0.16, q: 0.032, fundo: true });
    u = t;
  }
  for (const x of [G.x0, G.x1 - G.pilar]) {
    let y = 0;
    for (const t of [0.3, 1.25, 2.2, G.y0]) {
      const f = y === 0 ? 0 : 0.018;
      P.caixa(x + f, y, vz0 + f, x + G.pilar - f, t - 0.004, vz1 - f, { k: (y === 0 ? 0.8 : 1) * (0.92 + P.r() * 0.14), q: 0.03 });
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
  kit.group.add(enfeite(P.malha(A.pecas)), enfeite(W.malha(A.viga)));
  // o pó que a luz apanha, rente à fila, dos dois lados
  const r = P.r;
  const g = enfeite(graos(Array.from({ length: 34 }, () => V(1.4 + (r() - 0.5) * 9, 0.6 + r() * 3.6, S.fila.z + (r() - 0.5) * 6)), 0xe8e6de, 0.55));
  kit.group.add(g);
}

// ══ AS FIGURAS DA VIGA ══ em relevo, uma de cada lado: UMA SALA com CINCO LIVROS (a da entrada); UM DADO entre DUAS MESAS (a do fundo). A mesma conta de alturas do mural da s5
// e da laje de DENTRO (s11): dela saem a malha e o desenho da luz
const PPM = 170;
const [FL, FH] = [5.6, 1.42];
interface Peca {
  f: Forma;
  tom: number;
  t?: (x: number, y: number) => number; // o tom em cada ponto (o veio, a junta)
  vao?: boolean;
}
const hs = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vn = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v;
};
const [CORTE, VAO, CAMPO, CLARO] = [0.5, 0.03, 0.082, 1];
const ZC = 0.018; // (o campo sai isto da face do fundo)
const PISO = 0.12;
// a borda gasta: come um pouco do contorno, mais nuns sítios que noutros
const gasto = (x: number, y: number) => 0.007 * vn(x * 11, y * 11) + 0.016 * Math.max(0, vn(x * 5.3 + 7, y * 5.3) - 0.66) * 3;
// a almofada: `d` = quanto falta para a beira; sobe em curva até `r` e fica
const cheia = (d: number, r: number, base: number, alto: number) => (d < 0 ? -1 : base + alto * Math.sqrt(1 - (1 - cl(d / r)) ** 2));
// o veio da madeira: riscos compridos que ondulam (`u` ao comprido, `v` ao través)
const veio = (u: number, v: number, s: number) => {
  const g = v * 46 + 2.4 * vn(u * 1.7, s) + 1.2 * vn(u * 5, s + 3) + 5 * Math.exp(-(((u - 0.31) * 7) ** 2 + ((v - 0.06) * 22) ** 2));
  return Math.pow(Math.abs(Math.sin(g)), 5);
};
const escuro = (k: number) => 1 - 0.42 * k; // (o veio, mais escuro que a tábua)

// UM LIVRO ABERTO, de pé, virado para quem olha: as duas folhas nascem da lombada, fazem barriga e tornam a descer; por baixo delas veem-se as outras, e a capa sobra em volta
const livro = (cx: number, y0: number, s: number): Peca[] => {
  const [W, A0] = [0.29, 0.52];
  const sobe = (a: number) => 0.12 * Math.sin(Math.pow(cl(a / W), 0.62) * 2.35);
  const falta = (a: number, h: number, e: number) => Math.min(W + e - a, h - sobe(a) + e * 0.8, A0 - 0.09 + sobe(a) + e * 0.5 - h);
  const barriga = (a: number) => 0.026 + 0.062 * Math.sin(Math.PI * Math.pow(cl(a / W), 0.55) * 0.93);
  const linha = (a: number, h: number, lado: number) => {
    const k = Math.round((h - sobe(a) - 0.11) / 0.1);
    const fim = W * (0.86 - 0.12 * hs(k, s + lado));
    return k >= 0 && k <= 2 && a > W * 0.2 && a < fim && Math.abs(h - sobe(a) - 0.11 - k * 0.1) < 0.011;
  };
  const q = [cx - W - 0.05, y0 - 0.04, cx + W + 0.05, y0 + A0 + 0.1] as const;
  return [
    { f: cabe((x, y) => cheia(falta(Math.abs(x - cx), y - y0, 0.04) - gasto(x, y), 0.016, 0.016, 0.018), ...q), tom: 0.42 },
    { f: cabe((x, y) => {
      const [a, h] = [Math.abs(x - cx), y - y0];
      const d = falta(a, h, 0.012) - 0.3 * gasto(x, y);
      if (d < 0) return -1;
      // (as folhas de baixo: três degraus miúdos na beira de fora)
      const g = W - a;
      const degrau = g < 0.034 ? -0.0085 * Math.ceil(cl(1 - g / 0.034) * 3) : 0;
      return Math.max(0.02, barriga(Math.min(a, W)) * (0.9 + 0.1 * cl(d / 0.012)) + degrau - (a < 0.012 ? 0.02 * (1 - a / 0.012) : 0) - (linha(a, h, Math.sign(x - cx)) ? 0.007 : 0));
    }, ...q), tom: CLARO },
    { f: cabe((x, y) => {
      const [a, h] = [Math.abs(x - cx), y - y0];
      return falta(a, h, 0) > 0 && linha(a, h, Math.sign(x - cx)) ? barriga(a) + 0.0006 : -1;
    }, ...q), tom: 0.42 },
  ];
};
// A SALA, em corte: o chão, as duas paredes, o teto, de pedra em fiadas; o vão da porta, ao fundo, num canto
const [SX0, SX1, SY1] = [0.3, 5.3, 1.32];
const PORTA = 4.72;
const G0 = 0.14;
const naSala = (x: number, y: number) => Math.min(x - SX0 - G0, SX1 - G0 - x, y - PISO, SY1 - G0 - y) - 0.4 * gasto(x + 3, y);
const arco = (x: number, y: number, e: number) => {
  const [a, h] = [Math.abs(x - PORTA), y - PISO];
  return h < 0.56 ? 0.21 + e - a : 0.21 + e - Math.hypot(a, h - 0.56);
};
const junta = (x: number, y: number) => {
  const lado = x < SX0 + G0 || x > SX1 - G0;
  const u = lado ? y - PISO : x - SX0;
  const p = lado ? 0.235 : 0.52;
  const f = Math.abs(((u + p * 0.5) % p) - p * 0.5);
  return f < 0.0065 && (lado ? y > PISO && y < SY1 - G0 : y > PISO) ? -0.014 : 0;
};
const SALA_: Peca[] = [
  { f: cabe((x, y) => (naSala(x, y) > 0 ? 0.0015 : -1), SX0, 0, SX1, SY1), tom: VAO, vao: true },
  { f: cabe((x, y) => {
    if (naSala(x, y) > 0) return -1;
    const d = Math.min(x - SX0, SX1 - x, SY1 - y, y + 0.02) - gasto(x, y);
    const z = cheia(Math.min(d, d < 0 ? d : -naSala(x, y)), 0.028, 0.03, 0.042);
    return z < 0 ? -1 : Math.max(0.012, z + junta(x, y) + 0.004 * (vn(x * 24, y * 24) - 0.5));
  }, SX0, 0, SX1, SY1), tom: CORTE, t: (x, y) => (junta(x, y) < 0 ? 0.4 : 0.82 + 0.36 * vn(x * 9, y * 9)) },
  { f: cabe((x, y) => (y < PISO || arco(x, y, 0.075) < 0 || arco(x, y, 0) > 0 ? -1 : Math.max(0.01, cheia(Math.min(arco(x, y, 0.075), -arco(x, y, 0)) - 0.4 * gasto(x, y), 0.03, 0.008, 0.026))), PORTA - 0.32, PISO, PORTA + 0.32, 1.1), tom: 0.36 },
  ...[0.86, 1.62, 2.38, 3.14, 3.9].flatMap((x, i) => livro(x, PISO + 0.035, i)),
];
// UMA MESA, de frente: o tampo de duas tábuas, a cinta, duas pernas que afinam para o pé
const [TAB, TAMPO] = [0.125, 0.205]; // (a grossura da tábua, e o que se vê do tampo por cima dela)
const mesa = (cx: number, s: number): Peca[] => [
  ...[-1, 1].map((l): Peca => ({ f: cabe((x, y) => {
    const u = l * (x - cx);
    const t = (y - PISO) / 0.8;
    const [a, b] = [0.555 + 0.035 * (1 - t), 0.705];
    const d = Math.min(u - a, b - u, y - PISO) - 0.6 * gasto(x, y);
    if (t < 0 || t > 1 || d < 0) return -1;
    const v = (2 * (u - a)) / (b - a) - 1;
    return 0.022 + 0.05 * Math.sqrt(Math.max(0, 1 - v * v * 0.92)) - 0.004 * veio(y, u, s + l);
  }, cx - 0.76, PISO, cx + 0.76, PISO + 0.8), tom: 0.92, t: (x, y) => escuro(veio(y, l * (x - cx), s + l)) })),
  { f: cabe((x, y) => {
    const d = Math.min(x - cx + 0.6, cx + 0.6 - x, y - PISO - 0.665) - 0.5 * gasto(x, y);
    return d < 0 || y > PISO + 0.82 ? -1 : cheia(d, 0.014, 0.018, 0.018) - 0.003 * veio(x - cx + 0.7, y - PISO - 0.67, s + 5);
  }, cx - 0.62, PISO + 0.64, cx + 0.62, PISO + 0.83), tom: 0.6, t: (x, y) => escuro(veio(x - cx + 0.7, y - PISO - 0.67, s + 5)) },
  { f: cabe((x, y) => {
    const h = y - PISO - 0.79;
    // (visto um pouco de cima: a grossura da tábua, de frente, e o tampo a fugir para trás)
    const foge = 0.05 * cl((h - TAB) / (TAMPO - TAB));
    const d = Math.min(x - cx + 0.85 - foge, cx + 0.85 - foge - x, h, TAMPO - h) - gasto(x, y);
    if (d < 0) return -1;
    if (h < TAB) return cheia(Math.min(d, TAB - h + 0.012), 0.03, 0.062, 0.042) - 0.004 * veio(x - cx + 0.85, h, s + 11);
    return 0.104 - 0.62 * (h - TAB) - (Math.abs(h - TAB - 0.036) < 0.004 ? 0.01 : 0);
  }, cx - 0.86, PISO + 0.78, cx + 0.86, PISO + 1.01), tom: CLARO, t: (x, y) => {
    const h = y - PISO - 0.79;
    return h < TAB ? 0.8 * escuro(veio(x - cx + 0.85, h, s + 11)) : Math.abs(h - TAB - 0.036) < 0.0045 ? 0.5 : 1 - 0.2 * veio(x - cx + 0.85, h * 2.2, s + 17);
  } },
];
const osso = (x: number, y: number) => 0.9 + 0.12 * vn(x * 7, y * 7) - (vn(x * 31 + 5, y * 31) > 0.88 ? 0.2 : 0); // (picado do uso)
// O DADO, pousado no chão entre as duas: de osso, as quinas roladas; a face de um ponto de frente
const dado = (cx: number): Peca[] => {
  const [a, d] = [0.47, 0.16];
  const x0 = cx - (a + d) / 2;
  const [y0, y1, x1] = [PISO, PISO + a, x0 + a];
  const K = 0.8; // (a inclinação das arestas que fogem)
  return [
    // o tampo e o lado: planos que fogem, por isso a luz os separa
    { f: cabe((x, y) => {
      const v = (y - y1) / (d * K);
      const u = x - x0 - v * d;
      const e = Math.min(u, a - u, (1 - v) * d * K) - 0.6 * gasto(x, y);
      return v < -0.12 || e < 0 ? -1 : 0.088 - 0.05 * v - 0.012 * (1 - cl(e / 0.014)) + 0.003 * (vn(x * 30, y * 30) - 0.5);
    }, x0, y1 - 0.02, x1 + d, y1 + d), tom: CLARO, t: osso },
    { f: cabe((x, y) => {
      const v = (x - x1) / d;
      const u = y - y0 - v * d * K;
      const e = Math.min(u, a - u, (1 - v) * d) - 0.6 * gasto(x, y);
      return v < -0.12 || e < 0 ? -1 : 0.088 - 0.066 * v - 0.012 * (1 - cl(e / 0.014)) + 0.003 * (vn(x * 30, y * 30) - 0.5);
    }, x1 - 0.02, y0, x1 + d, y1 + d), tom: 0.44 },
    { f: cabe((x, y) => {
      const [u, v] = [Math.abs(x - x0 - a / 2), Math.abs(y - y0 - a / 2)];
      const r = 0.06;
      const e = a / 2 - r;
      const m = r - Math.hypot(Math.max(0, u - e), Math.max(0, v - e)) - 0.6 * gasto(x, y);
      const furo = Math.hypot(x - x0 - a / 2, y - y0 - a / 2) / 0.075;
      if (u > a / 2 || v > a / 2 || m < 0 || furo < 1) return -1;
      return 0.074 + 0.028 * Math.sqrt(1 - (1 - cl(Math.min(m, a / 2 - Math.max(u, v)) / 0.045)) ** 2) + 0.004 * (vn(x * 26, y * 26) - 0.5) - 0.008 * Math.exp(-(((furo - 1) / 0.16) ** 2));
    }, x0, y0, x1, y1), tom: 0.9, t: osso },
    // o ponto: uma cova funda
    { f: cabe((x, y) => {
      const q = Math.hypot(x - x0 - a / 2, y - y0 - a / 2) / 0.076;
      return q > 1 ? -1 : 0.1 - 0.05 * Math.sqrt(1 - q * q);
    }, x0, y0, x1, y1), tom: 0.08 },
  ];
};
const MESAS: Peca[] = [
  { f: cabe((x, y) => {
    const d = Math.min(x - SX0, SX1 - x, PISO - y, y + 0.03) - gasto(x, y);
    return d < 0 ? -1 : cheia(d, 0.024, 0.03, 0.04) + junta(x, PISO + 0.1);
  }, SX0, 0, SX1, PISO), tom: CORTE, t: (x, y) => (junta(x, PISO + 0.1) < 0 ? 0.4 : 0.82 + 0.36 * vn(x * 9, y * 9)) },
  ...mesa(1.35, 2), ...mesa(4.25, 23), ...dado(2.8),
];

export function figurasS12(kit: Kit, A: ArteS12, S: SalaS12) {
  const G = S.viga;
  const cx = (G.x0 + G.x1) / 2;
  const y0 = G.y0 + 0.07;
  const [w, h] = [Math.round(FL * PPM), Math.round(FH * PPM)];
  return ([['e', SALA_, -1], ['f', MESAS, 1]] as const).map(([lado, pecas, s]) => {
    const R: Alturas = { w, h, ppm: PPM, a0: 0, h0: 0, z: new Float32Array(w * h).fill(ZC), tom: new Float32Array(w * h).fill(CAMPO) };
    const marca = new Uint8Array(w * h);
    for (const { f, tom, vao, t: pinta } of pecas) {
      const [a0, b0, a1, b1] = f.ate!;
      for (let j = Math.max(0, Math.floor(b0 * PPM)); j < Math.min(h, b1 * PPM + 1); j++)
        for (let i = Math.max(0, Math.floor(a0 * PPM)); i < Math.min(w, a1 * PPM + 1); i++) {
          const z = f((i + 0.5) / PPM, (j + 0.5) / PPM);
          const q = j * w + i;
          if (z < 0 || (!vao && marca[q] && z <= R.z[q])) continue;
          (R.z[q] = z), (R.tom[q] = tom * (pinta ? pinta((i + 0.5) / PPM, (j + 0.5) / PPM) : 1));
          marca[q] = 1;
        }
    }
    const t = new THREE.DataTexture(luzDoMural(R, [700, 1000], 0.8), w, h, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    // (a luz do relevo é a mesma com fogo e sem ele: conta-se sempre, dos dois lados; o fogo só a aquece um pouco)
    const mat = pedra6(A.U, { luz: 0, liso: 1, lisa: true, amb: 0.09, alto: [60, 80], extra: /* glsl */ `
      if (abs(vG6.z) > 0.05) {
        vec2 q9 = vec2(${s < 0 ? `${n3(cx + FL / 2)} - P6.x` : `P6.x - ${n3(cx - FL / 2)}`}, P6.y - ${n3(y0)});
        vec4 mu = texture2D(uMu, q9 / vec2(${n3(FL)}, ${n3(FH)}));
        vec2 n9 = (mu.rg * 255.0 - 127.5) / 127.0;
        vec3 l9 = vec3(n9, sqrt(max(0.04, 1.0 - dot(n9, n9))));
        float fig = smoothstep(0.12, 0.2, mu.a) + step(mu.a, 0.05);
        float cz = 0.5 + 0.5 * sin((q9.y * 0.8 + q9.x * 0.6) * 88.0 + 5.0 * ru6(q9 * 5.0));
        float bruto = (0.45 + 0.8 * t6.r) * (0.84 + 0.4 * cz * ru6(q9 * 3.0 + 4.0));
        alb6 = 0.36 * mu.b * 1.25 * mu.a * mix(bruto, 0.84 + 0.24 * t6.r, min(1.0, fig));
        float fr = max(dot(l9, normalize(vec3(0.42, 0.62, 0.66))), 0.0);
        ex6 = 0.3 * ex6 + 0.14 + 2.0 * fr * fr;
      } else alb6 *= 0.6;` });
    const [antes, chave] = [mat.onBeforeCompile.bind(mat), mat.customProgramCacheKey.bind(mat)];
    mat.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.uniforms.uMu = { value: t };
      sh.fragmentShader = `uniform sampler2D uMu;\n${sh.fragmentShader}`;
    };
    mat.customProgramCacheKey = () => `${chave()}|viga12|${lado}`;
    // a malha: a altura de verdade, de 2,5 em 2,5 cm; a borda da laje, partida
    const [pos, nor]: [number[], number[]] = [[], []];
    const em = (a: number, y: number, d: number) => V(s < 0 ? cx + FL / 2 - a : cx - FL / 2 + a, y0 + y, S.fila.z + s * (G.prof / 2 - 0.012 + d));
    const quad = (p: THREE.Vector3[], m: THREE.Vector3) => {
      const vira = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(m) < 0;
      for (const q of vira ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) (pos.push(p[q].x, p[q].y, p[q].z), nor.push(m.x, m.y, m.z));
    };
    const P = 0.025;
    const [nx, ny] = [Math.round(FL / P), Math.round(FH / P)];
    const quebra = (v: number, k: number) => 0.004 + 0.018 * vn(v * 6, k) + 0.01 * vn(v * 17, k + 5);
    const X = (u: number, j: number) => (u === 0 ? quebra(j * P, 3) : u === nx ? FL - quebra(j * P, 41) : u * P);
    const Y = (u: number, j: number) => (j === 0 ? quebra(u * P, 13) : j === ny ? FH - quebra(u * P, 27) : (j / ny) * FH);
    const Z = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let u = 0; u <= nx; u++) Z[j * (nx + 1) + u] = u === 0 || u === nx || j === ny || j === 0 ? ZC - 0.01 : alturaEm(R, X(u, j), Y(u, j));
    const alt = (u: number, j: number) => Z[j * (nx + 1) + u];
    const v = (u: number, j: number) => em(X(u, j), Y(u, j), 0.014 + alt(u, j));
    const fora = V(0, 0, s);
    for (let j = 0; j < ny; j++) {
      let u0 = 0;
      const liso = (u: number) => u > 0 && u < nx - 1 && j > 0 && j < ny - 1 && Math.max(...[[u, j], [u + 1, j], [u, j + 1], [u + 1, j + 1]].map(([a, b]) => Math.abs(alt(a, b) - alt(u0, j)))) < 0.003;
      while (u0 < nx) {
        let u1 = u0 + 1;
        if (liso(u0)) while (liso(u1)) u1++;
        quad([v(u0, j), v(u1, j), v(u1, j + 1), v(u0, j + 1)], fora);
        u0 = u1;
      }
    }
    const beira = (a: [number, number], b: [number, number], n: THREE.Vector3) => quad([em(X(...a), Y(...a), 0), v(...a), v(...b), em(X(...b), Y(...b), 0)], n);
    for (let j = 0; j < ny; j++) (beira([0, j], [0, j + 1], V(-s, 0, 0)), beira([nx, j], [nx, j + 1], V(s, 0, 0)));
    for (let u = 0; u < nx; u++) (beira([u, 0], [u + 1, 0], V(0, -1, 0)), beira([u, ny], [u + 1, ny], V(0, 1, 0)));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
    const m = enfeite(new THREE.Mesh(g, mat));
    kit.group.add(m);
    kit.surfaces.push(m);
    return { m, lado };
  });
}
