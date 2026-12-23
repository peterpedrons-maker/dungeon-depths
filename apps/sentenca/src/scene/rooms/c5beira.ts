// CAPÍTULO 5 · SALA 4 · A BEIRA (docs/cap5/planta.md §§1, 2, 5 e 7; DESIGN.md §284). RESPIRO 1: sem puzzle.
// O LUGAR: uma faixa de pedra de 24 × 4,5 m na parede norte do abismo, sem mureta. O jogador vem do leste, sai pelo oeste e, no meio, olha: lá embaixo o
// lago, as calhas, os braseiros apagados e as portas onde ele ainda não chegou, já com os títulos a giz (rooms/c5abismo.ts, a sala vista daqui).
// O ATALHO: na parede do norte, uma escada sobe para o oeste até uma passagem que dá na s1 (a tampa de lá abre-se por baixo; a ligação `atalho-cap5`).
// O SINO da cidade toca uma vez, quando ele chega à borda (o filme da estrela; docs/cap5/historia_estrela.md).
import * as THREE from 'three';
import { folhaGeo, juntaPedras, pedraDoAbismo, fundoY, TITULOS } from '../abismo';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { solido } from './c4kit';
import { stairsX } from './shell';
import { andaLuz5, comeca5, luz5, rocha5, TEMA5 } from './c5arte';
import { dadoNoAbismo } from './c5abismo';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';
import { C5_BEIRA } from '../../story/c5textos';

const [X0, X1, Z0, Z1, H] = [-12, 12, -4.5, 0, 7];
const DO_ABISMO = { y: 24, z: -26 }; // (desta sala para o abismo: some; as duas têm o mesmo x)
const BORDA = -0.42; // até onde o pé vai
// a escada do atalho, encostada na parede do norte: sobe para o oeste até o patamar em frente à passagem (x -9, a mesma da s1)
const ESC = { z1: -3.1, xLow: -3.9, xHigh: -7.9, n: 12, y: 2.5, x0: -10.2 };
const VAO = { x: -9, w: 1.5, h: 2.6 };

export function buildC5Beira(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.7 });
  const ROCHA = rocha5(U, { brilho: 1.6, sulcos: 0.7 });
  const LISA = rocha5(U, { claro: 1.5, brilho: 1.6, sulcos: 0 });
  const ABIS = pedraDoAbismo();
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO (a pedra do abismo, na luz dele) E O TETO ══
  {
    const claro = (_x: number, _y: number, z: number) => 0.7 + 0.45 * Math.max(0, Math.min(1, (z + 30.5) / 4));
    const m = new THREE.Mesh(
      juntaPedras([
        folhaGeo({ o: V(X0 - 0.3, DO_ABISMO.y, DO_ABISMO.z - 0.42), u: V(1, 0, 0), v: V(0, 0, -1), lu: 24.6, lv: 4.4, cell: 0.8, amp: 0, k: claro }),
        folhaGeo({ o: V(X0 - 0.3, DO_ABISMO.y + H - 0.2, DO_ABISMO.z + Z0 - 0.3), u: V(1, 0, 0), v: V(0, 0, 1), lu: 24.6, lv: 5.2, cell: 0.9, amp: 0.5, seed: 32, k: 0.65 }),
      ]),
      ABIS,
    );
    m.position.set(0, -DO_ABISMO.y, -DO_ABISMO.z);
    m.userData.noShadow = true;
    m.receiveShadow = true;
    kit.add(m);
  }
  // ══ AS PAREDES: a do norte, com o vão do atalho no alto; as duas pontas, com a entrada e a saída ══
  const [vx0, vx1] = [VAO.x - VAO.w / 2, VAO.x + VAO.w / 2];
  const yv = ESC.y + VAO.h;
  solido(B, ROCHA, boxes, [], X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, ESC.y, Z0);
  solido(B, ROCHA, boxes, [], X0 - 0.6, ESC.y, Z0 - 0.6, vx0, yv, Z0);
  solido(B, ROCHA, boxes, [], vx1, ESC.y, Z0 - 0.6, X1 + 0.6, yv, Z0);
  solido(B, ROCHA, boxes, [], X0 - 0.6, yv, Z0 - 0.6, X1 + 0.6, H, Z0);
  rects.push([X0 - 0.6, Z0 - 0.6, vx0, Z0], [vx1, Z0 - 0.6, X1 + 0.6, Z0], [vx0, Z0 - 0.6, vx1, Z0, ESC.y]);
  // (a moldura gasta do vão)
  for (const x of [vx0 - 0.1, vx1 + 0.1]) {
    B.stone(0.2, VAO.h + 0.2, 0.7, LISA, x, ESC.y + (VAO.h + 0.2) / 2, Z0 - 0.22);
    boxes.push({ min: V(x - 0.1, ESC.y, Z0 - 0.57), max: V(x + 0.1, yv + 0.2, Z0 + 0.13) });
  }
  B.stone(VAO.w + 0.4, 0.22, 0.7, LISA, VAO.x, yv + 0.11, Z0 - 0.22);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: 0, h: H, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('R', -2.25, X0, X1, Z0, Z1) });
  const comS5 = !!planPlace('Ferrugem'); // i18n-ok (chave da planta: sem a s5, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS5, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('L', -2.25, X0, X1, Z0, Z1) });

  door.setOpen(1); // (respiro: aberta desde o começo)

  // ══ A ESCADA DO ATALHO ══
  boxes.push(...stairsX(kit, { z0: Z0, z1: ESC.z1, xLow: ESC.xLow, xHigh: ESC.xHigh, yHigh: ESC.y, n: ESC.n }));
  solido(B, LISA, boxes, rects, ESC.x0, 0, Z0, ESC.xHigh, ESC.y, ESC.z1);
  const dx = (ESC.xLow - ESC.xHigh) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const xa = ESC.xLow - (k + 1) * dx;
    rects.push([xa, ESC.z1 - 0.08, xa + dx, ESC.z1, ((k + 1) * ESC.y) / ESC.n]);
  }
  // (o parapeito baixo do patamar e da ponta dele)
  for (const [a0, b0, a1, b1] of [[ESC.x0, ESC.z1 - 0.14, ESC.xHigh, ESC.z1], [ESC.x0, Z0, ESC.x0 + 0.14, ESC.z1 - 0.14]]) {
    B.stone(a1 - a0, 0.7, b1 - b0, LISA, (a0 + a1) / 2, ESC.y + 0.35, (b0 + b1) / 2);
    boxes.push({ min: V(a0, ESC.y, b0), max: V(a1, ESC.y + 0.7, b1) });
    rects.push([a0, b0, a1, b1]);
  }

  // ══ A BORDA: não se cai. (o dado cai: `clampDie` e `dieFloor` seguem para o abismo) ══
  rects.push([X0 - 0.6, BORDA, X1 + 0.6, Z1 + 1]);

  kit.torch(4.5, 2.7, Z0 + 0.02, 0, 1, 0.7, 0xff9a3c, 14);
  B.flush(kit);
  kit.bake();

  const groundY = (x: number, z: number) => {
    if (z > ESC.z1 || x > ESC.xLow || x < ESC.x0) return 0;
    return x <= ESC.xHigh ? ESC.y : Math.min(ESC.y, (Math.ceil((ESC.xLow - x) / dx - 1e-6) * ESC.y) / ESC.n);
  };
  const noVazio = (z: number) => z > Z1 + 0.05;
  const tmp = new THREE.Vector3();
  // «JÁ ESTÁ ESCRITO.» E O SINO (docs/cap5/textos.md §§3.1 e 5): na borda, com um título a giz no meio da tela por 1,5 s (ou depois de 8 s ali, com
  // algum à vista), ele pensa. Três segundos depois de a fala sair, três badaladas da cidade, uma vez: vêm do vão do atalho, às costas dele
  const giz = Object.values(TITULOS).map((q) => V(q.p.x, q.p.y - DO_ABISMO.y, q.p.z - DO_ABISMO.z));
  let [naBorda, mirou, calado] = [0, 0, 0];
  let pensou = ctx.flag('beira5');
  const naBeira = (dt: number) => {
    if (!ctx.here() || ctx.paused()) return;
    if (!pensou) {
      const p = ctx.player.pos;
      if (p.z < BORDA - 1.4 || ctx.feetY() > 0.5) return void (naBorda = mirou = 0);
      naBorda += dt;
      const olhar = ctx.aim().d;
      let melhor = -1;
      for (const g of giz) melhor = Math.max(melhor, tmp.set(g.x - p.x, g.y - (ctx.feetY() + 1.6), g.z - p.z).normalize().dot(olhar));
      mirou = melhor > 0.97 ? mirou + dt : 0;
      if (mirou < 1.5 && !(naBorda > 8 && melhor > 0.8)) return;
      pensou = true;
      ctx.milestone('beira5');
      ctx.say([{ who: 'thought', text: C5_BEIRA }], { block: false });
    } else if (!ctx.flag('sino5')) {
      calado += dt;
      if (calado < 7.5) return; // (a fala dura uns 4 s)
      ctx.milestone('sino5');
      ctx.sfx('sino', 'a3', V(VAO.x, ESC.y + 1.5, Z0 - 6), 0.5);
    }
  };

  return {
    chapter: 5,
    name: 'A Beira', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A água demora a cair.', 'The water takes its time falling.', 'El agua tarda en caer.'), // (narrador, docs/cap5/textos.md)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    links: [{ id: 'atalho-cap5', at: { x: VAO.x, z: Z0 - 0.6, dx: 0, dz: -1 }, y: ESC.y, own: true }],
    views: [{ room: 'O Abismo', box: [X0, -10, Z1 - 0.3, X1, H, Z1 + 0.3] }], // i18n-ok (chave da planta)
    start: V(X1 - 1.2, 0, -2.25),
    startYaw: Math.PI * 0.62, // (de quem vem do leste: a borda e o vazio à esquerda)
    fog: { color: '#0a0814', near: 19, far: 38.5 },
    ambient: { color: 0x6e6890, intensity: 1.3 },
    boxes: [...boxes, ...kit.boxes],
    // (a queda sai da pedra debaixo dos pés e bate no lago, 24 m abaixo)
    ambience: { size: 1, fontes: [{ som: 'queda', x: 0, y: -12, z: 1.5, r: 30, v: 0.8, lp: 1500 }] },
    surfaceAt: () => 'stone',
    interactables: [],
    rects: () => [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      if (noVazio(p.z)) {
        // (caiu da borda: o abismo decide, nas coordenadas dele)
        tmp.set(p.x, p.y + DO_ABISMO.y, p.z + DO_ABISMO.z);
        dadoNoAbismo(tmp, vel, e, R);
        p.set(tmp.x, tmp.y - DO_ABISMO.y, tmp.z - DO_ABISMO.z);
        return;
      }
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y < -0.4) return bb('z', Z1 + R, 1); // (já lá embaixo: não volta por dentro da parede)
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
    },
    groundY,
    dieFloor: (x, z) => (noVazio(z) ? fundoY(x, z + DO_ABISMO.z) - DO_ABISMO.y : groundY(x, z)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      door.setOpen(1);
      naBeira(dt);
    },
    reset() {},
    isSolved: () => true, // (respiro: nada a resolver)
    skip() {},
    dispose() {},
  };
}
