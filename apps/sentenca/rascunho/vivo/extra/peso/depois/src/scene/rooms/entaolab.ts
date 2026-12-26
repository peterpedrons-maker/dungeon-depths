// A SALA DE TESTE DO DESLIZAR (?vitrine=entao; engine/entao.ts). FORA do jogo: não é salva nem conta nada. Só para exercitar o motor no navegador
// (tools/verify_entao_jogo.mjs): uma alavanca, uma placa, dois marcos, um braseiro atrás de uma grade com fresta e um bloco no caminho.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { makeBrazier } from '../brazier';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

const [X0, X1, Z0, Z1, H] = [-6, 6, -14, 2, 4];
export function buildEntaoLab(ctx: Ctx): Room {
  const kit = new Kit('umida');
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, kit.stone, 2 * ST));
  const solido = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, cor = 0x55506a) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), lambert(null, cor));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    kit.add(m);
    boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
    if (y0 < 1.6) rects.push([x0, z0, x1, z1]);
    return m;
  };
  solido(X0 - 0.4, 0, Z0, X0, H, Z1);
  solido(X1, 0, Z0, X1 + 0.4, H, Z1);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H });
  const door = buildDoor(kit, { x0: X0, x1: X1, z0: Z0, h: H, lamps: 2, connected: true });
  // a grade (z -8), com a fresta embaixo
  for (let x = X0 + 0.2; x < X1; x += 0.4) solido(x - 0.03, 0.55, -8.03, x + 0.03, 3, -7.97, 0x2a2a34);
  rects.push([X0, -8.1, X1, -7.9]);
  solido(-3.5, 0, -6.5, -2.5, 1, -5.5); // o bloco no caminho de L a N
  const braz = makeBrazier(kit, ctx, 0, -12.2, false, 1, 0);
  let alavanca = false;
  let baques = 0;
  const lev = solido(-4.6, 0, -3.3, -4.4, 1.1, -3.1, 0x8a6a40);
  const placa = solido(2.4, 0, -4.6, 3.6, 0.02, -3.4, 0x706890);
  boxes.pop();
  rects.pop();
  const V = (x: number, z: number) => new THREE.Vector3(x, 0, z);
  const PS: Parada[] = [
    { id: 'L', tipo: 'estado', ponto: V(-4, -3.8), ativa: () => alavanca, disparar: () => void (alavanca = true), corpo: () => [lev] },
    { id: 'M', tipo: 'marco', ponto: V(0, -4) },
    { id: 'P', tipo: 'instante', ponto: V(3, -4), ativa: () => (ctx.die.face === 2 && ctx.die.state === 'rest' && ctx.die.pos.distanceTo(V(3, -4)) < 0.9) || (ctx.eco.here && ctx.eco.face === 2 && ctx.eco.pos.distanceTo(V(3, -4)) < 0.9), disparar: () => void baques++, corpo: () => [placa] },
    { id: 'N', tipo: 'marco', ponto: V(-3, -10) },
    { id: 'B', tipo: 'estado', ponto: V(0, -11.2), ativa: () => braz.lit, disparar: () => (braz.light(true, true), ctx.sfx('spread')) },
  ];
  kit.group.userData.lab = { baques: () => baques, puxa: () => (alavanca = true), bate: () => ctx.entao.aconteceu('P'), paradas: PS };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__lab = kit.group.userData.lab;
  return {
    chapter: 5,
    name: 'Teste do Deslizar', // i18n-ok
    subtitle: T('teste', 'test', 'prueba'),
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables: [{ pos: new THREE.Vector3(-4.5, 1, -3.2), r: 1.6, label: T('Puxar', 'Pull', 'Tirar'), enabled: () => !alavanca, use: () => void (alavanca = true) }],
    doorZ: Z0,
    entranceZ: Z1,
    start: new THREE.Vector3(0, 0, 0.5),
    startYaw: 0,
    fog: { color: '#0b0a12', near: 8, far: 30 },
    ambient: { color: 0x8078a0, intensity: 1.6 },
    boxes: [...boxes, ...kit.boxes],
    eco: true,
    entao: true,
    paradas: () => PS,
    polido: [[-5.5, -13, 5.5, -2, 0]],
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(false)],
    clampDie(p, vel, e, R) {
      p.x = Math.max(X0 + R, Math.min(X1 - R, p.x));
      p.z = Math.max(Z0 + R, Math.min(Z1 - R, p.z));
      if (p.y > H - R && vel.y > 0) vel.y = -vel.y * e;
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => ctx.die.face === 2 && ctx.die.pos.distanceTo(V(3, -4)) < 0.9,
    update(dt, t) {
      kit.tick(dt, t);
      braz.update(t);
    },
    reset() {
      ctx.eco.clear();
      ctx.entao.limpar();
      alavanca = false;
      baques = 0;
      braz.light(false, true);
    },
    dispose() {},
  };
}
