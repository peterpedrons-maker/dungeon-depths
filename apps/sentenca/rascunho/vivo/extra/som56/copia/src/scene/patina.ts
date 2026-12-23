// A PÁTINA (DESIGN.md §188): a mão do tempo por cima da textura da pedra. Uma variação de tom LARGA (manchas de 1 a 3 m e escorridos em pé),
// pintada no lugar do MUNDO e não do ladrilho: a mesma textura repetida numa parede de 15 m deixa de mostrar a repetição, e cada parede fica
// diferente da vizinha sem custar nenhuma textura a mais. Em pixel: o tom anda em degraus (±19% no máximo), com o pontilhado ordenado preso
// ao pixel da PRÓPRIA textura (não ao da tela: a pátina não escorrega quando a câmera anda); de longe, onde o pixel da textura fica menor que
// o da tela, o degrau vira degradê (o pontilhado ali só cintilaria).
// Um programa só para todas as pedras com pátina (lambert; o phong do chão molhado ganha o seu); o custo é de duas amostras de ruído por pixel.
import * as THREE from 'three';

// ── O RELEVO DE VERDADE (DESIGN.md §266; pedido do Pedro, 22/12: «melhore realmente tudo, todos os tipos de textura») ── a altura desenhada junto com
// a cor (o `bumpMap` do material) deixa de ser só um truque de luz:
//  · FUNDURA: perto do jogador, a textura é lida como um degrau de verdade (o raio do olho desce na pedra até bater): as juntas afundam uns 3 cm, e
//    as quinas dos blocos andam umas na frente das outras quando a cabeça se mexe. Em pixel: a altura é a do pixel da textura, nada borrado;
//  · LUZ por pixel da textura: a inclinação sai dos quatro vizinhos de cada pixel (não da tela, como no bump comum, que tremia de longe): a quina de
//    cima pega a tocha de cima, a de baixo fica na sombra, e isso muda com a luz que anda;
//  · a CAVA escurece (a luz do ambiente não entra na junta).
// No celular (e com ?relevo=0) a fundura fica desligada: só a luz por pixel. A partir de 8 m ela some sozinha.
const Q_REL = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('relevo');
const TOQUE = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
export const PASSOS_RELEVO = Q_REL === '0' || (TOQUE && Q_REL !== '1') ? 0 : 9;
export const uMarcha = { value: 1 }; // (a qualidade baixa desliga a fundura sem refazer nenhum material)
// ── O LUSTRO (§267) ── a chama que se vê na pedra: um brilho estreito onde a luz bate e volta para o olho. A pedra seca quase nada, a molhada bem
// mais, o ferro muito. A luz que anda COM a câmera (a face do dado) não brilha: fazia um borrão no meio da tela (peso.ts).
export const LUSTRO = /* glsl */ `
#include <lights_lambert_pars_fragment>
uniform vec4 uLustro; // (força, dureza, quanto da cor da peça entra no brilho, 0)
void RE_Direct_Lustro(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  RE_Direct_Lambert(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  float nl = dot(geometryNormal, directLight.direction);
  if (nl > 0.0 && directLight.color.r + directLight.color.g + directLight.color.b > 0.05) { // (as chamas longe não entram na conta)
    float s = pow(saturate(dot(geometryNormal, normalize(directLight.direction + geometryViewDir))), uLustro.y) * min(1.0, nl * 5.0);
    s *= 1.0 - smoothstep(0.86, 0.97, dot(directLight.direction, geometryViewDir));
    reflectedLight.directDiffuse += min(directLight.color, vec3(9.0)) * s * uLustro.x * mix(vec3(0.3), material.diffuseColor * 2.4, uLustro.z);
  }
}
#undef RE_Direct
#define RE_Direct RE_Direct_Lustro
`;
// (a pedra seca não leva a conta: a força pequena não se via, e são até 16 luzes por pixel; `temLustro` entra na chave do programa)
export const temLustro = (forca: number) => !TOQUE && forca > 0.1;
export const poeLustro = (sh: Sombreado, forca: number, dureza: number, cor: number) => {
  if (!temLustro(forca)) return;
  sh.uniforms.uLustro = { value: new THREE.Vector4(forca, dureza, cor, 0) };
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_lambert_pars_fragment>', LUSTRO);
};
const REL_PARS = /* glsl */ `
#ifdef USE_BUMPMAP
uniform float uFundo;
uniform float uMarcha;
vec2 relUv;
vec2 relDx;
vec2 relDy;
vec3 relT;
vec3 relB;
float relH(vec2 uv) { return textureGrad(bumpMap, uv, relDx, relDy).x; }
void relevoUv(vec3 P, vec2 uv) {
  vec3 px = dFdx(P);
  vec3 py = dFdy(P);
  relDx = dFdx(uv);
  relDy = dFdy(uv);
  relUv = uv;
  vec3 Ng = cross(px, py);
  float l = length(Ng);
  relT = vec3(0.0);
  relB = vec3(0.0);
  if (l < 1e-12) return;
  Ng /= l;
  vec3 a = cross(py, Ng);
  vec3 b = cross(Ng, px);
  float det = dot(px, a);
  relT = (a * relDx.x + b * relDy.x) / det;
  relB = (a * relDx.y + b * relDy.y) / det;
#if PASSOS_RELEVO > 0
  float dist = length(P);
  float f = uMarcha * (1.0 - smoothstep(4.5, 8.0, dist));
  if (f > 0.0) {
    vec3 V = -P / dist;
    vec2 anda = -vec2(dot(relT, V), dot(relB, V)) / max(abs(dot(V, Ng)), 0.3) * uFundo * f;
    float passo = 1.0 / float(PASSOS_RELEVO);
    float d = 0.0;
    for (int i = 0; i < PASSOS_RELEVO; i++) {
      if (1.0 - relH(uv + anda * d) <= d) break;
      d += passo;
    }
    relUv = uv + anda * min(d, 1.0);
  }
#endif
}
vec3 relevoNormal(vec3 N) {
  vec2 tam = vec2(textureSize(bumpMap, 0));
  vec2 t = 1.0 / tam;
  vec2 c = (floor(relUv * tam) + 0.5) * t;
  float gx = relH(c + vec2(t.x, 0.0)) - relH(c - vec2(t.x, 0.0));
  float gy = relH(c + vec2(0.0, t.y)) - relH(c - vec2(0.0, t.y));
  vec3 g = (gx * tam.x * 0.5 * relT + gy * tam.y * 0.5 * relB) * uFundo * 1.35;
  float m = length(g);
  if (m > 1.6) g *= 1.6 / m;
  return normalize(N - g);
}
#endif
`;
const REL_MAP = /* glsl */ `
#ifdef USE_MAP
  #ifdef USE_BUMPMAP
    relevoUv(-vViewPosition, vMapUv);
    vec4 sampledDiffuseColor = textureGrad(map, relUv, relDx, relDy);
    diffuseColor *= sampledDiffuseColor;
    vec2 relA2 = textureGrad(bumpMap, relUv, relDx, relDy).xy;
    float relA = relA2.x;
    diffuseColor.rgb *= mix(0.74, 1.04, smoothstep(0.08, 0.72, relA));
    // (§267) o relevo NA SOMBRA: o que sobe acima do que está em volta clareia, o que afunda escurece, sem precisar de tocha nenhuma. O «em volta»
    // (a altura borrada) já vem pintado no canal verde (pedra.ts, alturaCanais): nenhuma leitura a mais por pixel
    float relV = relA2.y;
    diffuseColor.rgb *= 1.0 + clamp((relA - relV) * 1.25, -0.34, 0.3);
  #else
    vec4 sampledDiffuseColor = texture2D(map, vMapUv);
    diffuseColor *= sampledDiffuseColor;
  #endif
#endif
`;
const REL_NORMAL = /* glsl */ `
#if defined(USE_BUMPMAP) && defined(USE_MAP)
  normal = relevoNormal(normal);
#endif
`;
export type Sombreado = { uniforms: Record<string, { value: unknown }>; fragmentShader: string };
// (metros da junta mais funda, a partir da escala de relevo que cada material já tinha)
const fundo = (mat: THREE.MeshLambertMaterial | THREE.MeshPhongMaterial) => ({ value: Math.min(0.05, 0.0085 * mat.bumpScale) });
function poeRelevo(sh: Sombreado, u: { value: number }) {
  sh.uniforms.uFundo = u;
  sh.uniforms.uMarcha = uMarcha;
  sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', `#define PASSOS_RELEVO ${PASSOS_RELEVO}\n${REL_PARS}\nvoid main() {`)
    .replace('#include <map_fragment>', REL_MAP)
    .replace('#include <normal_fragment_maps>', REL_NORMAL);
}
// o relevo sozinho, sem a pátina (a rocha, a madeira, o ferro): o material tem de ter `map` e `bumpMap` do mesmo tamanho
export function relevo<M extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(mat: M): M {
  const u = fundo(mat);
  // (`userData.lustro`: [força, dureza, quanto da cor da peça]; a rocha e a madeira, quase nada)
  const l = (mat.userData.lustro as number[] | undefined) ?? [0, 1, 0];
  mat.onBeforeCompile = (sh) => {
    poeRelevo(sh as unknown as Sombreado, u);
    poeLustro(sh as unknown as Sombreado, l[0], l[1], l[2]);
  };
  mat.customProgramCacheKey = () => `relevo${temLustro(l[0]) ? 'L' : ''}`;
  return mat;
}

const GLSL = /* glsl */ `
varying vec3 vPatW;
uniform float uPat;
uniform float uPatTex;
uniform float uPatFloor;
uniform float uPatWet;
float patH(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float patN(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(patH(i), patH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(patH(i + vec3(0.0, 1.0, 0.0)), patH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(patH(i + vec3(0.0, 0.0, 1.0)), patH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(patH(i + vec3(0.0, 1.0, 1.0)), patH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
const float PAT_B[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
float patinaK() {
  vec3 p = vPatW;
  // manchas largas (umidade, fuligem velha, pedra de outra pedreira) + escorridos em pé (a água desce)
  float n = patN(p * 0.42) * 0.6 + patN(p * vec3(0.95, 0.2, 0.95) + 7.3) * 0.4;
  float m = clamp((n - 0.5) * 3.2, -1.0, 1.0);
#ifdef USE_MAP
  #ifdef USE_BUMPMAP
  vec2 tc = relUv * uPatTex;
#else
  vec2 tc = vMapUv * uPatTex;
#endif
#else
  vec2 tc = gl_FragCoord.xy;
#endif
  vec2 q = mod(floor(tc), 4.0);
  float d = (PAT_B[int(q.y) * 4 + int(q.x)] + 0.5) / 16.0;
  float stepped = floor(m * 2.0 + d) / 2.0;
  float fw = max(fwidth(tc.x), fwidth(tc.y));
  float blend = clamp((fw - 0.7) * 2.5, 0.0, 1.0);
  float s = mix(stepped, m, blend);
  // O PÉ DA PAREDE (onde se pisa, se encosta e a umidade sobe do chão): uma faixa mais suja com a borda de cima torta (a linha da umidade):
  // até 0,6 a 1,4 m na pedra seca, até 1,2 a 2,1 m na molhada (uPatWet), que ainda deixa o SAL numa linha clara em cima. Só nas faces em pé
  // (a normal da própria face, pelas derivadas) e só onde o motor disse onde fica o chão (uPatFloor)
  vec3 fn = normalize(cross(dFdx(p), dFdy(p)));
  float hh = p.y - uPatFloor;
  float wall = (1.0 - smoothstep(0.45, 0.75, abs(fn.y))) * step(-0.05, hh);
  float tide = 0.6 + 0.6 * uPatWet + (0.6 + 0.3 * uPatWet) * patN(vec3(p.x * 0.8, 3.1, p.z * 0.8)) + 0.15 * patN(p * vec3(3.0, 0.0, 3.0));
  float g = (1.0 - smoothstep(tide - 0.45, tide, hh)) * wall;
  float gs = mix(floor(g * 2.0 + d) / 2.0, g, blend);
  float salt = uPatWet * wall * step(tide, hh) * (1.0 - step(tide + 0.05 + 0.05 * patN(p * 2.3), hh));
  float ss = mix(step(0.5, d), 0.5, blend) * salt;
  return (1.0 + uPat * s) * (1.0 - (0.3 + 0.1 * uPatWet) * gs) * (1.0 + 0.16 * ss);
}
`;

// `amt`: 1 = a pátina das paredes (±19%); menos no chão. A umidade vem da textura (`map.userData.wet`, 0..1: a pedra molhada do capítulo 2)
export function patina<M extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(mat: M, amt = 1): M {
  const img = mat.map?.image as { width?: number } | undefined;
  const wet = (mat.map?.userData as { wet?: number } | undefined)?.wet ?? 0;
  const u = { uPat: { value: 0.19 * amt }, uPatTex: { value: img?.width ?? 64 }, uPatFloor: { value: -1e5 }, uPatWet: { value: wet } };
  mat.userData.patina = u;
  const FL = wet > 0.5 ? 0.07 + 0.34 * wet : 0; // (só a pedra molhada brilha, §267)
  const uF = fundo(mat);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uPat = u.uPat;
    sh.uniforms.uPatTex = u.uPatTex;
    sh.uniforms.uPatFloor = u.uPatFloor;
    sh.uniforms.uPatWet = u.uPatWet;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPatW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  vPatW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= patinaK();');
    poeLustro(sh as unknown as Sombreado, FL, 16 + 20 * wet, 0.4);
    poeRelevo(sh as unknown as Sombreado, uF); // (antes da pátina: ela lê o pixel que a fundura achou)
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', GLSL + '\nvoid main() {');
  };
  mat.customProgramCacheKey = () => `patina${temLustro(FL) ? 'L' : ''}`;
  return mat;
}

// o motor diz onde fica o chão de uma sala (ou de um corredor) já posta no mundo: o pé das paredes dela ganha a faixa suja (sem isto, nenhuma)
export function setPatinaFloor(group: THREE.Object3D, y: number) {
  group.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (!m) return;
    for (const x of Array.isArray(m) ? m : [m]) {
      const u = x.userData?.patina as { uPatFloor?: { value: number } } | undefined;
      if (u?.uPatFloor) u.uPatFloor.value = y;
    }
  });
}
