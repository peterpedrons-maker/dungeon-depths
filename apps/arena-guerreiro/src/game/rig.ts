import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toonGradient } from "./materials";

type V3 = [number, number, number];

// [nome, pai, offset local em repouso]. Personagem olha pra +Z; a esquerda dele é +X.
const BONE_DEFS: [string, string | null, V3][] = [
  ["root", null, [0, 0, 0]],
  ["hips", "root", [0, 0.95, 0]],
  ["spine", "hips", [0, 0.1, 0]],
  ["chest", "spine", [0, 0.2, 0]],
  ["neck", "chest", [0, 0.24, 0]],
  ["head", "neck", [0, 0.06, 0]],
  ["upperArmL", "chest", [0.25, 0.2, 0]],
  ["foreArmL", "upperArmL", [0, -0.28, 0]],
  ["handL", "foreArmL", [0, -0.26, 0]],
  ["upperArmR", "chest", [-0.25, 0.2, 0]],
  ["foreArmR", "upperArmR", [0, -0.28, 0]],
  ["handR", "foreArmR", [0, -0.26, 0]],
  ["thighL", "hips", [0.11, -0.04, 0]],
  ["shinL", "thighL", [0, -0.43, 0]],
  ["footL", "shinL", [0, -0.42, 0]],
  ["thighR", "hips", [-0.11, -0.04, 0]],
  ["shinR", "thighR", [0, -0.43, 0]],
  ["footR", "shinR", [0, -0.42, 0]],
  ["cape1", "chest", [0, 0.22, -0.15]],
  ["cape2", "cape1", [0, -0.3, 0]],
  ["cape3", "cape2", [0, -0.3, 0]],
];

// peça = caixa presa rigidamente a um osso: [osso, centro relativo ao osso, tamanho, cor]
export type Part = [string, V3, V3, string];

function mirror(parts: Part[]): Part[] {
  const out: Part[] = [];
  for (const p of parts) {
    out.push(p);
    if (p[0].endsWith("L")) out.push([p[0].slice(0, -1) + "R", [-p[1][0], p[1][1], p[1][2]], p[2], p[3]]);
  }
  return out;
}

const W = {
  skin: "#e9b48c",
  steel: "#b9c6d3",
  steelD: "#6c7a8c",
  blue: "#2f5cb0",
  blueD: "#20407c",
  leather: "#7b4a2a",
  leatherD: "#4f3019",
  red: "#c9303a",
  redD: "#8e1f28",
  pants: "#46465a",
  gold: "#e6b640",
  eye: "#15131c",
};

export const WARRIOR_PARTS: Part[] = mirror([
  // tronco
  ["hips", [0, -0.03, 0], [0.36, 0.2, 0.23], W.blueD],
  ["hips", [0, -0.16, 0.005], [0.39, 0.15, 0.25], W.blue],
  ["hips", [0, 0.07, 0], [0.39, 0.07, 0.25], W.leather],
  ["hips", [0, 0.07, 0.13], [0.09, 0.07, 0.02], W.gold],
  ["spine", [0, 0.1, 0], [0.32, 0.2, 0.2], W.blue],
  ["chest", [0, 0.1, 0.01], [0.45, 0.31, 0.27], W.steel],
  ["chest", [0, 0.12, 0.145], [0.11, 0.11, 0.02], W.gold],
  ["chest", [0, -0.03, 0.12], [0.4, 0.05, 0.04], W.steelD],
  // cabeça + elmo
  ["neck", [0, 0.03, 0], [0.12, 0.08, 0.12], W.skin],
  ["head", [0, 0.13, 0.01], [0.26, 0.26, 0.26], W.skin],
  ["head", [0, 0.23, 0], [0.32, 0.13, 0.32], W.steel],
  ["head", [0, 0.11, -0.13], [0.31, 0.2, 0.06], W.steel],
  ["head", [0, 0.135, 0.145], [0.045, 0.13, 0.03], W.steelD],
  ["head", [0.06, 0.145, 0.137], [0.045, 0.04, 0.012], W.eye],
  ["head", [-0.06, 0.145, 0.137], [0.045, 0.04, 0.012], W.eye],
  ["head", [0, 0.34, -0.02], [0.06, 0.11, 0.3], W.red],
  ["head", [0, 0.28, -0.19], [0.06, 0.16, 0.08], W.redD],
  ["head", [0.145, 0.1, 0.01], [0.04, 0.21, 0.28], W.steel],
  ["head", [-0.145, 0.1, 0.01], [0.04, 0.21, 0.28], W.steel],
  // braços (L é espelhado pra R)
  ["upperArmL", [0.035, 0.0, 0], [0.21, 0.15, 0.25], W.steel],
  ["upperArmL", [0, -0.15, 0], [0.13, 0.26, 0.13], W.blue],
  ["foreArmL", [0, -0.12, 0], [0.145, 0.25, 0.145], W.steelD],
  ["foreArmL", [0, -0.01, 0], [0.16, 0.06, 0.16], W.leather],
  ["handL", [0, -0.06, 0], [0.12, 0.12, 0.12], W.leatherD],
  // pernas
  ["thighL", [0, -0.2, 0], [0.16, 0.4, 0.17], W.pants],
  ["shinL", [0, -0.02, 0.05], [0.15, 0.1, 0.09], W.steel],
  ["shinL", [0, -0.13, 0], [0.14, 0.24, 0.14], W.pants],
  ["shinL", [0, -0.32, 0], [0.16, 0.2, 0.17], W.leather],
  ["footL", [0, -0.03, 0.05], [0.15, 0.08, 0.27], W.leatherD],
  // capa
  ["cape1", [0, -0.15, 0], [0.34, 0.31, 0.03], W.red],
  ["cape2", [0, -0.14, 0], [0.36, 0.29, 0.03], W.red],
  ["cape3", [0, -0.07, 0], [0.37, 0.14, 0.03], W.redD],
]);

const S = {
  straw: "#d9b46a",
  strawD: "#a8823f",
  sack: "#c9a77a",
  wood: "#7d5130",
  rope: "#5e3f22",
  target: "#c83a3a",
  white: "#efe6d2",
  pot: "#5f6672",
};

export const DUMMY_PARTS: Part[] = mirror([
  ["hips", [0, -0.03, 0], [0.34, 0.22, 0.24], S.strawD],
  ["hips", [0, 0.07, 0], [0.37, 0.05, 0.27], S.rope],
  ["spine", [0, 0.1, 0], [0.34, 0.22, 0.24], S.straw],
  ["chest", [0, 0.1, 0], [0.42, 0.32, 0.28], S.sack],
  ["chest", [0, 0.11, 0.145], [0.18, 0.18, 0.02], S.white],
  ["chest", [0, 0.11, 0.155], [0.1, 0.1, 0.02], S.target],
  ["chest", [0, -0.04, 0], [0.44, 0.04, 0.3], S.rope],
  ["neck", [0, 0.03, 0], [0.1, 0.08, 0.1], S.strawD],
  ["head", [0, 0.13, 0], [0.28, 0.28, 0.28], S.sack],
  ["head", [0.06, 0.15, 0.142], [0.05, 0.05, 0.01], S.rope],
  ["head", [-0.06, 0.15, 0.142], [0.05, 0.05, 0.01], S.rope],
  ["head", [0, 0.06, 0.142], [0.12, 0.025, 0.01], S.rope],
  ["head", [0, 0.29, 0], [0.32, 0.08, 0.32], S.pot],
  ["head", [0, 0.34, 0], [0.22, 0.05, 0.22], S.pot],
  ["upperArmL", [0, -0.02, 0], [0.16, 0.12, 0.18], S.strawD],
  ["upperArmL", [0, -0.15, 0], [0.09, 0.26, 0.09], S.wood],
  ["foreArmL", [0, -0.13, 0], [0.08, 0.26, 0.08], S.wood],
  ["handL", [0, -0.05, 0], [0.11, 0.1, 0.11], S.straw],
  ["thighL", [0, -0.2, 0], [0.15, 0.4, 0.16], S.straw],
  ["shinL", [0, -0.2, 0], [0.13, 0.4, 0.14], S.strawD],
  ["shinL", [0, -0.05, 0], [0.15, 0.04, 0.16], S.rope],
  ["footL", [0, -0.03, 0.03], [0.14, 0.08, 0.22], S.wood],
]);

const geometryCache = new Map<Part[], THREE.BufferGeometry>();

function restWorldPositions(): Map<string, THREE.Vector3> {
  const map = new Map<string, THREE.Vector3>();
  for (const [name, parent, off] of BONE_DEFS) {
    const p = new THREE.Vector3(...off);
    if (parent) p.add(map.get(parent)!);
    map.set(name, p);
  }
  return map;
}

function buildGeometry(parts: Part[]): THREE.BufferGeometry {
  const cached = geometryCache.get(parts);
  if (cached) return cached;
  const rest = restWorldPositions();
  const index = new Map(BONE_DEFS.map((b, i) => [b[0], i]));
  const color = new THREE.Color();
  const geos = parts.map(([bone, center, size, hex]) => {
    const g = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const c = rest.get(bone)!;
    g.translate(c.x + center[0], c.y + center[1], c.z + center[2]);
    const n = g.attributes.position.count;
    color.set(hex).convertSRGBToLinear();
    const colors = new Float32Array(n * 3);
    const skinIndex = new Uint16Array(n * 4);
    const skinWeight = new Float32Array(n * 4);
    const bi = index.get(bone)!;
    for (let i = 0; i < n; i++) {
      colors.set([color.r, color.g, color.b], i * 3);
      skinIndex[i * 4] = bi;
      skinWeight[i * 4] = 1;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndex, 4));
    g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeight, 4));
    return g;
  });
  const merged = mergeGeometries(geos)!;
  geometryCache.set(parts, merged);
  return merged;
}

export function buildSwordGeometry(): THREE.BufferGeometry {
  // lâmina ao longo de +Z da mão; empunhadura centrada na mão
  const pieces: [V3, V3, string][] = [
    [[0, 0, -0.02], [0.045, 0.045, 0.22], W.leatherD],
    [[0, 0, -0.15], [0.07, 0.07, 0.06], W.gold],
    [[0, 0, 0.11], [0.3, 0.055, 0.06], W.gold],
    [[0, 0, 0.64], [0.085, 0.028, 1.0], "#dbe6f1"],
    [[0, 0.016, 0.62], [0.025, 0.01, 0.9], "#9fb1c4"],
    [[0, 0, 1.17], [0.05, 0.026, 0.07], "#dbe6f1"],
  ];
  const color = new THREE.Color();
  const geos = pieces.map(([c, s, hex]) => {
    const g = new THREE.BoxGeometry(...s);
    g.translate(...c);
    color.set(hex).convertSRGBToLinear();
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([color.r, color.g, color.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  });
  return mergeGeometries(geos)!;
}

export interface RigOptions {
  parts: Part[];
  material?: THREE.Material;
  sword?: boolean;
  swordMaterial?: THREE.Material;
}

export class Rig {
  group = new THREE.Group();
  mesh: THREE.SkinnedMesh;
  bones: Record<string, THREE.Bone> = {};
  boneList: THREE.Bone[] = [];
  sword: THREE.Mesh | null = null;
  material: THREE.Material;

  constructor(opts: RigOptions) {
    for (const [name, parent, off] of BONE_DEFS) {
      const b = new THREE.Bone();
      b.name = name;
      b.position.set(...off);
      if (parent) this.bones[parent].add(b);
      this.bones[name] = b;
      this.boneList.push(b);
    }
    this.material =
      opts.material ??
      new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new THREE.Color(0, 0, 0) });
    this.mesh = new THREE.SkinnedMesh(buildGeometry(opts.parts), this.material);
    this.mesh.add(this.bones.root);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(this.boneList));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    if (opts.sword) {
      const mat =
        opts.swordMaterial ??
        new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new THREE.Color(0, 0, 0) });
      this.sword = new THREE.Mesh(buildSwordGeometry(), mat);
      this.sword.position.set(0, -0.07, 0);
      this.sword.castShadow = true;
      this.bones.handR.add(this.sword);
    }
  }

  // copia a pose (ossos + transform) de outro rig — usado pelas "pós-imagens" fantasmas
  copyPoseFrom(src: Rig) {
    this.group.position.copy(src.group.position);
    this.group.quaternion.copy(src.group.quaternion);
    for (let i = 0; i < this.boneList.length; i++) {
      this.boneList[i].position.copy(src.boneList[i].position);
      this.boneList[i].quaternion.copy(src.boneList[i].quaternion);
    }
  }
}
