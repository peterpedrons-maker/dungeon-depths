import * as THREE from "three";
import { animeMaterial } from "./materials";
import {
  birchGeo, bushGeo, flowerGeo, hayGeo, logGeo, merge, mushroomGeo, oakGeo, paintGround, piece, pineGeo, plankTexture,
  plasterTexture, rockGeo, rng, scarecrowGeo, stoneTexture, stumpGeo, texturedBox, tuftGeo, waterTexture, wheatGeo,
} from "./props";
import { ObstacleGrid, type Obstacle } from "../sim/collision";
import {
  BRIDGE, CAMP, FARM, LAKE, MAP_HALF, MILL, NORTH_EXIT, PLAYER_START as START, SPAWN_ZONES, STONES, WALL_Z, WHEAT_FIELDS,
  forest, inWheat, lakeR, nearestRoad, onRoad, plaza, riverW, riverZ, roadX, water,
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
function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[], shadow = true) {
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
    build: (g: THREE.Group, mat: THREE.Material, shadow = true) => geos.forEach((geo, i) => lists[i].length && g.add(instanced(geo, mat, lists[i], shadow))),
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
  private plane = new THREE.PlaneGeometry(GCH, GCH).rotateX(-Math.PI / 2);
  private fns = { nearestRoad, water, inWheat, forest, plaza };
  constructor(private group: THREE.Group) {}

  private paint(c: GroundChunk, rows: number) {
    const r1 = Math.min(GN, c.row + rows);
    paintGround(c.img.data, GN, c.ix * GCH, c.iz * GCH, GCH, c.row, r1, this.fns);
    c.row = r1;
    if (c.row >= GN) {
      c.canvas.getContext("2d")!.putImageData(c.img, 0, 0);
      const t = new THREE.CanvasTexture(c.canvas);
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.colorSpace = THREE.SRGBColorSpace;
      const mat = animeMaterial({ vertexColors: false });
      mat.map = t;
      const m = new THREE.Mesh(this.plane, mat);
      m.position.set(c.ix * GCH + GCH / 2, -0.05, c.iz * GCH + GCH / 2);
      m.receiveShadow = true;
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
  update(dt: number, focus: THREE.Vector3): void;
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
  const base = new THREE.Mesh(new THREE.PlaneGeometry(MAP_HALF * 2 + 120, MAP_HALF * 2 + 120).rotateX(-Math.PI / 2), animeMaterial({ vertexColors: false, color: "#4f8239" }));
  base.position.y = -0.08;
  base.receiveShadow = true;
  g.add(base);
  const ground = new GroundChunks(g);
  ground.update(START.x, START.z, 1e9, 12);

  // ---- água: rio e lago (malhas com textura que desliza)
  const wtex = waterTexture();
  const wmat = animeMaterial({ vertexColors: false });
  wmat.map = wtex;
  wmat.transparent = true;
  wmat.opacity = 0.9;
  {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const xs: number[] = [];
    for (let x = -MAP_HALF - 14; x < LAKE.x - 2; x += 1.5) xs.push(x);
    xs.forEach((x, i) => {
      const zc = riverZ(x), w = riverW(x) + 0.15;
      pos.push(x, -0.02, zc - w, x, -0.02, zc + w);
      uv.push(x / 5, (zc - w) / 5, x / 5, (zc + w) / 5);
      if (i > 0) {
        const a = (i - 1) * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    });
    // lago: leque de triângulos com borda irregular
    const c0 = pos.length / 3;
    pos.push(LAKE.x, -0.02, LAKE.z);
    uv.push(LAKE.x / 5, LAKE.z / 5);
    const SEG = 64;
    for (let s = 0; s <= SEG; s++) {
      const a = (s / SEG) * Math.PI * 2;
      const r = lakeR(a) + 0.2;
      const x = LAKE.x + Math.cos(a) * r, z = LAKE.z + Math.sin(a) * r;
      pos.push(x, -0.02, z);
      uv.push(x / 5, z / 5);
      if (s > 0) idx.push(c0, c0 + s + 1, c0 + s);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // normais pra cima (a ordem dos triângulos pode variar)
    const n = geo.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    const wm = new THREE.Mesh(geo, wmat);
    wm.receiveShadow = true;
    g.add(wm);
  }
  // a água bloqueia: círculos ao longo do rio (menos na ponte) e enchendo o lago
  for (let x = -MAP_HALF - 10; x < LAKE.x - 4; x += 1.2) {
    const dxb = Math.abs(x - BRIDGE.x);
    let r = riverW(x) - 0.35;
    if (dxb < BRIDGE.halfW + r + 0.4) r = Math.min(r, dxb - BRIDGE.halfW - 0.4);
    if (r > 0.45) block(x, riverZ(x), r);
  }
  block(LAKE.x, LAKE.z, LAKE.r - 3.6);
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 14) {
    const r = lakeR(a) - 2.2;
    block(LAKE.x + Math.cos(a) * r, LAKE.z + Math.sin(a) * r, 2.0);
  }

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
  }

  // ---- muralha de Tresvias (sul): pedra com ameias, torres redondas com telhado e o portão
  const stoneMat = animeMaterial({ vertexColors: false });
  stoneMat.map = stoneTexture();
  {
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
    g.add(wallMesh);

    const towerMat = animeMaterial({ vertexColors: false });
    towerMat.map = stoneTexture().clone();
    towerMat.map.repeat.set(5, 3.2);
    towerMat.map.needsUpdate = true;
    const roofParts: THREE.BufferGeometry[] = [];
    const towerGeo = new THREE.CylinderGeometry(1.6, 1.75, 6.4, 12);
    for (const tx of [-4.6, 4.6, -48, 48, -96, 96, -144, 144]) {
      g.add(mesh(towerGeo, towerMat, tx, 3.15, WALL_Z));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        roofParts.push(piece(new THREE.BoxGeometry(0.5, 0.5, 0.4), "#8a8694", { p: [tx + Math.cos(a) * 1.5, 6.55, WALL_Z + Math.sin(a) * 1.5], r: [0, -a, 0], top: "#a29eac" }));
      }
      roofParts.push(piece(new THREE.ConeGeometry(2.0, 2.6, 12), "#3e4a6e", { p: [tx, 8.0, WALL_Z], top: "#5a6a96", vary: 0.1 }));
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
    g.add(roofMesh);
    const gateMat = animeMaterial({ vertexColors: false });
    gateMat.map = plankTexture();
    g.add(new THREE.Mesh(texturedBox(4.6, 3.7, 0.3, new THREE.Vector3(0, 1.8, WALL_Z + 0.3), 4.6), gateMat));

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
  const plaster = animeMaterial({ vertexColors: false });
  plaster.map = plasterTexture();
  plaster.map.repeat.set(3, 2);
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
    for (const s of [-1, 1]) rp.push(piece(new THREE.BoxGeometry(roofLen, 0.2, D + 1.0), "#8a3a2e", { p: [s * (W / 4), H + 1.2, 0], r: [0, 0, s * -ang], top: "#b04a36", jitter: 0.02, vary: 0.12 }));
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
    g.add(house);
    block(hx, hz, 2.8);
    block(hx - 2.4, hz, 2.6);
    block(hx + 2.4, hz, 2.6);

    const well = merge([
      piece(new THREE.CylinderGeometry(0.85, 0.9, 0.8, 10), "#8a8694", { p: [0, 0.4, 0], top: "#a29eac", jitter: 0.04 }),
      piece(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 10), "#2a4a5a", { p: [0, 0.78, 0] }),
      piece(new THREE.BoxGeometry(0.12, 1.8, 0.12), "#5e4129", { p: [0.75, 1.3, 0] }),
      piece(new THREE.BoxGeometry(0.12, 1.8, 0.12), "#5e4129", { p: [-0.75, 1.3, 0] }),
      piece(new THREE.ConeGeometry(1.25, 0.8, 4), "#8a3a2e", { p: [0, 2.55, 0], r: [0, Math.PI / 4, 0], top: "#b04a36" }),
      piece(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 6), "#6a4a2e", { p: [0, 1.75, 0], r: [0, 0, Math.PI / 2] }),
    ]);
    g.add(mesh(well, mat, hx - 7, -0.05, hz + 5));
    block(hx - 7, hz + 5, 1.0);

    // moinho
    const mill = new THREE.Group();
    const pm = animeMaterial({ vertexColors: false });
    pm.map = plasterTexture();
    pm.map.repeat.set(4, 3);
    mill.add(mesh(new THREE.CylinderGeometry(1.25, 1.75, 5.6, 8), pm, 0, 2.8, 0));
    mill.add(
      mesh(
        merge([
          piece(new THREE.CylinderGeometry(1.8, 1.85, 0.35, 8), "#7a7480", { p: [0, 0.17, 0], top: "#8e8896" }),
          piece(new THREE.CylinderGeometry(1.32, 1.32, 0.18, 8), "#5e4129", { p: [0, 5.6, 0] }),
          piece(new THREE.ConeGeometry(1.75, 2.0, 8), "#8a3a2e", { p: [0, 6.65, 0], top: "#b04a36", jitter: 0.04, vary: 0.1 }),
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
    g.add(mill);
    spinners.push({ obj: blades, speed: 0.5 });
    block(MILL.x, MILL.z, 1.9);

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
      parts.push(piece(new THREE.ConeGeometry(1.8, 2.3, 4), col, { p: [dx, 1.12, dz], r: [0, ry + Math.PI / 4, 0], top: "#d8c89a", jitter: 0.05, vary: 0.1 }));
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

  const pines = variants(pineGeo, [3, 8, 21]);
  const oaks = variants(oakGeo, [5, 12, 30]);
  const birches = variants(birchGeo, [7, 19]);
  for (let i = 0; i < 16000; i++) {
    const x = (rnd() - 0.5) * (MAP_HALF * 2 + 24), z = -MAP_HALF - 12 + rnd() * (WALL_Z - 6 + MAP_HALF + 12);
    const f = forest(x, z);
    if (rnd() > f * 0.55 + 0.006) continue;
    if (!clear(x, z, 2.2) || inClearing(x, z)) continue;
    const s = 0.85 + rnd() * 0.5;
    const q = rnd();
    const kind = f > 0.55 ? (q < 0.6 ? 0 : q < 0.85 ? 1 : 2) : q < 0.15 ? 0 : q < 0.7 ? 1 : 2;
    const r = (kind === 1 ? 0.45 : 0.32) * s;
    if (!grid.free(x, z, r, kind === 1 ? 1.3 : 0.9)) continue;
    (kind === 0 ? pines : kind === 1 ? oaks : birches).add(mtx(x, -0.05, z, s, rnd() * 6.28), rnd());
    block(x, z, r);
  }
  pines.build(g, mat);
  oaks.build(g, mat);
  birches.build(g, mat);

  const rocks = variants(rockGeo, [4, 15, 27]);
  for (let i = 0; i < 420; i++) {
    const x = (rnd() - 0.5) * MAP_HALF * 1.95, z = (rnd() - 0.5) * MAP_HALF * 1.95;
    if (!clear(x, z, 1.5)) continue;
    const s = 0.6 + rnd() * 1.1;
    if (!grid.free(x, z, 0.6 * s, 0.8)) continue;
    rocks.add(mtx(x, -0.05, z, s, rnd() * 6.28), rnd());
    block(x, z, 0.6 * s);
  }
  rocks.build(g, mat);

  const bushes = variants(bushGeo, [1, 2, 3]);
  const stumps: THREE.Matrix4[] = [], logs: THREE.Matrix4[] = [], shrooms: THREE.Matrix4[] = [];
  for (let i = 0; i < 1600; i++) {
    const x = (rnd() - 0.5) * MAP_HALF * 1.98, z = (rnd() - 0.5) * MAP_HALF * 1.98;
    if (!clear(x, z, 1.2)) continue;
    const f = forest(x, z);
    const q = rnd();
    if (q < 0.55) bushes.add(mtx(x, -0.05, z, 0.7 + rnd() * 0.6, rnd() * 6.28), rnd());
    else if (q < 0.65 && grid.free(x, z, 0.35, 0.5)) {
      stumps.push(mtx(x, -0.05, z, 0.8 + rnd() * 0.5, rnd() * 6.28));
      block(x, z, 0.35);
    } else if (q < 0.72 && grid.free(x, z, 0.5, 0.5)) {
      logs.push(mtx(x, -0.05, z, 0.8 + rnd() * 0.4, rnd() * 6.28));
      block(x, z, 0.5);
    } else if (f > 0.3 || q < 0.8) shrooms.push(mtx(x, -0.03, z, 0.9 + rnd() * 0.6, rnd() * 6.28));
  }
  bushes.build(g, mat, false);
  g.add(instanced(stumpGeo(1), mat, stumps), instanced(logGeo(2), mat, logs), instanced(mushroomGeo(3), mat, shrooms, false));

  const tufts = variants(tuftGeo, [1, 2]);
  const flowers = variants(flowerGeo, [1, 2, 3]);
  for (let i = 0; i < 30000; i++) {
    const x = (rnd() - 0.5) * (MAP_HALF * 2 + 16), z = -MAP_HALF - 8 + rnd() * (WALL_Z - 1 + MAP_HALF + 8);
    if (onRoad(x, z, 0.3) || inWheat(x, z) || plaza(x, z) > 0.2 || water(x, z).depth > 0) continue;
    if (rnd() < 0.16 && forest(x, z) < 0.5) flowers.add(mtx(x, -0.04, z, 0.9 + rnd() * 0.5, rnd() * 6.28), rnd());
    else tufts.add(mtx(x, -0.04, z, 0.8 + rnd() * 0.7, rnd() * 6.28), rnd());
  }
  tufts.build(g, mat, false);
  flowers.build(g, mat, false);

  const wheat = variants(wheatGeo, [1, 2]);
  for (const f of WHEAT_FIELDS)
    for (let z = f.z0 + 0.35; z < f.z1; z += 0.7)
      for (let x = f.x0 + 0.3; x < f.x1; x += 0.5) {
        if (!inWheat(x, z) || rnd() < 0.08) continue;
        wheat.add(mtx(x + (rnd() - 0.5) * 0.2, -0.05, z + (rnd() - 0.5) * 0.12, 0.85 + rnd() * 0.35, rnd() * 6.28, 0.8 + rnd() * 0.45), rnd());
      }
  wheat.build(g, mat, false);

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
  return {
    torches,
    grid,
    spinners,
    minimap,
    update(dt, focus) {
      t += dt;
      wtex.offset.set(t * 0.06, Math.sin(t * 0.7) * 0.02);
      // nos primeiros segundos pinta mais rápido (o chão em volta do início)
      ground.update(focus.x, focus.z, t < 3 ? 40 : 6);
    },
  };
}
