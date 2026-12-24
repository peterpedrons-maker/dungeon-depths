// AS PEÇAS DO CAPÍTULO 6 (graybox do enigmista; a forma final é do cenógrafo: docs/cap6/arte.md). A LÂMINA: uma folha de pedra em pé com uma frase
// (riscável; com CONFIRMADO, o dado quica) ou lisa (nunca foi dita). A PEDRA: um bloco que cai. A COISA RISCÁVEL pequena (uma frase numa parede).
import * as THREE from 'three';
import { THEMES } from '../textures';
import { strataTexture, usePalette } from '../fundo';
import type { Kit } from '../kit';
import type { Inscription } from '../inscription';
import type { Box, Rect, Riscavel } from '../types';

export const TEMA6 = 'lamina';
export function comeca6() {
  usePalette(6);
  const cor = (h: string) => new THREE.Color(h).convertLinearToSRGB().toArray().map((v) => Math.round(v * 255)) as [number, number, number];
  THEMES[TEMA6] ??= { stone: [cor('#606066'), cor('#6a6a70'), cor('#56565c'), cor('#646469')], mortar: '#1a1a1e', floor: [cor('#4c4c52'), cor('#56565c'), cor('#434348')], floorGap: '#141417' };
}
let mats: { lamina: THREE.MeshLambertMaterial; rocha: THREE.MeshLambertMaterial; clara: THREE.MeshLambertMaterial; ferro: THREE.MeshLambertMaterial; nada: THREE.MeshBasicMaterial } | null = null;
export const mats6 = () => (mats ??= {
  lamina: new THREE.MeshLambertMaterial({ map: strataTexture(611, [104, 104, 108], { bands: 2, veins: 1, vertical: true, speck: 0.01 }), emissive: 0x0c0c0e }),
  rocha: new THREE.MeshLambertMaterial({ color: 0x4c4c52, emissive: 0x08080a }),
  clara: new THREE.MeshLambertMaterial({ color: 0x9a9a9e, emissive: 0x101012 }),
  ferro: new THREE.MeshLambertMaterial({ color: 0x3a3a3e, emissive: 0x060608 }),
  nada: new THREE.MeshBasicMaterial({ color: 0x9aa0a8, transparent: true, opacity: 0.12, depthWrite: false, fog: true }), // (o que não é)
});
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const caixa = (c: number[]): Box => ({ min: V(c[0], c[1], c[2]), max: V(c[3], c[4], c[5]) });
export const seis = (b: Box): [number, number, number, number, number, number] => [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
const LONGE = -500; // (o que não é sai do caminho da mira e do dado)

export interface LaminaDef {
  id: string;
  eixo: string; // 'x' = no plano x = c, ao longo de z; 'z' = no plano z = c, ao longo de x
  c: number;
  de: number;
  ate: number;
  y0?: number;
  alto: number;
  palavras: string[]; // [] = lisa: nunca foi dita
  nivel?: number; // a altura da escrita (m; padrão 1,9)
}
export const ESPESSURA = 0.14;
export const caixaLamina = (l: LaminaDef): number[] => (l.eixo === 'x' ? [l.c - ESPESSURA / 2, l.y0 ?? 0, l.de, l.c + ESPESSURA / 2, (l.y0 ?? 0) + l.alto, l.ate] : [l.de, l.y0 ?? 0, l.c - ESPESSURA / 2, l.ate, (l.y0 ?? 0) + l.alto, l.c + ESPESSURA / 2]);

export interface Lamina {
  id: string;
  risc: Riscavel | null; // null = lisa
  box: Box;
  rects(): Rect[];
  corpo: THREE.Group;
}
// (chamar DEPOIS do `kit.bake()`: ela some inteira quando não é)
export function lamina(kit: Kit, l: LaminaDef, seed: number, ocupado?: () => boolean): Lamina {
  const c = caixaLamina(l);
  const box = caixa(c);
  const solido = caixa(c);
  const [w, h, d] = [c[3] - c[0], c[4] - c[1], c[5] - c[2]];
  const corpo = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  {
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const L = Math.max(w, d);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (L / 2), uv.getY(i) * (h / 2));
  }
  const folha = new THREE.Mesh(geo, mats6().lamina);
  folha.position.set((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2);
  folha.userData.noPlan = true;
  corpo.add(folha);
  kit.surfaces.push(folha);
  kit.group.add(corpo);
  const some = new THREE.Group(); // o que se vê quando ela não é: a folha quase nada, e a frase apagada
  const vulto = new THREE.Mesh(geo, mats6().nada);
  vulto.position.copy(folha.position);
  vulto.userData.noPlan = vulto.userData.noCollide = vulto.userData.noShadow = true;
  some.add(vulto);
  some.visible = false;
  kit.group.add(some);
  // a frase, dos dois lados, repetida ao longo dela com um vão largo (docs/cap6/textos.md §3.1, regra 8)
  if (l.palavras.length) {
    const L = l.ate - l.de;
    const S = Math.min(0.5, (L * 0.85) / (l.palavras.length * 1.12));
    const n = Math.max(1, Math.floor(L / (l.palavras.length * S * 1.12 + 2.4)));
    for (let k = 0; k < n; k++) {
      const a = l.de + ((k + 0.5) * L) / n;
      for (const lado of [-1, 1]) {
        const p = l.eixo === 'x' ? [l.c + lado * (ESPESSURA / 2 + 0.012), a, lado, 0] : [a, l.c + lado * (ESPESSURA / 2 + 0.012), 0, lado];
        const ins = kit.inscribe({ words: l.palavras, x: p[0], y: (l.y0 ?? 0) + (l.nivel ?? 1.9), z: p[1], nx: p[2], nz: p[3], size: S, age: 0.12, seed: seed + k * 2 + (lado > 0 ? 1 : 0) });
        apagada(ins, corpo, some);
      }
    }
  }
  const poe = (on: boolean) => {
    corpo.position.y = on ? 0 : LONGE;
    some.visible = !on;
    box.min.y = on ? c[1] : LONGE;
    box.max.y = on ? c[4] : LONGE + 0.01;
  };
  const risc: Riscavel | null = l.palavras.length
    ? { id: l.id, caixa: caixa(c), confirmado: l.palavras.at(-1) === 'conf', solido: [solido], ocupado, corpo: () => [corpo], riscar: (on) => poe(!on) }
    : null;
  let e = true;
  if (risc) {
    const r0 = risc.riscar;
    risc.riscar = (on) => ((e = !on), r0(on));
  }
  return { id: l.id, risc, box, corpo, rects: () => (e ? [[c[0], c[2], c[3], c[5], c[4], c[1] > 0.1 ? c[1] : undefined] as Rect] : []) };
}
// as malhas da frase vão com o corpo; a cópia escura fica no lugar dela enquanto a coisa não é
export function apagada(ins: Inscription, corpo: THREE.Group, some: THREE.Group) {
  for (const { mesh, mat } of ins.panels) {
    corpo.add(mesh);
    const m = new THREE.Mesh(mesh.geometry, mat.clone());
    (m.material as THREE.MeshLambertMaterial).color.multiplyScalar(0.35);
    (m.material as THREE.MeshLambertMaterial).emissive.multiplyScalar(0.15);
    m.position.copy(mesh.position);
    m.quaternion.copy(mesh.quaternion);
    m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
    some.add(m);
  }
}
// uma FRASE numa parede (de uma porta, de um nome): riscada, ela não diz nada; a parede fica
export function frase(kit: Kit, id: string, ins: Inscription, o: { confirmado?: boolean; riscar?: (on: boolean) => void } = {}): Riscavel & { meia: THREE.Vector3 } {
  const some = new THREE.Group();
  const corpo = new THREE.Group();
  kit.group.add(some, corpo);
  apagada(ins, corpo, some);
  some.visible = false;
  const b = new THREE.Box3().setFromObject(corpo);
  b.expandByVector(V(Math.abs(ins.normal.x) > 0.5 ? 0.06 : 0.1, 0.12, Math.abs(ins.normal.z) > 0.5 ? 0.06 : 0.1));
  return {
    id,
    caixa: { min: b.min.clone(), max: b.max.clone() },
    confirmado: o.confirmado,
    alvo: ins.center.clone(),
    corpo: () => [corpo],
    meia: b.getSize(V(0, 0, 0)).multiplyScalar(0.5),
    riscar(on) {
      corpo.position.y = on ? LONGE : 0;
      some.visible = on;
      o.riscar?.(on);
    },
  };
}
