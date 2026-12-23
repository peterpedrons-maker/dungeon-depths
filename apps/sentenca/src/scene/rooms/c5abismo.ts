// CAPÍTULO 5 · SALA 13 · O ABISMO (docs/cap5/planta.md §§1, 5 e 6; DESIGN.md §§282 e 284). A peça inteira é ../abismo.ts, nas coordenadas desta sala
// (y 0 = o chão do fundo, -128; z 0 = a parede do sul; z -26 = a do norte, onde fica a beira da s4).
// POR ORA ELA SÓ É VISTA: da beira (s4, `views` em c5beira.ts). Ninguém entra: a boca do tobogã (s12) e a porta do fundo (s14) ainda não existem. O
// tobogã, o Escrivão, a gema e o Contador vêm com a s13 de verdade.
// OS SETE TÍTULOS A GIZ («já está escrito») moram aqui, na parede, em cima de cada boca: `AUTOS_ABISMO`, nos lugares de `TITULOS`.
import * as THREE from 'three';
import { AB, calhaPerto, fundoY, makeAbismo, TITULOS, type BocaId } from '../abismo';
import { makeEco, type EcoPose } from '../ecos';
import { usePalette } from '../fundo';
import { makeInscription } from '../inscription';
import { Kit } from '../kit';
import type { Ctx, Room } from '../types';
import { T } from '../../i18n';

// (narrador, docs/cap5/textos.md §2: um símbolo ou dois por boca, e cada um é verdade quando se chega lá)
const AUTOS_ABISMO: Record<BocaId, string> = { s6: 'ficar', s8: 'esperar', s12: 'alguem', s13: 'vir', s14: 'pousar', portao6: 'pequeno', boca6: 'dentro' };

// onde o dado bate, para quem o atira da beira (nas coordenadas do abismo): as quatro paredes, o teto e o meio-tubo da calha
export function dadoNoAbismo(p: THREE.Vector3, v: THREE.Vector3, e: number, R: number) {
  const bate = (eixo: 'x' | 'y' | 'z', lim: number, s: 1 | -1) => {
    if ((p[eixo] - lim) * s <= 0) return;
    p[eixo] = lim;
    if (v[eixo] * s > 0) v[eixo] *= -e;
  };
  bate('x', AB.X1 - R, 1);
  bate('x', AB.X0 + R, -1);
  bate('z', AB.Z1 - R, 1);
  bate('y', AB.TETO - 1.6 - R, 1);
  const c = calhaPerto(p.x, p.z);
  const y = c.y + Math.min(1.1, c.lat * c.lat) * 0.7;
  if (!c.fora && Math.abs(c.lat) < 1.5 && p.y < y + R && p.y > y - 0.9 && v.y < 0) {
    p.y = y + R;
    v.y *= -e;
  }
}

export function buildC5Abismo(ctx: Ctx): Room {
  usePalette(5);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const kit = new Kit('crypt');
  kit.lively = true;
  const ab = makeAbismo(kit, ctx, {});
  for (const [id, palavra] of Object.entries(AUTOS_ABISMO) as [BocaId, string][]) {
    const { p, n, h } = TITULOS[id];
    const ins = makeInscription(kit.group, { words: [palavra], x: p.x + n[0] * 0.04, y: p.y, z: p.z + n[1] * 0.04, nx: n[0], nz: n[1], size: Math.min(1.25, h - 0.2), age: 0.15, seed: 5400 + id.length * 7, chalk: true }, []);
    ins.chalk = true;
    kit.inscriptions.push(ins);
  }
  // OS ECOS JUNTO DO LAGO: quatro, parados, de frente para a água (vistos da beira, pequenos lá embaixo). Cada um fica no último palmo de pedra seca:
  // da parede para o meio, até a água
  const olha: EcoPose = { lean: 0.08, head: 0.4, armR: [0.06, 0.05, 0.12], armL: [0.06, 0.05, 0.12] };
  const agacha: EcoPose = { sit: 0.9, seat: 0.3, lean: 0.35, head: 0.5, armR: [0.8, 0.1, 0.4], armL: [0.8, 0.1, 0.4] };
  const ecos = ([[-10.4, -6, 1, 0.12, 0], [-10.2, -13.5, 1, -0.05, 1], [10.3, -15.5, -1, 0.1, 0], [10.5, -14, -1, 0, 0]] as const).map(([x0, z0, dx, dz, senta], i) => {
    let [x, z] = [x0 as number, z0 as number];
    for (let k = 0; k < 40 && fundoY(x + dx * 0.45, z + dz * 0.45) > AB.AGUA + 0.1; k++) (x += dx * 0.15), (z += dz * 0.15);
    const p = senta ? agacha : olha;
    const fig = makeEco({ x, y: Math.max(AB.AGUA, fundoY(x, z)), z, yaw: Math.atan2(dx, dz), keys: [[0, p], [0.55, { ...p, head: (p.head ?? 0) - 0.12, headYaw: 0.18 * (i % 2 ? 1 : -1) }]], period: 9 + i, delay: i * 2.3, n: 260, seed: 5500 + i * 13, gain: 2.2, limbs: 1.5 });
    kit.group.add(fig.points);
    return fig;
  });
  kit.bake();
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5abismo = { ab, acende: (on: boolean) => ab.braseiros.forEach((_, i) => ab.acende(i, on, true)) };

  return {
    chapter: 5,
    name: 'O Abismo', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('O chão fica para depois.', 'The floor comes later.', 'El suelo queda para después.'), // (narrador, docs/cap5/textos.md)
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: AB.Z0,
    entranceZ: 0,
    entranceY: AB.PARAPEITO,
    exit: { x: AB.X1, z: -12, dx: 1, dz: 0 },
    entry: { x: 8, z: 0, dx: 0, dz: -1 },
    linkedEntry: true, // (a s12, que entra por aqui, ainda não existe)
    start: V(8.2, 0, -9),
    startYaw: Math.PI / 2,
    // (a câmera corta em 40 m: a névoa fecha antes, e o corte nunca se vê)
    fog: { color: '#0a0814', near: 19, far: 38.5 },
    ambient: { color: 0x6e6890, intensity: 1.0 },
    boxes: [...kit.boxes],
    rects: () => [],
    ambience: { size: 1 },
    surfaceAt: (x, z) => (fundoY(x, z) < AB.AGUA ? 'water' : 'stone'),
    onStep(_k, x, z) {
      if (ab.molhado(x, z, fundoY(x, z))) ab.anel(x, z);
    },
    clampDie: dadoNoAbismo,
    groundY: (x, z, pes) => ab.chao(x, z, pes ?? 0) ?? fundoY(x, z),
    dieFloor: (x, z) => fundoY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      ab.update(dt, t);
      for (const e of ecos) e.update(t);
    },
    reset() {},
    isSolved: () => true,
    skip() {},
    dispose: () => ab.dispose(),
  };
}
