// CAPÍTULO 5 · SALA 10 · ENCOSTA, na tela «Sofá» (docs/cap5/planta.md; docs/cap5/textos.md §13). RESPIRO 2, sem puzzle: a conversa a giz com o Escrivão.
// O LUGAR: um banco de pedra comprido, encostado na parede do leste, de frente para quem entra, com o encosto gasto na forma de muita gente. Por cima do encosto,
// seis casas de pontos numa fila; à direita delas, 1,5 m de pedra lisa em que só ele escreve. A saída fica à esquerda, aberta desde o começo.
// O que se vê: c5encostaArte.ts. Nada aponta a fila (nem luz própria, nem aro aceso com ela vazia), e nenhum outro lugar da sala se parece com um lugar de escrever.
import * as THREE from 'three';
import { ST } from '../arch';
import { Batch } from '../peso';
import { c4Mats } from './c4kit';
import { CASA_F, casaPontos, type CasaPontos } from './c4casaPontos';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { planPlace } from '../plan';
import { andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';
import { arteEncosta, rocha10 } from './c5encostaArte';
import { cenaSofa, type CasaAro } from './sofaCena';
import { C5_SOFA } from '../../story/c5textos';
import type { Box, Ctx, Rect, Room } from '../types';

// Coordenadas LOCAIS (d = 'N'): x para o LESTE, z positivo para o SUL; no mundo, x = 67 + x e y = 144 + z. y 0 = -114
const [X0, X1, Z0, Z1, H] = [-9, 9, -18, 0, 8];
const PAT = { y: 1, x1: -6.4, z0: -9.4, z1: -4.6 }; // o patamar da entrada (oeste)
const DEG = { n: 3, passo: 0.36 };
const ENT = -7;
const SAI = -16;
const SOFA = { x0: 8.35, z0: -11.75, z1: -5.2, y: 0.46, encosto: 1.16 }; // o assento e o alto do encosto
const FILA = { y: 1.56, z: -9.6, passo: 0.6 };
const DELE = { z0: -7.7, z1: -6.2, y0: 1.24, y1: 1.86 };

export function buildC5Encosta(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const M = c4Mats();
  const B = new Batch();
  const U = luz5({ frio: 1.2 });
  const ROCHA = rocha10(U);
  const LISA = rocha10(U, { claro: 1.3, sulcos: 0 });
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

  // ══ A CASCA ══
  boxes.push({ min: V(X0 - 0.6, -0.5, Z0 - 0.6), max: V(X1 + 0.6, 0, Z1 + 0.6) }); // o chão (o desenho: a arte)
  bloco(X0 - 0.6, H, Z0 - 0.6, X1 + 0.6, H + 0.4, Z1 + 0.6);
  bloco(X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.5);
  bloco(X0 - 0.6, 0, Z0 - 0.5, X1 + 0.6, H, Z0);
  rects.push([X0 - 0.6, Z1, X1 + 0.6, Z1 + 0.5], [X0 - 0.6, Z0 - 0.5, X1 + 0.6, Z0]);
  bloco(X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, ENT - 0.9, 1], [X0 - 0.45, ENT + 0.9, X0, Z1, 1]);
  kit.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 3.3 }), ROCHA));
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', ENT, X0, X1, Z0, Z1) });
  const comS11 = !!planPlace('Quem Vem Lá'); // i18n-ok (chave da planta: sem a s11, o corredor da saída acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, y0: 0, h: H, lamps: 0, connected: comS11, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SAI, X0, X1, Z0, Z1) });

  // ══ O PATAMAR E OS DEGRAUS ══
  bloco(X0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1, LISA);
  const sobe = PAT.y / DEG.n;
  for (let k = 1; k < DEG.n; k++) bloco(PAT.x1 + (k - 1) * DEG.passo, 0, PAT.z0, PAT.x1 + k * DEG.passo, PAT.y - k * sobe, PAT.z1, LISA);
  // (os dois lados do patamar e dos degraus: do chão, ninguém entra na pedra; de cima, desce-se por onde se quiser)
  for (const z of [PAT.z0, PAT.z1 - 0.08])
    for (let k = 0; k < DEG.n; k++) rects.push([k ? PAT.x1 + (k - 1) * DEG.passo : X0, z, PAT.x1 + k * DEG.passo, z + 0.08, PAT.y - k * sobe]);
  const groundY = (x: number, z: number) => {
    if (z < PAT.z0 || z > PAT.z1) return 0;
    if (x <= PAT.x1) return PAT.y;
    const k = Math.floor((x - PAT.x1) / DEG.passo) + 1;
    return k < DEG.n ? PAT.y - k * sobe : 0;
  };

  // ══ O SOFÁ ══ o assento, o encosto (só um palmo para fora da parede) e os dois braços
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  caixa(SOFA.x0, 0, SOFA.z0, X1, SOFA.y, SOFA.z1);
  caixa(X1 - 0.12, SOFA.y, SOFA.z0, X1, SOFA.encosto, SOFA.z1);
  for (const z of [SOFA.z0 - 0.28, SOFA.z1]) caixa(SOFA.x0 - 0.04, 0, z, X1, SOFA.y + 0.24, z + 0.28);
  rects.push([SOFA.x0 - 0.04, SOFA.z0 - 0.28, X1, SOFA.z1 + 0.28]);

  // ══ A FILA ══ seis casas de pontos, e o aro que acende fraco onde se lê um símbolo
  const comAro = (c: CasaPontos): CasaAro => {
    const f = CASA_F + 0.03;
    const forma = new THREE.Shape([new THREE.Vector2(-f, -f), new THREE.Vector2(f, -f), new THREE.Vector2(f, f), new THREE.Vector2(-f, f)]);
    const d = f - 0.025;
    forma.holes.push(new THREE.Path([new THREE.Vector2(-d, -d), new THREE.Vector2(-d, d), new THREE.Vector2(d, d), new THREE.Vector2(d, -d)]));
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb454, transparent: true, opacity: 0, depthWrite: false });
    const aro = new THREE.Mesh(new THREE.ShapeGeometry(forma), mat);
    aro.position.copy(c.c).addScaledVector(c.n, 0.03);
    aro.rotation.y = Math.atan2(c.n.x, c.n.z);
    aro.userData.noCollide = aro.userData.noPlan = true;
    kit.group.add(aro);
    return { ...c, mat };
  };
  const casas = Array.from({ length: 6 }, (_, i) => comAro(casaPontos(kit, B, M, boxes, X1, FILA.y, FILA.z + (i - 2.5) * FILA.passo, -1, 0)));

  // ══ A PAREDE DELE ══ uma laje lisa e escura. Não é superfície: o giz do jogador não pega nela. E o resto do que se vê
  const arte = arteEncosta(kit, U, { caixa: { X0, X1, Z0, Z1 }, sofa: SOFA, dele: DELE }, boxes, rects);

  kit.torch(X0 + 0.06, PAT.y + 2.2, -3.6, 1, 0, 0.8, 0xff9a3c, 20);
  kit.torch(X1 - 0.06, 2.7, -13.6, -1, 0, 0.8, 0xff9a3c, 20);
  B.flush(kit);
  kit.bake();

  const cena = cenaSofa(kit, ctx, {
    casas,
    face: X1,
    assento: { y: SOFA.y, beira: SOFA.x0 },
    ponta: SOFA.z1 - 0.55,
    norte: SOFA.z0 + 0.5,
    parede: { z: (DELE.z0 + DELE.z1) / 2, y: 1.69, gasta: 1.4 },
  });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5sofa = () => ({ ...cena.estado(), casas: casas.map((c) => ({ c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray() })) });

  door.setOpen(1);
  return {
    chapter: 5,
    name: 'Encosta', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C5_SOFA.legenda,
    quieta: true,
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 1.1, PAT.y, ENT),
    startYaw: -Math.PI / 2,
    fog: { color: '#0b0914', near: 18, far: 40 },
    ambient: { color: 0x7c7496, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    // o mais quieto e mais seco do capítulo até aqui; dali para a frente o abismo volta (docs/cap5/textos.md §13.10)
    // (enquanto ele está ali, nada solto soa: nem a Casa respira)
    ambience: { size: 0.34, quiet: true, semMusica: true, quarto: { air: 0, trickle: 0, trickleNear: 0, dripBase: 0, windTone: 0.35, verbLP: 2400, sizeK: 0.5, nearK: 0.85, caverna: 0.01 }, silencio: () => cena.presente() },
    surfaceAt: () => 'stone',
    interactables: [],
    rects: () => [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects()],
    clampDie(p, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    semPergunta: () => cena.presente(),
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      arte.anda(t);
      cena.update(dt, t);
      arte.luz.shadow = ctx.here(); // (de outra sala, este fogo disputava a vaga de luz com sombra, e a cada troca o mapa era refeito)
      if (cena.mexeu(dt)) arte.luz.mexe = true; // (a sombra dele, na parede, anda com ele)
    },
    reset() {},
    isSolved: () => true, // (nada a resolver: a saída está aberta desde o começo)
    skip() {
      cena.acaba();
    },
    dispose() {},
  };
}
