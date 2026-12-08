import * as THREE from "three";

export const LAYER_WORLD = 0;
export const LAYER_FX = 1;

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// Composição final: amostra o alvo de baixa resolução em blocos inteiros de pixels da tela,
// desenha contorno onde há salto de profundidade e um brilho fino em quinas (salto de normal).
const frag = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tNormal;
uniform vec2 uRes;
uniform float uScale;
uniform vec2 uOffset;
uniform float uFlash;
uniform vec3 uFlashColor;
uniform vec3 uOutline;
varying vec2 vUv;

float D(vec2 uv) { return texture2D(tDepth, uv).r; }
vec3 N(vec2 uv) { return texture2D(tNormal, uv).rgb * 2.0 - 1.0; }

void main() {
  vec2 px = 1.0 / uRes;
  vec2 uv = (gl_FragCoord.xy / uScale + uOffset) * px;
  vec4 col = texture2D(tColor, uv);
  float d = D(uv);
  vec2 offs[4];
  offs[0] = vec2(px.x, 0.0); offs[1] = vec2(-px.x, 0.0); offs[2] = vec2(0.0, px.y); offs[3] = vec2(0.0, -px.y);
  float dEdge = 0.0;
  float nEdge = 0.0;
  vec3 n = N(uv);
  for (int i = 0; i < 4; i++) {
    float dn = D(uv + offs[i]);
    dEdge += clamp(dn - d, 0.0, 1.0);
    if (abs(dn - d) < 0.004) {
      vec3 nn = N(uv + offs[i]);
      nEdge += max(0.0, dot(n - nn, normalize(vec3(-0.4, 1.0, 0.6))));
    }
  }
  if (d < 0.9999 && dEdge > 0.0035) {
    col.rgb = mix(col.rgb, uOutline, 0.82);
  } else if (nEdge > 0.18) {
    col.rgb *= 1.0 + 0.35 * clamp(nEdge, 0.0, 1.0);
  }
  col.rgb = mix(col.rgb, uFlashColor, uFlash);
  gl_FragColor = vec4(col.rgb, 1.0);
  #include <colorspace_fragment>
}
`;

export class PixelRenderer {
  renderer: THREE.WebGLRenderer;
  lowW = 320;
  lowH = 240;
  scale = 4;
  private colorRT: THREE.WebGLRenderTarget;
  private normalRT: THREE.WebGLRenderTarget;
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quadMat: THREE.ShaderMaterial;
  private normalMat = new THREE.MeshNormalMaterial();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    const mk = () =>
      new THREE.WebGLRenderTarget(4, 4, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        type: THREE.HalfFloatType,
      });
    this.colorRT = mk();
    this.colorRT.depthTexture = new THREE.DepthTexture(4, 4);
    this.colorRT.depthTexture.minFilter = THREE.NearestFilter;
    this.colorRT.depthTexture.magFilter = THREE.NearestFilter;
    this.normalRT = mk();

    this.quadMat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        tColor: { value: this.colorRT.texture },
        tDepth: { value: this.colorRT.depthTexture },
        tNormal: { value: this.normalRT.texture },
        uRes: { value: new THREE.Vector2(4, 4) },
        uScale: { value: 4 },
        uOffset: { value: new THREE.Vector2() },
        uFlash: { value: 0 },
        uFlashColor: { value: new THREE.Color(1, 1, 1) },
        uOutline: { value: new THREE.Color("#120c1c") },
      },
      depthTest: false,
      depthWrite: false,
    });
    this.quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.quadMat));
  }

  // escolhe um fator inteiro de pixel tal que o menor lado tenha ~220 pixels "de arte"
  setSize(cssW: number, cssH: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(cssW, cssH, false);
    const dw = Math.round(cssW * dpr);
    const dh = Math.round(cssH * dpr);
    this.scale = Math.max(1, Math.round(Math.min(dw, dh) / 220));
    this.lowW = Math.ceil(dw / this.scale) + 1;
    this.lowH = Math.ceil(dh / this.scale) + 1;
    this.colorRT.setSize(this.lowW, this.lowH);
    this.normalRT.setSize(this.lowW, this.lowH);
    this.quadMat.uniforms.uRes.value.set(this.lowW, this.lowH);
    this.quadMat.uniforms.uScale.value = this.scale;
  }

  set offset(v: THREE.Vector2) {
    this.quadMat.uniforms.uOffset.value.copy(v);
  }
  set flash(v: number) {
    this.quadMat.uniforms.uFlash.value = v;
  }
  set flashColor(c: THREE.Color) {
    this.quadMat.uniforms.uFlashColor.value.copy(c);
  }

  render(scene: THREE.Scene, camera: THREE.Camera) {
    const r = this.renderer;
    // cor (com sombras atualizadas uma vez por quadro)
    r.shadowMap.needsUpdate = true;
    camera.layers.enableAll();
    r.setRenderTarget(this.colorRT);
    r.render(scene, camera);
    // normais, só do mundo (efeitos transparentes ficam de fora pra não gerar contorno)
    const bg = scene.background;
    scene.background = null;
    scene.overrideMaterial = this.normalMat;
    camera.layers.set(LAYER_WORLD);
    r.setRenderTarget(this.normalRT);
    r.setClearColor(0x8080ff, 1);
    r.clear();
    r.render(scene, camera);
    scene.overrideMaterial = null;
    scene.background = bg;
    camera.layers.enableAll();
    // composição na tela
    r.setRenderTarget(null);
    r.render(this.quadScene, this.quadCam);
  }

  dispose() {
    this.colorRT.dispose();
    this.normalRT.dispose();
    this.quadMat.dispose();
    this.renderer.dispose();
  }
}
