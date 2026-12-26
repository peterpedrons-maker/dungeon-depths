import * as THREE from 'three';
import { makeCorpo } from '../src/scene/corpo';
import { writeFileSync } from 'node:fs';
const g = new THREE.Group();
const c = makeCorpo(new THREE.MeshBasicMaterial());
g.add(c.malha);
const out: unknown[] = [];
const snap = (nome: string, vista: number) => out.push({ nome, vista, pos: [...(c.malha.geometry.attributes.position.array as Float32Array)].map((x) => +x.toFixed(4)), n: Math.max(...(c.malha.geometry.index!.array as Uint16Array)) + 1 });
const corre = (s: number, o: { amp?: number; dado?: boolean; pitch?: number; yaw?: number; dir?: [number, number] }, b0 = 0) => {
  let bob = b0;
  for (let i = 0; i < s * 60; i++) {
    const v = 4.2 * (o.amp ?? 0);
    const [dx, dz] = o.dir ?? [0, -1];
    g.position.x += (dx * v) / 60; g.position.z += (dz * v) / 60;
    bob += (Math.PI * v) / 60 / 1.7;
    c.update(1 / 60, { yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, bob, amp: o.amp ?? 0, dado: o.dado ?? false });
  }
  return bob;
};
corre(1, { dado: true }); snap('parado, dado', 0); snap('parado, dado', 90);snap('parado 3/4', 40);
corre(1, {}); snap('sem dado', 0); snap('sem dado', 90);
let b = corre(1, { amp: 1, dado: true });
for (let i = 0; i < 6; i++) { b = corre(0.8095 / 6 , { amp: 1, dado: true }, b); snap('anda ' + i, 90); }
for (let i = 0; i < 3; i++) { b = corre(0.8095 / 6 , { amp: 1, dado: true }, b); snap('frente ' + i, 0); }
b = corre(0.6, { amp: 1, dir: [1, 0] }, b); snap('de lado', 0);
b = corre(0.62, { amp: 1, dir: [0, 1] }, b); snap('de re', 90);
corre(1, { dado: true }); corre(0.05, { dado: false }); snap('lanca', 90);
corre(1, { dado: true, pitch: -0.9 }); snap('olha baixo', 90);
writeFileSync(process.argv[2], JSON.stringify({ idx: [...(c.malha.geometry.index!.array as Uint16Array)], out }));
