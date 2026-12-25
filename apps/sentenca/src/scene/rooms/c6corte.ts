// CAPÍTULO 6 · O CORTE (docs/cap6/arte.md): de uma sala vista de fora, por uma porta na parede do leste ou do oeste, desenham-se só as peças que a janela da porta deixa ver.
// O mesmo que `soPelaPorta` faz na s2 (c6porumtrizArte.ts), para qualquer porta dessas. Só o desenho: colisão e alvos não passam por aqui.
import * as THREE from 'three';
import { DH, DW } from '../kit';
import type { Kit } from '../kit';
import { cortaPeca } from '../corteSombra';

const F = 0.12; // a folga

// `dir`: para que lado, em x, fica a sala de quem olha pela porta (+1: a porta é a do oeste); `solta`: o que se mexe, e nunca se corta
export const pelaPortaX = (kit: Kit, P: { x: number; z: number; y: number; dir: 1 | -1 }, solta: (o: THREE.Object3D) => boolean) => pelaPorta(kit, { eixo: 'x', c: P.x, m: P.z, y: P.y, dir: P.dir }, solta);
// (uma peça que se mexe, ou que só chega depois, corta-se pela caixa que ela nunca passa: `userData.corte`, na sala)
// a porta em qualquer parede: no plano `eixo` = `c`, com o meio dela em `m` no outro eixo
export function pelaPorta(kit: Kit, P: { eixo: 'x' | 'z'; c: number; m: number; y: number; dir: 1 | -1 }, solta: (o: THREE.Object3D) => boolean) {
  const [e0, e1] = P.eixo === 'x' ? (['x', 'z'] as const) : (['z', 'x'] as const);
  const pecas: { g: THREE.Group; d: [number, number]; z: [number, number]; y: [number, number] }[] = [];
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  for (const o of [...kit.group.children]) {
    let fica = solta(o);
    o.traverse((q) => void (fica ||= !!(q as THREE.Light).isLight || !!(q as THREE.Points).isPoints || !!(q as THREE.Sprite).isSprite));
    if (fica) continue;
    const c = (o.userData.corte as THREE.Box3 | undefined) ?? new THREE.Box3().setFromObject(o).applyMatrix4(volta);
    const perto = P.dir > 0 ? c.min[e0] - P.c : P.c - c.max[e0];
    // (fica também o que atravessa a parede da porta, e as malhas da altura da sala, que por uma junta da pedra ainda davam um ponto na tela)
    if (c.isEmpty() || perto < -0.05 || c.max.y - c.min.y > 7) continue;
    const g = new THREE.Group();
    g.name = 'pelaPorta';
    g.add(o);
    kit.group.add(g);
    pecas.push({ g, d: [perto, P.dir > 0 ? c.max[e0] - P.c : P.c - c.min[e0]], z: [c.min[e1] - F, c.max[e1] + F], y: [c.min.y - F, c.max.y + F] });
  }
  return (olho: THREE.Vector3, dentro: boolean) => {
    const longe = P.dir * (P.c - olho[e0]); // (quanto falta para a parede da porta)
    if (dentro || longe < 0.6) {
      for (const p of pecas) cortaPeca(p.g, true);
      return;
    }
    // a janela, em inclinações: por metro para dentro, de quanto a quanto se vê
    const [z0, z1, y0, y1] = [P.m - DW - F - olho[e1], P.m + DW + F - olho[e1], P.y - F - olho.y, P.y + DH + DW + F - olho.y].map((v) => v / longe);
    const cruza = (p: number[], e: number, m: number[], a: number, b: number) => Math.min(e + a * p[0], e + a * p[1]) <= m[1] && Math.max(e + b * p[0], e + b * p[1]) >= m[0];
    for (const p of pecas) {
      const d = [longe + p.d[0], longe + p.d[1]];
      cortaPeca(p.g, cruza(d, olho[e1], p.z, z0, z1) && cruza(d, olho.y, p.y, y0, y1));
    }
  };
}

// os glifos de costas para o olho: a placa de cada um só tem frente, e de trás custava um desenho sem pôr nada na tela. (Pela camada, e não pelo `visible`, que é de quem os risca)
export function semCostas(kit: Kit) {
  const placas: { o: THREE.Mesh; p: THREE.Vector3; n: THREE.Vector3 }[] = [];
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  kit.group.traverse((q) => {
    const o = q as THREE.Mesh;
    if (!o.isMesh || (o as unknown as THREE.InstancedMesh).isInstancedMesh || o.renderOrder !== 1 || Array.isArray(o.material) || o.material.side !== THREE.FrontSide) return;
    const [pos, nor] = [o.geometry.attributes.position, o.geometry.attributes.normal];
    if (!nor || pos.count !== 4) return;
    const m = volta.clone().multiply(o.matrixWorld);
    placas.push({ o, p: new THREE.Vector3().fromBufferAttribute(pos, 0).applyMatrix4(m), n: new THREE.Vector3().fromBufferAttribute(nor, 0).transformDirection(m) });
  });
  return (olho: THREE.Vector3) => {
    for (const { o, p, n } of placas) {
      const frente = (olho.x - p.x) * n.x + (olho.y - p.y) * n.y + (olho.z - p.z) * n.z > -0.03;
      if (frente) o.layers.enable(0);
      else o.layers.disable(0);
    }
  };
}

// as MARCAS do que não é (as palavras apagadas de uma lâmina riscada, `apagada` em c6kit.ts), vistas de fora por uma porta: uma a uma, só as que a janela da porta deixa ver, e
// só de frente. A lâmina é alta demais para `pelaPorta`, e uma sala resolvida tem as marcas de todas. (Pela camada: o `visible` é de quem as risca)
export function marcasPelaPorta(kit: Kit, P: { eixo: 'x' | 'z'; c: number; m: number; y: number; dir: 1 | -1 }) {
  const [e0, e1] = P.eixo === 'x' ? (['x', 'z'] as const) : (['z', 'x'] as const);
  const marcas: { o: THREE.Mesh; p: THREE.Vector3; n: THREE.Vector3; c: THREE.Box3 }[] = [];
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  kit.group.traverse((q) => {
    const o = q as THREE.Mesh;
    if (!o.isMesh || o.renderOrder !== 0 || Array.isArray(o.material) || !o.material.transparent || o.material.side !== THREE.FrontSide || !o.userData.noShadow || !o.userData.noCollide) return;
    const [pos, nor] = [o.geometry.attributes.position, o.geometry.attributes.normal];
    if (!nor || pos.count !== 4) return;
    const m = volta.clone().multiply(o.matrixWorld);
    const c = new THREE.Box3();
    for (let i = 0; i < 4; i++) c.expandByPoint(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m));
    marcas.push({ o, c, p: new THREE.Vector3().fromBufferAttribute(pos, 0).applyMatrix4(m), n: new THREE.Vector3().fromBufferAttribute(nor, 0).transformDirection(m) });
  });
  return (olho: THREE.Vector3, dentro: boolean) => {
    const longe = P.dir * (P.c - olho[e0]);
    const tudo = dentro || longe < 0.6;
    const [z0, z1, y0, y1] = [P.m - DW - F - olho[e1], P.m + DW + F - olho[e1], P.y - F - olho.y, P.y + DH + DW + F - olho.y].map((v) => v / longe);
    for (const { o, c, p, n } of marcas) {
      const fora = (olho.x - p.x) * n.x + (olho.y - p.y) * n.y + (olho.z - p.z) * n.z; // (quanto o olho está para a frente da placa)
      // (vista de raspão, fica: o `polygonOffset` da escrita cresce sem limite de fio, e põe um ponto ou outro dela por cima da parede. A imagem tem de ser a mesma)
      let ve = tudo || Math.abs(fora) < 0.08 * p.distanceTo(olho);
      if (!ve && fora > 0) {
        const [a, b] = P.dir > 0 ? [c.min[e0] - olho[e0], c.max[e0] - olho[e0]] : [olho[e0] - c.max[e0], olho[e0] - c.min[e0]];
        ve = Math.min(z0 * a, z0 * b) <= c.max[e1] + F - olho[e1] && Math.max(z1 * a, z1 * b) >= c.min[e1] - F - olho[e1] && Math.min(y0 * a, y0 * b) <= c.max.y + F - olho.y && Math.max(y1 * a, y1 * b) >= c.min.y - F - olho.y;
      }
      if (ve) o.layers.enable(0);
      else o.layers.disable(0);
    }
  };
}
