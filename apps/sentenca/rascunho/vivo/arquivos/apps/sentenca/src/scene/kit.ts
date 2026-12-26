// Peças em comum entre as salas: criação de malhas, tochas, poeira e a porta em arco.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  ALTURA,
  poeAltura,
  aoRingTexture,
  aoStripTexture,
  blobShadowTexture,
  bannerTexture,
  barrelTexture,
  brickTexture,
  cobwebTexture,
  crateTexture,
  flameFrames,
  flameGlowTexture,
  FLAME_H,
  FLAME_W,
  floorTexture,
  rugTexture,
  runeTexture,
  slabTexture,
  sootTexture,
  lightPoolTexture,
  wearTexture,
  stainTexture,
  vineTexture,
} from './textures';
import { makeInscription, type InscribeOpts, type Inscription } from './inscription';
import { patina, relevo } from './patina';
import { poca } from './agua';
import { wallTorch } from './models';
import { buildGateSlot, doorSlabTexture, slottedWallGeometry, type DoorKind } from './doorgate';
import { fineDust, fxClock, fxDim, lightShaft, smokePoints } from './fx';
import type { Box, Rect, Surface } from './types';

export const T = 1.2; // metros por "tile" de textura
// chaves de depuração (só usadas pelos testes em desenvolvimento)
export const dbg = { flicker: true, bob: true };
export const LAMP_OFF = 0x2a2230;
// a que distância da parede fica o PONTO DE LUZ de uma tocha (DESIGN.md §99). Eram 45 cm: a luz cai com o quadrado da distância, e a pedra logo
// atrás da chama recebia umas 20 vezes a luz do chão (uma mancha chapada em volta de toda tocha). Mais longe, a parede clareia por igual.
export const TORCH_LIGHT_OUT = 0.8;
// o motor escreve aqui quanto de luz o mundo tem agora (1 = normal, ~0,08 = o ESCURO da Casa): os brilhos falsos apagam junto
export const lightEnv = { scale: 1 };

// vãos de porta/entrada numa sala retangular, por parede (L/R: o z do meio do vão; B/F: o x)
export type Holes = Partial<Record<'L' | 'R' | 'B' | 'F', number[]>>;
const HOLE_HALF = 1.3; // meia largura de um vão com o aro (DW + 0,3 + folga)
// o trecho a..b sem os vãos (centro ± half)
export function cutSpan(a: number, b: number, cuts: number[], half: number): [number, number][] {
  const out: [number, number][] = [];
  let cur = a;
  for (const c of [...cuts].sort((p, q) => p - q)) {
    if (c - half > cur) out.push([cur, Math.min(b, c - half)]);
    cur = Math.max(cur, c + half);
  }
  if (cur < b) out.push([cur, b]);
  return out.filter(([p, q]) => q - p > 0.05);
}

export function lambert(map: THREE.Texture | null, color = 0xffffff) {
  const m = new THREE.MeshLambertMaterial({ map, color });
  // (DESIGN.md §188) a alvenaria e o piso pintados à mão: o tom da parede (`tint`) vem na cor do material (a textura é uma só por tema), e a
  // pátina (a variação larga de tom, no lugar do mundo) quebra a repetição
  const ud = map?.userData as { tint?: number; patina?: number; fundo?: number } | undefined;
  // (§266) a altura desenhada junto com a cor: o relevo de verdade (patina.ts)
  const alt = map ? ALTURA.get(map) : undefined;
  if (alt) {
    m.bumpMap = alt;
    m.bumpScale = ud?.fundo ?? 3;
  }
  if (ud?.tint !== undefined && color === 0xffffff) m.color.setRGB(ud.tint, ud.tint, ud.tint, THREE.SRGBColorSpace);
  if (ud?.patina) patina(m, ud.patina);
  else if (alt) relevo(m);
  return m;
}

// Fonte de luz "virtual": o motor mantém só algumas PointLights de verdade e as empresta
// aos emissores mais relevantes (perto e fortes). Menos luzes = shader bem mais leve.
// A textura de um material repete sem escala própria (repeat 1×1)? Então a caixa recebe UV em metros e o tijolo tem sempre o mesmo tamanho,
// num degrau, num pilar de 7 m ou num balcão (antes cada face mostrava a textura INTEIRA, esticada). Materiais com repeat próprio ou sem
// repetição (placas, decalques) ficam como estão.
function tiles(mat: THREE.Material | THREE.Material[]) {
  const list = Array.isArray(mat) ? mat : [mat];
  let any = false;
  for (const m of list) {
    const map = (m as THREE.MeshLambertMaterial).map;
    if (!map) continue;
    // (as texturas de alvenaria de 4,8 m, §188, chegam com repeat 1/4: `span` diz quantos ladrilhos de 1,2 m cabem nelas)
    const span = (map.userData as { span?: number }).span ?? 1;
    if (map.wrapS !== THREE.RepeatWrapping || map.repeat.x * span !== 1 || map.repeat.y * span !== 1) return false;
    any = true;
  }
  return any;
}
// UV em metros (1 ladrilho = T) nas seis faces de uma caixa, a partir da posição na sala: caixas vizinhas continuam o mesmo aparelho de tijolos.
export function worldBoxUV(geo: THREE.BufferGeometry, cx: number, cy: number, cz: number) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cx;
    const y = p.getY(i) + cy;
    const z = p.getZ(i) + cz;
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    if (ax > 0.5) uv.setXY(i, (n.getX(i) > 0 ? -z : z) / T, y / T);
    else if (ay > 0.5) uv.setXY(i, x / T, -z / T);
    else uv.setXY(i, (n.getZ(i) > 0 ? x : -x) / T, y / T);
  }
  uv.needsUpdate = true;
}

export class Emitter {
  // shadow: a luz pode ganhar SOMBRA de verdade (o motor tem poucas luzes com sombra e as empresta às chamas marcadas mais perto do
  // jogador). jit: o tremor da chama (alguns cm), somado à posição: a luz e a sombra "dançam" com o fogo.
  shadow = false;
  mexe = false; // (a sala põe em true quando um personagem que ela move saiu do lugar: a sombra é refeita uma vez, e o motor o apaga)
  jit = new THREE.Vector3();
  range = 11; // alcance da luz (m): ela some suave até aqui
  sombraAte?: number; // e até que distância vai (m; 12 sem isto): o sol nascente do final secreto
  sombraDe?: number; // a que distância da luz começa a sombra dela (m; 0,08 sem isto). Uma luz LONGE do que ilumina precisa disto: senão, no mapa pequeno do celular, a sombra perde-se
  ouve?: number; // (docs/cap5/som.md) quanto este fogo se OUVE de perto (1 = um braseiro). Sem isto, o motor decide pela cor: só o laranja crepita
  lit = 0; // (o motor escreve) quanto de luz de verdade esta chama tem agora: 0 = nenhuma (só o brilho falso)
  // o AR QUENTE (DESIGN.md §100): o pé da coluna de ar que treme em cima desta chama (local da sala) e a meia largura dela (m). Só os braseiros
  hot?: THREE.Vector3;
  hotR = 0.3;
  // as MARIPOSAS («Mais vida», fim do DESIGN.md): o meio do voo delas em volta desta chama (local da sala), a parede atrás (x, z; zero num
  // braseiro) e o raio do voo. Só as tochas de enfeite e os braseiros têm; o motor escolhe, a cada quadro, os fogos acesos mais perto
  moth?: THREE.Vector3;
  mothN?: THREE.Vector3;
  mothR = 0.3;
  constructor(
    public pos: THREE.Vector3,
    public color: number,
    public intensity: number,
  ) {}
}

export class Kit {
  emitters: Emitter[] = [];
  private zones: { kind: Surface; test: (x: number, z: number) => boolean }[] = [];
  // obstáculos criados por objetos de cena (caixas, barris): a sala os soma aos seus
  rects: Rect[] = [];
  boxes: Box[] = [];
  inscriptions: Inscription[] = [];
  private cache = new Map<string, THREE.Material>();
  private emberPts: THREE.Points | null = null;
  group = new THREE.Group();
  surfaces: THREE.Object3D[] = [];
  frames = flameFrames(); // a chama baixa (lampiões, soquetes, o fogo das canaletas)
  tallFrames = flameFrames(FLAME_W, FLAME_H); // a chama alta (tochas e braseiros, DESIGN.md §99)
  // o quadro da chama para um "tempo" qualquer (o resto da divisão nunca fica negativo: um índice negativo deixava a chama sem desenho)
  frame(n: number, tall = false) {
    const f = tall ? this.tallFrames : this.frames;
    const k = f.length;
    return f[((Math.floor(n) % k) + k) % k];
  }
  stone: THREE.MeshLambertMaterial;
  slab: THREE.MeshLambertMaterial; // pedra lavrada, clara (pisos de degrau, capas de mureta)
  private torches: { sprite: THREE.Sprite; glow: THREE.Sprite; light: Emitter; phase: number; base: number; halo?: THREE.MeshBasicMaterial; haloMesh?: THREE.Mesh; holder?: THREE.Object3D; nx: number; nz: number }[] = [];
  private glowTex: THREE.Texture | null = null;
  // o que se mexe sozinho na sala e precisa de conta a cada quadro (os bichos, as gotas): o `tick` chama (DESIGN.md §100)
  fxUpd: ((dt: number, t: number) => void)[] = [];
  private smoked = false;
  // o que as tochas de ENFEITE têm de respeitar (DESIGN.md §67): [ponto, distância mínima da chama]. Tochas dos puzzles, lousas e braseiros
  // se registram aqui; as escritas entram sozinhas (kit.inscriptions). No `bake`, a tocha que estiver perto demais desliza pela parede.
  keepClear: [THREE.Vector3, number][] = [];
  brasasJuntas = false; // (docs/cap6/peso.md) as cinco brasas de cada braseiro num desenho só, nas salas com muitos braseiros
  private poolTex: THREE.Texture | null = null;
  private flicker = true;
  // lively: chamas mais vivas (a luz oscila de verdade e o ponto de luz treme alguns cm: com as luzes de sombra, a sombra dança)
  lively = false;

  constructor(public theme = 'crypt') {
    this.stone = lambert(brickTexture([1, 1], 0.9, 41, theme));
    this.slab = lambert(slabTexture([1, 1], theme));
  }

  brick(repeat: [number, number], tint = 1, seed = 11) {
    return lambert(brickTexture(repeat, tint, seed, this.theme));
  }

  // O QUE É SÓLIDO (DESIGN.md §124): a caixa de um objeto (ou uma caixa dada), nas coordenadas da sala, vira obstáculo do jogador (`rects`, com a
  // altura do topo: o que tem menos de 30 cm ele passa por cima, como um degrau) e do dado (`boxes`). `pad` = folga em volta, em planta (m);
  // `rect: false` = só o dado; `box: false` = só o jogador; `floor` = o chão em que ele está (padrão 0). Um objeto no ar (o fundo a mais de 1,8 m
  // do chão) não barra quem passa embaixo.
  solid(o: THREE.Object3D | THREE.Box3, opt: { pad?: number; rect?: boolean; box?: boolean; floor?: number } = {}) {
    let b: THREE.Box3;
    if (o instanceof THREE.Box3) b = o.clone();
    else {
      this.group.updateMatrixWorld(true);
      const inv = this.group.matrixWorld.clone().invert();
      b = new THREE.Box3();
      const t = new THREE.Box3();
      o.updateWorldMatrix(true, true);
      o.traverse((c) => {
        const m = c as THREE.Mesh;
        if (!m.isMesh || !m.geometry) return;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        t.copy(m.geometry.boundingBox!).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
        b.union(t);
      });
    }
    if (b.isEmpty()) return b;
    const pad = opt.pad ?? 0;
    const floor = opt.floor ?? 0; // (o chão debaixo do objeto: num andar alto, quem está bem embaixo não bate)
    if (opt.box !== false) this.boxes.push({ min: b.min.clone(), max: b.max.clone() });
    if (opt.rect !== false) this.rects.push([b.min.x - pad, b.min.z - pad, b.max.x + pad, b.max.z + pad, b.max.y, b.min.y - floor > 1.8 ? b.min.y - 1.3 : floor > 0.5 ? floor : undefined]);
    return b;
  }
  floorMat(repeat: [number, number]) {
    return lambert(floorTexture(repeat, this.theme));
  }

  add<M extends THREE.Object3D>(m: M, mark = true): M {
    this.group.add(m);
    if (mark) this.surfaces.push(m);
    return m;
  }

  plane(w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, mark = true) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    return this.add(m, mark);
  }

  box(w: number, h: number, d: number, mat: THREE.Material | THREE.Material[], x: number, y: number, z: number, mark = true) {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (tiles(mat)) worldBoxUV(geo, x, y, z); // textura que repete: em metros, sem esticar
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (!mark && !Array.isArray(mat)) m.userData.merge = true;
    return this.add(m, mark);
  }

  // tocha de parede: (nx, nz) = para onde a parede "olha" (de onde vem a luz)
  torch(x: number, y: number, z: number, nx: number, nz: number, phase: number, color = 0xff9a3c, intensity = 42) {
    // a tocha de parede em modelo 3D (DESIGN.md §66); se o arquivo falhar, o suporte e o cabo de caixas de antes. Nenhum dos dois faz sombra
    // (a própria chama ficaria com uma barra preta embaixo, na parede)
    const holder = wallTorch(this.group, x, y, z, nx, nz, (h) => {
      for (const [w, hh, d, mat, px, py, pz] of [
        [Math.abs(nz) > 0 ? 0.2 : 0.08, 0.2, Math.abs(nx) > 0 ? 0.2 : 0.08, this.mat('torchBracket', () => this.stone.clone()), x, y - 0.05, z],
        [0.1, 0.6, 0.1, this.mat('torchStick', () => lambert(null, 0x5a3a24)), x + nx * 0.16, y + 0.12, z + nz * 0.16],
      ] as [number, number, number, THREE.Material, number, number, number][]) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat);
        b.position.set(px, py, pz);
        b.userData.noShadow = true;
        h.add(b);
      }
    });
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }),
    );
    // a chama nova (DESIGN.md §99): mais alta que larga, com o pé no alto do cabo (a 0,42 m) e a ponta subindo; o ponto de referência da
    // tocha continua onde era (as distâncias das escritas e do teto, no `clearTorches`, não mudam)
    sprite.scale.set(0.27, (0.27 * FLAME_H) / FLAME_W, 1);
    sprite.center.set(0.5, 0.15 / sprite.scale.y);
    sprite.position.set(x + nx * 0.16, y + 0.57, z + nz * 0.16);
    this.group.add(sprite);
    const glow = this.flameGlow(sprite.position.x + nx * 0.04, y + 0.62, sprite.position.z + nz * 0.04, 1.05);
    const light = this.light(x + nx * TORCH_LIGHT_OUT, y + 0.6, z + nz * TORCH_LIGHT_OUT, color, intensity);
    light.shadow = true; // toda tocha pode ganhar sombra de verdade (o motor dá às mais perto)
    // o BRILHO DE LONGE: uma mancha de luz na parede (em volta da chama), que só aparece enquanto a tocha está sem luz de verdade (longe do jogador)
    const haloMat = this.mat(`halo:${color}`, () => new THREE.MeshBasicMaterial({ map: this.poolTex ?? (this.poolTex = lightPoolTexture()), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, opacity: 0.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })) as THREE.MeshBasicMaterial;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), haloMat.clone());
    halo.position.set(x + nx * 0.03, y + 0.55, z + nz * 0.03);
    halo.rotation.y = Math.atan2(nx, nz);
    halo.renderOrder = 2;
    this.group.add(halo);
    this.torches.push({ sprite, glow, light, phase, base: intensity, halo: halo.material as THREE.MeshBasicMaterial, haloMesh: halo, holder, nx, nz });
  }

  // o BRILHO NO AR em volta de uma chama (DESIGN.md §99): somado por cima, sem névoa e sem gravar profundidade (não ganha contorno nem tapa
  // nada); a tocha e o braseiro mexem na força dele junto com a luz
  flameGlow(x: number, y: number, z: number, size: number, color = 0xffa040) {
    const g = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTex ?? (this.glowTex = flameGlowTexture()), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.3 }),
    );
    g.scale.set(size, size, 1);
    g.position.set(x, y, z);
    g.renderOrder = 3;
    this.group.add(g);
    return g;
  }

  // inscrição dos Contáveis (talhada, cal branca); olhar para ela manda os símbolos ao diário
  inscribe(o: InscribeOpts): Inscription {
    const ins = makeInscription(this.group, o, this.surfaces);
    this.inscriptions.push(ins);
    return ins;
  }

  private mat(key: string, make: () => THREE.Material) {
    let m = this.cache.get(key);
    if (!m) {
      m = make();
      this.cache.set(key, m);
    }
    return m;
  }

  // decalque: plano fino com transparência "recortada" (estilo pixel), sem brigar com a parede
  decal(w: number, h: number, key: string, tex: () => THREE.Texture, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, flipX = false) {
    const m = this.mat(
      'decal:' + key,
      () => new THREE.MeshLambertMaterial({ map: tex(), transparent: true, alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    );
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z);
    p.rotation.set(rx, ry, rz);
    if (flipX) p.scale.x = -1;
    this.group.add(p);
    return p;
  }

  // caixa de madeira (sólida)
  crate(x: number, z: number, size = 0.7, yaw = 0, baseY = 0) {
    const m = this.mat('crate', () => lambert(crateTexture()));
    const b = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), m);
    b.position.set(x, baseY + size / 2, z);
    b.rotation.y = yaw;
    this.add(b);
    if (baseY === 0) this.contact(x, z, size * 1.9);
    const half = (size / 2) * (Math.abs(Math.cos(yaw)) + Math.abs(Math.sin(yaw)));
    this.rects.push([x - half, z - half, x + half, z + half, baseY + size]);
    this.boxes.push({ min: new THREE.Vector3(x - half, baseY, z - half), max: new THREE.Vector3(x + half, baseY + size, z + half) });
    return b;
  }

  // barril (sólido)
  barrel(x: number, z: number, baseY = 0) {
    const side = this.mat('barrel', () => lambert(barrelTexture()));
    const top = this.mat('barrelTop', () => lambert(null, 0x4a2e1a));
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.85, 10), [side, top, top]);
    b.position.set(x, baseY + 0.425, z);
    this.add(b);
    if (baseY === 0) this.contact(x, z, 1.25);
    this.rects.push([x - 0.32, z - 0.32, x + 0.32, z + 0.32, baseY + 0.85]);
    this.boxes.push({ min: new THREE.Vector3(x - 0.3, baseY, z - 0.3), max: new THREE.Vector3(x + 0.3, baseY + 0.85, z + 0.3) });
    return b;
  }

  // piso especial (tapete, placa, poça...): o som dos passos muda
  zone(kind: Surface, test: (x: number, z: number) => boolean) {
    this.zones.push({ kind, test });
  }
  surfaceAt(x: number, z: number): Surface {
    for (let i = this.zones.length - 1; i >= 0; i--) if (this.zones[i].test(x, z)) return this.zones[i].kind;
    return 'stone';
  }

  // sombra suave (oclusão ambiente) no encontro das paredes laterais com chão e teto
  // `holes`: portas e entradas nas paredes dos lados (o z do meio de cada vão): a faixa de baixo não atravessa o vão
  aoSides(x0: number, x1: number, z0: number, z1: number, h: number, y0 = 0, holes: Holes = {}) {
    const m = this.mat('aoStrip', () => new THREE.MeshBasicMaterial({ map: aoStripTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    const strip = (x: number, y: number, ry: number, flip: boolean, hh: number, za: number, zb: number) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(zb - za, hh), m);
      p.position.set(x, y, (za + zb) / 2);
      p.rotation.set(0, ry, flip ? Math.PI : 0);
      p.renderOrder = 2;
      this.group.add(p);
    };
    // plano girado em torno de Y: o "comprimento" da faixa corre ao longo de z
    for (const [za, zb] of cutSpan(z0, z1, holes.L ?? [], HOLE_HALF)) strip(x0 + 0.008, y0 + 0.3, Math.PI / 2, false, 0.6, za, zb);
    for (const [za, zb] of cutSpan(z0, z1, holes.R ?? [], HOLE_HALF)) strip(x1 - 0.008, y0 + 0.3, -Math.PI / 2, false, 0.6, za, zb);
    strip(x0 + 0.008, h - 0.3, Math.PI / 2, true, 0.6, z0, z1);
    strip(x1 - 0.008, h - 0.3, -Math.PI / 2, true, 0.6, z0, z1);
  }

  // anel de sombra no chão e no teto, junto à parede curva
  aoRing(R: number, h: number) {
    const m = this.mat('aoRing', () => new THREE.MeshBasicMaterial({ map: aoRingTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    const f = new THREE.Mesh(new THREE.CircleGeometry(R, 40), m);
    f.rotation.x = -Math.PI / 2;
    f.position.y = 0.013;
    f.renderOrder = 2;
    this.group.add(f);
    const c = new THREE.Mesh(new THREE.CircleGeometry(R, 40), m);
    c.rotation.x = Math.PI / 2;
    c.position.y = h - 0.013;
    c.renderOrder = 2;
    this.group.add(c);
  }

  // mancha de sombra no chão sob um objeto
  contact(x: number, z: number, w: number, d = w, y = 0) {
    const m = this.mat('blob', () => new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, y + 0.016, z);
    p.renderOrder = 3;
    p.userData.merge = true; // (o kit.bake junta todas as sombras de contato da sala num desenho só)
    this.group.add(p);
  }

  // cornija: faixa de pedra no alto das paredes laterais
  cornice(x0: number, x1: number, z0: number, z1: number, h: number) {
    const len = z1 - z0;
    const cz = (z0 + z1) / 2;
    for (const [x, s] of [[x0, 1], [x1, -1]] as [number, number][]) {
      this.box(0.2, 0.2, len, this.stone, x + s * 0.1, h - 0.1, cz, false);
      this.box(0.12, 0.12, len, this.stone, x + s * 0.06, h - 0.26, cz, false);
    }
  }

  // pilastra encostada na parede (base, fuste e capitel)
  pilaster(x: number, z: number, nx: number, nz: number, h: number, w = 0.5) {
    const dx = nx !== 0 ? 0.12 : w;
    const dz = nz !== 0 ? 0.12 : w;
    const ox = nx * 0.06;
    const oz = nz * 0.06;
    const m = this.mat('pilaster', () => lambert(brickTexture([1, 1], 1.05, 77, this.theme)));
    this.box(dx, h - 0.5, dz, m, x + ox, h / 2, z + oz, false);
    this.box(nx !== 0 ? 0.16 : w + 0.1, 0.25, nz !== 0 ? 0.16 : w + 0.1, this.stone, x + nx * 0.08, 0.125, z + nz * 0.08, false);
    this.box(nx !== 0 ? 0.16 : w + 0.1, 0.25, nz !== 0 ? 0.16 : w + 0.1, this.stone, x + nx * 0.08, h - 0.25, z + nz * 0.08, false);
    // (sólida, DESIGN.md §124: a base e o capitel saem 16 cm da parede)
    const a = new THREE.Vector3(x - (nz !== 0 ? (w + 0.1) / 2 : 0), 0, z - (nx !== 0 ? (w + 0.1) / 2 : 0));
    const b = new THREE.Vector3(x + (nz !== 0 ? (w + 0.1) / 2 : nx * 0.16), h, z + (nx !== 0 ? (w + 0.1) / 2 : nz * 0.16));
    this.solid(new THREE.Box3(a.clone().min(b), a.max(b)));
  }

  // tapete no chão (sem rotação)
  rug(x: number, z: number, w: number, l: number, main: string, accent: string, yaw = 0, y = 0) {
    const m = this.mat(`rug:${main}${accent}`, () => new THREE.MeshLambertMaterial({ map: rugTexture(main, accent), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, l), m);
    p.rotation.set(-Math.PI / 2, 0, yaw);
    p.position.set(x, y + 0.012, z);
    this.add(p);
    this.zone('rug', (px, pz) => Math.abs(px - x) < w / 2 && Math.abs(pz - z) < l / 2);
    return p;
  }

  // estandarte na parede (nx,nz = pra onde a parede "olha")
  banner(x: number, y: number, z: number, nx: number, nz: number, main: string, emblem: string, h = 1.7) {
    const m = this.mat(`banner:${main}${emblem}`, () => new THREE.MeshLambertMaterial({ map: bannerTexture(main, emblem), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
    const ry = Math.atan2(nx, nz);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.5, h), m);
    p.position.set(x + nx * 0.05, y, z + nz * 0.05);
    p.rotation.y = ry;
    this.group.add(p);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(h * 0.62, 0.05, 0.05), this.mat('rod', () => lambert(null, 0x2a2018)));
    rod.position.set(x + nx * 0.06, y + h / 2, z + nz * 0.06);
    rod.rotation.y = ry;
    this.group.add(rod);
    return p;
  }

  // viga de madeira (caixa escura); mark=false: não dá pra riscar
  beam(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) {
    const m = this.mat('beam', () => lambert(null, 0x3a2616));
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
    b.position.set(cx, cy, cz);
    b.userData.merge = true;
    this.group.add(b);
    return b;
  }

  // rodapé baixo em volta da sala
  // `gap`: a meia largura do vão no meio do fundo e da frente (porta e entrada de sempre); `holes`: vãos em outros lugares (z nos lados, x no
  // fundo e na frente), que substituem os do meio na parede em que aparecem
  skirting(x0: number, x1: number, z0: number, z1: number, gap = 0, holes?: Holes) {
    // (§267: o rodapé é de pedra lavrada, na mesma régua das paredes; era uma tira de uma cor só)
    const m = this.mat('skirt', () => {
      const k = lambert(slabTexture([1, 1], this.theme), 0x8a8498);
      k.userData.rodape = true;
      return k;
    });
    const mk = (w: number, d: number, x: number, z: number) => {
      const geo = new THREE.BoxGeometry(w, 0.2, d);
      worldBoxUV(geo, x, 0.1, z);
      const b = new THREE.Mesh(geo, m);
      b.position.set(x, 0.1, z);
      b.userData.merge = true;
      this.group.add(b);
    };
    if (holes) {
      for (const [za, zb] of cutSpan(z0, z1, holes.L ?? [], HOLE_HALF)) mk(0.1, zb - za, x0 + 0.05, (za + zb) / 2);
      for (const [za, zb] of cutSpan(z0, z1, holes.R ?? [], HOLE_HALF)) mk(0.1, zb - za, x1 - 0.05, (za + zb) / 2);
      for (const [xa, xb] of cutSpan(x0, x1, holes.B ?? [], HOLE_HALF)) mk(xb - xa, 0.1, (xa + xb) / 2, z0 + 0.05);
      for (const [xa, xb] of cutSpan(x0, x1, holes.F ?? [], HOLE_HALF)) mk(xb - xa, 0.1, (xa + xb) / 2, z1 - 0.05);
      return;
    }
    mk(0.1, z1 - z0, x0 + 0.05, (z0 + z1) / 2);
    mk(0.1, z1 - z0, x1 - 0.05, (z0 + z1) / 2);
    // paredes da frente e do fundo (com vão pra porta/entrada)
    const half = gap > 0 ? gap : 0;
    for (const z of [z0 + 0.05, z1 - 0.05]) {
      if (half === 0) mk(x1 - x0, 0.1, (x0 + x1) / 2, z);
      else {
        const wl = -half - x0;
        const wr = x1 - half;
        mk(wl, 0.1, x0 + wl / 2, z);
        mk(wr, 0.1, half + wr / 2, z);
      }
    }
  }

  // ── peças do quadro de estilo (DIRECAO_DE_ARTE.md §4.2, §4.4, §4.5) ──
  // FULIGEM acima de uma chama encostada numa parede: (x, y, z) = a base da mancha (a altura da chama), (nx, nz) = para onde a parede olha
  soot(x: number, y: number, z: number, nx: number, nz: number, w = 0.9, h = 1.5) {
    const m = this.mat('soot', () => new THREE.MeshBasicMaterial({ map: sootTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x + nx * 0.012, y + h / 2, z + nz * 0.012);
    p.rotation.y = Math.atan2(nx, nz);
    p.renderOrder = 2;
    this.group.add(p);
    return p;
  }
  // POÇA DE LUZ no chão (aditiva), embaixo de uma chama; devolve o material para a chama controlar o brilho
  lightPool(x: number, z: number, r = 1.6, y = 0, color = 0xffb060) {
    // (decalque: o plano fica 3 cm ACIMA do chão e o polygonOffset é mínimo; offset alto fazia a poça vazar por cima da base dos objetos e das
    // paredes vistas de longe ou em ângulo baixo. Com névoa, como o resto.)
    const mat = new THREE.MeshBasicMaterial({ map: this.poolTex ?? (this.poolTex = lightPoolTexture()), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, opacity: 0.32, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), mat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, y + 0.03, z);
    p.renderOrder = 4;
    this.group.add(p);
    return mat;
  }
  // DESGASTE do chão no caminho de quem passa (uma faixa, ponto a ponto)
  wear(points: [number, number][], width = 1.3, y = 0) {
    const m = this.mat('wear', () => new THREE.MeshBasicMaterial({ map: wearTexture(), color: 0x3a3228, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    for (let i = 0; i + 1 < points.length; i++) {
      const [ax, az] = points[i];
      const [bx, bz] = points[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(width, len + 0.3), m);
      p.rotation.set(-Math.PI / 2, 0, Math.atan2(bx - ax, -(bz - az)));
      p.position.set((ax + bx) / 2, y + 0.015, (az + bz) / 2); // (1,5 cm acima do chão, em vez de depender do offset)
      p.renderOrder = 1;
      this.group.add(p);
    }
  }
  // BATENTE GROSSO numa passagem em arco (a parede tem espessura): duas ombreiras de pedra lavrada com impostas e a SOLEIRA no chão.
  // (cx, z) = o meio da passagem na parede; `dir` = para que lado (z) fica a sala (+1 ou -1)
  batente(cx: number, z: number, dir: number, y0 = 0) {
    for (const s of [-1, 1]) {
      const x = cx + s * (DW + 0.48);
      this.box(0.34, DH + 0.1, 0.34, this.slab, x, y0 + (DH + 0.1) / 2, z + dir * 0.17, false);
      this.box(0.44, 0.14, 0.42, this.slab, x, y0 + DH + 0.17, z + dir * 0.19, false); // a imposta
      this.box(0.44, 0.1, 0.42, this.slab, x, y0 + 0.05, z + dir * 0.19, false); // o pé
      this.rects.push([x - 0.22, Math.min(z, z + dir * 0.42), x + 0.22, Math.max(z, z + dir * 0.42), y0 + 2]);
      this.boxes.push({ min: new THREE.Vector3(x - 0.22, y0, Math.min(z, z + dir * 0.4)), max: new THREE.Vector3(x + 0.22, y0 + DH + 0.24, Math.max(z, z + dir * 0.4)) });
    }
    this.box(2 * DW + 0.5, 0.04, 0.5, this.slab, cx, y0 + 0.02, z + dir * 0.2, false); // a soleira, gasta no meio
  }
  // o mesmo batente numa parede dos lados (x constante; `cz` = o meio do vão; `dir` = para dentro da sala, em x)
  batenteX(x: number, cz: number, dir: number, y0 = 0) {
    for (const s of [-1, 1]) {
      const z = cz + s * (DW + 0.48);
      this.box(0.34, DH + 0.1, 0.34, this.slab, x + dir * 0.17, y0 + (DH + 0.1) / 2, z, false);
      this.box(0.42, 0.14, 0.44, this.slab, x + dir * 0.19, y0 + DH + 0.17, z, false);
      this.box(0.42, 0.1, 0.44, this.slab, x + dir * 0.19, y0 + 0.05, z, false);
      this.rects.push([Math.min(x, x + dir * 0.42), z - 0.22, Math.max(x, x + dir * 0.42), z + 0.22, y0 + 2, y0 > 0.5 ? y0 : undefined]); // (num andar alto, não barra quem passa embaixo)
      this.boxes.push({ min: new THREE.Vector3(Math.min(x, x + dir * 0.4), y0, z - 0.22), max: new THREE.Vector3(Math.max(x, x + dir * 0.4), y0 + DH + 0.24, z + 0.22) });
    }
    this.box(0.5, 0.04, 2 * DW + 0.5, this.slab, x + dir * 0.2, y0 + 0.02, cz, false);
  }
  // NICHO na parede: moldura de pedra lavrada com arco reto, fundo escuro e uma prateleira; (x, y, z) = o meio da base, (nx, nz) = para onde olha.
  // Devolve um grupo alinhado ao nicho (x para a direita de quem olha, y para cima, z para fora) para pôr objetos dentro.
  niche(x: number, y: number, z: number, nx: number, nz: number, w = 0.62, h = 0.72) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(nx, nz);
    this.group.add(g);
    const add = (bw: number, bh: number, bd: number, m: THREE.Material, px: number, py: number, pz: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m);
      b.position.set(px, py, pz);
      g.add(b);
      this.surfaces.push(b);
    };
    const D = 0.3;
    add(w + 0.3, 0.12, D, this.slab, 0, -0.06, D / 2); // peitoril (a prateleira)
    add(0.15, h, D, this.slab, -w / 2 - 0.075, h / 2, D / 2);
    add(0.15, h, D, this.slab, w / 2 + 0.075, h / 2, D / 2);
    add(w + 0.3, 0.16, D, this.slab, 0, h + 0.08, D / 2); // verga
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x0c0910 })); // o fundo do nicho, na sombra funda
    back.position.set(0, h / 2, 0.012);
    g.add(back);
    // o "teto" e os lados de dentro, na sombra
    add(w, 0.02, D, this.mat('nicheIn', () => lambert(null, 0x221c24)), 0, h - 0.01, D / 2);
    const cx = x + nx * D * 0.5;
    const cz = z + nz * D * 0.5;
    const hw = (w + 0.3) / 2;
    this.rects.push(Math.abs(nx) > 0.5 ? [cx - D / 2, cz - hw, cx + D / 2, cz + hw, y + h + 0.3] : [cx - hw, cz - D / 2, cx + hw, cz + D / 2, y + h + 0.3]);
    // o dado bate na moldura (o peitoril, as ombreiras e a verga); o vão de dentro fica livre, para ele entrar no nicho
    const P = (u: number, v: number, d: number) => new THREE.Vector3(x + u * nz + d * nx, y + v, z - u * nx + d * nz); // (do grupo do nicho para a sala)
    const nb = (u0: number, u1: number, v0: number, v1: number) => {
      const a = P(u0, v0, 0);
      const b = P(u1, v1, D);
      this.boxes.push({ min: a.clone().min(b), max: a.max(b) });
    };
    nb(-hw, hw, -0.12, 0);
    nb(-hw, -w / 2, 0, h);
    nb(w / 2, hw, 0, h);
    nb(-hw, hw, h, h + 0.16);
    return g;
  }

  moss(x: number, y: number, z: number, nx: number, nz: number, size = 1.4) {
    return this.decal(size, size, 'moss', () => stainTexture('moss'), x + nx * 0.015, y, z + nz * 0.015, 0, Math.atan2(nx, nz));
  }
  damp(x: number, y: number, z: number, nx: number, nz: number, size = 1.6) {
    return this.decal(size, size, 'damp', () => stainTexture('damp'), x + nx * 0.015, y, z + nz * 0.015, 0, Math.atan2(nx, nz));
  }
  vine(x: number, y: number, z: number, nx: number, nz: number, w = 0.8, h = 1.6) {
    return this.decal(w, h, 'vine', () => vineTexture(), x + nx * 0.02, y, z + nz * 0.02, 0, Math.atan2(nx, nz));
  }
  puddle(x: number, z: number, size = 1.4, rot = 0) {
    this.zone('water', (px, pz) => (px - x) ** 2 + (pz - z) ** 2 < (size * 0.3) ** 2);
    void rot; // (a beira torta vem do lugar dela)
    const s = poca(this, () => this.emitters, x, 0.014, z, size * 0.46);
    this.fxUpd.push(() => s.update());
    return s.mesh;
  }
  web(x: number, y: number, z: number, nx: number, nz: number, flip = false, size = 0.9) {
    return this.decal(size, size, 'web', () => cobwebTexture(), x + nx * 0.02, y, z + nz * 0.02, 0, Math.atan2(nx, nz), 0, flip);
  }

  light(x: number, y: number, z: number, color: number, intensity = 0) {
    const e = new Emitter(new THREE.Vector3(x, y, z), color, intensity);
    this.emitters.push(e);
    return e;
  }

  // POEIRA SÓ DENTRO DE UM FEIXE DE LUZ (DIRECAO_DE_ARTE.md §4.8): grãos que flutuam num cilindro de luz (o poço, o buraco do pátio, a luz do
  // nicho alto). Antes havia poeira na sala inteira, igual em toda parte: saiu. Pode haver vários feixes por sala.
  // (DESIGN.md §100) Os grãos agora são a POEIRA FINA do `fx.ts` (um pixel cada, muitos, cintilando), e o facho ganha o FEIXE que se vê no ar
  // (`shaft` = a força dele; 0 = só a poeira, para a luz que não vem reta de cima). `n` é o número de antes: a poeira fina usa 4,5 vezes isso.
  beamDust(cx: number, cz: number, r: number, y0: number, y1: number, n = 36, color = 0xf0e4c8, shaft = 0.085) {
    const from = new THREE.Vector3(cx, y1, cz);
    const to = new THREE.Vector3(cx, y0, cz);
    if (shaft > 0) lightShaft(this.group, from, to, r, r * 1.22, color, shaft);
    fineDust(this.group, from, to, r * 0.92, r * 1.12, Math.round(n * 4.5), color);
  }

  // Junta as caixas decorativas que usam o mesmo material numa única malha (menos chamadas de
  // desenho). Chamar uma vez, no fim da montagem da sala.
  // TOCHAS DE ENFEITE LONGE DO QUE SE LÊ (varredura do cenógrafo, DESIGN.md §67): a chama a 1,6 m ou mais de todo glifo, longe das lousas,
  // dos braseiros e das tochas dos puzzles (uma chama acesa colada numa constelação vira parte dela). A tocha que estiver perto demais desliza
  // pela mesma parede (até 3,2 m para cada lado, e sobe 0,8 m se preciso) até um lugar livre COM parede atrás e nada na frente; se não houver,
  // fica onde está e é anotada (só no modo de desenvolvimento: `__tochasPresas`).
  private clearTorches() {
    if (!this.torches.length) return;
    this.group.updateMatrixWorld(true);
    const inv = this.group.matrixWorld.clone().invert();
    const pts: [THREE.Vector3, number][] = [...this.keepClear];
    for (const ins of this.inscriptions) {
      if (ins.hidden) continue;
      for (const p of ins.panels) pts.push([p.mesh.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv), 1.6]);
    }
    const surf = this.surfaces.filter((o) => o.parent);
    const ray = new THREE.Raycaster();
    const free = (f: THREE.Vector3, self: (typeof this.torches)[number]) =>
      pts.every(([p, r]) => p.distanceTo(f) >= r) && this.torches.every((o) => o === self || o.sprite.position.distanceTo(f) >= 1.8);
    const wallAt = (f: THREE.Vector3, n: THREE.Vector3) => {
      // parede logo atrás da chama (a 0,26 m) e nada na frente dela
      ray.set(f, n.clone().negate());
      ray.far = 0.45;
      if (!ray.intersectObjects(surf, true).length) return false;
      ray.set(f, n);
      ray.far = 0.5;
      if (ray.intersectObjects(surf, true).length) return false;
      // e o teto longe da chama (a fumaça e a luz precisam de ar em cima)
      ray.set(f, new THREE.Vector3(0, 1, 0));
      ray.far = 0.7;
      return !ray.intersectObjects(surf, true).length;
    };
    for (const tc of this.torches) {
      const f0 = tc.sprite.position.clone();
      if (free(f0, tc)) continue;
      const n = new THREE.Vector3(tc.nx, 0, tc.nz).normalize();
      const tan = new THREE.Vector3(-n.z, 0, n.x);
      let to: THREE.Vector3 | null = null;
      search: for (const dy of [0, 0.8])
        for (const d of [0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.2, -3.2, 0]) {
          if (!d && !dy) continue;
          const f = f0.clone().addScaledVector(tan, d);
          f.y += dy;
          if (free(f, tc) && wallAt(f, n)) {
            to = f;
            break search;
          }
        }
      if (to) {
        const dlt = to.clone().sub(f0);
        tc.sprite.position.add(dlt);
        tc.glow.position.add(dlt);
        tc.light.pos.add(dlt);
        tc.haloMesh?.position.add(dlt);
        tc.holder?.position.add(dlt);
        if (import.meta.env.DEV) {
          const g = globalThis as Record<string, unknown>;
          ((g.__tochasMovidas ??= []) as unknown[]).push([g.__salaMontando, f0.toArray().map((v) => +v.toFixed(2)), dlt.toArray().map((v) => +v.toFixed(2))]);
        }
      } else if (this.torches.length > 2) {
        // sem lugar livre numa sala que tem outras tochas: a de enfeite sai (a sala continua iluminada pelas outras)
        tc.sprite.removeFromParent();
        tc.glow.removeFromParent();
        tc.haloMesh?.removeFromParent();
        tc.holder?.removeFromParent();
        tc.light.intensity = 0;
        tc.base = 0;
        if (import.meta.env.DEV) {
          const g = globalThis as Record<string, unknown>;
          ((g.__tochasTiradas ??= []) as unknown[]).push([g.__salaMontando, f0.toArray().map((v) => +v.toFixed(2))]);
        }
      } else if (import.meta.env.DEV) {
        const g = globalThis as Record<string, unknown>;
        ((g.__tochasPresas ??= []) as unknown[]).push([g.__salaMontando, f0.toArray().map((v) => +v.toFixed(2))]);
      }
    }
  }

  bake() {
    this.clearTorches();
    // a FUMAÇA de todas as tochas de enfeite (um desenho só, DESIGN.md §100) e o lugar das MARIPOSAS em cada uma (o enxame é do motor: ele
    // escolhe os fogos acesos mais perto do jogador, «Mais vida» no fim do DESIGN.md)
    if (!this.smoked) {
      this.smoked = true;
      const lit = this.torches.filter((tc) => tc.base > 0 && tc.sprite.parent);
      if (lit.length) smokePoints(this.group, lit.map((tc) => ({ x: tc.sprite.position.x, y: tc.sprite.position.y + 0.22, z: tc.sprite.position.z, nx: tc.nx, nz: tc.nz })));
      for (const tc of lit) {
        tc.light.moth = new THREE.Vector3(tc.sprite.position.x + tc.nx * 0.3, tc.sprite.position.y + 0.14, tc.sprite.position.z + tc.nz * 0.3);
        tc.light.mothN = new THREE.Vector3(tc.nx, 0, tc.nz);
      }
      this.mothsAwayFromText();
    }
    // (juntam-se as peças do mesmo material e da mesma regra de colisão: o que fica fora dela, `noCollide`/`walkOver`, continua fora, §124)
    const byMat = new Map<string, THREE.Mesh[]>();
    const matOf = new Map<string, THREE.Material>();
    for (const o of [...this.group.children]) {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.userData.merge && !Array.isArray(m.material)) {
        const key = `${m.material.uuid}|${m.userData.noCollide ? 1 : 0}${m.userData.walkOver ? 1 : 0}`;
        const arr = byMat.get(key) ?? [];
        arr.push(m);
        byMat.set(key, arr);
        matOf.set(key, m.material);
      }
    }
    byMat.forEach((meshes, key) => {
      const material = matOf.get(key)!;
      if (meshes.length < 2) return;
      const geos = meshes.map((m) => {
        m.updateMatrix();
        const g = m.geometry.clone();
        g.applyMatrix4(m.matrix);
        return g;
      });
      const merged = mergeGeometries(geos);
      if (!merged) return;
      const out = new THREE.Mesh(merged, material);
      out.castShadow = meshes.some((m) => m.castShadow); // (as peças que fazem sombra continuam fazendo, juntas)
      out.receiveShadow = meshes.some((m) => m.receiveShadow);
      if (meshes.every((m) => m.userData.noShadow)) out.userData.noShadow = true;
      if (meshes[0].userData.noCollide) out.userData.noCollide = true;
      if (meshes[0].userData.walkOver) out.userData.walkOver = true;
      this.group.add(out);
      meshes.forEach((m) => {
        this.group.remove(m);
        m.geometry.dispose();
      });
      geos.forEach((g) => g.dispose());
    });
  }

  // MARIPOSA NENHUMA PERTO DO QUE SE LÊ (gramática visual, DIRECAO_DE_ARTE.md): o fogo cujo voo passaria a menos de 1,5 m de uma escrita (na
  // altura dela), de uma lousa ou de uma tocha de puzzle (os `keepClear` de raio 1,4 m ou mais; os dos braseiros, 1,3 m, não contam) fica sem
  // mariposa. (Uma tocha de enfeite já fica a 1,6 m das escritas; isto pega os braseiros, que ficam onde o puzzle pede.)
  mothsAwayFromText() {
    this.group.updateMatrixWorld(true);
    const inv = this.group.matrixWorld.clone().invert();
    // (os panos bordados não têm painéis: vale o meio deles)
    const text = this.inscriptions.flatMap((ins) => (ins.panels.length ? ins.panels.map((p) => p.mesh.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv)) : [ins.center]));
    for (const e of this.emitters) {
      const m = e.moth;
      if (!m) continue;
      const near =
        text.some((p) => Math.hypot(p.x - m.x, p.z - m.z) < 1.5 + e.mothR && Math.abs(p.y - m.y) < 1.15) ||
        this.keepClear.some(([p, r]) => r >= 1.4 && p.distanceTo(m) < r + e.mothR);
      if (near) e.moth = undefined;
    }
  }

  private buildEmbers() {
    const n = this.torches.length * 5;
    const pos = new Float32Array(n * 3);
    this.emberPts = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)),
      new THREE.PointsMaterial({ color: 0xffb02e, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, depthWrite: false }),
    );
    this.emberPts.frustumCulled = false;
    this.group.add(this.emberPts);
  }

  tick(dt: number, t: number) {
    fxClock.value = t;
    fxDim.value = lightEnv.scale;
    for (const f of this.fxUpd) f(dt, t);
    if (!this.emberPts && this.torches.length) this.buildEmbers();
    if (this.emberPts) {
      const arr = this.emberPts.geometry.attributes.position.array as Float32Array;
      this.torches.forEach((tc, i) => {
        for (let k = 0; k < 5; k++) {
          const ph = (t * 0.55 + k * 0.2 + i * 0.13) % 1; // sobe e some
          const o = (i * 5 + k) * 3;
          arr[o] = tc.sprite.position.x + Math.sin(t * 2 + k * 2.1 + i) * 0.06 * ph;
          arr[o + 1] = tc.sprite.position.y + 0.2 + ph * 0.7;
          arr[o + 2] = tc.sprite.position.z + Math.cos(t * 1.7 + k * 1.3 + i) * 0.06 * ph;
        }
      });
      this.emberPts.geometry.attributes.position.needsUpdate = true;
    }
    this.torches.forEach((tc, i) => {
      if (this.lively && dbg.flicker) {
        const p = tc.phase;
        const n = 0.25 * Math.sin(t * 7.3 + p) + 0.15 * Math.sin(t * 13.1 + p * 2) + 0.1 * Math.sin(t * 23.7 + p * 3) + 0.06 * Math.sin(t * 2.1 + p);
        tc.light.intensity = tc.base * (1 + 0.22 * n);
        tc.light.jit.set(Math.sin(t * 6.1 + p) * 0.035, Math.sin(t * 8.7 + p * 1.3) * 0.03 + n * 0.02, Math.cos(t * 5.3 + p) * 0.035);
      } else
      // (DESIGN.md §100: a luz de toda tocha oscila de verdade, uns 10%, em três ritmos; antes eram 3% e a luz parecia de lâmpada)
      tc.light.intensity = dbg.flicker ? tc.base * (1 + 0.065 * Math.sin(t * 5.1 + tc.phase) + 0.04 * Math.sin(t * 11.3 + tc.phase * 2) + 0.028 * Math.sin(t * 19.7 + tc.phase * 3)) : tc.base;
      // (o primeiro quadro do jogo chegava a ter o relógio negativo, e um índice negativo deixava a chama sem desenho: um retângulo branco)
      tc.sprite.material.map = this.frame(t * 9 + i * 3 + tc.phase, true);
      // a chama estica e encolhe um pouco com a luz, e o brilho do ar acompanha (uma tocha sem luz, tirada no `clearTorches`, não brilha)
      const f = tc.base > 0 ? tc.light.intensity / tc.base : 0;
      tc.sprite.scale.y = ((0.27 * FLAME_H) / FLAME_W) * (0.94 + 0.06 * f + (this.lively ? 0.04 * Math.sin(t * 11 + tc.phase) : 0));
      tc.sprite.center.y = 0.15 / tc.sprite.scale.y; // (o pé fica no cabo)
      tc.glow.material.opacity = 0.26 * f * lightEnv.scale;
      // o brilho falso some na medida em que a luz de verdade chega (e oscila com a chama)
      const fake = (1 - tc.light.lit) * (tc.light.intensity / Math.max(1, tc.base)) * lightEnv.scale;
      if (tc.halo) {
        tc.halo.opacity = 0.3 * fake;
        tc.halo.visible = fake > 0.02;
      }
    });
    void this.flicker;
  }
}

// ── porta em arco ──────────────────────────────────────────────────────────
// Parede com abertura em arco (x0..x1 em z = z0), aro de pedra, pedra-chave, laje que
// sobe pra dentro da parede, corredor atrás com luz de saída e gemas-lâmpada no aro.
export const DW = 0.95; // meia-largura da abertura
export const DH = 1.7; // altura da parte reta (o arco começa aqui)
export const ARCH_TOP = DH + DW;
export const CORRIDOR = 3.2;

// PORTAS E ENTRADAS EM QUALQUER PAREDE (DESIGN.md §73, passo 3). A porta e a entrada são montadas num QUADRO: a origem no meio do vão, no
// chão da parede; na porta, o -z do quadro aponta para FORA da sala (para o corredor); na entrada, para DENTRO. `a`..`b` = a extensão da
// parede no x do quadro. Giro em quartos de volta (como em place.ts). Sala retangular X0..X1 × Z0..Z1 (Z1 = a frente).
// (§254: a porta também pode sair pela FRENTE, 'F', e a entrada vir pelo FUNDO, 'B': a s9 do capítulo 4 sai pela parede sul, a da frente, para o
// balcão da s10, que se entra pela parede norte, a do fundo dela)
export type DoorSide = 'B' | 'L' | 'R' | 'F'; // fundo, esquerda, direita, frente
export type EntrySide = 'F' | 'L' | 'R' | 'B'; // frente, esquerda, direita, fundo
export interface Frame {
  q: number;
  x: number;
  z: number;
  a: number;
  b: number;
}
export function doorFrame(side: DoorSide, at: number, X0: number, X1: number, Z0: number, Z1: number): Frame {
  if (side === 'L') return { q: 1, x: X0, z: at, a: at - Z1, b: at - Z0 };
  if (side === 'R') return { q: 3, x: X1, z: at, a: Z0 - at, b: Z1 - at };
  if (side === 'F') return { q: 2, x: at, z: Z1, a: at - X1, b: at - X0 };
  return { q: 0, x: at, z: Z0, a: X0 - at, b: X1 - at };
}
export function entryFrame(side: EntrySide, at: number, X0: number, X1: number, Z0: number, Z1: number): Frame {
  if (side === 'L') return { q: 3, x: X0, z: at, a: Z0 - at, b: Z1 - at };
  if (side === 'R') return { q: 1, x: X1, z: at, a: at - Z1, b: at - Z0 };
  if (side === 'B') return { q: 2, x: at, z: Z0, a: at - X1, b: at - X0 };
  return { q: 0, x: at, z: Z1, a: X0 - at, b: X1 - at };
}
// onde a porta/entrada ficou, na sala: o ponto no meio do vão (na parede) e a direção (porta: para fora; entrada: para dentro)
export interface Opening {
  x: number;
  z: number;
  dx: number;
  dz: number;
}
const frameDir = (q: number, fx: number, fz: number): [number, number] => {
  const c = [1, 0, -1, 0][q];
  const s = [0, 1, 0, -1][q];
  return [fx * c + fz * s, -fx * s + fz * c];
};
const frameRect = (q: number, ox: number, oz: number, r: Rect): Rect => {
  const [ax, az] = frameDir(q, r[0], r[1]);
  const [bx, bz] = frameDir(q, r[2], r[3]);
  return [Math.min(ax, bx) + ox, Math.min(az, bz) + oz, Math.max(ax, bx) + ox, Math.max(az, bz) + oz, r[4], r[5]];
};

// AS CAIXAS DO DADO no aro de pedra de uma porta ou entrada (DESIGN.md §124): as duas ombreiras e o arco em gomos de 10° (o gomo invade o vão
// no máximo 1,5 cm), no quadro da abertura (`q`, `FX`, `FZ`); `za`..`zb` = a espessura do aro, no quadro
function ringBoxes(out: Box[], q: number, FX: number, FZ: number, y0: number, za: number, zb: number) {
  const R2 = DW + 0.3;
  const put = (x0: number, x1: number, ya: number, yb: number) => {
    const r = frameRect(q, FX, FZ, [x0, za, x1, zb]);
    out.push({ min: new THREE.Vector3(r[0], y0 + ya, r[1]), max: new THREE.Vector3(r[2], y0 + yb, r[3]) });
  };
  put(-R2, -DW, 0, DH);
  put(DW, R2, 0, DH);
  const N = 9;
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * (Math.PI / 2);
    const a1 = ((k + 1) / N) * (Math.PI / 2);
    for (const s of [-1, 1]) {
      const xa = s * DW * Math.cos(a1);
      const xb = s * R2 * Math.cos(a0);
      put(Math.min(xa, xb), Math.max(xa, xb), DH + DW * Math.sin(a0), DH + R2 * Math.sin(a1));
    }
  }
}

export interface DoorOpts {
  x0: number;
  x1: number;
  z0: number;
  frame?: Frame; // porta de lado ou fora do meio: x0, x1 e z0 vêm do quadro (`doorFrame`)
  y0?: number; // altura do chão da porta
  h: number; // altura da parede acima de y0
  lamps: number; // 1 a 5 gemas
  theme?: string;
  connected?: boolean; // true: o corredor desemboca na próxima sala (sem parede nem luz no fim)
  fria?: boolean; // (cap. 6) a luz do corredor é fria, e sem sala do outro lado ele acaba no escuro (a sala põe o fecho), e não numa luz de fogo
  curto?: number; // o corredor da porta acaba antes (m): dali em diante o caminho é outra coisa (a varanda 5→6 do cap. 5)
  wallMat?: THREE.Material; // material da parede (UV em metros ÷ uvScale)
  uvScale?: number;
  thick?: number; // espessura da parede (para trás); a laje da porta sobe para DENTRO dela e some
  holes?: WallHole[]; // outros vãos na mesma parede (em arco), em x da parede (ex.: a passarela alta da Biblioteca)
}
// um vão em arco numa parede: o meio em x, o chão em y (acima do pé da parede), a largura e a altura até o alto do arco
export interface WallHole {
  x: number;
  y: number;
  w: number;
  h: number;
}
function archHole(x: number, y: number, w: number, h: number) {
  const p = new THREE.Path();
  const r = w / 2;
  p.moveTo(x - r, y);
  p.lineTo(x + r, y);
  p.lineTo(x + r, y + h - r);
  p.absarc(x, y + h - r, r, 0, Math.PI, false);
  p.lineTo(x - r, y);
  return p;
}

// a parede com o vão em arco: plana (como sempre) ou, com `thick`, um bloco com espessura (as faces do vão são a ombreira e o intradorso)
// (`slotted`: a parede de uma PORTA, cortada na ranhura por onde a laje sobe; DESIGN.md §189, doorgate.ts)
function archWall(shape: THREE.Shape, mat: THREE.Material, thick: number | undefined, uvScale: number, slotted = false) {
  if (!thick) return new THREE.Mesh(new THREE.ShapeGeometry(shape, 12), mat);
  if (slotted) return new THREE.Mesh(slottedWallGeometry(shape, thick, uvScale), mat);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 12 });
  geo.translate(0, 0, -thick);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / uvScale, uv.getY(i) / uvScale);
  return new THREE.Mesh(geo, mat);
}

// (testes, capturas) prende TODAS as portas num ponto do curso (0 = fechada, 1 = aberta); null = cada sala manda na sua (`__mdd.doorPeek`)
export const DOOR_PEEK: { v: number | null } = { v: null };

export function buildDoor(kit: Kit, o0: DoorOpts) {
  const fr = o0.frame;
  const o = fr ? { ...o0, x0: fr.a, x1: fr.b, z0: 0 } : o0;
  const q = fr?.q ?? 0;
  const FX = fr?.x ?? 0;
  const FZ = fr?.z ?? 0;
  const y0 = o.y0 ?? 0;
  const g = new THREE.Group();
  g.position.set(FX, y0, FZ);
  g.rotation.y = (q * Math.PI) / 2;
  kit.group.add(g);
  const mark = (m: THREE.Object3D) => kit.surfaces.push(m);
  const theme = o.theme ?? kit.theme;

  // parede com o "entalhe" do arco
  const wall = new THREE.Shape();
  wall.moveTo(o.x0, 0);
  wall.lineTo(-DW, 0);
  wall.lineTo(-DW, DH);
  wall.absarc(0, DH, DW, Math.PI, 0, true);
  wall.lineTo(DW, 0);
  wall.lineTo(o.x1, 0);
  wall.lineTo(o.x1, o.h);
  wall.lineTo(o.x0, o.h);
  wall.closePath();
  for (const hh of o.holes ?? []) wall.holes.push(archHole(hh.x, hh.y, hh.w, hh.h));
  const wm = archWall(wall, o.wallMat ?? lambert(brickTexture([1 / T, 1 / T], 1, 23, theme)), o.thick, o.uvScale ?? 1, true);
  wm.position.z = o.z0;
  g.add(wm);
  mark(wm);

  // aro de pedra
  const R2 = DW + 0.3;
  const ring = new THREE.Shape();
  ring.moveTo(-R2, 0);
  ring.lineTo(-R2, DH);
  ring.absarc(0, DH, R2, Math.PI, 0, true);
  ring.lineTo(R2, 0);
  ring.lineTo(DW, 0);
  ring.lineTo(DW, DH);
  ring.absarc(0, DH, DW, 0, Math.PI, false);
  ring.lineTo(-DW, 0);
  ring.closePath();
  const ringM = lambert(brickTexture([1 / 0.9, 1 / 0.9], 1.05, 61, theme));
  const rm = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }), ringM);
  rm.position.z = o.z0;
  g.add(rm);
  mark(rm);
  // A RANHURA (DESIGN.md §189): logo atrás do aro, a fresta escura em volta do vão por onde a laje sobe e some, as guias de ferro nas
  // ombreiras, a garganta de pedra e a soleira. Antes a laje subia e atravessava a parede (o intradorso e o teto do corredor)
  const throat = buildGateSlot(g, {
    z0: o.z0,
    thick: o.thick,
    liningMat: ringM,
    uv: 1,
    backMat: o.wallMat ?? lambert(brickTexture([1 / T, 1 / T], 0.85, 73, theme)),
    backUv: o.wallMat ? (o.uvScale ?? 1) : 1,
  });
  // (a fundo dela fica 2 cm à frente da parede: encostada nela, as duas faces piscavam; §67)
  const key = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.34), kit.stone);
  key.position.set(0, ARCH_TOP + 0.15, o.z0 + 0.19);
  g.add(key);
  mark(key);

  // laje (atrás da parede: só aparece pela abertura)
  const slabG = new THREE.Group();
  slabG.position.z = o.z0 - 0.13;
  const slab = new THREE.Shape();
  slab.moveTo(-DW - 0.08, 0);
  slab.lineTo(-DW - 0.08, DH);
  slab.absarc(0, DH, DW + 0.08, Math.PI, 0, true);
  slab.lineTo(DW + 0.08, 0);
  slab.closePath();
  // a laje: de madeira com cintas de ferro nas salas de tijolo, de pedra lavrada com sapata de ferro nas de cantaria (as do cap. 2), pintada
  // à mão (doorgate.ts); a textura é uma por tipo, e a repetição cobre a laje inteira (2,06 x 2,7 m)
  const kind: DoorKind = o.wallMat ? 'pedra' : 'madeira';
  const base = doorSlabTexture(kind, theme);
  const tex = base.clone();
  tex.repeat.set(1 / (2 * DW + 0.16), 1 / 2.7);
  tex.offset.set(0.5, 0);
  tex.userData = { fundo: 3.4 };
  poeAltura(base, tex); // (a altura com o mesmo pedaço, §266)
  slabG.add(
    new THREE.Mesh(new THREE.ExtrudeGeometry(slab, { depth: 0.09, bevelEnabled: false, curveSegments: 12 }), [
      lambert(tex, 0xe6dcd2),
      lambert(null, kind === 'pedra' ? 0x5a544c : 0x4a3320),
    ]),
  );
  const runeMat = new THREE.MeshBasicMaterial({ map: runeTexture(), transparent: true, alphaTest: 0.5, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const rune = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), runeMat);
  rune.position.set(0, 1.43, 0.1);
  slabG.add(rune);
  g.add(slabG);

  // corredor atrás da porta
  // com parede grossa (`thick`), o corredor começa onde a ombreira termina: os dois planos no mesmo lugar piscavam (§67); e nunca antes do fim
  // da garganta da ranhura (§189: as paredes e o teto do corredor tampavam a fresta)
  const t0 = throat;
  const CORR = o.curto ?? CORRIDOR;
  const CL = CORR - t0;
  const cm = lambert(brickTexture([CL / T, ARCH_TOP / T], 0.85, 71, theme));
  const ceilM = lambert(brickTexture([(2 * DW) / T, CL / T], 0.7, 72, theme));
  const floorM = lambert(floorTexture([(2 * DW) / T, CORR / T], theme)); // (o chão vai até a soleira)
  const zc = o.z0 - t0 - CL / 2;
  const mk = (w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, rx: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    m.userData.corridor = true; // (não conta na planta da sala)
    g.add(m);
  };
  if (!o.curto) {
    // (curto: as paredes e o teto são de quem veste o caminho)
    mk(CL, ARCH_TOP, cm, -DW, ARCH_TOP / 2, zc, 0, Math.PI / 2);
    mk(CL, ARCH_TOP, cm, DW, ARCH_TOP / 2, zc, 0, -Math.PI / 2);
    mk(2 * DW, CL, ceilM, 0, ARCH_TOP, zc, Math.PI / 2, 0);
  }
  mk(2 * DW, CORR, floorM, 0, 0.003, o.z0 - CORR / 2, -Math.PI / 2, 0);
  if (!o.connected && !o.fria) {
    const exitGlow = new THREE.Mesh(new THREE.PlaneGeometry(2 * DW, ARCH_TOP), new THREE.MeshBasicMaterial({ color: 0xfff0c8, fog: false }));
    exitGlow.position.set(0, ARCH_TOP / 2, o.z0 - CORR);
    g.add(exitGlow);
  }
  const [clx, clz] = frameDir(q, 0, o.z0 - Math.min(1.4, CORR * 0.6));
  const corridorLight = kit.light(FX + clx, y0 + 1.9, FZ + clz, o.fria ? 0xdedee4 : 0xffe2b0, 0);

  // gemas-lâmpada no aro
  const lampBack = new THREE.MeshBasicMaterial({ color: 0x120f18 });
  const lampMats: THREE.MeshBasicMaterial[] = [];
  const xs = o.lamps === 1 ? [0] : o.lamps === 2 ? [-0.62, 0.62] : o.lamps === 3 ? [-0.8, 0, 0.8] : o.lamps === 4 ? [-0.88, -0.3, 0.3, 0.88] : [-0.95, -0.5, 0, 0.5, 0.95];
  for (const x of xs) {
    const mat = new THREE.MeshBasicMaterial({ color: LAMP_OFF, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    lampMats.push(mat);
    const y = x === 0 ? ARCH_TOP + 0.15 : DH + Math.sqrt((DW + 0.15) ** 2 - x * x);
    const zf = x === 0 ? o.z0 + 0.375 : o.z0 + 0.305;
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.17, 4), lampBack);
    back.position.set(x, y, zf);
    g.add(back);
    const gem = new THREE.Mesh(new THREE.CircleGeometry(0.12, 4), mat);
    gem.position.set(x, y, zf + 0.005);
    g.add(gem);
  }

  ringBoxes(kit.boxes, q, FX, FZ, y0, o.z0, o.z0 + 0.3);
  // (a pedra da chave, em cima do aro)
  {
    const r = frameRect(q, FX, FZ, [-0.2, o.z0 + 0.02, 0.2, o.z0 + 0.36]);
    kit.boxes.push({ min: new THREE.Vector3(r[0], y0 + ARCH_TOP - 0.04, r[1]), max: new THREE.Vector3(r[2], y0 + ARCH_TOP + 0.34, r[3]) });
  }
  const zEnd = o.z0 - CORR;
  const [odx, odz] = frameDir(q, 0, -1);
  const exit: Opening = { x: fr ? FX : 0, z: fr ? FZ : o.z0, dx: Math.round(odx), dz: Math.round(odz) };
  const setOpen = (v: number) => {
    if (DOOR_PEEK.v !== null) v = DOOR_PEEK.v;
    slabG.position.y = v * (ARCH_TOP + 0.2);
    // aberta de todo, a laje some: lá em cima ela fica atrás da parede e acima do teto do corredor, e em parede fina ou mais baixa que
    // ela (5,5 m) ela aparecia por cima, "dentro" da parede (varredura do cenógrafo, DESIGN.md §67)
    slabG.visible = v < 0.98;
    rune.visible = v < 0.5;
    corridorLight.intensity = v * (o.curto ? 4 : o.fria ? 10 : 28); // (num corredor curto ela fica colada na pedra)
  };
  kit.group.userData.porta = (v: number) => setOpen(v); // (finais/recuo.ts: a laje cai atrás de quem é puxado)
  return {
    lampMats,
    zExit: o.z0 - 1.2,
    zEnd,
    exit,
    // (DESIGN.md §245) a LAJE (o grupo que sobe; a face da frente em z = 0,09 dele): a argola das portas que julgam vai nela (argola.ts,
    // `argolaNaPorta`) e sobe junto
    slab: slabG,
    setOpen,
    // paredes ao lado da abertura, aro e (fechada) a própria porta
    rects(open: boolean): Rect[] {
      const top = y0 + 3.5;
      const zb = o.connected ? zEnd - 0.05 : zEnd - 0.4;
      const r: Rect[] = [
        [o.x0 - 1, zb, -DW, o.z0, top],
        [DW, zb, o.x1 + 1, o.z0, top],
        [-R2, o.z0, -DW, o.z0 + 0.3, top],
        [DW, o.z0, R2, o.z0 + 0.3, top],
      ];
      // porta fechada: só a laje (fina) barra a passagem; o corredor em si fica livre
      if (!open) r.push([-DW, o.z0 - 0.3, DW, o.z0, top]);
      // sem saída (última sala): fecha o fundo do corredor
      if (!o.connected) r.push([-DW, zEnd - 0.4, DW, zEnd, top]);
      return fr ? r.map((x) => frameRect(q, FX, FZ, x)) : r;
    },
  };
}

// ── entrada de uma sala (liga com o corredor da sala anterior) ──────────────
// Parede de frente (z = o.z, olhando pra dentro da sala, ou seja, -z) com a abertura em arco
// no centro e um aro de pedra saindo pra dentro da sala.
export function buildEntrance(kit: Kit, o0: { x0: number; x1: number; z: number; h: number; theme?: string; y0?: number; wallMat?: THREE.Material; uvScale?: number; thick?: number; frame?: Frame; holes?: WallHole[] }) {
  // (num quadro: a parede vai de `a` a `b` no x dele; por dentro, as peças giram meia volta, como sempre, e trocam os lados)
  const fr = o0.frame;
  const o = fr ? { ...o0, x0: -fr.b, x1: -fr.a, z: 0 } : o0;
  const q = fr?.q ?? 0;
  const FX = fr?.x ?? 0;
  const FZ = fr?.z ?? 0;
  const g = new THREE.Group();
  g.position.set(FX, 0, FZ);
  g.rotation.y = (q * Math.PI) / 2;
  kit.group.add(g);
  const add = (m: THREE.Object3D) => {
    g.add(m);
    kit.surfaces.push(m);
  };
  const theme = o.theme ?? kit.theme;
  const wall = new THREE.Shape();
  wall.moveTo(o.x0, 0);
  wall.lineTo(-DW, 0);
  wall.lineTo(-DW, DH);
  wall.absarc(0, DH, DW, Math.PI, 0, true);
  wall.lineTo(DW, 0);
  wall.lineTo(o.x1, 0);
  wall.lineTo(o.x1, o.h);
  wall.lineTo(o.x0, o.h);
  wall.closePath();
  // (as peças da entrada giram meia volta: um vão em x da sala fica em -x na forma)
  for (const hh of o.holes ?? []) wall.holes.push(archHole(-hh.x, hh.y, hh.w, hh.h));
  const wm = archWall(wall, o.wallMat ?? lambert(brickTexture([1 / T, 1 / T], 1, 25, theme)), o.thick, o.uvScale ?? 1);
  wm.rotation.y = Math.PI; // de frente pra dentro da sala
  wm.position.z = o.z;
  wm.position.y = o.y0 ?? 0;
  add(wm);

  const R2 = DW + 0.3;
  const ring = new THREE.Shape();
  ring.moveTo(-R2, 0);
  ring.lineTo(-R2, DH);
  ring.absarc(0, DH, R2, Math.PI, 0, true);
  ring.lineTo(R2, 0);
  ring.lineTo(DW, 0);
  ring.lineTo(DW, DH);
  ring.absarc(0, DH, DW, 0, Math.PI, false);
  ring.lineTo(-DW, 0);
  ring.closePath();
  const rm = new THREE.Mesh(
    new THREE.ExtrudeGeometry(ring, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }),
    lambert(brickTexture([1 / 0.9, 1 / 0.9], 1.05, 63, theme)),
  );
  rm.rotation.y = Math.PI;
  rm.position.z = o.z;
  rm.position.y = o.y0 ?? 0;
  add(rm);

  ringBoxes(kit.boxes, q, FX, FZ, o.y0 ?? 0, o.z - 0.3, o.z);
  const [idx, idz] = frameDir(q, 0, -1);
  const entry: Opening = { x: FX, z: fr ? FZ : o.z, dx: Math.round(idx), dz: Math.round(idz) };
  return {
    entry,
    rects(): Rect[] {
      // (no quadro, a parede vai de `a` a `b`; sem quadro, as peças giradas cobrem -x1..-x0, que nas salas de sempre é o mesmo x0..x1)
      const a = fr ? fr.a : o.x0;
      const b = fr ? fr.b : o.x1;
      const r: Rect[] = [
        [a - 1, o.z, -DW, o.z + 0.5],
        [DW, o.z, b + 1, o.z + 0.5],
        [-R2, o.z - 0.3, -DW, o.z],
        [DW, o.z - 0.3, R2, o.z],
      ];
      return fr ? r.map((x) => frameRect(q, FX, FZ, x)) : r;
    },
  };
}
