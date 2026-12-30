// A SOMBRA DE GENTE NAS SALAS BRANCAS (c6brancoArte.ts; DESIGN.md §303): o recorte de um corpo, visto de onde vem a luz, numa imagem pequena que a pedra lê. A luz da janela
// é paralela, por isso um recorte só serve para o chão, a parede e a porta: cada ponto procura-se nele ao longo da luz. A beira é nítida nos pés e desmancha-se com a distância
// (os níveis menores da imagem). Um desenho barato por corpo e por quadro, sem mapa de sombra.
import * as THREE from 'three';

const LADO = 256;
export const MEIO = 1.12; // (m) metade do que o recorte cobre
const CHAPADO = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, toneMapped: false });

export class Silhueta {
  readonly rt = new THREE.WebGLRenderTarget(LADO, LADO, { depthBuffer: false, stencilBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  readonly centro = new THREE.Vector3(); // o meio do recorte (na sala)
  private readonly cena = new THREE.Scene();
  private readonly cam = new THREE.OrthographicCamera(-MEIO, MEIO, MEIO, -MEIO, 0.1, 12);
  private readonly pares: [THREE.Mesh, THREE.Mesh][] = [];
  private readonly cor = new THREE.Color();
  private readonly c = new THREE.Vector3();
  private readonly l = new THREE.Vector3();
  private vista = 0; // (para a pedra: 0 = nada a ler)

  constructor() {
    this.cena.matrixWorldAutoUpdate = false;
  }
  // as malhas do corpo (partilham a forma e o esqueleto com as de verdade)
  veste(malhas: THREE.Mesh[]) {
    for (const [, g] of this.pares) this.cena.remove(g);
    this.pares.length = 0;
    for (const m of malhas) {
      const sk = m as THREE.SkinnedMesh;
      let g: THREE.Mesh;
      if (sk.isSkinnedMesh) {
        const s = new THREE.SkinnedMesh(sk.geometry, CHAPADO);
        s.bind(sk.skeleton, sk.bindMatrix);
        s.bindMode = sk.bindMode;
        g = s;
      } else g = new THREE.Mesh(m.geometry, CHAPADO);
      g.matrixAutoUpdate = false;
      g.matrixWorldAutoUpdate = false;
      g.frustumCulled = false;
      this.cena.add(g);
      this.pares.push([m, g]);
    }
  }
  get pronta() {
    return this.vista > 0;
  }
  // `sala` = a matriz da sala; `pe` = onde ele está (na sala); `luz` = para onde está a luz (na sala)
  desenha(r: THREE.WebGLRenderer, sala: THREE.Matrix4, pe: THREE.Vector3, luz: THREE.Vector3) {
    if (!this.pares.length) return;
    this.centro.set(pe.x, pe.y + 0.92, pe.z);
    this.c.copy(this.centro).applyMatrix4(sala);
    this.l.copy(luz).transformDirection(sala);
    this.cam.position.copy(this.c).addScaledVector(this.l, 6);
    this.cam.up.set(0, 1, 0);
    this.cam.lookAt(this.c);
    this.cam.updateMatrixWorld(true);
    for (const [m, g] of this.pares) {
      g.matrixWorld.copy(m.matrixWorld);
      const s = g as THREE.SkinnedMesh;
      if (s.isSkinnedMesh) {
        s.bindMatrix.copy((m as THREE.SkinnedMesh).bindMatrix);
        s.bindMatrixInverse.copy((m as THREE.SkinnedMesh).bindMatrixInverse);
      }
    }
    const antes = r.getRenderTarget();
    r.getClearColor(this.cor);
    const alfa = r.getClearAlpha();
    r.setRenderTarget(this.rt);
    r.setClearColor(0x000000, 0);
    r.clear(true, false, false);
    r.render(this.cena, this.cam);
    r.setRenderTarget(antes);
    r.setClearColor(this.cor, alfa);
    this.vista = 1;
  }
  // no carregamento (§341): os dois programas do recorte (o corpo de quem joga e um corpo com esqueleto) ficam prontos; senão montavam-se à porta da sala branca
  aquece(r: THREE.WebGLRenderer) {
    const g = new THREE.BufferGeometry();
    for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2], ['skinWeight', 4]] as const) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(3 * k), k));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(12), 4));
    const pele = new THREE.SkinnedMesh(g, CHAPADO);
    pele.bind(new THREE.Skeleton([new THREE.Bone()]), new THREE.Matrix4());
    const l = [pele, new THREE.Mesh(g, CHAPADO)];
    for (const o of l) (o.frustumCulled = false), this.cena.add(o);
    const antes = r.getRenderTarget();
    r.setRenderTarget(this.rt);
    r.render(this.cena, this.cam);
    r.setRenderTarget(antes);
    this.cena.remove(...l);
    g.dispose();
  }
  dispose() {
    this.rt.dispose();
  }
}
// na pedra: quanto da luz passa pelo corpo `i` até P (`uSC` = o meio do recorte, w = se ele está). Os eixos são os da câmera de cima: o lado e o alto, vistos de onde vem a luz
export const SILHUETA_GLSL = /* glsl */ `
  uniform sampler2D uSil0; uniform sampler2D uSil1; uniform vec4 uSC[2];
  float recorte(sampler2D s, vec4 C, vec3 P, float sv){
    if (C.w < 0.5) return 1.0;
    vec3 d = P - C.xyz;
    float t = -dot(d, uLz);
    if (t < -0.45) return 1.0;
    vec3 X = normalize(vec3(uLz.z, 0.0, -uLz.x)), Y = cross(uLz, X);
    vec2 q = vec2(dot(d, X), dot(d, Y)) / ${MEIO.toFixed(3)};
    if (max(abs(q.x), abs(q.y)) > 1.0) return 1.0;
    q = q * 0.5 + 0.5;
    // a beira: nítida nos pés, larga lá longe (metros, e depois o nível da imagem que os cobre)
    float w = 0.004 + 0.0048 * max(t, 0.0) + sv;
    float g = w / ${(2 * MEIO).toFixed(3)}, n = max(log2(g * ${LADO.toFixed(1)} * 1.5), 0.0);
    vec2 a = vec2(g * 0.75, g * 0.3), b = vec2(-a.y, a.x);
    float k = textureLod(s, q + a, n).r + textureLod(s, q - a, n).r + textureLod(s, q + b, n).r + textureLod(s, q - b, n).r;
    return 1.0 - k * 0.25 * smoothstep(-0.45, -0.2, t);
  }`;
