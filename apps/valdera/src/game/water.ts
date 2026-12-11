import * as THREE from "three";
import { LOOK } from "./materials";
import { LAKE, MAP_HALF, SHALLOW, lakeR, riverW, riverZ, waterAt } from "../sim/data/vale";

// Água pintada no shader, em "pixels" de 1/16 m pra combinar com o chão:
// - rio: listras e espuma que correm na direção da correnteza (oeste → leste);
// - lago: água parada, só manchas claras se mexendo devagar e brilhos que piscam;
// - perto da margem é rasa (turquesa transparente, mostra o fundo) e fica escura no fundo;
// - uma linha de espuma lambe a margem.
// Atributos por vértice: profundidade (0 na margem → 1 no fundo) e o vetor da correnteza.

const VERT = /* glsl */ `
attribute float depth;
attribute vec2 flow;
varying float vDepth;
varying vec2 vFlow;
varying vec2 vW;
#include <fog_pars_vertex>
void main() {
  vDepth = depth;
  vFlow = flow;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform float uShallowD;
uniform float uGrid;
varying float vDepth;
varying vec2 vFlow;
varying vec2 vW;
#include <fog_pars_fragment>

float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 p = uGrid > 0.5 ? (floor(vW * uGrid) + 0.5) / uGrid : vW; // grade de pixel no mundo (ou liso)
  float sp = length(vFlow);
  vec2 dir = sp > 0.001 ? vFlow / sp : vec2(1.0, 0.0);
  vec2 q = vec2(dot(p, dir), dot(p, vec2(-dir.y, dir.x))); // ao longo / através da correnteza
  float d = vDepth;
  float bayer = h21(floor(vW * 16.0)) - 0.5;

  // cor base em 4 faixas: raso (vê o fundo) → médio → fundo
  vec3 shallowC = vec3(0.22, 0.55, 0.62);
  vec3 midC = vec3(0.12, 0.38, 0.56);
  vec3 deepC = vec3(0.06, 0.26, 0.5);
  vec3 abyssC = vec3(0.03, 0.18, 0.42);
  float dd = d + bayer * 0.08;
  vec3 col = dd < uShallowD ? shallowC : dd < 0.55 ? midC : dd < 0.85 ? deepC : abyssC;
  float alpha = dd < uShallowD ? 0.55 : dd < 0.55 ? 0.86 : 0.94;

  float hi = 0.0; // 0 nada, 1 brilho, 2 espuma
  if (sp > 0.01) {
    // rio: listras alongadas que descem com a correnteza (mais rápido no meio)
    float v = sp * (0.6 + d * 0.8);
    vec2 u = vec2((q.x - uTime * v) * 0.45, q.y * 2.6);
    float n = vn(u) * 0.6 + vn(u * 2.3 + 7.0) * 0.4;
    if (n > 0.76) hi = 1.0;
    if (n > 0.9) hi = 2.0;
    // marolas atrás das pedras/rasos: espuma picotada no raso
    if (d < uShallowD * 0.9) {
      float m = vn(vec2((q.x - uTime * v * 1.4) * 1.3, q.y * 5.0));
      if (m > 0.8) hi = 2.0;
    }
  } else {
    // lago: parado — manchas claras que respiram devagar e brilhos que piscam
    // lago: parado — reflexo do céu em manchas largas que respiram devagar e brilhos que piscam
    float n = vn(p * 0.35 + vec2(uTime * 0.04, uTime * 0.025)) * 0.65 + vn(p * 1.3 - uTime * 0.03) * 0.35;
    if (n > 0.7 && d > 0.15) hi = 0.6;
    if (vn(vec2(p.x * 0.6, p.y * 3.0) + uTime * 0.05) > 0.86 && d > 0.3) hi = 1.0; // marolinha horizontal
    if (h21(floor(vW * 16.0) + floor(uTime * 1.6)) > 0.998) hi = 2.0;
  }

  // espuma lambendo a margem
  float lap = 0.035 + 0.025 * sin(uTime * 1.8 + p.x * 2.1 + p.y * 1.7) + 0.015 * sin(uTime * 3.1 - p.x * 4.0);
  if (d < lap) hi = 2.0;
  else if (d < lap + 0.03) hi = max(hi, 1.0);

  if (hi > 1.5) { col = vec3(0.86, 0.95, 0.97); alpha = 0.95; }
  else if (hi > 0.8) { col = mix(col, vec3(0.56, 0.82, 0.9), 0.6); alpha = max(alpha, 0.85); }
  else if (hi > 0.3) { col = mix(col, vec3(0.42, 0.68, 0.82), 0.35); }

  gl_FragColor = vec4(col, alpha);
  #include <fog_fragment>
}`;

export function buildWater(): { mesh: THREE.Mesh; update(t: number): void } {
  const pos: number[] = [], dep: number[] = [], flo: number[] = [], idx: number[] = [];
  const RIVER_D = 3.0; // metros até a profundidade máxima

  // ---- rio: faixa com 9 vértices através, pra profundidade variar da margem ao meio
  const ACROSS = 9;
  // o rio acaba onde entra no lago (o lago tem a própria malha)
  const x0 = -MAP_HALF - 14;
  let x1 = LAKE.x - 4;
  for (let x = LAKE.x - 40; x < LAKE.x; x += 0.25) {
    const lx = x - LAKE.x, lz = riverZ(x) - LAKE.z;
    if (lakeR(Math.atan2(lz, lx)) - Math.hypot(lx, lz) > 1.2) {
      x1 = x;
      break;
    }
  }
  void waterAt;
  let rows = 0;
  for (let x = x0; x <= x1 + 0.01; x += 1.0) {
    const zc = riverZ(x), w = riverW(x) + 0.08;
    const dzdx = (riverZ(x + 0.5) - riverZ(x - 0.5)) / 1.0;
    const L = Math.hypot(1, dzdx);
    // a correnteza aperta onde o rio é estreito
    const speed = 1.3 * (3.2 / riverW(x));
    // perto da ponte a água passa por baixo — não muda nada aqui
    for (let k = 0; k < ACROSS; k++) {
      const t = (k / (ACROSS - 1)) * 2 - 1;
      const z = zc + t * w;
      pos.push(x, -0.02, z);
      dep.push(Math.max(0, Math.min(1, (riverW(x) - Math.abs(z - zc)) / RIVER_D)));
      flo.push((1 / L) * speed, (dzdx / L) * speed);
    }
    if (rows > 0) {
      const a = (rows - 1) * ACROSS, b = rows * ACROSS;
      for (let k = 0; k < ACROSS - 1; k++) idx.push(a + k, a + k + 1, b + k, a + k + 1, b + k + 1, b + k);
    }
    rows++;
  }

  // ---- lago: anéis do centro até a margem irregular
  const SEG = 96, RINGS = 12;
  const base = pos.length / 3;
  for (let ri = 0; ri <= RINGS; ri++) {
    // anéis mais juntos perto da margem (onde a profundidade muda)
    const f = 1 - Math.pow(1 - ri / RINGS, 2.2);
    for (let s = 0; s < SEG; s++) {
      const a = (s / SEG) * Math.PI * 2;
      const R = lakeR(a) + 0.1;
      const r = f * R;
      pos.push(LAKE.x + Math.cos(a) * r, -0.025, LAKE.z + Math.sin(a) * r);
      dep.push(Math.max(0, Math.min(1, (lakeR(a) - r) / RIVER_D)));
      flo.push(0, 0);
    }
  }
  for (let ri = 0; ri < RINGS; ri++)
    for (let s = 0; s < SEG; s++) {
      const a = base + ri * SEG + s, b = base + ri * SEG + ((s + 1) % SEG);
      const c = a + SEG, d = b + SEG;
      idx.push(a, c, b, b, c, d);
    }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("depth", new THREE.Float32BufferAttribute(dep, 1));
  geo.setAttribute("flow", new THREE.Float32BufferAttribute(flo, 2));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();

  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uShallowD: { value: SHALLOW / RIVER_D } }]),
    transparent: true,
    fog: true,
    side: THREE.DoubleSide,
  });
  mat.uniforms.uGrid = LOOK.uGrid; // compartilhado: muda junto com o estilo visual
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 1;
  mesh.receiveShadow = false;
  return {
    mesh,
    update(t) {
      mat.uniforms.uTime.value = t;
    },
  };
}
