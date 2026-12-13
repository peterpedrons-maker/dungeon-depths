// CAPÍTULO 3 · SALA 6 · DO LADO DE LÁ (docs/cap3/planta.md §4; DESIGN.md §201; PUZZLES.md Sala 50; `tools/verify_c3_ladodela.mjs`). SÓ LÍNGUA, SEM
// O DADO (docs/IDEIAS_PUZZLES.md, ideia 10, as testemunhas que mentem). Só com ?cap3=1; link de teste ?cap3=1&ir=doladodela.
// O LUGAR: a galeria da margem leste da fenda, do outro lado da Varanda (a parede oeste é o parapeito sobre o vão: de lá se vê a Varanda). Um
// MURO com quatro janelas atravessa a sala e a parte em duas: do lado de cá, a fila dos dez bancos das testemunhas; do lado de lá, cinco braseiros
// frios, cada um com o NÚMERO talhado no pé (fora de ordem: TRÊS, UM, CINCO, DOIS, QUATRO, da esquerda para a direita) e uma laje atrás, que guarda
// a FULIGEM de quem acendeu (os que ninguém acendeu têm a laje limpa). A passagem no muro é uma laje fechada; a saída fica do lado de lá.
//  - AS TESTEMUNHAS: em cada banco, um eco mudo sentado de frente para o muro, apontando o braseiro de que fala; atrás do banco, uma estela com a
//    frase dele talhada (ALGUÉM / NINGUÉM ACENDER BRASEIRO n; EU VER BRASEIRO n; EU VER ALGUÉM ACENDER BRASEIRO n). Cada uma só aparece na luz da
//    LAMPARINA dela, ao lado da estela (a lei dos ecos, Sem Resposta): o jogador APAGA a lamparina com a mão e a testemunha some no escuro;
//  - O JULGAMENTO: «Tentar abrir» a laje do muro. A Casa abre se as testemunhas que ficaram na luz são exatamente as que dizem a verdade; se não,
//    recusa (o escuro; as lamparinas acendem de novo, a sala volta ao começo). Ela nunca diz qual;
//  - A VERDADE: ALGUÉM / NINGUÉM ACENDER é a fuligem (o número é o NOME talhado, não a posição); EU VER é a linha do banco dela até o braseiro: só
//    vê o que passa por uma janela. Duas frases iguais em dois bancos podem ter verdades diferentes (quem viu e quem só repete).
//  - O ACHADO de ALGUÉM e NINGUÉM (léxico, cap. 3): perto da entrada, dois bancos com o nome talhado: num, alguém sentado (um eco); no outro, ninguém.
//    Depois da sala, a pergunta do dado sobre ALGUÉM (q16).
// O furo da face 5 (nordeste) fica no canto sudeste, a 2 m da parede leste e 4,5 m da sul, longe dos bancos e do muro: não ilumina o puzzle.
// A SOLUÇÃO (PUZZLES.md Sala 50): apagar as lamparinas das testemunhas 3, 6, 7 e 9 (contando da esquerda, de 1 a 10) e tentar abrir.
// A ARTE é básica e legível (o `cenografo` faz a fina). COORDENADAS: x para a direita de quem entra (o LESTE do mundo), z +2 na parede da entrada
// (o sul) e -23,5 no fundo (o norte); y 0 = o chão (-28 no mundo). A fenda fica em x < -7,25.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch, narrowHole, perMeter } from '../peso';
import { ceilingWithHoles } from '../skyhole';
import { makeBrazier } from '../brazier';
import { makeEco, type EcoPose } from '../ecos';
import { planDoors } from '../plan';
import { c3Mats } from './c3kit';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro do bloco abaixo até o fim dele; mude os dois juntos) ──
// `muro`: o muro das janelas (z, espessura, o meio de cada janela, a largura, o peitoril e o alto; o vão da laje). `braseiros`: da esquerda para a
// direita, o número talhado (`n`), o x e se alguém o acendeu (a fuligem). `testemunhas`: o z do assento, o x de cada banco (da esquerda para a
// direita) e a frase de cada uma (ids do léxico). `achado`: os dois bancos de ALGUÉM e NINGUÉM. `custo` (s) e `pensar` (min): a régua (L1).
const SALA = {
  "caixa": { "X0": -7.25, "X1": 7.25, "Z0": -23.5, "Z1": 2, "H": 6, "entrada": 2.75, "porta": -0.25 },
  "furo": { "x": 5.25, "z": -2.5 },
  "muro": { "z": -13.4, "esp": 0.5, "janelas": [-4.47, -2.44, 2.31, 5.53], "jl": 1.3, "peitoril": 0.75, "topo": 2.1, "porta": { "x": -0.25, "l": 1.6, "h": 2.6 } },
  "zb": -17.6,
  "braseiros": [
    { "n": 3, "x": -5.6, "aceso": true },
    { "n": 1, "x": -2.8, "aceso": true },
    { "n": 5, "x": 0, "aceso": true },
    { "n": 2, "x": 2.8, "aceso": false },
    { "n": 4, "x": 5.6, "aceso": false }
  ],
  "testemunhas": {
    "z": -8.2,
    "x": [-6.4, -5.15, -3.9, -2.65, -1.4, 1.1, 2.35, 3.6, 4.85, 6.1],
    "frases": [
      ["eu", "ver", "alguem", "acender", "brasa", "n5"],
      ["ninguem", "acender", "brasa", "n2"],
      ["eu", "ver", "brasa", "n2"],
      ["eu", "ver", "alguem", "acender", "brasa", "n1"],
      ["alguem", "acender", "brasa", "n3"],
      ["eu", "ver", "alguem", "acender", "brasa", "n1"],
      ["eu", "ver", "brasa", "n4"],
      ["ninguem", "acender", "brasa", "n2"],
      ["ninguem", "acender", "brasa", "n5"],
      ["eu", "ver", "brasa", "n4"]
    ]
  },
  "achado": { "alguem": { "x": -3.6, "z": -1.3 }, "ninguem": { "x": -5.6, "z": -1.3 } },
  "custo": 25,
  "pensar": 15
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const MU = SALA.muro;
const TW = SALA.testemunhas;
const ZST = TW.z + 0.6; // a estela, atrás do banco (o lado de quem chega)
const LAMP = (i: number) => ({ x: TW.x[i] + 0.5, z: ZST + 0.32 }); // a lamparina, num poste ao lado da estela
const ZLA = MU.z - MU.esp / 2; // a face de lá do muro
const ZCA = MU.z + MU.esp / 2; // a face de cá
const brPos = (n: number) => SALA.braseiros.find((b) => b.n === n)!;

// O GESTO DE UMA TESTEMUNHA (um laço de 8 s): sentada de frente para o muro, descansa; ergue o braço e aponta o braseiro de que fala (o tronco gira
// para ele); fica apontando; volta
const sentada = { sit: 1, seat: 0.45 };
const gesto = (tw: number): [number, EcoPose][] => {
  const descansa: EcoPose = { ...sentada, lean: 0.1, head: 0.15, armR: [0.45, 0.05, 0.85], armL: [0.45, 0.05, 0.85] };
  const aponta: EcoPose = { ...sentada, lean: 0.2, twist: tw, head: -0.08, armR: [1.42, 0.03, 0.04], armL: [0.4, 0.06, 0.8] };
  return [[0, descansa], [0.22, descansa], [0.34, aponta], [0.72, aponta], [0.86, descansa]];
};

export function buildC3LadoDeLa(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Do Lado de Lá'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'B' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO (com o furo) E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    const ceil = perMeter(M.wall.clone());
    ceil.side = THREE.DoubleSide;
    kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, H, [[SALA.furo.x, SALA.furo.z]], ceil, 0.5));
  }
  narrowHole(kit, SALA.furo.x, SALA.furo.z, H, { r: 0.5, tube: 20, floorY: 0, light: 18 });
  kit.lightPool(SALA.furo.x, SALA.furo.z, 1.2, 0, 0x8fa4d0);
  kit.puddle(SALA.furo.x + 0.1, SALA.furo.z - 0.1, 1.2, 0.4);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a parede leste (a rocha atrás)
  // a parede OESTE é a borda da fenda: um parapeito de pedra lavrada e pilares até o teto, aberto entre eles (de lá se vê a Varanda)
  solid(X0 - 0.4, 0, Z0, X0, 1.05, Z1, M.dressed);
  for (let z = Z1 - 0.6; z > Z0; z -= 3.2) solid(X0 - 0.5, 0, z - 0.35, X0 + 0.1, H, z + 0.35, M.dressed);
  solid(X0 - 0.5, H - 0.6, Z0, X0 + 0.1, H, Z1, M.dressed, false); // (a verga corrida em cima)

  // ══ O MURO DAS JANELAS e a LAJE da passagem ══
  {
    const ab: [number, number, number, number][] = []; // os vãos: x0, x1, y0, y1
    for (const c of MU.janelas) ab.push([c - MU.jl / 2, c + MU.jl / 2, MU.peitoril, MU.topo]);
    ab.push([MU.porta.x - MU.porta.l / 2, MU.porta.x + MU.porta.l / 2, 0, MU.porta.h]);
    ab.sort((p, q) => p[0] - q[0]);
    let x = X0;
    const z0 = MU.z - MU.esp / 2;
    const z1 = MU.z + MU.esp / 2;
    for (const [a0, a1, y0, y1] of ab) {
      if (a0 > x) solid(x, 0, z0, a0, H, z1);
      if (y0 > 0) solid(a0, 0, z0, a1, y0, z1, M.dressed, false);
      solid(a0, y1, z0, a1, H, z1, M.wall, false);
      // a moldura de pedra lavrada do vão (o peitoril e a verga um dedo para fora)
      if (y0 > 0) B.stone(a1 - a0 + 0.16, 0.08, MU.esp + 0.12, M.dressed, (a0 + a1) / 2, y0 - 0.04, MU.z);
      B.stone(a1 - a0 + 0.16, 0.12, MU.esp + 0.1, M.dressed, (a0 + a1) / 2, y1 + 0.06, MU.z);
      if (y0 > 0) boxes.push({ min: V(a0 - 0.08, y0 - 0.08, MU.z - MU.esp / 2 - 0.06), max: V(a1 + 0.08, y0, MU.z + MU.esp / 2 + 0.06) });
      boxes.push({ min: V(a0 - 0.08, y1, MU.z - MU.esp / 2 - 0.05), max: V(a1 + 0.08, y1 + 0.12, MU.z + MU.esp / 2 + 0.05) });
      x = a1;
    }
    solid(x, 0, z0, X1, H, z1);
    // (o jogador não passa pelas janelas: o peitoril é baixo, mas a janela é janela)
    for (const c of MU.janelas) rects.push([c - MU.jl / 2, z0, c + MU.jl / 2, z1]);
  }
  const lajeM = M.dressed;
  const laje = new THREE.Mesh(new THREE.BoxGeometry(MU.porta.l + 0.04, MU.porta.h, 0.3), lajeM);
  laje.position.set(MU.porta.x, MU.porta.h / 2, MU.z);
  kit.group.add(laje);
  kit.inscribe({ words: ['porta'], x: MU.porta.x, y: MU.porta.h + 0.42, z: ZCA + 0.012, nx: 0, nz: 1, size: 0.2, frame: true, age: 0.3, seed: 641 });

  // ══ DO LADO DE LÁ: os cinco braseiros frios, o número talhado no pé e a laje da fuligem atrás ══
  const lajes: THREE.Mesh[] = [];
  for (const [i, br] of SALA.braseiros.entries()) {
    const b = makeBrazier(kit, ctx, br.x, SALA.zb, false, 1, 0, 1.2, 0.6);
    boxes.push(...b.boxes);
    rects.push(b.rect);
    // o número (o NOME do braseiro), talhado grande numa pedra no pé dele, virada para o muro
    solid(br.x - 0.32, 0, SALA.zb + 0.42, br.x + 0.32, 0.62, SALA.zb + 0.58, M.dressed);
    kit.inscribe({ words: [`n${br.n}`], x: br.x, y: 0.35, z: SALA.zb + 0.585, nx: 0, nz: 1, size: 0.34, frame: true, age: 0.25, seed: 650 + i });
    // a laje atrás, onde a fumaça de muitas vigílias assentou (ou não)
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.2, 0.25), M.dressed);
    st.position.set(br.x, 1.6, SALA.zb - 0.85);
    kit.add(st);
    boxes.push({ min: V(br.x - 0.65, 0, SALA.zb - 0.98), max: V(br.x + 0.65, 3.2, SALA.zb - 0.72) });
    rects.push([br.x - 0.65, SALA.zb - 0.98, br.x + 0.65, SALA.zb - 0.72]);
    lajes.push(st);
    if (br.aceso) {
      kit.soot(br.x, 1.25, SALA.zb - 0.72, 0, 1, 1.25, 2.6);
      kit.soot(br.x, 2.2, SALA.zb - 0.72, 0, 1, 0.9, 1.6);
      // (a cinza velha no chão em volta e na cesta)
      const heap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.07, 7), M.ash);
      heap.position.set(br.x, 1.09, SALA.zb);
      heap.userData.noCollide = true;
      kit.group.add(heap);
    }
  }
  // a luz do lado de lá: fria e calma, para a fuligem ler das janelas
  kit.light(-3.0, 3.6, SALA.zb + 1.2, 0x9fb0d6, 16).range = 9;
  kit.light(3.0, 3.6, SALA.zb + 1.2, 0x9fb0d6, 16).range = 9;
  kit.torch(-4.0, 2.4, Z0 + 0.05, 0, 1, 0.2);
  kit.torch(4.0, 2.4, Z0 + 0.05, 0, 1, 0.9);

  // ══ AS TESTEMUNHAS: o banco, o eco mudo, a estela com a frase e a lamparina ══
  interface Testemunha {
    eco: ReturnType<typeof makeEco>;
    luz: ReturnType<Kit['light']>;
    chama: THREE.Mesh;
    acesa: boolean;
  }
  const tests: Testemunha[] = [];
  const chamaM = new THREE.MeshBasicMaterial({ color: 0xffc070 });
  const vidroM = new THREE.MeshLambertMaterial({ color: 0x3a3226 });
  const interactables: Interactable[] = [];
  TW.x.forEach((x, i) => {
    // o banco (de frente para o muro)
    solid(x - 0.27, 0, TW.z - 0.25, x + 0.27, 0.44, TW.z + 0.25, M.wall);
    B.stone(0.6, 0.06, 0.56, M.dressed, x, 0.42, TW.z);
    // a estela atrás do banco, com a frase em duas linhas (virada para quem chega)
    solid(x - 0.5, 0, ZST - 0.07, x + 0.5, 1.0, ZST + 0.07, M.dressed);
    const ws = TW.frases[i];
    const meio = Math.ceil(ws.length / 2);
    kit.inscribe({ words: ws.slice(0, meio), x, y: 0.75, z: ZST + 0.072, nx: 0, nz: 1, size: 0.15, age: 0.3, seed: 660 + i * 2 });
    kit.inscribe({ words: ws.slice(meio), x, y: 0.42, z: ZST + 0.072, nx: 0, nz: 1, size: 0.15, age: 0.3, seed: 661 + i * 2 });
    // a lamparina, num poste de ferro ao lado da estela
    const L = LAMP(i);
    B.stone(0.06, 1.15, 0.06, M.iron, L.x, 0.575, L.z);
    boxes.push({ min: V(L.x - 0.05, 0, L.z - 0.05), max: V(L.x + 0.05, 1.15, L.z + 0.05) });
    rects.push([L.x - 0.06, L.z - 0.06, L.x + 0.06, L.z + 0.06]);
    B.stone(0.16, 0.02, 0.16, M.iron, L.x, 1.16, L.z);
    const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 6, 1, true), vidroM);
    vidro.position.set(L.x, 1.25, L.z);
    vidro.userData.noCollide = true;
    kit.group.add(vidro);
    const chama = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 5), chamaM);
    chama.position.set(L.x, 1.24, L.z);
    chama.userData.noCollide = true;
    kit.group.add(chama);
    const luz = kit.light(L.x, 1.3, L.z, 0xffb060, 3.2);
    luz.range = 3.2;
    // o eco mudo: sentado, de frente para o muro, aponta o braseiro da frase dele (o tronco gira para ele)
    const alvo = brPos(Number(ws[ws.length - 1].slice(1)));
    const dx = alvo.x - x;
    const dz = SALA.zb - TW.z;
    // (o vulto olha para +z local; com o giro π ele olha para -z, o muro: no local dele, o alvo fica em (-dx, -dz))
    const tw = Math.atan2(-dx, -dz);
    const eco = makeEco({ x, z: TW.z + 0.04, yaw: Math.PI, period: 8, delay: (i * 1.9) % 8, n: 360, seed: 211 + i * 5, limbs: 3, keys: gesto(Math.max(-0.9, Math.min(0.9, tw))) });
    kit.group.add(eco.points);
    eco.gain(1.25);
    const t: Testemunha = { eco, luz, chama, acesa: true };
    tests.push(t);
    interactables.push({
      pos: V(L.x, 1.2, L.z),
      r: 1.25,
      label: T('Apagar a lamparina', 'Put out the lamp', 'Apagar la lámpara'),
      enabled: () => t.acesa && !solved,
      use: () => {
        t.acesa = false;
        ctx.sfx('burnout');
      },
    });
  });

  // ══ O ACHADO de ALGUÉM e NINGUÉM, perto da entrada: dois bancos com o nome talhado; num, alguém sentado; no outro, ninguém ══
  {
    const A = SALA.achado;
    for (const [k, p] of [['alguem', A.alguem], ['ninguem', A.ninguem]] as const) {
      solid(p.x - 0.7, 0, p.z - 0.25, p.x + 0.7, 0.44, p.z + 0.25, M.wall);
      B.stone(1.46, 0.06, 0.56, M.dressed, p.x, 0.42, p.z);
      kit.inscribe({ words: [k], x: p.x, y: 0.24, z: p.z + 0.252, nx: 0, nz: 1, size: 0.17, frame: true, age: 0.3, seed: k === 'alguem' ? 671 : 672 });
      kit.contact(p.x, p.z, 1.8, 0.9);
    }
    // alguém: um eco mudo sentado, de frente para a fenda (olha a Varanda do outro lado), que só respira
    const quieta: EcoPose = { sit: 1, seat: 0.45, lean: 0.08, head: 0.05, armR: [0.4, 0.05, 0.9], armL: [0.4, 0.05, 0.9] };
    const quieta2: EcoPose = { ...quieta, lean: 0.12, head: 0.12 };
    const eco = makeEco({ x: A.alguem.x, z: A.alguem.z, yaw: -Math.PI / 2, period: 7, n: 300, seed: 199, keys: [[0, quieta], [0.5, quieta2]] });
    eco.gain(1.1);
    kit.group.add(eco.points);
    upd.push((_dt, t) => eco.update(t));
  }
  // a luz de cá: uma tocha na parede leste e a da entrada (os bancos são lidos na luz das lamparinas)
  kit.torch(X1 - 0.05, 2.3, -4.6, -1, 0, 0.4);
  kit.torch(X0 + 0.15, 2.3, -11.6, 1, 0, 0.7);

  // ══ O DESGASTE ══
  kit.wear([[en.at, Z1], [0, -4], [-0.15, -7.6], [MU.porta.x, ZCA]], 1.1);
  kit.wear([[MU.porta.x, ZLA], [ex.at, Z0]], 1.0);
  kit.wear([[-6.6, -6.8], [6.6, -6.8]], 0.7);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let lajeK = 0;
  const verdade = () =>
    TW.frases.map((ws, w) => {
      const n = Number(ws[ws.length - 1].slice(1));
      const br = brPos(n);
      const s = ws.join(' ');
      if (s.startsWith('alguem acender')) return br.aceso;
      if (s.startsWith('ninguem acender')) return !br.aceso;
      // EU VER: a linha do banco ao braseiro passa por uma janela (a mesma conta do verificador, com o assento só)
      const t = (MU.z - TW.z) / (SALA.zb - TW.z);
      const xl = TW.x[w] + (br.x - TW.x[w]) * t;
      const ve = MU.janelas.some((c) => Math.abs(xl - c) < MU.jl / 2);
      return s.startsWith('eu ver alguem') ? ve && br.aceso : ve;
    });
  const VERDADE = verdade();
  const poeInicio = () => {
    for (const t of tests) t.acesa = true;
    solved = false;
    lajeK = 0;
    door.setOpen(0);
  };
  poeInicio();
  const estado = () => ({ acesas: tests.map((t) => (t.acesa ? 1 : 0)).join(''), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__ladoDeLa = () => ({ ...estado(), verdade: VERDADE.map((v) => (v ? 1 : 0)).join('') });

  // O JULGAMENTO: tentar abrir a laje do muro
  interactables.push({
    pos: V(MU.porta.x, 1.2, ZCA + 0.2),
    r: 1.7,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved,
    use: () => {
      if (tests.every((t, i) => t.acesa === VERDADE[i])) {
        solved = true;
        ctx.sfx('door');
      } else ctx.recusa();
    },
  });

  upd.push((dt, t) => {
    for (const w of tests) {
      w.eco.points.visible = w.acesa;
      w.chama.visible = w.acesa;
      w.luz.intensity = w.acesa ? 3.2 : 0;
      if (w.acesa) w.eco.update(t);
    }
    if (solved && lajeK < 1) {
      lajeK = Math.min(1, lajeK + dt / 2.2);
      laje.position.y = MU.porta.h / 2 - lajeK * (MU.porta.h + 0.05);
      door.setOpen(lajeK);
    }
  });

  return {
    chapter: 3,
    eco: true,
    name: 'Do Lado de Lá', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Dez bancos, dez lamparinas.', 'Ten benches, ten lamps.', 'Diez bancos, diez lámparas.'), // (PROVISÓRIA: o narrador acerta)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[SALA.furo.x, SALA.furo.z]],
    views: [{ room: 'A Varanda', box: [X0 - 0.6, 1.0, Z0, X0 + 0.1, H - 0.6, Z1] }], // i18n-ok (a chave da sala)
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#0e131d', near: 7, far: 34 },
    ambient: { color: 0x3a4a6c, intensity: 0.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.85, wind: (x) => Math.max(0, Math.min(1, (-x - 4.5) / 3)) * 0.35, drips: [{ x: SALA.furo.x, y: 0, z: SALA.furo.z }] },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(solved)];
      // (a laje fechada tapa o vão da passagem)
      if (lajeK < 0.85) r.push([MU.porta.x - MU.porta.l / 2, MU.z - MU.esp / 2, MU.porta.x + MU.porta.l / 2, MU.z + MU.esp / 2]);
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
      // (a laje fechada)
      if (lajeK < 0.85 && Math.abs(p.x - MU.porta.x) < MU.porta.l / 2 && p.y < MU.porta.h && Math.abs(p.z - MU.z) < 0.15 + R) b('z', p.z > MU.z ? MU.z + 0.15 + R : MU.z - 0.15 - R, p.z > MU.z ? 1 : -1);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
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
      lajeK = 1;
      laje.position.y = -MU.porta.h / 2 - 0.05;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}

// (o verificador e os testes)
export const _ladoDeLa = { SALA, LAMP };
