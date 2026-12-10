import * as THREE from "three";
import { animeMaterial } from "./materials";
import {
  birchGeo, bushGeo, flowerGeo, groundTexture, hayGeo, logGeo, merge, mushroomGeo, oakGeo, piece, pineGeo, plankTexture,
  plasterTexture, rockGeo, scarecrowGeo, stoneTexture, stumpGeo, texturedBox, tuftGeo, wheatGeo,
} from "./props";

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
const MILL = { x: 27, z: -9 };

// ------------------------------------------------------------------ helpers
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
const mtx = (x: number, y: number, z: number, s: number, ry: number, sy = s) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, sy, s));

// várias variações de um modelo, cada uma com sua lista de instâncias
function variants(make: (seed: number) => THREE.BufferGeometry, seeds: number[]) {
  const geos = seeds.map(make);
  const lists: THREE.Matrix4[][] = seeds.map(() => []);
  return {
    add: (m: THREE.Matrix4, r: number) => lists[Math.floor(r * geos.length) % geos.length].push(m),
    build: (g: THREE.Group, mat: THREE.Material, shadow = true) => geos.forEach((geo, i) => lists[i].length && g.add(instanced(geo, mat, lists[i], shadow))),
  };
}

export interface WorldBuild {
  torches: Torch[];
  obstacles: Obstacle[];
  spinners: { obj: THREE.Object3D; speed: number }[];
}

export function buildWorld(scene: THREE.Scene): WorldBuild {
  const rnd = rand(11);
  const g = new THREE.Group();
  scene.add(g);
  const obstacles: Obstacle[] = [];
  const spinners: WorldBuild["spinners"] = [];
  const wallZ = WORLD_HALF + 2.2;
  const inForest = (x: number, z: number) => {
    const w = x < -14 ? Math.min(1, (-14 - x) / 3) * Math.max(0, Math.min(1, (24 - z) / 3)) : 0;
    const n = z < -22 ? Math.min(1, (-22 - z) / 3) : 0;
    return Math.max(w, n);
  };
  const plaza = (x: number, z: number) => Math.max(0, 1 - Math.hypot(x * 0.8, (z - wallZ) * 1.1) / 7);

  // ---- chão: textura pintada pixel a pixel (grama, estrada, terra arada, chão da floresta)
  const S = WORLD_HALF * 2 + 16;
  const ground = new THREE.PlaneGeometry(S, S, 64, 64);
  ground.rotateX(-Math.PI / 2);
  const pos = ground.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const dr = distToRoad(x, z);
    pos.setY(i, Math.max(0, Math.sin(x * 0.07) * Math.cos(z * 0.09) * 0.25 + 0.08) * (dr > 3 ? 1 : 0) - 0.08);
  }
  ground.computeVertexNormals();
  const gmat = animeMaterial({ vertexColors: false });
  gmat.map = groundTexture(S, 2048, { distToRoad, roadX, inWheat, inForest, plaza });
  const gm = new THREE.Mesh(ground, gmat);
  gm.receiveShadow = true;
  g.add(gm);

  const mat = animeMaterial({ vertexColors: true });

  // ---- árvores: orla da floresta (oeste), bosque (norte) e algumas soltas no campo
  const pines = variants(pineGeo, [3, 8, 21]);
  const oaks = variants(oakGeo, [5, 12, 30]);
  const birches = variants(birchGeo, [7, 19]);
  const free = (x: number, z: number, r: number) => {
    if (distToRoad(x, z) < 3.5 || inWheat(x, z)) return false;
    if (Math.hypot(x - PLAYER_START.x, z - PLAYER_START.z) < 7) return false;
    if (Math.hypot(x - MILL.x, z - MILL.z) < 4.5) return false;
    // clareira nas áreas de monstros: as copas não podem esconder a luta
    if (SPAWN_ZONES.some((zn) => Math.hypot(x - zn.x, z - zn.z) < zn.radius * 0.85)) return false;
    return obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r + 0.6);
  };
  const plant = (x: number, z: number, kind: "pine" | "oak" | "birch") => {
    if (!free(x, z, kind === "oak" ? 0.9 : 0.6)) return;
    const s = 0.85 + rnd() * 0.5;
    const m = mtx(x, -0.05, z, s, rnd() * 6.28);
    (kind === "pine" ? pines : kind === "oak" ? oaks : birches).add(m, rnd());
    obstacles.push({ x, z, r: (kind === "oak" ? 0.45 : 0.32) * s });
  };
  const kind = (pPine: number, pOak: number) => {
    const q = rnd();
    return q < pPine ? "pine" : q < pPine + pOak ? "oak" : "birch";
  };
  // borda do mapa: parede de árvores
  for (let i = 0; i < 170; i++) {
    const t = rnd();
    const side = Math.floor(rnd() * 4);
    const along = (t - 0.5) * 2 * (WORLD_HALF + 4);
    const depth = WORLD_HALF + 1 + rnd() * 6;
    const [x, z] = side === 0 ? [along, -depth] : side === 1 ? [along, depth] : side === 2 ? [-depth, along] : [depth, along];
    if (side === 1) continue; // ao sul fica a muralha de Tresvias
    plant(x, z, kind(0.55, 0.3));
  }
  for (let i = 0; i < 150; i++) plant(-WORLD_HALF + rnd() * 22, -WORLD_HALF + rnd() * (WORLD_HALF + 26), kind(0.65, 0.2));
  for (let i = 0; i < 120; i++) plant(-WORLD_HALF + rnd() * WORLD_HALF * 2, -WORLD_HALF + rnd() * 20, kind(0.45, 0.35));
  for (let i = 0; i < 30; i++) plant((rnd() - 0.5) * WORLD_HALF * 1.8, (rnd() - 0.4) * WORLD_HALF * 1.4, rnd() < 0.7 ? "oak" : "birch");
  pines.build(g, mat);
  oaks.build(g, mat);
  birches.build(g, mat);

  // ---- pedras, arbustos, tocos, troncos caídos e cogumelos
  const rocks = variants(rockGeo, [4, 15, 27]);
  for (let i = 0; i < 60; i++) {
    const x = (rnd() - 0.5) * WORLD_HALF * 1.9, z = (rnd() - 0.5) * WORLD_HALF * 1.9;
    if (!free(x, z, 1)) continue;
    const s = 0.6 + rnd() * 1.0;
    rocks.add(mtx(x, -0.05, z, s, rnd() * 6.28), rnd());
    obstacles.push({ x, z, r: 0.6 * s });
  }
  rocks.build(g, mat);
  const bushes = variants(bushGeo, [1, 2, 3]);
  for (let i = 0; i < 110; i++) {
    const x = (rnd() - 0.5) * WORLD_HALF * 1.95, z = (rnd() - 0.5) * WORLD_HALF * 1.95;
    if (distToRoad(x, z) < 2.6 || inWheat(x, z) || plaza(x, z) > 0) continue;
    bushes.add(mtx(x, -0.05, z, 0.7 + rnd() * 0.6, rnd() * 6.28), rnd());
  }
  bushes.build(g, mat, false);
  const stumps: THREE.Matrix4[] = [], logs: THREE.Matrix4[] = [], shrooms: THREE.Matrix4[] = [];
  for (let i = 0; i < 70; i++) {
    const x = -WORLD_HALF + rnd() * WORLD_HALF * 2, z = -WORLD_HALF + rnd() * WORLD_HALF * 2;
    if (!free(x, z, 0.8)) continue;
    const q = rnd();
    const forest = inForest(x, z);
    if (q < 0.3) {
      stumps.push(mtx(x, -0.05, z, 0.8 + rnd() * 0.5, rnd() * 6.28));
      obstacles.push({ x, z, r: 0.35 });
    } else if (q < 0.45) {
      logs.push(mtx(x, -0.05, z, 0.8 + rnd() * 0.4, rnd() * 6.28));
      obstacles.push({ x, z, r: 0.5 });
    } else if (forest > 0 || q < 0.6) shrooms.push(mtx(x, -0.03, z, 0.9 + rnd() * 0.6, rnd() * 6.28));
  }
  g.add(instanced(stumpGeo(1), mat, stumps), instanced(logGeo(2), mat, logs), instanced(mushroomGeo(3), mat, shrooms, false));

  // ---- tufos de grama e flores (sem sombra: são só detalhe)
  const tufts = variants(tuftGeo, [1, 2, 3]);
  const flowers = variants(flowerGeo, [1, 2, 3, 4]);
  for (let i = 0; i < 2600; i++) {
    const x = (rnd() - 0.5) * (WORLD_HALF * 2 + 8), z = (rnd() - 0.5) * (WORLD_HALF * 2 + 4);
    if (distToRoad(x, z) < 2.1 || inWheat(x, z) || plaza(x, z) > 0.2 || z > wallZ - 1) continue;
    if (rnd() < 0.18 && inForest(x, z) < 0.5) flowers.add(mtx(x, -0.04, z, 0.9 + rnd() * 0.5, rnd() * 6.28), rnd());
    else tufts.add(mtx(x, -0.04, z, 0.8 + rnd() * 0.7, rnd() * 6.28), rnd());
  }
  tufts.build(g, mat, false);
  flowers.build(g, mat, false);

  // ---- trigal: tufos dourados em fileiras
  const wheat = variants(wheatGeo, [1, 2, 3]);
  for (let z = -3.65; z < 20; z += 0.7)
    for (let x = 9.4; x < 34; x += 0.5) {
      if (!inWheat(x, z) || rnd() < 0.08) continue;
      wheat.add(mtx(x + (rnd() - 0.5) * 0.2, -0.05, z + (rnd() - 0.5) * 0.12, 0.85 + rnd() * 0.35, rnd() * 6.28, 0.8 + rnd() * 0.45), rnd());
    }
  wheat.build(g, mat, false);
  const crow = new THREE.Mesh(scarecrowGeo(), mat);
  crow.position.set(26, -0.05, 12);
  crow.rotation.y = 0.6;
  crow.castShadow = true;
  g.add(crow);
  const hay = hayGeo(4);
  for (const [x, z, ry] of [[30.5, -6, 0.3], [31.8, -5.2, 1.4], [30.9, -4.3, 2.2], [23.5, -6.5, 0.9]] as const) {
    const m = new THREE.Mesh(hay, mat);
    m.position.set(x, -0.05, z);
    m.rotation.y = ry;
    m.castShadow = true;
    g.add(m);
    obstacles.push({ x, z, r: 0.6 });
  }

  // ---- moinho no alto do trigal
  const plaster = animeMaterial({ vertexColors: false });
  plaster.map = plasterTexture();
  plaster.map.repeat.set(4, 3);
  const mill = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.75, 5.6, 8), plaster);
  tower.position.y = 2.8;
  const woodV = animeMaterial({ vertexColors: true });
  const millTrim = merge([
    piece(new THREE.CylinderGeometry(1.8, 1.85, 0.35, 8), "#7a7480", { p: [0, 0.17, 0], top: "#8e8896" }),
    piece(new THREE.CylinderGeometry(1.32, 1.32, 0.18, 8), "#5e4129", { p: [0, 5.6, 0] }),
    piece(new THREE.ConeGeometry(1.75, 2.0, 8), "#8a3a2e", { p: [0, 6.65, 0], top: "#b04a36", jitter: 0.04, vary: 0.1 }),
    piece(new THREE.BoxGeometry(0.85, 1.4, 0.2), "#5e4129", { p: [0.95, 0.85, 1.05], r: [0, Math.PI / 4, 0] }),
    piece(new THREE.BoxGeometry(0.5, 0.55, 0.16), "#3a2a3a", { p: [1.0, 3.4, 0.98], r: [0, Math.PI / 4, 0] }),
    piece(new THREE.BoxGeometry(0.62, 0.08, 0.22), "#5e4129", { p: [1.02, 3.1, 1.0], r: [0, Math.PI / 4, 0] }),
  ]);
  const trim = new THREE.Mesh(millTrim, woodV);
  // pás: giram no eixo que aponta pra câmera
  const hub = new THREE.Group();
  const bladeParts = [piece(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8), "#4a3422", { r: [Math.PI / 2, 0, 0] })];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const c = Math.cos(a), s2 = Math.sin(a);
    bladeParts.push(piece(new THREE.BoxGeometry(0.12, 3.2, 0.08), "#5e4129", { p: [-s2 * 1.6, c * 1.6, 0.05], r: [0, 0, a] }));
    bladeParts.push(piece(new THREE.BoxGeometry(0.62, 2.5, 0.03), "#e8dcc4", { p: [-s2 * 1.9 + c * 0.36, c * 1.9 + s2 * 0.36, 0.08], r: [0, 0, a], top: "#f4ecdc", vary: 0.04 }));
  }
  const blades = new THREE.Mesh(merge(bladeParts), woodV);
  blades.castShadow = true;
  hub.add(blades);
  hub.position.set(1.05, 5.2, 1.05);
  hub.rotation.y = Math.PI / 4;
  mill.add(tower, trim, hub);
  mill.position.set(MILL.x, -0.05, MILL.z);
  mill.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  g.add(mill);
  spinners.push({ obj: blades, speed: 0.5 });
  obstacles.push({ x: MILL.x, z: MILL.z, r: 1.9 });

  // ---- cercas de madeira em volta do trigal (postes tortos de leve)
  const fenceParts: THREE.BufferGeometry[] = [];
  const fence = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.round(len / 1.6));
    const ry = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
      fenceParts.push(piece(new THREE.BoxGeometry(0.15, 0.9, 0.15), "#6a4a2e", { p: [x, 0.38, z], r: [(rnd() - 0.5) * 0.1, rnd(), (rnd() - 0.5) * 0.1], top: "#8a6440", seed: i }));
    }
    for (const h of [0.32, 0.62]) fenceParts.push(piece(new THREE.BoxGeometry(0.06, 0.09, len), "#7a5634", { p: [(x0 + x1) / 2, h, (z0 + z1) / 2], r: [0, ry, 0], top: "#94704a" }));
  };
  fence(8.8, -4.4, 8.8, 7);
  fence(8.8, 11, 8.8, 20.6);
  fence(8.8, 20.6, 34.5, 20.6);
  const fm = new THREE.Mesh(merge(fenceParts), mat);
  fm.castShadow = true;
  g.add(fm);

  // ---- portão de Tresvias (sul): muralha de pedra com ameias, torres redondas e telhado
  const stoneMat = animeMaterial({ vertexColors: false });
  stoneMat.map = stoneTexture();
  const wallParts: THREE.BufferGeometry[] = [];
  const wallH = 3.6, wallD = 1.7;
  for (const sx of [-1, 1]) {
    const x0 = sx * 3.2, x1 = sx * 30;
    const cx = (x0 + x1) / 2, w = Math.abs(x1 - x0);
    wallParts.push(texturedBox(w, wallH, wallD, new THREE.Vector3(cx, wallH / 2 - 0.05, wallZ), 2));
    // ameias nas duas bordas do passadiço
    for (let x = Math.min(x0, x1) + 0.4; x < Math.max(x0, x1) - 0.3; x += 1.0)
      for (const dz of [-wallD / 2 + 0.2, wallD / 2 - 0.2]) wallParts.push(texturedBox(0.55, 0.55, 0.4, new THREE.Vector3(x, wallH + 0.22, wallZ + dz), 2));
  }
  // arco sobre o portão
  wallParts.push(texturedBox(6.4, 1.3, wallD + 0.2, new THREE.Vector3(0, 4.25, wallZ), 2));
  for (let x = -2.8; x <= 2.9; x += 1.0) wallParts.push(texturedBox(0.55, 0.55, 0.4, new THREE.Vector3(x, 5.15, wallZ - wallD / 2 + 0.1), 2));
  const wallMesh = new THREE.Mesh(merge(wallParts), stoneMat);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  g.add(wallMesh);

  const towerMat = animeMaterial({ vertexColors: false });
  towerMat.map = stoneTexture().clone();
  towerMat.map.repeat.set(5, 3.2);
  towerMat.map.needsUpdate = true;
  const roofParts: THREE.BufferGeometry[] = [];
  for (const sx of [-1, 1]) {
    const tx = sx * 4.6;
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.75, 6.4, 12), towerMat);
    tw.position.set(tx, 3.15, wallZ);
    tw.castShadow = true;
    tw.receiveShadow = true;
    g.add(tw);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      roofParts.push(piece(new THREE.BoxGeometry(0.5, 0.5, 0.4), "#8a8694", { p: [tx + Math.cos(a) * 1.5, 6.55, wallZ + Math.sin(a) * 1.5], r: [0, -a, 0], top: "#a29eac" }));
    }
    roofParts.push(piece(new THREE.ConeGeometry(2.0, 2.6, 12), "#3e4a6e", { p: [tx, 8.0, wallZ], top: "#5a6a96", vary: 0.1 }));
    roofParts.push(piece(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), "#3a2a20", { p: [tx, 9.6, wallZ] }));
    roofParts.push(piece(new THREE.BoxGeometry(0.6, 0.35, 0.03), "#2f5fd0", { p: [tx + 0.3, 9.95, wallZ] }));
    // estandartes azuis com sol dourado, dos dois lados (a câmera agora gira)
    for (const side of [1, -1]) {
      const bz = wallZ + side * 1.75;
      roofParts.push(piece(new THREE.BoxGeometry(1.1, 2.2, 0.06), "#2a52b8", { p: [tx, 3.6, bz], top: "#3a6ad8" }));
      roofParts.push(piece(new THREE.BoxGeometry(1.1, 0.12, 0.08), "#e0b23e", { p: [tx, 4.72, bz + side * 0.02] }));
      roofParts.push(piece(new THREE.OctahedronGeometry(0.28, 0), "#f0c84a", { p: [tx, 3.8, bz + side * 0.05], s: [1, 1, 0.3] }));
      roofParts.push(piece(new THREE.ConeGeometry(0.55, 0.5, 4), "#2a52b8", { p: [tx, 2.25, bz], r: [Math.PI, Math.PI / 4, 0], s: [1, 1, 0.12] }));
    }
    obstacles.push({ x: tx, z: wallZ, r: 1.8 });
  }
  const roofMesh = new THREE.Mesh(merge(roofParts), mat);
  roofMesh.castShadow = true;
  g.add(roofMesh);
  // portão fechado (a cidade chega na etapa 2)
  const gateMat = animeMaterial({ vertexColors: false });
  gateMat.map = plankTexture();
  const gate = new THREE.Mesh(texturedBox(4.6, 3.7, 0.3, new THREE.Vector3(0, 1.8, wallZ + 0.3), 4.6), gateMat);
  g.add(gate);

  const torches: Torch[] = [];
  const flameGeo = new THREE.OctahedronGeometry(0.14, 0);
  const brazier = merge([
    piece(new THREE.CylinderGeometry(0.07, 0.1, 1.5, 6), "#4a3422", { p: [0, 0.75, 0], top: "#6a4a30" }),
    piece(new THREE.CylinderGeometry(0.26, 0.14, 0.22, 8), "#3e3e48", { p: [0, 1.55, 0], top: "#6a6a78" }),
    piece(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 8), "#ff8a2a", { p: [0, 1.64, 0] }),
  ]);
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(brazier, mat);
    post.position.set(sx * 2.4, -0.05, wallZ - 1.7);
    post.castShadow = true;
    g.add(post);
    const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: "#ffcf5a" }));
    flame.scale.set(1, 1.6, 1);
    flame.position.set(sx * 2.4, 1.85, wallZ - 1.7);
    g.add(flame);
    const light = new THREE.PointLight("#ffb860", 8, 7, 1.6);
    light.position.copy(flame.position).add(new THREE.Vector3(0, 0.2, 0));
    g.add(light);
    torches.push({ light, flame, pos: flame.position.clone(), seed: sx * 3.1 });
  }

  // ---- placa na estrada (duas setas)
  const sign = new THREE.Mesh(
    merge([
      piece(new THREE.BoxGeometry(0.14, 1.6, 0.14), "#5e4129", { p: [0, 0.8, 0], top: "#7a5636" }),
      piece(new THREE.BoxGeometry(1.2, 0.34, 0.07), "#9a7048", { p: [0.35, 1.4, 0], top: "#b08458" }),
      piece(new THREE.ConeGeometry(0.2, 0.25, 3), "#9a7048", { p: [1.05, 1.4, 0], r: [0, 0, -Math.PI / 2], s: [1, 1, 0.35] }),
      piece(new THREE.BoxGeometry(1.1, 0.3, 0.07), "#8a6440", { p: [-0.3, 1.0, 0.02], top: "#a07850" }),
      piece(new THREE.ConeGeometry(0.18, 0.22, 3), "#8a6440", { p: [-0.95, 1.0, 0.02], r: [0, 0, Math.PI / 2], s: [1, 1, 0.35] }),
    ]),
    mat,
  );
  sign.position.set(roadX(30) + 2.3, -0.05, 30);
  sign.rotation.y = 0.5;
  sign.castShadow = true;
  g.add(sign);

  return { torches, obstacles, spinners };
}
