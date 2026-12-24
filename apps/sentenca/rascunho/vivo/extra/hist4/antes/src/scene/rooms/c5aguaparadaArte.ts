// A ARTE DE «ÁGUA PARADA» (cap. 5, s6; docs/cap5/arte.md). A sala, as colisões e a cena ficam em c5aguaparada.ts e notaCena.ts; aqui, só o que se vê.
//  · UMA LUZ SÓ: uma racha sobe da fenda dele pela parede do oeste, dobra com o teto e, lá em cima, deixa entrar a claridade fria. Ela cai na laje, na água
//    em frente e, devolvida pela água, volta fraca para o teto. É conta no shader da rocha (`rocha6`); a luz de verdade, sem sombra, é uma só, para ele.
//  · A ROCHA GASTA (`casca`): a volta inteira da sala numa malha: o pé cavado pela água, os cantos redondos, o alto que se fecha em abóbada.
//  · AS ÁGUAS ANTIGAS: linhas claras, no nível exato, à volta da sala toda, cada vez mais juntas: a água parou de baixar. Na coluna, numa delas, uma argola
//    com um resto de corda: já se amarrou alguma coisa ali em cima.
//  · QUEM PASSOU: a argola e, na beira, o côncavo de quem se ajoelhou para beber, com uma cuia. Mais nada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { aguaQual } from '../agua';
import { fbm, noise3 } from '../fundo';
import { fineDust, lightShaft } from '../fx';
import type { Kit } from '../kit';
import type { Box } from '../types';
import { rocha5, type Luz5 } from './c5arte';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ss = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;

export interface Medidas6 {
  sala: [number, number, number, number, number]; // X0, X1, Z0, Z1, altura
  agua: number;
  marg: { y: number; z1: number };
  sac: { y: number; x1: number; z0: number };
  esc: { x1: number; zLow: number; n: number };
  laje: { x0: number; z0: number; z1: number; y: number };
  lingua: { a: number[]; b: number[]; w: number };
  para: [number, number, number]; // onde a folha para
  porta: number; // o x da porta do sul
}

// ══ A LUZ ══ de onde ela vem (o alto da racha) e para onde cai
const FONTE = V(8.0, 11.5, -6.7);
export const POCA_DE_LUZ = { x: 7.6, z: -6.9 };
// as águas antigas (m, na altura da sala): [altura, espessura]
const LINHAS: [number, number][] = [[1.42, 0.035], [2.2, 0.045], [3.35, 0.05], [5.0, 0.07], [7.1, 0.08], [9.6, 0.1]];
export const ARGOLA_Y = LINHAS[3][0];

const GIRO = { value: new THREE.Matrix3() }; // (do mundo para a sala)
const f1 = (v: number) => v.toFixed(3);
// A PEDRA DA SALA: a `rocha5` com outra conta de luz e as linhas das águas. `lisa` = o que se pisa e onde a folha escorrega (sem linhas; com o rastro de quem
// passou e o brilho comprido da racha)
export function rocha6(U: Luz5, M: Medidas6, o: { claro?: number; brilho?: number; sulcos?: number; lisa?: boolean }) {
  const m = rocha5(U, { claro: o.claro ?? 1, brilho: o.brilho ?? 1, sulcos: o.sulcos ?? 0.3 });
  const antes = m.onBeforeCompile;
  const baixa = aguaQual().q === 'baixa';
  const X0 = M.sala[0];
  // o caminho gasto na margem: do pé da escada até onde se para, e dali à porta; e o risco da folha, do pé da língua até lá
  const T = (a: number[], b: number[]) => `vec4(${[...a, ...b].map(f1).join(', ')})`;
  const pe = [(X0 + M.esc.x1) / 2, M.esc.zLow - 0.2];
  const meio = [M.para[0] - 3.2, M.para[2] + 0.5];
  const passos = [T(pe, [pe[0] + 0.7, -13.4]), T([pe[0] + 0.7, -13.4], meio), T(meio, [M.para[0], M.para[2]]), T([M.para[0], M.para[2]], [M.porta, M.sala[2]])];
  const perto = passos.map((s) => 'd = min(d, seg6(vP5.xz, ' + s + '));').join(' ');
  const aguas = LINHAS.map(([h, e], i) => `{ float d = y6 - ${f1(h)}; float k = smoothstep(${f1(e * 1.5)}, ${f1(e * 0.7)}, abs(d)) * (0.45 + 0.55 * falha); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.48, 0.62) * ${f1(1.1 - i * 0.06)}, k * 0.9); diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(-0.5, -${f1(e)}, d) * step(d, 0.0); }`).join(' ');
  const doChao = `
        if (g5.y > 0.6) {
          // (o chão não tem camadas: é liso, com manchas largas)
          diffuseColor.rgb = diffuse * vec3(0.132, 0.117, 0.196) * (0.8 + 0.28 * man6(vP5.xz * 0.55) + 0.16 * man6(vP5.xz * 2.3));
          float d = 9.0;
          if (vP5.y < ${f1(M.marg.y + 0.12)}) {
            ${perto}
            float t6 = (man6(vP5.xz * 1.4) - 0.5) * 0.5;
            gasto6 = smoothstep(0.95, 0.2, d + t6);
            gasto6 = max(gasto6, 0.9 * smoothstep(0.62, 0.3, seg6(vP5.xz, ${T([M.lingua.b[0], M.lingua.b[2]], [M.para[0], M.para[2]])})));
            // a beira molhada
            float m6 = smoothstep(${f1(M.marg.z1 - 0.85)}, ${f1(M.marg.z1 - 0.2)}, vP5.z + t6) * step(${f1(M.esc.x1)}, vP5.x);
            diffuseColor.rgb *= 1.0 - 0.5 * m6;
          } else if (vP5.y > ${f1(M.sac.y - 0.1)} && vP5.x < 0.0) gasto6 = smoothstep(1.3, 0.4, seg6(vP5.xz, ${T([X0, -3], [X0 + 1.5, M.sac.z0])}) + (man6(vP5.xz * 1.4) - 0.5) * 0.5);
          else gasto6 = 0.75;
          diffuseColor.rgb *= mix(0.74, 1.38, gasto6);
        }`;
  const dasLinhas = `
        if (g5.y < 0.75) {
          // AS ÁGUAS ANTIGAS: a crosta clara de cada nível e, embaixo dela, a pedra que ela lavou
          float y6 = vP5.y + (n6 - 1.2) * 0.02;
          float falha = smoothstep(0.35, 1.05, n6 + 0.35 * sin(q5.x * 2.7 + sin(q5.x * 0.9) * 3.0));
          ${aguas}
          diffuseColor.rgb *= 1.0 - 0.55 * smoothstep(${f1(M.agua + 0.34)}, ${f1(M.agua + 0.1)}, y6); // (o pé molhado)
        }`;
  const brilho = `if (n.y > 0.7) {
            // o brilho comprido da racha na pedra gasta
            vec3 R = normalize(vP5 - vE5); R.y = -R.y;
            vec3 F = uFonte - vP5; float dh = length(F.xz);
            float de = (R.x * F.z - R.z * F.x) / max(length(R.xz), 0.05) / (0.5 + dh * 0.1);
            float dv = (R.y * dh / max(length(R.xz), 0.05) - F.y) / 6.5;
            if (dot(R.xz, F.xz) > 0.0) totalEmissiveRadiance += vec3(1.0, 0.985, 1.1) * exp(-de * de - dv * dv) * (0.03 + 0.09 * gasto6) * (1.0 - max(R.y, 0.0)) * uDimA;
          }`;
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    sh.uniforms.uFonte = { value: FONTE };
    sh.uniforms.uGiro = GIRO;
    // (a sala é girada no mundo: a posição volta para as coordenadas dela)
    sh.vertexShader = sh.vertexShader
      .replace('uniform vec3 uOrig;', 'uniform vec3 uOrig; uniform mat3 uGiro;')
      .replace('vP5 = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrig; vG5 = mat3(modelMatrix) * objectNormal; vE5 = cameraPosition - uOrig;', 'vP5 = uGiro * ((modelMatrix * vec4(transformed, 1.0)).xyz - uOrig); vG5 = uGiro * (mat3(modelMatrix) * objectNormal); vE5 = uGiro * (cameraPosition - uOrig);');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        'void main() {',
        `uniform vec3 uFonte;
        const vec3 EIXO = vec3(${f1((POCA_DE_LUZ.x - FONTE.x) / 10.8)}, -0.999, ${f1((POCA_DE_LUZ.z - FONTE.z) / 10.8)});
        float cone6(vec3 p){ return smoothstep(0.9, 0.985, dot(normalize(p - uFonte), EIXO)); }
        // a luz da racha: o miolo que cai na laje, a claridade em volta dele e o que a água parada devolve para cima
        float racha6(vec3 p, vec3 n){
          vec3 L = uFonte - p; float d2 = dot(L, L); L *= inversesqrt(d2);
          float lam = max(dot(n, L), 0.0);
          float c = dot(-L, EIXO);
          // (a laje faz sombra na parede debaixo dela)
          float s = p.y < ${f1(M.laje.y - 0.05)} && p.x > ${f1(M.laje.x0)} ? smoothstep(2.3, 1.5, abs(p.z + 6.5)) * smoothstep(${f1(M.agua)}, 2.6, p.y) : 0.0;
          float f = (lam * 1.7 + 0.12) * smoothstep(0.9, 0.985, c) * (1.0 - s);
          f += (0.3 + 0.7 * lam) * smoothstep(0.15, 0.97, c) * 0.62 / (1.0 + d2 * 0.012) * (1.0 - 0.7 * s);
          // o reflexo dela: o ponto da água por onde a luz passou
          if (p.y > ${f1(M.agua + 0.1)}) {
            vec3 q = vec3(uFonte.x, ${f1(2 * M.agua)} - uFonte.y, uFonte.z) - p;
            vec3 w = p + q * ((p.y - ${f1(M.agua)}) / -q.y);
            float dentro = smoothstep(-0.2, 0.5, w.x - ${f1(M.esc.x1)}) * smoothstep(-0.2, 0.5, w.z - ${f1(M.marg.z1)});
            float onda = 0.8 + 0.2 * sin(w.x * 2.6 + sin(w.z * 1.7 + uT * 0.21) * 1.4) * sin(w.z * 2.1 - uT * 0.17);
            f += (0.25 + 0.75 * max(dot(n, normalize(q)), 0.0)) * cone6(vec3(w.x, 0.0, w.z)) * dentro * onda * 0.36;
          }
          return f;
        }
        float h6(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5); }
        float man6(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h6(i), h6(i + vec2(1.0, 0.0)), f.x), mix(h6(i + vec2(0.0, 1.0)), h6(i + 1.0), f.x), f.y); }
        float seg6(vec2 p, vec4 s){ vec2 a = s.xy; vec2 d = s.zw - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
        void main() {`,
      )
      .replace(
        'diffuseColor.rgb *= mix(liso, lav, l5);',
        `diffuseColor.rgb *= mix(liso, lav, l5);
        float n6 = texture2D(uStrata, vec2(q5.x * 0.13, 0.37 + q5.y * 0.05)).g * 3.0;
        float gasto6 = 0.0;
        ${o.lisa ? doChao : dasLinhas}`,
      )
      .replace(
        /float r = [^;]*;\s*\/\/[^\n]*\n\s*float c = [^;]*;\s*totalEmissiveRadiance \+= [^;]*;/,
        `float c = ${o.lisa ? '0.21' : '0.085 + 0.05 * n.y'};
          float luz6 = racha6(vP5, n);
          totalEmissiveRadiance += diffuseColor.rgb * (uFrio * (c + f * 0.3) + vec3(1.0, 0.985, 1.1) * luz6 * ${o.lisa ? '1.15' : '2.1'}) * uDimA; // (a luz da racha é quase sem cor: violeta e forte, a paleta a leva para o roxo que é só dele)
          ${o.lisa && !baixa ? brilho : ''}`,
      )
      // (a luz de verdade é para ele: a pedra em volta já tem a dela)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n float so6 = mix(1.0, ${o.lisa ? '0.07' : '0.25'}, smoothstep(0.0, 4.0, vP5.x)); reflectedLight.directDiffuse *= so6;`)
      .replace(
        '#include <opaque_fragment>',
        `// a fenda dele: escura logo depois da boca
        outgoingLight *= 1.0 - smoothstep(10.06, 10.5, vP5.x) * smoothstep(8.7, 7.0, vP5.y) * step(3.4, vP5.y) * smoothstep(1.85, 1.45, abs(vP5.z + 6.42));
        outgoingLight *= vec3(0.93, 0.97, 1.05 + 0.1 * smoothstep(0.3, 0.06, dot(outgoingLight, vec3(0.3, 0.55, 0.15))));
        // (o claro da pedra é quase sem cor: o roxo vivo é só dele)
        float l6 = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
        outgoingLight = mix(outgoingLight, l6 * vec3(0.99, 0.97, 1.16), smoothstep(0.1, 0.3, l6) * step(outgoingLight.r, outgoingLight.b));
        outgoingLight *= min(1.0, 0.5 / max(l6, 0.01)); // (e não passa do lavanda claro: acima dele, a paleta só tem o creme do fogo)
        #include <opaque_fragment>`,
      );
  };
  const chave = `rocha6|${m.customProgramCacheKey()}|${o.lisa ? 1 : 0}`;
  m.customProgramCacheKey = () => chave;
  return m;
}

// ══ AS FORMAS ══
type P3 = [number, number, number];
// uma folha (nu × nv) de um ponto (i, j); `pula` = as casas vazias. A frente é o lado de `olha`
export function folha(nu: number, nv: number, P: (i: number, j: number) => P3, olha: (c: THREE.Vector3) => THREE.Vector3, pula?: (i: number, j: number) => boolean) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...P(i, j));
  const [a, b, c, n] = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  let voto = 0;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      if (pula?.(i, j)) continue;
      const q = j * (nu + 1) + i;
      idx.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1);
      a.fromArray(pos, q * 3);
      b.fromArray(pos, (q + nu + 2) * 3);
      n.subVectors(b, a).cross(c.fromArray(pos, (q + nu + 1) * 3).sub(V(0, 0, 0).fromArray(pos, (q + 1) * 3))); // (as diagonais)
      a.add(b).multiplyScalar(0.5);
      voto += n.dot(olha(a).sub(a)) > 0 ? 1 : -1;
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(voto > 0 ? idx : idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]]));
  g.computeVertexNormals();
  return g;
}
const tab = (T: number[][], h: number, k: number) => {
  if (h <= T[0][0]) return T[0][k];
  for (let i = 1; i < T.length; i++) if (h <= T[i][0]) return mix(T[i - 1][k], T[i][k], ss(h, T[i - 1][0], T[i][0]));
  return T[T.length - 1][k];
};
// A RACHA: [a altura ao longo da parede (no alto, ao longo da curva), o meio (z), a meia largura]
const RACHA = [[3.45, -6.5, 0], [3.8, -6.42, 1.45], [5.2, -6.42, 1.46], [6.1, -6.5, 1.15], [6.9, -6.72, 0.55], [7.8, -7.05, 0.2], [8.8, -6.85, 0.15], [9.7, -6.55, 0.26], [10.8, -6.6, 0.46], [12, -6.8, 0.5], [13, -6.7, 0.24], [13.5, -6.65, 0]];

// A VOLTA DA SALA: um caminho só (o norte, o canto redondo, o oeste, o canto, o sul, o leste). Embaixo, no sul e no leste, as paredes são as das portas
function casca(M: Medidas6) {
  const [X0, X1, Z0, Z1, H] = M.sala;
  const quinas: { c: [number, number]; r: number; a0: number }[] = [
    { c: [X1 - 3, Z1 - 3], r: 3, a0: Math.PI / 2 },
    { c: [X1 - 1, Z0 + 1], r: 1, a0: 0 },
    { c: [X0 + 1, Z0 + 1], r: 1, a0: -Math.PI / 2 },
    { c: [X0 + 1, Z1 - 1], r: 1, a0: -Math.PI },
  ];
  const cam: { x: number; z: number; nx: number; nz: number; lado: number }[] = []; // (n: para dentro; lado: 0 norte, 1 oeste, 2 sul, 3 leste, -1 canto)
  let meioDaRacha = -1;
  quinas.forEach((q, k) => {
    const ant = quinas[(k + 3) % 4];
    const ini = [ant.c[0] + Math.cos(ant.a0 - Math.PI / 2) * ant.r, ant.c[1] + Math.sin(ant.a0 - Math.PI / 2) * ant.r];
    const fim = [q.c[0] + Math.cos(q.a0) * q.r, q.c[1] + Math.sin(q.a0) * q.r];
    const L = Math.hypot(fim[0] - ini[0], fim[1] - ini[1]);
    const [nx, nz] = [-Math.cos(q.a0), -Math.sin(q.a0)];
    if (k === 1) {
      // o oeste: as colunas param certas nas duas bordas da racha (dobradas no meio dela)
      const alto = [-3, -3.7, -4.4, -5.05, -5.6, -6.05, -6.5];
      const baixo = [-6.5, -6.95, -7.4, -7.95, -8.6, -9.5, -10.6, -11.8, -13, -14.2, -15.4, -16.4];
      for (const z of alto) cam.push({ x: X1, z, nx, nz, lado: 1 });
      meioDaRacha = cam.length - 1;
      for (const z of baixo) cam.push({ x: X1, z, nx, nz, lado: 1 });
    } else {
      const n = Math.round(L / 0.8);
      for (let i = 0; i < n; i++) cam.push({ x: mix(ini[0], fim[0], i / n), z: mix(ini[1], fim[1], i / n), nx, nz, lado: k });
    }
    const n = q.r > 2 ? 7 : 4;
    for (let i = 0; i < n; i++) {
      const a = q.a0 - (Math.PI / 2) * (i / n);
      cam.push({ x: q.c[0] + Math.cos(a) * q.r, z: q.c[1] + Math.sin(a) * q.r, nx: -Math.cos(a), nz: -Math.sin(a), lado: k === 0 ? 0 : -1 });
    }
  });
  cam.push(cam[0]);
  const A = 3.2;
  const alt = [-1, 0.3, 0.72, 0.95, 1.25, 1.6, 2, 2.4, 2.75, 3.1, 3.45, 3.8, 4.3, 5, 5.6, 6.1, 6.6, 7.2, 7.8, 8.3, 8.8, 9.3, 9.8, 10.3, 10.8, 11.4, 12, 12.6, 13.1, 13.5, 13.83];
  // um ponto da parede: `h` = a altura ao longo dela; `fora` = quanto para dentro da pedra
  const ponto = (i: number, h: number, fora = 0): P3 => {
    const c = cam[i];
    let { x, z } = c;
    if (c.lado === 1) {
      const [m, w] = [tab(RACHA, h, 1), tab(RACHA, h, 2)];
      const t = z + 6.5;
      const s = i <= meioDaRacha ? 1 : -1;
      const k = Math.max(0, 1 - Math.abs(t) / 3.4);
      z = z + (m + 6.5) * k + s * w * k;
    }
    const th = Math.max(0, h - (H - A)) / A;
    let y = h < H - A ? h : H - A + A * Math.sin(th);
    let d = A * (1 - Math.cos(th));
    // o relevo: grande no alto; na água, o pé cavado, com o lábio em cima; e um degrau raso em cada nível antigo
    const larg = noise3(x * 0.16, y * 0.14, z * 0.16, 61) * 0.62 + noise3(x * 0.42, y * 0.3, z * 0.42, 62) * 0.24;
    let livre = 1;
    if (c.lado === 2 || c.lado < 0) livre = ss(h, 4.4, 6.8) * 0.9;
    if (c.lado === 3) livre = ss(h, 6.7, 8.6) * 0.9;
    if (c.lado === 0 && x < M.sac.x1 + 1.5) livre = Math.max(ss(h, 5.6, 7.4), ss(x, M.sac.x1 + 0.1, M.sac.x1 + 1.5));
    if (c.lado === 1) livre = Math.min(1, 0.12 + ss(Math.abs(z + 6.5), 1.7, 3.2) + ss(h, 7, 9)) * (z < -12.6 ? ss(h, 3.4, 5.4) : 1);
    let rel = larg + 0.1;
    for (const [q] of LINHAS) rel += 0.13 * Math.exp(-(((y - q - 0.12) / 0.16) ** 2)) - 0.1 * Math.exp(-(((y - q + 0.25) / 0.22) ** 2));
    const cava = Math.exp(-(((y - 1.35) / 0.75) ** 2));
    rel = rel * (1 - cava) - 0.42 * cava + 0.34 * Math.exp(-(((y - 2.75) / 0.42) ** 2));
    d += rel * livre * (1 - 0.6 * ss(th, 0.9, 1.4)) + 0.012 - fora * Math.cos(th);
    y += fora * Math.sin(th);
    return [x + c.nx * d, y, z + c.nz * d];
  };
  const dentro = () => V(0, 5, -9);
  const gs = [
    folha(cam.length - 1, alt.length - 1, (i, j) => ponto(i, alt[j]), dentro, (i, j) => {
      const l = cam[i].lado;
      if (i === meioDaRacha) return true;
      return ((l === 2 && j < 11) || (l === 3 && j < 16)) && cam[i + 1].lado === l; // (as portas)
    }),
  ];
  // por dentro da racha: as duas bordas entram na pedra (fundas na boca dele, rasas no alto), e o fundo
  const j0 = alt.indexOf(3.45);
  const fundo = (h: number) => tab([[3.4, 1.9], [6.4, 1.9], [7.8, 1.1], [9.3, 0.45], [13.6, 0.4]], h, 1);
  const nj = alt.length - 2 - j0;
  for (const i of [meioDaRacha, meioDaRacha + 1]) gs.push(folha(3, nj, (k, j) => ponto(i, alt[j + j0], (fundo(alt[j + j0]) * k) / 3), (c) => V(c.x, c.y, i === meioDaRacha ? -20 : 8)));
  const claro = folha(1, nj, (k, j) => ponto(meioDaRacha + k, alt[j + j0], fundo(alt[j + j0]) - 0.02), dentro);
  {
    const n = claro.attributes.position.count;
    const cor = new Float32Array(n * 3);
    const [breu, luz] = [new THREE.Color(0x05040a), new THREE.Color(0xaca8c4)];
    const c = new THREE.Color();
    for (let k = 0; k < n; k++) {
      const h = alt[Math.floor(k / 2) + j0];
      c.lerpColors(breu, luz, ss(h, 7.6, 10.6) ** 1.4).toArray(cor, k * 3);
    }
    claro.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  }
  // o teto, com as barrigas que a água deixou
  const [nx, nz] = [14, 14];
  gs.push(
    folha(nx, nz, (i, j) => {
      const x = mix(X0 + 1.4, X1 - 2.75, i / nx);
      const z = mix(Z0 + 1.4, Z1 - 1.4, j / nz);
      const b = Math.min(i, nx - i, j, nz - j) / 3;
      return [x, H + 0.05 - Math.max(0, fbm(x * 0.22, 5, z * 0.22, 44, 2) + 0.35) * 1.3 * Math.min(1, b), z];
    }, dentro),
  );
  return { rocha: mergeGeometries(gs)!, claro };
}

// A LAJE DELE: uma prateleira que a água deixou, com o lábio redondo e o pé que volta para a parede. O alto é plano e fica na altura da caixa dela
function lajeGeo(M: Medidas6, de: number, ate: number) {
  const L = M.laje;
  const X1 = M.sala[1];
  const [rx, rz, cz] = [X1 - L.x0, (L.z1 - L.z0) / 2, (L.z0 + L.z1) / 2];
  const pf: [number, number][] = [[0, 0], [0.5, 0], [0.86, 0.0], [0.965, -0.03], [1.0, -0.14], [0.985, -0.3], [0.9, -0.52], [0.78, -0.85], [0.68, -1.3], [0.6, -1.85], [0.56, -2.5], [0.62, -3.3], [0.7, -4.2]];
  return folha(16, ate - de, (i, k) => {
    const j = k + de;
    const a = (i / 16) * Math.PI;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const e = (Math.abs(c) ** 3.2 + Math.abs(s) ** 3.2) ** (-1 / 3.2);
    const w = j > 3 ? 1 + 0.1 * noise3(c * 2, j * 0.6, s * 2, 12) : 1;
    return [X1 + 0.25 - (rx + 0.25) * s * e * pf[j][0] * w, L.y + pf[j][1], cz + rz * c * e * pf[j][0] * w];
  }, (c) => V(c.x - 4, c.y + (c.y > L.y - 0.1 ? 9 : 0), c.z));
}

// A LÍNGUA: um arco de pedra que ficou de pé, polido por cima. O fundo da calha é a reta por onde a folha desce (`C.lingua` da cena); os lábios sobem 13 cm
function linguaGeo(M: Medidas6) {
  const [a, b] = [V(...(M.lingua.a as P3)), V(...(M.lingua.b as P3))];
  const lado = V(b.z - a.z, 0, a.x - b.x).normalize();
  const w = M.lingua.w / 2;
  const N = 18;
  // (por cima, de um lábio ao outro; depois por baixo, de volta)
  const cima = [-1, -0.88, -0.62, -0.34, 0, 0.34, 0.62, 0.88, 1];
  const baixo: [number, number][] = [[1.02, 0.35], [0.8, 0.8], [0.3, 1], [-0.3, 1], [-0.8, 0.8], [-1.02, 0.35], [-1, 0]];
  const anel = (i: number, j: number): P3 => {
    const t = mix(-0.045, 1.02, i / N);
    const p = a.clone().lerp(b, t);
    p.y = Math.min(p.y, M.laje.y) - 0.012;
    const k = Math.abs(2 * t - 1);
    const grosso = 0.26 + 1.5 * k ** 3;
    const larg = w * (1 + (t < 0.84 ? 0.25 * k ** 4 : 0)) * (1 + 0.05 * noise3(t * 6, j * 0.4, 1, 8));
    const labio = 0.13 * ss(t, -0.045, 0.1) * (1 - ss(t, 0.93, 1.02));
    if (j < cima.length) return p.addScaledVector(lado, cima[j] * larg).setY(p.y + labio * Math.min(1, Math.abs(cima[j]) ** 4 * 1.7)).toArray() as P3;
    const [s, h] = baixo[j - cima.length];
    return p.addScaledVector(lado, s * larg).setY(p.y + labio - (grosso + labio) * h * (h === 0 ? 0 : 1)).toArray() as P3;
  };
  const eixo = (c: THREE.Vector3) => {
    const t = THREE.MathUtils.clamp((c.z - a.z) / (b.z - a.z), 0, 1);
    const p = a.clone().lerp(b, t);
    p.y -= 0.16 + 0.6 * Math.abs(2 * t - 1) ** 3;
    return c.clone().multiplyScalar(2).sub(p); // (para fora do miolo)
  };
  const nCima = cima.length - 1;
  return {
    liso: folha(N, nCima, (i, j) => anel(i, j), (c) => V(c.x, c.y + 9, c.z)),
    bruto: folha(N, baixo.length, (i, j) => anel(i, j + nCima), eixo),
  };
}

// uma mureta baixa e redonda, de tanto a mão passar
function lombo(p: THREE.Vector3, q: THREE.Vector3, r: number, alto: number) {
  const L = p.distanceTo(q);
  const g = new THREE.CapsuleGeometry(r, L, 3, 9, Math.max(3, Math.round(L / 0.7)));
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + 0.1 * noise3(pos.getY(i) * 0.9, 2, p.x + p.z, 31);
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k * (alto / r));
  }
  // (o eixo da cápsula vai de p a q; a altura dela, o z, fica de pé)
  const d = q.clone().sub(p).normalize();
  const lado = V(d.z, 0, -d.x).normalize();
  const cima = V(0, 0, 0).crossVectors(lado, d);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(lado, d, cima).setPosition(p.clone().add(q).multiplyScalar(0.5)));
  g.computeVertexNormals();
  return g;
}

// a beira da margem: [quanto antes da água (negativo: já nela), quanto desce]
const BEIRA: [number, number][] = [[0, -0.022], [-0.22, -0.055], [-0.5, -0.115], [-0.85, -0.21], [-1.25, -0.35], [-1.9, -0.65], [-3.2, -1.4]];
export function yBeira(d: number) {
  for (let i = 1; i < BEIRA.length; i++) if (d >= BEIRA[i][0]) return mix(BEIRA[i - 1][1], BEIRA[i][1], Math.min(1, (d - BEIRA[i - 1][0]) / (BEIRA[i][0] - BEIRA[i - 1][0])));
  return -9;
}

export function arteAguaParada(kit: Kit, M: Medidas6, ROCHA: THREE.Material, LISA: THREE.Material) {
  const [, X1, , Z1, H] = M.sala;
  const boxes: Box[] = [];
  const poe = (g: THREE.BufferGeometry | THREE.BufferGeometry[], mat: THREE.Material, colide = false) => {
    const m = new THREE.Mesh(Array.isArray(g) ? mergeGeometries(g)! : g, mat);
    m.receiveShadow = true;
    m.userData.noShadow = true; // (nenhum fogo perto: o mapa de sombra só gastaria)
    if (!colide) m.userData.noCollide = true; // (as caixas simples da sala seguram o dado)
    kit.group.add(m);
    return m;
  };
  const { rocha, claro } = casca(M);
  const lg = linguaGeo(M);
  const brutas = [rocha, lg.bruto, lajeGeo(M, 5, 12)];

  // ══ AS DUAS COLUNAS do norte: a rocha que sobrou, mais fina onde a água mais ficou
  for (const [x, z, r, s] of [[-1.3, -1.9, 0.86, 3], [4.2, -1.7, 0.8, 9]]) {
    const pf: THREE.Vector2[] = [];
    for (let k = 0; k <= 22; k++) {
      const y = -1 + (k / 22) * (H + 1.4);
      let R = 0.62 + 0.55 * Math.exp(-(((y + 0.6) / 1.5) ** 2)) + 1.25 * ss(y, 7.4, 12.4) ** 1.7;
      for (const [q] of LINHAS) R -= 0.07 * Math.exp(-(((y - q + 0.22) / 0.24) ** 2));
      R -= 0.2 * Math.exp(-(((y - 1.3) / 0.5) ** 2));
      pf.push(new THREE.Vector2(R * r, y));
    }
    const g = new THREE.LatheGeometry(pf, 13);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [px, py, pz] = [p.getX(i), p.getY(i), p.getZ(i)];
      const k = 1 + 0.16 * noise3(px * 0.9, py * 0.35, pz * 0.9, s) + 0.05 * noise3(px * 2.4, py * 1.1, pz * 2.4, s);
      p.setXYZ(i, px * k + 0.22 * noise3(0, py * 0.22, 0, s), py, pz * k + 0.2 * noise3(4, py * 0.22, 0, s));
    }
    g.computeVertexNormals();
    // (a emenda do torno: a 1ª e a última volta com a mesma normal)
    const n = g.attributes.normal;
    for (let k = 0; k <= 22; k++) n.setXYZ(13 * 23 + k, n.getX(k), n.getY(k), n.getZ(k));
    g.translate(x, 0, z);
    brutas.push(g);
    boxes.push({ min: V(x - 0.45 * r, -1, z - 0.45 * r), max: V(x + 0.45 * r, H, z + 0.45 * r) });
  }

  // ══ A SACADA E A ESCADA, do lado da água: a pedra cavada embaixo e as muretas redondas (0,36 m: por cima delas, da entrada, se vê a água inteira)
  const S = M.sac;
  const E = M.esc;
  {
    const cam: [number, number, number, number][] = []; // x, z, normal
    for (let i = 0; i <= 6; i++) cam.push([S.x1, mix(Z1, S.z0 + 0.4, i / 6), 1, 0]);
    for (let i = 1; i <= 3; i++) cam.push([S.x1 - 0.4 + 0.4 * Math.cos((i / 4) * 1.57), S.z0 + 0.4 - 0.4 * Math.sin((i / 4) * 1.57), Math.cos((i / 4) * 1.57), -Math.sin((i / 4) * 1.57)]);
    cam.push([S.x1 - 0.4, S.z0, 0, -1], [E.x1 + 0.3, S.z0, 0, -1], [E.x1, S.z0 - 0.3, 0.8, -0.6]);
    for (let i = 1; i <= 9; i++) cam.push([E.x1, mix(S.z0 - 0.3, M.marg.z1 - 0.4, i / 9), 1, 0]);
    const topo = (z: number) => (z > S.z0 - 0.35 ? S.y : Math.max(M.marg.y, mix(S.y, M.marg.y, (S.z0 - z) / (S.z0 - E.zLow)) - 0.02));
    const v = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1];
    brutas.push(folha(cam.length - 1, v.length - 1, (i, j) => {
      const [x, z, nx, nz] = cam[i];
      const alto = topo(z);
      const y = mix(-1, alto, v[j]);
      const k = ss(alto - y, 0, 0.7);
      const d = 0.03 + k * (0.2 + 0.22 * noise3(x * 0.7, y * 0.6, z * 0.7, 21)) - 0.3 * k * Math.exp(-(((y - 1.1) / 0.5) ** 2));
      return [x + nx * d, y, z + nz * d];
    }, (c) => V(c.x + 5, c.y, c.z - (c.z < S.z0 + 0.3 && c.x > E.x1 + 0.25 ? 9 : 0))));
    brutas.push(
      lombo(V(S.x1 - 0.09, S.y + 0.06, Z1), V(S.x1 - 0.09, S.y + 0.06, S.z0 + 0.12), 0.16, 0.3),
      lombo(V(S.x1 - 0.12, S.y + 0.06, S.z0 + 0.1), V(E.x1 + 0.1, S.y + 0.06, S.z0 + 0.1), 0.15, 0.3),
      lombo(V(E.x1 + 0.1, S.y - 0.02, S.z0 - 0.05), V(E.x1 + 0.1, M.marg.y + 0.02, E.zLow - 0.1), 0.14, 0.26),
    );
  }

  // ══ A MARGEM: o chão inteiro numa folha só; do lado da água, ele entra nela numa barriga lisa (o chão de verdade acaba na quina, onde o jogador já não chega);
  // no pé da escada, segue plano até ela
  const beira: [number, number][] = [[M.marg.z1 - M.sala[2], 0], [2.4, 0], [0.55, 0], [0.25, -0.006], ...BEIRA];
  const xs = [M.sala[0], E.x1 - 0.01];
  for (let i = 0; i <= 30; i++) xs.push(mix(E.x1 + 0.01, X1 + 0.3, i / 30));
  const liso = [
    lg.liso,
    lajeGeo(M, 0, 5),
    folha(xs.length - 1, beira.length - 1, (i, j) => {
      const x = xs[i];
      const [d, y] = beira[j];
      if (i < 2) return [x, M.marg.y, Math.min(E.zLow, M.marg.z1 - d)];
      const w = noise3(x * 0.45, 1, 0, 15) * 0.5 + noise3(x * 1.1, 1, 0, 16) * 0.16;
      return [x, M.marg.y + y + (j > 5 ? w * 0.1 : 0), M.marg.z1 - d + (j > 2 ? (w + 0.25) * ss(j, 2, 6) * 0.7 : 0)];
    }, (c) => V(c.x, c.y + 5, c.z + 2)),
  ];
  poe(brutas, ROCHA);
  poe(liso, LISA);
  const ceu = poe(claro, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  ceu.userData.noPlan = true;

  // ══ A LUZ NO AR, e a de verdade (uma, fria, sem sombra: a que chega nele)
  const larga = aguaQual().q !== 'baixa';
  lightShaft(kit.group, V(8.35, 11.2, -6.7), V(POCA_DE_LUZ.x, M.agua, POCA_DE_LUZ.z), 0.45, 2.1, 0xb6b4c8, 0.07);
  fineDust(kit.group, V(7.8, 10.4, -6.8), V(6.5, 1.2, -7.2), 0.3, 1.0, larga ? 44 : 22, 0xb8b6c4, 0.5);
  const fria = kit.light(6.7, 6.6, -7.8, 0xd4d0ea, 60);
  fria.range = 8;

  // ══ QUEM PASSOU ══
  // a argola na coluna, no nível de uma água antiga, com o resto da corda
  {
    const ferro = new THREE.MeshLambertMaterial({ color: 0x4a4654 });
    const corda = new THREE.MeshLambertMaterial({ color: 0x8a7a64 });
    const [cx, cy, cz] = [4.12, ARGOLA_Y + 0.12, -2.26];
    poe([new THREE.TorusGeometry(0.2, 0.038, 5, 14).translate(cx, cy - 0.2, cz - 0.08), new THREE.BoxGeometry(0.12, 0.14, 0.3).translate(cx, cy, cz + 0.06)], ferro);
    const fio = new THREE.CatmullRomCurve3([V(cx - 0.05, cy - 0.32, cz - 0.02), V(cx, cy - 0.42, cz - 0.16), V(cx + 0.05, cy - 0.8, cz - 0.14), V(cx + 0.02, cy - 1.35, cz - 0.17), V(cx + 0.05, cy - 1.75, cz - 0.15)]);
    const g = [new THREE.TubeGeometry(fio, 9, 0.036, 5), new THREE.TorusGeometry(0.07, 0.036, 5, 9).rotateY(1.57).translate(cx, cy - 0.39, cz - 0.08)];
    for (const [dx, dz] of [[0.05, 0.01], [-0.05, 0.03], [0.01, -0.05]]) g.push(new THREE.TubeGeometry(new THREE.LineCurve3(V(cx + 0.05, cy - 1.73, cz - 0.15), V(cx + 0.05 + dx, cy - 1.95, cz - 0.15 + dz)), 1, 0.016, 4));
    poe(g, corda);
  }
  // o côncavo na beira, onde muita gente se ajoelhou (é cor: a quina de baixo clara, o fundo escuro), e a cuia emborcada ao lado
  {
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 32;
    const g = c.getContext('2d')!;
    const oval = (cor: string, dy: number, k: number) => {
      g.fillStyle = cor;
      g.beginPath();
      g.ellipse(24, 16 + dy, 21 * k, 13 * k, 0, 0, 7);
      g.fill();
    };
    for (const [cor, dy, k] of [['rgba(150,140,186,0.35)', 1.4, 1], ['rgba(36,31,54,0.5)', -0.5, 0.95], ['rgba(36,31,54,0.35)', -1, 0.8], ['rgba(110,101,140,0.45)', 2, 0.6]] as const) oval(cor, dy, k);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    poe(new THREE.PlaneGeometry(1.15, 0.74).rotateX(-Math.PI / 2).rotateY(0.06).translate(-3.3, M.marg.y + 0.022, M.marg.z1 - 0.62), mat).userData.noPlan = true;
    const cuia = new THREE.LatheGeometry([[0.001, 0.13], [0.07, 0.128], [0.12, 0.1], [0.155, 0.05], [0.165, 0], [0.15, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
    const m = poe(cuia.rotateZ(0.05).translate(-2.5, M.marg.y + 0.012, M.marg.z1 - 0.5), new THREE.MeshLambertMaterial({ color: 0x8c5c44, side: THREE.DoubleSide }));
    m.userData.walkOver = true;
  }
  const inv = new THREE.Matrix4();
  return {
    boxes,
    anda: () => void GIRO.value.setFromMatrix4(inv.copy(kit.group.matrixWorld).invert()),
  };
}
