import * as THREE from "three";
import { toon } from "./materials";

export const ARENA_HALF = 7.2;

export interface Torch {
  light: THREE.PointLight;
  flame: THREE.Mesh;
  pos: THREE.Vector3;
  seed: number;
}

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

function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

export function buildWorld(scene: THREE.Scene): { torches: Torch[]; runes: THREE.Mesh } {
  const rnd = rand(7);
  const g = new THREE.Group();
  scene.add(g);

  // ---- chão de fora (grama) e piso da arena (tiles de pedra com variação de cor)
  const grass = box(60, 1, 60, toon("#3d6b3a"), 0, -0.85, 0, false);
  g.add(grass);

  const tileGeo = new THREE.BoxGeometry(0.98, 0.5, 0.98);
  const N = 16;
  const tiles = new THREE.InstancedMesh(tileGeo, toon("#ffffff"), N * N);
  tiles.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  const c = new THREE.Color();
  let i = 0;
  for (let x = 0; x < N; x++) {
    for (let z = 0; z < N; z++) {
      const px = x - N / 2 + 0.5;
      const pz = z - N / 2 + 0.5;
      m4.makeTranslation(px, -0.25, pz);
      tiles.setMatrixAt(i, m4);
      const r = Math.hypot(px, pz);
      const v = 0.86 + rnd() * 0.16;
      if (r < 2.6) c.set("#8a7f9a");
      else if ((x + z) % 2 === 0) c.set("#8d8f9c");
      else c.set("#80838f");
      c.multiplyScalar(v);
      if (r > 6.2 && rnd() < 0.35) c.lerp(new THREE.Color("#5f7d4a"), 0.45);
      tiles.setColorAt(i, c);
      i++;
    }
  }
  g.add(tiles);
  // base da arena, pra ela parecer um tablado de pedra elevado
  g.add(box(16.4, 0.6, 16.4, toon("#5d5866"), 0, -0.62, 0, false));

  // runas brilhantes no centro
  const runes = new THREE.Mesh(
    new THREE.RingGeometry(1.9, 2.15, 48),
    new THREE.MeshBasicMaterial({ color: "#7fd8ff", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  runes.rotation.x = -Math.PI / 2;
  runes.position.y = 0.012;
  g.add(runes);
  const inner = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.0, 6),
    new THREE.MeshBasicMaterial({ color: "#7fd8ff", transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.012;
  g.add(inner);

  // ---- muros: os do fundo (-x, -z) são altos; os da frente ficam baixos pra não tampar a luta
  const wallMat = toon("#6e6878");
  const wallMatD = toon("#57525f");
  for (let k = -8; k <= 8; k++) {
    const hBack = 1.3 + (rnd() < 0.3 ? 0.25 : 0);
    g.add(box(1, hBack, 1, k % 2 ? wallMat : wallMatD, k, hBack / 2, -8.5));
    g.add(box(1, hBack, 1, k % 2 ? wallMatD : wallMat, -8.5, hBack / 2, k));
    g.add(box(1, 0.35, 1, wallMat, k, 0.175, 8.5, false));
    g.add(box(1, 0.35, 1, wallMatD, 8.5, 0.175, k, false));
  }
  g.add(box(1, 0.35, 1, wallMat, 8.5, 0.175, 8.5, false));

  // ---- pilares, estandartes e tochas
  const pillarMat = toon("#7c7688");
  const capMat = toon("#9a94a6");
  const bannerMat = toon("#a3232c");
  const goldMat = toon("#e0b23e");
  const torches: Torch[] = [];
  const pillarSpots: [number, number, "x" | "z"][] = [
    [-8.5, -8.5, "x"],
    [-3, -8.5, "z"],
    [3, -8.5, "z"],
    [-8.5, -3, "x"],
    [-8.5, 3, "x"],
    [8.5, -8.5, "z"],
    [-8.5, 8.5, "x"],
  ];
  const flameGeo = new THREE.BoxGeometry(0.16, 0.24, 0.16);
  for (const [px, pz, face] of pillarSpots) {
    g.add(box(1.1, 3.2, 1.1, pillarMat, px, 1.6, pz));
    g.add(box(1.35, 0.25, 1.35, capMat, px, 3.3, pz));
    g.add(box(1.35, 0.25, 1.35, capMat, px, 0.12, pz));
    // estandarte voltado pra dentro da arena
    const inward = face === "z" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    const bx = px + inward.x * 0.58;
    const bz = pz + inward.z * 0.58;
    const bw = face === "z" ? [0.7, 1.4, 0.05] : [0.05, 1.4, 0.7];
    g.add(box(bw[0], bw[1], bw[2], bannerMat, bx, 2.25, bz));
    g.add(box(face === "z" ? 0.22 : 0.06, 0.22, face === "z" ? 0.06 : 0.22, goldMat, bx + inward.x * 0.02, 2.4, bz + inward.z * 0.02, false));
    // tocha
    const tx = px + inward.x * 0.75 + (face === "z" ? 0.45 : 0);
    const tz = pz + inward.z * 0.75 + (face === "x" ? 0.45 : 0);
    g.add(box(0.1, 0.35, 0.1, toon("#4a3020"), tx, 1.25, tz));
    const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: "#ffb347" }));
    flame.position.set(tx, 1.55, tz);
    g.add(flame);
    const light = new THREE.PointLight("#ff9a45", 9, 7.5, 1.6);
    light.position.set(tx + inward.x * 0.3, 1.8, tz + inward.z * 0.3);
    g.add(light);
    torches.push({ light, flame, pos: new THREE.Vector3(tx, 1.62, tz), seed: rnd() * 100 });
  }

  // ---- adereços: caixotes, barris, suporte de armas
  const crateMat = toon("#9a6a3c");
  const crateMatD = toon("#7a5030");
  const crates: [number, number, number][] = [
    [-6.9, -6.9, 0],
    [-6.0, -6.95, 0],
    [-6.9, -6.0, 0],
    [-6.9, -6.9, 1],
  ];
  for (const [x, z, lvl] of crates) {
    g.add(box(0.8, 0.8, 0.8, lvl ? crateMatD : crateMat, x, 0.4 + lvl * 0.8, z));
    g.add(box(0.84, 0.1, 0.84, crateMatD, x, 0.4 + lvl * 0.8, z, false));
  }
  const barrelMat = toon("#7d4f2c");
  const hoopMat = toon("#4d4d55");
  for (const [x, z] of [
    [6.8, -6.9],
    [6.0, -7.0],
    [-7.0, 6.4],
  ]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.85, 8), barrelMat);
    b.position.set(x, 0.425, z);
    b.castShadow = true;
    b.receiveShadow = true;
    g.add(b);
    const hoop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.07, 8), hoopMat);
    hoop.position.set(x, 0.62, z);
    g.add(hoop);
  }
  const rackMat = toon("#5a3a22");
  g.add(box(1.6, 0.1, 0.12, rackMat, -4.6, 1.1, -7.75));
  g.add(box(1.6, 0.1, 0.12, rackMat, -4.6, 0.5, -7.75));
  for (let k = 0; k < 4; k++) {
    g.add(box(0.06, 1.4, 0.06, toon("#c3ccd6"), -5.2 + k * 0.4, 0.95, -7.65));
    g.add(box(0.2, 0.05, 0.08, goldMat, -5.2 + k * 0.4, 0.45, -7.65, false));
  }

  // ---- árvores atrás dos muros do fundo
  const trunkMat = toon("#5a3a22");
  const leafMat = toon("#2f6a3a");
  const leafMat2 = toon("#3f8446");
  for (let k = 0; k < 14; k++) {
    const along = -10 + k * 1.6 + rnd() * 0.6;
    const out = -10.5 - rnd() * 2.5;
    const [x, z] = k % 2 ? [along, out] : [out, along];
    const s = 0.8 + rnd() * 0.6;
    g.add(box(0.3 * s, 1.4 * s, 0.3 * s, trunkMat, x, 0.7 * s - 0.35, z));
    g.add(box(1.6 * s, 1.0 * s, 1.6 * s, leafMat, x, 1.7 * s, z));
    g.add(box(1.1 * s, 0.8 * s, 1.1 * s, leafMat2, x, 2.5 * s, z));
  }

  return { torches, runes };
}
