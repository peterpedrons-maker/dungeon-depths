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
import { telaFina } from '../pixelfino';
import { ARCH_TOP, buildDoor, buildEntrance, doorFrame, DW, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST, planoMetros } from '../arch';
import { Batch } from '../peso';
import { planDoors, planPlace } from '../plan';
import { mergeInto, rockMass } from '../rocha';
import { ecoWalker, keyPose, makeEco, type Eco, type EcoOpts, type EcoPose } from '../ecos';
import { makeInscription } from '../inscription';
import { argola } from '../argola';
import { c3Mats, vigilBrazier, type Vigil } from './c3kit';
import { dith, pixTex } from './c3miudos';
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
// (§229, a passada de legibilidade) UM LIVRO QUE SE LÊ COMO LIVRO: antes era uma caixa de cor chapada. Agora tem as duas capas, a lombada com os
// dois nervos claros, e o miolo de folhas, claro, aparecendo em cima e no corte da frente. O mesmo tamanho e o mesmo lugar de antes (a conta
// dos livros é do puzzle: não muda). `w` = da lombada ao corte; `h` = a altura; `d` = a grossura; `lomb` = para que lado (x) a lombada olha.
// Devolve as peças já no lugar (`pos`, `rot`), para o lote da sala.
const livroMats = new Map<number, THREE.MeshLambertMaterial>();
const livroMat = (c: number) => livroMats.get(c) ?? (livroMats.set(c, new THREE.MeshLambertMaterial({ color: c })), livroMats.get(c)!);
function livroPeca(w: number, h: number, d: number, cor: number, lomb: 1 | -1, pos: THREE.Vector3, rot?: THREE.Euler): THREE.Mesh[] {
  const capa = livroMat(cor);
  const folhas = livroMat(0xb9ac8c);
  const nervo = livroMat(0xa89468);
  const T = Math.min(0.016, d * 0.18); // a grossura da capa
  const parts: [THREE.BufferGeometry, THREE.Material][] = [
    [new THREE.BoxGeometry(T * 1.6, h, d).translate(lomb * (w / 2 - T * 0.8), 0, 0), capa], // a lombada
    [new THREE.BoxGeometry(w, h, T).translate(0, 0, d / 2 - T / 2), capa],
    [new THREE.BoxGeometry(w, h, T).translate(0, 0, -(d / 2 - T / 2)), capa],
    [new THREE.BoxGeometry(w - T * 3.2, h - T * 2.4, d - T * 2).translate(-lomb * T * 0.6, 0, 0), folhas], // o miolo
    [new THREE.BoxGeometry(T * 1.8, h * 0.07, d + 0.006).translate(lomb * (w / 2 - T * 0.8), h * 0.26, 0), nervo],
    [new THREE.BoxGeometry(T * 1.8, h * 0.07, d + 0.006).translate(lomb * (w / 2 - T * 0.8), -h * 0.26, 0), nervo],
  ];
  return parts.map(([g, m]) => {
    const o = new THREE.Mesh(g, m);
    o.position.copy(pos);
    if (rot) o.rotation.copy(rot);
    return o;
  });
}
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
  // o COMEÇO e o FIM (§202, pedido do Pedro: têm de ler na hora, na porta e no painel aberto, no PC e no celular), como no The Witness: o começo é
  // um DISCO grande e cheio, claro (a cor do giz da linha, que nasce dele), num aro escuro; o fim é o DENTE, uma pontinha arredondada da mesma cor
  // que sai da borda da grade no cravo de chegada, num rebaixo escuro. O lugar dos dois não muda (S e E do bloco SALA)
  const mk: THREE.BufferGeometry[] = [];
  const s = no(o.S[1] * NW + o.S[0]);
  const R = passo * 0.3;
  gs.push(new THREE.CylinderGeometry(R + 0.013, R + 0.013, 0.006, 20).rotateZ(Math.PI / 2).translate(s.x - nx * 0.001, s.y, s.z));
  mk.push(new THREE.CylinderGeometry(R, R, 0.022, 20).rotateZ(Math.PI / 2).translate(s.x + nx * 0.009, s.y, s.z));
  const e = no(o.E[1] * NW + o.E[0]);
  const DL = passo * 0.34;
  const DWd = 0.05;
  gs.push(new THREE.BoxGeometry(0.006, DL + 0.012, DWd + 0.026).translate(e.x - nx * 0.001, e.y + DL / 2 + 0.006, e.z));
  gs.push(new THREE.CylinderGeometry(DWd / 2 + 0.013, DWd / 2 + 0.013, 0.006, 14).rotateZ(Math.PI / 2).translate(e.x - nx * 0.001, e.y + DL + 0.006, e.z));
  mk.push(new THREE.BoxGeometry(0.02, DL, DWd).translate(e.x + nx * 0.006, e.y + DL / 2, e.z));
  mk.push(new THREE.CylinderGeometry(DWd / 2, DWd / 2, 0.02, 14).rotateZ(Math.PI / 2).translate(e.x + nx * 0.006, e.y + DL, e.z));
  gi.push(new THREE.CylinderGeometry(0.019, 0.022, 0.022, 7).rotateZ(Math.PI / 2).translate(e.x + nx * 0.012, e.y, e.z));
  // (a cor do giz da linha, um tom abaixo, e sem luz: o mesmo claro na porta da rua, que a lanterna aquece, e nos armários, no frio)
  const markM = new THREE.MeshBasicMaterial({ color: 0xb4ad9c });
  g.add(mergeInto(gs, groove), mergeInto(gi, iron), mergeInto(mk, markM));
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

// (§202) O REBOCO da casa (a cal de quem mora: a casa é a única coisa rebocada da galeria) e as TELHAS do beiral. Pixel à mão, na régua da cantaria
// (`stoneBox` põe a UV em ladrilhos de ST m): o reboco 96 px por ladrilho, manchado, com uma racha e o pé encardido; as telhas em fiadas
let rebocoT: THREE.Texture | null = null;
function rebocoTexture() {
  return (rebocoT ??= pixTex(96, 96, 8121, (g, rnd) => {
    for (let y = 0; y < 96; y++)
      for (let x = 0; x < 96; x++) {
        // (a cal velha: manchada em placas, mais escura onde a água escorreu)
        const m = Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2) * Math.sin(y * 0.09 + x * 0.02);
        const esc = Math.max(0, Math.sin(x * 0.31) * Math.sin(x * 0.07 + 1)) * (y / 96) * 22;
        let v = 124 + m * 12 + (rnd() - 0.5) * 14 - esc;
        if (dith(x, y) < 0.12 && rnd() < 0.5) v -= 14;
        g.fillStyle = `rgb(${v | 0},${(v - 7) | 0},${(v - 17) | 0})`;
        g.fillRect(x, y, 1, 1);
      }
    // onde o reboco caiu: a pedra aparece (as juntas e a borda partida)
    const buraco = (x0: number, y0: number, w: number, h: number) => {
      for (let y = y0; y < y0 + h; y++)
        for (let x = x0; x < x0 + w; x++) {
          const e = Math.min(x - x0, x0 + w - 1 - x, y - y0, y0 + h - 1 - y);
          if (e < 1 && rnd() < 0.5) continue;
          const junta = (y - y0) % 7 === 0 || (x - x0 + ((Math.floor((y - y0) / 7) % 2) * 5)) % 11 === 0;
          const v = junta ? 40 : 78 + (rnd() - 0.5) * 14;
          g.fillStyle = `rgb(${v | 0},${(v + 1) | 0},${(v + 8) | 0})`;
          g.fillRect(x, y, 1, 1);
        }
    };
    buraco(60, 58, 22, 15);
    buraco(8, 80, 13, 9);
    // uma racha fina, torta
    let cx = 22;
    for (let y = 10; y < 52; y++) {
      cx += Math.round((rnd() - 0.5) * 1.6);
      g.fillStyle = 'rgba(40,34,30,0.9)';
      g.fillRect(cx, y, 1, 1);
    }
  }));
}
let rebocoFinoT: THREE.Texture | null = null;
// (§333: e a cal REPETE a cada ladrilho; sem isso, a última linha de pixels se esticava pela parede em listras)
const rebocoFino = () => {
  if (rebocoFinoT) return rebocoFinoT;
  rebocoFinoT = telaFina(rebocoTexture());
  rebocoFinoT.wrapS = rebocoFinoT.wrapT = THREE.RepeatWrapping;
  return rebocoFinoT;
};
let telhaT: THREE.Texture | null = null;
function telhaTexture() {
  return (telhaT ??= pixTex(64, 64, 8122, (g, rnd) => {
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const row = Math.floor(y / 6);
        const cx = (x + (row % 2) * 3) % 6; // (o canal de cada telha, desencontrado fiada a fiada)
        const lip = y % 6;
        let r = 96, gg = 64, b = 52;
        const k = cx === 0 ? 0.55 : cx === 1 || cx === 5 ? 0.8 : cx === 3 ? 1.12 : 1;
        const l = lip === 5 ? 0.5 : lip === 0 ? 1.15 : 1;
        const n = 0.9 + rnd() * 0.2;
        r *= k * l * n;
        gg *= k * l * n;
        b *= k * l * n;
        if (rnd() < 0.04) (r *= 0.8), (gg *= 0.9); // (o limo velho)
        g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
        g.fillRect(x, y, 1, 1);
      }
  }));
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
    const c = new THREE.Mesh(planoMetros(X1 - X0, Z1 - Z0), M.rockDark);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a parede leste (a dos armários)
  solid(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // o fundo (o norte)

  // ══ A CASA: a fachada (com a porta e as duas janelas), a parede sul, o teto de dentro ══
  const REB = lambert(rebocoFino());
  {
    const DM = M.dressed;
    // (§202) a casa é REBOCADA até a cornija (o teto dela); dali para cima é a parede da galeria, que continua. A colisão é a mesma caixa, em dois
    const CORN = TETO + 0.25;
    const parede = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) => {
      if (y0 < CORN) solid(x0, y0, z0, x1, Math.min(y1, CORN), z1, REB, rect);
      if (y1 > CORN) solid(x0, Math.max(y0, CORN), z0, x1, y1, z1, M.wall, false);
    };
    const cuts: [number, number, number, number][] = []; // [z0, z1, y0, y1] dos vãos
    cuts.push([DOORZ - DW2, DOORZ + DW2, 0, CS.porta.h]);
    for (const j of CS.janelas) cuts.push([j.z - j.w / 2, j.z + j.w / 2, j.y0, j.y1]);
    cuts.sort((a, b) => a[0] - b[0]);
    let z = CS.z0;
    for (const [a, b, y0, y1] of cuts) {
      if (a > z) parede(FI, 0, z, FX, H, a);
      if (y0 > 0) parede(FI, 0, a, FX, y0, b); // o peitoril
      parede(FI, y1, a, FX, H, b, false); // a verga e o resto da parede em cima
      z = b;
    }
    parede(FI, 0, z, FX, H, HZ1);
    // as molduras dos vãos (pedra lavrada saindo um dedo) e a soleira
    for (const [a, b, y0, y1] of cuts) {
      peca(0.06, y1 - y0 + 0.16, 0.12, DM, FX + 0.03, (y0 + y1) / 2, a - 0.06);
      peca(0.06, y1 - y0 + 0.16, 0.12, DM, FX + 0.03, (y0 + y1) / 2, b + 0.06);
      peca(0.08, 0.14, b - a + 0.36, DM, FX + 0.04, y1 + 0.07, (a + b) / 2);
      if (y0 > 0) peca(0.14, 0.06, b - a + 0.2, DM, FX + 0.05, y0 - 0.03, (a + b) / 2);
    }
    B.stone(0.5, 0.04, CS.porta.w + 0.2, DM, FX - 0.05, 0.02, DOORZ);
    // a parede sul da casa e o teto de dentro (as traves de madeira)
    parede(X0, 0, HZI, FX, H, HZ1);
    B.stone(FI - X0, 0.18, HZI - CS.z0, woodM, (X0 + FI) / 2, TETO + 0.09, (CS.z0 + HZI) / 2);
    boxes.push({ min: V(X0, TETO, CS.z0), max: V(FI, TETO + 0.18, HZI) });
    for (let zz = CS.z0 + 1.1; zz < HZI - 0.3; zz += 1.6) B.stone(FI - X0, 0.16, 0.14, woodM, (X0 + FI) / 2, TETO - 0.08, zz);
    // a cornija da fachada, na altura do teto da casa (de fora, a casa tem um andar só; a galeria continua por cima)
    peca(0.22, 0.16, HZ1 - CS.z0, DM, FX + 0.08, TETO + 0.25, (CS.z0 + HZ1) / 2);
    // (§202) o BEIRAL de telha em cima da cornija, na fachada e na parede da esquina (a casa tem telhado, mesmo debaixo da rocha), com os
    // caibros aparecendo por baixo. Alto demais para o dado (3,6 m): sem caixa
    {
      const TM = lambert(telhaTexture());
      const y = CORN + 0.2;
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, HZ1 - CS.z0 + 0.62), TM);
      f.position.set(FX + 0.24, y, (CS.z0 + HZ1) / 2 + 0.31);
      f.rotation.z = -0.42;
      B.add(f);
      const sw = new THREE.Mesh(new THREE.BoxGeometry(FX - X0 + 0.55, 0.06, 0.62), TM);
      sw.position.set((X0 + FX) / 2 + 0.28, y, HZ1 + 0.24);
      sw.rotation.x = 0.42;
      B.add(sw);
      for (let zz = CS.z0 + 0.4; zz < HZ1 + 0.2; zz += 0.6) B.stone(0.5, 0.06, 0.06, woodM, FX + 0.2, y - 0.16, zz);
      for (let xx = X0 + 0.4; xx < FX + 0.2; xx += 0.6) B.stone(0.06, 0.06, 0.5, woodM, xx, y - 0.16, HZ1 + 0.2);
    }
    // (§202) o SOCO de pedra lavrada no pé do reboco (a casa assenta) e os CUNHAIS na esquina, alternados, até a cornija
    {
      const SO = 0.42;
      const so = (x0: number, z0: number, x1: number, z1: number) => peca(x1 - x0, SO, z1 - z0, DM, (x0 + x1) / 2, SO / 2, (z0 + z1) / 2);
      so(FX - 0.02, CS.z0, FX + 0.04, DOORZ - DW2 - 0.06);
      so(FX - 0.02, DOORZ + DW2 + 0.06, FX + 0.04, HZ1 + 0.04);
      so(X0, HZ1 - 0.02, FX + 0.04, HZ1 + 0.04);
      for (let k = 0, y = SO; y < CORN - 0.05; k++, y += 0.36) {
        const h = Math.min(0.34, CORN - y);
        const lz = k % 2 ? 0.28 : 0.5;
        const lx = k % 2 ? 0.5 : 0.28;
        B.stone(0.05, h, lz, DM, FX + 0.015, y + h / 2, HZ1 - lz / 2 + 0.03);
        B.stone(lx, h, 0.05, DM, FX - lx / 2 + 0.03, y + h / 2, HZ1 + 0.015);
      }
    }
    // as janelas sem grade: as folhas de madeira abertas para fora, encostadas na fachada
    for (const j of CS.janelas)
      for (const sg of [-1, 1]) {
        peca(0.04, j.y1 - j.y0 - 0.04, j.w / 2 - 0.02, woodM, FX + 0.06, (j.y0 + j.y1) / 2, j.z + sg * (j.w / 2 + 0.1 + (j.w / 2 - 0.02) / 2));
      }
  }

  // ══ DENTRO DA CASA (o que se conta pelas janelas: SALA.casa.dentro) ══
  // (§202) as paredes de dentro rebocadas (a de trás, com a porta da saída, e a do fundo): na luz da lamparina, o reboco claro fica atrás de tudo o
  // que se conta pela janela, e os livros, os sinos e o braseiro leem como silhuetas escuras. 2 cm de reboco, rente à parede (a parede segura)
  {
    const zA = DOORZ - DW - 0.5; // (o vão da porta de trás, com as ombreiras)
    const zB = DOORZ + DW + 0.5;
    const rx = X0 + 0.012;
    B.stone(0.02, TETO, zA - CS.z0, REB, rx, TETO / 2, (CS.z0 + zA) / 2);
    B.stone(0.02, TETO, HZI - zB, REB, rx, TETO / 2, (zB + HZI) / 2);
    B.stone(0.02, TETO - ARCH_TOP - 0.3, zB - zA, REB, rx, (TETO + ARCH_TOP + 0.3) / 2, DOORZ);
    B.stone(FI - X0, TETO, 0.02, REB, (X0 + FI) / 2, TETO / 2, CS.z0 + 0.012);
  }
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
    const cup = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(0.13, 0.19), 10), bronze);
    cup.position.y = 0.19;
    hb.add(cup);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.13, 6), woodM);
    handle.position.y = 0.26;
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
      // (§202) um palmo mais altos, mais grossos e com um vão entre eles: contra o reboco claro, três silhuetas que se contam pela janela
      // (§229: o livro com lombada, nervos e miolo, a lombada para a janela; o mesmo tamanho e o mesmo lugar)
      for (const bk of livroPeca(0.22, 0.38, 0.1, cores[i % cores.length], 1, V(X0 + 0.16, 1.22 + 0.19, sz - 0.4 + i * 0.22), new THREE.Euler(i === CS.dentro.livro - 1 ? 0.18 : 0, 0, 0))) B.add(bk);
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
    const l2 = kit.light(-3.0, 2.5, j2.z - 0.2, 0xffa050, 9);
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
  // (§202) A LUZ DA RUA: nenhuma tocha (seis tochas faziam da rua um corredor quente). O quente são as casas: a lanterna da porta (que mostra o
  // painel, a 1,7 m dele), as lanternas dos vizinhos (os armários) e, pelas janelas, a casa vazia acesa por dentro. O resto é o frio da galeria
  {
    const LX = FX + 0.42;
    const LZ = DOORZ + DW2 + 0.42;
    const LY = 2.72;
    peca(0.46, 0.035, 0.035, M.iron, FX + 0.21, LY + 0.27, LZ);
    B.stone(0.02, 0.16, 0.02, M.iron, LX, LY + 0.17, LZ);
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.stone(0.016, 0.2, 0.016, M.iron, LX + ax * 0.06, LY, LZ + az * 0.06);
    B.stone(0.16, 0.025, 0.16, M.iron, LX, LY + 0.105, LZ);
    B.stone(0.14, 0.02, 0.14, M.iron, LX, LY - 0.105, LZ);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.17, 0.1), new THREE.MeshBasicMaterial({ color: 0xffc070 }));
    gl.position.set(LX, LY, LZ);
    kit.group.add(gl);
    kit.flameGlow(LX, LY, LZ, 0.45, 0xffb060);
    kit.light(FX + 0.9, LY - 0.1, DOORZ + 0.55, 0xffb060, 9).range = 4.6;
    kit.soot(FX, LY + 0.2, LZ, 1, 0, 0.5, 0.9);
  }
  kit.light(0.6, 3.4, -2.6, 0x7d90bc, 7).range = 8;
  kit.light(1.2, 3.4, -15.6, 0x7d90bc, 7).range = 8;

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
    // (§245) a argola: esta porta julga (a linha que chega à saída). Embaixo do painel e do lado da fechadura (longe da dobradiça e do cravo
    // grande do começo, para não ler como peça do painel); gira junto com a folha
    argola(leafIn, FX - 0.02, 0.665, DOORZ + 0.42, Math.PI / 2);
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
      for (const bk of livroPeca(0.2, 0.28, 0.07, cores[i % 3], -1, V(x0 + 0.45, ARM.y0 + 0.14, z - 0.12 + i * 0.16))) B.add(bk); // (§229: a lombada para quem abre o armário)
    }
    for (let i = 0; i < (din.sino ?? 0); i++) {
      const sb = new THREE.Mesh(new THREE.LatheGeometry(bellProfile(0.1, 0.15), 10), bronze);
      sb.position.set(x0 + 0.42, ARM.y0 + 0.16, z + i * 0.25);
      B.add(sb);
      // (§229: com o cabo de madeira, como o sino de mão da mesa da casa e o do Museu: sem ele, de frente, lia como um pote)
      const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.1, 6), woodM);
      cabo.position.set(x0 + 0.42, ARM.y0 + 0.16 + 0.045, z + i * 0.25);
      B.add(cabo);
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
        // (§229: deitado, a capa para cima e o miolo claro aparecendo nos três cortes; o mesmo tamanho e o mesmo lugar)
        for (const bk of livroPeca(0.2, 0.27, 0.06, 0x6a5a9c, -1, V(sx, 0.56 + i * 0.06, sz), new THREE.Euler(Math.PI / 2, 0.4, 0, 'YXZ'))) B.add(bk); // (a capa mais clara: a roxa escura sumia no banquinho escuro)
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
  // (§202) o laço dele, refeito para ANDAR (o mesmo período, o mesmo toque do sino em 0,14 e o mesmo caminho): toca, espera, vira-se no lugar,
  // anda até a janela (3,7 s, um andar apressado de quem estranha), vira-se para ela, espia, vira-se e volta, e vira-se de novo para a porta
  const visKeys: [number, EcoPose][] = [
    [0.0, POSE.parado],
    [0.06, POSE.parado],
    [0.12, { armR: [2.3, -0.2, 0.1], armL: [0.1, 0.1, 0.2], head: -0.15 }],
    [0.16, { armR: [2.0, -0.2, 0.35], armL: [0.1, 0.1, 0.2], head: -0.1 }],
    [0.2, { armR: [2.3, -0.2, 0.1], armL: [0.1, 0.1, 0.2], head: -0.15 }],
    [0.24, POSE.parado],
    [0.27, { ...POSE.parado, head: 0.35 }],
    [0.3, POSE.parado],
    [0.6, POSE.parado],
    [0.64, { armR: [0.4, 0.1, 0.3], armL: [0.4, 0.1, 0.3], lean: 0.34, head: 0.1 }],
    [0.72, { armR: [0.4, 0.1, 0.3], armL: [0.4, 0.1, 0.3], lean: 0.34, head: 0.1 }],
    [0.76, POSE.parado],
  ];
  const visO: EcoOpts = { x: 0, z: 0, yaw: -Math.PI / 2, period: 1, n: 320, seed: 137, limbs: 3, keys: [[0, POSE.parado]] };
  const visitante = makeEco(visO);
  kit.group.add(visitante.points);
  const visAnda = ecoWalker({ step: 0.48 });
  // o caminho dele: do sino da porta (A), abrindo por fora (B, atrás de quem olha a porta de perto), até a janela (C), e de volta
  const VA = V(FX + 0.75, 0, DOORZ - DW2 - 0.55);
  const VB = V(0.6, 0, DOORZ + 0.2);
  const VC = V(FX + 0.62, 0, CS.janelas[0].z);
  const ida = new THREE.QuadraticBezierCurve3(VA, VB, VC);
  const volta = new THREE.QuadraticBezierCurve3(VC, VB, VA);
  const YPORTA = -Math.PI / 2; // (de frente para a casa)
  const yawDe = (c: THREE.QuadraticBezierCurve3, u: number) => {
    const tg = c.getTangentAt(u);
    return Math.atan2(tg.x, tg.z);
  };
  const angMix = (a: number, b: number, k: number) => {
    const d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    return a + d * k;
  };
  const sm1 = (u: number) => u * u * (3 - 2 * u);
  const anda = (u: number) => 0.45 * u + 0.55 * sm1(u); // (sai e chega devagar, anda no meio)
  // o lugar e o rumo dele na fase f
  const visEm = (f: number, out: THREE.Vector3): number => {
    const seg = (a: number, b: number) => Math.min(1, Math.max(0, (f - a) / (b - a)));
    if (f < 0.3) return (out.copy(VA), YPORTA);
    if (f < 0.335) return (out.copy(VA), angMix(YPORTA, yawDe(ida, 0), sm1(seg(0.3, 0.335))));
    if (f < 0.565) {
      const u = anda(seg(0.335, 0.565));
      ida.getPointAt(u, out);
      return yawDe(ida, u);
    }
    if (f < 0.6) return (out.copy(VC), angMix(yawDe(ida, 1), YPORTA, sm1(seg(0.565, 0.6))));
    if (f < 0.745) return (out.copy(VC), YPORTA);
    if (f < 0.78) return (out.copy(VC), angMix(YPORTA, yawDe(volta, 0), sm1(seg(0.745, 0.78))));
    if (f < 0.965) {
      const u = anda(seg(0.78, 0.965));
      volta.getPointAt(u, out);
      return yawDe(volta, u);
    }
    return (out.copy(VA), angMix(yawDe(volta, 1), YPORTA, sm1(seg(0.965, 1))));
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
  let pensouCasa = false; // (narrador, §203: o pensamento diante da janela)
  let openK = 0;
  let eK = 0;
  // (sonoplasta, §230) o som das portinhas: como cada uma estava no quadro anterior; e quão perto o jogador está de um ponto (0 longe .. 1 junto)
  const armAb = new Map<object, number>();
  const pertoSom = (at: THREE.Vector3, r: number) => Math.max(0, 1 - Math.hypot(ctx.player.pos.x - at.x, ctx.player.pos.z - at.z) / r) ** 2;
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
        ctx.sfx('maquina', 'linhaVolta', PG.no(n)); // (sonoplasta, §230: a linha de giz encolhe; era o `piece`, o som de «um passo certo»)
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
    ctx.sfx('maquina', 'linha', PG.no(n)); // (sonoplasta, §230: o traço de giz até o cravo, igual para qualquer cravo)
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
    // (narrador, §203: aqui se tocam os cravos, não as casas; a dica de sempre, «Clique numa casa», confundia com as casas da porta e com a casa)
    dica: { pc: T('Clique num cravo', 'Click a stud', 'Haz clic en un clavo'), toque: T('Toque num cravo', 'Tap a stud', 'Toca un clavo') },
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
      visitante: () => [visitante.points.position.x, visitante.points.position.z, visAnda.k, visAnda.phase], // (testes, §202: o andar dele)
    };
  const tmp = V(0, 0, 0);

  return {
    chapter: 3,
    eco: true,
    name: 'Ninguém em Casa', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Vizinhança tranquila.', 'A quiet neighborhood.', 'Un barrio tranquilo.'), // (narrador, §203: a rua e os vizinhos, com o humor seco de quem vê fantasmas fazendo o de todo dia; nada do que fazer)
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
    ambient: { color: 0x7e8eb4, intensity: 1.8 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    sockets: vigs.map((v) => v.b.socket),
    // (sonoplasta, §230: a rua é um salão; dentro da casa, com o teto de madeira a 3,3 m, o som abafa. «Vizinhança tranquila»: nesta sala não
    // pinga e não se ouve máquina de outra sala; o que soa é o sino da porta e as portinhas dos vizinhos)
    ambience: { size: (x, z) => (x < FI && z > CS.z0 && z < HZI ? 0.35 : 0.8), quarto: { dripBase: 0, iron: null } },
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
      // (narrador, §203) diante da 1ª janela, na rua: a casa dos outros, e ele sem memória de casa nenhuma (HISTORIA.md B8). Uma vez; nada do puzzle
      if (!pensouCasa && !solved && ctx.here()) {
        const pp = ctx.player.pos;
        if (pp.x > FX && pp.x < FX + 2.2 && Math.abs(pp.z - CS.janelas[0].z) < 1) {
          pensouCasa = true;
          ctx.say([{ who: 'thought', text: T('Nem sei onde eu moro.', "I don't even know where I live.", 'Ni sé dónde vivo.') }], { block: false });
        }
      }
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
        // (sonoplasta, §230) a portinha range ao abrir e bate de leve ao fechar, do lado do armário e pela distância (som de ambiente)
        const ab0 = armAb.get(z) ?? ab;
        armAb.set(z, ab);
        if ((ab0 <= 0.02) !== (ab <= 0.02) && ctx.here()) ctx.sfx('ecoFala', ab > 0.02 ? 'armAbre' : 'armFecha', z.pivot.position, pertoSom(z.pivot.position, 9));
        z.pivot.rotation.y = -1.75 * ab;
        for (const g of z.grade.glifos) g.hidden = ab > 0.02;
      }
      // o visitante e o sino da porta (ele puxa a corda: o sino balança; ninguém atende)
      {
        const f = ((((t + VIS.atraso) / VIS.periodo) % 1) + 1) % 1;
        const vy = visEm(f, tmp);
        visitante.points.position.copy(tmp);
        visitante.points.rotation.y = vy;
        // (§202) o andar com ossos: a pose do gesto e, por cima, as pernas que pisam
        visAnda.update(tmp.x, tmp.z, vy, dt);
        visO.keys = [[0, visAnda.pose(keyPose(visKeys, f))]];
        visitante.update(t);
        const u = f - 0.14;
        doorbell.rotation.x = u > 0 && u < 0.2 ? 0.35 * Math.exp(-u * 18) * Math.sin(u * 60) : 0;
        if (u > 0 && u < dt / VIS.periodo + 1e-4 && ctx.here()) ctx.sfx('sino', 'p', doorbell.position, 0.35 + 0.65 * pertoSom(doorbell.position, 12)); // (sonoplasta, §230: o sino pequeno dele, com o golpe; era o `e4` de «Domingo»)
      }
      // a porta da casa: aceita, a linha brilha, e ela abre para dentro; a de trás (a saída) abre junto
      if (solved && t - tSolved > 0.9) {
        if (openK === 0 && ctx.here()) ctx.sfx('maquina', 'portaCasa', V(FX, 1.2, DOORZ)); // (sonoplasta, §230: a folha de madeira gira nas dobradiças)
        openK = Math.min(1, openK + dt / 1.6);
      }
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
