import * as THREE from "three";
import { PIXEL_TEXTURES, animeMaterial, applyTexFilter } from "./materials";
import {
  barrelGeo, berryBushGeo, birchGeo, boatGeo, bushGeo, cartGeo, crateGeo, fernGeo, flowerGeo, hayGeo, lampPostGeo, lilyGeo,
  logGeo, merge, mushroomGeo, oakGeo, type TreeGeo, paintGround, piece, pineGeo, reedGeo, rockGeo, rng,
  scarecrowGeo, shrineGeo, stumpGeo, texturedBox, tuftGeo, wheatGeo, woodpileGeo,
} from "./props";
import { ObstacleGrid, type Obstacle } from "../sim/collision";
import { buildWater } from "./water";
import { DETAIL, leafTexture, stoneBlockTexture } from "./detail";
import {
  BRIDGE, CAMP, FARM, MAP_HALF, MILL, NORTH_EXIT, PLAYER_START as START, SPAWN_ZONES, STONES, WALL_Z, WHEAT_FIELDS,
  PIER, SHALLOW, forest, inWheat, nearestRoad, onPier, onRoad, plaza, roadX, water, waterAt,
} from "../sim/data/vale";

// Vale do Trigal: 320 × 320 m (traçado em sim/data/vale.ts). Aqui só se constrói o desenho.

export { SPAWN_ZONES, type Obstacle };
export const WORLD_HALF = MAP_HALF;
export const PLAYER_START = new THREE.Vector3(START.x, 0, START.z);

export interface Torch {
  light: THREE.PointLight;
  flame: THREE.Mesh;
  pos: THREE.Vector3;
  seed: number;
}

// ------------------------------------------------------------------ helpers
// Instâncias divididas em blocos: cada bloco tem a própria esfera envolvente, então o que está
// fora da câmera (e da sombra) nem é desenhado.
const CHUNK = 32;
// distância de desenho por bloco de instâncias (a câmera livre vê longe): árvore e pedra vão
// longe, tufo de grama e flor só perto. A neblina esconde o corte.
const CULL: { mesh: THREE.Object3D; x: number; z: number; r: number }[] = [];
export const DRAW = { big: 190, mid: 100, small: 55 };
function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[], shadow = true, cullR = DRAW.big) {
  const group = new THREE.Group();
  const cells = new Map<string, THREE.Matrix4[]>();
  const v = new THREE.Vector3();
  for (const m of mats) {
    v.setFromMatrixPosition(m);
    const k = `${Math.floor(v.x / CHUNK)},${Math.floor(v.z / CHUNK)}`;
    (cells.get(k) ?? cells.set(k, []).get(k)!).push(m);
  }
  for (const list of cells.values()) {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((x, i) => m.setMatrixAt(i, x));
    m.computeBoundingSphere();
    m.castShadow = shadow;
    m.receiveShadow = true;
    group.add(m);
    m.boundingSphere!.radius += 18; // folga pro relevo (a esfera é calculada no plano)
    const c = m.boundingSphere!.center;
    CULL.push({ mesh: m, x: c.x, z: c.z, r: cullR + m.boundingSphere!.radius });
  }
  return group;
}
const mtx = (x: number, y: number, z: number, s: number, ry: number, sy = s) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, sy, s));

function variants(make: (seed: number) => THREE.BufferGeometry, seeds: number[]) {
  const geos = seeds.map(make);
  const lists: THREE.Matrix4[][] = seeds.map(() => []);
  return {
    add: (m: THREE.Matrix4, r: number) => lists[Math.floor(r * geos.length) % geos.length].push(m),
    build: (g: THREE.Group, mat: THREE.Material, shadow = true, cullR = DRAW.big) => geos.forEach((geo, i) => lists[i].length && g.add(instanced(geo, mat, lists[i], shadow, cullR))),
  };
}

// árvores: tronco/galhos (material normal) + cartões de folha recortada (material com alpha test),
// as duas malhas instanciadas com as mesmas matrizes
function treeVariants(make: (seed: number) => TreeGeo, seeds: number[]) {
  const geos = seeds.map(make);
  const lists: THREE.Matrix4[][] = seeds.map(() => []);
  return {
    add: (m: THREE.Matrix4, r: number) => lists[Math.floor(r * geos.length) % geos.length].push(m),
    build: (g: THREE.Group, mat: THREE.Material, leafMat: THREE.Material) =>
      geos.forEach((geo, i) => {
        if (!lists[i].length) return;
        g.add(instanced(geo.wood, mat, lists[i], true, DRAW.big));
        if (geo.leaves) g.add(instanced(geo.leaves, leafMat, lists[i], true, DRAW.big));
      }),
  };
}

const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0, shadow = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
};

// ------------------------------------------------------------------ chão em blocos
// Cada bloco de 32 m tem a própria textura pintada pixel a pixel; os blocos perto da câmera são
// pintados aos poucos (alguns milissegundos por quadro) e os longe são descartados.
const GCH = 32;
const GN = 512;
interface GroundChunk {
  ix: number;
  iz: number;
  canvas: HTMLCanvasElement;
  img: ImageData;
  row: number;
  mesh: THREE.Mesh | null;
}
class GroundChunks {
  private chunks = new Map<string, GroundChunk>();
  // malha subdividida (1 m) pra acompanhar o relevo
  private plane = new THREE.PlaneGeometry(GCH, GCH, 32, 32).rotateX(-Math.PI / 2);
  private fns = { nearestRoad, water, inWheat, forest, plaza };
  constructor(private group: THREE.Group) {}

  private paint(c: GroundChunk, rows: number) {
    const r1 = Math.min(GN, c.row + rows);
    paintGround(c.img.data, GN, c.ix * GCH, c.iz * GCH, GCH, c.row, r1, this.fns);
    c.row = r1;
    if (c.row >= GN) {
      c.canvas.getContext("2d")!.putImageData(c.img, 0, 0);
      const t = new THREE.CanvasTexture(c.canvas);
      t.magFilter = t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.colorSpace = THREE.SRGBColorSpace;
      applyTexFilter(t);
      PIXEL_TEXTURES.add(t);
      const mat = animeMaterial({ vertexColors: false, ground: true });
      mat.map = t;
      const m = new THREE.Mesh(this.plane, mat);
      m.position.set(c.ix * GCH + GCH / 2, -0.05, c.iz * GCH + GCH / 2);
      m.receiveShadow = true;
      m.frustumCulled = false; // a caixa não conhece o relevo
      this.group.add(m);
      c.mesh = m;
    }
  }

  // pinta o que falta em volta de (fx, fz) gastando no máximo `budgetMs`
  update(fx: number, fz: number, budgetMs: number, radius = 64) {
    const t0 = performance.now();
    const i0 = Math.floor((fx - radius) / GCH), i1 = Math.floor((fx + radius) / GCH);
    const j0 = Math.floor((fz - radius) / GCH), j1 = Math.floor((fz + radius) / GCH);
    const want: [number, number, number][] = [];
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        if (Math.abs(i * GCH + GCH / 2) > MAP_HALF + 40 || Math.abs(j * GCH + GCH / 2) > MAP_HALF + 40) continue;
        want.push([i, j, Math.hypot(i * GCH + GCH / 2 - fx, j * GCH + GCH / 2 - fz)]);
      }
    want.sort((a, b) => a[2] - b[2]);
    for (const [i, j] of want) {
      const k = `${i},${j}`;
      let c = this.chunks.get(k);
      if (!c) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = GN;
        c = { ix: i, iz: j, canvas, img: canvas.getContext("2d")!.createImageData(GN, GN), row: 0, mesh: null };
        this.chunks.set(k, c);
      }
      while (!c.mesh) {
        this.paint(c, 40);
        if (performance.now() - t0 > budgetMs) return;
      }
    }
    // descarta blocos bem longe
    for (const [k, c] of this.chunks) {
      if (Math.hypot(c.ix * GCH + GCH / 2 - fx, c.iz * GCH + GCH / 2 - fz) > radius + 56) {
        if (c.mesh) {
          this.group.remove(c.mesh);
          const m = c.mesh.material as THREE.MeshToonMaterial;
          if (m.map) PIXEL_TEXTURES.delete(m.map);
          m.map?.dispose();
          m.dispose();
        }
        this.chunks.delete(k);
      }
    }
  }
}

// ------------------------------------------------------------------ construção do mundo
export interface WorldBuild {
  torches: Torch[];
  grid: ObstacleGrid;
  spinners: { obj: THREE.Object3D; speed: number }[];
  minimap: HTMLCanvasElement;
  update(dt: number, focus: THREE.Vector3, cam: THREE.Vector3): void;
}

export function buildWorld(scene: THREE.Scene): WorldBuild {
  const rnd = rng(11);
  const g = new THREE.Group();
  scene.add(g);
  const grid = new ObstacleGrid();
  const block = (x: number, z: number, r: number) => grid.add({ x, z, r });
  const spinners: WorldBuild["spinners"] = [];
  const torches: Torch[] = [];
  const mat = animeMaterial({ vertexColors: true });

  // ---- chão: plano de base (enquanto os blocos pintados não chegam) + blocos
  const base = new THREE.Mesh(new THREE.PlaneGeometry(MAP_HALF * 2 + 900, MAP_HALF * 2 + 900, 160, 160).rotateX(-Math.PI / 2), animeMaterial({ vertexColors: false, color: "#739c52", ground: true }));
  base.position.y = -0.45; // bem abaixo dos blocos pintados (a malha grossa não fura o chão nos morros)
  base.receiveShadow = true;
  base.frustumCulled = false;
  g.add(base);
  const ground = new GroundChunks(g);
  ground.update(START.x, START.z, 1e9, 12);

  // ---- água: rio com correnteza e lago parado (shader próprio). Quem bloqueia a água funda é
  // sim/data/vale.ts (pushFromDeepWater); o raso dá pra pisar.
  const waterMesh = buildWater();
  g.add(waterMesh.mesh);

  // ---- ponte de madeira sobre o Rio Manso
  {
    const parts: THREE.BufferGeometry[] = [];
    const L = BRIDGE.halfLen, W = BRIDGE.halfW + 0.2;
    for (let t = -L; t <= L; t += 0.42)
      parts.push(piece(new THREE.BoxGeometry(W * 2, 0.12, 0.38), "#7a5634", { p: [0, 0.03 + (1 - (t / L) ** 2) * 0.25, t], top: "#94704a", seed: Math.round(t * 10) + 50, vary: 0.14 }));
    for (const sx of [-1, 1]) {
      for (let t = -L; t <= L + 0.01; t += L / 3) parts.push(piece(new THREE.BoxGeometry(0.16, 1.1, 0.16), "#5e4129", { p: [sx * W, 0.5 + (1 - (t / L) ** 2) * 0.25, t], top: "#7a5636" }));
      parts.push(piece(new THREE.BoxGeometry(0.1, 0.1, L * 2), "#6a4a2e", { p: [sx * W, 1.13, 0], top: "#8a6440" }));
    }
    g.add(mesh(merge(parts), mat, BRIDGE.x, 0, BRIDGE.z, BRIDGE.ang));
    // os corrimãos seguram quem anda na ponte (senão dava pra pular de lado no rio)
    const ca = Math.cos(BRIDGE.ang), sa = Math.sin(BRIDGE.ang);
    for (const sx of [-1, 1])
      for (let t = -L + 0.3; t <= L - 0.3; t += 0.45) block(BRIDGE.x + ca * sx * (W + 0.15) + sa * t, BRIDGE.z - sa * sx * (W + 0.15) + ca * t, 0.18);
  }

  // ---- muralha de Tresvias (sul): pedra com ameias, torres redondas com telhado e o portão
  // pedra em fiadas pintada (resolução alta) + rachaduras de detalhe por cima
  const stoneMat = animeMaterial({ vertexColors: false, detail: DETAIL.stone });
  stoneMat.map = stoneBlockTexture();
  {
    // muralha e torres mais altas (escala oldschool): só cresce pra cima, a base continua igual
    const wallG = new THREE.Group();
    wallG.scale.set(1, 1.75, 1);
    g.add(wallG);
    const wallParts: THREE.BufferGeometry[] = [];
    const wallH = 3.6, wallD = 1.7, far = MAP_HALF + 14;
    for (const sx of [-1, 1]) {
      const x0 = sx * 3.2, x1 = sx * far;
      wallParts.push(texturedBox(Math.abs(x1 - x0), wallH, wallD, new THREE.Vector3((x0 + x1) / 2, wallH / 2 - 0.05, WALL_Z), 2));
      for (let x = Math.min(x0, x1) + 0.4; x < Math.max(x0, x1) - 0.3; x += 1.0)
        for (const dz of [-wallD / 2 + 0.2, wallD / 2 - 0.2]) wallParts.push(texturedBox(0.55, 0.55, 0.4, new THREE.Vector3(x, wallH + 0.22, WALL_Z + dz), 2));
    }
    wallParts.push(texturedBox(6.4, 1.3, wallD + 0.2, new THREE.Vector3(0, 4.25, WALL_Z), 2));
    for (let x = -2.8; x <= 2.9; x += 1.0) wallParts.push(texturedBox(0.55, 0.55, 0.4, new THREE.Vector3(x, 5.15, WALL_Z - wallD / 2 + 0.1), 2));
    const wallMesh = new THREE.Mesh(merge(wallParts), stoneMat);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    wallG.add(wallMesh);

    const towerMat = animeMaterial({ vertexColors: false, detail: DETAIL.stone });
    towerMat.map = stoneBlockTexture().clone();
    towerMat.map.repeat.set(2.5, 1.6);
    towerMat.map.needsUpdate = true;
    const roofParts: THREE.BufferGeometry[] = [];
    const towerGeo = new THREE.CylinderGeometry(1.6, 1.75, 6.4, 12);
    for (const tx of [-4.6, 4.6, -48, 48, -96, 96, -144, 144]) {
      wallG.add(mesh(towerGeo, towerMat, tx, 3.15, WALL_Z));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        roofParts.push(piece(new THREE.BoxGeometry(0.5, 0.5, 0.4), "#8a8694", { p: [tx + Math.cos(a) * 1.5, 6.55, WALL_Z + Math.sin(a) * 1.5], r: [0, -a, 0], top: "#a29eac" }));
      }
      roofParts.push(piece(new THREE.ConeGeometry(2.0, 2.6, 12), "#3e4a6e", { tex: DETAIL.shingle, p: [tx, 8.0, WALL_Z], top: "#5a6a96", vary: 0.1 }));
      roofParts.push(piece(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), "#3a2a20", { p: [tx, 9.6, WALL_Z] }));
      roofParts.push(piece(new THREE.BoxGeometry(0.6, 0.35, 0.03), "#2f5fd0", { p: [tx + 0.3, 9.95, WALL_Z] }));
      for (const side of [1, -1]) {
        const bz = WALL_Z + side * 1.75;
        roofParts.push(piece(new THREE.BoxGeometry(1.1, 2.2, 0.06), "#2a52b8", { p: [tx, 3.6, bz], top: "#3a6ad8" }));
        roofParts.push(piece(new THREE.BoxGeometry(1.1, 0.12, 0.08), "#e0b23e", { p: [tx, 4.72, bz + side * 0.02] }));
        roofParts.push(piece(new THREE.OctahedronGeometry(0.28, 0), "#f0c84a", { p: [tx, 3.8, bz + side * 0.05], s: [1, 1, 0.3] }));
        roofParts.push(piece(new THREE.ConeGeometry(0.55, 0.5, 4), "#2a52b8", { p: [tx, 2.25, bz], r: [Math.PI, Math.PI / 4, 0], s: [1, 1, 0.12] }));
      }
      block(tx, WALL_Z, 1.8);
    }
    const roofMesh = new THREE.Mesh(merge(roofParts), mat);
    roofMesh.castShadow = true;
    wallG.add(roofMesh);
    const gateMat = animeMaterial({ vertexColors: false, color: "#8a6440", detail: DETAIL.wood });
    wallG.add(new THREE.Mesh(texturedBox(4.6, 3.7, 0.3, new THREE.Vector3(0, 1.8, WALL_Z + 0.3), 4.6), gateMat));

    const flameGeo = new THREE.OctahedronGeometry(0.14, 0);
    const brazier = merge([
      piece(new THREE.CylinderGeometry(0.07, 0.1, 1.5, 6), "#4a3422", { p: [0, 0.75, 0], top: "#6a4a30" }),
      piece(new THREE.CylinderGeometry(0.26, 0.14, 0.22, 8), "#3e3e48", { p: [0, 1.55, 0], top: "#6a6a78" }),
      piece(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 8), "#ff8a2a", { p: [0, 1.64, 0] }),
    ]);
    for (const sx of [-1, 1]) {
      g.add(mesh(brazier, mat, sx * 2.4, -0.05, WALL_Z - 1.7));
      const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: "#ffcf5a" }));
      flame.scale.set(1, 1.6, 1);
      flame.position.set(sx * 2.4, 1.85, WALL_Z - 1.7);
      g.add(flame);
      const light = new THREE.PointLight("#ffb860", 8, 7, 1.6);
      light.position.copy(flame.position).add(new THREE.Vector3(0, 0.2, 0));
      g.add(light);
      torches.push({ light, flame, pos: flame.position.clone(), seed: sx * 3.1 });
    }
  }

  // ---- placas nas encruzilhadas
  const signGeo = merge([
    piece(new THREE.BoxGeometry(0.14, 1.6, 0.14), "#5e4129", { p: [0, 0.8, 0], top: "#7a5636" }),
    piece(new THREE.BoxGeometry(1.2, 0.34, 0.07), "#9a7048", { p: [0.35, 1.4, 0], top: "#b08458" }),
    piece(new THREE.ConeGeometry(0.2, 0.25, 3), "#9a7048", { p: [1.05, 1.4, 0], r: [0, 0, -Math.PI / 2], s: [1, 1, 0.35] }),
    piece(new THREE.BoxGeometry(1.1, 0.3, 0.07), "#8a6440", { p: [-0.3, 1.0, 0.02], top: "#a07850" }),
    piece(new THREE.ConeGeometry(0.18, 0.22, 3), "#8a6440", { p: [-0.95, 1.0, 0.02], r: [0, 0, Math.PI / 2], s: [1, 1, 0.35] }),
  ]);
  const sign = (x: number, z: number, ry: number) => {
    g.add(mesh(signGeo, mat, x, -0.05, z, ry));
    block(x, z, 0.25);
  };
  sign(roadX(138) + 2.6, 138, 0.5);
  sign(roadX(96) + 2.6, 99, -0.3);
  sign(roadX(64) - 2.6, 61, 2.6);
  sign(BRIDGE.x + 3, BRIDGE.z + BRIDGE.halfLen + 1.5, 0.2);
  sign(NORTH_EXIT.x + 3, NORTH_EXIT.z + 6, 0.4);

  // ---- Sítio do Moleiro: casa, moinho, poço, feno e espantalhos
  const plaster = animeMaterial({ vertexColors: false, color: "#e6dcc4", detail: DETAIL.plaster });
  {
    const hx = FARM.x, hz = FARM.z;
    const W = 7, D = 5, H = 3;
    const house = new THREE.Group();
    house.add(mesh(new THREE.BoxGeometry(W, H, D), plaster, 0, H / 2, 0));
    const gable = new THREE.Shape([new THREE.Vector2(-W / 2, 0), new THREE.Vector2(W / 2, 0), new THREE.Vector2(0, 2.2)]);
    house.add(mesh(new THREE.ExtrudeGeometry(gable, { depth: D, bevelEnabled: false }), plaster, 0, H, -D / 2));
    const rp: THREE.BufferGeometry[] = [];
    const ang = Math.atan2(2.2, W / 2);
    const roofLen = Math.hypot(W / 2, 2.2) + 0.7;
    for (const s of [-1, 1]) rp.push(piece(new THREE.BoxGeometry(roofLen, 0.2, D + 1.0), "#8a3a2e", { tex: DETAIL.shingle, p: [s * (W / 4), H + 1.2, 0], r: [0, 0, s * -ang], top: "#b04a36", jitter: 0.02, vary: 0.12 }));
    // enxaimel: vigas escuras nos cantos, no meio e no alto das paredes
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) rp.push(piece(new THREE.BoxGeometry(0.22, H, 0.22), "#4e3422", { p: [sx * (W / 2 - 0.05), H / 2, sz * (D / 2 - 0.05)] }));
    for (const sz of [-1, 1]) {
      rp.push(piece(new THREE.BoxGeometry(W, 0.2, 0.08), "#4e3422", { p: [0, H - 0.1, sz * (D / 2 + 0.02)] }));
      rp.push(piece(new THREE.BoxGeometry(W, 0.16, 0.08), "#4e3422", { p: [0, 1.2, sz * (D / 2 + 0.02)] }));
      for (const x of [-1.6, 1.6]) rp.push(piece(new THREE.BoxGeometry(0.16, H, 0.08), "#4e3422", { p: [x, H / 2, sz * (D / 2 + 0.02)] }));
    }
    rp.push(piece(new THREE.BoxGeometry(1.1, 2.0, 0.1), "#5e4129", { p: [0, 1.0, D / 2 + 0.06], top: "#6e4c30" }));
    for (const x of [-2.5, 2.5]) {
      rp.push(piece(new THREE.BoxGeometry(0.8, 0.7, 0.1), "#ffd88a", { p: [x, 1.9, D / 2 + 0.06] }));
      rp.push(piece(new THREE.BoxGeometry(0.95, 0.12, 0.2), "#5e4129", { p: [x, 1.5, D / 2 + 0.12] }));
      rp.push(piece(new THREE.BoxGeometry(0.85, 0.2, 0.25), "#6a8a3a", { p: [x, 1.4, D / 2 + 0.2], top: "#e85a6a", vary: 0.3 }));
    }
    rp.push(piece(new THREE.BoxGeometry(0.7, 2.4, 0.7), "#7a7480", { p: [W / 2 - 1.2, H + 1.9, -0.8], top: "#9a96a2", jitter: 0.04 }));
    house.add(mesh(merge(rp), mat, 0, 0, 0));
    house.position.set(hx, -0.05, hz);
    house.rotation.y = 0.15;
    house.scale.setScalar(1.5);
    g.add(house);
    block(hx, hz, 4.2);
    block(hx - 3.6, hz, 3.9);
    block(hx + 3.6, hz, 3.9);

    const well = merge([
      piece(new THREE.CylinderGeometry(0.85, 0.9, 0.8, 10), "#8a8694", { p: [0, 0.4, 0], top: "#a29eac", jitter: 0.04 }),
      piece(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 10), "#2a4a5a", { p: [0, 0.78, 0] }),
      piece(new THREE.BoxGeometry(0.12, 1.8, 0.12), "#5e4129", { p: [0.75, 1.3, 0] }),
      piece(new THREE.BoxGeometry(0.12, 1.8, 0.12), "#5e4129", { p: [-0.75, 1.3, 0] }),
      piece(new THREE.ConeGeometry(1.25, 0.8, 4), "#8a3a2e", { tex: DETAIL.shingle, p: [0, 2.55, 0], r: [0, Math.PI / 4, 0], top: "#b04a36" }),
      piece(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 6), "#6a4a2e", { p: [0, 1.75, 0], r: [0, 0, Math.PI / 2] }),
    ]);
    g.add(mesh(well, mat, hx - 7, -0.05, hz + 5));
    block(hx - 7, hz + 5, 1.0);

    // moinho
    const mill = new THREE.Group();
    const pm = animeMaterial({ vertexColors: false, color: "#e2d8c2", detail: DETAIL.plaster });
    mill.add(mesh(new THREE.CylinderGeometry(1.25, 1.75, 5.6, 8), pm, 0, 2.8, 0));
    mill.add(
      mesh(
        merge([
          piece(new THREE.CylinderGeometry(1.8, 1.85, 0.35, 8), "#7a7480", { p: [0, 0.17, 0], top: "#8e8896" }),
          piece(new THREE.CylinderGeometry(1.32, 1.32, 0.18, 8), "#5e4129", { p: [0, 5.6, 0] }),
          piece(new THREE.ConeGeometry(1.75, 2.0, 8), "#8a3a2e", { tex: DETAIL.shingle, p: [0, 6.65, 0], top: "#b04a36", jitter: 0.04, vary: 0.1 }),
          piece(new THREE.BoxGeometry(0.85, 1.4, 0.2), "#5e4129", { p: [0, 0.85, 1.62] }),
          piece(new THREE.BoxGeometry(0.5, 0.55, 0.16), "#3a2a3a", { p: [0, 3.4, 1.42] }),
          piece(new THREE.BoxGeometry(0.5, 0.55, 0.16), "#3a2a3a", { p: [0, 3.4, -1.42] }),
          piece(new THREE.BoxGeometry(0.62, 0.08, 0.22), "#5e4129", { p: [0, 3.1, 1.46] }),
        ]),
        mat,
        0,
        0,
        0,
      ),
    );
    const bladeParts = [piece(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8), "#4a3422", { r: [Math.PI / 2, 0, 0] })];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const c = Math.cos(a), s2 = Math.sin(a);
      bladeParts.push(piece(new THREE.BoxGeometry(0.12, 3.2, 0.08), "#5e4129", { p: [-s2 * 1.6, c * 1.6, 0.05], r: [0, 0, a] }));
      bladeParts.push(piece(new THREE.BoxGeometry(0.62, 2.5, 0.03), "#e8dcc4", { p: [-s2 * 1.9 + c * 0.36, c * 1.9 + s2 * 0.36, 0.08], r: [0, 0, a], top: "#f4ecdc", vary: 0.04 }));
    }
    const blades = mesh(merge(bladeParts), mat, 0, 5.2, 1.5);
    mill.add(blades);
    mill.position.set(MILL.x, -0.05, MILL.z);
    mill.rotation.y = -0.3;
    mill.scale.setScalar(1.6);
    g.add(mill);
    spinners.push({ obj: blades, speed: 0.5 });
    block(MILL.x, MILL.z, 3.0);

    const hay = hayGeo(4);
    for (const [dx, dz, ry] of [[-3, 8, 0.3], [-1.6, 8.8, 1.4], [-2.4, 10, 2.2], [9, -4, 0.9], [10.4, -3.2, 2.0], [5, 12, 0.6]] as const) {
      g.add(mesh(hay, mat, hx + dx, -0.05, hz + dz, ry));
      block(hx + dx, hz + dz, 0.6);
    }
    const crow = scarecrowGeo();
    for (const f of WHEAT_FIELDS) {
      const cx = (f.x0 + f.x1) / 2 + 3, cz = (f.z0 + f.z1) / 2;
      g.add(mesh(crow, mat, cx, -0.05, cz, rnd() * 6));
      block(cx, cz, 0.3);
    }
  }

  // cercas em volta dos trigais (com aberturas onde passa caminho)
  {
    const parts: THREE.BufferGeometry[] = [];
    const fence = (x0: number, z0: number, x1: number, z1: number) => {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(1, Math.round(len / 1.6));
      for (let i = 0; i < n; i++) {
        const ax = x0 + ((x1 - x0) * i) / n, az = z0 + ((z1 - z0) * i) / n;
        const bx = x0 + ((x1 - x0) * (i + 1)) / n, bz = z0 + ((z1 - z0) * (i + 1)) / n;
        if (onRoad((ax + bx) / 2, (az + bz) / 2, 1.2)) continue;
        parts.push(piece(new THREE.BoxGeometry(0.15, 0.9, 0.15), "#6a4a2e", { p: [ax, 0.38, az], r: [(rnd() - 0.5) * 0.1, rnd(), (rnd() - 0.5) * 0.1], top: "#8a6440", seed: i }));
        const ry = Math.atan2(bx - ax, bz - az);
        for (const h of [0.32, 0.62]) parts.push(piece(new THREE.BoxGeometry(0.06, 0.09, len / n), "#7a5634", { p: [(ax + bx) / 2, h, (az + bz) / 2], r: [0, ry, 0], top: "#94704a" }));
      }
    };
    for (const f of WHEAT_FIELDS) {
      const m = 0.6;
      fence(f.x0 - m, f.z0 - m, f.x1 + m, f.z0 - m);
      fence(f.x1 + m, f.z0 - m, f.x1 + m, f.z1 + m);
      fence(f.x1 + m, f.z1 + m, f.x0 - m, f.z1 + m);
      fence(f.x0 - m, f.z1 + m, f.x0 - m, f.z0 - m);
    }
    const fm = new THREE.Mesh(merge(parts), mat);
    fm.castShadow = true;
    g.add(fm);
  }

  // ---- Acampamento do Caçador (oeste): barracas, fogueira, varal de peles
  {
    const parts: THREE.BufferGeometry[] = [];
    const tents: [number, number, number, string][] = [
      [-4, -2, 0.3, "#b8a47a"],
      [3.5, -3, -0.4, "#8a9a6a"],
      [-1, 4.5, 2.6, "#a88a62"],
    ];
    for (const [dx, dz, ry, col] of tents) {
      parts.push(piece(new THREE.ConeGeometry(1.8, 2.3, 4), col, { tex: DETAIL.cloth, p: [dx, 1.12, dz], r: [0, ry + Math.PI / 4, 0], top: "#d8c89a", jitter: 0.05, vary: 0.1 }));
      parts.push(piece(new THREE.ConeGeometry(0.6, 1.4, 3), "#3a2a20", { p: [dx + Math.sin(ry) * 1.05, 0.68, dz + Math.cos(ry) * 1.05], r: [0, ry, 0], s: [1, 1, 0.3] }));
      parts.push(piece(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 4), "#5e4129", { p: [dx, 1.4, dz] }));
      block(CAMP.x + dx, CAMP.z + dz, 1.5);
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      parts.push(piece(new THREE.IcosahedronGeometry(0.2, 0), "#7a7c86", { p: [Math.cos(a) * 0.6, 0.08, Math.sin(a) * 0.6], top: "#a8aab4", jitter: 0.05, seed: i }));
    }
    for (const a of [0.3, 1.9, 3.5]) parts.push(piece(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6), "#4a3020", { p: [0, 0.18, 0], r: [Math.PI / 2 - 0.35, a, 0] }));
    for (const [dx, dz, ry] of [[1.8, 1.2, 0.6], [-1.9, 1.0, -0.5]] as const) parts.push(piece(new THREE.CylinderGeometry(0.22, 0.24, 1.6, 7), "#5e4129", { p: [dx, 0.22, dz], r: [0, ry, Math.PI / 2] }));
    parts.push(piece(new THREE.BoxGeometry(0.1, 1.8, 0.1), "#5e4129", { p: [5, 0.9, 2] }));
    parts.push(piece(new THREE.BoxGeometry(0.1, 1.8, 0.1), "#5e4129", { p: [5, 0.9, 4.4] }));
    parts.push(piece(new THREE.BoxGeometry(0.08, 0.08, 2.6), "#6a4a2e", { p: [5, 1.75, 3.2] }));
    parts.push(piece(new THREE.BoxGeometry(0.05, 1.0, 0.9), "#8a7a6a", { p: [5, 1.2, 2.7], top: "#a89880" }));
    parts.push(piece(new THREE.BoxGeometry(0.05, 0.9, 0.8), "#6a5a4a", { p: [5, 1.25, 3.8], top: "#8a7a62" }));
    parts.push(piece(new THREE.BoxGeometry(0.8, 0.6, 0.6), "#7a5634", { p: [-5, 0.3, 2], top: "#94704a" }));
    g.add(mesh(merge(parts), mat, CAMP.x, -0.05, CAMP.z));
    block(CAMP.x + 5, CAMP.z + 3.2, 0.9);
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: "#ffb84a" }));
    flame.position.set(CAMP.x, 0.45, CAMP.z);
    g.add(flame);
    const light = new THREE.PointLight("#ff9a40", 10, 9, 1.6);
    light.position.set(CAMP.x, 1.1, CAMP.z);
    g.add(light);
    torches.push({ light, flame, pos: flame.position.clone(), seed: 7.7 });
    block(CAMP.x, CAMP.z, 0.8);
  }

  // ---- Pedras Antigas: círculo de menires com musgo e uma ruína de muro
  {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.2;
      const h = 2.6 + ((i * 7) % 5) * 0.35;
      const fallen = i === 3 || i === 7;
      const x = Math.cos(a) * 7.5, z = Math.sin(a) * 7.5;
      parts.push(
        piece(new THREE.BoxGeometry(0.9, h, 0.65, 1, 2, 1), "#7a7c88", {
          p: [x, fallen ? 0.35 : h / 2 - 0.1, z],
          r: fallen ? [Math.PI / 2, a, 0.2] : [0, -a, (i % 3) * 0.05],
          top: "#9a9caa",
          jitter: 0.14,
          moss: "#6c8c44",
          seed: i + 40,
        }),
      );
      block(STONES.x + x, STONES.z + z, fallen ? 0.9 : 0.6);
    }
    parts.push(piece(new THREE.BoxGeometry(2.2, 0.7, 1.4), "#6c6e7a", { p: [0, 0.3, 0], top: "#8e909c", jitter: 0.08, moss: "#6c8c44", seed: 3 }));
    g.add(mesh(merge(parts), mat, STONES.x, -0.05, STONES.z));
    block(STONES.x, STONES.z, 1.2);
    const ruin: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const h = [2.2, 1.4, 2.8, 0.9, 1.8, 1.1][i];
      ruin.push(texturedBox(1.6, h, 0.8, new THREE.Vector3(STONES.x + 12 + i * 1.6, h / 2 - 0.05, STONES.z - 6 + i * 0.3), 2));
      block(STONES.x + 12 + i * 1.6, STONES.z - 6 + i * 0.3, 0.8);
    }
    const rm = new THREE.Mesh(merge(ruin), stoneMat);
    rm.castShadow = true;
    rm.receiveShadow = true;
    g.add(rm);
  }

  // ---- saída norte: paliçada fechada (a Estrada Velha vem numa próxima etapa)
  {
    const parts: THREE.BufferGeometry[] = [];
    for (let x = -14; x <= 14; x += 0.55) {
      const h = 2.6 + Math.sin(x * 3.1) * 0.4;
      parts.push(piece(new THREE.CylinderGeometry(0.24, 0.26, h, 6), "#6a4a2e", { p: [x, h / 2, 0], top: "#8a6440", jitter: 0.03, seed: Math.round(x * 10) }));
      parts.push(piece(new THREE.ConeGeometry(0.25, 0.6, 6), "#a8906a", { p: [x, h + 0.3, 0], seed: Math.round(x * 10) }));
    }
    parts.push(piece(new THREE.BoxGeometry(29, 0.2, 0.15), "#4e3422", { p: [0, 1.0, 0.3] }));
    parts.push(piece(new THREE.BoxGeometry(29, 0.2, 0.15), "#4e3422", { p: [0, 2.0, 0.3] }));
    g.add(mesh(merge(parts), mat, NORTH_EXIT.x, -0.05, NORTH_EXIT.z - 4));
    for (let x = -14; x <= 14; x += 2) block(NORTH_EXIT.x + x, NORTH_EXIT.z - 4, 1.1);
  }

  // ---- objetos de vila e estrada (o que faz o lugar parecer habitado, sem lotar)
  {
    const crate = crateGeo(1), barrel = barrelGeo(2), pile = woodpileGeo(3);
    const at = (geo: THREE.BufferGeometry, x: number, z: number, ry: number, r: number, y = -0.05) => {
      g.add(mesh(geo, mat, x, y, z, ry));
      if (r > 0) block(x, z, r);
    };
    // sítio: carroça, lenha, caixotes e barris encostados na casa
    const hx = FARM.x, hz = FARM.z;
    // (a casa é 1,5× maior: tudo fica encostado do lado de fora dela)
    at(cartGeo(), hx + 10, hz + 7, 0.6, 1.2);
    at(pile, hx - 8.2, hz - 4.6, 0.15, 0.9);
    at(crate, hx + 6.4, hz + 4.8, 0.2, 0.4);
    at(crate, hx + 7.1, hz + 4.4, 0.9, 0.4);
    at(crate, hx + 6.7, hz + 4.6, 0.5, 0, 0.57);
    at(barrel, hx + 5.6, hz + 5.0, 0, 0.35);
    at(barrel, hx - 5.8, hz + 4.9, 0, 0.35);
    at(barrel, MILL.x - 3.9, MILL.z + 2.6, 0, 0.35);
    at(crate, MILL.x - 3.5, MILL.z + 3.6, 0.4, 0.4);
    // perto do portão: barracas de mercador fechadas viram caixotes/barris empilhados
    for (const [x, z, ry, k] of [[-6.5, WALL_Z - 3.2, 0.2, 0], [-7.3, WALL_Z - 2.6, 0.8, 1], [6.8, WALL_Z - 3.0, 0, 1], [7.6, WALL_Z - 3.6, 0.5, 0], [-6.9, WALL_Z - 4.2, 0, 2]] as const)
      at(k === 0 ? crate : k === 1 ? barrel : pile, x, z, ry, k === 2 ? 0.9 : 0.4);
    // acampamento: lenha e caixote
    at(pile, CAMP.x - 6, CAMP.z - 3, 1.2, 0.9);
    at(crate, CAMP.x + 2.5, CAMP.z + 5.5, 0.3, 0.4);
    // oratórios na beira da estrada
    const shrine = shrineGeo();
    for (const z of [118, 40, -70, -120]) {
      const x = roadX(z) + (z % 2 ? -3 : 3);
      at(shrine, x, z, z % 2 ? 1.4 : -1.4, 0.5);
    }
  }

  // lampiões ao longo da estrada perto da cidade (com luzinha que tremula)
  {
    const lamp = lampPostGeo();
    const flameGeo = new THREE.BoxGeometry(0.12, 0.14, 0.12);
    const flameMat = new THREE.MeshBasicMaterial({ color: "#ffd88a" });
    for (const z of [154, 140, 126, 112]) {
      const side = z % 28 === 0 ? 1 : -1;
      const x = roadX(z) + side * 2.5;
      const ry = side > 0 ? Math.PI : 0;
      g.add(mesh(lamp, mat, x, -0.05, z, ry));
      block(x, z, 0.25);
      const fx = x + Math.cos(ry) * 0.5, fz = z - Math.sin(ry) * 0.5;
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(fx, 2.08, fz);
      g.add(flame);
      const light = new THREE.PointLight("#ffc070", 3, 6, 1.6);
      light.position.set(fx, 2.0, fz);
      g.add(light);
      torches.push({ light, flame, pos: flame.position.clone(), seed: z * 0.37 });
    }
  }

  // ---- Lago Espelho: píer de madeira com um barco, juncos e nenúfares
  {
    const { x: px, z: pz, fx, fz, ry, len } = PIER;
    const parts: THREE.BufferGeometry[] = [];
    for (let t = -1.5; t < len; t += 0.4)
      parts.push(piece(new THREE.BoxGeometry(1.6, 0.1, 0.36), "#7a5634", { p: [0, 0.08, t], top: "#94704a", seed: Math.round(t * 10) + 300, vary: 0.16 }));
    for (let t = 0; t < len; t += 2) for (const sx of [-0.75, 0.75]) parts.push(piece(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 6), "#4e3422", { p: [sx, -0.2, t + 0.2], top: "#6a4a30" }));
    g.add(mesh(merge(parts), mat, px, -0.05, pz, ry));
    // o píer é chão firme: blocos nas laterais seguram quem anda nele
    for (let t = 0.5; t < len; t += 0.5) for (const sx of [-1, 1]) block(px + fx * t + fz * sx * 1.05, pz + fz * t - fx * sx * 1.05, 0.2);
    block(px + fx * (len + 0.3), pz + fz * (len + 0.3), 0.6);
    g.add(mesh(boatGeo(), mat, px + fx * (len - 1.5) + fz * 2.5, -0.28, pz + fz * (len - 1.5) - fx * 2.5, ry + 0.15));
  }
  const reeds = variants(reedGeo, [1, 2, 3]);
  const lilies = variants(lilyGeo, [2, 3, 4]);
  const wetRocks = variants(rockGeo, [6, 9]);
  for (let i = 0; i < 9000; i++) {
    const x = -MAP_HALF + rnd() * (MAP_HALF * 2), z = -30 + rnd() * 110;
    const w = waterAt(x, z);
    if (w.inside < -1.2 || onRoad(x, z, 1.5) || Math.abs(z - BRIDGE.z) < BRIDGE.halfLen + 2 && Math.abs(x - BRIDGE.x) < 4) continue;
    if (onPier(x, z, 0.5)) continue;
    if (w.inside < 0.6 && rnd() < 0.35) reeds.add(mtx(x, -0.06, z, 0.8 + rnd() * 0.5, rnd() * 6.28), rnd());
    else if (w.kind === "lake" && w.inside > 2.5 && rnd() < 0.08) lilies.add(mtx(x, 0.0, z, 0.9 + rnd() * 0.5, rnd() * 6.28), rnd());
    else if (w.kind === "river" && w.inside > 0.3 && w.inside < SHALLOW && rnd() < 0.02 && grid.free(x, z, 0.3, 0.6)) {
      wetRocks.add(mtx(x, -0.18, z, 0.45 + rnd() * 0.3, rnd() * 6.28, 0.6), rnd());
      block(x, z, 0.3);
    }
  }
  reeds.build(g, mat, false, DRAW.small);
  lilies.build(g, mat, false, DRAW.mid);
  wetRocks.build(g, mat);

  // ---- vegetação espalhada pelo vale
  const clear = (x: number, z: number, pad: number) => {
    if (onRoad(x, z, pad) || inWheat(x, z) || plaza(x, z) > 0) return false;
    const w = water(x, z);
    if (w.depth > 0 || w.bank > 0.2) return false;
    if (Math.hypot(x - START.x, z - START.z) < 8) return false;
    if (z > WALL_Z - 3) return false;
    return true;
  };
  const inClearing = (x: number, z: number) =>
    SPAWN_ZONES.some((zn) => Math.hypot(x - zn.x, z - zn.z) < zn.radius * 0.75) ||
    Math.hypot(x - STONES.x, z - STONES.z) < 11 ||
    Math.hypot(x - CAMP.x, z - CAMP.z) < 10 ||
    Math.hypot(x - FARM.x, z - FARM.z) < 14 ||
    Math.hypot(x - MILL.x, z - MILL.z) < 6;

  const pines = treeVariants(pineGeo, [3, 8, 21]);
  // centena da semente = paleta da copa (0 verde, 1 verde-amarelo, 2 dourado, 3 laranja, 4 verde, 5 vermelho)
  const oaks = treeVariants(oakGeo, [5, 12, 30, 104, 113, 207, 220, 309, 411, 515]);
  const birches = treeVariants(birchGeo, [7, 19, 207]);
  const leafMat = animeMaterial({ vertexColors: true, sway: true });
  leafMat.map = leafTexture();
  leafMat.alphaTest = 0.45;
  for (let i = 0; i < 16000; i++) {
    const x = (rnd() - 0.5) * (MAP_HALF * 2 + 24), z = -MAP_HALF - 12 + rnd() * (WALL_Z - 6 + MAP_HALF + 12);
    const f = forest(x, z);
    // campo aberto quase sem árvore (uma ou outra solta); a mata fica nas bordas e nos bosques
    if (rnd() > (f < 0.3 ? 0.0022 : f * 0.6)) continue;
    if (!clear(x, z, 3.5) || inClearing(x, z)) continue;
    // escala "oldschool" (Metin/Priston/WoW): árvore bem mais alta que o personagem (8–15 m),
    // tronco grosso e copa larga, mais espaçadas entre si
    const q = rnd();
    const kind = f > 0.55 ? (q < 0.6 ? 0 : q < 0.85 ? 1 : 2) : q < 0.15 ? 0 : q < 0.7 ? 1 : 2;
    const s = kind === 0 ? 2.6 + rnd() * 1.0 : kind === 1 ? 2.3 + rnd() * 0.8 : 2.2 + rnd() * 0.7;
    const r = (kind === 1 ? 0.3 : kind === 0 ? 0.24 : 0.18) * s;
    const pad = (kind === 1 ? 1.6 : kind === 0 ? 1.05 : 0.95) * s;
    if (!grid.free(x, z, r, pad)) continue;
    (kind === 0 ? pines : kind === 1 ? oaks : birches).add(mtx(x, -0.05, z, s, rnd() * 6.28), rnd());
    block(x, z, r);
  }
  pines.build(g, mat, leafMat);
  oaks.build(g, mat, leafMat);
  birches.build(g, mat, leafMat);

  const rocks = variants(rockGeo, [3, 4, 5, 15, 26, 27]);
  for (let i = 0; i < 170; i++) {
    const x = (rnd() - 0.5) * MAP_HALF * 1.95, z = (rnd() - 0.5) * MAP_HALF * 1.95;
    if (!clear(x, z, 1.5)) continue;
    // pedras de vários tamanhos, com alguns matacões grandes
    const s = rnd() < 0.12 ? 2.6 + rnd() * 1.6 : 0.8 + rnd() * 1.4;
    if (!grid.free(x, z, 0.6 * s, 0.8)) continue;
    rocks.add(mtx(x, -0.05, z, s, rnd() * 6.28), rnd());
    block(x, z, 0.6 * s);
  }
  rocks.build(g, mat);

  const bushes = variants(bushGeo, [1, 2, 3]);
  const berries = variants(berryBushGeo, [1, 2]);
  const ferns = variants(fernGeo, [1, 2, 3]);
  const stumps: THREE.Matrix4[] = [], logs: THREE.Matrix4[] = [], shrooms: THREE.Matrix4[] = [];
  for (let i = 0; i < 2600; i++) {
    const x = (rnd() - 0.5) * MAP_HALF * 1.98, z = (rnd() - 0.5) * MAP_HALF * 1.98;
    if (!clear(x, z, 1.2)) continue;
    const f = forest(x, z);
    // no campo aberto sobra pouca coisa: o grosso dos arbustos fica na beira da mata
    if (f < 0.25 && rnd() < 0.7) continue;
    const q = rnd();
    if (q < 0.55) {
      if (f > 0.35 && rnd() < 0.6) ferns.add(mtx(x, -0.05, z, 1.2 + rnd() * 0.8, rnd() * 6.28), rnd());
      else if (rnd() < 0.18) berries.add(mtx(x, -0.05, z, 1.1 + rnd() * 0.5, rnd() * 6.28), rnd());
      else bushes.add(mtx(x, -0.05, z, 1.0 + rnd() * 0.8, rnd() * 6.28), rnd());
    }
    else if (q < 0.65 && grid.free(x, z, 0.35, 0.5)) {
      stumps.push(mtx(x, -0.05, z, 0.8 + rnd() * 0.5, rnd() * 6.28));
      block(x, z, 0.35);
    } else if (q < 0.72 && grid.free(x, z, 0.5, 0.5)) {
      logs.push(mtx(x, -0.05, z, 0.8 + rnd() * 0.4, rnd() * 6.28));
      block(x, z, 0.5);
    } else if (f > 0.4) shrooms.push(mtx(x, -0.03, z, 0.9 + rnd() * 0.6, rnd() * 6.28));
  }
  bushes.build(g, mat, false, DRAW.mid);
  berries.build(g, mat, false, DRAW.mid);
  ferns.build(g, mat, false, DRAW.mid);
  g.add(instanced(stumpGeo(1), mat, stumps, true, DRAW.mid), instanced(logGeo(2), mat, logs, true, DRAW.mid), instanced(mushroomGeo(3), mat, shrooms, false, DRAW.small));

  const tufts = variants(tuftGeo, [1, 2]);
  const flowers = variants(flowerGeo, [1, 2, 3]);
  for (let i = 0; i < 9000; i++) {
    const x = (rnd() - 0.5) * (MAP_HALF * 2 + 16), z = -MAP_HALF - 8 + rnd() * (WALL_Z - 1 + MAP_HALF + 8);
    if (onRoad(x, z, 0.3) || inWheat(x, z) || plaza(x, z) > 0.2 || water(x, z).depth > 0) continue;
    if (rnd() < 0.16 && forest(x, z) < 0.5) flowers.add(mtx(x, -0.04, z, 0.9 + rnd() * 0.5, rnd() * 6.28), rnd());
    else tufts.add(mtx(x, -0.04, z, 0.8 + rnd() * 0.7, rnd() * 6.28), rnd());
  }
  tufts.build(g, mat, false, DRAW.small);
  flowers.build(g, mat, false, DRAW.small);

  const wheat = variants(wheatGeo, [1, 2]);
  for (const f of WHEAT_FIELDS)
    for (let z = f.z0 + 0.35; z < f.z1; z += 0.7)
      for (let x = f.x0 + 0.3; x < f.x1; x += 0.5) {
        if (!inWheat(x, z) || rnd() < 0.08) continue;
        wheat.add(mtx(x + (rnd() - 0.5) * 0.2, -0.05, z + (rnd() - 0.5) * 0.12, 0.85 + rnd() * 0.35, rnd() * 6.28, 0.8 + rnd() * 0.45), rnd());
      }
  wheat.build(g, mat, false, DRAW.mid);

  // ---- minimapa: 1 pixel por metro, mesmas regras do chão
  const minimap = document.createElement("canvas");
  {
    const S = MAP_HALF * 2;
    minimap.width = minimap.height = S;
    const ctx = minimap.getContext("2d")!;
    const img = ctx.createImageData(S, S);
    for (let py = 0; py < S; py++)
      for (let px = 0; px < S; px++) {
        const x = px - MAP_HALF + 0.5, z = py - MAP_HALF + 0.5;
        let c: [number, number, number];
        const w = water(x, z);
        if (w.depth > 0) c = onRoad(x, z) && Math.abs(z - BRIDGE.z) < BRIDGE.halfLen ? [150, 110, 70] : [58, 112, 150];
        else if (onRoad(x, z, 0.6)) c = [176, 146, 104];
        else if (w.bank > 0.3) c = [176, 162, 120];
        else if (inWheat(x, z)) c = [200, 168, 84];
        else if (z > WALL_Z - 1.5) c = [130, 126, 140];
        else {
          const f = forest(x, z);
          c = [Math.round(84 - f * 40), Math.round(136 - f * 50), Math.round(62 - f * 22)];
        }
        const i = (py * S + px) * 4;
        img.data[i] = c[0];
        img.data[i + 1] = c[1];
        img.data[i + 2] = c[2];
        img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    ctx.fillStyle = "#b04a36";
    ctx.fillRect(FARM.x + MAP_HALF - 3, FARM.z + MAP_HALF - 2, 6, 4);
    ctx.fillRect(MILL.x + MAP_HALF - 2, MILL.z + MAP_HALF - 2, 4, 4);
    ctx.fillStyle = "#e8d8a8";
    ctx.fillRect(CAMP.x + MAP_HALF - 3, CAMP.z + MAP_HALF - 3, 6, 6);
    ctx.fillStyle = "#c8c8d4";
    ctx.beginPath();
    ctx.arc(STONES.x + MAP_HALF, STONES.z + MAP_HALF, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  let t = 0;
  let cullTick = 0;
  return {
    torches,
    grid,
    spinners,
    minimap,
    update(dt, focus, cam) {
      // distância de desenho (a cada poucos quadros)
      if ((cullTick = (cullTick + 1) % 6) === 0)
        for (const c of CULL) c.mesh.visible = Math.hypot(c.x - cam.x, c.z - cam.z) < c.r;
      t += dt;
      waterMesh.update(t);
      // nos primeiros segundos pinta mais rápido (o chão em volta do início)
      ground.update(focus.x, focus.z, t < 3 ? 40 : 6, 80);
    },
  };
}
