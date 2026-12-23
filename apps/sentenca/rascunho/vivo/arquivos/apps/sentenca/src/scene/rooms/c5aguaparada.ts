// CAPÍTULO 5 · SALA 6 · ÁGUA PARADA (docs/cap5/planta.md; docs/cap5/textos.md §7; HISTORIA.md E5). CENA, sem puzzle: A NOTA.
// O LUGAR: um lago sem uma onda, que espelha a sala inteira. Entra-se pelo leste, numa sacada 3 m acima da água; uma escada desce para a margem do sul, onde
// fica a porta. Na parede do oeste, uma laje fora do alcance, com uma fenda escura atrás: é onde o Escrivão espera. Uma língua de pedra polida desce da
// laje até a margem, por cima do canto do lago: é por ela que a folha escorrega (`notaCena.ts`).
// Nada aqui pode parecer uma parede lisa de escrever (a nota fala da «parede lisa», do capítulo 7): polidos, só o chão, a laje e a língua.
import * as THREE from 'three';
import { superficie, Espelho } from '../agua';
import { ST } from '../arch';
import { arteAguaParada, POCA_DE_LUZ, rocha6, type Medidas6 } from './c5aguaparadaArte';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { planPlace } from '../plan';
import { AGUA5, andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';
import { vistaDoAbismo } from './c5varanda';
import { cenaNota } from './notaCena';
import type { Box, Ctx, Rect, Room } from '../types';
import { C5_NOTA } from '../../story/c5textos';

// Coordenadas LOCAIS (a sala está virada: d = 'S'): x para o OESTE, z negativo para o SUL; no mundo, x = 26 - x e y = 98 - z. y 0 = -109
const [X0, X1, Z0, Z1, H] = [-10, 10, -18, 0, 12];
const AG = 0.72; // o nível da água
const MARG = { y: 1, z1: -13 }; // a margem do sul, de parede a parede
const SAC = { y: 3, x1: -6.6, z0: -5.2 }; // a sacada da entrada
const ESC = { x1: -7.8, zLow: -11.2, n: 10 }; // a escada, junto da parede do leste
const LAJE = { x0: 8.1, z0: -8.4, z1: -4.6, y: 3.9 };
const FENDA = { z0: -7.3, z1: -5.7, h: 2.7, fundo: 13 };
const LINGUA = { a: [8.3, 3.9, -7.7], b: [6.3, 1, -13.7], w: 1.1 }; // do alto (na laje) ao pé (na margem)
const PARA: [number, number, number] = [1.4, MARG.y + 0.02, -15.6]; // onde a folha para
const ENT = -3;
const SAI = 2;

export function buildC5AguaParada(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.5, agua: [[X0 + 2, MARG.z1, X1, Z1]] });
  // (a forma da rocha, a luz e os objetos: c5aguaparadaArte.ts. Aqui, o que se pisa, o que segura o jogador e o dado, e a água)
  const M: Medidas6 = { sala: [X0, X1, Z0, Z1, H], agua: AG, marg: MARG, sac: SAC, esc: ESC, laje: LAJE, lingua: LINGUA, para: PARA, porta: SAI, beira: 0.85 };
  const ROCHA = rocha6(U, M, { brilho: 1.2, sulcos: 0.14 });
  const POLIDA = rocha6(U, M, { claro: 1.9, brilho: 1.8, sulcos: 0, lisa: true });
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const bloco = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = ROCHA, colide = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat);
    m.receiveShadow = true;
    kit.add(m);
    if (colide) boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    return m;
  };
  // (só segura, e recebe a mira do dado: quem se vê é a arte, que tem triângulos demais para a mira)
  const nada = new THREE.MeshBasicMaterial();
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), nada);
    m.visible = false;
    m.userData.noShadow = m.userData.noCollide = true;
    kit.group.add(m);
    kit.surfaces.push(m);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };

  // ══ A CASCA ══
  caixa(X0 - 0.6, -1, Z1, X1 + 0.6, H, Z1 + 0.6); // o norte
  rects.push([X0 - 0.6, Z1, X1 + 0.6, Z1 + 0.6]);
  caixa(X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.4, Z1 + 0.6); // o teto
  bloco(X0 - 0.45, -1, Z0, X0, SAC.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, ENT - 0.9, 3], [X0 - 0.45, ENT + 0.9, X0, Z1, 3]);
  bloco(X0 - 0.6, -1, Z0 - 0.45, X1 + 0.6, MARG.y, Z0); // o pé da parede da porta
  // o oeste, com a fenda por onde ele sai
  const yf = LAJE.y + FENDA.h;
  caixa(X1, -1, Z0 - 0.6, X1 + 0.6, H, FENDA.z0);
  caixa(X1, -1, FENDA.z1, X1 + 0.6, H, Z1 + 0.6);
  caixa(X1, -1, FENDA.z0, X1 + 0.6, LAJE.y, FENDA.z1);
  caixa(X1, yf, FENDA.z0, X1 + 0.6, H, FENDA.z1);
  bloco(X1 - 0.3, LAJE.y - 0.3, FENDA.z0 - 0.35, X1 + 2.2, LAJE.y - 0.004, FENDA.z1 + 0.35, POLIDA, false).userData.noCollide = true; // (o chão da fenda)
  rects.push([X1, Z0 - 0.6, X1 + 0.6, Z1 + 0.6]);
  curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1 }).dispose(); // (os cantos que seguram)
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: SAC.y, h: H - SAC.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', ENT, X0, X1, Z0, Z1) });
  const comS7 = !!planPlace('Boca Seca'); // i18n-ok (chave da planta: sem a s7, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: MARG.y, h: H - MARG.y, lamps: 0, connected: comS7, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('B', SAI, X0, X1, Z0, Z1) });

  // ══ O CHÃO: a sacada, a escada, a margem ══
  bloco(X0, -1, SAC.z0, SAC.x1, SAC.y, Z1, POLIDA);
  const dz = (SAC.z0 - ESC.zLow) / ESC.n;
  const sobe = (SAC.y - MARG.y) / ESC.n;
  for (let k = 0; k < ESC.n; k++) bloco(X0, -1, ESC.zLow + k * dz, ESC.x1, MARG.y + (k + 1) * sobe, ESC.zLow + (k + 1) * dz);
  caixa(X0, -1, MARG.z1, ESC.x1, MARG.y, ESC.zLow);
  caixa(X0, -1, Z0, X1, MARG.y, MARG.z1);
  bloco(X0, 0, MARG.z1 - M.beira, ESC.x1, MARG.y, ESC.zLow, POLIDA, false);
  bloco(X0, 0, Z0, X1 + 0.3, MARG.y, MARG.z1 - M.beira, POLIDA, false);
  // (a mureta baixa da sacada e a da escada)
  const mureta = (x0: number, y0: number, z0: number, x1: number, z1: number, alto = 0.36) => {
    caixa(x0, y0, z0, x1, y0 + alto, z1);
    rects.push([x0, z0, x1, z1]);
  };
  mureta(SAC.x1 - 0.2, SAC.y, SAC.z0, SAC.x1, Z1);
  mureta(ESC.x1, SAC.y, SAC.z0, SAC.x1 - 0.2, SAC.z0 + 0.2);
  // ══ O LAGO: não se entra nele ══
  rects.push([ESC.x1, MARG.z1, X1, SAC.z0], [SAC.x1, SAC.z0, X1, Z1]);
  bloco(ESC.x1 - 0.1, -1.1, MARG.z1 - 0.1, X1 + 0.6, -0.9, Z1 + 0.6); // (o fundo)
  // (a lâmina passa um pouco das bordas: a rocha em volta é cavada)
  const [BX, BZ] = [X1 + 0.6 - (ESC.x1 - 0.1), Z1 + 0.6 - (MARG.z1 - 0.3)];
  const geo = new THREE.PlaneGeometry(BX, BZ, 1, 1).rotateX(-Math.PI / 2).translate(ESC.x1 - 0.1 + BX / 2, AG, MARG.z1 - 0.3 + BZ / 2);
  {
    const P = geo.attributes.position;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) - ESC.x1, P.getZ(i) - MARG.z1);
  }
  const agua = superficie(kit, {
    geo,
    flow: [0, 0],
    turb: 0.012,
    scale: 0.5,
    foam: -0.6, // (nem um floco: a água não se mexe)
    edgeFoam: 0,
    width: X1 - ESC.x1,
    espelha: 1,
    f0: 0.42,
    turva: 2.6,
    ...AGUA5,
    beam: { ...POCA_DE_LUZ, r: 3.4, k: 0.16, color: 0x9a94c0 }, // (onde a luz da racha cai)
    mirror: new Espelho(V(1, AG, -6.5), 34, true), // (no celular também: o reflexo é a sala)
    sonda: { at: V(1, AG + 1.4, -7), box: [X0, -1, Z0, X1, H, Z1], perto: 30, esconde: () => gente }, // (sem ele: a foto é uma só, e ele vai embora)
  });

  // ══ A LAJE DELE E A LÍNGUA ══
  caixa(LAJE.x0, LAJE.y - 0.5, LAJE.z0, X1, LAJE.y, LAJE.z1);
  {
    const [a, b] = [V(LINGUA.a[0], LINGUA.a[1], LINGUA.a[2]), V(LINGUA.b[0], LINGUA.b[1], LINGUA.b[2])];
    const L = a.distanceTo(b);
    // (para o dado: degraus baixos no lugar da rampa; para o jogador: não se sobe nela)
    const N = 12;
    for (let i = 0; i < N; i++) {
      const p = a.clone().lerp(b, (i + 0.5) / N);
      boxes.push({ min: V(p.x - LINGUA.w / 2, p.y - 0.42, p.z - L / N / 2), max: V(p.x + LINGUA.w / 2, p.y - 0.04, p.z + L / N / 2) });
    }
    rects.push([b.x - LINGUA.w / 2, b.z + 0.2, b.x + LINGUA.w / 2, MARG.z1]);
  }

  // (um fogo só, às costas de quem chega: o resto é da luz da racha)
  kit.torch(X0 + 0.06, SAC.y + 2.3, -1.2, 1, 0, 0.7, 0xff9a3c, 16);
  boxes.push(...arteAguaParada(kit, M, ROCHA, POLIDA).boxes);

  const antes = kit.group.children.length;
  const cena = cenaNota(kit, ctx, {
    laje: { x: 8.95, y: LAJE.y, z: -6.6 },
    fenda: [[9.4, -6.5], [11.6, -6.5]],
    some: 10.2,
    lingua: [[LINGUA.a[0], LINGUA.a[1] + 0.03, LINGUA.a[2]], [7.3, 2.48, -10.7], [LINGUA.b[0], LINGUA.b[1] + 0.05, LINGUA.b[2]]],
    para: PARA,
    margem: (x, z, pes) => z < MARG.z1 + 1 && x > X0 + 0.4 && pes < MARG.y + 0.3,
    anel: () => agua.anel(7.7, -6.6, 1),
  });
  const gente = kit.group.children.slice(antes); // (ele, a folha e o pó)
  kit.bake();

  const naAgua = (x: number, z: number) => (z > SAC.z0 ? x > SAC.x1 : z > MARG.z1 && x > ESC.x1);
  const groundY = (x: number, z: number) => {
    if (z >= SAC.z0) return x <= SAC.x1 ? SAC.y : MARG.y;
    if (z <= ESC.zLow || x > ESC.x1) return MARG.y;
    return Math.min(SAC.y, MARG.y + Math.ceil((z - ESC.zLow) / dz - 1e-6) * sobe);
  };
  let doorK = 0;
  let fechada = false; // (a porta foi vista fechada: ao carregar um jogo em que ela já abriu, ela não soa)
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5agua = () => ({ ...cena.estado(), doorK, recarrega: () => ((doorK = 0), cena.recarrega()) });

  return {
    chapter: 5,
    name: 'Água Parada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C5_NOTA.legenda,
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: SAC.y,
    exitDy: MARG.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 1.1, SAC.y, ENT),
    startYaw: -Math.PI * 0.6, // (da entrada: o lago, e a laje do outro lado)
    views: [vistaDoAbismo([X0 - 2.2, SAC.y, ENT - 1, X0, SAC.y + 2.7, ENT + 1])], // (a entrada dá na varanda aberta: c5varanda.ts)
    fog: { color: '#0a0814', near: 18, far: 40 },
    ambient: { color: 0x7a74a4, intensity: 1.15 },
    boxes: [...boxes, ...kit.boxes],
    // (docs/cap5/som.md) nem um som de água até ele ir embora: só a pedra enorme em volta. Depois, uma gota rara, funda, do outro lado da parede do norte
    ambience: {
      size: 0.95,
      quiet: true,
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0.012, caverna: 0.05, windTone: 0.4, verbLP: 7600 },
      raros: [{ som: 'c5gota', cada: [20, 48], x: 3, y: -6, z: 7, r: 60, v: 1.3, quando: () => doorK >= 1 }],
    },
    surfaceAt: () => 'stone',
    interactables: cena.interactables,
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.6), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
      if (naAgua(p.x, p.z) && p.y < AG && vel.y < -0.8) {
        agua.anel(p.x, p.z, 1);
        vel.multiplyScalar(0.4);
      }
    },
    groundY,
    dieFloor: (x, z) => (naAgua(x, z) ? -0.9 : groundY(x, z)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      agua.update();
      cena.update(dt, t);
      if (!cena.porta()) fechada = true;
      else if (doorK < 1) {
        // (o som tem os mesmos 3,2 s: docs/cap5/som.md)
        if (doorK === 0 && fechada) ctx.sfx('lugar4', 'c5porta', V(SAI, MARG.y + 1, Z0), ctx.here() ? 1 : 0.3);
        doorK = Math.min(1, doorK + dt / 3.2);
      }
      door.setOpen(doorK);
    },
    reset() {},
    isSolved: () => cena.porta(),
    skip() {
      cena.acaba();
      doorK = 1;
    },
    dispose() {
      agua.dispose();
    },
  };
}
