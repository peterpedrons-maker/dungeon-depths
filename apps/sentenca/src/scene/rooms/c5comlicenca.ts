// CAPÍTULO 5 · SALA 8 · COM LICENÇA (docs/cap5/puzzles.md §8; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_comlicenca.mjs`). Em forma simples: só com ?cap5=1.
// A PORTA COMO PUZZLE: ela é mais uma pedra do chão. Caem «quem anda é o que eu empurro» e «a porta se abre».
// O LUGAR: um chão polido de 7 × 8 casas, com um caminho de pedra em volta. Nele, duas pedras baixas, duas grandes e seis pilares; no vão da saída, no sul, uma
// pedra alta com a argola. A verga: «PORTA IGUAL PEDRA CONFIRMADO».
// A REGRA (src/scene/licencaRegra.js, a MESMA do verificador): empurrada, a pedra escorrega até bater; se bate noutra, para, e a outra segue. A mão só move as
// baixas; as grandes e a porta, só um baque.
// O JULGAMENTO: «Tentar abrir» (a argola): se a pedra ainda está no vão, a Casa recusa e tudo volta ao lugar. É também o jeito de recomeçar.
// O LUGAR DO ESCRIVÃO (docs/cap5/textos.md §8.1; a cena é do narrador e do cenógrafo): `SALA.escrivao`. Ele espera a leste da porta; a parede do leste é a do
// Contador; no fim dela, ao norte, a laje por onde ele sai. Nenhuma pedra chega a 2 m dele nem do caminho; o puzzle não sabe que ele existe.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { cenaLicenca } from './licencaCena';
import { C5_LICENCA } from '../../story/c5textos';
import { argola } from '../argola';
import { solido } from './c4kit';
import { stairs } from './shell';
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { olhaPara } from './c5kit';
import { abriu, atras, DIRS, empurra, type Dir, type PedraRegra } from '../licencaRegra';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 45,5 + x e y = 124 + z (src/scene/planta_cap5.json). y 0 = o chão (-111).
// `tabuleiro`: a casa (c, r) tem o meio em x = x0 + c × casa, z = z0 - r × casa; c 0 é a do oeste, r 0 a da parede da porta.
const SALA = {
  "sala": "Com Licença",
  "planta": {"nivel": -111, "largura": 15, "comprimento": 14, "teto": 8},
  "caixa": {"X0": -7.5, "X1": 7.5, "Z0": -14, "Z1": 0},
  "mundo": {"origem": [45.5, 124.0], "nota": "x do mundo = 45,5 + x; y do mundo = 124 + z", "entrada": {"parede": "W", "z": -2.0, "de": "a s7; entra-se a -110, num patamar 1 m acima do chão"}, "saida": {"parede": "S", "x": 0.5, "para": "a s9"}},
  "patamar": {"rect": [-7.5, -3.0, -6.25, 0], "y": 1.0, "escada": {"x0": -7.4, "x1": -6.3, "zLow": -4.4, "n": 4}},
  "caminho": 0.14,
  "tabuleiro": {"W": 7, "H": 8, "casa": 1.5, "x0": -5.5, "z0": -0.75, "porta": [4, 0], "pilares": [[0, 0], [2, 2], [3, 3], [5, 4], [6, 0], [6, 1]], "fechado": [0, 1, 2]},
  "pedras": [
    {"id": "A", "tipo": "leve", "c": 5, "r": 7},
    {"id": "B", "tipo": "leve", "c": 5, "r": 6},
    {"id": "G", "tipo": "grande", "c": 1, "r": 7},
    {"id": "H", "tipo": "grande", "c": 1, "r": 6},
    {"id": "P", "tipo": "porta", "c": 4, "r": 0}
  ],
  "medidas": {"leve": 0.6, "grande": 0.65, "porta": 0.85, "altoLeve": 0.86, "altoGrande": 1.5, "altoPorta": 2.72, "altoPilar": 1.05},
  "verga": ["porta", "igual", "pedra", "conf"],
  "escrivao": {"espera": [4.95, -1.0], "caminho": [[4.95, -1.0], [6.35, -3.0], [6.5, -7.5], [7.5, -8.6], [8.9, -8.6]], "laje": [7.5, -8.6], "larguraDaLaje": 1.1, "altoDaLaje": 2.4, "contador": {"parede": "E", "de": -1.25, "ate": -7.4}},
  "vel": 6.5,
  "solucao": ["AO", "BN", "AL", "AS", "BO", "BS", "BS", "BL", "BS", "BL"],
  "custo": {"empurrao": 5, "recusa": 6, "volta": 6, "pensar": 1200}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const [px0, pz0, px1, pz1] = SALA.patamar.rect;
const PY = SALA.patamar.y;
const ESC = SALA.patamar.escada;
const TB = SALA.tabuleiro;
const MD = SALA.medidas;
const CAM = SALA.caminho;
const X = (c: number) => TB.x0 + c * TB.casa;
const Z = (r: number) => TB.z0 - r * TB.casa;
const BX0 = X(0) - TB.casa / 2; // a beira do chão polido
const BX1 = X(TB.W - 1) + TB.casa / 2;
const BZ0 = Z(TB.H - 1) - TB.casa / 2;
const PEDRAS = SALA.pedras as PedraRegra[];
const MEIA = { leve: MD.leve, grande: MD.grande, porta: MD.porta };
const FUNDO = { leve: MD.leve, grande: MD.grande, porta: 0.5 }; // (a meia grossura, em z)
const ALTO = { leve: MD.altoLeve, grande: MD.altoGrande, porta: MD.altoPorta };

export function buildC5ComLicenca(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.2 });
  const ROCHA = rocha5(U, { brilho: 1.2 });
  const LISA = rocha5(U, { claro: 2.5, brilho: 1.6, sulcos: 0, neutra: true }); // (o que anda, a porta também, é da mesma pedra clara; o que não anda é a rocha da parede)
  const BRUTA = rocha5(U, { claro: 0.72, brilho: 0.4 });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO POLIDO, o caminho em volta (um dedo mais alto), O TETO E AS PAREDES ══
  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, seed: 5801 })));
  for (const [x0, z0, x1, z1] of [[X0, Z0, BX0, pz0], [BX0, Z0, BX1, BZ0], [BX1, Z0, X1, Z1]]) solido(B, kit.slab, boxes, [], x0, 0, z0, x1, CAM, z1);
  // as juntas do chão, uma laje por casa: é o que deixa contar de longe onde cada pedra vai parar
  const JUNTA = new THREE.MeshBasicMaterial({ color: 0x0e0c16 });
  const junta = (x0: number, z0: number, x1: number, z1: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.035, x1 - x0), Math.max(0.035, z1 - z0)).rotateX(-Math.PI / 2), JUNTA);
    m.position.set((x0 + x1) / 2, 0.006, (z0 + z1) / 2);
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
  };
  for (let c = 0; c <= TB.W; c++) junta(X(c) - TB.casa / 2, BZ0, X(c) - TB.casa / 2, Z1);
  for (let r = 0; r <= TB.H; r++) junta(BX0, Z(r) + TB.casa / 2, BX1, Z(r) + TB.casa / 2);
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  ceu.position.set(0, H, (Z0 + Z1) / 2);
  kit.add(ceu);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  // o leste, com a passagem do Escrivão: uma laje igual às outras (a cena, licencaCena.ts, é quem a abre; o jogador não passa por ela)
  const ES = SALA.escrivao;
  const [lz0, lz1, ly] = [ES.laje[1] - ES.larguraDaLaje / 2, ES.laje[1] + ES.larguraDaLaje / 2, CAM + ES.altoDaLaje];
  B.stone(0.6, H, lz0 - Z0, ROCHA, X1 + 0.3, H / 2, (Z0 + lz0) / 2);
  B.stone(0.6, H, Z1 + 0.6 - lz1, ROCHA, X1 + 0.3, H / 2, (lz1 + Z1 + 0.6) / 2);
  B.stone(0.6, H - ly, lz1 - lz0, ROCHA, X1 + 0.3, (H + ly) / 2, (lz0 + lz1) / 2);
  boxes.push({ min: V(X1, 0, Z0), max: V(X1 + 0.6, H, Z1 + 0.6) });
  rects.push([X1, Z0, X1 + 0.6, Z1 + 0.6, H]);
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PY, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, pz0, PY], [X0 - 0.45, pz1, X0, Z1, PY]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PY, h: H - PY, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS9 = !!planPlace('Bem Encerado'); // i18n-ok (chave da planta: sem a s9, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS9, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  door.slab.visible = false; // (não há folha: quem fecha o vão é a pedra)
  door.slab.traverse((o) => (o.visible = false));
  kit.inscribe({ words: SALA.verga, x: SALA.mundo.saida.x, y: 3.5, z: Z1 - 0.02, nx: 0, nz: -1, size: 0.52, plaque: true, age: 0.15, seed: 5802 });

  // ══ O PATAMAR e a escada (para o norte), com o parapeito do lado do chão polido ══
  solido(B, kit.slab, boxes, rects, px0, 0, pz0, px1, PY, pz1);
  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: pz0, yLow: CAM, yHigh: PY, n: ESC.n }));
  solido(B, kit.slab, boxes, rects, px1 - 0.05, 0, ESC.zLow, px1 + 0.07, CAM + 0.7, pz0);
  B.stone(0.12, 0.7, pz1 - pz0, kit.slab, px1 - 0.06, PY + 0.35, (pz0 + pz1) / 2);
  boxes.push({ min: V(px1 - 0.12, PY, pz0), max: V(px1, PY + 0.7, pz1) });
  rects.push([px1 - 0.12, pz0, px1, pz1]);
  const dp = (pz0 - ESC.zLow) / ESC.n;

  // ══ OS PILARES: a rocha que ninguém cortou ══
  for (const [c, r] of TB.pilares) solido(B, BRUTA, boxes, rects, X(c) - 0.74, 0, Z(r) - 0.74, X(c) + 0.74, MD.altoPilar, Math.min(Z1, Z(r) + 0.74));

  // ══ AS PEDRAS ══
  const pedras = PEDRAS.map((p, i) => {
    const g = new THREE.Group();
    const [a, f, h] = [MEIA[p.tipo], FUNDO[p.tipo], ALTO[p.tipo]];
    const b = new THREE.Mesh(new THREE.BoxGeometry(2 * a, h, 2 * f), LISA);
    b.position.y = h / 2;
    b.castShadow = b.receiveShadow = true;
    g.add(b);
    kit.group.add(g);
    kit.surfaces.push(b);
    if (p.tipo === 'porta') argola(g, 0, 1.3, -f - 0.004, Math.PI, { chapa: true });
    const caixa: Box = { min: V(0, 0, 0), max: V(0, h, 0) };
    boxes.push(caixa);
    return { i, id: p.id, tipo: p.tipo, g, a, f, h, caixa, x: 0, z: 0, pos: V(0, 0.8, 0), tranco: 0, dir: [0, 0] as [number, number] };
  });
  // a soleira: sobe quando a pedra da porta sai, e segura o vão aberto (nenhuma outra entra nele)
  const soleira = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), new THREE.MeshLambertMaterial({ color: 0x4c4856, emissive: 0x07060a }));
  soleira.position.set(X(TB.porta[0]), -0.1, Z(0) - 0.62);
  soleira.userData.noCollide = soleira.userData.noPlan = true;
  kit.group.add(soleira);
  // ══ A JANELA alta do norte (dá para o abismo; o desenho é do cenógrafo) ══
  const janela = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.4), new THREE.MeshBasicMaterial({ color: 0x2c3054 }));
  janela.position.set(0, 3.5 + 1.2, Z0 + 0.02);
  janela.userData.noCollide = janela.userData.noPlan = true;
  kit.group.add(janela);

  // ══ A LUZ ══
  kit.torch(X0 + 0.02, 3.4, -9.0, 1, 0, 0.3, 0xff9a3c, 18);
  kit.torch(3.6, 3.0, Z0 + 0.02, 0, 1, 1.4, 0xff9a3c, 16);
  kit.light(0.5, 5.6, -3.4, 0xb8b4d4, 52);
  kit.light(-0.6, 6.0, -9.4, 0xa8b0dc, 56);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.8, alto: 1.2, altoS: 0.8 }), ROCHA));
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let E: PedraRegra[] = PEDRAS.map((p) => ({ ...p }));
  let fila: { i: number; de: number[]; para: number[] }[] = []; // o que ainda vai andar, na ordem
  let anda = 0; // m já andados no 1º da fila
  let solved = false;
  let doorK = 0;
  let solK = 0;
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  // com o vão aberto, ele é como um pilar para as pedras (a soleira)
  const regra = () => (solved ? { ...TB, pilares: [...TB.pilares, TB.porta] } : TB);
  const poe = (k: number) => {
    const p = pedras[k];
    const e = Math.sin(Math.min(1, p.tranco) * Math.PI) * 0.03;
    p.g.position.set(p.x + p.dir[0] * e, 0, p.z - p.dir[1] * e);
    p.caixa.min.set(p.x - p.a, 0, p.z - p.f);
    p.caixa.max.set(p.x + p.a, p.h, p.z + p.f);
    p.pos.set(p.x, 0.8, p.z);
  };
  const poeTudo = () => {
    pedras.forEach((p, k) => {
      p.x = X(E[k].c);
      p.z = Z(E[k].r) + (p.tipo === 'porta' ? 0.15 : 0);
      p.tranco = 0;
      poe(k);
    });
  };
  const poeInicio = () => {
    E = PEDRAS.map((p) => ({ ...p }));
    fila = [];
    anda = 0;
    poeTudo();
  };
  poeInicio();
  // de que lado da pedra o jogador está encostado, olhando para ela: a direção em que a mão a empurra (null = de nenhum)
  const lado = (k: number): Dir | null => {
    const p = pedras[k];
    const o = ctx.player.pos;
    const [dx, dz] = [o.x - p.x, o.z - p.z];
    const emX = Math.abs(dx) - p.a > Math.abs(dz) - p.f;
    const dir: Dir = emX ? (dx < 0 ? 'L' : 'O') : dz > 0 ? 'N' : 'S';
    if (emX ? Math.abs(dx) > p.a + 0.95 || Math.abs(dz) > p.f + 0.2 : Math.abs(dz) > p.f + 0.95 || Math.abs(dx) > p.a + 0.2) return null;
    const [vx, vr] = DIRS[dir];
    if (!olhaPara(ctx, vx, -vr) || ctx.feetY() > 0.5) return null;
    return atras(TB, E[k].c, E[k].r, dir) ? dir : null;
  };
  const mao = (k: number) => {
    const dir = lado(k);
    if (!dir || fila.length || ctx.dark() > 0.02) return;
    const mov = empurra(regra(), E, k, dir);
    pedras[k].dir = DIRS[dir];
    if (!mov.length || mov[0].i !== k) {
      // (a mão bate, a pedra não sai: ou é pesada, ou o baque passou para a do lado)
      pedras[k].tranco = 0.001;
      soa(mov.length ? 'pedra' : 'emperra', pedras[k].pos, 0.6);
    }
    if (mov.length) soa('calhaAnda', pedras[mov[0].i].pos, 0.7);
    fila = mov;
    anda = 0;
  };
  // o que a pedra que passa encontra no chão vai em cima dela (o dado, parado no caminho)
  const carrega = (p: (typeof pedras)[number], dx: number, dz: number) => {
    if (ctx.die.state !== 'rest') return;
    const d = ctx.die.pos;
    const R = ctx.die.R;
    if (Math.abs(d.x - p.x) > p.a + R || Math.abs(d.z - p.z) > p.f + R || d.y > p.h + 2 * R) return;
    if (d.y < p.h) d.set(p.x, p.h + R, p.z);
    else (d.x += dx), (d.z += dz);
  };
  const estado = () => ({ pedras: E.map((p) => `${p.id}${p.c}${p.r}`).join(' '), movendo: fila.length > 0, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5licenca = () => ({ ...estado(), porta: doorK, SALA, onde: Object.fromEntries(pedras.map((p) => [p.id, [p.x, p.z]])), lados: pedras.map((p, k) => p.id + (lado(k) ?? '')) });

  // ══ ELE (docs/cap5/textos.md §8; licencaCena.ts): a espera, o que o dado diz, os catorze passos e o Contador na parede do leste ══
  const cena = cenaLicenca(kit, ctx, {
    espera: ES.espera as [number, number],
    olha: [X0, SALA.mundo.entrada.z],
    caminho: ES.caminho.slice(1) as [number, number][],
    y: CAM,
    parede: { origin: V(X1, CAM, ES.contador.de), u: V(0, 0, 1), n: V(-1, 0, 0), passo: (ES.contador.de - ES.contador.ate) / 11, dir: -1 },
    laje: { x: X1, z: ES.laje[1], larg: ES.larguraDaLaje, alto: ES.altoDaLaje, mat: ROCHA },
    soleira: (x, z) => solved && Math.abs(x - SALA.mundo.saida.x) < 0.9 && z > Z1 - 0.9,
    aberta: () => solved,
  });
  boxes.push(cena.corpo);
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5cena8 = () => cena.estado();

  const groundY = (x: number, z: number) => {
    if (x <= px1 && z >= pz0) return PY;
    if (x <= ESC.x1 && x >= ESC.x0 && z > ESC.zLow) return Math.min(PY, CAM + (Math.ceil((z - ESC.zLow) / dp - 1e-6) * (PY - CAM)) / ESC.n);
    return x > BX0 && x < BX1 && z > BZ0 ? 0 : CAM;
  };
  const acoes: Interactable[] = pedras
    .filter((p) => p.tipo !== 'porta')
    .map((p) => ({ pos: p.pos, r: 2.1, label: T('Empurrar', 'Push', 'Empujar'), enabled: () => !fila.length && ctx.dark() <= 0.02 && !!lado(p.i), use: () => mao(p.i) }));
  const porta = pedras.find((p) => p.tipo === 'porta')!;

  return {
    chapter: 5,
    name: 'Com Licença', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C5_LICENCA.legenda, // (narrador, docs/cap5/textos.md §8)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PY,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 0.6, PY, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2,
    fog: { color: '#090815', near: 18, far: 44 },
    ambient: { color: 0x70709c, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes],
    ambience: {
      size: 0.66,
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.04, dripEvery: [14, 30], dripFar: 0.9, windTone: 0.5, verbLP: 6800, nearK: 1 },
      fontes: [{ som: 'queda', x: 0, y: 4, z: -16, r: 30, v: 0.2, lp: 360 }], // (o abismo, pela janela)
    },
    surfaceAt: () => 'stone',
    eco: true,
    interactables: [
      ...acoes,
      {
        pos: V(X(TB.porta[0]), 1.2, Z(0) - 0.45),
        r: 2.2,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && !fila.length && ctx.dark() <= 0.02 && !abriu(TB, E) && olhaPara(ctx, 0, 1) && !pedras.some((p) => p.tipo === 'leve' && lado(p.i) === 'S'),
        use: () => {
          if (ctx.dark() > 0.02) return;
          porta.dir = [0, -1];
          porta.tranco = 0.001;
          ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects(), ...pedras.map((p) => [p.x - p.a, p.z - p.f, p.x + p.a, p.z + p.f] as Rect), ...cena.rects()],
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
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      cena.update(dt, t);
      pedras.forEach((p, k) => {
        if (!p.tranco) return;
        p.tranco = p.tranco + dt / 0.16;
        if (p.tranco >= 1) p.tranco = 0;
        poe(k);
      });
      // ── AS PEDRAS QUE ANDAM ── uma de cada vez: a que bate para, a outra sai
      if (fila.length) {
        const f = fila[0];
        const p = pedras[f.i];
        const dz0 = p.tipo === 'porta' ? 0.15 : 0;
        const [ax, az] = [X(f.de[0]), Z(f.de[1]) + dz0];
        const [bx, bz] = [X(f.para[0]), Z(f.para[1]) + dz0];
        const L = Math.hypot(bx - ax, bz - az);
        const o = ctx.player.pos;
        // (o jogador no caminho: a pedra espera por ele, sem o esmagar)
        const [ux, uz] = [(bx - ax) / L, (bz - az) / L];
        const s = (o.x - p.x) * ux + (o.z - p.z) * uz;
        const l = Math.abs((o.x - p.x) * uz - (o.z - p.z) * ux);
        const naFrente = ctx.here() && s > 0 && s < p.a + 0.55 && l < p.a + 0.3;
        if (!naFrente) {
          anda = Math.min(L, anda + SALA.vel * dt);
          const [nx, nz] = [ax + ux * anda, az + uz * anda];
          carrega(p, nx - p.x, nz - p.z);
          p.x = nx;
          p.z = nz;
          poe(f.i);
          if (anda >= L) {
            fila = fila.slice(1);
            anda = 0;
            soa(p.tipo === 'leve' ? 'calhaAssenta' : 'pedra', p.pos);
            if (p.tipo !== 'leve') ctx.shake(0.25, 0.25);
            if (!fila.length && !solved && abriu(TB, E)) {
              solved = true;
              ctx.sfx('door');
            }
          }
        }
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 0.4);
        door.setOpen(doorK);
      }
      solK += ((solved ? 1 : 0) - solK) * Math.min(1, dt * 6);
      soleira.position.y = -0.1 + 0.1 * solK;
    },
    reset() {
      if (!solved) poeInicio();
      ctx.eco.clear();
    },
    // (L3) a recusa: as quatro pedras e a porta no lugar do começo
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as pedras onde a solução as deixa, o vão livre
    skip() {
      poeInicio();
      for (const s of SALA.solucao) empurra(TB, E, E.findIndex((p) => p.id === s[0]), s[1] as Dir);
      poeTudo();
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    semPergunta: () => cena.presente(), // (com ele ali, o dado não pergunta nada)
    isSolved: () => solved,
    dispose() {},
  };
}
