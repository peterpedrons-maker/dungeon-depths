import * as THREE from "three";
import { DETAIL, DETAIL_AMOUNT, DETAIL_SCALE, detailTexture } from "./detail";

let gradient: THREE.DataTexture | null = null;

// Visual "liso" (estilo 3, à la MMOs 3D dos anos 2000): sombreado em degradê em vez de faixas,
// texturas filtradas em vez de pixel. Uniformes compartilhados por todos os materiais.
export const LOOK = {
  smooth: false,
  uSoft: { value: 0 },
  uGrid: { value: 16 }, // grade de "pixel" da água (0 = sem grade)
};
// texturas pintadas pixel a pixel (chão, pedra, madeira…) que trocam de filtro com o estilo
export const PIXEL_TEXTURES = new Set<THREE.Texture>();
export function applyTexFilter(t: THREE.Texture) {
  const f = LOOK.smooth ? THREE.LinearFilter : THREE.NearestFilter;
  if (t.magFilter !== f) {
    t.magFilter = f;
    t.minFilter = f;
    t.needsUpdate = true;
  }
}
export function setSmoothLook(on: boolean) {
  LOOK.smooth = on;
  LOOK.uSoft.value = on ? 1 : 0;
  LOOK.uGrid.value = on ? 0 : 16;
  const g = animeGradient();
  const f = on ? THREE.LinearFilter : THREE.NearestFilter;
  g.minFilter = g.magFilter = f;
  g.needsUpdate = true;
  PIXEL_TEXTURES.forEach(applyTexFilter);
}

// rampa de 4 tons com filtro nearest — sombreamento "chapado" típico de pixel art
export function toonGradient(): THREE.DataTexture {
  if (gradient) return gradient;
  const data = new Uint8Array([70, 130, 200, 255]);
  gradient = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

export function toon(color: string, emissive = "#000000", emissiveIntensity = 1): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradient(),
    emissive,
    emissiveIntensity,
  });
}

// rampa de 2 tons (luz / sombra com corte seco) usada nos personagens — cel shading de anime
let gradient2: THREE.DataTexture | null = null;
export function animeGradient(): THREE.DataTexture {
  if (gradient2) return gradient2;
  // 3 tons: sombra funda, meia-sombra no terminador e luz — mais volume que 2 tons
  const data = new Uint8Array([96, 164, 255, 255]);
  gradient2 = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  gradient2.minFilter = THREE.NearestFilter;
  gradient2.magFilter = THREE.NearestFilter;
  gradient2.needsUpdate = true;
  return gradient2;
}

// Material de personagem estilo anime: toon de 2 tons + sombra puxada pro roxo (em vez de
// só escurecer) + luz de contorno (rim light) no lado iluminado da silhueta.
// Uniformes de detalhe compartilhados por todos os materiais
const DETAIL_UNIFORMS = {
  tDetail: { value: null as THREE.DataArrayTexture | null },
  uDetailScale: { value: DETAIL_SCALE },
  uDetailAmount: { value: DETAIL_AMOUNT },
};

// Detalhe por projeção triplanar nas coordenadas do próprio modelo (sem UV): a camada vem do
// atributo "tex" de cada vértice (0 = sem detalhe). No chão ("ground") a camada é escolhida
// pela cor do pixel: grama onde é verde, terra onde é marrom.
const DETAIL_GLSL = /* glsl */ `
uniform highp sampler2DArray tDetail;
uniform float uDetailScale[13];
uniform float uDetailAmount[13];
varying float vTex;
varying vec3 vLP;
varying vec3 vLN;
vec3 triDetail(float layer) {
  int li = int(layer + 0.5);
  float sc = uDetailScale[li];
  vec3 w = pow(abs(normalize(vLN)) + 1e-4, vec3(4.0));
  w /= (w.x + w.y + w.z);
  vec3 a = texture(tDetail, vec3(vLP.zy * sc, layer)).rgb;
  vec3 b = texture(tDetail, vec3(vLP.xz * sc, layer)).rgb;
  vec3 c = texture(tDetail, vec3(vLP.xy * sc, layer)).rgb;
  vec3 d = a * w.x + b * w.y + c * w.z;
  return mix(vec3(1.0), d * 2.0, uDetailAmount[li]);
}
`;

export function animeMaterial(opts: { vertexColors?: boolean; color?: string; ground?: boolean; detail?: number } = {}): THREE.MeshToonMaterial {
  const m = new THREE.MeshToonMaterial({
    vertexColors: opts.vertexColors ?? true,
    color: opts.color ?? "#ffffff",
    gradientMap: animeGradient(),
    emissive: new THREE.Color(0, 0, 0),
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSoft = LOOK.uSoft;
    if (!DETAIL_UNIFORMS.tDetail.value) DETAIL_UNIFORMS.tDetail.value = detailTexture();
    Object.assign(sh.uniforms, DETAIL_UNIFORMS);
    sh.vertexShader =
      "attribute float tex;\nvarying float vTex;\nvarying vec3 vLP;\nvarying vec3 vLN;\n" +
      sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\tvTex = tex;\n\tvLP = position;\n\tvLN = normal;");
    sh.fragmentShader = DETAIL_GLSL + sh.fragmentShader.replace(
      "#include <color_fragment>",
      opts.ground
        ? /* glsl */ `#include <color_fragment>
        {
          // chão: folhinhas de grama no verde, torrões na terra (2 tamanhos pra não repetir;
          // escalas com número inteiro de repetições por bloco de 32 m, sem emenda entre blocos)
          vec3 base = diffuseColor.rgb;
          float green = clamp((base.g - max(base.r, base.b)) * 6.0, 0.0, 1.0);
          vec2 p = vLP.xz;
          vec3 g1 = texture(tDetail, vec3(p * 1.75, ${DETAIL.grass}.0)).rgb;
          vec3 g2 = texture(tDetail, vec3(p * 0.4375 + 0.37, ${DETAIL.grass}.0)).rgb;
          vec3 d1 = texture(tDetail, vec3(p * 1.40625, ${DETAIL.dirt}.0)).rgb;
          vec3 d2 = texture(tDetail, vec3(p * 0.375 + 0.11, ${DETAIL.dirt}.0)).rgb;
          vec3 gd = mix(vec3(1.0), g1 * g2 * 4.0, 0.6);
          vec3 dd = mix(vec3(1.0), d1 * d2 * 4.0, 0.65);
          diffuseColor.rgb *= mix(dd, gd, green);
        }`
        : opts.detail
          ? /* glsl */ `#include <color_fragment>
        diffuseColor.rgb *= triDetail(${opts.detail}.0);`
          : /* glsl */ `#include <color_fragment>
        if (vTex > 0.5) diffuseColor.rgb *= triDetail(vTex);`,
    );
    // brilho especular só onde o modelo marcou metal (atributo "shine"; 0 no resto)
    sh.vertexShader = "attribute float shine;\nvarying float vShine;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\tvShine = shine;");
    sh.fragmentShader = "uniform float uSoft;\nvarying float vShine;\n" + sh.fragmentShader;
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
      {
        vec3 nv = normalize(normal);
        float rim = 1.0 - clamp(nv.z, 0.0, 1.0);
        #if NUM_DIR_LIGHTS > 0
          vec3 ld = directionalLights[0].direction;
        #else
          vec3 ld = normalize(vec3(0.4, 0.8, 0.4));
        #endif
        float ndl = dot(nv, ld);
        float lit = mix(smoothstep(-0.02, 0.06, ndl), smoothstep(-0.35, 0.55, ndl), uSoft);
        // sombra com tom frio/roxo, luz levemente quente
        outgoingLight *= mix(vec3(0.76, 0.72, 1.0), vec3(1.05, 1.0, 0.95), lit);
        float rimMask = mix(smoothstep(0.62, 0.68, rim), smoothstep(0.5, 0.85, rim) * 0.45, uSoft) * smoothstep(-0.15, 0.25, ndl);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.95, 0.85) * rimMask * 0.55;
        if (vShine > 0.01) {
          vec3 hv = normalize(ld + normalize(vViewPosition));
          float sp = pow(max(dot(nv, hv), 0.0), 18.0);
          // reflexo em dois degraus: borda clara larga e ponto de luz quase branco
          outgoingLight += diffuseColor.rgb * mix(step(0.25, sp), smoothstep(0.05, 0.5, sp), uSoft) * 0.35 * vShine;
          outgoingLight += vec3(1.0, 0.97, 0.9) * mix(step(0.6, sp), smoothstep(0.45, 0.9, sp), uSoft) * 0.5 * vShine;
        }
      }
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => (opts.ground ? "anime-v5-ground" : opts.detail ? `anime-v5-d${opts.detail}` : "anime-v5");
  return m;
}
