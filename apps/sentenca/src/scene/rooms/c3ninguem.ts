// CAPÍTULO 3 · SALA 8 · NINGUÉM EM CASA (docs/cap3/planta.md §4; DESIGN.md §199; PUZZLES.md Sala 52; `tools/verify_c3_ninguem.mjs`). A PORTA-PUZZLE
// (docs/IDEIAS_PUZZLES.md, ideia 18): um painel de LIGAR PONTOS na porta de uma casa, como os do The Witness; a sala inteira existe para ajudar a
// desvendar a porta: as regras estão no que os ecos repetem e no que se vê pelas janelas. O dado não é o centro, mas a ideia final é dele (e do Eco).
// O LUGAR: uma rua de galeria na margem leste da fenda. À esquerda de quem entra, a FACHADA de uma casa (a porta, duas janelas sem grade); a casa
// vai até a parede oeste, e a porta de trás dela é a saída da sala (para a ponte da s9). À direita, na parede leste, três ARMÁRIOS de vizinhos.
//  - A PORTA DA CASA: 6 × 6 cravos (5 × 5 casas). «Tocar a porta» entra no painel (a lousa-painel, engine/painel.ts): cada toque num cravo vizinho
//    do fim da linha a estica (numa reta livre, até lá); tocar um cravo da linha a encolhe até ele. A linha começa no cravo grande (embaixo) e,
//    quando chega ao cravo da saída (em cima, o que tem o dente), a Casa JULGA: abre a porta ou recusa (o escuro; a sala volta ao começo).
//    Nas casas: NÚMEROS e NOMES DE COISAS (BRASEIRO, LIVRO, SINO, DADO).
//  - OS VIZINHOS (ecos mudos) repetem o que faziam todo dia: traçam a linha no armário, abrem, olham dentro, fecham. A linha deles mostra A REGRA
//    DO NÚMERO (quantos LADOS da casa a linha percorre) e A REGRA DA COISA (o nome vale quantas daquelas coisas há DENTRO, atrás daquela porta: os
//    livros do 2º armário, o sino do 3º; o DADO do 3º vale zero, ele não guarda dado nenhum). Do lado de fora há outras: um livro no banquinho.
//  - A CASA: pelas duas janelas se contam as coisas de dentro (um braseiro frio, três livros, dois sinos: um na mesa, um na parede). Do lado de fora
//    há um braseiro na rua e o sino da porta, que o visitante (outro eco) toca sem parar: ninguém atende.
//  - A IDEIA: dentro da casa não há DADO nenhum, e com zero a porta não tem linha (nem com um). O jogador muda a conta: joga o dado pela janela e
//    deixa o ECO dele lá (o eco é um dado parado ali, para a sala), e joga o dado de novo: DOIS. A Casa conta na hora do julgamento.
// A SOLUÇÃO: PUZZLES.md Sala 52. O verificador prova a linha única, as pistas necessárias, as armadilhas e os vizinhos (lê o bloco SALA).
// A ARTE é básica e legível (o `cenografo` faz a fina); os textos são provisórios (o `narrador` revisa).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planDoors, planPlace } from '../plan';
import { mergeInto, rockMass } from '../rocha';
import { makeEco, type Eco, type EcoPose } from '../ecos';
import { makeInscription } from '../inscription';
import { c3Mats, vigilBrazier, type Vigil } from './c3kit';
import { boardMat, bronzeTexture, timberMat } from './c3torre';
import type { Box, Ctx, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o LESTE do mundo), z +2 na parede da entrada (o sul) e -18 no fundo (o norte); y 0 = o chão
// (-28 no mundo). A porta de saída (a de trás da casa) fica na parede da ESQUERDA (o oeste), em z = -12.
// `casa`: a fachada (a face de fora em x = `fachada`, `esp` de espessura), do fundo até `z1`; o teto da casa; a porta e as janelas (z do meio);
// `dentro` = as coisas de dentro (o verificador conta por elas, e a sala as põe: um braseiro, três livros, dois sinos); `fora` = as da rua.
// `porta`: o painel (W × H casas; cravo n = linha × (W + 1) + coluna, a linha 0 em cima, a coluna 0 à esquerda de quem olha a porta; casa c =
// linha × W + coluna); `numeros` = [casa, número]; `coisas` = [palavra, casa]; `solucao` = a linha (cravos), que o verificador confere.
// `vizinhos`: os três armários (3 × 3 casas), com a linha que o eco repete e o que há dentro e fora.
const SALA = {
  "caixa": { "X0": -5.75, "X1": 5.75, "Z0": -18, "Z1": 2, "H": 7, "entrada": -0.75, "porta": -12 },
  "casa": {
    "fachada": -1.5, "esp": 0.4, "z0": -18, "z1": -6.2, "teto": 3.3,
    "porta": { "z": -12, "w": 1.4, "h": 2.5 },
    "janelas": [{ "z": -8.6, "w": 1.4, "y0": 0.9, "y1": 2.1 }, { "z": -15.2, "w": 1.4, "y0": 0.9, "y1": 2.1 }],
    "dentro": { "brasa": 1, "livro": 3, "sino": 2 },
    "fora": { "sino": 1, "brasa": 1 }
  },
  "porta": {
    "W": 5, "H": 5, "S": [2, 5], "E": [3, 0], "passo": 0.22, "y": 1.42,
    "numeros": [[13, 0], [10, 3], [9, 2], [1, 2], [23, 3], [18, 2]],
    "coisas": [["brasa", 7], ["livro", 20], ["sino", 4], ["dado", 0]],
    "solucao": [32, 26, 25, 31, 30, 24, 18, 19, 13, 12, 6, 0, 1, 2, 8, 14, 20, 21, 27, 33, 34, 28, 22, 23, 17, 11, 10, 4, 3]
  },
  "vizinhos": [
    { "nome": "v1", "z": -3.2, "S": [1, 3], "E": [2, 0], "numeros": [[8, 3], [3, 1], [6, 2]], "coisas": [], "dentro": {}, "fora": {}, "eco": [13, 12, 8, 4, 0, 1, 5, 6, 10, 14, 15, 11, 7, 3, 2] },
    { "nome": "v2", "z": -8.8, "S": [0, 3], "E": [3, 0], "numeros": [[7, 0], [8, 0], [1, 3]], "coisas": [["livro", 2]], "dentro": { "livro": 2 }, "fora": { "livro": 1 }, "eco": [12, 8, 4, 0, 1, 5, 6, 2, 3] },
    { "nome": "v3", "z": -14.4, "S": [1, 3], "E": [1, 0], "numeros": [[4, 1]], "coisas": [["sino", 5], ["dado", 7]], "dentro": { "sino": 1 }, "fora": {}, "eco": [13, 12, 8, 4, 5, 6, 7, 3, 2, 1] }
  ],
  "tempo": { "pensarMin": 25 }
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const CS = SALA.casa;
const FX = CS.fachada; // a face de fora da fachada
const FI = FX - CS.esp; // a face de dentro
const HZ1 = CS.z1; // a face de fora da parede sul da casa
const HZI = HZ1 - 0.4; // a de dentro
const TETO = CS.teto;
const PT = SALA.porta;
const DOORZ = CS.porta.z;
const DW2 = CS.porta.w / 2;
const HINGE_Z = DOORZ - DW2; // a dobradiça da porta da casa (o norte do vão)
const NUMW = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'];
const EST = 4.3; // o x em que os vizinhos ficam de pé, diante do armário
const ARM = { x: 4.95, w: 1.0, y0: 1.0, y1: 1.9, prof: 0.8 }; // o armário: a frente em x, a largura e a altura do vão, a fundura

// a forma de um sino (do topo à boca), para o torno
const bellProfile = (r: number, h: number) =>
  [[0.001, 0], [0.5, -0.02], [0.56, -0.12], [0.6, -0.42], [0.66, -0.66], [0.8, -0.84], [0.96, -0.95], [1.0, -1.0], [0.9, -0.99]].map(([a, b]) => new THREE.Vector2(a * r, b * h));

// ── UM PAINEL DE LIGAR PONTOS (a porta da casa e os três armários): as ranhuras, os cravos, o começo, o dente da saída, os glifos nas casas, a
// linha do jogador (giz) e a do eco (pontos de luz). Tudo no grupo `g`, nas coordenadas da sala com a porta fechada. `nx` = para onde a face
// olha (±1 em x); a coluna 0 fica à esquerda de quem olha a face ──
interface Grade {
  W: number;
  H: number;
  no(n: number): THREE.Vector3; // o cravo n (na face)
  linha(path: number[], cor?: number): void;
  ecoLinha: THREE.Points;
  ecoPassos: number[]; // (o índice de pontos em que cada trecho termina)
  glifos: ReturnType<typeof makeInscription>[]; // (os glifos das casas: com a porta aberta, ninguém os lê no lugar de antes)
}
function grade(g: THREE.Group, inscriptions: ReturnType<typeof makeInscription>[], o: { W: number; H: number; passo: number; x: number; y: number; z: number; nx: number; S: [number, number]; E: [number, number]; numeros: number[][]; coisas: (string | number)[][]; eco?: number[]; seed: number; size: number }): Grade {
  const { W, H, passo, nx } = o;
  const NW = W + 1;
  const iron = new THREE.MeshLambertMaterial({ color: 0x2e333d });
  const groove = new THREE.MeshBasicMaterial({ color: 0x0b0c10 });
  const no = (n: number) => {
    const c = n % NW;
    const r = Math.floor(n / NW);
    return new THREE.Vector3(o.x + nx * 0.004, o.y + (H / 2 - r) * passo, o.z - nx * (c - W / 2) * passo);
  };
  const cel = (c: number) => {
    const i = c % W;
    const j = Math.floor(c / W);
    return new THREE.Vector3(o.x, o.y + (H / 2 - j - 0.5) * passo, o.z - nx * (i + 0.5 - W / 2) * passo);
  };
  // as ranhuras (o caminho que a linha pode fazer) e os cravos
  const gs: THREE.BufferGeometry[] = [];
  const gi: THREE.BufferGeometry[] = [];
  for (let r = 0; r <= H; r++)
    for (let c = 0; c <= W; c++) {
      const n = r * NW + c;
      const p = no(n);
      if (c < W) {
        const q = no(n + 1);
        gs.push(new THREE.BoxGeometry(0.004, 0.014, passo).translate((p.x + q.x) / 2 - nx * 0.002, p.y, (p.z + q.z) / 2));
      }
      if (r < H) {
        const q = no(n + NW);
        gs.push(new THREE.BoxGeometry(0.004, passo, 0.014).translate(p.x - nx * 0.002, (p.y + q.y) / 2, p.z));
      }
      gi.push(new THREE.CylinderGeometry(0.019, 0.022, 0.022, 7).rotateZ(Math.PI / 2).translate(p.x + nx * 0.006, p.y, p.z));
    }
  // o começo: o cravo grande, com um anel; a saída: o dente que sai da grade por cima do último cravo
  const s = no(o.S[1] * NW + o.S[0]);
  gi.push(new THREE.CylinderGeometry(0.045, 0.05, 0.02, 12).rotateZ(Math.PI / 2).translate(s.x + nx * 0.004, s.y, s.z));
  gi.push(new THREE.TorusGeometry(0.062, 0.009, 4, 14).rotateY(Math.PI / 2).translate(s.x + nx * 0.004, s.y, s.z));
  const e = no(o.E[1] * NW + o.E[0]);
  gs.push(new THREE.BoxGeometry(0.004, passo * 0.45, 0.022).translate(e.x - nx * 0.002, e.y + passo * 0.225, e.z));
  gi.push(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 9).rotateZ(Math.PI / 2).translate(e.x + nx * 0.006, e.y + passo * 0.45, e.z));
  g.add(mergeInto(gs, groove), mergeInto(gi, iron));
  // os glifos das casas
  let k = 0;
  const glifos: ReturnType<typeof makeInscription>[] = [];
  for (const [c, v] of o.numeros) {
    const p = cel(c as number);
    const ins = makeInscription(g, { words: [NUMW[v as number]], x: p.x + nx * 0.003, y: p.y, z: p.z, nx, nz: 0, size: o.size, age: 0.2, seed: o.seed + k++ }, []);
    inscriptions.push(ins);
    glifos.push(ins);
  }
  for (const [w, c] of o.coisas) {
    const p = cel(c as number);
    const ins = makeInscription(g, { words: [w as string], x: p.x + nx * 0.003, y: p.y, z: p.z, nx, nz: 0, size: o.size, age: 0.2, seed: o.seed + k++ }, []);
    inscriptions.push(ins);
    glifos.push(ins);
  }
  // a linha do jogador (giz): trechos e pontos, um desenho cada (InstancedMesh)
  const segM = new THREE.MeshBasicMaterial({ color: 0xece4d0 });
  const seg = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), segM, W * (H + 1) + H * (W + 1));
  const dot = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 8).rotateZ(Math.PI / 2), segM, NW * (H + 1));
  for (const m of [seg, dot]) {
    m.count = 0;
    m.frustumCulled = false;
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    g.add(m);
  }
  const M4 = new THREE.Matrix4();
  const Q0 = new THREE.Quaternion();
  const linha = (path: number[], cor = 0xece4d0) => {
    segM.color.setHex(cor);
    let ns = 0;
    for (let i = 0; i + 1 < path.length; i++) {
      const a = no(path[i]);
      const b = no(path[i + 1]);
      const vert = Math.abs(a.y - b.y) > 1e-3;
      M4.compose(new THREE.Vector3((a.x + b.x) / 2 + nx * 0.008, (a.y + b.y) / 2, (a.z + b.z) / 2), Q0, new THREE.Vector3(0.012, vert ? passo + 0.03 : 0.03, vert ? 0.03 : passo + 0.03));
      seg.setMatrixAt(ns++, M4);
    }
    seg.count = ns;
    seg.instanceMatrix.needsUpdate = true;
    path.forEach((n, i) => {
      const p = no(n);
      M4.compose(new THREE.Vector3(p.x + nx * 0.012, p.y, p.z), Q0, new THREE.Vector3(1, 1, 1));
      dot.setMatrixAt(i, M4);
    });
    dot.count = path.length > 1 ? path.length : 0;
    dot.instanceMatrix.needsUpdate = true;
  };
  // a linha do eco (os pontos de luz que ele deixa ao traçar): um ponto a cada 2,4 cm ao longo do caminho; o desenho mostra os primeiros N
  const pts: number[] = [];
  const passos: number[] = [];
  const path = o.eco ?? [];
  for (let i = 0; i + 1 < path.length; i++) {
    const a = no(path[i]);
    const b = no(path[i + 1]);
    const n = Math.ceil(a.distanceTo(b) / 0.024);
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const q = pts.length * 0.618; // (o tremido de cada ponto, fixo: a mesma linha todo dia)
      pts.push(a.x + nx * 0.014, a.y + (b.y - a.y) * t + Math.sin(q * 12.9) * 0.004, a.z + (b.z - a.z) * t + Math.sin(q * 7.3) * 0.004);
    }
    passos.push(pts.length / 3);
  }
  const eg = new THREE.BufferGeometry();
  eg.setAttribute('position', new THREE.Float32BufferAttribute(pts.length ? pts : [0, 0, 0], 3));
  const ecoLinha = new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xdcdcc8, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
  ecoLinha.frustumCulled = false;
  ecoLinha.userData.noCollide = true;
  ecoLinha.userData.noPlan = true;
  ecoLinha.renderOrder = 6;
  g.add(ecoLinha);
  return { W, H, no, linha, ecoLinha, ecoPassos: passos, glifos };
}

// A FOLHA QUE GIRA (a porta da casa e as dos armários): o dado e o jogador batem nela em qualquer ângulo. No quadro do pivô (a dobradiça, no
// grupo da sala), a folha ocupa x de `x0` a `x1` (a espessura, com o painel e os cravos), z de `z0` a `z1` (a largura) e y de `y0` a `y1`
function folha(pivot: THREE.Group, f: { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number }) {
  return {
    clamp(p: THREE.Vector3, vel: THREE.Vector3, e: number, R: number) {
      if (p.y < f.y0 - R || p.y > f.y1 + R) return;
      const c = Math.cos(pivot.rotation.y);
      const s = Math.sin(pivot.rotation.y);
      const dx = p.x - pivot.position.x;
      const dz = p.z - pivot.position.z;
      const lx = c * dx - s * dz;
      const lz = s * dx + c * dz;
      if (lz < f.z0 - R || lz > f.z1 + R || lx < f.x0 - R || lx > f.x1 + R) return;
      // sai pelo lado mais perto (a face de fora ou a de dentro)
      const fora = f.x1 - lx < lx - f.x0;
      const nl = fora ? f.x1 + R : f.x0 - R;
      p.x = pivot.position.x + c * nl + s * lz;
      p.z = pivot.position.z - s * nl + c * lz;
      const vn = (vel.x * c - vel.z * s) * (fora ? 1 : -1);
      if (vn < 0) {
        vel.x -= (1 + e) * vn * c * (fora ? 1 : -1);
        vel.z += (1 + e) * vn * s * (fora ? 1 : -1);
      }
    },
    // (o jogador) a folha em quatro pedaços, cada um na caixa dele no chão
    rects(): Rect[] {
      const c = Math.cos(pivot.rotation.y);
      const s = Math.sin(pivot.rotation.y);
      const out: Rect[] = [];
      for (let k = 0; k < 4; k++) {
        const za = f.z0 + ((f.z1 - f.z0) * k) / 4;
        const zb = f.z0 + ((f.z1 - f.z0) * (k + 1)) / 4;
        const xs: number[] = [];
        const zs: number[] = [];
        for (const lx of [f.x0, f.x1])
          for (const lz of [za, zb]) {
            xs.push(pivot.position.x + c * lx + s * lz);
            zs.push(pivot.position.z - s * lx + c * lz);
          }
        out.push([Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), f.y1]);
      }
      return out;
    },
  };
}

export function buildC3Ninguem(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Ninguém em Casa'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  // (a s7 «Arrepio» é a sala de antes na planta: enquanto ela não existe, a entrada fica tampada e sem o corredor da fila, `linkedEntry`)
  const comArrepio = !!planPlace('Arrepio'); // i18n-ok (chave da planta)
  const woodM = timberMat();
  // uma peça de pedra que só o dado precisa sentir (molduras, cornijas, folhas de janela, a lanterna): o jogador já para na parede atrás
  const peca = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    B.stone(w, h, d, mat, x, y, z);
    boxes.push({ min: V(x - w / 2, y - h / 2, z - d / 2), max: V(x + w / 2, y + h / 2, z + d / 2) });
  };
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES DA GALERIA ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), M.rockDark);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a parede leste (a dos armários)
  solid(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // o fundo (o norte)

  // ══ A CASA: a fachada (com a porta e as duas janelas), a parede sul, o teto de dentro ══
  {
    const DM = M.dressed;
    const cuts: [number, number, number, number][] = []; // [z0, z1, y0, y1] dos vãos
    cuts.push([DOORZ - DW2, DOORZ + DW2, 0, CS.porta.h]);
    for (const j of CS.janelas) cuts.push([j.z - j.w / 2, j.z + j.w / 2, j.y0, j.y1]);
    cuts.sort((a, b) => a[0] - b[0]);
    let z = CS.z0;
    for (const [a, b, y0, y1] of cuts) {
      if (a > z) solid(FI, 0, z, FX, H, a, DM);
      if (y0 > 0) solid(FI, 0, a, FX, y0, b, DM); // o peitoril
      solid(FI, y1, a, FX, H, b, DM, false); // a verga e o resto da parede em cima
      z = b;
    }
    solid(FI, 0, z, FX, H, HZ1, DM);
    // as molduras dos vãos (pedra lavrada saindo um dedo) e a soleira
    for (const [a, b, y0, y1] of cuts) {
      peca(0.06, y1 - y0 + 0.16, 0.12, DM, FX + 0.03, (y0 + y1) / 2, a - 0.06);
      peca(0.06, y1 - y0 + 0.16, 0.12, DM, FX + 0.03, (y0 + y1) / 2, b + 0.06);
      peca(0.08, 0.14, b - a + 0.36, DM, FX + 0.04, y1 + 0.07, (a + b) / 2);
      if (y0 > 0) peca(0.14, 0.06, b - a + 0.2, DM, FX + 0.05, y0 - 0.03, (a + b) / 2);
    }
    B.stone(0.5, 0.04, CS.porta.w + 0.2, DM, FX - 0.05, 0.02, DOORZ);
    // a parede sul da casa e o teto de dentro (as traves de madeira)
    solid(X0, 0, HZI, FX, H, HZ1, DM);
    B.stone(FI - X0, 0.18, HZI - CS.z0, woodM, (X0 + FI) / 2, TETO + 0.09, (CS.z0 + HZI) / 2);
    boxes.push({ min: V(X0, TETO, CS.z0), max: V(FI, TETO + 0.18, HZI) });
    for (let zz = CS.z0 + 1.1; zz < HZI - 0.3; zz += 1.6) B.stone(FI - X0, 0.16, 0.14, woodM, (X0 + FI) / 2, TETO - 0.08, zz);
    // a cornija da fachada, na altura do teto da casa (de fora, a casa tem um andar só; a galeria continua por cima)
    peca(0.22, 0.16, HZ1 - CS.z0, DM, FX + 0.08, TETO + 0.25, (CS.z0 + HZ1) / 2);
    // as janelas sem grade: as folhas de madeira abertas para fora, encostadas na fachada
    for (const j of CS.janelas)
      for (const sg of [-1, 1]) {
        peca(0.04, j.y1 - j.y0 - 0.04, j.w / 2 - 0.02, woodM, FX + 0.06, (j.y0 + j.y1) / 2, j.z + sg * (j.w / 2 + 0.1 + (j.w / 2 - 0.02) / 2));
      }
  }

  // ══ DENTRO DA CASA (o que se conta pelas janelas: SALA.casa.dentro) ══
  const vigs: Vigil[] = [];
  const bronze = new THREE.MeshLambertMaterial({ map: bronzeTexture(), side: THREE.DoubleSide });
  const sinosDentro: THREE.Object3D[] = [];
  {
    // a MESA, diante da 1ª janela, com a lamparina acesa (a luz da casa vazia) e o SINO de mão
    const tx = -3.2;
    const tz = CS.janelas[0].z + 0.15;
    B.stone(0.8, 0.06, 1.3, woodM, tx, 0.78, tz);
    for (const [dx, dz] of [[-0.33, -0.58], [0.33, -0.58], [-0.33, 0.58], [0.33, 0.58]]) B.stone(0.07, 0.75, 0.07, woodM, tx + dx, 0.375, tz + dz);
    boxes.push({ min: V(tx - 0.4, 0, tz - 0.65), max: V(tx + 0.4, 0.81, tz + 0.65) });
    rects.push([tx - 0.4, tz - 0.65, tx + 0.4, tz + 0.65, 0.81]);
    kit.contact(tx, tz, 1.1, 1.6);
    // a lamparina
    B.stone(0.12, 0.04, 0.12, M.iron, tx - 0.15, 0.83, tz - 0.35);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), new THREE.MeshBasicMaterial({ color: 0xffc070 }));
    glass.position.set(tx - 0.15, 0.92, tz - 0.35);
    kit.group.add(glass);
    B.stone(0.13, 0.03, 0.13, M.iron, tx - 0.15, 1.005, tz - 0.35);
    kit.flameGlow(tx - 0.15, 0.94, tz - 0.35, 0.7, 0xffb060);
    const l = kit.light(tx - 0.15, 1.15, tz - 0.35, 0xffb060, 13);
    l.range = 7;
    // o sino de mão (o 1º sino de dentro)
    const hb = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(0.11, 0.16), 10), bronze);
    cup.position.y = 0.16;
    hb.add(cup);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.12, 6), woodM);
    handle.position.y = 0.23;
    hb.add(handle);
    hb.position.set(tx + 0.22, 0.81, tz + 0.38);
    kit.group.add(hb);
    sinosDentro.push(hb);
    boxes.push({ min: V(tx - 0.28, 0.81, tz - 0.48), max: V(tx + 0.36, 1.1, tz + 0.52) }); // (a lamparina e o sino em cima da mesa)
    // o banco (não é mesa) e o pano
    B.stone(0.42, 0.06, 1.6, woodM, X0 + 0.32, 0.46, tz + 0.2);
    for (const dz of [-0.65, 0.65]) B.stone(0.36, 0.44, 0.08, woodM, X0 + 0.32, 0.22, tz + 0.2 + dz);
    boxes.push({ min: V(X0 + 0.1, 0, tz - 0.6), max: V(X0 + 0.54, 0.49, tz + 1.0) });
    rects.push([X0 + 0.1, tz - 0.6, X0 + 0.54, tz + 1.0, 0.49]);
    // a estante na parede de trás, diante da 1ª janela: três LIVROS de pé (e o resto da prateleira vazio)
    const sz = CS.janelas[0].z - 0.15;
    for (const y of [1.2, 1.75]) B.stone(0.28, 0.04, 1.3, woodM, X0 + 0.14, y, sz);
    for (const dz of [-0.64, 0.64]) B.stone(0.28, 0.62, 0.04, woodM, X0 + 0.14, 1.48, sz + dz);
    boxes.push({ min: V(X0, 1.15, sz - 0.66), max: V(X0 + 0.3, 1.8, sz + 0.66) });
    rects.push([X0, sz - 0.66, X0 + 0.3, sz + 0.66, 1.8]);
    const cores = [0x9a3a2a, 0x3f6a43, 0x8a6a3a, 0x4a4170, 0x8a7a4a];
    for (let i = 0; i < CS.dentro.livro; i++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.08), lambert(null, cores[i % cores.length]));
      bk.position.set(X0 + 0.16, 1.22 + 0.17, sz - 0.35 + i * 0.16);
      bk.rotation.x = i === CS.dentro.livro - 1 ? 0.18 : 0;
      B.add(bk);
    }
    // o 2º sino: o sino da casa, num braço de ferro na parede de trás, diante da 2ª janela (com a corda)
    const j2 = CS.janelas[1];
    const wb = new THREE.Group();
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(0.22, 0.32), 12), bronze);
    wb.add(bell);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 4), lambert(null, 0x8a7656));
    cord.position.y = -0.5;
    cord.userData.noCollide = true; // (a corda do sino da casa: solta, quem passa a afasta)
    wb.add(cord);
    wb.position.set(X0 + 0.5, 1.95, j2.z - 0.2);
    kit.group.add(wb);
    sinosDentro.push(wb);
    B.stone(0.5, 0.04, 0.04, M.iron, X0 + 0.25, 2.0, j2.z - 0.2);
    boxes.push({ min: V(X0, 1.6, j2.z - 0.45), max: V(X0 + 0.75, 2.05, j2.z + 0.05) });
    rects.push([X0, j2.z - 0.45, X0 + 0.75, j2.z + 0.05, 2.05]);
    // o BRASEIRO de dentro, frio, diante da 2ª janela (de vigília: se o Fogo chegar lá, ele arde, mas a conta é de braseiros, não de fogos)
    const v = vigilBrazier(kit, ctx, -3.5, j2.z + 0.3, { poolR: 1.4 });
    vigs.push(v);
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
    // a cama no fundo, a arca, a esteira: a casa de alguém
    B.stone(1.0, 0.4, 2.0, woodM, X0 + 0.6, 0.2, CS.z0 + 1.1);
    B.stone(0.9, 0.12, 1.8, lambert(null, 0x5a5048), X0 + 0.6, 0.46, CS.z0 + 1.15);
    boxes.push({ min: V(X0, 0, CS.z0), max: V(X0 + 1.1, 0.52, CS.z0 + 2.1) });
    rects.push([X0, CS.z0, X0 + 1.1, CS.z0 + 2.1, 0.52]);
    B.stone(0.6, 0.5, 0.9, woodM, FI - 0.4, 0.25, CS.z0 + 0.7);
    boxes.push({ min: V(FI - 0.7, 0, CS.z0 + 0.25), max: V(FI - 0.1, 0.5, CS.z0 + 1.15) });
    rects.push([FI - 0.7, CS.z0 + 0.25, FI - 0.1, CS.z0 + 1.15, 0.5]);
    kit.rug(-3.7, DOORZ, 1.4, 2.4, '#4a3426', '#7a5a3a', Math.PI / 2);
    // uma 2ª luz, fraca, no fundo da casa (a 2ª janela precisa ler de fora)
    const l2 = kit.light(-3.0, 2.5, j2.z - 0.2, 0xffa050, 7);
    l2.range = 5;
  }

  // ══ A RUA: o sino da porta (de fora), o braseiro da rua, as tochas ══
  const doorbell = new THREE.Group();
  {
    const bz = DOORZ - DW2 - 0.45;
    B.stone(0.32, 0.04, 0.04, M.iron, FX + 0.16, 2.5, bz);
    const bell = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(0.13, 0.2), 12), bronze);
    doorbell.add(bell);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.75, 4), lambert(null, 0x8a7656));
    cord.position.y = -0.55;
    cord.userData.noCollide = true; // (a corda do sino: uma corda solta, quem passa a afasta; o sino fica acima da cabeça)
    doorbell.add(cord);
    doorbell.position.set(FX + 0.3, 2.47, bz);
    boxes.push({ min: V(FX, 2.2, bz - 0.16), max: V(FX + 0.46, 2.55, bz + 0.16) });
    kit.group.add(doorbell);
    const v = vigilBrazier(kit, ctx, -3.4, -2.2, { poolR: 1.4 });
    vigs.push(v);
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
  }
  kit.torch(FX + 0.05, 2.6, DOORZ + 1.35, 1, 0, 0.4);
  kit.torch(FX + 0.05, 2.6, CS.z0 + 1.0, 1, 0, 1.7);
  kit.torch(X1 - 0.05, 2.5, -6.0, -1, 0, 0.9);
  kit.torch(X1 - 0.05, 2.5, -11.6, -1, 0, 2.3);
  kit.torch(X1 - 0.05, 2.5, -17.0, -1, 0, 1.2);
  kit.torch(3.2, 2.5, Z1 - 0.05, 0, -1, 0.6);

  // ══ A PORTA DA CASA (o painel) ══
  const leafG = new THREE.Group();
  leafG.position.set(FX - 0.06, 0, HINGE_Z);
  kit.group.add(leafG);
  const leafIn = new THREE.Group(); // (no quadro da sala, com a porta fechada)
  leafIn.position.set(-(FX - 0.06), 0, -HINGE_Z);
  leafG.add(leafIn);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, CS.porta.h - 0.02, CS.porta.w - 0.04), lambert(null, 0x4a3828));
  leaf.position.set(FX - 0.06, CS.porta.h / 2, DOORZ);
  leafIn.add(leaf);
  kit.surfaces.push(leaf);
  {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.012, PT.H * PT.passo + 0.2, PT.W * PT.passo + 0.2), boardMat());
    plate.position.set(FX - 0.015, PT.y, DOORZ);
    leafIn.add(plate);
    for (const y of [0.25, CS.porta.h - 0.25]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.07, CS.porta.w - 0.06), M.iron);
      band.position.set(FX - 0.012, y, DOORZ);
      leafIn.add(band);
    }
  }
  const folhaPorta = folha(leafG, { x0: -0.04, x1: 0.075, z0: 0.02, z1: CS.porta.w - 0.02, y0: 0, y1: CS.porta.h });
  const PG = grade(leafIn, kit.inscriptions, { W: PT.W, H: PT.H, passo: PT.passo, x: FX - 0.008, y: PT.y, z: DOORZ, nx: 1, S: PT.S as [number, number], E: PT.E as [number, number], numeros: PT.numeros, coisas: PT.coisas, seed: 830, size: 0.14 });
  const NWp = PT.W + 1;
  const SN = PT.S[1] * NWp + PT.S[0];
  const EN = PT.E[1] * NWp + PT.E[0];

  // ══ OS VIZINHOS: três armários na parede leste, cada um com o painel na porta, o que há dentro e o eco que o abre todo dia ══
  interface Vizinho {
    pivot: THREE.Group;
    folha: ReturnType<typeof folha>;
    grade: Grade;
    eco: Eco;
    periodo: number;
    atraso: number;
  }
  const vizinhos: Vizinho[] = [];
  const POSE: Record<string, EcoPose> = {
    parado: { armR: [0.05, 0.1, 0.15], armL: [0.05, 0.1, 0.15] },
    alcanca: { armR: [1.25, -0.05, 0.25], armL: [0.1, 0.1, 0.2], lean: 0.05 },
    traca: { armR: [1.35, 0.15, 0.2], armL: [0.1, 0.1, 0.2], lean: 0.05, twist: -0.1 },
    puxa: { armR: [0.95, 0.35, 0.7], armL: [0.1, 0.1, 0.2], lean: -0.06, twist: 0.25 },
    olha: { armR: [0.7, 0.1, 0.5], armL: [0.55, 0.1, 0.4], lean: 0.32, head: 0.18 },
  };
  SALA.vizinhos.forEach((d, k) => {
    const z = d.z;
    const x0 = ARM.x;
    const x1 = X1;
    const zN = z - ARM.w / 2;
    const zS = z + ARM.w / 2;
    // o corpo de pedra do armário (embaixo, em cima e dos lados do vão; o fundo é a parede)
    solid(x0, 0, zN - 0.12, x1, ARM.y0, zS + 0.12, M.dressed);
    solid(x0, ARM.y1, zN - 0.12, x1, ARM.y1 + 0.25, zS + 0.12, M.dressed, false);
    solid(x0, ARM.y0, zN - 0.12, x1, ARM.y1, zN, M.dressed, false);
    solid(x0, ARM.y0, zS, x1, ARM.y1, zS + 0.12, M.dressed, false);
    B.stone(0.06, ARM.y1 - ARM.y0, ARM.w, lambert(null, 0x1a1714), x1 - 0.03, (ARM.y0 + ARM.y1) / 2, z); // (o fundo escuro do vão)
    // o que há DENTRO (os livros, o sino) e FORA (o livro no banquinho)
    const din = d.dentro as Record<string, number>;
    const fora = d.fora as Record<string, number>;
    const cores = [0x6a2a22, 0x2f4a33, 0x5a4a2a];
    for (let i = 0; i < (din.livro ?? 0); i++) {
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.07), lambert(null, cores[i % 3]));
      bk.position.set(x0 + 0.45, ARM.y0 + 0.14, z - 0.12 + i * 0.16);
      B.add(bk);
    }
    for (let i = 0; i < (din.sino ?? 0); i++) {
      const sb = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(0.1, 0.15), 10), bronze);
      sb.position.set(x0 + 0.42, ARM.y0 + 0.16, z + i * 0.25);
      B.add(sb);
    }
    if (!din.livro && !din.sino) {
      // (o 1º: um pote de barro e um pano dobrado: nada que tenha nome numa casa do painel)
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.22, 8), lambert(null, 0x7a4a32));
      pot.position.set(x0 + 0.4, ARM.y0 + 0.11, z - 0.15);
      B.add(pot);
      B.stone(0.3, 0.06, 0.28, lambert(null, 0x5a5048), x0 + 0.4, ARM.y0 + 0.03, z + 0.2);
    }
    boxes.push({ min: V(x0 + 0.15, ARM.y0, zN), max: V(X1, ARM.y0 + 0.36, zS) }); // (o que o armário guarda)
    if (fora.livro) {
      // o banquinho do lado do armário, com um livro deitado
      const sx = x0 - 0.35;
      const sz = zS + 0.45;
      B.stone(0.42, 0.06, 0.42, woodM, sx, 0.5, sz);
      for (const [dx, dz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) B.stone(0.05, 0.47, 0.05, woodM, sx + dx, 0.235, sz + dz);
      boxes.push({ min: V(sx - 0.21, 0, sz - 0.21), max: V(sx + 0.21, 0.53 + 0.06 * fora.livro, sz + 0.21) });
      rects.push([sx - 0.21, sz - 0.21, sx + 0.21, sz + 0.21, 0.53]);
      for (let i = 0; i < fora.livro; i++) {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.27), lambert(null, 0x3a3150));
        bk.position.set(sx, 0.56 + i * 0.06, sz);
        bk.rotation.y = 0.4;
        B.add(bk);
      }
    }
    // a lanterna do vizinho, num braço de ferro em cima do armário, do lado da dobradiça: a luz cai na porta (o painel precisa ler de longe)
    {
      const lx = x0 - 0.32;
      const lz = zN - 0.05;
      const ly = ARM.y1 + 0.55;
      peca(0.36, 0.03, 0.03, M.iron, x0 - 0.16, ly + 0.22, lz);
      peca(0.12, 0.02, 0.12, M.iron, lx, ly + 0.09, lz);
      peca(0.12, 0.02, 0.12, M.iron, lx, ly - 0.09, lz);
      boxes.push({ min: V(lx - 0.06, ly - 0.1, lz - 0.06), max: V(lx + 0.06, ly + 0.1, lz + 0.06) });
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.09), new THREE.MeshBasicMaterial({ color: 0xffc070 }));
      gl.position.set(lx, ly, lz);
      kit.group.add(gl);
      kit.flameGlow(lx, ly, lz, 0.6, 0xffb060);
      const ll = kit.light(lx - 0.35, ly - 0.1, lz + 0.4, 0xffb060, 7);
      ll.range = 4.5;
    }
    // a porta do armário (a dobradiça no norte), com o painel por fora
    const pivot = new THREE.Group();
    pivot.position.set(x0 - 0.05, 0, zN);
    kit.group.add(pivot);
    const inner = new THREE.Group();
    inner.position.set(-(x0 - 0.05), 0, -zN);
    pivot.add(inner);
    const lf = new THREE.Mesh(new THREE.BoxGeometry(0.05, ARM.y1 - ARM.y0 + 0.08, ARM.w + 0.04), lambert(null, 0x4a3828));
    lf.position.set(x0 - 0.025, (ARM.y0 + ARM.y1) / 2, z);
    inner.add(lf);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.76, 0.76), boardMat());
    pl.position.set(x0 - 0.055, (ARM.y0 + ARM.y1) / 2, z);
    inner.add(pl);
    const gr = grade(inner, kit.inscriptions, { W: 3, H: 3, passo: 0.2, x: x0 - 0.06, y: (ARM.y0 + ARM.y1) / 2, z, nx: -1, S: d.S as [number, number], E: d.E as [number, number], numeros: d.numeros, coisas: d.coisas, eco: d.eco, seed: 860 + k * 10, size: 0.13 });
    // o vizinho: um eco de pé diante do armário, um pouco ao sul (a porta abre para o norte), virado para ele
    const periodo = 12;
    const atraso = k * 4.1;
    const eco = makeEco({
      x: EST,
      z: z + 0.7,
      yaw: Math.PI / 2 - 0.45,
      period: periodo,
      delay: atraso,
      n: 320,
      seed: 91 + k * 13,
      limbs: 3,
      keys: [
        [0.0, POSE.parado],
        [0.08, POSE.parado],
        [0.15, POSE.alcanca],
        [0.4, POSE.traca],
        [0.5, POSE.puxa],
        [0.6, POSE.olha],
        [0.78, POSE.olha],
        [0.86, POSE.puxa],
        [0.94, POSE.parado],
      ],
    });
    kit.group.add(eco.points);
    vizinhos.push({ pivot, folha: folha(pivot, { x0: -0.035, x1: 0.05, z0: -0.02, z1: ARM.w + 0.02, y0: ARM.y0 - 0.04, y1: ARM.y1 + 0.04 }), grade: gr, eco, periodo, atraso });
  });

  // ══ O VISITANTE: um eco que toca o sino da porta, espera, vai espiar pela 1ª janela e volta (ninguém atende) ══
  const VIS = { periodo: 16, atraso: 2.3 };
  const visKeys: [number, EcoPose][] = [
    [0.0, POSE.parado],
    [0.06, POSE.parado],
    [0.12, { armR: [2.3, -0.2, 0.1], armL: [0.1, 0.1, 0.2], head: -0.15 }],
    [0.16, { armR: [2.0, -0.2, 0.35], armL: [0.1, 0.1, 0.2], head: -0.1 }],
    [0.2, { armR: [2.3, -0.2, 0.1], armL: [0.1, 0.1, 0.2], head: -0.15 }],
    [0.26, POSE.parado],
    [0.42, { ...POSE.parado, head: 0.35 }],
    [0.5, POSE.parado],
    [0.6, POSE.parado],
    [0.66, { armR: [0.4, 0.1, 0.3], armL: [0.4, 0.1, 0.3], lean: 0.34, head: 0.1 }],
    [0.78, { armR: [0.4, 0.1, 0.3], armL: [0.4, 0.1, 0.3], lean: 0.34, head: 0.1 }],
    [0.84, POSE.parado],
  ];
  const visitante = makeEco({ x: 0, z: 0, yaw: -Math.PI / 2, period: VIS.periodo, delay: VIS.atraso, n: 320, seed: 137, limbs: 3, keys: visKeys });
  kit.group.add(visitante.points);
  // o caminho dele: do sino da porta (A) por fora (B, atrás de quem olha a porta de perto) até a janela (C), e de volta
  const VA = V(FX + 0.75, 0, DOORZ - DW2 - 0.55);
  const VB = V(0.6, 0, DOORZ + 0.2);
  const VC = V(FX + 0.62, 0, CS.janelas[0].z);
  const visPos = (f: number, out: THREE.Vector3) => {
    const seg = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, u: number) => (u < 0.5 ? out.lerpVectors(a, b, u * 2) : out.lerpVectors(b, c, u * 2 - 1));
    if (f < 0.5) return out.copy(VA);
    if (f < 0.62) return seg(VA, VB, VC, (f - 0.5) / 0.12);
    if (f < 0.82) return out.copy(VC);
    if (f < 0.94) return seg(VC, VB, VA, (f - 0.82) / 0.12);
    return out.copy(VA);
  };

  // ══ A ENTRADA TAMPADA (enquanto a s7 não existe) ══
  let plugIn: THREE.Mesh | null = null;
  if (!comArrepio) {
    const g: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 7; k++) {
      const a = k / 6 - 0.5;
      g.push(rockMass({ x: en.at + a * 1.6, y: 0.35 + (k % 3) * 0.6, z: Z1 + 0.85 + (k % 2) * 0.2, w: 0.8, h: 0.8, d: 0.75, seed: 6170 + k, amp: 0.1, round: 0.3 }));
    }
    g.push(rockMass({ x: en.at, y: 1.6, z: Z1 + 1.05, w: 2.1, h: 2.6, d: 0.7, seed: 6179, amp: 0.12, round: 0.15 }));
    plugIn = mergeInto(g, M.rock);
    plugIn.userData.noPlan = true;
    kit.group.add(plugIn);
  }

  kit.wear([[en.at, Z1], [0.6, -5], [FX + 0.6, DOORZ]], 1.2);
  kit.wear([[EST, -2], [EST, -15]], 0.9);
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let path: number[] = [SN];
  let solved = false;
  let tSolved = -1;
  let tNow = 0;
  let openK = 0;
  let eK = 0;
  const dentroDaCasa = (p: THREE.Vector3) => p.x > X0 && p.x < FI - 0.05 && p.z > CS.z0 && p.z < HZI && p.y < TETO;
  // os dados DENTRO da casa agora: o dado parado lá e o eco dele (o eco é um dado parado ali, para a sala: DESIGN.md §192)
  const dadosDentro = () => (ctx.die.state === 'rest' && dentroDaCasa(ctx.die.pos) ? 1 : 0) + (ctx.eco.here && dentroDaCasa(ctx.eco.pos) ? 1 : 0);
  const casaDe = (a: number, b: number) => {
    const c1 = a % NWp;
    const r1 = Math.floor(a / NWp);
    const c2 = b % NWp;
    const r2 = Math.floor(b / NWp);
    const res: number[] = [];
    if (r1 === r2) {
      const c = Math.min(c1, c2);
      if (r1 > 0) res.push((r1 - 1) * PT.W + c);
      if (r1 < PT.H) res.push(r1 * PT.W + c);
    } else {
      const r = Math.min(r1, r2);
      if (c1 > 0) res.push(r * PT.W + c1 - 1);
      if (c1 < PT.W) res.push(r * PT.W + c1);
    }
    return res;
  };
  const ladosDe = (p: number[]) => {
    const l = new Array(PT.W * PT.H).fill(0);
    for (let i = 0; i + 1 < p.length; i++) for (const c of casaDe(p[i], p[i + 1])) l[c]++;
    return l;
  };
  const dentro = CS.dentro as Record<string, number>;
  // O JULGAMENTO: a linha chegou à saída. A Casa confere cada casa: o número, ou quantas daquelas coisas há dentro agora
  const julgar = () => {
    const l = ladosDe(path);
    const d = dadosDentro();
    const bate = PT.numeros.every(([c, v]) => l[c] === v) && PT.coisas.every(([w, c]) => l[c as number] === (w === 'dado' ? d : (dentro[w as string] ?? 0)));
    if (bate) {
      solved = true;
      tSolved = tNow;
      PG.linha(path, 0xffd36b);
      ctx.sfx('door');
    } else ctx.recusa();
  };
  // O TOQUE NUM CRAVO (o painel): estica a linha numa reta livre até ele, ou a encolhe até ele
  const toque = (n: number) => {
    if (solved || n < 0 || ctx.dark() > 0) return;
    const k = path.indexOf(n);
    if (k >= 0) {
      if (k < path.length - 1) {
        path = path.slice(0, k + 1);
        PG.linha(path);
        ctx.sfx('piece');
      }
      return;
    }
    const end = path[path.length - 1];
    const ec = end % NWp;
    const er = Math.floor(end / NWp);
    const nc = n % NWp;
    const nr = Math.floor(n / NWp);
    if (ec !== nc && er !== nr) return;
    const step = ec === nc ? (nr > er ? NWp : -NWp) : nc > ec ? 1 : -1;
    const run: number[] = [];
    for (let m = end + step; ; m += step) {
      if (path.includes(m)) return;
      if (m === EN && m !== n) return; // (a saída é o fim: não se passa por ela)
      run.push(m);
      if (m === n) break;
    }
    path = [...path, ...run];
    PG.linha(path);
    ctx.sfx('piece');
    if (path[path.length - 1] === EN) julgar();
  };
  const alvos: PainelAlvo[] = [];
  for (let n = 0; n < NWp * (PT.H + 1); n++) alvos.push({ p: PG.no(n), n: V(1, 0, 0) });
  const painel: Painel = {
    center: (out) => out.set(FX, PT.y, DOORZ),
    normal: V(1, 0, 0),
    span: (PT.H * PT.passo) / 2 + 0.16,
    pick: PT.passo * 0.48,
    alvos: () => alvos,
    ativo: () => !solved,
    toque,
    rotulo: T('Tocar a porta', 'Touch the door', 'Tocar la puerta'),
  };
  leaf.userData.painel = painel;

  const poeInicio = () => {
    path = [SN];
    PG.linha(path);
    solved = false;
    tSolved = -1;
    openK = 0;
    eK = 0;
    leafG.rotation.y = 0;
    door.setOpen(0);
    for (const v of vigs) v.reset();
  };
  poeInicio();

  const estado = () => ({ linha: path.join('-'), resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__ninguem = {
      estado: () => ({ ...estado(), dados: dadosDentro(), lados: ladosDe(path) }),
      toque,
      solucao: () => PT.solucao.slice(),
    };
  const tmp = V(0, 0, 0);

  return {
    chapter: 3,
    eco: true,
    name: 'Ninguém em Casa', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A casa da esquina.', 'The house on the corner.', 'La casa de la esquina.'), // (PROVISÓRIA: o narrador acerta; o lugar e o clima, nada do que fazer)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    linkedEntry: !comArrepio,
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#05070c', near: 9, far: 30 },
    ambient: { color: 0x44587e, intensity: 0.85 },
    boxes: [...boxes, ...kit.boxes],
    sockets: vigs.map((v) => v.b.socket),
    ambience: { size: 0.8 },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(eK > 0.85)];
      // a porta da casa: fechada, barra o vão; aberta, a folha fica deitada para dentro, junto da parede norte do vão
      if (openK < 0.85) r.push([FI, DOORZ - DW2, FX, DOORZ + DW2]);
      r.push(...folhaPorta.rects());
      for (const z of vizinhos) r.push(...z.folha.rects());
      if (plugIn) r.push([en.at - 1.4, Z1 - 0.1, en.at + 1.4, Z1 + 2]);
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
      // as folhas que giram (a porta da casa e as dos armários) não são caixas
      folhaPorta.clamp(p, vel, e, R);
      for (const z of vizinhos) z.folha.clamp(p, vel, e, R);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    // (nesta sala o dado parado fica onde parou, em qualquer lugar, enquanto o jogador está nela: nada de voltar sozinho para a mão. O jogador o
    // recolhe; quem sai e o esquece, recebe de volta como sempre)
    holdsDie: () => ctx.die.state === 'rest' && ctx.here(),
    update(dt, t) {
      tNow = t;
      kit.tick(dt, t);
      for (const v of vigs) v.update(dt, t);
      // os vizinhos: a linha que cresce, a porta que abre, o olhar dentro, a porta que fecha
      for (const z of vizinhos) {
        z.eco.update(t);
        const f = ((((t + z.atraso) / z.periodo) % 1) + 1) % 1;
        const sm = (a: number, b: number) => THREE.MathUtils.smoothstep(f, a, b);
        const grow = sm(0.15, 0.4);
        const total = z.grade.ecoPassos[z.grade.ecoPassos.length - 1] ?? 0;
        z.grade.ecoLinha.geometry.setDrawRange(0, Math.round(total * grow));
        (z.grade.ecoLinha.material as THREE.PointsMaterial).opacity = grow > 0 ? Math.min(1, 1 - sm(0.86, 0.94)) : 0;
        const ab = sm(0.48, 0.58) * (1 - sm(0.8, 0.9));
        z.pivot.rotation.y = -1.75 * ab;
        for (const g of z.grade.glifos) g.hidden = ab > 0.02;
      }
      // o visitante e o sino da porta (ele puxa a corda: o sino balança; ninguém atende)
      {
        const f = ((((t + VIS.atraso) / VIS.periodo) % 1) + 1) % 1;
        visitante.points.position.copy(visPos(f, tmp));
        const ida = f > 0.5 && f < 0.62;
        const volta = f > 0.82 && f < 0.94;
        visitante.points.rotation.y = ida ? -0.1 : volta ? Math.PI : -Math.PI / 2;
        visitante.update(t);
        const u = f - 0.14;
        doorbell.rotation.x = u > 0 && u < 0.2 ? 0.35 * Math.exp(-u * 18) * Math.sin(u * 60) : 0;
        if (u > 0 && u < dt / VIS.periodo + 1e-4 && ctx.here()) ctx.sfx('sino', 'e4', doorbell.position);
      }
      // a porta da casa: aceita, a linha brilha, e ela abre para dentro; a de trás (a saída) abre junto
      if (solved && t - tSolved > 0.9) openK = Math.min(1, openK + dt / 1.6);
      leafG.rotation.y = -1.55 * (openK * openK * (3 - 2 * openK));
      for (const g of PG.glifos) g.hidden = openK > 0.02;
      if (solved && openK > 0.3 && eK < 1) {
        eK = Math.min(1, eK + dt / 1.4);
        door.setOpen(eK);
      }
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
      tSolved = -99;
      path = PT.solucao.slice();
      PG.linha(path, 0xffd36b);
      openK = 1;
      eK = 1;
      leafG.rotation.y = -1.55;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
