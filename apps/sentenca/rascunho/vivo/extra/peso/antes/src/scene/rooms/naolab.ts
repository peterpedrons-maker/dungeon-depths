// A SALA DE TESTE DO ATRAVESSAR (?vitrine=nao; engine/nao.ts). FORA do jogo: não é salva nem conta nada. Só para exercitar o motor no navegador
// (tools/verify_nao_jogo.mjs): uma lâmina com frase, uma confirmada, uma lisa, uma pedra com peso numa placa, um braseiro (o fogo riscado apaga, e não
// acende enquanto), e uma prateleira com uma pedra que cai e segura a lâmina aberta.
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { makeBrazier } from '../brazier';
import { makePlate } from '../pesoFisica';
import { caixaDentro } from '../naoRegra';
import { caixa, comeca6, lamina, mats6, seis, TEMA6 } from './c6kit';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

const [X0, X1, Z0, Z1, H] = [-7, 7, -14, 2, 6];
export function buildNaoLab(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const M = mats6();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, kit.stone, 2 * ST));
  const bloco = (c: number[], mat: THREE.Material, solido = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(c[3] - c[0], c[4] - c[1], c[5] - c[2]), mat);
    m.position.set((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2);
    kit.group.add(m);
    kit.surfaces.push(m);
    if (solido) {
      boxes.push(caixa(c));
      if (c[1] < 1.6) rects.push([c[0], c[2], c[3], c[5]]);
    }
    return m;
  };
  bloco([X0 - 0.4, 0, Z0, X0, H, Z1], M.rocha);
  bloco([X1, 0, Z0, X1 + 0.4, H, Z1], M.rocha);
  bloco([X0, 0, -6.2, -5, H, -5.8], M.rocha); // (a parede com três vãos: a frase, a confirmada e a lisa)
  bloco([-3, 0, -6.2, -1, H, -5.8], M.rocha);
  bloco([1, 0, -6.2, 3, H, -5.8], M.rocha);
  bloco([5, 0, -6.2, X1, H, -5.8], M.rocha);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H });
  const door = buildDoor(kit, { x0: X0, x1: X1, z0: Z0, h: H, lamps: 0, connected: true });
  const braz = makeBrazier(kit, ctx, -4, -11, false, 1, 0);
  kit.bake();
  // a pedra em cima da lâmina da frase, numa prateleira
  const pedra = bloco([-3.9, 3.6, -6.4, -3.1, 4.4, -5.6], M.clara, false);
  const pBox = caixa([-3.9, 3.6, -6.4, -3.1, 4.4, -5.6]);
  boxes.push(pBox);
  const dentro = (b: Box) => () => caixaDentro([seis(b)], seis(pBox));
  const F = lamina(kit, { id: 'frase', eixo: 'z', c: -6, de: -5, ate: -3, alto: 3, palavras: ['eu', 'colocar', 'mesa'] }, 9100, () => dentro(SF)());
  const SF = caixa(seis(F.box));
  const C = lamina(kit, { id: 'conf', eixo: 'z', c: -6, de: -1, ate: 1, alto: 3, palavras: ['tempo', 'ir', 'conf'] }, 9110);
  const L = lamina(kit, { id: 'lisa', eixo: 'z', c: -6, de: 3, ate: 5, alto: 3, palavras: [] }, 9120);
  const Q = lamina(kit, { id: 'prateleira', eixo: 'z', c: -6, de: -5, ate: -3, y0: 3.1, alto: 0.45, nivel: 0.22, palavras: ['pedra', 'acima'] }, 9130);
  if (Q.risc) Q.risc.alvo = V(-4, 3.3, -5.9);
  boxes.push(F.box, C.box, L.box, Q.box);
  const plate = makePlate(kit, ctx, { x: 4, z: -10, load: () => !ctx.nao.riscada('peso'), quiet: () => true, contact: false });
  plate.force(true);
  const p2 = makePlate(kit, ctx, { x: 0, z: -2, quiet: () => true, contact: false });
  boxes.push(...plate.boxes, ...p2.boxes);
  const ped2 = bloco([3.5, 0.02, -10.5, 4.5, 1.0, -9.5], M.clara);
  let ardia = false;
  const RISC: Riscavel[] = [
    ...[F, C, L, Q].flatMap((l) => (l.risc ? [l.risc] : [])),
    { id: 'peso', caixa: caixa([3.5, 0, -10.5, 4.5, 1.05, -9.5]), alvo: V(4, 0.6, -10), corpo: () => [ped2], riscar: () => {} },
    // (o fogo de um braseiro: apaga, e enquanto riscado não acende; recolhido o dado, volta como estava)
    { id: 'fogo', caixa: caixa([-4.35, 0.75, -11.35, -3.65, 1.7, -10.65]), ativo: () => braz.lit || ctx.nao.naoE('fogo'), alvo: V(-4, 1.25, -11), riscar: (on) => (on ? ((ardia = braz.lit), braz.light(false, true)) : braz.light(ardia, true)) },
  ];
  const lab = { braz, placa: () => plate.down, p2: () => p2.down, pedra: () => pBox.min.y, frase: () => F.box.min.y > -1 };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__lab = lab;
  let v = 0;
  const poePedra = (y: number) => {
    pBox.min.y = y;
    pBox.max.y = y + 0.8;
    pedra.position.y = y + 0.4;
  };
  return {
    chapter: 6,
    name: 'Teste do Atravessar', // i18n-ok
    subtitle: T('teste', 'test', 'prueba'),
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables: [{ pos: V(0, 1.3, Z0), r: 1.6, label: T('Recusa', 'Refusal', 'Rechazo'), enabled: () => true, use: () => ctx.recusa() }],
    doorZ: Z0,
    entranceZ: Z1,
    start: V(0, 0, 0.5),
    startYaw: 0,
    fog: { color: '#0b0b0d', near: 10, far: 34 },
    ambient: { color: 0x9a9aa2, intensity: 2.2 },
    boxes: [...boxes, ...kit.boxes],
    eco: true,
    nao: true,
    autoAim: { raio: 13, chega: true },
    riscaveis: () => RISC,
    rects: () => [...rects, ...[F, C, L].flatMap((l) => l.rects()), ...(pBox.min.y < 1 ? [[pBox.min.x, pBox.min.z, pBox.max.x, pBox.max.z] as Rect] : []), ...kit.rects, ...entrance.rects(), ...door.rects(false)],
    clampDie(p, vel, e, R) {
      p.x = Math.max(X0 + R, Math.min(X1 - R, p.x));
      p.z = Math.max(Z0 + R, Math.min(Z1 - R, p.z));
      if (p.y > H - R && vel.y > 0) vel.y = -vel.y * e;
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => p2.holds(),
    update(dt, t) {
      kit.tick(dt, t);
      braz.update(t);
      plate.update(dt);
      p2.update(dt);
      const chao = !ctx.nao.naoE('prateleira') && pBox.min.y > 3 ? 3.6 : ctx.nao.naoE('frase') ? 0 : 3;
      if (pBox.min.y > chao) {
        v += 16 * dt;
        poePedra(Math.max(chao, pBox.min.y - v * dt));
      } else v = 0;
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      poePedra(3.6);
      braz.light(false, true);
      plate.force(true);
    },
    dispose() {},
  };
}
