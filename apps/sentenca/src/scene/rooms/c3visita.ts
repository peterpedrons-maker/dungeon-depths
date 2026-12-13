// CAPÍTULO 3 · SALA 2 · TEMOS VISITA (docs/cap3/planta.md; DESIGN.md §192; PUZZLES.md Sala 46; `tools/verify_c3_visita.mjs`). A 2ª introdução do ECO:
// o eco MANTÉM O FOGO, e UM ECO POR VEZ (o novo desfaz o velho) é a suposição a largar. Fogo, Peso e Eco na mão.
// O LUGAR: um salão de bancos de pedra (os primeiros ECOS MUDOS sentados neles, como visitas, de mãos para os braseiros) e, atrás de um muro com
// uma PORTA DE PEDRA e uma SETEIRA, a sala de dentro com três braseiros. Todos os braseiros desta sala são de VIGÍLIA (rooms/c3kit.ts: ardem
// enquanto o dado de Fogo, ou o eco dele, está na cesta; sem ninguém, a chama encolhe e apaga).
//  - a porta de pedra (H) sobe enquanto a placa PH (no salão, longe dela) está afundada. Se ela fecha com o jogador DENTRO, a Casa recusa (ele se
//    trancou: o escuro, a sala volta ao começo, ele volta à entrada);
//  - o braseiro FE, dentro, fica na linha da seteira: aceso, a luz dele atravessa o salão e bate na verga da porta de saída (E), onde a escrita só
//    aparece nessa luz (a lei do capítulo 1: a escrita só aparece à luz). Os outros quatro braseiros não chegam lá;
//  - O JULGAMENTO: o dado de Peso na placa J, diante da porta de saída. A Casa lê a porta: se a escrita dela está acesa (FE ardendo), a porta abre;
//    se não, recusa (o escuro, a sala volta ao começo).
// O dado é um só e tem de estar em J no julgamento; FE só arde com o eco. E o eco é um só: enquanto ele segura a porta de pedra, não segura o fogo.
// A SOLUÇÃO (PUZZLES.md): o Peso em PH (a porta de pedra sobe); o DE NOVO na mão e recolher (o eco fica em PH); entrar; o Fogo em FE (a luz pela
// seteira acende a escrita da porta); sair; DE FORA, o DE NOVO na mão e recolher: o eco novo fica em FE (ele mantém o fogo) e o velho, em PH, se
// desfaz (a porta de pedra fecha atrás, e tanto faz); o Peso em J: a porta abre. (Fazer o eco novo DE DENTRO tranca o jogador; recolher sem o
// DE NOVO apaga FE, e o julgamento recusa.)
// A ARTE é básica e legível (o `cenografo` faz a fina). A FOLHA EM SEGREDO: o lugar fica embaixo do banco do fundo (FOLHA); o texto é do `narrador`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { lightShaft } from '../fx';
import { makeEco, type EcoOpts } from '../ecos';
import { planDoors } from '../plan';
import { c3Mats, fixedChain, stretchChain, vigilBrazier, type Vigil } from './c3kit';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o NORTE do mundo), z +2 na parede da entrada (o leste) e -16 no fundo (o oeste); y 0 = o
// chão (-26 no mundo). `muro`: o muro entre o salão (x < xa) e a sala de dentro (x > xb), com a porta de pedra (de z0 a z1, alta `alto`) e a
// seteira (de z0 a z1, de y0 a y1). Os braseiros: `dentro` (FE na linha da seteira, F2, F3) e `salao` (B1, B2). As placas: PH (a porta de pedra) e
// J (o julgamento, diante da porta de saída).
const SALA = {
  "caixa": { "X0": -8, "X1": 8, "Z0": -16, "Z1": 2, "H": 6, "entrada": 0, "porta": -9 },
  "muro": { "xa": 2.0, "xb": 2.4, "porta": { "z0": -2.45, "z1": -0.55, "alto": 2.6 }, "seteira": { "z0": -9.12, "z1": -8.88, "y0": 0.9, "y1": 3.3 }, "biombo": { "z": -3.3, "x1": 5.4 } },
  "braseiros": [
    { "id": "FE", "x": 6.0, "z": -9.0, "lado": "dentro", "seteira": true },
    { "id": "F2", "x": 6.0, "z": -14.0, "lado": "dentro" },
    { "id": "F3", "x": 3.8, "z": -6.2, "lado": "dentro" },
    { "id": "B1", "x": -4.6, "z": -4.2, "lado": "salao" },
    { "id": "B2", "x": -4.6, "z": -13.4, "lado": "salao" }
  ],
  "placas": [
    { "id": "PH", "x": -1.0, "z": -12.6, "lado": "salao" },
    { "id": "J", "x": -6.3, "z": -9.0, "lado": "salao" }
  ]
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const MU = SALA.muro;
const DP = MU.porta;
const SE = MU.seteira;
const PL = (id: string) => SALA.placas.find((p) => p.id === id)!;
const FOLHA = { x: -7.45, y: 0.12, z: -15.1 }; // (o lugar da folha em segredo: embaixo do banco do fundo, no canto; o texto é do narrador)
const CEIL_Y = H - 0.15;
const BENCHES: [number, number][] = [
  [-1.8, -6.6],
  [-11.6, -15.6],
]; // (os bancos: de z a z, o de cima e o de baixo)

export function buildC3Visita(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Temos Visita'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const wallBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M.wall);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  wallBox(X1, 0, Z0, X1 + 0.45, H, Z1); // o norte (a direita de quem entra)
  wallBox(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // o fundo (o oeste)

  // ══ O MURO (o salão | a sala de dentro): a porta de pedra perto da entrada, a seteira no meio ══
  wallBox(MU.xa, 0, Z0, MU.xb, H, SE.z0);
  wallBox(MU.xa, 0, SE.z0, MU.xb, SE.y0, SE.z1);
  wallBox(MU.xa, SE.y1, SE.z0, MU.xb, H, SE.z1, M.wall, false);
  wallBox(MU.xa, 0, SE.z1, MU.xb, H, DP.z0);
  wallBox(MU.xa, DP.alto, DP.z0, MU.xb, H, DP.z1, M.wall, false);
  wallBox(MU.xa, 0, DP.z1, MU.xb, H, Z1);
  // o BIOMBO dentro da sala de dentro, logo depois da porta de pedra: entra-se num vestíbulo e se contorna o muro baixo (da porta não se vê FE, e o
  // dado de Fogo arremessado do salão pela porta aberta não chega lá: `verify_c3_visita`)
  wallBox(MU.xb, 0, MU.biombo.z - 0.2, MU.biombo.x1, 3.2, MU.biombo.z + 0.2, M.dressed);
  // a moldura da seteira e da porta de pedra (pedra lavrada)
  // (cada peça da moldura entra na colisão: o jogador e o dado batem nela)
  const frame = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    B.stone(w, h, d, M.dressed, x, y, z);
    boxes.push({ min: V(x - w / 2, y - h / 2, z - d / 2), max: V(x + w / 2, y + h / 2, z + d / 2) });
    if (y - h / 2 < 1.8) rects.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, y + h / 2]);
  };
  for (const s of [-1, 1]) frame(0.16, DP.alto, 0.2, MU.xa - 0.06, DP.alto / 2, s < 0 ? DP.z0 - 0.08 : DP.z1 + 0.08);
  frame(0.16, 0.22, DP.z1 - DP.z0 + 0.36, MU.xa - 0.06, DP.alto + 0.11, (DP.z0 + DP.z1) / 2);
  frame(0.12, SE.y1 - SE.y0 + 0.3, 0.12, MU.xa - 0.04, (SE.y0 + SE.y1) / 2, SE.z0 - 0.06);
  frame(0.12, SE.y1 - SE.y0 + 0.3, 0.12, MU.xa - 0.04, (SE.y0 + SE.y1) / 2, SE.z1 + 0.06);
  // a luz DENTRO da seteira (quando FE arde, a fresta brilha dos dois lados)
  const slitGlow = new THREE.Mesh(new THREE.PlaneGeometry(SE.z1 - SE.z0, SE.y1 - SE.y0), new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  slitGlow.rotation.y = Math.PI / 2;
  slitGlow.position.set((MU.xa + MU.xb) / 2, (SE.y0 + SE.y1) / 2, (SE.z0 + SE.z1) / 2);
  slitGlow.userData.noPlan = true;
  kit.group.add(slitGlow);
  // A PORTA DE PEDRA (H): uma laje que sobe para dentro do muro
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.24, DP.alto + 0.1, DP.z1 - DP.z0 + 0.1), M.dressed);
  slab.position.set((MU.xa + MU.xb) / 2, (DP.alto + 0.1) / 2, (DP.z0 + DP.z1) / 2);
  kit.group.add(slab);
  const slabBox: Box = { min: V(MU.xa, 0, DP.z0), max: V(MU.xb, DP.alto, DP.z1) };
  // o contrapeso dela, no salão, ao lado (desce quando a porta sobe), na corrente da placa PH
  const cw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), M.iron);
  cw.position.set(MU.xa - 0.4, 3.6, DP.z1 + 1.0);
  kit.group.add(cw);
  rects.push([MU.xa - 0.7, DP.z1 + 0.7, MU.xa, DP.z1 + 1.3]);
  const cwChain = stretchChain(kit, M.iron);
  {
    const p = PL('PH');
    fixedChain(kit, M.iron, [V(p.x + 0.78, 0.1, p.z), V(p.x + 0.78, CEIL_Y, p.z), V(MU.xa - 0.4, CEIL_Y, DP.z1 + 1.0)]);
    B.stone(0.3, 0.2, 0.3, M.iron, MU.xa - 0.4, CEIL_Y + 0.05, DP.z1 + 1.0);
    const j = PL('J');
    // a corrente de J sobe à trava da porta de saída
    fixedChain(kit, M.iron, [V(j.x, 0.1, j.z + 0.78), V(j.x, 3.6, j.z + 0.78), V(X0 + 0.3, 3.6, ex.at + 1.0)]);
  }

  // ══ OS BANCOS DAS VISITAS (encostados na parede sul do salão) e os ECOS MUDOS sentados neles ══
  for (const [za, zb] of BENCHES) {
    B.stone(0.6, 0.42, za - zb, M.dressed, X0 + 0.75, 0.21, (za + zb) / 2);
    kit.contact(X0 + 0.75, (za + zb) / 2, 1.0, za - zb + 0.3);
    rects.push([X0, zb, X0 + 1.05, za, 0.42]);
    boxes.push({ min: V(X0, 0, zb), max: V(X0 + 1.05, 0.42, za) });
  }
  const sit = (o: Partial<EcoOpts> & { x: number; z: number; seed: number; delay: number }) =>
    makeEco({
      yaw: Math.PI / 2, // (de frente para o braseiro, para o norte do salão)
      period: 9,
      n: 210,
      keys: [
        [0.0, { sit: 1, seat: 0.45, head: 0.35, lean: 0.25, armR: [0.75, 0.05, 0.55], armL: [0.75, 0.05, 0.55] }],
        [0.4, { sit: 1, seat: 0.45, head: 0.1, lean: 0.35, armR: [1.05, 0.1, 0.25], armL: [1.05, 0.1, 0.25] }], // (as mãos para o fogo)
        [0.75, { sit: 1, seat: 0.45, head: 0.1, lean: 0.35, armR: [1.05, 0.1, 0.25], armL: [1.05, 0.1, 0.25] }],
      ],
      ...o,
    });
  const figs = [sit({ x: X0 + 0.78, z: -3.0, seed: 31, delay: 0 }), sit({ x: X0 + 0.78, z: -5.4, seed: 37, delay: 3.1 }), sit({ x: X0 + 0.78, z: -13.0, seed: 41, delay: 1.7 })];
  for (const f of figs) kit.group.add(f.points);
  upd.push((_dt, t) => {
    for (const f of figs) f.update(t);
  });
  // (o lugar da FOLHA em segredo, embaixo do banco do fundo: um vão escuro entre os pés do banco; a folha e o jeito de achá-la ficam para depois)
  {
    const gap = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), new THREE.MeshBasicMaterial({ color: 0x05070c }));
    gap.rotation.y = Math.PI / 2;
    gap.position.set(X0 + 1.06, FOLHA.y + 0.05, FOLHA.z);
    gap.userData.noPlan = true;
    kit.group.add(gap);
  }

  // ══ OS BRASEIROS (todos de vigília) ══
  const vig: Record<string, Vigil> = {};
  for (const b of SALA.braseiros) {
    const v = vigilBrazier(kit, ctx, b.x, b.z, { poolR: 1.5 });
    vig[b.id] = v;
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
  }
  const FE = vig.FE;

  // ══ AS PLACAS ══
  const plates = { PH: makePlate(kit, ctx, { x: PL('PH').x, z: PL('PH').z, batch: B }), J: makePlate(kit, ctx, { x: PL('J').x, z: PL('J').z, batch: B }) };
  for (const p of Object.values(plates)) boxes.push(...p.boxes);

  // ══ A LUZ DE FE PELA SETEIRA, a escrita da porta de saída (só aparece nessa luz) ══
  const EIN = V(X0 + 0.06, 3.4, ex.at); // a verga da porta de saída, por dentro do salão (acima da pedra de fecho do arco)
  const shaft = lightShaft(kit.group, V(MU.xa - 0.05, 1.75, (SE.z0 + SE.z1) / 2), EIN.clone().setX(EIN.x + 0.1), 0.1, 0.42, 0xffc070, 0);
  const shaftMat = shaft.material as THREE.ShaderMaterial;
  const doorLight = kit.light(X0 + 0.7, 3.0, ex.at, 0xffa040, 0);
  // (a frase: provisória, o `narrador` revisa; DESIGN.md §192)
  const ins = kit.inscribe({ words: ['acender', 'denovo'], x: EIN.x, y: EIN.y, z: EIN.z, nx: 1, nz: 0, size: 0.42, hidden: true, plaque: true });
  let readK = 0; // 0 = a porta escura .. 1 = a escrita acesa (FE ardendo, alimentado)
  const setRead = (k: number) => {
    readK = k;
    ins.panels.forEach((_, i) => ins.setReveal(i, k));
    ins.hidden = k < 0.5;
    shaftMat.uniforms.uK.value = 0.11 * k;
    shaft.visible = k > 0.01;
    doorLight.intensity = 9 * k;
    (slitGlow.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.max(k, FE.k * 0.4);
  };

  // ══ A LUZ DO SALÃO ══
  kit.torch(-3.0, 2.3, Z1 - 0.05, 0, -1, 0.4);
  kit.torch(-3.0, 2.3, Z0 + 0.25, 0, 1, 1.3);
  kit.torch(X0 + 0.05, 2.3, -4.2, 1, 0, 2.2); // (longe da porta de saída: a escrita dela só aparece na luz de FE)
  kit.torch(X1 - 0.05, 2.3, -12.0, -1, 0, 0.9);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let hK = 0; // a porta de pedra: 0 fechada .. 1 aberta
  let eK = 0; // a porta de saída
  let solved = false;
  let judged = false; // (o dado em J: a Casa já leu este pouso)
  let locked = false; // (o jogador trancado dentro: a recusa já foi pedida)
  const setH = (k: number) => {
    hK = k;
    slab.position.y = (DP.alto + 0.1) / 2 + k * (DP.alto + 0.2);
    slab.visible = k < 0.98;
    slabBox.max.y = k > 0.6 ? 0 : DP.alto;
    cw.position.y = 3.6 - 2.2 * k;
    cwChain.set(V(cw.position.x, cw.position.y + 0.35, cw.position.z), V(cw.position.x, CEIL_Y, cw.position.z));
  };
  const setE = (k: number) => {
    eK = k;
    door.setOpen(k);
  };
  const inside = (x: number) => x > MU.xb - 0.05;
  const poeInicio = () => {
    for (const p of Object.values(plates)) p.reset();
    for (const v of Object.values(vig)) v.reset();
    solved = false;
    judged = false;
    locked = false;
    setH(0);
    setE(0);
    setRead(0);
  };
  poeInicio();

  const estado = () => ({
    pedra: +hK.toFixed(2),
    saida: +eK.toFixed(2),
    PH: plates.PH.down,
    J: plates.J.down,
    fogos: Object.fromEntries(Object.entries(vig).map(([k, v]) => [k, v.fed])),
    escrita: +readK.toFixed(2),
    resolvida: solved,
  });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__visita = estado;

  return {
    chapter: 3,
    eco: true,
    name: 'Temos Visita',
    subtitle: T('Bancos de pedra, frios.', 'Cold stone benches.', 'Bancos de piedra, fríos.'),
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#05070c', near: 8, far: 30 },
    ambient: { color: 0x44587e, intensity: 0.9 },
    boxes: [...boxes, slabBox, ...kit.boxes],
    sockets: Object.values(vig).map((v) => v.b.socket),
    ambience: { size: 0.75 },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(eK > 0.85)];
      if (hK < 0.6) r.push([MU.xa, DP.z0, MU.xb, DP.z1]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) {
        p.y = H - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => Object.values(plates).some((p) => p.holds()) || Object.values(vig).some((v) => v.holds()),
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
      for (const p of Object.values(plates)) p.update(dt);
      for (const v of Object.values(vig)) v.update(dt, t);
      // a porta de pedra: sobe enquanto PH está afundada (~1,1 s), desce em ~1 s
      const ht = plates.PH.down ? 1 : 0;
      if (ht !== hK) {
        const k0 = hK;
        setH(ht > hK ? Math.min(1, hK + dt / 1.1) : Math.max(0, hK - dt / 1.0));
        if (k0 >= 1 && hK < 1) ctx.sfx('doorClose');
      }
      // a escrita da porta de saída: só na luz de FE inteiro (alimentado); a chama que encolhe já não a acende
      const rt = FE.fed ? 1 : 0;
      if (rt !== readK) setRead(rt > readK ? Math.min(1, readK + dt / 0.5) : Math.max(0, readK - dt / 0.35));
      else (slitGlow.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.max(readK, FE.k * 0.4);
      // a porta de saída (aceita): sobe e fica
      if (solved && eK < 1) setE(Math.min(1, eK + dt / 1.4));
      if (!ctx.here()) return;
      const p = ctx.player.pos;
      // TRANCADO: a porta de pedra fechou com o jogador dentro (ele mesmo a fechou: o eco que a segurava se desfez, ou o dado saiu de PH)
      if (!locked && !solved && hK < 0.05 && inside(p.x)) {
        locked = true;
        ctx.recusa({ entrada: true });
      }
      // O JULGAMENTO: o dado de Peso pousou em J. A Casa lê a porta de saída
      if (!solved && !judged && plates.J.down && ctx.die.state === 'rest' && ctx.die.face === 2) {
        judged = true;
        if (readK > 0.95 && FE.fed) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa();
      }
      if (!plates.J.down) judged = false;
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      solved = true;
      setE(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
