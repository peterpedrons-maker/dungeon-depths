import * as THREE from "three";
import { MAP_HALF } from "../sim/data/vale";
import { animeMaterial } from "./materials";
import { rng } from "./props";

// Céu e horizonte pra câmera livre: cúpula com degradê, sol e nuvens (shader), e um anel de
// montanhas low-poly em volta do vale, já "lavadas" pela distância (perspectiva aérea) pra se
// misturarem com a neblina. A cúpula acompanha a câmera, então nunca se chega nela.

export const HAZE = new THREE.Color("#b9cbd9"); // cor do horizonte = cor da neblina

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // sempre no fundo
}`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGround;
uniform vec3 uSunDir;
uniform float uTime;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += vn(p) * a; p *= 2.03; a *= 0.5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float y = d.y;
  // degradê: chão (abaixo do horizonte) → horizonte claro e enevoado → azul do alto
  vec3 col = y < 0.0 ? mix(uHorizon, uGround, smoothstep(0.0, -0.25, y)) : mix(uHorizon, uZenith, pow(smoothstep(0.0, 0.55, y), 0.8));
  // sol: disco quente com halo
  float sd = max(dot(d, normalize(uSunDir)), 0.0);
  col += vec3(1.0, 0.85, 0.6) * pow(sd, 24.0) * 0.35 + vec3(1.0, 0.95, 0.85) * smoothstep(0.9985, 0.9995, sd);
  // nuvens: manchas fofas projetadas num "teto", andando devagar
  if (y > 0.02) {
    vec2 uv = d.xz / (y + 0.12) * 1.6 + vec2(uTime * 0.008, uTime * 0.003);
    float n = fbm(uv);
    float c = smoothstep(0.52, 0.72, n) * smoothstep(0.02, 0.2, y);
    vec3 cloud = mix(vec3(0.82, 0.86, 0.92), vec3(1.0, 0.98, 0.95), smoothstep(0.55, 0.8, n));
    col = mix(col, cloud, c * 0.85);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function buildSky(scene: THREE.Scene): { update(camPos: THREE.Vector3, t: number): void } {
  const mat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    uniforms: {
      uZenith: { value: new THREE.Color("#4f86c6") },
      uHorizon: { value: HAZE.clone() },
      uGround: { value: new THREE.Color("#8a9a86") },
      uSunDir: { value: new THREE.Vector3(10, 18, 5).normalize() },
      uTime: { value: 0 },
    },
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);

  // ---- anel de montanhas em volta do vale (malha polar com altura por ruído)
  const r = rng(77);
  const SEG = 160, RINGS = 9;
  const R0 = MAP_HALF + 70, R1 = MAP_HALF + 330;
  const peaks = Array.from({ length: 14 }, () => ({ a: r() * Math.PI * 2, h: 50 + r() * 70, w: 0.18 + r() * 0.25 }));
  const height = (a: number, t: number) => {
    let h = 18 + Math.sin(a * 5 + 1) * 8 + Math.sin(a * 13) * 5;
    for (const p of peaks) {
      let da = Math.abs(a - p.a);
      da = Math.min(da, Math.PI * 2 - da);
      h += p.h * Math.max(0, 1 - da / p.w) ** 1.6;
    }
    // sobe da beira do vale até a crista e desce um pouco depois
    return h * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) * (1 - Math.max(0, t - 0.8) * 1.5);
  };
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const cGrass = new THREE.Color("#3e6a34"), cRock = new THREE.Color("#6f6a66"), cSnow = new THREE.Color("#eef2f6"), cForest = new THREE.Color("#2a4a2c");
  const c = new THREE.Color();
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS;
    const rad = R0 + (R1 - R0) * t;
    for (let s = 0; s < SEG; s++) {
      const a = (s / SEG) * Math.PI * 2 + (r() - 0.5) * 0.01;
      const h = height(a, t) + (r() - 0.5) * 6 * t;
      pos.push(Math.cos(a) * rad, h - 0.5, Math.sin(a) * rad);
      // cor por altura (mata embaixo, pedra, neve nos picos) e lavada pela distância
      if (h > 70) c.copy(cSnow);
      else if (h > 38) c.copy(cRock).lerp(cSnow, Math.max(0, (h - 58) / 12));
      else if (h > 14) c.copy(cForest).lerp(cRock, (h - 14) / 24);
      else c.copy(cGrass).lerp(cForest, h / 14);
      c.multiplyScalar(0.9 + r() * 0.16).lerp(HAZE, 0.35 + t * 0.4);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < RINGS; i++)
    for (let s = 0; s < SEG; s++) {
      const a = i * SEG + s, b = i * SEG + ((s + 1) % SEG), cc = a + SEG, d = b + SEG;
      idx.push(a, cc, b, b, cc, d);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  const flat = geo.toNonIndexed(); // faces chapadas (low-poly)
  flat.computeVertexNormals();
  const mm = animeMaterial({ vertexColors: true });
  mm.fog = false;
  const mountains = new THREE.Mesh(flat, mm);
  mountains.frustumCulled = false;
  scene.add(mountains);

  return {
    update(camPos, t) {
      dome.position.copy(camPos);
      mat.uniforms.uTime.value = t;
    },
  };
}
