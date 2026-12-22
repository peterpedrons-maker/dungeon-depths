// ELA DESENHADA (?vitrine=escrivao; DIRECAO_DE_ARTE.md §10.1, PROPOSTA EM TESTE, não aprovada). Um QUADRO DE TESTE, fora do jogo: o mesmo
// Escrivão de hoje (`public/models/escrivao.glb`, `scribeRig.ts`, a mesma geometria, o mesmo esqueleto e a mesma animação), só desenhado de
// outro jeito: COR CHAPADA por região (a textura vira 7 cores fixas: roxo, roxo fundo, forro, ouro opaco do debrum, estola vermelha, o couro
// e o preto), luz em faixas (meio-tom, sem degradê) e um TRAÇO de contorno de largura fixa em pixels (casco invertido empurrado na tela), como
// ilustração feita à mão. Os olhos quadrados acesos continuam (são os do rig).
// `&fase=0..4` (padrão 1): 0 = ela como é hoje (para comparar); 1 = caps. 1–4, cor cheia + traço de tinta; 2 = cap. 5, depois da nota, a cor
// falha em manchas de giz gasto (o traço inteiro); 3 = cap. 6, mais linha que cor (o traço vira giz); 4 = cap. 7, quase só o traço de giz (a
// silhueta, o capuz e as mangas continuam lendo; nada de virar o Contador).
// `&anda=1`: ela anda num círculo (para ver o desenho em movimento). `__escClock = t` (s) congela/avança o relógio dela (capturas quadro a quadro).
// Nada é salvo; nenhum furo contado; nada do jogo muda sem a chave.
import * as THREE from 'three';
import { Kit } from '../kit';
import { makeScribeRig } from '../scribeRig';
import { flagstones, floorPlane, masonry, reliefMat, ST, stoneBox } from '../arch';
import { adoptLayers } from '../models';
import { T } from '../../i18n';
import type { Ctx, Room } from '../types';

const Q = new URLSearchParams(location.search);
const FASE = Math.max(0, Math.min(4, Number(Q.get('fase') ?? 1) || 0));
const ANDA = Q.get('anda') === '1';
const HERE = new THREE.Vector3(0.25, 0, -3.3); // onde ela fica (de pé)

// ── as cores chapadas (sRGB), por região da textura ──
// 0 preto (sapatos, o escuro do rosto) · 1 forro (carvão) · 2 roxo fundo · 3 roxo · 4 ouro opaco do debrum · 5 couro (cinto, bolsa, mãos) · 6 estola
const PAL = ['#140e1a', '#2c2538', '#3e2862', '#5f3f99', '#c99a45', '#9a7448', '#a3323c'];
const INK = '#120a18'; // o traço de tinta (quase preto, puxado para o roxo)
const CHALK = '#e6dfcc'; // o giz dela (fresco, branco)
// por fase (os limiares valem contra o ruído de giz, 0..1): [cor cheia até, sólido até, traço é giz (0..1), traço falha (0..1), largura do
// traço em px, o debrum de ouro fica até, hachura de giz nas sombras (largura da linha, 0 = sem)]
const FASES: Record<number, [number, number, number, number, number, number, number]> = {
  1: [1.1, 1.1, 0, 0, 1.6, 1.1, 0],
  2: [0.5, 1.1, 0, 0, 1.6, 1.1, 0],
  3: [0.42, 0.42, 1, 0.05, 1.6, 1.1, 0.14],
  4: [0, 0, 1, 0.12, 1.4, 0.4, 0],
};

const NOISE_GLSL = `
varying vec3 vBind;
float eh3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float evn(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(eh3(i), eh3(i + vec3(1, 0, 0)), f.x), mix(eh3(i + vec3(0, 1, 0)), eh3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(eh3(i + vec3(0, 0, 1)), eh3(i + vec3(1, 0, 1)), f.x), mix(eh3(i + vec3(0, 1, 1)), eh3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
// o "giz gasto": manchas grandes (≈ 15 cm) + grão de ≈ 2 cm (no corpo, na pose de ligação: o desenho não escorrega quando ela se mexe)
float chalkN(vec3 p) { return 0.62 * evn(p * 7.0) + 0.38 * eh3(floor(p * 48.0)); }
`;

const srgbLin = (h: string) => new THREE.Color(h); // (THREE.Color converte o hex sRGB para linear)
// a região de uma cor da textura (sRGB, 0..1); a mesma regra do shader
function regionOf(r: number, g: number, b: number) {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const s = (mx - mn) / Math.max(mx, 1e-3);
  if (mx < 0.11) return 0;
  if (r > g * 1.55 && r > b * 1.3 && s > 0.38) return 6;
  if (r > b * 1.25 && g > b * 1.05) return mx > 0.72 ? 4 : 5;
  if (b > g * 1.15 && s > 0.28) return mx > 0.34 ? 3 : 2;
  return 1;
}
// A REGIÃO É DO TRIÂNGULO, não do pixel: a textura tem dobras e sombras pintadas (classificar pixel a pixel dava pintas pretas por todo o
// manto). Cada triângulo vota com 7 pontos da textura; a malha é desindexada para cada triângulo ter a cor dele (a borda entre regiões cai
// numa aresta, limpa, e vira traço). A posição e a normal continuam as mesmas nos vértices repetidos: o casco do traço não racha.
// (a roupa é tecido: `scribePano.ts` reescreve os pontos da malha original a cada quadro; `segue` leva-os para a malha desindexada)
function regionsByTriangle(m: THREE.SkinnedMesh): () => void {
  const map = (m.material as THREE.MeshLambertMaterial).map;
  const img = map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  const de = m.geometry;
  let geo = de;
  if (geo.index) geo = geo.toNonIndexed();
  const uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
  const n = geo.attributes.position.count;
  const reg = new Float32Array(n).fill(3);
  if (uv && img?.width) {
    const cv = document.createElement('canvas');
    cv.width = img.width;
    cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true })!;
    cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, img.width, img.height).data;
    const flipY = map!.flipY;
    const at = (u: number, v: number) => {
      const x = Math.min(img.width - 1, Math.max(0, Math.floor(u * img.width)));
      const yy = flipY ? 1 - v : v;
      const y = Math.min(img.height - 1, Math.max(0, Math.floor(yy * img.height)));
      const o = (y * img.width + x) * 4;
      return regionOf(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255);
    };
    const W: [number, number, number][] = [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6], [0.45, 0.45, 0.1], [0.45, 0.1, 0.45], [0.1, 0.45, 0.45]];
    const votes = new Array(7).fill(0);
    for (let t = 0; t < n; t += 3) {
      votes.fill(0);
      for (const [a, b, c] of W) {
        const u = uv.getX(t) * a + uv.getX(t + 1) * b + uv.getX(t + 2) * c;
        const v = uv.getY(t) * a + uv.getY(t + 1) * b + uv.getY(t + 2) * c;
        votes[at(u, v)]++;
      }
      // (o preto só ganha com maioria clara: é o escuro do rosto e os sapatos, não a sombra de uma dobra)
      votes[0] = votes[0] >= 5 ? 99 : 0;
      let best = 3;
      for (let k = 0; k < 7; k++) if (votes[k] > votes[best]) best = k;
      reg[t] = reg[t + 1] = reg[t + 2] = best;
    }
  }
  geo.setAttribute('aRegion', new THREE.BufferAttribute(reg, 1));
  m.geometry = geo;
  const ix = de.index;
  return () => {
    if (!ix) return;
    for (const n of ['position', 'normal']) {
      const a = de.attributes[n];
      const b = geo.attributes[n];
      if (!a || !b) continue;
      for (let i = 0; i < ix.count; i++) {
        const k = ix.getX(i);
        b.setXYZ(i, a.getX(k), a.getY(k), a.getZ(k));
      }
      b.needsUpdate = true;
    }
  };
}

type Mats = { fill: THREE.MeshLambertMaterial; hull: THREE.MeshBasicMaterial; pre: THREE.MeshBasicMaterial; u: Record<string, THREE.IUniform> };

// os materiais desenhados de uma malha com esqueleto; `chain` = o onBeforeCompile do rig (a manga que encosta no corpo), mantido nos três
function drawnMats(map: THREE.Texture | null, chain: THREE.Material['onBeforeCompile'] | null, fase: number): Mats {
  const [fillK, solidK, chalkK, breakK, px, goldK, hatchK] = FASES[fase];
  const u: Record<string, THREE.IUniform> = {
    uPal: { value: PAL.map(srgbLin) },
    uFill: { value: fillK },
    uSolid: { value: solidK },
    uLineC: { value: Q.has('dbg') ? new THREE.Color(1, 0, 0) : srgbLin(INK).lerp(srgbLin(CHALK), chalkK) },
    uBreak: { value: breakK },
    uGold: { value: goldK },
    uHatch: { value: hatchK },
    uPx: { value: Number(Q.get('px') ?? px) },
    uRim: { value: Number(Q.get('rim') ?? 0.26) },
    uRes: { value: new THREE.Vector2(480, 270) },
    uZb: { value: Number(Q.get('zb') ?? 0.012) },
  };
  const vBind = (sh: THREE.WebGLProgramParametersWithUniforms) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vBind;\nattribute float aRegion;\nvarying float vRegion;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvBind = position;\n\tvRegion = aRegion;');
  };
  // (do material do rig fica só a parte dos vértices, as camadas do pano: a pintura aqui é outra)
  const soVertice = (m: THREE.Material, sh: THREE.WebGLProgramParametersWithUniforms, r: THREE.WebGLRenderer) => {
    const frag = sh.fragmentShader;
    chain?.call(m, sh, r);
    sh.fragmentShader = frag;
  };
  // ─ o preenchimento: cor chapada da região, luz em faixas, a falha de giz ─
  const fill = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide });
  fill.onBeforeCompile = (sh, r) => {
    soVertice(fill, sh, r);
    Object.assign(sh.uniforms, u);
    vBind(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n${NOISE_GLSL}\nvarying float vRegion;\nuniform float uRim;\nuniform vec3 uPal[7];\nuniform float uFill;\nuniform float uSolid;\nuniform float uGold;\nuniform float uHatch;\nuniform vec3 uLineC;
int regionOf(vec3 c) {
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  float s = (mx - mn) / max(mx, 1e-3);
  if (mx < 0.11) return 0;
  if (c.r > c.g * 1.55 && c.r > c.b * 1.3 && s > 0.38) return 6;
  if (c.r > c.b * 1.25 && c.g > c.b * 1.05) return mx > 0.72 ? 4 : 5;
  if (c.b > c.g * 1.15 && s > 0.28) return mx > 0.34 ? 3 : 2;
  return 1;
}`,
      )
      .replace(
        '#include <map_fragment>',
        `vec4 txc = texture2D(map, vMapUv);
  vec3 sc = pow(max(txc.rgb, vec3(0.0)), vec3(1.0 / 2.2));
  int rid = int(vRegion + 0.5);
  // (o único detalhe que vem da textura: o OURO, o debrum no pano e os sinais bordados na estola; as sombras pintadas não)
  int xr = regionOf(sc);
  bool gold = xr == 4 || xr == 5;
  if (rid >= 2 && rid <= 4) rid = gold ? 4 : (rid == 4 ? 3 : rid);
  else if (rid == 6 && xr == 4) rid = 4;
  vec3 base = uPal[rid];
  // O TRAÇO DE DENTRO: onde o pano vira para longe do olho (a beira da manga, a dobra do capuz, a barra), a tinta, como quem desenha a
  // forma e não só o recorte (a largura varia com a curva: parece mão). (O escuro do rosto não: é dela, e fica.)
  float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
  bool rline = facing < uRim && rid != 0;
  float cn = chalkN(vBind);
  // o que continua de pé quando a cor vai embora: o escuro do rosto (com os olhos, é o glifo dela) e pedaços do debrum de ouro
  bool keep = cn < uSolid || rid == 0 || (rid == 4 && cn < uGold);
  // onde a cor falhou mas o corpo ainda está: o tom de baixo, escuro (giz gasto mostrando o fundo da camada)
  diffuseColor.rgb = (cn < uFill || rid == 0 || rid == 4) ? base : base * 0.38;`,
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * 0.22;')
      .replace(
        '#include <opaque_fragment>',
        `{
    // luz em FAIXAS: a razão entre a luz recebida e a cor vira degraus de meio ponto (meio-tom de ilustração, sem degradê)
    float dl = max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-3);
    float bl = max(dot(outgoingLight, vec3(0.3, 0.59, 0.11)) / dl, 0.02);
    float q = clamp(exp2(floor(log2(bl) * 1.5 + 0.5) / 1.5), 0.28, 1.6);
    outgoingLight = diffuseColor.rgb * q;
    // HACHURA de giz no lado da sombra, onde a cor já foi (riscos paralelos presos ao corpo, com falhas): a sombra vira traço, não vazio
    bool hatch = uHatch > 0.0 && q < 0.45 && fract(dot(vBind, vec3(0.62, 0.78, -0.3)) * 17.0) < uHatch && eh3(floor(vBind * 40.0)) > 0.33;
    if (!keep && !rline && !hatch) discard;
    if (rline) outgoingLight = uLineC * (uLineC.r > 0.4 ? clamp(q, 0.55, 1.0) : 1.0);
    else if (!keep && hatch) outgoingLight = uLineC * 0.5;
  }
  #include <opaque_fragment>`,
      );
  };
  fill.customProgramCacheKey = () => 'escrivao-desenho-fill';
  // ─ o traço: o casco de trás, empurrado para fora na TELA (largura fixa em pixels), um pouco para trás em profundidade ─
  const hull = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide });
  hull.onBeforeCompile = (sh, r) => {
    soVertice(hull, sh, r);
    Object.assign(sh.uniforms, u);
    vBind(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uPx;\nuniform vec2 uRes;\nuniform float uZb;`).replace(
      '#include <project_vertex>',
      `#include <project_vertex>
  {
    vec3 nV = normalize(normalMatrix * objectNormal);
    vec4 nC = projectionMatrix * vec4(nV, 0.0);
    vec2 d = nC.xy;
    float dl = length(d);
    d = dl > 1e-5 ? d / dl : vec2(0.0);
    gl_Position = projectionMatrix * (mvPosition + vec4(0.0, 0.0, -uZb, 0.0));
    gl_Position.xy += d * uPx * 2.0 / uRes * gl_Position.w;
  }`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE_GLSL}\nuniform vec3 uLineC;\nuniform float uBreak;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n\tdiffuseColor.rgb = uLineC;\n\tif (uBreak > 0.0 && eh3(floor(vBind * 30.0)) < uBreak) discard;`);
  };
  hull.customProgramCacheKey = () => 'escrivao-desenho-hull';
  // ─ a passagem só de profundidade: onde a cor falha e some, vê-se o que está atrás DELA, nunca o avesso do traço ─
  const pre = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  pre.onBeforeCompile = (sh, r) => {
    soVertice(pre, sh, r);
    Object.assign(sh.uniforms, u);
  };
  pre.customProgramCacheKey = () => 'escrivao-desenho-pre';
  return { fill, hull, pre, u };
}

function applyDrawn(group: THREE.Group, fase: number): () => void {
  const seguem: (() => void)[] = [];
  const meshes: THREE.SkinnedMesh[] = [];
  group.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (m.isSkinnedMesh && m.name !== 'Chave') meshes.push(m);
  });
  const vp = new THREE.Vector4();
  for (const m of meshes) {
    seguem.push(regionsByTriangle(m));
    const old = m.material as THREE.MeshLambertMaterial;
    const { fill, hull, pre, u } = drawnMats(old.map, old.onBeforeCompile === THREE.Material.prototype.onBeforeCompile ? null : old.onBeforeCompile, fase);
    m.material = fill;
    m.renderOrder = 12;
    const h = m.clone() as THREE.SkinnedMesh;
    h.material = hull;
    h.renderOrder = 11;
    h.castShadow = h.receiveShadow = false;
    // (a largura do traço é em pixels do alvo de desenho do jogo, que é pequeno: lê-se o tamanho dele na hora)
    h.onBeforeRender = (renderer) => {
      renderer.getCurrentViewport(vp);
      (u.uRes.value as THREE.Vector2).set(vp.z, vp.w);
    };
    const p = m.clone() as THREE.SkinnedMesh;
    p.material = pre;
    p.renderOrder = 10;
    p.castShadow = p.receiveShadow = false;
    m.parent!.add(h, p);
  }
  return () => seguem.forEach((f) => f());
}

export function buildEscrivaoDesenho(_ctx: Ctx): Room {
  const kit = new Kit('ruin');
  kit.lively = true;
  // ── o cenário: um canto de cantaria do capítulo 1 (lajes, paredes de blocos, uma tocha alta à esquerda, o frio do poço de cima) ──
  const X0 = -4.2;
  const X1 = 4.2;
  const Z0 = -6.2;
  const Z1 = 3;
  const H = 4.6;
  const wallM = reliefMat(masonry({ rows: [16, 24], blocks: [26, 60], seed: 411, theme: 'ruin' }), 4.5);
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, reliefMat(flagstones(413, 'ruin'), 4.5), 2 * ST));
  kit.add(stoneBox(X1 - X0 + 1, H, 0.5, wallM, 0, H / 2, Z0 - 0.25));
  kit.add(stoneBox(0.5, H, Z1 - Z0, wallM, X0 - 0.25, H / 2, (Z0 + Z1) / 2));
  kit.add(stoneBox(0.5, H, Z1 - Z0, wallM, X1 + 0.25, H / 2, (Z0 + Z1) / 2));
  const ceil = floorPlane(X0, X1, Z0, Z1, H, reliefMat(masonry({ rows: [12, 16], blocks: [22, 42], seed: 414, theme: 'ruin', tint: 0.8 }), 2), ST);
  ceil.rotation.x = Math.PI;
  ceil.position.set(0, 2 * H, Z0 + Z1);
  kit.add(ceil);
  // a tocha (a 1,6 m+ de qualquer escrita: aqui não há escrita), com sombra de verdade; a luz fria de cima, fraca (o poço)
  const e0 = kit.emitters.length;
  kit.torch(-2.6, 2.3, Z0 + 0.05, 0, 1, 0.4);
  kit.emitters.slice(e0).forEach((e) => (e.shadow = true));
  kit.light(1.6, 4.2, -2.4, 0x9fb4d8, 7);
  kit.light(0.3, 1.8, 0.4, 0xffd2a0, 3);
  kit.bake();
  kit.group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.receiveShadow = true;
  });

  // ── ela ──
  const sc = makeScribeRig();
  const holder = new THREE.Group();
  holder.position.copy(HERE);
  holder.rotation.y = 0.42; // três quartos (o capuz e a manga leem)
  holder.add(sc.group);
  kit.group.add(holder);
  let segue: (() => void) | null = null;
  void sc.ready.then((ok) => {
    if (ok && FASE > 0) segue = applyDrawn(sc.group, FASE);
    adoptLayers(kit.group, sc.group);
  });
  const W = window as unknown as { __escClock?: number; __escrivaoDesenho?: unknown };
  W.__escrivaoDesenho = { fase: FASE, anda: ANDA, at: HERE.toArray() };
  let myT = 0;
  const pose = (t: number) => {
    if (!ANDA) return { walk: 0, headPitch: 0.12 };
    // um círculo de 1,1 m em volta do lugar dela, a 0,75 m/s (≈ 9,2 s por volta)
    const R = 1.1;
    const a = (t * 0.75) / R;
    holder.position.set(HERE.x + Math.sin(a) * R, 0, HERE.z + Math.cos(a) * R);
    holder.rotation.y = a + Math.PI / 2;
    return { walk: 0.75 };
  };
  const step = (dt: number) => {
    myT += dt;
    sc.animate(dt, myT, pose(myT));
    segue?.();
  };

  return {
    name: 'Escrivão desenhado',
    subtitle: T('Ela, desenhada.', 'Her, drawn.', 'Ella, dibujada.'),
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: [],
    doorZ: Z0,
    entranceZ: Z1,
    start: new THREE.Vector3(0, 0, 1),
    startYaw: 0,
    fog: { color: '#07070c', near: 7, far: 24 },
    ambient: { color: 0x5a567e, intensity: 0.7 },
    boxes: [],
    rects: () => [],
    clampDie(p, vel, e, R) {
      if (p.y < R) {
        p.y = R;
        if (vel.y < 0) vel.y = -vel.y * e;
      }
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      // (relógio próprio: com `__escClock`, ela anda em passos de 1/60 s até ele, para as capturas quadro a quadro)
      if (typeof W.__escClock === 'number') {
        let n = 0;
        while (myT < W.__escClock - 1e-6 && n++ < 240) step(Math.min(1 / 60, W.__escClock - myT));
      } else step(Math.min(0.05, dt));
    },
    reset() {},
    dispose() {},
  };
}
