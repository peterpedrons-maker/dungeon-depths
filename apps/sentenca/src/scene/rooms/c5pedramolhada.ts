// CAPÍTULO 5 · SALA 1 · PEDRA MOLHADA (docs/cap5/puzzles.md §1; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_pedramolhada.mjs`).
// A 1ª introdução do DESLIZAR (a face 5, ENTÃO): o dado passa por baixo da grade e desenha no chão a ordem em que a luz vai correr.
// O LUGAR: uma sala molhada cortada por uma GRADE de parede a parede, com 60 cm de fresta. Do lado da entrada, só a alavanca; do outro, faixas de
// pedra polida entre braseiros com número, e um que já arde. No portão: «BRASA 3 ENTÃO BRASA 5 ENTÃO BRASA 1 CONFIRMADO».
// A SOLUÇÃO: do pé da alavanca, empurrar o dado: L, N, B3, m2, m6, m5, m3, B5, m1, B1; puxar a alavanca; «Tentar abrir» o portão.
// O JULGAMENTO: a história que a luz contou (os braseiros que acenderam desde a alavanca) tem de ser 3, 5, 1, nesta ordem e só eles. Senão, a recusa.
// O FOGO NÃO SERVE AQUI: os braseiros não têm encaixe para o dado, e a grade recebe a mira de quem o posiciona: só a luz da alavanca os acende.
// GRAYBOX: a arte fina é do `cenografo`; o subtítulo é o do `narrador` (docs/cap5/textos.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makeBrazier, type Brazier } from '../brazier';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { c4Mats, solido } from './c4kit';
import { stairs, stairsX } from './shell';
import { alavanca, chaoPolido, historia, olhaPara, polidoDe } from './c5kit';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 37,5 + x e y = 70 + z (src/scene/planta_cap5.json). y 0 = o chão (-99).
const SALA = {
  "sala": "Pedra Molhada",
  "planta": {"nivel": -99, "largura": 15, "comprimento": 16, "teto": 7},
  "caixa": {"X0": -7.5, "X1": 7.5, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [37.5, 70.0], "nota": "x do mundo = 37,5 + x; y do mundo = 70 + z (planta_cap5.py: a sala 1 em x 30 a 45, y 54 a 70)", "entrada": {"parede": "N", "x": -2.5, "de": "o cais da cidade; entra-se a -98, num patamar 1 m acima do chão"}, "saida": {"parede": "E", "z": -4.0, "para": "a s2 (a -99)"}, "atalho": {"parede": "S", "x": 5.5, "y": -2.5, "de": "a beira, s4 (a -101,5): reservado, fechado até a s4 existir"}},
  "larg": 0.9,
  "R": 0.22,
  "grade": {"z": -9.0, "fresta": 0.6, "alto": 3.1, "portao": [-6.45, -4.85]},
  "patamar": {"rect": [-4.0, -16.0, -1.0, -14.5], "y": 1.0, "degraus": {"zLow": -13.3, "n": 4}},
  "sulco": [[-7.3, -16.0, -6.8, -0.8], [-7.3, -1.3, -1.0, -0.8]],
  "poco": {"rect": [0.6, -1.5, 6.8, 0.0], "y": -2.5, "degraus": {"xLow": 4.1, "xHigh": 0.6, "n": 9}, "nota": "a escada do atalho, para o leste; fechada em volta até a s4 existir"},
  "fonte": "L",
  "alavanca": [-2.85, -11.0],
  "acesas": ["X"],
  "ordem": ["B3", "B5", "B1"],
  "frase": ["brasa", "n3", "seguir", "brasa", "n5", "seguir", "brasa", "n1", "conf"],
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [-2, -11], "o_que_e": "o pé da alavanca (uma vez só: ela desce e trava)"},
    {"id": "N", "tipo": "marco", "p": [2, -11]},
    {"id": "B1", "tipo": "estado", "p": [-2, -7], "n": "n1", "braseiro": [-1.2, -7.8]},
    {"id": "B3", "tipo": "estado", "p": [2, -7], "n": "n3", "braseiro": [2.8, -7.8]},
    {"id": "X", "tipo": "estado", "p": [2, -5], "braseiro": [2.8, -5.8], "o_que_e": "o braseiro que já arde (sem nome)"},
    {"id": "B5", "tipo": "estado", "p": [-4, -5], "n": "n5", "braseiro": [-3.2, -5.8]},
    {"id": "B4", "tipo": "estado", "p": [-4, -3], "n": "n4", "braseiro": [-3.2, -2.2]},
    {"id": "B2", "tipo": "estado", "p": [2, -3], "n": "n2", "braseiro": [2.8, -2.2]},
    {"id": "m1", "tipo": "marco", "p": [-4, -7]},
    {"id": "m2", "tipo": "marco", "p": [0, -7]},
    {"id": "m3", "tipo": "marco", "p": [-2, -5]},
    {"id": "m4", "tipo": "marco", "p": [4, -5]},
    {"id": "m5", "tipo": "marco", "p": [-2, -3]},
    {"id": "m6", "tipo": "marco", "p": [0, -3]},
    {"id": "B0", "tipo": "estado", "p": [4, -3], "n": "n0", "braseiro": [4.8, -2.2]}
  ],
  "faixas": [["L", "N"], ["L", "B1"], ["N", "B3"], ["m1", "B1"], ["m1", "B5"], ["B1", "m3"], ["B5", "m3"], ["m3", "X"], ["m3", "m5"], ["B4", "m5"], ["m5", "m6"], ["m2", "B3"], ["m2", "m6"], ["B3", "X"], ["X", "m4"], ["m4", "B0"], ["B2", "B0"], ["m6", "B2"], ["m2", "B1"], ["B5", "B4"]],
  "solidos": [[-7.5, 0.6, -9.08, 7.5, 7, -8.92], [-3.05, 0, -11.2, -2.65, 1.2, -10.8]],
  "solucao": [["L", "N", "B3", "m2", "m6", "m5", "m3", "B5", "m1", "B1"]],
  "custo": {"empurrao": 3.5, "montar": 10, "julgar": 12, "pensar": 7}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const G = SALA.grade;
const [GX0, GX1] = G.portao;
const SOBE = 2.5; // quanto o portão sobe
type PS = { id: string; tipo: 'estado' | 'instante' | 'marco'; p: number[]; n?: string; braseiro?: number[] };
const PARADAS = SALA.paradas as PS[];

export function buildC5PedraMolhada(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('umida');
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO (com a boca da escada do atalho), O TETO E AS PAREDES ══
  const [px0, pz0, px1] = SALA.poco.rect;
  const PY = SALA.poco.y;
  kit.add(floorPlane(X0, X1, Z0, pz0, 0, M.rockFloor, ST));
  kit.add(floorPlane(X0, px0, pz0, Z1, 0, M.rockFloor, ST));
  kit.add(floorPlane(px1, X1, pz0, Z1, 0, M.rockFloor, ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, M.rock, boxes, rects, X0, PY, Z1, X1, H, Z1 + 0.6); // o sul
  solido(B, M.rock, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y], [PAT.x1, Z0 - 0.45, X1, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PAT.y, h: H - PAT.y, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS2 = !!planPlace('Escorregão'); // i18n-ok (chave da planta: sem a s2, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS2, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });

  // ══ O PATAMAR e os degraus (para o sul) ══
  solido(B, M.dressed, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const zb = DEG.zLow - k * dp;
    const top = ((k + 1) * PAT.y) / DEG.n;
    rects.push([PAT.x0, zb - dp, PAT.x0 + 0.08, zb, top], [PAT.x1 - 0.08, zb - dp, PAT.x1, zb, top]);
  }

  // ══ A ESCADA DO ATALHO (da beira, s4): os degraus embaixo de uma tampa de ferro, com um parapeito em volta, até a s4 existir ══
  {
    const d = SALA.poco.degraus;
    boxes.push(...stairsX(kit, { z0: pz0, z1: Z1, xLow: d.xLow, xHigh: d.xHigh, yLow: PY, yHigh: 0, n: d.n }));
    kit.add(floorPlane(d.xLow, px1, pz0, Z1, PY, M.rockFloor, ST));
    solido(B, M.rock, boxes, [], px0, PY, pz0 - 0.12, px1, -0.002, pz0); // os lados do poço
    solido(B, M.rock, boxes, [], px1, PY, pz0, px1 + 0.12, -0.002, Z1);
    for (let x = px0 + 0.1; x < px1; x += 0.24) B.stone(0.05, 0.05, Z1 - pz0, M.iron, x, -0.03, (pz0 + Z1) / 2);
    boxes.push({ min: V(px0, -0.06, pz0), max: V(px1, 0, Z1) });
    solido(B, M.dressed, boxes, [], px0, 0, pz0, px1, 0.85, pz0 + 0.14);
    solido(B, M.dressed, boxes, [], px0, 0, pz0 + 0.14, px0 + 0.14, 0.85, Z1);
    solido(B, M.dressed, boxes, [], px1 - 0.14, 0, pz0 + 0.14, px1, 0.85, Z1);
    rects.push([px0, pz0, px1, Z1]);
  }
  // ══ O SULCO D'ÁGUA (no oeste e no sul): por ora só o desenho, raso ══
  {
    const agua = new THREE.MeshPhongMaterial({ color: 0x24384a, shininess: 120, specular: 0x8fb4cc });
    for (const [x0, z0, x1, z1] of SALA.sulco) {
      const m = floorPlane(x0, x1, z0, z1, 0.005, agua, ST);
      m.userData.noCollide = true;
      kit.group.add(m);
    }
  }

  // ══ O CHÃO QUE ESCORREGA ══
  chaoPolido(kit, PARADAS, SALA.faixas, SALA.larg);

  // ══ A GRADE, com a fresta embaixo, o PORTÃO no oeste, e a rocha em cima com a frase ══
  solido(B, M.dressed, boxes, [], X0, G.alto, G.z - 0.3, X1, H, G.z + 0.3);
  // as barras não tapam a mira do empurrão (`noCollide`; a colisão são as caixas), mas a grade recebe a mira de quem POSICIONA o dado (um plano
  // invisível): por entre as barras não se põe o dado nem se acende nada
  const barras = (g: THREE.Object3D, x0: number, x1: number, dx: number) => {
    const L = new Batch();
    const n = Math.max(1, Math.round((x1 - x0) / 0.24));
    for (let i = 0; i <= n; i++) L.stone(0.045, G.alto - G.fresta, 0.045, M.iron, x0 + ((x1 - x0) * i) / n - dx, (G.alto + G.fresta) / 2, 0);
    for (const y of [G.fresta + 0.05, G.alto - 0.5]) L.stone(x1 - x0, 0.09, 0.08, M.iron, (x0 + x1) / 2 - dx, y, 0);
    for (const m of L.flush(kit, false)) {
      m.userData.noCollide = true;
      g.add(m);
    }
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, G.alto - G.fresta), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    p.position.set((x0 + x1) / 2 - dx, (G.alto + G.fresta) / 2, 0);
    p.visible = false;
    p.userData.noCollide = true;
    p.userData.noPlan = true;
    p.userData.aimOnly = true;
    g.add(p);
    kit.surfaces.push(p);
  };
  const fixa = new THREE.Group();
  fixa.position.z = G.z;
  kit.group.add(fixa);
  barras(fixa, X0, GX0 - 0.06, 0);
  barras(fixa, GX1 + 0.06, X1, 0);
  const portao = new THREE.Group();
  const GXM = (GX0 + GX1) / 2;
  portao.position.set(GXM, 0, G.z);
  kit.group.add(portao);
  barras(portao, GX0, GX1, GXM);
  {
    const lado = new THREE.Group(); // (a argola do lado de quem chega: o norte)
    lado.rotation.y = Math.PI;
    portao.add(lado);
    argolaNaPorta({ slab: lado });
  }
  boxes.push({ min: V(X0, G.fresta, G.z - 0.05), max: V(GX0 - 0.06, G.alto, G.z + 0.05) }, { min: V(GX1 + 0.06, G.fresta, G.z - 0.05), max: V(X1, G.alto, G.z + 0.05) });
  const caixaPortao: Box = { min: V(GX0 - 0.06, G.fresta, G.z - 0.05), max: V(GX1 + 0.06, G.alto, G.z + 0.05) };
  boxes.push(caixaPortao);
  rects.push([X0, G.z - 0.08, GX0 - 0.06, G.z + 0.08], [GX1 + 0.06, G.z - 0.08, X1, G.z + 0.08]);
  const rectPortao: Rect = [GX0 - 0.06, G.z - 0.08, GX1 + 0.06, G.z + 0.08];
  kit.inscribe({ words: SALA.frase, x: -3.3, y: G.alto + 0.62, z: G.z - 0.305, nx: 0, nz: -1, size: 0.42, age: 0.2, seed: 5101 });

  // ══ OS BRASEIROS: sem encaixe para o dado (só a luz da alavanca os acende). O número fica num bloco ao pé, virado para a grade ══
  const bras = new Map<string, Brazier>();
  for (const p of PARADAS) {
    if (!p.braseiro) continue;
    const [bx, bz] = p.braseiro;
    const antes = kit.surfaces.length;
    const b = makeBrazier(kit, ctx, bx, bz, SALA.acesas.includes(p.id));
    for (const s of kit.surfaces.slice(antes)) delete s.userData.socket;
    bras.set(p.id, b);
    boxes.push(...b.boxes);
    rects.push(b.rect);
    if (p.n) {
      solido(B, M.stone, boxes, rects, bx - 0.24, 0, bz - 0.38, bx + 0.24, 0.62, bz - 0.3);
      kit.inscribe({ words: [p.n], x: bx, y: 0.33, z: bz - 0.386, nx: 0, nz: -1, size: 0.44, age: 0.15, seed: 5110 + bras.size });
    }
  }

  // ══ A ALAVANCA e o ESTADO ══
  const lev = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], -1);
  const hist = historia(SALA.ordem);
  let puxada = false;
  let entrou = 0; // (há quanto tempo o jogador entrou: o cartão do capítulo espera o nome da sala sumir)
  let solved = false;
  let doorK = 0;
  let relogio = 0;
  const acende = (id: string) => {
    const b = bras.get(id)!;
    if (b.lit) return;
    b.light(true, true); // (quieto, e o som do fogo que se ESPALHA: com o `ignite` o motor queima o dado e o devolve para a mão, e o rastro se apagava)
    ctx.sfx('spread');
    hist.conta(id, relogio);
  };
  const PARS: Parada[] = PARADAS.map((p) => {
    const ponto = V(p.p[0], 0, p.p[1]);
    if (p.id === SALA.fonte) return { id: p.id, tipo: p.tipo, ponto, ativa: () => puxada, corpo: lev.corpo };
    if (!p.braseiro) return { id: p.id, tipo: p.tipo, ponto };
    return { id: p.id, tipo: p.tipo, ponto, ativa: () => bras.get(p.id)!.lit, disparar: () => acende(p.id) };
  });

  // ══ A LUZ ══
  kit.torch(-4.9, 2.9, Z0 + 0.02, 0, 1, 0.4);
  kit.torch(2.6, 2.6, Z0 + 0.02, 0, 1, 1.7);
  kit.torch(X0 + 0.02, 2.9, -11.2, 1, 0, 2.3);
  kit.torch(X1 - 0.02, 2.9, -12, -1, 0, 0.9);
  kit.torch(X0 + 0.02, 3.4, -4.4, 1, 0, 3.1, 0xff9a3c, 30); // (alta: não se confunde com um braseiro)

  B.flush(kit);
  kit.bake();

  const poeInicio = () => {
    puxada = false;
    hist.limpa();
    lev.ja(false);
    for (const [id, b] of bras) if (b.lit !== SALA.acesas.includes(id)) b.light(SALA.acesas.includes(id), true);
  };
  const poePortao = () => {
    portao.position.y = SOBE * doorK;
    caixaPortao.min.y = G.fresta + SOBE * doorK;
    caixaPortao.max.y = G.alto + SOBE * doorK;
    door.setOpen(doorK);
  };
  const groundY = (x: number, z: number) => {
    if (x < PAT.x0 || x > PAT.x1) return 0;
    if (z <= PAT.z1) return PAT.y;
    return z < DEG.zLow ? Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n) : 0;
  };
  const estado = () => ({ puxada, historia: hist.ids, acesas: [...bras].filter(([, b]) => b.lit).map(([id]) => id), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5molhada = () => ({ ...estado(), aceita: hist.aceita(), porta: doorK, SALA, puxa: () => (puxada = true) });

  return {
    chapter: 5,
    name: 'Pedra Molhada', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A água veio comigo.', 'The water came with me.', 'El agua vino conmigo.'), // (narrador, docs/cap5/textos.md)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    // A ENTRADA vem do cais da cidade (rooms/c4osqueficaram.ts, dona do corredor), não da sala anterior da fila (a s17 do capítulo 4)
    linkedEntry: true,
    links: [{ id: 'cais-cap5', at: { x: entrance.entry.x, z: entrance.entry.z, dx: 0, dz: -1 }, y: PAT.y }],
    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.9),
    startYaw: Math.PI, // (de frente para o sul: a grade, os braseiros e as faixas do outro lado)
    fog: { color: '#06070a', near: 14, far: 42 },
    ambient: { color: 0x6c96ae, intensity: 4.4 },
    boxes: [...boxes, ...kit.boxes],
    eco: true,
    entao: true,
    paradas: () => PARS,
    polido: polidoDe(PARADAS, SALA.faixas, SALA.larg),
    interactables: [
      {
        pos: V(SALA.alavanca[0], 0.9, SALA.alavanca[1]),
        r: 1.5,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => !puxada && !solved,
        use: () => {
          if (puxada || solved || ctx.dark() > 0) return;
          puxada = true;
          ctx.sfx('plateDown', undefined, V(SALA.alavanca[0], 0.6, SALA.alavanca[1]));
        },
      },
      {
        pos: V(GXM, 1.2, G.z - 0.3),
        r: 1.8,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 0, 1),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (hist.aceita()) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...(doorK > 0.85 ? [] : [rectPortao]), ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects()],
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
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      relogio += dt;
      kit.tick(dt, t);
      // o cartão «CINCO · A Ordem», uma vez, já dentro da sala
      if (!ctx.flag('cap5abre') && ctx.here() && !ctx.paused() && ctx.player.pos.z > Z0 + 0.3 && (entrou += dt) > 6) {
        ctx.milestone('cap5abre');
        ctx.cartao(5, 'open');
      }
      lev.anda(puxada, dt);
      for (const b of bras.values()) b.update(t);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        poePortao();
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    // (L3) a recusa: a alavanca sobe, os braseiros apagam (menos o que já ardia)
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a história contada, o portão em cima, a porta aberta
    skip() {
      poeInicio();
      puxada = true;
      lev.ja(true);
      for (const id of SALA.ordem) bras.get(id)!.light(true, true);
      solved = true;
      doorK = 1;
      poePortao();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
