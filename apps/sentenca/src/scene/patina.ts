// A PÁTINA (DESIGN.md §188): a mão do tempo por cima da textura da pedra. Uma variação de tom LARGA (manchas de 1 a 3 m e escorridos em pé),
// pintada no lugar do MUNDO e não do ladrilho: a mesma textura repetida numa parede de 15 m deixa de mostrar a repetição, e cada parede fica
// diferente da vizinha sem custar nenhuma textura a mais. Em pixel: o tom anda em degraus (±19% no máximo), com o pontilhado ordenado preso
// ao pixel da PRÓPRIA textura (não ao da tela: a pátina não escorrega quando a câmera anda); de longe, onde o pixel da textura fica menor que
// o da tela, o degrau vira degradê (o pontilhado ali só cintilaria).
// Um programa só para todas as pedras com pátina (lambert; o phong do chão molhado ganha o seu); o custo é de duas amostras de ruído por pixel.
import * as THREE from 'three';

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
  vec2 tc = vMapUv * uPatTex;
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
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uPat = u.uPat;
    sh.uniforms.uPatTex = u.uPatTex;
    sh.uniforms.uPatFloor = u.uPatFloor;
    sh.uniforms.uPatWet = u.uPatWet;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPatW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n  vPatW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', GLSL + '\nvoid main() {').replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= patinaK();');
  };
  mat.customProgramCacheKey = () => 'patina';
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
