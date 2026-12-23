// A ARTE DE «COM LICENÇA» (cap. 5, s8; docs/cap5/arte.md). O puzzle, as colisões e o bloco SALA ficam em c5comlicenca.ts; a cena, em licencaCena.ts.
//  · A LUZ: uma só, fria, a da janela alta do norte. Ela cai no chão polido, e o chão a devolve para as paredes; mais que todas, para a do leste, que
//    é polida. É conta no shader (`luz8`). Fogo, só dois: um na parede da entrada, um ao lado da porta.
//  · A JANELA dá para o abismo: por ela se vê, a 30 m, a beira da s4 (de onde ele a viu primeiro), com o fogo que arde em cima do atalho. É um raio por ponto
//    até as paredes de lá (`vista8`): nenhuma sala a mais se desenha.
//  · O CHÃO: 7 × 8 lajes polidas, de dois tons quase iguais, com a junta sempre de um pixel ou mais (é por elas que se conta). Espelha as pedras, os
//    pilares e a janela. Em volta, o caminho áspero; na faixa do leste, o rego de quem andou ali de um lado para o outro.
//  · A PAREDE DO LESTE: lajes lisas, rentes, todas iguais. Uma delas se abre; nada nela diz isso.
//  · O QUE ANDA é claro e de quinas gastas; O QUE NÃO ANDA é a rocha da parede, bruta.
//  · QUEM ESPEROU: tocos de vela, no canto do noroeste. Mais nada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { bocaGeo, type Boca } from '../abismo';
import { aguaQual } from '../agua';
import { noise3, rng } from '../fundo';
import { fineDust, fxDim, lightShaft } from '../fx';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import { chao5, pisoCom, rocha5, type Luz5, type Telas5 } from './c5arte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const f1 = (v: number) => v.toFixed(3);
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];

export interface Medidas8 {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  cam: number; // a altura do caminho
  tab: [number, number, number, number, number]; // o chão polido (x0, z0, x1, z1) e o lado da laje
  pilares: [number, number][]; // o meio de cada um
  pilar: [number, number]; // meia largura, altura
  laje: { z: number; larg: number; alto: number }; // a que se abre
  porta: number; // o x da porta do sul
}
export const JANELA8: Boca = { c: V(0, 2.9, -14), n: [0, 1], w: 2.3, h: 2.6, prof: 1.5, janela: true, aro: 0.42 };

// ══ A LUZ DA JANELA ══ direta (um leque que desce para o sul) e devolvida pelo chão polido
const LUZ8 = `
  float luz8(vec3 p, vec3 n, float volta){
    vec3 L = vec3(0.0, 4.6, -14.9) - p; float d2 = dot(L, L); L *= inversesqrt(d2);
    float c = dot(-L, vec3(0.0, -0.36, 0.933));
    float f = (0.25 + 0.75 * max(dot(n, L), 0.0)) * smoothstep(0.35, 0.95, c) * 1.5 / (1.0 + d2 * 0.02);
    // (o chão: uma fonte larga e baixa, no meio dele)
    vec3 B = vec3(clamp(p.x, -3.5, 3.0), -0.8, clamp(p.z, -9.5, -2.5)) - p; float b2 = dot(B, B); B *= inversesqrt(b2);
    f += volta * max(dot(n, B) + 0.15, 0.0) / (1.0 + b2 * 0.05);
    return f;
  }`;

// A PEDRA: a `rocha5` mais a luz da janela. `leste` = as lajes lisas; `local` = o desenho é da peça (ela anda com ele; o vetor é onde ele começa)
export function rocha8(U: Luz5, o: { claro?: number; brilho?: number; sulcos?: number; neutra?: boolean; volta?: number; leste?: Medidas8; local?: THREE.Vector3; cor?: boolean }) {
  const m = rocha5(U, { claro: o.claro ?? 1, brilho: o.brilho ?? 1, sulcos: o.sulcos ?? 1, neutra: o.neutra });
  if (o.cor) m.vertexColors = true;
  const antes = m.onBeforeCompile;
  const L = o.leste;
  const lajes = L
    ? `
        {
          // AS LAJES: todas da largura da que se abre; em cima, duas fiadas desencontradas. A junta tem sempre um pixel, longe ou perto
          float y8 = vP5.y - ${f1(L.cam + L.laje.alto)};
          float fi = y8 < 0.0 ? 0.0 : 1.0 + floor(y8 / 1.9);
          float u8 = (vP5.z - ${f1(L.laje.z)}) / ${f1(L.laje.larg)} + 0.5 + 0.5 * mod(fi, 2.0);
          float dz8 = abs(fract(u8 + 0.5) - 0.5) * ${f1(L.laje.larg)};
          float dy8 = y8 < 0.0 ? min(-y8, abs(vP5.y - ${f1(L.cam)})) : abs(fract(y8 / 1.9 + 0.5) - 0.5) * 1.9;
          vec2 w8 = 0.011 + 0.5 * vec2(fwidth(vP5.z), fwidth(vP5.y));
          float j8 = max(1.0 - smoothstep(w8.x * 0.7, w8.x * 1.1, dz8), 1.0 - smoothstep(w8.y * 0.7, w8.y * 1.1, dy8));
          float t8 = fract(sin(floor(u8) * 12.9 + fi * 78.2) * 437.5);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vec3(0.128, 0.117, 0.17), 0.7) * (0.95 + 0.1 * t8);
          diffuseColor.rgb *= 1.0 - 0.5 * j8;
        }`
    : '';
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('uniform vec3 uOrig;', 'uniform vec3 uOrig; varying vec3 vR8;');
    if (o.local) {
      sh.uniforms.uDesl = { value: o.local };
      sh.vertexShader = sh.vertexShader.replace('uniform vec3 uOrig;', 'uniform vec3 uOrig; uniform vec3 uDesl;').replace('vP5 = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrig;', 'vP5 = transformed + uDesl; vR8 = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrig;');
    } else sh.vertexShader = sh.vertexShader.replace('- uOrig; vG5', '- uOrig; vR8 = vP5; vG5');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `varying vec3 vR8; ${LUZ8}\nvoid main() {`)
      .replace('diffuseColor.rgb *= mix(liso, lav, l5);', `diffuseColor.rgb *= mix(liso, lav, l5);${lajes}`)
      .replace(/totalEmissiveRadiance \+= diffuseColor\.rgb \* uFrio \* \(c \+ f \* 1\.1 \+ r\) \* uDimA;/, `totalEmissiveRadiance += diffuseColor.rgb * (uFrio * c * 0.4 + vec3(0.9, 0.95, 1.2) * luz8(vR8, n, ${f1(o.volta ?? 0.5)}) * 0.95) * uDimA;`);
    // (o claro da pedra para no lavanda: acima dele a paleta só tem o creme do fogo)
    if (o.neutra) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float l8 = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight = mix(outgoingLight, l8 * vec3(0.99, 0.96, 1.2), smoothstep(0.25, 0.42, l8)) * min(1.0, 0.44 / max(l8, 0.01));\n#include <opaque_fragment>');
    // (a luz de verdade, a leste, é para ele: a pedra em volta já tem a da janela. A parede das lajes não a recebe: a sombra na beira de uma só a denunciaria)
    if (L || !o.local) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n float so8 = ${L ? '0.0' : 'mix(1.0, 0.3, smoothstep(-1.0, 3.5, vR8.x))'}; reflectedLight.directDiffuse *= so8; reflectedLight.directSpecular *= so8;`);
  };
  const chave = `rocha8|${m.customProgramCacheKey()}|${L ? 1 : 0}${o.local ? 1 : 0}|${o.volta ?? 0.5}`;
  m.customProgramCacheKey = () => chave;
  return m;
}

// ══ O CHÃO ══
const REGO: [number, number][] = [[4.95, -1.0], [5.75, -1.9], [6.25, -3.1], [6.32, -5], [6.28, -7], [6.34, -8.8], [6.2, -11.2]];
function pinta8(M: Medidas8) {
  const [tx0, tz0, tx1, tz1, L] = M.tab;
  return ({ g, mg, px, pz, m, r }: Telas5) => {
    const C = M.caixa;
    // o caminho em volta: lajes ásperas, a beira gasta do lado do chão polido
    const faixas = [[C.X0, C.Z0, tx0, C.Z1], [tx0, C.Z0, tx1, tz0], [tx1, C.Z0, C.X1, C.Z1]];
    faixas.forEach(([x0, z0, x1, z1], k) => {
      g.save();
      g.beginPath();
      g.rect(px(x0), pz(z0), (x1 - x0) * m, (z1 - z0) * m);
      g.clip();
      g.fillStyle = 'rgba(96,88,116,0.35)';
      g.fillRect(px(x0), pz(z0), (x1 - x0) * m, (z1 - z0) * m);
      const deitada = k === 1;
      const [a0, a1, b0, b1] = deitada ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
      const n = b1 - b0 > 2.4 ? 2 : 1;
      for (let f = 0; f < n; f++) {
        const [q0, q1] = [b0 + ((b1 - b0) * f) / n, b0 + ((b1 - b0) * (f + 1)) / n];
        for (let a = a0 - r() * 0.8; a < a1; ) {
          const w = 0.95 + r() * 0.75;
          const [X, Z, W, H] = deitada ? [px(a), pz(q0), w * m, (q1 - q0) * m] : [px(q0), pz(a), (q1 - q0) * m, w * m];
          g.fillStyle = r() < 0.5 ? `rgba(18,15,27,${0.05 + r() * 0.2})` : `rgba(150,140,176,${0.03 + r() * 0.1})`;
          g.fillRect(X, Z, W, H);
          g.fillStyle = 'rgba(14,12,21,0.9)';
          g.fillRect(X, Z, W, 2);
          g.fillRect(X, Z, 2, H);
          g.fillStyle = 'rgba(158,148,188,0.28)';
          g.fillRect(X + 2, Z + 2, W - 2, 1);
          a += w;
        }
      }
      g.restore();
    });
    // O REGO: muitos traços por cima uns dos outros: a beira escura, o fundo claro e liso. Nasce onde ele espera e se perde ao longo da parede
    const traco = (G: CanvasRenderingContext2D, larg: number, cor: string, k: number, dx = 0) => {
      const some = G.createLinearGradient(0, pz(-5.5), 0, pz(-11)); // (sem ponta: um rego que acabasse num lugar apontaria para ele)
      some.addColorStop(0, `rgba(${cor},${k})`);
      some.addColorStop(1, `rgba(${cor},0)`);
      G.strokeStyle = some;
      G.lineWidth = larg * m;
      G.lineCap = G.lineJoin = 'round';
      G.beginPath();
      REGO.forEach(([x, z], i) => (i ? G.lineTo(px(x) + dx, pz(z)) : G.moveTo(px(x) + dx, pz(z))));
      G.stroke();
    };
    for (let k = 0; k < 5; k++) traco(g, 1.35 - k * 0.09, '12,10,19', 0.13, -2);
    for (let k = 0; k < 6; k++) traco(g, 0.92 - k * 0.1, '150,141,178', 0.12, 1);
    traco(g, 0.3, '172,163,200', 0.18, 2);
    for (let k = 0; k < 4; k++) traco(mg, 0.95 - k * 0.2, '255,255,255', 0.18);
    // (o lugar de esperar: dois pés de largura, mais fundo)
    for (const [R, cor] of [[0.52, 'rgba(12,10,19,0.35)'], [0.42, 'rgba(150,141,178,0.28)'], [0.27, 'rgba(172,163,200,0.25)']] as const) {
      g.fillStyle = cor;
      g.beginPath();
      g.ellipse(px(REGO[0][0]), pz(REGO[0][1]), R * m, R * 0.85 * m, 0.4, 0, 7);
      g.fill();
    }
    // O CHÃO POLIDO: dois tons quase iguais, manchas sem direção (nada diz por onde se empurra)
    for (let z = tz0, j = 0; z < tz1 - 0.01; z += L, j++)
      for (let x = tx0, i = 0; x < tx1 - 0.01; x += L, i++) {
        const k = ((i + j) % 2 ? 1 : 0.8) * (0.97 + 0.06 * r());
        g.fillStyle = `rgb(${Math.round(70 * k)},${Math.round(64 * k)},${Math.round(90 * k)})`;
        g.fillRect(px(x), pz(z), L * m, L * m);
        for (let q = 0; q < 46; q++) {
          g.fillStyle = r() < 0.5 ? 'rgba(20,17,30,0.16)' : 'rgba(160,150,190,0.08)';
          g.fillRect(Math.round(px(x) + r() * (L * m - 6)), Math.round(pz(z) + r() * (L * m - 6)), 1 + r() * 5, 1 + r() * 4);
        }
      }
    mg.fillStyle = '#d8d8d8';
    mg.fillRect(px(tx0), pz(tz0), (tx1 - tx0) * m, (tz1 - tz0) * m);
  };
}
const NP = 11;
function piso8(U: Luz5, M: Medidas8, pecas: { value: THREE.Vector4[] }, alto: { value: THREE.Vector2[] }) {
  const m = chao5(U, M.caixa, { paradas: [], faixas: [], larg: 0.9, seed: 5801, pinta: pinta8(M) });
  const antes = m.onBeforeCompile;
  const [tx0, tz0, tx1, tz1, L] = M.tab;
  const baixa = aguaQual().q === 'baixa';
  const J = JANELA8;
  m.onBeforeCompile = (sh: Sh, r) => {
    antes.call(m, sh, r);
    Object.assign(sh.uniforms, { uPeca: pecas, uPecaH: alto });
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `uniform vec4 uPeca[${NP}]; uniform vec2 uPecaH[${NP}]; ${LUZ8}\nvoid main() {`)
      .replace(
        'outgoingLight = frio5(outgoingLight, 0.9);',
        `outgoingLight += diffuseColor.rgb * vec3(0.9, 0.95, 1.2) * luz8(vP5, vec3(0.0, 1.0, 0.0), 0.0) * 0.9 * uDimA;
        outgoingLight = frio5(outgoingLight, 0.9);
        if (vP5.y < 0.05 && vP5.x > ${f1(tx0)} && vP5.x < ${f1(tx1)} && vP5.z > ${f1(tz0)}) {
          ${baixa ? '' : `
          // O ESPELHO: o raio devolvido até a primeira pedra ou a janela
          vec3 R8 = normalize(vP5 - vE5); R8.y = -R8.y;
          R8.xz += 0.012 * vec2(sin(vP5.z * 9.0 + vP5.x * 2.0), sin(vP5.x * 8.0 - vP5.z * 3.0));
          vec2 inv = 1.0 / (R8.xz + vec2(1e-5));
          float tm = 60.0; vec3 e8 = vec3(0.0);
          for (int i = 0; i < ${NP}; i++) {
            vec2 a = (uPeca[i].xy - uPeca[i].zw - vP5.xz) * inv; vec2 b = (uPeca[i].xy + uPeca[i].zw - vP5.xz) * inv;
            vec2 t0 = min(a, b); vec2 t1 = max(a, b);
            float ta = max(t0.x, t0.y); float tb = min(t1.x, t1.y);
            if (tb < ta || ta < 0.0 || ta > tm || ta * R8.y > uPecaH[i].x) continue;
            tm = ta; e8 = uPecaH[i].y * vec3(0.95, 0.93, 1.2) * (t0.x > t0.y ? 0.72 : 1.0);
          }
          if (R8.z < 0.0) {
            float tj = (${f1(J.c.z)} - vP5.z) / R8.z;
            if (tj < tm) {
              vec2 h8 = vP5.xy + R8.xy * tj - vec2(${f1(J.c.x)}, ${f1(J.c.y + J.h * 0.5)});
              float bl = 0.12 + tj * 0.03;
              e8 += vec3(0.42, 0.46, 0.7) * smoothstep(${f1(J.w / 2)} + bl, ${f1(J.w / 2)} - bl, abs(h8.x)) * smoothstep(${f1(J.h / 2)} + bl * 2.0, ${f1(J.h / 2)} - bl, abs(h8.y));
            }
          }
          outgoingLight += e8 * (0.14 + 0.8 * pow(1.0 - max(R8.y, 0.0), 2.5)) * uDimA;`}
          // AS JUNTAS: 3 cm, e nunca menos de um pixel
          vec2 q8 = (vP5.xz - vec2(${f1(tx0)}, ${f1(tz0)})) / ${f1(L)};
          vec2 d8 = abs(fract(q8 + 0.5) - 0.5) * ${f1(L)};
          vec2 w8 = 0.016 + 0.55 * fwidth(vP5.xz);
          vec2 k8 = 1.0 - smoothstep(w8 * 0.75, w8 * 1.1, d8);
          outgoingLight *= 1.0 - 0.8 * max(k8.x, k8.y);
        }`,
      );
  };
  const chave = `piso8|${m.customProgramCacheKey()}`;
  m.customProgramCacheKey = () => chave;
  void tz1;
  return m;
}

// ══ A VISTA DA JANELA ══ as medidas do abismo nas coordenadas desta sala (abismo = sala + (-6,5; 17; 18)): a parede do norte em z -44, a do oeste em x -5,5, a do
// leste em x 18,5; a beira da s4 é o vão de y 7 a 14, e o fogo dela arde em (0,2; 11; -48,5)
function vista8(U: Luz5) {
  return new THREE.ShaderMaterial({
    uniforms: { uOrig: U.uOrig, uT: U.uT, uDim: fxDim },
    vertexShader: 'uniform vec3 uOrig; varying vec3 vP; varying vec3 vE; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz - uOrig; vE = cameraPosition - uOrig; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; uniform float uDim; varying vec3 vP; varying vec3 vE;
      void main(){
        vec3 R = normalize(vP - vE);
        float tz = (-44.0 - vE.z) / min(R.z, -0.001);
        float tx = R.x > 0.0 ? (18.5 - vE.x) / max(R.x, 1e-4) : (-5.5 - vE.x) / min(R.x, -1e-4);
        float t = min(tz, tx);
        vec3 p = vE + R * t;
        float a = tz < tx ? p.x : p.z;
        // a rosca: os sulcos largos descem todos para o mesmo lado, e a água, lá embaixo, os clareia por baixo
        float s = sin((p.y + a * 0.17 + 0.5 * sin(a * 0.3)) * 2.3);
        float agua = 1.0 - smoothstep(2.0, 30.0, p.y);
        vec3 c = vec3(0.13, 0.135, 0.22) * (0.5 + 0.3 * s + 1.9 * agua * agua);
        if (tz < tx && p.y > 7.0 && p.y < 14.0) {
          // a beira: o vão escuro, o lábio claro do chão e, no fundo, o fogo
          vec3 q = vE + R * ((-48.5 - vE.z) / R.z);
          c = vec3(0.022, 0.02, 0.04);
          float d = length((q.xy - vec2(0.2, 11.1)) * vec2(1.0, 0.75));
          c += vec3(0.5, 0.2, 0.07) * (0.85 + 0.15 * sin(uT * 7.0) * sin(uT * 4.3)) * exp(-d * d * 0.5) * 0.55;
          if (d < 0.42) c = vec3(1.0, 0.62, 0.2);
          c += vec3(0.2, 0.2, 0.31) * smoothstep(7.6, 7.0, p.y) + vec3(0.12, 0.125, 0.2) * smoothstep(13.0, 14.0, p.y);
        }
        gl_FragColor = vec4(c * uDim, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// ══ AS FORMAS ══
// uma pedra que anda: a caixa dela com as quinas comidas de tanto bater (o meio no chão)
export const pedraQueAnda = (a: number, h: number, f: number) => new RoundedBoxGeometry(2 * a, h, 2 * f, 2, 0.075).translate(0, h / 2, 0);
// um toco da rocha: dentro da caixa dele, a volta mordida e o alto quase plano
function tocoGeo(x: number, z: number, a: number, h: number, zMax: number) {
  const f = Math.min(a, zMax - z);
  const g = new THREE.BoxGeometry(2 * a, h, a + f, 6, 5, 6);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [u, v, w] = [p.getX(i) / a, p.getY(i) / h + 0.5, (2 * p.getZ(i)) / (a + f)];
    const q = (Math.abs(u) ** 5 + Math.abs(w) ** 5) ** 0.2 || 1;
    const k = (Math.max(Math.abs(u), Math.abs(w)) / q) * (0.995 - 0.13 * Math.max(0, 0.35 + noise3(u * 2.3 + x, v * 2.6, w * 2.3 + z, 88)) - 0.05 * v ** 5);
    p.setXYZ(i, u * k * a, h * (v - 0.5) - (v > 0.99 ? 0.05 * Math.max(0, 0.3 + noise3(u * 2 + x, 7, w * 2 + z, 89)) + 0.05 * Math.max(Math.abs(u), Math.abs(w)) ** 6 : 0), (w * k * (a + f)) / 2);
  }
  const s = g.toNonIndexed(); // (facetas: a rocha que ninguém cortou)
  s.computeVertexNormals();
  return s.translate(x, h / 2, z + (f - a) / 2);
}

export function arteComLicenca(kit: Kit, U: Luz5, B: Batch, M: Medidas8, R: { rocha: THREE.Material; leste: THREE.Material; bruta: THREE.Material }) {
  const { X0, X1, Z0, Z1 } = M.caixa;
  const [tx0, tz0, tx1, , ] = M.tab;
  const poe = (g: THREE.BufferGeometry, mat: THREE.Material, plano = false) => {
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.userData.noShadow = m.userData.noCollide = true;
    m.userData.noPlan = !plano;
    kit.group.add(m);
    return m;
  };
  // ── O CHÃO ── um material só: o polido embaixo, o caminho um dedo acima
  const pecas = { value: Array.from({ length: NP }, () => new THREE.Vector4(99, 99, 0.01, 0.01)) };
  const alto = { value: Array.from({ length: NP }, () => new THREE.Vector2(0, 0)) };
  M.pilares.forEach(([x, z], i) => {
    pecas.value[5 + i]?.set(x, z, M.pilar[0] - 0.04, M.pilar[0] - 0.04);
    alto.value[5 + i]?.set(M.pilar[1], 0.035);
  });
  const PISO = piso8(U, M, pecas, alto);
  const furo = [tx0, tz0, tx1, Z1];
  kit.add(pisoCom({ X0: tx0, X1: tx1, Z0: tz0, Z1 }, [], PISO));
  const caminho = pisoCom(M.caixa, [furo], PISO);
  caminho.position.y = M.cam;
  kit.add(caminho);

  // ── A PAREDE DO NORTE com a janela ──
  const j = JANELA8;
  {
    const [a0, a1, y0, y1] = [j.c.x - j.w / 2 - 0.25, j.c.x + j.w / 2 + 0.25, j.c.y - 0.25, j.c.y + j.h + 0.25];
    const parede = (x0: number, x1: number, ya: number, yb: number) => void B.stone(x1 - x0, yb - ya, 0.6, R.rocha, (x0 + x1) / 2, (ya + yb) / 2, Z0 - 0.3);
    parede(X0 - 0.6, a0, 0, M.H);
    parede(a1, X1 + 0.6, 0, M.H);
    parede(a0, a1, 0, y0);
    parede(a0, a1, y1, M.H);
    const g = bocaGeo(j, true).toNonIndexed();
    // (por dentro do túnel a luz é a de lá: mais clara para o fundo)
    const [p, c] = [g.attributes.position, g.attributes.color];
    for (let i = 0; i < p.count; i++) {
      const k = p.getZ(i) < Z0 - 0.05 ? 1.5 + Math.min(1, (Z0 - p.getZ(i)) / 1.2) * 1.4 : 1.15;
      c.setXYZ(i, k, k, k);
    }
    poe(g, rocha8(U, { claro: 1.25, sulcos: 0, neutra: true, cor: true }));
    poe(new THREE.PlaneGeometry(j.w + 0.6, j.h + 0.6).translate(j.c.x, j.c.y + j.h / 2, Z0 - j.prof + 0.02), vista8(U));
    lightShaft(kit.group, V(0, j.c.y + j.h * 0.55, Z0 - 0.3), V(0.3, 0.2, -5.8), 0.85, 2.1, 0xb0b4d0, 0.06);
    if (aguaQual().q !== 'baixa') fineDust(kit.group, V(0, j.c.y + j.h * 0.55, Z0), V(0.2, 1.2, -8), 0.7, 1.5, 46, 0xb8b8c8, 0.5);
  }

  // ── A PAREDE DO LESTE ── com o vão da laje que se abre (a cena é quem a move)
  {
    // (o vão é do tamanho exato dela: numa fresta, o contorno do desenho riscaria de preto só a ela)
    const [z0, z1, y] = [M.laje.z - M.laje.larg / 2 + 0.0155, M.laje.z + M.laje.larg / 2 - 0.0155, M.cam + M.laje.alto - 0.0105];
    B.stone(0.6, M.H, z0 - Z0, R.leste, X1 + 0.3, M.H / 2, (Z0 + z0) / 2);
    B.stone(0.6, M.H, Z1 + 0.6 - z1, R.leste, X1 + 0.3, M.H / 2, (z1 + Z1 + 0.6) / 2);
    B.stone(0.6, M.H - y, z1 - z0, R.leste, X1 + 0.3, (M.H + y) / 2, (z0 + z1) / 2);
    poe(new THREE.BoxGeometry(0.14, 0.03, z1 - z0).translate(X1 + 0.073, M.cam - 0.005, (z0 + z1) / 2), R.leste).receiveShadow = false; // (o pé dela não encosta no chão)
  }
  // A PASSAGEM, atrás da laje: um corredor baixo que vira degraus e some. Só se desenha com ela aberta
  const dentro: THREE.BufferGeometry[] = [];
  {
    const z = M.laje.z;
    const l = M.laje.larg / 2;
    const cx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, k: number) => {
      const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      const n = g.attributes.normal;
      const p = g.attributes.position;
      const c = new Float32Array(n.count * 3);
      for (let i = 0; i < n.count; i++) {
        const q = k * (n.getY(i) > 0.5 ? 1.5 : 1) * Math.max(0.12, 1 - (p.getX(i) - X1) / 1.75);
        c.set([q * 0.93, q * 0.88, q * 1.25], i * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      dentro.push(g);
    };
    const y = M.cam;
    cx(X1 + 0.18, X1 + 1.25, y - 0.05, y + 0.004, z - l, z + l, 0.05);
    for (let k = 0; k < 3; k++) cx(X1 + 1.2 + k * 0.16, X1 + 1.69, y, y + 0.17 * (k + 1), z - l + 0.02, z + l - 0.02, 0.075);
    // (o segundo arco, mais estreito)
    cx(X1 + 0.95, X1 + 1.12, y, y + 2.36, z - l + 0.01, z - l + 0.13, 0.055);
    cx(X1 + 0.95, X1 + 1.12, y, y + 2.36, z + l - 0.13, z + l - 0.01, 0.055);
    cx(X1 + 0.95, X1 + 1.12, y + 2.14, y + 2.38, z - l + 0.01, z + l - 0.01, 0.045);
  }
  const passagem = poe(mergeGeometries(dentro)!, new THREE.MeshBasicMaterial({ vertexColors: true }));
  passagem.visible = false;

  // ── OS TOCOS DE ROCHA ──
  for (const [x, z] of M.pilares) B.add(new THREE.Mesh(tocoGeo(x, z, M.pilar[0], M.pilar[1], Z1), R.bruta));

  // ── QUEM ESPEROU ── os tocos de vela, gastos até o fim, no canto
  {
    const r = rng(8088);
    const gs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const [x, z, h] = [X0 + 1.5 + r() * 1.5, Z0 + 0.25 + r() * 0.4, 0.03 + r() * r() * 0.16];
      gs.push(new THREE.CylinderGeometry(0.028, 0.036, h, 6).translate(x, M.cam + h / 2, z), new THREE.CylinderGeometry(0.05 + r() * 0.03, 0.08 + r() * 0.05, 0.016, 7).translate(x, M.cam + 0.008, z));
    }
    poe(mergeGeometries(gs)!, new THREE.MeshLambertMaterial({ color: 0x9c8c78 }));
  }
  return {
    // (o reflexo acompanha as pedras: `i` 0..4)
    peca(i: number, x: number, z: number, a: number, f: number, h: number) {
      pecas.value[i].set(x, z, a, f);
      alto.value[i].set(h, 0.3);
    },
    passagem: (k: number) => void (passagem.visible = k > 0.001),
  };
}
