// AS PEÇAS DO CAPÍTULO 6 (graybox do enigmista; a forma final é do cenógrafo: docs/cap6/arte.md). A LÂMINA: uma folha de pedra em pé com uma frase
// (riscável; com CONFIRMADO, o dado quica) ou lisa (nunca foi dita). A PEDRA: um bloco que cai. A COISA RISCÁVEL pequena (uma frase numa parede).
import * as THREE from 'three';
import { THEMES } from '../textures';
import { strataTexture, usePalette } from '../fundo';
import type { Kit } from '../kit';
import type { Inscription } from '../inscription';
import type { Box, Rect, Riscavel } from '../types';
import { semONao } from '../caladoRegra';
import { Desfaz, emCinza, pedra6, pontosDoQueNaoE, type Fio6, type Luz6, type Pedra6 } from './c6arte';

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
  vao?: number; // o espaço entre as palavras, em símbolos (sem ele, o de toda a escrita da Casa: 0,55): para a frase que não caberia na pedra
  tamanho?: number; // a altura das letras (m; sem ele, até 0,5, conforme o comprimento da pedra)
}
export const ESPESSURA = 0.14;
export const caixaLamina = (l: LaminaDef): number[] => (l.eixo === 'x' ? [l.c - ESPESSURA / 2, l.y0 ?? 0, l.de, l.c + ESPESSURA / 2, (l.y0 ?? 0) + l.alto, l.ate] : [l.de, l.y0 ?? 0, l.c - ESPESSURA / 2, l.ate, (l.y0 ?? 0) + l.alto, l.c + ESPESSURA / 2]);

export interface Lamina {
  id: string;
  risc: Riscavel | null; // null = lisa
  box: Box;
  rects(): Rect[];
  corpo: THREE.Group;
  anda(dt: number): void; // (com a arte) a onda que a desfaz e a refaz, e a luz da frase
}
// (chamar DEPOIS do `kit.bake()`: ela some inteira quando não é)
// (`o`: a sala que veste as lâminas de outro jeito: a pele, e a forma, que não pode sair da caixa)
export function lamina(kit: Kit, l: LaminaDef, seed: number, ocupado?: () => boolean, luz?: Luz6, o: { pele?: Pedra6; letra?: [number, number]; forma?: (w: number, h: number, d: number) => THREE.BufferGeometry } = {}): Lamina {
  const c = caixaLamina(l);
  const box = caixa(c);
  const solido = caixa(c);
  const [w, h, d] = [c[3] - c[0], c[4] - c[1], c[5] - c[2]];
  const corpo = new THREE.Group();
  const geo = o.forma?.(w, h, d) ?? new THREE.BoxGeometry(w, h, d);
  if (!o.forma) {
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const L = Math.max(w, d);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (L / 2), uv.getY(i) * (h / 2));
  }
  // (com a arte: a pedra em folhas, que se abre numa onda; docs/cap6/arte.md)
  const D = luz ? new Desfaz(Math.max(w, d), h) : null;
  if (D) {
    const p = geo.attributes.position as THREE.BufferAttribute;
    geo.setAttribute('aQ', new THREE.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => [(l.eixo === 'x' ? p.getZ(i) : p.getX(i)) + D.w / 2, p.getY(i) + h / 2]).flat(), 2));
  }
  const pele = luz && D ? pedra6(luz, { desfaz: D, tom: l.palavras.at(-1) === 'conf' ? 0.82 : 1, veios: { v: new THREE.Vector2((l.y0 ?? 0) + (l.nivel ?? 1.9) - 0.75, (l.y0 ?? 0) + (l.nivel ?? 1.9) + 0.75), k: 1 }, ...o.pele }) : mats6().lamina;
  const folha = new THREE.Mesh(geo, pele);
  folha.position.set((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2);
  folha.userData.noPlan = true;
  corpo.add(folha);
  kit.surfaces.push(folha);
  kit.group.add(corpo);
  const some = new THREE.Group(); // o que se vê quando ela não é: a folha quase nada, e a frase apagada
  const vulto = D ? pontosDoQueNaoE(D, new THREE.PlaneGeometry(D.w, h), { alto: Math.min(8, h * 1.6) }) : new THREE.Mesh(geo, mats6().nada);
  vulto.position.copy(folha.position);
  vulto.userData.noPlan = vulto.userData.noCollide = vulto.userData.noShadow = true;
  some.add(vulto);
  const resto = D ? new THREE.Mesh(geo, pele) : null; // (a pedra que ainda não se abriu, enquanto a onda passa)
  if (D && resto) {
    vulto.geometry.setAttribute('aQ', new THREE.Float32BufferAttribute([0, h, D.w, h, 0, 0, D.w, 0], 2));
    vulto.geometry.setAttribute('aS', new THREE.Float32BufferAttribute([D.w, h, D.w, h, D.w, h, D.w, h], 2));
    if (l.eixo === 'x') vulto.rotation.y = -Math.PI / 2;
    resto.position.copy(folha.position);
    resto.visible = false; // (a leitura não olha se o pai se vê: uma malha opaca acesa aqui taparia a vista)
    resto.userData.noPlan = resto.userData.noCollide = resto.userData.noShadow = true;
    some.add(resto);
  }
  some.visible = false;
  kit.group.add(some);
  const letras: THREE.Material[] = [];
  const fios: Fio6[] = [];
  // a frase, dos dois lados, repetida ao longo dela com um vão largo (docs/cap6/textos.md §3.1, regra 8)
  if (l.palavras.length) {
    const L = l.ate - l.de;
    const S = l.tamanho ?? Math.min(0.5, (L * 0.85) / (l.palavras.length * 1.12));
    const n = Math.max(1, Math.floor(L / (l.palavras.length * S * 1.12 + 2.4)));
    for (let k = 0; k < n; k++) {
      const a = l.de + ((k + 0.5) * L) / n;
      for (const lado of [-1, 1]) {
        const p = l.eixo === 'x' ? [l.c + lado * (ESPESSURA / 2 + 0.012), a, lado, 0] : [a, l.c + lado * (ESPESSURA / 2 + 0.012), 0, lado];
        const ins = kit.inscribe({ words: l.palavras, x: p[0], y: (l.y0 ?? 0) + (l.nivel ?? 1.9), z: p[1], nx: p[2], nz: p[3], size: S, vao: l.vao, age: 0.12, seed: seed + k * 2 + (lado > 0 ? 1 : 0) });
        if (luz) for (const q of ins.panels) letras.push(emCinza(q.mat, ...(o.letra ?? ([1.5] as const))));
        apagada(ins, corpo, some, !!luz, !!o.letra);
      }
    }
    if (luz) {
      const y = (l.y0 ?? 0) + (l.nivel ?? 1.9);
      for (const lado of [-1, 1]) {
        const N = l.eixo === 'x' ? V(lado, 0, 0) : V(0, 0, lado);
        const em = (a: number) => (l.eixo === 'x' ? V(l.c + (lado * ESPESSURA) / 2, y, a) : V(a, y, l.c + (lado * ESPESSURA) / 2));
        fios.push(luz.linha(em(l.de + 0.3), em(l.ate - 0.3), N, { forca: l.palavras.at(-1) === 'conf' ? 2.5 : 3.1, alcance: 5.4, frases: n }));
      }
    }
  }
  if (luz && (l.y0 ?? 0) < 0.1) luz.rego(c[0] - 0.05, c[2] - 0.05, c[3] + 0.05, c[5] + 0.05);
  const poe = (on: boolean) => {
    corpo.position.y = on ? 0 : LONGE;
    some.visible = !on;
    box.min.y = on ? c[1] : LONGE;
    box.max.y = on ? c[4] : LONGE + 0.01;
  };
  const risc: Riscavel | null = l.palavras.length
    ? { id: l.id, caixa: caixa(c), confirmado: l.palavras.at(-1) === 'conf', solido: [solido], ocupado, corpo: () => [corpo], riscar: (on) => poe(!on), espera: D ? (on) => D.espera(on) : undefined }
    : null;
  let e = true;
  if (risc) {
    const r0 = risc.riscar;
    risc.riscar = (on, onde) => {
      e = !on;
      r0(on);
      if (!D || !resto) return;
      D.risca(on, on && onde ? [(l.eixo === 'x' ? onde.z : onde.x) - l.de, onde.y - c[1]] : undefined);
      resto.visible = on;
    };
    if (D) risc.semPontos = true;
  }
  const anda = (dt: number) => {
    if (!D || !resto || !D.anda(dt)) return;
    for (const f of fios) f.liga(1 - D.k);
    for (const m of letras) m.opacity = 1 - D.k;
    if (D.aberta) resto.visible = false;
  };
  return { id: l.id, risc, box, corpo, anda, rects: () => (e ? [[c[0], c[2], c[3], c[5], c[4], c[1] > 0.1 ? c[1] : undefined] as Rect] : []) };
}
// as malhas da frase vão com o corpo; a cópia escura fica no lugar dela enquanto a coisa não é
export function apagada(ins: Inscription, corpo: THREE.Group, some: THREE.Group, cinza = false, aoFogo = false) {
  for (const { mesh, mat } of ins.panels) {
    corpo.add(mesh);
    const m = new THREE.Mesh(mesh.geometry, mat.clone());
    (m.material as THREE.MeshLambertMaterial).color.multiplyScalar(0.35);
    (m.material as THREE.MeshLambertMaterial).emissive.multiplyScalar(0.15);
    // (a cópia do material traz a marca de já estar em cinza, mas não a conta: à luz fria não se nota; ao pé do fogo, a marca saía castanha. Só onde a sala o pede, para as outras ficarem iguais)
    if (aoFogo) (m.material as THREE.Material).userData.cinza6 = false;
    if (cinza) emCinza(m.material as THREE.MeshLambertMaterial);
    m.position.copy(mesh.position);
    m.quaternion.copy(mesh.quaternion);
    m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
    some.add(m);
  }
}
// uma FRASE numa parede (de uma porta, de um nome): riscada, ela não diz nada; a parede fica
export function frase(kit: Kit, id: string, ins: Inscription, o: { confirmado?: boolean; riscar?: (on: boolean) => void; luz?: Fio6 } = {}): Riscavel & { meia: THREE.Vector3 } {
  const some = new THREE.Group();
  const corpo = new THREE.Group();
  kit.group.add(some, corpo);
  if (o.luz) for (const q of ins.panels) emCinza(q.mat, 1.5);
  apagada(ins, corpo, some, !!o.luz);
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
      o.luz?.liga(on ? 0 : 1);
      o.riscar?.(on);
    },
  };
}
// O NÃO DE DENTRO DA PALAVRA `p` de uma frase (SEM = NÃO + COM; docs/cap6/puzzles.md §4.1), para as salas depois da s3 (a s3 tem o dela, com a arte): riscado, some
// o primeiro símbolo (fica a cópia escura), e a leitura e o caderno leem a palavra que sobra. `corpo` = o grupo da frase (`frase(...).corpo()[0]`)
export function naoDeDentro(id: string, ins: Inscription, p: number, corpo: THREE.Object3D, muda?: (on: boolean) => void): Riscavel {
  const q = ins.panels[p];
  const inteira = q.mesh.geometry as THREE.PlaneGeometry;
  const { width: w, height: h } = inteira.parameters;
  const metade = (k: 0 | 1) => {
    const g = new THREE.PlaneGeometry(w / 2, h).translate(((k - 0.5) * w) / 2, 0, 0);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + k) / 2);
    return g;
  };
  const resto = metade(1);
  const escuro = q.mat.clone();
  escuro.userData = {};
  escuro.color.multiplyScalar(0.35);
  escuro.emissive.multiplyScalar(0.15);
  const apagado = new THREE.Mesh(metade(0), escuro);
  apagado.position.copy(q.mesh.position);
  apagado.quaternion.copy(q.mesh.quaternion);
  apagado.visible = false;
  apagado.userData.noPlan = apagado.userData.noCollide = apagado.userData.noShadow = true;
  corpo.add(apagado);
  const palavra = q.id!;
  const nua = semONao(palavra)!;
  const i = ins.words.indexOf(palavra);
  const c = V(-w / 4, 0, 0).applyQuaternion(q.mesh.quaternion).add(q.mesh.position);
  const nx = Math.abs(ins.normal.x) > 0.5;
  const m = V(nx ? 0.14 : w / 4, h / 2, nx ? w / 4 : 0.14);
  return {
    id,
    caixa: { min: c.clone().sub(m), max: c.clone().add(m) },
    pedaco: true,
    alvo: c.clone(),
    corpo: () => [corpo],
    riscar(on) {
      q.mesh.geometry = on ? resto : inteira;
      q.id = on ? nua : palavra;
      ins.words[i] = q.id;
      apagado.visible = on;
      muda?.(on);
    },
  };
}
