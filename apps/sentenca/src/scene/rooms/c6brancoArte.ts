// A ARTE DE «DEU BRANCO» (cap. 6, s13, chave «Nem Ninguém») E DE «DEPOIS DE VOCÊ» (s14, chave «Passo Curto»); docs/cap6/arte.md. As duas salas lisas e mudas.
//  · A SALA É UMA FOLHA: uma pedra só, polida, sem junta nem estrato. O chão sobe e vira parede, a parede vira teto. As únicas arestas são as das portas e a da janela.
//  · A LUZ É UMA PÁGINA: entra por uma lâmina de pedra translúcida, de um lado só, e cai inteira, de beiras retas, no chão e na parede. Muda devagar.
//  · QUEM ESTÁ NELA FAZ SOMBRA, de verdade: o raio de cada ponto até a janela é cortado pelos corpos. Na s13 há uma sombra só, a do jogador; na s14, duas, do mesmo tamanho.
//  · O REFLEXO é o da caixa da sala (as paredes, a porta, a janela), na conta do material: nenhuma passada a mais.
import * as THREE from 'three';
import { Silhueta, SILHUETA_GLSL } from '../silhueta';
import { fxClock, fxDim } from '../fx';
import type { Kit } from '../kit';
import type { CorridorDress } from '../connector';
import type { Ctx } from '../types';
import { enfeite, graos } from './c6arte';
import { rng } from '../fundo';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const n3 = (v: number) => v.toFixed(4);
type Sh = Parameters<THREE.Material['onBeforeCompile']>[0];
const BASE = 0.35; // (m) o raio da curva entre o chão e a parede
const ALTO = 0.5; // o da curva entre as paredes, e o da parede com o teto
const [DW, DH] = [0.95, 1.7]; // (o vão das portas do jogo: kit.ts)

export interface SalaBranca {
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  teto: number;
  // as portas: a parede (L = x X1, O = x X0, N = z Z0) e o ponto do meio nela; a primeira é a de saída
  portas: { parede: 'L' | 'O' | 'N'; c: number }[];
  // a janela: a parede (L ou S), de a0 a a1 ao longo dela, de y0 a y1; e para onde está a luz (a componente que sai da parede vale 1)
  janela: { parede: 'L' | 'S'; a0: number; a1: number; y0: number; y1: number; sobe: number; desvia: number; balanca: number };
  clara: number; // a luz que há em toda parte
  folha?: number[]; // onde está a folha dela (x, z)
  // só a s13 (a s14 ficou como o Pedro a aprovou: sem nada disto, a conta é a de antes)
  semQuinas?: boolean;
  sol?: number; // a força da luz direta
  cimo?: number; // o mais claro a que a pedra chega (a folha dela fica acima)
  tomLaje?: number;
  tomJanela?: number;
  ar?: number; // o quanto o ar dentro da luz se vê
  polido?: number; // a força do reflexo
}
interface Peca {
  tom?: number;
  janela?: boolean;
  papel?: boolean;
  fosca?: boolean; // sem reflexo
  lado?: THREE.Side;
}

const RUIDO = /* glsl */ `
  float hB(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float rB(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hB(i), hB(i + vec2(1.0, 0.0)), f.x), mix(hB(i + vec2(0.0, 1.0)), hB(i + 1.0), f.x), f.y); }`;

export function comecaBranca(S: SalaBranca) {
  const { X0, X1, Z0, Z1 } = S.caixa;
  const J = S.janela;
  const leste = J.parede === 'L';
  const inv = { value: new THREE.Matrix4() };
  const luz = { value: V(1, 1, 1) };
  const corpos = { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }; // (x, z, a altura do pé, quem: 0 ninguém, 1 ele, 2 o jogador, 3 o dado)
  // a sombra de gente (silhueta.ts): o recorte dele e o de quem joga, vistos de onde vem a luz
  const sil = [new Silhueta(), new Silhueta()];
  let frio = 1;
  const silC = { value: [new THREE.Vector4(), new THREE.Vector4()] };
  let vestido = false;
  const aberta = { value: 0 };
  const temFolha = { value: S.folha ? 1 : 0 };
  const forca = { value: 1 };
  const poeLuz = (sobe: number, desvia: number) => (leste ? luz.value.set(1, sobe, desvia) : luz.value.set(desvia, sobe, 1)).normalize();
  poeLuz(J.sobe, J.desvia);
  // (o meio da janela, e o meio da página de luz: de lá volta a claridade para o resto da sala)
  const meio = leste ? V(X1, (J.y0 + J.y1) / 2, (J.a0 + J.a1) / 2) : V((J.a0 + J.a1) / 2, (J.y0 + J.y1) / 2, Z1);
  const D = leste ? X1 - X0 : Z1 - Z0;
  const chega = leste ? V(X0 + 0.9, 0.3, meio.z - J.desvia * (D - 0.9)) : V(meio.x - J.desvia * (D - 2.2), 0.1, Z0 + 2.2);
  const areaJ = (J.a1 - J.a0) * (J.y1 - J.y0);
  const porta = (i: number) => {
    const p = S.portas[i];
    const [d, a] = p.parede === 'N' ? [`P.z - ${n3(Z0)}`, 'P.x'] : p.parede === 'O' ? [`P.x - ${n3(X0)}`, 'P.z'] : [`${n3(X1)} - P.x`, 'P.z'];
    // (o vão: a laje escura; aberto, o corredor, mais escuro ainda)
    return `if (${d} < 0.02) { vec2 q = vec2(abs(${a} - ${n3(p.c)}), P.y); float r = q.y > ${n3(DH)} ? length(q - vec2(0.0, ${n3(DH)})) : q.x; tom *= mix(1.0, ${i === 0 ? '(P.y > 2.7 * (1.0 - uAb) ? 0.12 : 0.2)' : '0.12'}, smoothstep(${n3(DW)} + sv, ${n3(DW)} - sv, r)); }`;
  };
  // em volta de cada porta: o aro solta-se da parede, e a laje assenta no fundo dele (no celular não há a sombra de contato do motor)
  const aro = (i: number) => {
    const p = S.portas[i];
    const [d, a, m] = p.parede === 'N' ? [`P.z - ${n3(Z0)}`, 'P.x', 'n.z'] : p.parede === 'O' ? [`P.x - ${n3(X0)}`, 'P.z', 'n.x'] : [`${n3(X1)} - P.x`, 'P.z', 'n.x'];
    return `{ float d = ${d}; if (d < 0.32 && P.y < 4.0) { vec2 q = vec2(abs(${a} - ${n3(p.c)}), P.y); float r = q.y > ${n3(DH)} ? length(q - vec2(0.0, ${n3(DH)})) : q.x;
        if (${m} < 0.5) e *= n.y > 0.7 && P.y < 0.05 ? 1.0 : r > 0.85 && r < 1.3 ? 0.74 : 1.0;
        else if (d > -0.02 && d < 0.04) e *= 1.0 - 0.3 * exp(-max(r - 1.25, 0.0) * 9.0) * step(1.1, r);
        else if (d < -0.02) e *= 1.0 - 0.34 * exp(-max(${n3(DW)} - r, 0.0) * 9.0); } }`;
  };
  const ATE_J = leste ? `(${n3(X1)} - P.x) / uLz.x` : `(${n3(Z1)} - P.z) / uLz.z`;
  const AO_LONGO = leste ? 'P.z + uLz.z * t' : 'P.x + uLz.x * t';
  const DE_FRENTE = leste ? 'l.x' : 'l.z';
  const PE_DA_FOLHA = S.folha ? `{ vec3 q = (P - vec3(${n3(S.folha[0])}, 0.1, ${n3(S.folha[1])})) / vec3(0.13, 0.17, 0.14); e *= 1.0 - 0.4 * uFo * exp(-dot(q, q)); }` : '';
  const NA_JANELA = leste ? `if (H.x > ${n3(X1 - 0.02)} && H.z > ${n3(J.a0)} && H.z < ${n3(J.a1)}` : `if (H.z > ${n3(Z1 - 0.02)} && H.x > ${n3(J.a0)} && H.x < ${n3(J.a1)}`;
  const NOS_AROS = S.portas.map((_, i) => aro(i)).join('\n      ');
  const NAS_PORTAS = S.portas.map((_, i) => porta(i)).join(' ');
  const CAIXA_A = `vec3(${n3(X0)}, 0.0, ${n3(Z0)})`;
  const CAIXA_B = `vec3(${n3(X1)}, ${n3(S.teto)}, ${n3(Z1)})`;
  // a folha dela no espelho do chão: um papel claro ao pé da laje
  const FOLHA_NO_ESPELHO = S.folha ? `if (uFo > 0.5 && H.x < ${n3(X0 + 0.02)}) tom = mix(tom, 1.5, smoothstep(0.13 + sv * 0.4, 0.13 - sv * 0.4, abs(H.z - ${n3(S.folha[1])})) * smoothstep(0.34 + sv * 0.4, 0.34 - sv * 0.4, H.y));` : '';
  // as quinas: na s13 não há (perto de cada uma a pedra vira-se devagar para a outra, ao longo de metros, e a luz vira com ela); na s14, chega lá menos luz
  const NR = S.semQuinas ? 'Nr' : 'N';
  const QUINAS = S.semQuinas
    ? /* glsl */ `vec3 Nr = N, n = abs(N);
      vec3 g0 = 1.0 - smoothstep(0.0, 2.6, P - ${CAIXA_A}), g1 = 1.0 - smoothstep(0.0, 2.6, ${CAIXA_B} - P);
      vec3 m = g0 * g0 - g1 * g1;
      float ml = length(m);
      if (ml > 0.01) N = normalize(mix(N, m / ml, smoothstep(0.2, 0.5, dot(N, m / ml))));
      float e = ${n3(S.clara)} * (0.9 + 0.1 * N.y);`
    : /* glsl */ `vec3 n = abs(N);
      // nos cantos chega menos luz de toda parte: devagar, em metros
      vec3 c0 = max(P - vec3(${n3(X0)}, 0.0, ${n3(Z0)}), 0.0), c1 = max(vec3(${n3(X1)}, ${n3(S.teto)}, ${n3(Z1)}) - P, 0.0);
      vec3 c3 = vec3(max(exp(-c0.x * 0.9), exp(-c1.x * 0.9)), max(0.75 * exp(-c0.y * 1.5), exp(-c1.y * 0.8)), max(exp(-c0.z * 0.9), exp(-c1.z * 0.9))) * (1.0 - n);
      c3 *= c3; c3 *= c3;
      float ao = 1.0 - 0.26 * sqrt(sqrt(c3.x + c3.y + c3.z));
      float e = ${n3(S.clara)} * (0.86 + 0.14 * N.y) * ao;`;
  const DEVOLVE = S.semQuinas
    ? 'return e;' // i18n-ok (GLSL)
    : `float F = pow(1.0 - max(dot(-v, N), 0.0), 3.0);
      return (0.03 + 0.5 * F) * e;`;
  const NA_LUZ = (p: string) => (leste ? 'vec3(' + n3(X1) + ` - ${p}.x, ${p}.y, ${p}.z)` : 'vec3(' + n3(Z1) + ` - ${p}.z, ${p}.y, ${p}.x)`);
  const QUEDA = leste ? 'uLz.yz / uLz.x' : 'uLz.yx / uLz.z';
  const EXTRA = !S.semQuinas
    ? ''
    : /* glsl */ `
    float brilhoDo(vec3 P, vec3 N){
      float F = pow(1.0 - max(dot(normalize((uInvB * vec4(cameraPosition, 1.0)).xyz - P), N), 0.0), 3.0);
      return ${n3(S.polido ?? 1)} * (0.03 + 0.5 * F);
    }
    // o ar dentro da luz: quanto do olhar, do olho até P, passa por dentro dela (a janela, estendida para onde a luz vai)
    float ar(vec3 P){
      vec3 o = (uInvB * vec4(cameraPosition, 1.0)).xyz;
      vec3 A = ${NA_LUZ('o')}, B = ${NA_LUZ('P')};
      vec2 k = ${QUEDA};
      A.yz += k * A.x; B.yz += k * B.x;
      vec3 d = B - A; d += 1e-5 * (step(0.0, d) * 2.0 - 1.0);
      vec3 t0 = (vec3(0.0, ${n3(J.y0)}, ${n3(J.a0)}) - A) / d, t1 = (vec3(99.0, ${n3(J.y1)}, ${n3(J.a1)}) - A) / d, a = min(t0, t1), b = max(t0, t1);
      float L = max(0.0, min(min(b.x, min(b.y, b.z)), 1.0) - max(max(a.x, max(a.y, a.z)), 0.0)) * distance(o, P);
      return ${n3(S.ar ?? 0)} * (1.0 - exp(-L * 0.3));
    }`;
  const PARS = /* glsl */ `
    varying vec3 vPB; varying vec3 vNB; uniform mat4 uInvB; uniform vec3 uLz; uniform vec4 uCp[3]; uniform float uAb; uniform float uFo; uniform float uFz; uniform float uDimA; uniform float uTm;
    ${RUIDO}
    // a meia largura de um corpo em cada altura: ele, de capuz em ponta; o jogador; o dado
    float vulto(float y, float q){
      if (q > 2.5) return sqrt(max(0.0, 0.075 - y * y));
      float r = mix(q < 1.5 ? 0.33 : 0.25, 0.22, smoothstep(0.0, 0.95, y));
      r = mix(r, 0.285, smoothstep(0.95, 1.32, y));
      r = mix(r, q < 1.5 ? 0.17 : 0.085, smoothstep(1.36, 1.5, y));
      if (q < 1.5) return r * smoothstep(1.86, 1.56, y);
      float h = (y - 1.64) / 0.15;
      return max(r * step(y, 1.6), 0.125 * sqrt(max(0.0, 1.0 - h * h)));
    }
    float sv = 0.0; // (no espelho, as beiras desmancham-se com a distância)
    ${SILHUETA_GLSL}
    // quanto dos corpos está entre P e o que há para o lado L (sem = quem não conta; 9 = na luz da janela, só o dado: a gente é recorte)
    float corpos(vec3 P, vec3 L, float sem){
      float s = 1.0;
      for (int i = 0; i < 3; i++) {
        vec4 q = uCp[i];
        if (q.w < 0.5 || q.w == sem || (sem > 8.0 && q.w < 2.5)) continue;
        vec2 a = q.xy - P.xz;
        float t = dot(a, L.xz) / max(dot(L.xz, L.xz), 1e-4);
        if (t < 0.0) continue;
        float y = P.y + L.y * t - q.z;
        if (y > 1.95 || y < -0.3) continue;
        float r = vulto(y, q.w), w = 0.012 + 0.012 * t + sv;
        s *= 1.0 - smoothstep(r + w, r - w, length(a - L.xz * t)) * step(0.004, r);
      }
      return s;
    }
    float janelaB(vec3 P){
      float t = ${ATE_J};
      float a = ${AO_LONGO}, y = P.y + uLz.y * t, w = 0.01 + 0.006 * t + sv;
      return smoothstep(${n3(J.a0)} - w, ${n3(J.a0)} + w, a) * smoothstep(${n3(J.a1)} + w, ${n3(J.a1)} - w, a) * smoothstep(${n3(J.y0)} - w, ${n3(J.y0)} + w, y) * smoothstep(${n3(J.y1)} + w, ${n3(J.y1)} - w, y);
    }
    float claro(vec3 P, vec3 N){
      ${QUINAS}
      vec3 l = vec3(${n3(meio.x)}, ${n3(meio.y)}, ${n3(meio.z)}) - P; float d2 = dot(l, l); l /= sqrt(d2);
      e += uFz * 0.5 * (0.25 + 0.75 * max(dot(N, l), 0.0)) * (0.35 + 0.65 * max(${DE_FRENTE}, 0.0)) / (1.0 + d2 * ${n3(1.6 / areaJ)});
      l = vec3(${n3(chega.x)}, ${n3(chega.y)}, ${n3(chega.z)}) - P; d2 = dot(l, l); l /= sqrt(max(d2, 0.01));
      e += uFz * 0.3 * (0.35 + 0.65 * max(dot(N, l), 0.0)) / (1.0 + d2 * 0.06);
      float c = dot(${NR}, uLz);
      // a gente na luz: tapa a janela e um pouco da claridade que ela espalha (a sombra lê-se no branco)
      float jn = c > 0.0 ? smoothstep(0.0, 0.12, c) * janelaB(P) : 0.0, rc = jn > 0.0 ? recorte(uSil0, uSC[0], P, sv) * recorte(uSil1, uSC[1], P, sv) : 1.0;
      e *= 1.0 - 0.2 * jn * (1.0 - rc);
      if (jn > 0.0) e += uFz * ${n3(S.sol ?? 0.42)} * mix(0.85, 1.0, c) * jn * corpos(P, uLz, 9.0) * rc;
      // rente ao pé de cada um, a sombra do contato
      for (int i = 0; i < 3; i++) if (uCp[i].w > 0.5 && uCp[i].w != 2.0) e *= 1.0 - ${S.semQuinas ? '0.45 * abs(Nr.y)' : '0.3 * n.y'} * exp(-max(length(P.xz - uCp[i].xy) - 0.2, 0.0) * 7.0) * step(P.y, 0.4);
      ${PE_DA_FOLHA}
      ${NOS_AROS}
      return e;
    }
    // o que se vê de uma parede no espelho do polido
    float espelho(vec3 P, vec3 N){
      vec3 o = (uInvB * vec4(cameraPosition, 1.0)).xyz, v = normalize(P - o), R = reflect(v, N);
      vec3 t3 = (mix(vec3(${n3(X0)}, 0.0, ${n3(Z0)}), vec3(${n3(X1)}, ${n3(S.teto)}, ${n3(Z1)}), step(0.0, R)) - P) / (R + 1e-5 * (step(0.0, R) * 2.0 - 1.0));
      t3 = mix(t3, vec3(99.0), step(t3, vec3(0.02)));
      float t = min(t3.x, min(t3.y, t3.z));
      vec3 M = t == t3.x ? vec3(-sign(R.x), 0.0, 0.0) : t == t3.y ? vec3(0.0, -sign(R.y), 0.0) : vec3(0.0, 0.0, -sign(R.z));
      vec3 H = P + R * t;
      float tom = 0.86;
      sv = 0.02 + 0.045 * t;
      { vec3 P = H; ${NAS_PORTAS} ${FOLHA_NO_ESPELHO} }
      float e = claro(H, M) * tom;
      ${NA_JANELA} && H.y > ${n3(J.y0)} && H.y < ${n3(J.y1)}) e = uFz;
      e *= mix(0.3, 1.0, corpos(P, R, 2.0));
      sv = 0.0;
      ${DEVOLVE}
    }${EXTRA}`;
  const mat = (o: Peca = {}) => {
    const TOM = o.janela
      ? `float v = uFz * (${n3(S.tomJanela ?? 0.56)} + 0.14 * nv);`
      : o.papel
      ? 'float e = claro(P + N * 0.02, N); float v = clamp(0.3 + e * 0.55, 0.0, 0.88) * mix(0.72, 1.0, smoothstep(0.93, 0.985, dot(N, normalize(vec3(0.9, 0.38, 0.0)))));'
      : `float v = ${n3(o.tom ?? 0.86)} * claro(P, N) * (${S.semQuinas ? '0.98 + 0.04' : '0.95 + 0.1'} * nv)${o.fosca ? '' : S.semQuinas ? '; if (N.y > 0.4) v = mix(v, espelho(P, N), smoothstep(0.4, 1.0, N.y) * brilhoDo(P, N))' : ' + (N.y > 0.4 ? smoothstep(0.4, 1.0, N.y) * espelho(P, N) : 0.0)'};`;
    const COR = o.papel ? 'v * vec3(1.0, 0.96, 0.84)' : `min(v, ${n3(S.cimo ?? 0.69)}) * vec3(0.98, 0.98, 1.06)`;
    const ALFA = S.semQuinas ? 'gl_FragColor.a = 0.0;' : ''; // (Room.lisa: ali o motor não põe a sombra de contato)
    const AR = S.ar && !o.janela && !o.papel ? `v = mix(v, ${n3(S.cimo ?? 0.69)}, ${o.tom ? '0.25 * ' : ''}ar(P));` : '';
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: o.lado ?? THREE.FrontSide });
    m.onBeforeCompile = (sh: Sh) => {
      Object.assign(sh.uniforms, { uInvB: inv, uLz: luz, uCp: corpos, uSil0: { value: sil[0].rt.texture }, uSil1: { value: sil[1].rt.texture }, uSC: silC, uAb: aberta, uFo: temFolha, uFz: forca, uDimA: fxDim, uTm: fxClock });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vPB; varying vec3 vNB; uniform mat4 uInvB;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ mat4 m = uInvB * modelMatrix; vPB = (m * vec4(transformed, 1.0)).xyz; vNB = mat3(m) * normal; }');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\n${PARS}`)
        .replace(
          '#include <opaque_fragment>',
          /* glsl */ `{
          vec3 P = vPB, N = normalize(vNB);
          if (!gl_FrontFacing) N = -N;
          // (o polido: nuvens largas, quase nada, como a polpa numa folha contra a luz)
          vec2 q = abs(N.y) > 0.7 ? P.xz : vec2(P.x + P.z, P.y);
          float nv = rB(q * 0.55 + 3.0) * 0.6 + rB(q * 1.7) * 0.4;
          ${TOM}
          ${AR}
          outgoingLight = ${COR} * uDimA; // (a pedra nunca chega ao creme: só a folha é de papel)
        }
        #include <opaque_fragment>
        ${ALFA}`,
        );
    };
    m.customProgramCacheKey = () => `branca|${JSON.stringify({ o, S })}`;
    return m;
  };
  let quem: (THREE.Vector4 | null)[] = [null, null];
  let pes = 0;
  let sala = new THREE.Matrix4();
  const pe = V(0, 0, 0);
  return {
    S,
    pedra: mat(),
    laje: mat({ tom: S.tomLaje ?? 0.2 }),
    junta: mat({ tom: 0.12, fosca: true }),
    janela: mat({ janela: true }),
    papel: mat({ papel: true, lado: THREE.DoubleSide }),
    aberta,
    temFolha,
    // o corpo dele para a sombra (quando o modelo chega)
    vesteEle(grupo: THREE.Object3D) {
      const ms: THREE.Mesh[] = [];
      grupo.traverse((o) => (o as THREE.Mesh).isMesh && o.castShadow && o.visible && ms.push(o as THREE.Mesh));
      sil[0].veste(ms);
    },
    // (Room.antesDoQuadro) os recortes de agora
    recorta(r: THREE.WebGLRenderer) {
      if (frio) sil[(frio = 0)].aquece(r); // (no quadro de preparação da sala)
      sil.forEach((s, i) => {
        const q = quem[i];
        if (q) s.desenha(r, sala, pe.set(q.x, i ? pes : 0, q.y), luz.value);
        silC.value[i].set(s.centro.x, s.centro.y, s.centro.z, q && s.pronta ? 1 : 0);
      });
    },
    // (a cada quadro: a luz que anda, e quem está nela)
    anda(kit: Kit, ctx: Ctx, t: number, ele?: { x: number; z: number } | null) {
      inv.value.copy(kit.group.matrixWorld).invert();
      poeLuz(J.sobe + J.balanca * Math.sin(t * 0.045), J.desvia + 0.012 * Math.sin(t * 0.031 + 1));
      forca.value = 1 + 0.05 * Math.sin(t * 0.11) + 0.03 * Math.sin(t * 0.071 + 2);
      const c = corpos.value;
      if (ele) c[0].set(ele.x, ele.z, 0, 1);
      else c[0].w = 0;
      const p = ctx.player.pos;
      c[1].set(p.x, p.z, 0, p.x > X0 - 0.5 && p.x < X1 + 0.5 && p.z > Z0 - 0.5 && p.z < Z1 + 0.5 ? 2 : 0);
      quem = [ele ? c[0] : null, c[1].w > 0 ? c[1] : null];
      pes = ctx.feetY();
      if (!vestido && ctx.player.corpo) sil[1].veste([ctx.player.corpo]);
      vestido = !!ctx.player.corpo;
      sala = kit.group.matrixWorld;
      const d = ctx.die.pos;
      c[2].set(d.x, d.z, d.y, ctx.die.state !== 'hand' && d.x > X0 && d.x < X1 && d.z > Z0 && d.z < Z1 ? 3 : 0);
    },
  };
}
export type ArteBranca = ReturnType<typeof comecaBranca>;

// AS PEÇAS DAS PORTAS (antes do `kit.bake()`): o aro, a laje e a garganta numa pedra só; a pedra da chave some (fica dentro do aro)
export function portasLisas(A: ArteBranca, os: THREE.Object3D[], laje: THREE.Object3D) {
  for (const o of os)
    o.traverse((q) => {
      const m = q as THREE.Mesh;
      if (!m.isMesh || m.material === A.pedra) return;
      if (m.geometry.type === 'BoxGeometry' || m.geometry.type === 'CircleGeometry') return void (m.visible = false); // (e as lâmpadas do aro, e a pedra da soleira: o chão passa inteiro)
      let naLaje = false;
      for (let p: THREE.Object3D | null = m; p; p = p.parent) naLaje ||= p === laje;
      m.material = naLaje ? (Array.isArray(m.material) ? m.material.map(() => A.laje) : A.laje) : m.geometry.type === 'ExtrudeGeometry' ? A.pedra : m.userData.corridor && m.rotation.x < 0 ? A.pedra : A.junta; // (o chão da soleira é o da sala)
    });
}

// AS CURVAS (o chão que vira parede, a parede que vira a outra e vira teto), a janela e a poeira no feixe. Depois do `kit.bake()`
export function folhaDaSala(kit: Kit, A: ArteBranca, seed: number, nGraos: number) {
  const { X0, X1, Z0, Z1 } = A.S.caixa;
  const H = A.S.teto;
  const J = A.S.janela;
  // o contorno: as quatro paredes e, nos cantos, um quarto de volta (o ponto, para dentro, e a parede)
  const pts: { x: number; z: number; nx: number; nz: number; r: number }[] = [];
  const longeDaPorta = (x: number, z: number) => {
    let d = 9;
    for (const p of A.S.portas) {
      const [a, w] = p.parede === 'N' ? [x, z - Z0] : [z, p.parede === 'O' ? x - X0 : X1 - x];
      if (w < 0.05) d = Math.min(d, Math.abs(a - p.c) - (DW + 0.3));
    }
    const k = Math.max(0, Math.min(1, d / 1.1));
    return k * k * (3 - 2 * k);
  };
  const lado = (x0: number, z0: number, x1: number, z1: number, nx: number, nz: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.ceil(L / 0.22);
    for (let i = 0; i <= n; i++) {
      const [x, z] = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
      pts.push({ x, z, nx, nz, r: longeDaPorta(x, z) });
    }
  };
  const canto = (cx: number, cz: number, a0: number) => {
    for (let i = 1; i < 6; i++) {
      const a = a0 + (i / 6) * (Math.PI / 2);
      pts.push({ x: cx + Math.cos(a) * ALTO, z: cz + Math.sin(a) * ALTO, nx: -Math.cos(a), nz: -Math.sin(a), r: 1 });
    }
  };
  lado(X1, Z0 + ALTO, X1, Z1 - ALTO, -1, 0);
  canto(X1 - ALTO, Z1 - ALTO, 0);
  lado(X1 - ALTO, Z1, X0 + ALTO, Z1, 0, -1);
  canto(X0 + ALTO, Z1 - ALTO, Math.PI / 2);
  lado(X0, Z1 - ALTO, X0, Z0 + ALTO, 1, 0);
  canto(X0 + ALTO, Z0 + ALTO, Math.PI);
  lado(X0 + ALTO, Z0, X1 - ALTO, Z0, 0, 1);
  canto(X1 - ALTO, Z0 + ALTO, -Math.PI / 2);
  const pos: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const E = 0.003; // (à frente da parede e do chão, para não piscarem)
  const faixa = (perfil: (p: (typeof pts)[number], j: number) => [number, number, number, number], n: number, tem: (i: number) => boolean) => {
    const b = pos.length / 3;
    for (const p of pts)
      for (let j = 0; j <= n; j++) {
        const [fora, y, nf, ny] = perfil(p, j / n); // (quanto sai da parede, a altura; a normal: para fora da parede e para cima)
        pos.push(p.x + p.nx * (fora + E), y, p.z + p.nz * (fora + E));
        nor.push(p.nx * nf, ny, p.nz * nf);
      }
    const w = n + 1;
    for (let i = 0; i < pts.length; i++) {
      if (!tem(i)) continue;
      const k = (i + 1) % pts.length;
      for (let j = 0; j < n; j++) idx.push(b + i * w + j, b + k * w + j, b + k * w + j + 1, b + i * w + j, b + k * w + j + 1, b + i * w + j + 1);
    }
  };
  faixa((p, u) => {
    const [a, r] = [(u * Math.PI) / 2, BASE * p.r];
    return [r * (1 - Math.sin(a)), E + r * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)];
  }, 7, (i) => pts[i].r > 0 || pts[(i + 1) % pts.length].r > 0);
  faixa((_, u) => {
    const a = (u * Math.PI) / 2;
    return [ALTO * (1 - Math.cos(a)), H - E - ALTO * (1 - Math.sin(a)), Math.cos(a), -Math.sin(a)];
  }, 7, () => true);
  faixa((_, u) => [0, BASE + (H - BASE - ALTO) * u, 1, 0], 1, (i) => {
    const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
    return Math.abs(a.nx * b.nx + a.nz * b.nz) < 0.9999; // (só os cantos: as paredes retas são as da sala)
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  // (a volta dos triângulos sai da normal: cada faixa corre para um lado)
  const [a, b, c, n] = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  const P = g.attributes.position as THREE.BufferAttribute;
  const N = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < idx.length; i += 3) {
    a.fromBufferAttribute(P, idx[i]);
    b.fromBufferAttribute(P, idx[i + 1]).sub(a);
    c.fromBufferAttribute(P, idx[i + 2]).sub(a);
    n.fromBufferAttribute(N, idx[i]).add(a.fromBufferAttribute(N, idx[i + 1])).add(a.fromBufferAttribute(N, idx[i + 2]));
    if (b.cross(c).dot(n) < 0) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  }
  g.setIndex(idx);
  kit.group.add(enfeite(new THREE.Mesh(g, A.pedra)));
  // a parede da entrada, outra vez, 3 mm à frente: as pontas das paredes do corredor (connector.ts) acabam no plano dela e piscavam em volta do aro
  for (const p of A.S.portas) {
    if (p.parede !== 'L') continue;
    const f = new THREE.Shape();
    f.moveTo(Z0, 0);
    f.lineTo(p.c - 1.1, 0);
    f.lineTo(p.c - 1.1, DH);
    f.absarc(p.c, DH, 1.1, Math.PI, 0, true);
    f.lineTo(p.c + 1.1, 0);
    f.lineTo(Z1, 0);
    f.lineTo(Z1, H);
    f.lineTo(Z0, H);
    f.closePath();
    const m = enfeite(new THREE.Mesh(new THREE.ShapeGeometry(f, 12), A.pedra));
    m.rotation.y = -Math.PI / 2;
    m.position.x = X1 - E;
    kit.group.add(m);
  }
  // a soleira da saída: o chão da sala acaba 3 mm abaixo do do corredor, e pela fresta via-se uma fila de pontos escuros
  {
    const p = A.S.portas[0];
    const n = p.parede === 'N';
    const m = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(n ? 2 * DW : 0.45, n ? 0.45 : 2 * DW).rotateX(-Math.PI / 2), A.pedra));
    m.position.set(n ? p.c : X0 - 0.16, 0.005, n ? Z0 - 0.16 : p.c);
    kit.group.add(m);
  }
  // a janela: a lâmina de pedra por onde a luz passa, rente à parede
  const w = new THREE.Mesh(new THREE.PlaneGeometry(J.a1 - J.a0, J.y1 - J.y0), A.janela);
  if (J.parede === 'L') {
    w.rotation.y = -Math.PI / 2;
    w.position.set(X1 - 0.006, (J.y0 + J.y1) / 2, (J.a0 + J.a1) / 2);
  } else {
    w.rotation.y = Math.PI;
    w.position.set((J.a0 + J.a1) / 2, (J.y0 + J.y1) / 2, Z1 - 0.006);
  }
  kit.group.add(enfeite(w));
  // a poeira: só dentro do feixe, quase parada
  const r = rng(seed);
  const ps: THREE.Vector3[] = [];
  const comp = J.parede === 'L' ? X1 - X0 : Z1 - Z0;
  while (ps.length < nGraos) {
    const [t, m, y] = [(0.12 + 0.86 * r()) * comp, J.a0 + (J.a1 - J.a0) * r(), J.y0 + (J.y1 - J.y0) * r() ];
    const q = J.parede === 'L' ? V(X1 - t, y - J.sobe * t, m - J.desvia * t) : V(m - J.desvia * t, y - J.sobe * t, Z1 - t);
    if (q.y > 0.5) ps.push(q);
  }
  kit.group.add(graos(ps, 0xffffff, 0.8));
}

// A FOLHA DELA, em pé contra a laje: a beira de dentro rasgada, dobrada ao meio uma vez (0,26 × 0,36 m, maior que as outras: tem de se ler papel do outro lado da sala)
export function folhaDela(A: ArteBranca) {
  const [LG, AL] = [0.26, 0.36];
  let g: THREE.BufferGeometry = new THREE.PlaneGeometry(LG, AL, 7, 10);
  const p = g.attributes.position as THREE.BufferAttribute;
  const r = rng(1346);
  const rasgo = Array.from({ length: 11 }, () => r() * 0.024);
  for (let i = 0; i < p.count; i++) {
    const [ix, iy] = [i % 8, Math.floor(i / 8)];
    const x = p.getX(i) + (ix === 0 ? rasgo[iy] : 0);
    const u = p.getX(i) / (LG / 2);
    const v = p.getY(i) / (AL / 2);
    // (já foi dobrada ao meio: a metade de cima apanha a luz, a de baixo não; e um canto solto vira para a frente)
    p.setXYZ(i, x, p.getY(i), 0.004 * (1 - u * u) + 0.05 * (1 - Math.abs(v)) + 0.03 * Math.max(0, u + v - 1.2));
  }
  g = g.toNonIndexed(); // (o vinco é seco)
  g.computeVertexNormals();
  g.rotateY(Math.PI / 2); // (de frente para o leste, para quem entra)
  return enfeite(new THREE.Mesh(g, A.papel));
}

// O PÓ que ele deixa (s14): onde a barra do manto se demorou, e mais nada
export function poDele(x: number, z: number) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uDim: fxDim },
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      varying vec2 vQ; uniform float uDim; ${RUIDO}
      void main(){
        // onde ele se demorou a mexer os pés: uma mancha sem forma, mais cheia para um lado, que se desfaz em grãos (nunca um anel: pareceria uma marca)
        vec2 q = vQ + 0.16 * (vec2(rB(vQ * 4.0 + 2.0), rB(vQ * 4.0 + 11.0)) - 0.5);
        float d = length(q * vec2(1.0, 1.25) - vec2(0.05, -0.03));
        float n = 0.55 * rB(vQ * 6.5 + 3.0) + 0.45 * rB(vQ * 17.0);
        float k = smoothstep(0.5, 0.1, d) * (0.2 + 0.95 * smoothstep(0.3, 0.75, n)) + 0.13 * smoothstep(0.75, 0.2, d);
        float g = hB(floor(vQ / 0.014)), h = hB(floor(vQ / 0.03) + 9.0);
        if (max(g, h * 0.93) > k) discard;
        gl_FragColor = vec4(vec3(0.12 + 0.17 * hB(floor(vQ / 0.014) + 4.0)) * uDim, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const o = enfeite(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), m));
  o.position.set(x, 0.008, z);
  return o;
}

// O CORREDOR entre as duas (e o de depois): a mesma pedra lisa, sem luz própria; só o que chega das duas pontas
export function corredorLiso(): (pts: [number, number][], y: number) => CorridorDress {
  return (pts, y) => ({
    plain: true,
    build(c) {
      const [a, b] = [pts[0], pts[pts.length - 1]];
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
      m.onBeforeCompile = (sh: Sh) => {
        Object.assign(sh.uniforms, { uDimA: fxDim, uPa: { value: V(a[0], y, a[1]) }, uPb: { value: V(b[0], y, b[1]) } });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPB; varying vec3 vNB;').replace('#include <project_vertex>', '#include <project_vertex>\nvPB = (modelMatrix * vec4(transformed, 1.0)).xyz; vNB = mat3(modelMatrix) * normal;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vPB; varying vec3 vNB; uniform float uDimA; uniform vec3 uPa; uniform vec3 uPb;')
          .replace('#include <opaque_fragment>', `{
            float da = distance(vPB.xz, uPa.xz), db = distance(vPB.xz, uPb.xz), h = vPB.y - uPa.y;
            float e = 0.05 + 0.3 * exp(-da * 0.75) + 0.3 * exp(-db * 0.75);
            e *= (0.8 + 0.35 * max(normalize(vNB).y, 0.0)) * (1.0 - 0.35 * abs(h - 1.3) / 1.4);
            outgoingLight = vec3(0.985, 0.985, 1.03) * e * 0.86 * uDimA; }
            #include <opaque_fragment>
            gl_FragColor.a = 0.0;`);
      };
      m.customProgramCacheKey = () => 'corredorLiso';
      const W = c.w / 2;
      const pos: number[] = [];
      const nor: number[] = [];
      const face = (q: THREE.Vector3[], n: THREE.Vector3) => {
        const vira = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).dot(n) < 0;
        for (const k of vira ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) (pos.push(...q[k].toArray()), nor.push(...n.toArray()));
      };
      for (let i = 0; i < pts.length - 1; i++) {
        const [s, t] = [pts[i], pts[i + 1]];
        const L = Math.hypot(t[0] - s[0], t[1] - s[1]);
        if (L < 0.05) continue;
        const [dx, dz] = [(t[0] - s[0]) / L, (t[1] - s[1]) / L];
        const p = (u: number, h: number, l: number) => V(s[0] + dx * u - dz * l, y + h, s[1] + dz * u + dx * l);
        for (const k of [-1, 1]) face([p(0, 0, k * (W - 0.02)), p(L, 0, k * (W - 0.02)), p(L, c.h, k * (W - 0.02)), p(0, c.h, k * (W - 0.02))], V(dz * k, 0, -dx * k));
        face([p(0, 0.007, -W), p(L, 0.007, -W), p(L, 0.007, W), p(0, 0.007, W)], V(0, 1, 0));
        face([p(0, c.h - 0.02, -W), p(L, c.h - 0.02, -W), p(L, c.h - 0.02, W), p(0, c.h - 0.02, W)], V(0, -1, 0));
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      c.kit.group.add(enfeite(new THREE.Mesh(g, m)));
    },
  });
}
