// A ÁGUA: a textura que CORRE (o deslocamento do UV anda com o tempo) e, por cima, o BRILHO DO SOL: pixels que acendem e somem (um sorteio
// por pixel e por instante, 7 vezes por segundo), creme e ciano. De noite o brilho quase some (`brilho` cai a 15%).
// Serve para canal, bacia, bica e cascata (o plano em pé).
import * as THREE from 'three';
import { canvasAgua } from './texturas';
import { toTexture } from './util';
import { lambert } from './kit';

export class Agua {
  private correntes: { t: THREE.Texture; speed: number }[] = [];
  private brilhos: THREE.ShaderMaterial[] = [];
  private img = canvasAgua();
  constructor(private cena: THREE.Scene) {}

  private matBrilho(w: number, h: number) {
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uK: { value: 1 }, uRes: { value: new THREE.Vector2(w * 22, h * 22) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT; uniform float uK; uniform vec2 uRes; varying vec2 vUv;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
        void main(){ vec2 c = floor(vUv * uRes); float f = floor(uT * 7.0); float s = h(vec3(c, f)); float a = step(0.988, s) * uK;
          if (a < 0.01) discard; gl_FragColor = vec4(mix(vec3(0.85, 1.0, 1.0), vec3(1.0, 0.95, 0.7), h(vec3(c, 3.0))), 0.9); }`,
      transparent: true,
      depthWrite: false,
    });
    this.brilhos.push(m);
    return m;
  }

  // um plano de água (deitado, ou em pé para a cascata e a bica); `rep` = repetições da textura; `speed` = metros de textura por segundo
  plano(w: number, h: number, x: number, y: number, z: number, { emPe = false, speed = 0.35, rep = [1, 1] as [number, number], emissivo = 0.25, opacidade = 1 } = {}) {
    const t = toTexture(this.img, rep);
    const mat = lambert({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emissivo });
    if (opacidade < 1) Object.assign(mat, { transparent: true, opacity: opacidade });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    if (!emPe) m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    this.cena.add(m);
    this.correntes.push({ t, speed });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.matBrilho(w, h));
    if (!emPe) s.rotation.x = -Math.PI / 2;
    s.position.set(x, y + 0.004, z + (emPe ? 0.01 : 0));
    this.cena.add(s);
    return m;
  }

  atualizar(t: number, night: number) {
    for (const c of this.correntes) c.t.offset.y = -c.speed * t;
    for (const m of this.brilhos) {
      m.uniforms.uT.value = t;
      m.uniforms.uK.value = 1 - night * 0.85;
    }
  }
}
