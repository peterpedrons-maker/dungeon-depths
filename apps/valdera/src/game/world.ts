import * as THREE from "three";
import { toon, animeMaterial } from "./materials";
import { cone, ell, sculpt, type Prim } from "./sculpt";

// Vale do Trigal (níveis 1–15): campo aberto com a estrada que sai do portão de Tresvias
// (sul), o trigal (leste), a orla da floresta dos lobos (oeste) e o bosque dos ursos (norte).

export const WORLD_HALF = 44;
export const PLAYER_START = new THREE.Vector3(0, 0, 34);

export interface Torch {
  light: THREE.PointLight;
  flame: THREE.Mesh;
  pos: THREE.Vector3;
  seed: number;
}
export interface Obstacle {
  x: number;
  z: number;
  r: number;
}
export interface SpawnZone {
  monster: string;
  x: number;
  z: number;
  radius: number;
  groups: number; // quantos grupos
  groupSize: [number, number];
  respawn: number; // segundos
}

export const SPAWN_ZONES: SpawnZone[] = [
  { monster: "lobo", x: -20, z: 14, radius: 9, groups: 4, groupSize: [2, 3], respawn: 28 },
  { monster: "lobo", x: -10, z: 24, radius: 6, groups: 2, groupSize: [1, 2], respawn: 24 },
  { monster: "javali", x: 20, z: 6, radius: 11, groups: 7, groupSize: [1, 1], respawn: 30 },
  { monster: "javali", x: 12, z: -12, radius: 7, groups: 3, groupSize: [1, 1], respawn: 30 },
  { monster: "urso", x: -6, z: -30, radius: 10, groups: 5, groupSize: [1, 1], respawn: 45 },
];

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// estrada serpenteando do portão (sul) até o bosque (norte)
export const roadX = (z: number) => Math.sin(z / 11) * 5 + Math.sin(z / 4.3) * 0.8;
function distToRoad(x: number, z: number) {
  return Math.abs(x - roadX(z));
}
const inWheat = (x: number, z: number) => x > 9 && x < 34 && z > -4 && z < 20 && !(x > 17 && x < 20);

// ------------------------------------------------------------------ modelos de cenário
function pineGeo() {
  const p: Prim[] = [cone([0, 0, 0], [0, 1.0, 0], 0.16, 0.12, "#5a3d28", 0.02)];
  const greens = ["#2f5a3a", "#3a6a42", "#2a4f34"];
  for (let i = 0; i < 4; i++) p.push(cone([0, 0.7 + i * 0.75, 0], [0, 1.9 + i * 0.75, 0], 1.25 - i * 0.24, 0.05, greens[i % 3], 0.12, { sz: 1 }));
  return sculpt(p, 0.15);
}
function oakGeo() {
  const p: Prim[] = [
    cone([0, 0, 0], [0, 1.6, 0], 0.26, 0.18, "#5e4129", 0.06),
    cone([0, 1.3, 0], [0.6, 2.2, 0.1], 0.14, 0.08, "#5e4129", 0.05),
    ell([0, 2.6, 0], [1.4, 1.0, 1.3], "#4c7a3c", 0.3),
    ell([0.8, 2.3, 0.4], [0.9, 0.75, 0.8], "#5a8a44", 0.3),
    ell([-0.7, 2.4, -0.3], [0.9, 0.8, 0.9], "#44703a", 0.3),
    ell([0.1, 3.2, -0.2], [0.8, 0.6, 0.8], "#5f9248", 0.3),
  ];
  return sculpt(p, 0.17);
}
function rockGeo(seed: number) {
  const r = rand(seed);
  const p: Prim[] = [];
  for (let i = 0; i < 4; i++) p.push(ell([(r() - 0.5) * 0.8, 0.2 + r() * 0.3, (r() - 0.5) * 0.8], [0.5 + r() * 0.4, 0.35 + r() * 0.3, 0.45 + r() * 0.35], i % 2 ? "#8a8a92" : "#7a7c86", 0.15));
  return sculpt(p, 0.12);
}
function bushGeo() {
  return sculpt([ell([0, 0.35, 0], [0.7, 0.45, 0.6], "#4f7d3c", 0.2), ell([0.4, 0.3, 0.2], [0.5, 0.35, 0.45], "#5c8d45", 0.2), ell([-0.35, 0.3, -0.1], [0.45, 0.32, 0.45], "#46723a", 0.2)], 0.13);
}

// Instâncias divididas em blocos de CHUNK metros: cada bloco tem a própria esfera envolvente,
// então o que está fora da câmera (e da sombra) nem é desenhado.
const CHUNK = 12;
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
const mtx = (x: number, y: number, z: number, s: number, ry: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s));

export function buildWorld(scene: THREE.Scene): { torches: Torch[]; obstacles: Obstacle[] } {
  const rnd = rand(11);
  const g = new THREE.Group();
  scene.add(g);
  const obstacles: Obstacle[] = [];

  // ---- chão: grama com manchas, estrada de terra e o trigal dourado (cor por vértice)
  const S = WORLD_HALF * 2 + 16;
  const ground = new THREE.PlaneGeometry(S, S, 120, 120);
  ground.rotateX(-Math.PI / 2);
  const pos = ground.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const grassA = new THREE.Color("#4f7a3e"), grassB = new THREE.Color("#5f8a46"), grassD = new THREE.Color("#3f6534");
  const dirt = new THREE.Color("#9a7a52"), dirtD = new THREE.Color("#7e6242"), wheat = new THREE.Color("#c9a850"), forest = new THREE.Color("#3a5a30");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const n = Math.sin(x * 0.31) * Math.cos(z * 0.27) + Math.sin(x * 0.11 + z * 0.17) * 0.8 + (rnd() - 0.5) * 0.5;
    c.copy(grassA).lerp(grassB, THREE.MathUtils.clamp(0.5 + n * 0.35, 0, 1));
    if (n < -0.7) c.lerp(grassD, 0.6);
    if ((x < -14 && z < 24) || z < -22) c.lerp(forest, 0.45);
    if (inWheat(x, z)) c.copy(wheat).lerp(grassB, 0.15 + (rnd() * 0.15));
    const dr = distToRoad(x, z);
    if (dr < 1.9 && z < 40) c.copy(dirt).lerp(dirtD, rnd() * 0.5);
    else if (dr < 2.4 && z < 40) c.lerp(dirt, 0.5);
    col.set([c.r, c.g, c.b], i * 3);
    // ondulação leve longe da estrada
    pos.setY(i, Math.max(0, Math.sin(x * 0.07) * Math.cos(z * 0.09) * 0.25 + 0.08) * (dr > 3 ? 1 : 0) - 0.08);
  }
  ground.setAttribute("color", new THREE.BufferAttribute(col, 3));
  ground.computeVertexNormals();
  const gm = new THREE.Mesh(ground, animeMaterial({ vertexColors: true }));
  gm.receiveShadow = true;
  g.add(gm);

  // ---- árvores: orla da floresta (oeste), bosque (norte) e algumas soltas
  const pines: THREE.Matrix4[] = [];
  const oaks: THREE.Matrix4[] = [];
  const free = (x: number, z: number, r: number) => {
    if (distToRoad(x, z) < 3.5 || inWheat(x, z)) return false;
    if (Math.hypot(x - PLAYER_START.x, z - PLAYER_START.z) < 7) return false;
    // clareira nas áreas de monstros: as copas não podem esconder a luta
    if (SPAWN_ZONES.some((zn) => Math.hypot(x - zn.x, z - zn.z) < zn.radius * 0.85)) return false;
    return obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r + 0.6);
  };
  const plant = (x: number, z: number, kind: "pine" | "oak") => {
    if (!free(x, z, kind === "pine" ? 0.6 : 0.9)) return;
    const s = 0.8 + rnd() * 0.6;
    (kind === "pine" ? pines : oaks).push(mtx(x, -0.05, z, s, rnd() * 6.28));
    obstacles.push({ x, z, r: (kind === "pine" ? 0.35 : 0.5) * s });
  };
  // borda do mapa: parede de árvores
  for (let i = 0; i < 160; i++) {
    const t = rnd();
    const side = Math.floor(rnd() * 4);
    const along = (t - 0.5) * 2 * (WORLD_HALF + 4);
    const depth = WORLD_HALF + 1 + rnd() * 6;
    const [x, z] = side === 0 ? [along, -depth] : side === 1 ? [along, depth] : side === 2 ? [-depth, along] : [depth, along];
    if (side === 1 && Math.abs(x) < 9) continue; // deixa o portão de Tresvias livre
    plant(x, z, rnd() < 0.6 ? "pine" : "oak");
  }
  for (let i = 0; i < 140; i++) plant(-WORLD_HALF + rnd() * 22, -WORLD_HALF + rnd() * (WORLD_HALF + 26), rnd() < 0.7 ? "pine" : "oak");
  for (let i = 0; i < 110; i++) plant(-WORLD_HALF + rnd() * WORLD_HALF * 2, -WORLD_HALF + rnd() * 20, rnd() < 0.55 ? "pine" : "oak");
  for (let i = 0; i < 26; i++) plant((rnd() - 0.5) * WORLD_HALF * 1.8, (rnd() - 0.4) * WORLD_HALF * 1.4, "oak");
  const treeMat = animeMaterial({ vertexColors: true });
  g.add(instanced(pineGeo(), treeMat, pines), instanced(oakGeo(), treeMat, oaks));

  // ---- pedras e arbustos
  const rocks: THREE.Matrix4[][] = [[], [], []];
  for (let i = 0; i < 50; i++) {
    const x = (rnd() - 0.5) * WORLD_HALF * 1.9, z = (rnd() - 0.5) * WORLD_HALF * 1.9;
    if (!free(x, z, 1)) continue;
    const s = 0.6 + rnd() * 1.1;
    rocks[i % 3].push(mtx(x, -0.05, z, s, rnd() * 6.28));
    obstacles.push({ x, z, r: 0.55 * s });
  }
  rocks.forEach((list, k) => list.length && g.add(instanced(rockGeo(5 + k), treeMat, list)));
  const bushes: THREE.Matrix4[] = [];
  for (let i = 0; i < 90; i++) {
    const x = (rnd() - 0.5) * WORLD_HALF * 1.9, z = (rnd() - 0.5) * WORLD_HALF * 1.9;
    if (distToRoad(x, z) < 2.6 || inWheat(x, z)) continue;
    bushes.push(mtx(x, -0.05, z, 0.6 + rnd() * 0.6, rnd() * 6.28));
  }
  g.add(instanced(bushGeo(), treeMat, bushes, false));

  // ---- trigal: tufos dourados
  const stalk = sculpt([cone([0, 0, 0], [0, 0.75, 0], 0.09, 0.05, "#d8b85a", 0.03), ell([0, 0.8, 0], [0.07, 0.12, 0.07], "#e8c868", 0.03), cone([0.1, 0, 0.05], [0.14, 0.65, 0.06], 0.07, 0.04, "#c9a44a", 0.03)], 0.075);
  const wheatM: THREE.Matrix4[] = [];
  for (let x = 9.5; x < 34; x += 0.75)
    for (let z = -3.5; z < 20; z += 0.75) {
      if (!inWheat(x, z) || rnd() < 0.15) continue;
      wheatM.push(mtx(x + (rnd() - 0.5) * 0.4, -0.05, z + (rnd() - 0.5) * 0.4, 0.8 + rnd() * 0.5, rnd() * 6.28));
    }
  g.add(instanced(stalk, treeMat, wheatM, false));

  // ---- cercas de madeira em volta do trigal
  const wood = toon("#7a5634");
  const fence = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6));
    for (let i = 0; i <= n; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.8, 0.14), wood);
      p.position.set(x0 + ((x1 - x0) * i) / n, 0.35, z0 + ((z1 - z0) * i) / n);
      p.castShadow = true;
      g.add(p);
    }
    for (const h of [0.3, 0.6]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, Math.hypot(x1 - x0, z1 - z0)), wood);
      rail.position.set((x0 + x1) / 2, h, (z0 + z1) / 2);
      rail.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      g.add(rail);
    }
  };
  fence(8.8, -4.4, 8.8, 7);
  fence(8.8, 11, 8.8, 20.6);
  fence(8.8, 20.6, 34.5, 20.6);

  // ---- portão de Tresvias (sul): muralha, arco e tochas
  const stone = toon("#8a8592"), stoneD = toon("#6e6a78"), banner = toon("#2f5fd0"), gold = toon("#e0b23e");
  const wallZ = WORLD_HALF + 2.2;
  for (let x = -22; x <= 22; x += 2) {
    if (Math.abs(x) < 3) continue;
    const b = new THREE.Mesh(new THREE.BoxGeometry(2, 3.2, 1.4), x % 4 ? stone : stoneD);
    b.position.set(x, 1.5, wallZ);
    b.castShadow = true;
    b.receiveShadow = true;
    g.add(b);
  }
  for (const sx of [-1, 1]) {
    const tw = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5, 2.2), stoneD);
    tw.position.set(sx * 3.4, 2.4, wallZ);
    tw.castShadow = true;
    g.add(tw);
    const ban = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2, 0.08), banner);
    ban.position.set(sx * 3.4, 2.6, wallZ - 1.15);
    g.add(ban);
    const em = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.09), gold);
    em.position.set(sx * 3.4, 2.9, wallZ - 1.16);
    g.add(em);
    obstacles.push({ x: sx * 3.4, z: wallZ, r: 1.4 });
  }
  const arch = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1, 1.6), stone);
  arch.position.set(0, 4.3, wallZ);
  arch.castShadow = true;
  g.add(arch);
  // portão fechado (a cidade chega na etapa 2)
  const gate = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.8, 0.3), toon("#5a3d28"));
  gate.position.set(0, 1.9, wallZ + 0.3);
  g.add(gate);

  const torches: Torch[] = [];
  const flameGeo = new THREE.BoxGeometry(0.16, 0.24, 0.16);
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.16), wood);
    post.position.set(sx * 2.4, 0.8, wallZ - 1.6);
    g.add(post);
    const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: "#ffcf5a" }));
    flame.position.set(sx * 2.4, 1.72, wallZ - 1.6);
    g.add(flame);
    const light = new THREE.PointLight("#ffb860", 8, 7, 1.6);
    light.position.copy(flame.position).add(new THREE.Vector3(0, 0.2, 0));
    g.add(light);
    torches.push({ light, flame, pos: flame.position.clone(), seed: sx * 3.1 });
  }

  // ---- placa na estrada
  const sign = new THREE.Group();
  const sp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), wood);
  sp.position.y = 0.7;
  const sb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 0.08), toon("#9a7048"));
  sb.position.y = 1.25;
  sign.add(sp, sb);
  sign.position.set(roadX(30) + 2.3, 0, 30);
  sign.rotation.y = 0.5;
  g.add(sign);

  return { torches, obstacles };
}
