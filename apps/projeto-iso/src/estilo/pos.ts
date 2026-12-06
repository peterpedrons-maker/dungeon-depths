// O PÓS-PROCESSO (portado do mockup isométrico, que o tirou de apps/sentenca/src/scene/engine/post.ts e o adaptou à câmera ortográfica):
// 1. brilho barato (o que passa de 0,8 vaza 2 px para os vizinhos);
// 2. o ombro macio por canal (a luz forte não estoura em creme: o vermelho enche primeiro, depois o verde);
// 3. o CONTORNO pela profundidade: só do lado de LÁ da borda (o pixel mais longe que os vizinhos), escurecendo a 45%;
// 4. o PONTILHADO ordenado (Bayer 4×4), bem leve (±1,5%), para as faixas da paleta virarem trama em vez de degrau;
// 5. a PALETA FIXA pela tabela 3D.
// Diferenças para Sentença (de propósito): a profundidade da câmera ortográfica já é linear, então o contorno compara metros (limiar 0,35 m)
// em vez do inverso da distância; sem oclusão de ambiente, névoa por sala, profundidade de campo nem ar quente (podem vir depois).
import * as THREE from 'three';
import { montarLut } from './paleta';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export function criarPos(rt: THREE.WebGLRenderTarget, near: number, far: number, comPaleta = true) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      tRoom: { value: rt.texture },
      tDepth: { value: rt.depthTexture },
      tLut: { value: comPaleta ? montarLut() : null },
      uRes: { value: new THREE.Vector2(rt.width, rt.height) },
      uNear: { value: near },
      uFar: { value: far },
      uLut: { value: comPaleta ? 1 : 0 },
      uContorno: { value: 0.45 }, // quanto o contorno escurece (multiplica por isto)
      uPontilhado: { value: 0.03 },
    },
    vertexShader: VERT,
    fragmentShader: `
      uniform sampler2D tRoom; uniform sampler2D tDepth; uniform highp sampler3D tLut;
      uniform vec2 uRes; uniform float uNear; uniform float uFar; uniform float uLut; uniform float uContorno; uniform float uPontilhado;
      varying vec2 vUv;
      vec3 shoulder(vec3 c){ const float K = 0.7; vec3 x = max(c - K, 0.0); return min(c, vec3(K)) + (1.0 - K) * x / (x + 0.2); }
      float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
      float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }
      // câmera ortográfica: a profundidade já é linear (metros)
      float Z(vec2 uv){ return uNear + texture2D(tDepth, uv).r * (uFar - uNear); }
      void main(){
        vec2 o = 1.0 / uRes;
        vec3 c = texture2D(tRoom, vUv).rgb;
        float zc = Z(vUv);
        float lx = 2.0 * zc - Z(vUv - vec2(o.x, 0.0)) - Z(vUv + vec2(o.x, 0.0));
        float ly = 2.0 * zc - Z(vUv - vec2(0.0, o.y)) - Z(vUv + vec2(0.0, o.y));
        float edge = step(0.35, max(lx, ly)) * step(zc, uFar - 2.0);
        vec3 glow = vec3(0.0);
        for (int k = 0; k < 8; k++) { float a = float(k) * 0.7853982; glow += max(texture2D(tRoom, vUv + vec2(cos(a), sin(a)) * o * 2.0).rgb - 0.8, 0.0); }
        c += glow * 0.1;
        c = shoulder(c);
        c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
        c *= mix(1.0, uContorno, edge);
        c += (bayer4(floor(vUv * uRes)) - 0.47) * uPontilhado;
        c = clamp(c, 0.0, 1.0);
        gl_FragColor = vec4(uLut > 0.5 ? texture(tLut, c).rgb : c, 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
  });
  return mat;
}

// copia uma imagem para a tela inteira (a imagem pequena esticada sem suavizar: os pixels ficam quadrados)
export function criarCopia(src: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: src } },
    vertexShader: VERT,
    fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }',
    depthTest: false,
    depthWrite: false,
  });
}

// uma cena de um quadro só, que cobre a tela (para o céu, o pós-processo e a cópia)
export function cenaDeQuadro(mat: THREE.Material) {
  const s = new THREE.Scene();
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  q.frustumCulled = false;
  s.add(q);
  return s;
}
