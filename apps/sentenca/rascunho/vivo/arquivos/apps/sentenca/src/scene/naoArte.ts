// O RISCO DO NÃO (docs/cap6/arte.md; engine/nao.ts diz onde): um traço de luz que nasce no dado e corre para os dois lados, afinando até sumir, com grãos de
// luz que caem dele; em volta do dado, um pouco deles, para o cubo escuro se ler. O do eco é o mesmo traço, falhado e mais fraco.
import * as THREE from 'three';
import { fxClock, fxDim } from './fx';

export interface Risco {
  mesh: THREE.Mesh;
  // `a` e `b`: os cantos da caixa do risco, no mundo; `p`: o dado (ou o eco), no mundo; `id`: o que ele risca
  poe(id: string | null, a?: THREE.Vector3, b?: THREE.Vector3, p?: THREE.Vector3): void;
}
const ALTO = 1.1; // (a altura da faixa onde os grãos cabem)
export function makeRisco(eco: boolean): Risco {
  const u = { uT: fxClock, uDim: fxDim, uN: { value: 0 }, uP: { value: new THREE.Vector3() }, uX: { value: 1 }, uL: { value: new THREE.Vector2() } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      varying vec3 vW; varying vec3 vN; uniform float uT; uniform float uDim; uniform float uN; uniform vec3 uP; uniform float uX; uniform vec2 uL;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        if (abs(vN.y) > 0.5) discard;
        vec3 d = vW - uP;
        float a = uX > 0.5 ? d.x : d.z;                 // ao longo do traço
        float ponta = a > 0.0 ? uL.y : uL.x;            // até onde ele vai para este lado
        float u = abs(a) / max(ponta, 0.01);
        float cresce = 1.0 - pow(1.0 - clamp((uT - uN) / 0.32, 0.0, 1.0), 3.0);
        if (u > cresce) discard;
        float fw = max(fwidth(d.y), 1e-4);
        float meia = max(0.024 * sqrt(max(0.0, 1.0 - u)), 0.62 * fw * step(u, 0.93));
        float traco = step(abs(d.y), meia);
        ${eco ? 'traco *= step(0.34, fract(abs(a) * 4.0 + 0.1));' : ''}
        // os grãos: juntos do traço e do dado; os de baixo caem devagar
        float G = max(0.035, 1.5 * fw);
        vec2 q = vec2(a, d.y + (d.y < 0.0 ? uT * 0.05 : 0.0)) / G;
        vec2 c = floor(q);
        float r = h(c);
        float perto = 0.5 * exp(-abs(d.y) / 0.05) * (1.0 - u) + 0.62 * exp(-pow(length(vec2(a, d.y)) / 0.34, 2.0));
        float grao = step(r, perto * ${eco ? '0.45' : '0.7'}) * step(max(abs(fract(q.x) - 0.5), abs(fract(q.y) - 0.5)), 0.34);
        float v = max(traco * ${eco ? '0.62' : '1.0'}, grao * (0.35 + 0.4 * h(c + 5.0)));
        if (v < 0.02) discard;
        gl_FragColor = vec4(vec3(0.94, 0.95, 0.97) * uDim, v);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  let era: string | null = null;
  return {
    mesh,
    poe(id, a, b, p) {
      mesh.visible = !!id;
      if (id && id !== era) u.uN.value = fxClock.value;
      era = id;
      if (!id || !a || !b || !p) return;
      const [dx, dz] = [Math.abs(a.x - b.x), Math.abs(a.z - b.z)];
      const emX = dx >= dz;
      mesh.position.set((a.x + b.x) / 2, p.y, (a.z + b.z) / 2);
      mesh.scale.set(dx, ALTO, dz);
      u.uP.value.copy(p);
      u.uX.value = emX ? 1 : 0;
      u.uL.value.set(emX ? p.x - Math.min(a.x, b.x) : p.z - Math.min(a.z, b.z), emX ? Math.max(a.x, b.x) - p.x : Math.max(a.z, b.z) - p.z);
    },
  };
}
