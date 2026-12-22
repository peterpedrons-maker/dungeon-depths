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
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch, narrowHole, perMeter } from '../peso';
import { ceilingWithHoles } from '../skyhole';
import { makeBrazier } from '../brazier';
import { makeEco, type EcoPose } from '../ecos';
import { argola, argolaEnsina } from '../argola';
import { planDoors } from '../plan';
import { c3Mats } from './c3kit';
import { dith, pixTex, smokeWisp } from './c3miudos';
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

// A LAJE DE VIGÍLIA atrás de cada braseiro (cenógrafo, §202): pedra lavrada CLARA, para ler de longe pela janela, e, nos que alguém acendeu, a
// FULIGEM pintada na própria pedra (não um decalque ralo): a língua preta que nasce na boca da cesta (1,1 m) e se abre até o alto, onde a fumaça
// bateu no capitel e se espalhou. 32 × 80 px para 1,3 × 3,2 m (a régua das peças). A limpa tem só o pó no pé.
const lajeTex: { suja?: THREE.Texture; limpa?: THREE.Texture } = {};
function lajeTexture(suja: boolean) {
  const k = suja ? 'suja' : 'limpa';
  return (lajeTex[k] ??= pixTex(32, 80, suja ? 6511 : 6512, (g, rnd) => {
    for (let y = 0; y < 80; y++)
      for (let x = 0; x < 32; x++) {
        let v = 150 + (rnd() - 0.5) * 16;
        if (x === 0 || y === 0) v += 16; // (a aresta lavrada pega luz)
        if (x === 31 || y === 79 || y === 40) v -= 46; // (a junta das duas pedras e a borda de baixo)
        if (!suja && y > 66 && rnd() < (y - 66) / 22) v -= 22; // (o pó assentado no pé)
        g.fillStyle = `rgb(${v | 0},${(v + 1) | 0},${(v + 8) | 0})`;
        g.fillRect(x, y, 1, 1);
      }
    if (!suja) return;
    const base = 54; // (a boca da cesta, 1,1 m acima do chão)
    for (let y = 0; y <= base; y++) {
      const up = (base - y) / base; // 0 na cesta, 1 no alto
      const hw = 2.6 + up * 11.5 + Math.sin(y * 0.37) * 1.1 + (y < 6 ? (6 - y) * 1.6 : 0);
      for (let x = 0; x < 32; x++) {
        const dx = Math.abs(x - 15.5 - Math.sin(y * 0.21) * 1.2) / hw;
        if (dx >= 1) continue;
        const k = (1 - dx * dx) * (1.25 - up * 0.35) * (0.8 + rnd() * 0.4);
        if (dith(x, y) >= k) continue;
        g.fillStyle = k > 0.75 ? '#0b0a0e' : k > 0.45 ? '#1a181e' : '#2e2c34';
        g.fillRect(x, y, 1, 1);
      }
    }
  }));
}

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
      // (§202) as OMBREIRAS lavradas, por FORA do vão (o vão continua do mesmo tamanho: a vista dos bancos não muda), e o capelo da verga
      for (const [e0, e1] of [[a0 - 0.15, a0], [a1, a1 + 0.15]]) {
        B.stone(e1 - e0, y1 - y0 + (y0 > 0 ? 0.08 : 0), MU.esp + 0.08, M.dressed, (e0 + e1) / 2, (y0 + y1) / 2 + (y0 > 0 ? -0.04 : 0), MU.z);
        boxes.push({ min: V(e0, y0 > 0 ? y0 - 0.08 : 0, MU.z - MU.esp / 2 - 0.04), max: V(e1, y1, MU.z + MU.esp / 2 + 0.04) });
      }
      B.stone(a1 - a0 + 0.42, 0.07, MU.esp + 0.16, M.dressed, (a0 + a1) / 2, y1 + 0.155, MU.z);
      boxes.push({ min: V(a0 - 0.21, y1 + 0.12, MU.z - MU.esp / 2 - 0.08), max: V(a1 + 0.21, y1 + 0.19, MU.z + MU.esp / 2 + 0.08) });
      x = a1;
    }
    solid(x, 0, z0, X1, H, z1);
    // (§202) o rodapé e a cornija do muro, dos dois lados, e uma faixa lavrada acima da palavra da passagem: o muro foi construído, não empilhado
    for (const s of [-1, 1]) {
      const fz = MU.z + s * (MU.esp / 2 + 0.04);
      const p0 = MU.porta.x - MU.porta.l / 2 - 0.15;
      const p1 = MU.porta.x + MU.porta.l / 2 + 0.15;
      B.stone(p0 - X0, 0.16, 0.08, M.dressed, (X0 + p0) / 2, 0.08, fz);
      B.stone(X1 - p1, 0.16, 0.08, M.dressed, (X1 + p1) / 2, 0.08, fz);
      B.stone(X1 - X0, 0.18, 0.12, M.dressed, (X0 + X1) / 2, H - 0.09, MU.z + s * (MU.esp / 2 + 0.06));
      B.stone(X1 - X0, 0.08, 0.06, M.dressed, (X0 + X1) / 2, 3.6, MU.z + s * (MU.esp / 2 + 0.03));
    }
    // (o jogador não passa pelas janelas: o peitoril é baixo, mas a janela é janela)
    for (const c of MU.janelas) rects.push([c - MU.jl / 2, z0, c + MU.jl / 2, z1]);
  }
  const lajeM = M.dressed;
  const laje = new THREE.Mesh(new THREE.BoxGeometry(MU.porta.l + 0.04, MU.porta.h, 0.3), lajeM);
  laje.position.set(MU.porta.x, MU.porta.h / 2, MU.z);
  kit.group.add(laje);
  argola(laje, 0, 1.2 - MU.porta.h / 2, 0.15, 0, { chapa: true }); // (§245) a argola: a laje julga (na face de cá, com a chapa: a pedra é clara; desce junto com ela)
  kit.inscribe({ words: ['porta'], x: MU.porta.x, y: MU.porta.h + 0.42, z: ZCA + 0.012, nx: 0, nz: 1, size: 0.2, frame: true, age: 0.3, seed: 641 });

  // ══ DO LADO DE LÁ: os cinco braseiros frios, o número talhado no pé e a laje da fuligem atrás ══
  const lajes: THREE.Mesh[] = [];
  const lajeMat = [lambert(lajeTexture(false)), lambert(lajeTexture(true))];
  for (const [i, br] of SALA.braseiros.entries()) {
    const b = makeBrazier(kit, ctx, br.x, SALA.zb, false, 1, 0, 1.2, 0.6);
    boxes.push(...b.boxes);
    rects.push(b.rect);
    // o número (o NOME do braseiro), talhado grande numa pedra no pé dele, virada para o muro
    solid(br.x - 0.32, 0, SALA.zb + 0.42, br.x + 0.32, 0.62, SALA.zb + 0.58, M.dressed);
    kit.inscribe({ words: [`n${br.n}`], x: br.x, y: 0.35, z: SALA.zb + 0.585, nx: 0, nz: 1, size: 0.34, frame: true, age: 0.25, seed: 650 + i });
    // a laje atrás, onde a fumaça de muitas vigílias assentou (ou não): pedra clara com a fuligem na própria pedra (§202), o pé e o capitel
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.2, 0.25), lajeMat[br.aceso ? 1 : 0]);
    st.position.set(br.x, 1.6, SALA.zb - 0.85);
    kit.add(st);
    boxes.push({ min: V(br.x - 0.65, 0, SALA.zb - 0.98), max: V(br.x + 0.65, 3.2, SALA.zb - 0.72) });
    rects.push([br.x - 0.65, SALA.zb - 0.98, br.x + 0.65, SALA.zb - 0.72]);
    lajes.push(st);
    B.stone(1.44, 0.14, 0.38, M.dressed, br.x, 0.07, SALA.zb - 0.85);
    B.stone(1.46, 0.12, 0.36, M.dressed, br.x, 3.26, SALA.zb - 0.85);
    B.stone(1.36, 0.06, 0.3, M.dressed, br.x, 3.17, SALA.zb - 0.85);
    kit.contact(br.x, SALA.zb - 0.85, 1.7, 0.6);
    if (br.aceso) {
      // (a cinza velha na cesta)
      const heap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.07, 7), M.ash);
      heap.position.set(br.x, 1.09, SALA.zb);
      heap.userData.noCollide = true;
      kit.group.add(heap);
    }
  }
  // a luz do lado de lá (§202): só a FRIA, rasante de cima e um pouco de lado, para a pedra clara e a fuligem lerem pelas janelas. As duas tochas
  // da parede do fundo saíram: aqueciam o fundo que se vê por cima das lajes e tiravam o contraste da fuligem (e o azul do capítulo)
  kit.light(-3.0, 3.8, SALA.zb + 1.4, 0xa8b8dc, 20).range = 9;
  kit.light(3.0, 3.8, SALA.zb + 1.4, 0xa8b8dc, 20).range = 9;
  kit.light(ex.at, 2.6, Z0 + 1.2, 0x8a9cc4, 6).range = 5; // (a saída, no fundo: fria e fraca)

  // ══ AS TESTEMUNHAS: o banco, o eco mudo, a estela com a frase e a lamparina ══
  // (§202) A LAMPARINA é a coisa mais quente da sala e diz «esta testemunha está aqui»: o vidro aceso âmbar numa gaiola de ferro, o brilho no ar e
  // a poça de luz no chão em volta do banco. Apagada, a chama encolhe em ~0,4 s, o vidro escurece, a poça some, a testemunha se desfaz em pontos
  // (a dissolução dos ecos) e um fio de fumaça sobe do pavio. Só a cara: quem está acesa continua sendo `acesa` (o julgamento não muda).
  interface Testemunha {
    eco: ReturnType<typeof makeEco>;
    luz: ReturnType<Kit['light']>;
    chama: THREE.Object3D; // (o brilho no ar)
    vidro: THREE.MeshBasicMaterial;
    poca: THREE.MeshBasicMaterial;
    fumo: ReturnType<typeof smokeWisp>;
    k: number; // 1 = acesa .. 0 = apagada (a cara)
    acesa: boolean;
  }
  const tests: Testemunha[] = [];
  const VIDRO_ON = new THREE.Color(0xffc070);
  const VIDRO_OFF = new THREE.Color(0x2a2620);
  const LUZ = 4.2;
  const interactables: Interactable[] = [];
  TW.x.forEach((x, i) => {
    // o banco (de frente para o muro): o corpo, o assento lavrado e a sombra de contato
    solid(x - 0.27, 0, TW.z - 0.25, x + 0.27, 0.44, TW.z + 0.25, M.wall);
    B.stone(0.6, 0.06, 0.56, M.dressed, x, 0.42, TW.z);
    kit.contact(x, TW.z, 0.85, 0.75);
    // a estela atrás do banco, com a frase em duas linhas (virada para quem chega), com o pé e o capelo lavrados (fora das linhas da frase)
    solid(x - 0.5, 0, ZST - 0.07, x + 0.5, 1.0, ZST + 0.07, M.dressed);
    B.stone(1.06, 0.06, 0.2, M.dressed, x, 1.03, ZST);
    B.stone(1.08, 0.1, 0.22, M.dressed, x, 0.05, ZST);
    boxes.push({ min: V(x - 0.54, 0, ZST - 0.11), max: V(x + 0.54, 1.06, ZST + 0.11) });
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
    // a gaiola: quatro hastes, o chapéu em ponta e a argola (no lote)
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.stone(0.014, 0.2, 0.014, M.iron, L.x + ax * 0.058, 1.27, L.z + az * 0.058);
    {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.09, 4), M.iron);
      cap.position.set(L.x, 1.415, L.z);
      cap.rotation.y = Math.PI / 4;
      B.add(cap);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 4, 8), M.iron);
      ring.position.set(L.x, 1.49, L.z);
      B.add(ring);
    }
    boxes.push({ min: V(L.x - 0.1, 1.15, L.z - 0.1), max: V(L.x + 0.1, 1.53, L.z + 0.1) }); // (a gaiola e o chapéu)
    const vm = new THREE.MeshBasicMaterial({ color: VIDRO_ON.clone() });
    const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.15, 6), vm);
    vidro.position.set(L.x, 1.255, L.z);
    vidro.userData.noCollide = true;
    kit.group.add(vidro);
    const chama = kit.flameGlow(L.x, 1.27, L.z, 0.3, 0xffb060);
    const luz = kit.light(L.x, 1.32, L.z, 0xffb060, LUZ);
    luz.range = 3.4;
    const poca = kit.lightPool(L.x - 0.1, L.z - 0.2, 0.72, 0, 0xffb060);
    const fumo = smokeWisp(kit, L.x, 1.36, L.z);
    // o eco mudo: sentado, de frente para o muro, aponta o braseiro da frase dele (o tronco gira para ele)
    const alvo = brPos(Number(ws[ws.length - 1].slice(1)));
    const dx = alvo.x - x;
    const dz = SALA.zb - TW.z;
    // (o vulto olha para +z local; com o giro π ele olha para -z, o muro: no local dele, o alvo fica em (-dx, -dz))
    const tw = Math.atan2(-dx, -dz);
    const eco = makeEco({ x, z: TW.z + 0.04, yaw: Math.PI, period: 8, delay: (i * 1.9) % 8, n: 400, seed: 211 + i * 5, limbs: 4, keys: gesto(Math.max(-0.9, Math.min(0.9, tw))) });
    kit.group.add(eco.points);
    eco.gain(1.55); // (§202: mais pontos acesos ao mesmo tempo e o peso nos braços: o braço que aponta tem de ler, de pé atrás do banco)
    const t: Testemunha = { eco, luz, chama, vidro: vm, poca, fumo, k: 1, acesa: true };
    tests.push(t);
    interactables.push({
      pos: V(L.x, 1.2, L.z),
      r: 1.25,
      label: T('Apagar a lamparina', 'Put out the lamp', 'Apagar la lámpara'),
      enabled: () => t.acesa && !solved,
      use: () => {
        t.acesa = false;
        ctx.sfx('burnout', 'lamparina', V(L.x, 1.2, L.z)); // (sonoplasta, §230: a chama miúda e o pavio, do lado dela; não o braseiro que se apaga)
        fumo.start(tNow);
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
    const eco = makeEco({ x: A.alguem.x, z: A.alguem.z, yaw: -Math.PI / 2, period: 7, n: 420, seed: 199, keys: [[0, quieta], [0.5, quieta2]] });
    eco.gain(1.4); // (§202: mais pontos e mais aceso: de longe, alguém sentado; não uma nuvem)
    kit.group.add(eco.points);
    upd.push((_dt, t) => eco.update(t));
  }
  // a luz de cá (§202): nenhuma tocha. As dez lamparinas são o único quente do lado de cá (as testemunhas), o furo é a coluna fria do canto da
  // entrada, e o resto é o frio que sobe da fenda (rente ao parapeito) e uma luz fria e fraca na laje da passagem, onde se julga
  kit.light(X0 + 0.7, 2.2, -2.2, 0x7d90bc, 6).range = 6;
  kit.light(X0 + 0.7, 2.2, -10.4, 0x7d90bc, 6).range = 6;
  kit.light(MU.porta.x, 3.4, ZCA + 1.8, 0x93a4cc, 7).range = 5.5;
  // (§202) o parapeito ganha o capeamento lavrado, gasto onde se apoiava para olhar a Varanda (perto do achado)
  B.stone(0.5, 0.08, Z1 - Z0, M.dressed, X0 - 0.17, 1.09, (Z0 + Z1) / 2);
  boxes.push({ min: V(X0 - 0.42, 1.05, Z0), max: V(X0 + 0.08, 1.13, Z1) });
  // o que sobrou de quem cuidava das lamparinas: a jarra de óleo e o funil, no canto morto junto do muro e da parede leste (longe dos bancos)
  {
    const JX = X1 - 0.32;
    const JZ = ZCA + 0.36;
    const barro = lambert(null, 0x6e4a34);
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 8), barro);
    jar.position.set(JX, 0.17, JZ);
    B.add(jar);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.08, 8), barro);
    neck.position.set(JX, 0.38, JZ);
    B.add(neck);
    const fun = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 6, 1, true), M.iron);
    fun.position.set(JX - 0.26, 0.035, JZ + 0.18);
    fun.rotation.set(Math.PI / 2 - 0.2, 0, 0.6);
    B.add(fun);
    kit.contact(JX - 0.05, JZ + 0.05, 0.7);
    boxes.push({ min: V(JX - 0.14, 0, JZ - 0.14), max: V(JX + 0.14, 0.42, JZ + 0.14) });
    rects.push([JX - 0.14, JZ - 0.14, JX + 0.14, JZ + 0.14, 0.42]);
  }

  // ══ O DESGASTE ══
  kit.wear([[en.at, Z1], [0, -4], [-0.15, -7.6], [MU.porta.x, ZCA]], 1.1);
  kit.wear([[MU.porta.x, ZLA], [ex.at, Z0]], 1.0);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let lajeK = 0;
  let tNow = 0;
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
    r: 2.2, // (§245: era 1,7; o aviso aparece a ~2,4 m do muro, como nas outras portas que julgam)
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved,
    use: () => {
      if (tests.every((t, i) => t.acesa === VERDADE[i])) {
        solved = true;
        ctx.sfx('door');
      } else ctx.recusa();
    },
  });
  // (§245) a 1ª porta que julga do capítulo 3: chegando perto da laje pela 1ª vez (uma vez no save), o pensamento de ensino da argola
  upd.push(argolaEnsina(ctx, V(MU.porta.x, 0, ZCA), 3.0, () => !solved));

  upd.push((dt, t) => {
    tNow = t;
    for (const w of tests) {
      // (§202) a chama encolhe em ~0,4 s (e volta num instante, na recusa); a testemunha se desfaz em pontos junto com a luz
      w.k = w.acesa ? Math.min(1, w.k + dt / 0.25) : Math.max(0, w.k - dt / 0.4);
      const k = w.k;
      w.eco.points.visible = k > 0.02;
      w.chama.visible = k > 0.02;
      (w.chama as THREE.Sprite).material.opacity = 0.3 * k;
      w.luz.intensity = LUZ * k * k;
      w.poca.opacity = 0.3 * k * k;
      w.vidro.color.copy(VIDRO_OFF).lerp(VIDRO_ON, k * k);
      if (k > 0.02) {
        w.eco.update(t);
        (w.eco.points.material as THREE.ShaderMaterial).uniforms.uFade.value = k < 1 ? k * k : 1;
      }
      if (w.acesa && k >= 1) w.fumo.stop();
      else w.fumo.update(t);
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
    subtitle: T('Agora o lado de lá sou eu.', "Now I'm the far side.", 'Ahora el otro lado soy yo.'), // (narrador, §203: responde ao nome dela; de lá, da Varanda, quem olha agora vê ele. Nada de lamparina, banco, janela nem ver)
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
    ambient: { color: 0x7e8eb4, intensity: 2.1 }, // (§268)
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
