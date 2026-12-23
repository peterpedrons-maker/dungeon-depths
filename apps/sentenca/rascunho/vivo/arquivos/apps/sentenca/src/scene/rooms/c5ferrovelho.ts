// CAPÍTULO 5 · SALA 5 · «Ferro-Velho» na tela, chave «Ferrugem» (docs/cap5/puzzles.md §5; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_ferrovelho.mjs`).
// A LÍNGUA COMO INTERFACE: uma máquina que só obedece a frases, e é nela que se aprende ACIMA e ABAIXO.
// O LUGAR: na parede do sul, uma torre de sete calhas penduradas, uma embaixo da outra. Em cima, três bolas de ferro (pequena, média, grande); embaixo, três
// taças vazadas, cada uma do tamanho de uma bola, presas às trancas da porta. Na frente, a bancada: seis teclas com número, ACIMA, ABAIXO e a manivela.
// A FRASE «TRÊS ACIMA ZERO»: a calha TRÊS sai do lugar e entra logo acima da ZERO (a regra: ../torreRegra.js). Cada frase cumprida baixa um dente do contrapeso;
// são quatro dentes. Uma das calhas não tem nome (a ferrugem comeu a placa): não se manda nela.
// AS GRADES: a chapa leva as três bolas; a grade estreita deixa passar a pequena; a larga, a pequena e a média. A mesma torre é outra para cada bola.
// O JULGAMENTO: a alavanca solta as bolas. As três na taça delas: a porta abre. Senão, a recusa, e a torre volta à ordem do começo.
// A SOLUÇÃO: de cima para baixo, QUATRO, TRÊS, ZERO, a sem nome, CINCO, UM, DOIS. Por exemplo: TRÊS ACIMA ZERO; QUATRO ACIMA TRÊS; DOIS ABAIXO CINCO; UM ABAIXO CINCO.
// O SEGREDO (a folha p41): o contrapeso, ao descer, levanta uma portinhola na parede do sul, a oeste da máquina. Ninguém a aponta.
// GRAYBOX: a arte é do `cenografo` (docs/cap5/puzzles.md §5.10 diz o que ela não pode mudar).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { drawGlyph } from '../../book/font';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { glyphsOf } from '../../story/lexicon';
import { ST } from '../arch';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { cai, certa, manda, type BolaRegra, type CalhaRegra } from '../torreRegra';
import { andaLuz5, chao5, comeca5, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { alavanca } from './c5kit';
import { solido } from './c4kit';
import { stairs } from './shell';
import type { Box, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 28 + x e y = 94 + z (src/scene/planta_cap5.json). y 0 = o chão (-106).
// As colunas contam da ESQUERDA DE QUEM OLHA a máquina (o leste): a coluna k fica em x = 3 - k. `vao`: 0 chapa, 1 grade estreita, 2 grade larga.
const SALA = {
  "sala": "Ferrugem",
  "planta": {"nivel": -106, "largura": 16, "comprimento": 18, "teto": 8},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [28.0, 94.0], "nota": "x do mundo = 28 + x; y do mundo = 94 + z", "entrada": {"parede": "E", "z": -16.25, "de": "a beira, s4; entra-se a -104, num patamar 2 m acima do chão"}, "saida": {"parede": "E", "z": -4.0, "para": "a s6, pela varanda aberta para o abismo"}},
  "patamar": {"rect": [6.2, -18.0, 8.0, -14.85], "y": 2.0, "degraus": {"zLow": -11.65, "n": 8}},
  "calhas": [
    {"id": "a", "n": "n4", "alto": 1, "baixo": 3, "vao": 0},
    {"id": "b", "n": "n3", "alto": 2, "baixo": 6, "vao": 1},
    {"id": "c", "n": "n0", "alto": 6, "baixo": 5, "vao": 0},
    {"id": "d", "n": null, "alto": 4, "baixo": 6, "vao": 2},
    {"id": "e", "n": "n5", "alto": 5, "baixo": 2, "vao": 0},
    {"id": "f", "n": "n1", "alto": 4, "baixo": 0, "vao": 1},
    {"id": "g", "n": "n2", "alto": 1, "baixo": 5, "vao": 0}
  ],
  "bolas": [
    {"id": "P", "tam": 0, "col": 2, "taca": 5, "r": 0.075},
    {"id": "M", "tam": 1, "col": 4, "taca": 0, "r": 0.14},
    {"id": "G", "tam": 2, "col": 1, "taca": 6, "r": 0.2}
  ],
  "vaos": [0, 0.2, 0.35],
  "comeco": ["c", "f", "g", "d", "b", "a", "e"],
  "dentes": 4,
  "solucao": [["b", "acima", "c"], ["a", "acima", "b"], ["g", "abaixo", "e"], ["f", "abaixo", "e"]],
  "torre": {"z": -0.95, "y0": 6.05, "passo": 0.72, "desce": 0.26, "meia": 4.35, "bocal": 6.62, "taca": 1.12},
  "bancada": {"z0": -4.95, "z1": -3.6, "y0": 0.72, "y1": 1.32, "meia": 3.95, "teclas": ["n0", "n1", "n2", "n3", "n4", "n5", "acima", "abaixo", "manivela"], "passo": 0.85},
  "alavanca": [5.05, -4.5],
  "contrapeso": {"x": -5.0, "z": -0.55, "alto": 4.6, "dente": 0.95},
  "portinhola": {"x": -6.75, "w": 0.9, "h": 0.88, "fundo": 0.7},
  "folha": "p41",
  "custo": {"frase": 7, "soltar": 13, "recusa": 6, "pensar": 20}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const TR = SALA.torre;
const BC = SALA.bancada;
const CP = SALA.contrapeso;
const PH = SALA.portinhola;
const CALHAS = SALA.calhas as CalhaRegra[];
const BOLAS = SALA.bolas as (BolaRegra & { r: number })[];
const cx = (col: number) => 3 - col;
const slotY = (i: number) => TR.y0 - i * TR.passo; // (a ponta alta da calha no lugar i)
const PARTE = -10; // (a parede do leste: ao norte daqui é a da entrada; ao sul, a da porta)
const ANDA = 1.9; // s: uma frase se cumprindo
type Palavra = 'acima' | 'abaixo';

// um glifo num quadrado de ferro escuro (as placas das calhas e os três vãos da frase): grosso e com filtro liso, porque se lê de longe (sem isto os pontos somem)
const TEX = new Map<string, THREE.CanvasTexture>();
function glifo(id: string) {
  let t = TEX.get(id);
  if (!t) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    g.fillStyle = '#17121a';
    g.fillRect(0, 0, 64, 64);
    // (o anel do ZERO maior: pequeno, o buraco dele some de longe e ele se lê UM)
    const gordo = id === 'n0' ? 0.5 : 1.5;
    for (const [dx, dy] of [[-gordo, 0], [gordo, 0], [0, -gordo], [0, gordo]]) drawGlyph(g, glyphsOf(id)[0], 32 + dx, 32 + dy, id === 'n0' ? 130 : 60, '#fff4da');
    t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    t.colorSpace = THREE.SRGBColorSpace;
    TEX.set(id, t);
  }
  return t;
}
const junta = (gs: THREE.BufferGeometry[]) => {
  const g = mergeGeometries(gs.map((q) => (q.index ? q.toNonIndexed() : q)))!;
  gs.forEach((q) => q.dispose());
  return g;
};

export function buildC5FerroVelho(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.4 });
  const ROCHA = rocha5(U, { brilho: 1.2 });
  const FUNDO = rocha5(U, { claro: 0.6, brilho: 0.6 }); // (atrás da máquina, mais escura: as calhas saltam dela)
  const LISA = rocha5(U, { claro: 1.5, brilho: 1.4, sulcos: 0 });
  const mat = (color: number, emissive = 0x080507) => new THREE.MeshLambertMaterial({ color, emissive });
  const ESCURO = mat(0x3a3036);
  const CHAPA = mat(0xb86a3c, 0x3a1c0e);
  const GRADE = mat(0xd0a07c, 0x3a281c);
  const PLACA = mat(0x2a2228);
  const BOLA = mat(0xb9bccb, 0x16171e);
  const TECLA = mat(0x4a3d42);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══ (a entrada e a porta estão as duas no leste: a parede se parte em PARTE)
  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, seed: 5501 })));
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  teto.position.set(0, H, (Z0 + Z1) / 2);
  kit.add(teto);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0, X0, H, Z1 + 0.8); // o oeste
  {
    // o sul, com o vão da portinhola (o esconderijo da folha)
    const [a, b] = [PH.x - PH.w / 2, PH.x + PH.w / 2];
    solido(B, ROCHA, boxes, rects, X0, 0, Z1, a, H, Z1 + 0.8);
    solido(B, FUNDO, boxes, rects, b, 0, Z1, X1 + 0.6, H, Z1 + 0.8);
    solido(B, ROCHA, boxes, [], a, PH.h, Z1, b, H, Z1 + 0.8);
    solido(B, ESCURO, boxes, rects, a, 0, Z1 + PH.fundo, b, PH.h, Z1 + 0.8);
    rects.push([a, Z1, b, Z1 + 0.8]);
  }
  solido(B, ROCHA, boxes, [], X1, 0, Z0, X1 + 0.45, PAT.y, PARTE); // (o pé da parede da entrada)
  rects.push([X1, PAT.z1, X1 + 0.45, PARTE, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, PARTE) });
  const comS6 = !!planPlace('Água Parada'); // i18n-ok (chave da planta: sem a s6, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS6, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, PARTE, Z1) });

  // ══ O PATAMAR (dali se vê a máquina inteira) e os degraus para o sul ══
  solido(B, kit.slab, boxes, [], PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  rects.push([PAT.x0, PAT.z0, PAT.x1, PAT.z1, PAT.y]);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) rects.push([PAT.x0, DEG.zLow - (k + 1) * dp, PAT.x0 + 0.08, DEG.zLow - k * dp, ((k + 1) * PAT.y) / DEG.n]);
  solido(B, LISA, boxes, [], PAT.x0, PAT.y, PAT.z0, PAT.x0 + 0.14, PAT.y + 0.7, PAT.z1);
  rects.push([PAT.x0, PAT.z0, PAT.x0 + 0.14, PAT.z1]);

  // ══ A TORRE ══ a armação (dois montantes, a travessa de cima, os prumos finos de cada coluna), os bocais, as taças e o monte de sucata
  const m0 = TR.meia;
  for (const s of [-1, 1]) B.stone(0.22, 7.1, 0.5, ESCURO, s * m0, 3.55, -0.45);
  B.stone(2 * m0 + 0.22, 0.24, 0.5, ESCURO, 0, 7.2, -0.45);
  for (let k = 0; k <= 6; k++) B.stone(0.025, 5.7, 0.025, ESCURO, cx(k), 4.1, -0.3); // (o prumo: por onde a bola cai)
  // (tudo da frente da máquina à parede é uma caixa só: nem o jogador nem o dado entram nela)
  boxes.push({ min: V(-m0 - 0.11, 0, -1.45), max: V(m0 + 0.11, 7.32, 0) });
  const SUCATA: [number, number, number, number][] = [[-3.3, 1.5, 0.34, 0.2], [-1.7, 1.3, 0.26, -0.15], [-0.2, 1.6, 0.36, 0.1], [1.5, 1.4, 0.28, -0.2], [3.2, 1.5, 0.33, 0.12]];
  for (const [x, w, h, ry] of SUCATA) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.62), ESCURO);
    p.position.set(x, h / 2, -1.85);
    p.rotation.y = ry * 0.4;
    B.add(p);
  }
  boxes.push({ min: V(-4.2, 0, -2.25), max: V(4.2, 0.36, -1.45) });
  rects.push([-m0 - 0.11, -2.25, m0 + 0.11, 0]);
  for (const b of BOLAS) {
    const [bx, tx] = [cx(b.col), cx(b.taca)];
    // o bocal: duas abas que seguram a bola; a taça: um aro do tamanho dela, no braço que vai à parede, e o cabo até as trancas da porta
    for (const s of [-1, 1]) B.stone(0.07, 0.34, 0.4, CHAPA, bx + s * (b.r + 0.06), TR.bocal, TR.z);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(b.r + 0.02, 0.045, 6, 16).rotateX(Math.PI / 2), GRADE);
    aro.position.set(tx, TR.taca, TR.z);
    B.add(aro);
    B.stone(0.05, 0.05, -TR.z - b.r, GRADE, tx, TR.taca, (TR.z + b.r) / 2 + 0.02);
    const yc = 7.5 + 0.12 * b.tam;
    B.stone(0.025, yc - TR.taca, 0.025, ESCURO, tx, (yc + TR.taca) / 2, -0.12);
    B.stone(X1 - 0.12 - tx, 0.025, 0.025, ESCURO, (X1 - 0.12 + tx) / 2, yc, -0.12);
  }

  // ══ AS CALHAS ══ cada uma pendurada numa travessa que corre nos montantes; a placa com o nome, na ponta do leste. A origem do grupo = a ponta alta
  const calhas = CALHAS.map((c) => {
    const [xa, xb] = [cx(c.alto), cx(c.baixo)];
    const d = Math.sign(xb - xa);
    const [p0, p1] = [xa - 0.32 * d, xb - 0.36 * d];
    const L = Math.abs(p1 - p0);
    const ang = Math.atan2(-TR.desce, p1 - p0) + (d < 0 ? Math.PI : 0);
    const gs: THREE.BufferGeometry[] = [];
    const cxa = (w: number, h: number, q: number, x: number, y: number, z: number) => gs.push(new THREE.BoxGeometry(w, h, q).translate(x, y, z));
    const vao = SALA.vaos[c.vao];
    if (!vao) {
      cxa(L, 0.05, 0.5, 0, -0.025, 0);
      cxa(L, 0.17, 0.04, 0, 0.0, -0.25);
    } else {
      // (as travessas da grade, vistas de frente: um pente. O vão entre elas é o que decide que bola passa)
      for (const s of [-1, 1]) cxa(L, 0.035, 0.03, 0, -0.1, s * 0.24);
      // (muitas e finas na estreita, poucas e grossas na larga: as duas grades não se confundem nem de longe)
      const w = c.vao === 1 ? 0.035 : 0.085;
      const n = Math.round((L - w) / (vao + w));
      for (let k = 0; k <= n; k++) cxa(w, c.vao === 1 ? 0.15 : 0.22, 0.5, -L / 2 + w / 2 + ((L - w) * k) / n, 0, 0);
    }
    cxa(0.06, 0.34, 0.54, -L / 2 * d, 0.1, 0); // (a cabeceira: a ponta alta é fechada; a baixa, aberta)
    const corpo = new THREE.Mesh(junta(gs).rotateZ(ang).translate((p0 + p1) / 2, -TR.desce / 2, 0), vao ? GRADE : CHAPA);
    const trav = new THREE.Mesh(
      junta([new THREE.BoxGeometry(2 * m0 - 0.3, 0.07, 0.06).translate(0, -0.13, 0.32), new THREE.BoxGeometry(0.06, 0.06, 0.4).translate((p0 + p1) / 2, -0.15, 0.14)]),
      ESCURO,
    );
    const placa = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.64, 0.06).translate(m0 - 0.5, -0.1, -0.12), c.n ? PLACA : CHAPA);
    const g = new THREE.Group();
    g.add(corpo, trav, placa);
    if (c.n) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64).rotateY(Math.PI), new THREE.MeshLambertMaterial({ map: glifo(c.n), emissiveMap: glifo(c.n), emissive: 0xffffff }));
      q.position.set(m0 - 0.5, -0.1, -0.156);
      g.add(q);
    } else {
      // (a ferrugem comeu a placa: um buraco de borda roída no lugar do nome)
      const q = new THREE.Mesh(junta([new THREE.CircleGeometry(0.17, 7), new THREE.CircleGeometry(0.09, 5).translate(0.17, 0.12, 0), new THREE.CircleGeometry(0.07, 5).translate(-0.16, -0.14, 0)]).rotateY(Math.PI), ESCURO);
      q.position.set(m0 - 0.5, -0.1, -0.156);
      g.add(q);
    }
    g.position.z = TR.z;
    g.traverse((o) => void (o.userData.noCollide = true));
    corpo.castShadow = true;
    kit.group.add(g);
    // onde a bola toca a calha, na coluna `col`, medido da origem do grupo
    const alturaEm = (x: number) => -TR.desce * Math.min(1, Math.max(0, (x - p0) / (p1 - p0)));
    return { ...c, g, y: 0, ponta: p1, alturaEm };
  });
  const calha = (id: string) => calhas.find((c) => c.id === id)!;
  const bolas = BOLAS.map((b) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(b.r, 12, 9), BOLA);
    m.userData.noCollide = true;
    m.castShadow = true;
    kit.group.add(m);
    return { ...b, m, casa: V(cx(b.col), TR.bocal, TR.z) };
  });
  // as três trancas da porta: a bola na taça puxa a dela
  const trancas = BOLAS.map((b, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.12), ESCURO);
    m.userData.noCollide = true;
    kit.group.add(m);
    return { id: b.id, m, k: 0, z: SALA.mundo.saida.z + (i - 1) * 0.55 };
  });

  // ══ O CONTRAPESO e A PORTINHOLA ══ um bloco que desce um dente por frase; a corrente dele passa no alto e levanta a chapa do vão do oeste
  const peso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.7, 0.5), CHAPA);
  peso.userData.noCollide = true;
  kit.group.add(peso);
  for (let k = 0; k <= SALA.dentes; k++) B.stone(0.34, 0.05, 0.12, GRADE, CP.x - 0.5, CP.alto - k * CP.dente, -0.2); // (a régua dos dentes)
  B.stone(0.08, 7.3, 0.12, ESCURO, CP.x - 0.5, 3.65, -0.1);
  boxes.push({ min: V(CP.x - 0.7, 0, -0.85), max: V(CP.x + 0.36, 7.3, 0) });
  rects.push([CP.x - 0.7, -0.85, CP.x + 0.36, 0]);
  const corrente = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.045).translate(0, 0.5, 0), ESCURO);
  const corrente2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.045).translate(0, 0.5, 0), ESCURO);
  corrente.position.set(CP.x, 0, CP.z);
  corrente2.position.set(PH.x, 0, -0.09);
  corrente.userData.noCollide = corrente2.userData.noCollide = true;
  kit.group.add(corrente, corrente2);
  B.stone(CP.x - PH.x + 0.2, 0.1, 0.1, ESCURO, (CP.x + PH.x) / 2, 7.4, -0.3);
  const chapa = new THREE.Mesh(new THREE.BoxGeometry(PH.w + 0.12, PH.h + 0.06, 0.06), CHAPA);
  chapa.userData.noCollide = true;
  kit.group.add(chapa);
  const caixaChapa: Box = { min: V(PH.x - PH.w / 2 - 0.06, 0, -0.12), max: V(PH.x + PH.w / 2 + 0.06, PH.h, 0) };
  boxes.push(caixaChapa);

  // ══ A BANCADA ══ um tampo inclinado para quem chega do norte: atrás, os três vãos da frase; na frente, as teclas e a manivela
  const tau = Math.atan2(BC.y1 - BC.y0, BC.z1 - BC.z0);
  const tampoL = Math.hypot(BC.y1 - BC.y0, BC.z1 - BC.z0);
  const mesa = new THREE.Group();
  mesa.position.set(0, (BC.y0 + BC.y1) / 2, (BC.z0 + BC.z1) / 2);
  mesa.rotation.set(tau - Math.PI / 2, Math.PI, 0, 'YXZ'); // (no quadro da mesa: x = a direita de quem olha; y = para longe dele; z = para fora do tampo)
  kit.group.add(mesa);
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(2 * BC.meia, tampoL, 0.1).translate(0, 0, -0.05), ESCURO);
  mesa.add(tampo);
  kit.surfaces.push(tampo);
  for (let k = 0; k < 4; k++) {
    // (o corpo embaixo do tampo, em quatro degraus: é também a caixa em que o dado bate)
    const [za, zb] = [BC.z0 + ((BC.z1 - BC.z0) * k) / 4, BC.z0 + ((BC.z1 - BC.z0) * (k + 1)) / 4];
    const topo = BC.y0 + ((BC.y1 - BC.y0) * k) / 4;
    B.stone(2 * BC.meia - 0.1, topo - 0.12, zb - za, ESCURO, 0, (topo - 0.12) / 2, (za + zb) / 2);
    boxes.push({ min: V(-BC.meia, 0, za), max: V(BC.meia, topo + (BC.y1 - BC.y0) / 8, zb) });
  }
  rects.push([-BC.meia, BC.z0, BC.meia, BC.z1, BC.y1]);
  mesa.updateMatrixWorld(true);
  const NT = BC.teclas.length;
  const teclas = BC.teclas.map((id, i) => {
    const x = (i - (NT - 1) / 2) * BC.passo;
    const g = new THREE.Group();
    g.position.set(x, -0.3, 0);
    mesa.add(g);
    if (id === 'manivela') {
      const m = new THREE.Mesh(junta([new THREE.CylinderGeometry(0.27, 0.27, 0.07, 14).rotateX(Math.PI / 2).translate(0, 0, 0.035), new THREE.BoxGeometry(0.1, 0.4, 0.06).translate(0, 0.12, 0.1), new THREE.CylinderGeometry(0.07, 0.07, 0.24, 8).rotateX(Math.PI / 2).translate(0, 0.28, 0.2)]), GRADE);
      g.add(m);
      return { id, g, ins: null };
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.62, 0.12).translate(0, 0, 0.06), TECLA);
    g.add(m);
    const ins = kit.inscribe({ words: [id], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: id === 'n0' ? 1.05 : 0.52, age: 0, seed: 5520 + i });
    const q = ins.panels[0].mesh;
    g.add(q);
    q.position.set(0, 0, 0.126);
    q.rotation.set(0, 0, 0);
    q.userData.noCollide = true;
    ins.center.set(-x, 1.05, -4.5);
    ins.normal.set(0, Math.cos(tau), -Math.sin(tau));
    return { id, g, ins };
  });
  // os três vãos da frase, numa tábua quase em pé atrás das teclas
  const tabua = new THREE.Group();
  tabua.position.set(0, tampoL / 2 - 0.04, 0);
  tabua.rotation.x = 0.55;
  mesa.add(tabua);
  tabua.add(new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.72, 0.06).translate(0, 0.36, -0.03), ESCURO));
  const vaos = [-1, 0, 1].map((k) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.62), PLACA);
    f.position.set(k * 0.76, 0.36, 0.004);
    const m = new THREE.MeshLambertMaterial({ map: glifo('n0'), emissiveMap: glifo('n0'), emissive: 0xffffff });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), m);
    q.position.set(k * 0.76, 0.36, 0.01);
    q.visible = false;
    tabua.add(f, q);
    return { q, m };
  });
  boxes.push({ min: V(-1.18, 0, BC.z1), max: V(1.18, 1.86, BC.z1 + 0.42) });
  rects.push([-1.18, BC.z1, 1.18, BC.z1 + 0.42]);
  mesa.traverse((o) => void (o !== tampo && (o.userData.noCollide = true)));

  // ══ A ALAVANCA (a mesma da s1 e da s2) ══
  const lev = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], -1);

  // ══ A LUZ ══
  kit.torch(-m0 - 1.65, 4.6, Z1 - 0.02, 0, -1, 0.4, 0xff9a3c, 26);
  kit.torch(m0 + 1.0, 4.6, Z1 - 0.02, 0, -1, 1.7, 0xff9a3c, 26);
  kit.torch(X0 + 0.02, 3.2, -12.5, 1, 0, 2.6, 0xff9a3c, 20);
  kit.light(2.2, 4.6, -4.4, 0xe0d0d0, 46);
  kit.light(-2.2, 4.6, -4.4, 0xe0d0d0, 46);

  // ══ A FOLHA (o segredo): só aparece quando o texto existir em story/herpages.ts ══
  const interactables: Interactable[] = [];
  let ordem = [...SALA.comeco];
  let gasto = 0;
  let pesoK = 0; // (o contrapeso, em dentes, andando)
  {
    const pg = HER_PAGES.find((p) => p.id === SALA.folha);
    let taken = (diaryStore.get().pages ?? []).includes(SALA.folha);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }));
      leaf.position.set(PH.x + 0.05, 0.012, 0.34);
      leaf.rotation.y = 0.4;
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => pesoK > SALA.dentes - 0.3 && !taken,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(SALA.folha);
          ctx.sfx('gem');
        },
      });
    }
  }
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  const frase: { s: string | null; p: Palavra | null; r: string | null } = { s: null, p: null, r: null }; // (os números, pelo glifo)
  let mov: { s: string; t: number; de: Map<string, number>; teclas: string[] } | null = null;
  let puxada = false;
  let quedaT = 0;
  let fim = 0;
  let julgou = false;
  let solved = false;
  let doorK = 0;
  type Trecho = { a: THREE.Vector3; b: THREE.Vector3; t0: number; t1: number; cai: boolean };
  let voos: { trechos: Trecho[]; certa: boolean; tocou: number }[] = [];
  const aoLado = (y: number) => V(0, y, TR.z);
  const poeCalhas = () => {
    const u = mov ? Math.min(1, mov.t / ANDA) : 1;
    const sobe = THREE.MathUtils.smoothstep(u, 0.2, 0.8);
    ordem.forEach((id, i) => {
      const c = calha(id);
      const de = mov?.de.get(id) ?? slotY(i);
      c.y = de + (slotY(i) - de) * sobe;
      c.g.position.y = c.y;
      c.g.position.z = TR.z - (mov?.s === id ? 0.85 * (THREE.MathUtils.smoothstep(u, 0, 0.2) - THREE.MathUtils.smoothstep(u, 0.8, 1)) : 0);
    });
  };
  const poeFrase = () => {
    [frase.s, frase.p, frase.r].forEach((id, k) => {
      vaos[k].q.visible = !!id;
      if (id && vaos[k].m.map !== glifo(id)) {
        vaos[k].m.map = vaos[k].m.emissiveMap = glifo(id);
        vaos[k].m.needsUpdate = true;
      }
    });
  };
  const poePeso = () => {
    const y = CP.alto - pesoK * CP.dente;
    peso.position.set(CP.x, y, CP.z);
    corrente.position.y = y + 0.35;
    corrente.scale.y = Math.max(0.01, 7.4 - y - 0.35);
    const s = (pesoK / SALA.dentes) * PH.h;
    chapa.position.set(PH.x, PH.h / 2 + s, -0.06);
    corrente2.position.y = PH.h + s;
    corrente2.scale.y = Math.max(0.01, 7.4 - PH.h - s);
    caixaChapa.min.y = s;
    caixaChapa.max.y = PH.h + s;
  };
  const poeTrancas = () => {
    for (const q of trancas) q.m.position.set(X1 - 0.1, 2.35 + 0.75 * q.k, q.z);
  };
  // o voo de cada bola: cai até a calha que a pega, rola até a ponta baixa, cai na coluna de lá... até a taça dela, ou a sucata
  const voa = () => {
    voos = bolas.map((b, k) => {
      const { por, col } = cai(CALHAS, ordem, b);
      const tr: Trecho[] = [];
      let p = b.casa.clone();
      let t = 0.35 + k * 1.1;
      const vai = (q: THREE.Vector3, queda: boolean) => {
        const dt = queda ? 1.15 * Math.sqrt(Math.max(0.02, p.y - q.y) / 4.9) : p.distanceTo(q) / 2.1;
        tr.push({ a: p, b: q, t0: t, t1: t + dt, cai: queda });
        t += dt;
        p = q;
      };
      for (const h of por) {
        const c = calha(h.id);
        const x = cx(h.de);
        vai(aoLado(slotY(h.i) + c.alturaEm(x) + b.r).setX(x), true);
        vai(aoLado(slotY(h.i) - TR.desce + b.r).setX(c.ponta), false);
        vai(aoLado(slotY(h.i) - TR.desce + b.r - 0.12).setX(cx(h.para)), false);
      }
      const boa = col === b.taca;
      vai(aoLado(TR.taca + (boa ? 0.05 : 0)).setX(cx(col)), true);
      if (!boa) vai(V(cx(col) + 0.12, 0.36 + b.r, -1.8), true);
      return { trechos: tr, certa: boa, tocou: -1 };
    });
    fim = Math.max(...voos.map((v) => v.trechos.at(-1)!.t1)) + 0.7;
  };
  const poeBolas = () => {
    bolas.forEach((b, k) => {
      const v = voos[k];
      if (!v) return void b.m.position.copy(b.casa);
      const i = v.trechos.findIndex((q) => quedaT < q.t1);
      const q = i < 0 ? v.trechos.at(-1)! : v.trechos[i];
      const u = Math.max(0, Math.min(1, (quedaT - q.t0) / (q.t1 - q.t0)));
      b.m.position.lerpVectors(q.a, q.b, u);
      if (q.cai) b.m.position.y = q.a.y + (q.b.y - q.a.y) * u * u;
      b.m.rotation.z = b.m.position.x / b.r;
      // (o som de cada batida: na chapa, na taça, na sucata)
      const feitos = i < 0 ? v.trechos.length : i;
      while (v.tocou < feitos - 1) {
        const w = v.trechos[++v.tocou];
        if (!w.cai || !ctx.here()) continue;
        const ultimo = v.tocou === v.trechos.length - 1;
        ctx.sfx(ultimo ? (v.certa ? 'panStop' : 'stoneFall') : 'maquina', ultimo ? undefined : 'tecla', w.b, 0.5 + 0.25 * b.tam);
      }
    });
  };
  const poeInicio = () => {
    ordem = [...SALA.comeco];
    gasto = pesoK = 0;
    frase.s = frase.p = frase.r = null;
    mov = null;
    puxada = julgou = false;
    quedaT = 0;
    voos = [];
    lev.ja(false);
    for (const q of trancas) q.k = 0;
    for (const t of teclas) if (t.ins) t.ins.panels[0].fire = 0;
    poeCalhas();
    poeFrase();
    poePeso();
    poeBolas();
    poeTrancas();
  };
  poeInicio();

  // ══ O PAINEL ══ (a lousa-painel do motor, DESIGN.md §184: a câmera recua e mostra a máquina e as teclas juntas; mouse, toque e controle)
  const idDe = (n: string) => CALHAS.find((c) => c.n === n)!.id;
  const nega = () => ctx.sfx('latchShut', undefined, V(0, 1, -4.3), 0.6);
  const cumpre = () => {
    const { s, p, r } = frase;
    if (!s || !p || !r) return nega();
    const nova = manda(ordem, idDe(s), p, idDe(r));
    // (nada mudaria, ou o contrapeso já está no chão: a manivela não gira. Depois da porta aberta, ele não conta mais)
    if (!nova || (!solved && gasto >= SALA.dentes)) return nega();
    mov = { s: idDe(s), t: 0, de: new Map(calhas.map((c) => [c.id, c.y])), teclas: [s, p, r] };
    ordem = nova;
    if (!solved) gasto++;
    ctx.sfx('chainRun', undefined, V(0, 4, -1), 0.8);
  };
  const toca = (id: string) => {
    if (mov || (puxada && !solved) || ctx.dark() > 0) return;
    if (id === 'manivela') return cumpre();
    ctx.sfx('maquina', 'tecla', V(0, 1, -4.3));
    if (id === 'acima' || id === 'abaixo') frase.p = frase.p === id ? null : id;
    else if (frase.s === id) frase.s = null;
    else if (frase.r === id) frase.r = null;
    else if (!frase.s) frase.s = id;
    else frase.r = id;
    poeFrase();
  };
  const TILT = 0.2618; // (15° de cima)
  const nPainel = V(0, Math.sin(TILT), -Math.cos(TILT));
  const nTampo = V(0, Math.cos(tau), -Math.sin(tau));
  kit.group.updateMatrixWorld(true);
  const alvos: PainelAlvo[] = teclas.map((t) => ({ p: mesa.localToWorld(t.g.position.clone().setZ(0.12)), n: nTampo }));
  const painel: Painel = {
    center: (out) => out.set(0, 2.68, -1.5),
    normal: nPainel,
    span: 4.35,
    largura: 4.8,
    pick: 1,
    alvos: () => alvos,
    ativo: () => solved || !puxada,
    toque: (i) => toca(BC.teclas[i]),
    naTela: true,
    maoFora: true,
    rotulo: T('Tocar o painel', 'Touch the panel', 'Tocar el panel'),
    dica: { pc: T('Clique numa tecla', 'Click a key', 'Haz clic en una tecla'), toque: T('Toque numa tecla', 'Tap a key', 'Toca una tecla') },
  };
  tampo.userData.painel = painel;

  const soltar = () => {
    if (puxada || solved || mov || ctx.dark() > 0) return;
    puxada = true;
    quedaT = 0;
    frase.s = frase.p = frase.r = null;
    poeFrase();
    voa();
    ctx.sfx('cap5', 'alavanca', V(SALA.alavanca[0], 0.6, SALA.alavanca[1]));
  };
  const groundY = (x: number, z: number) => {
    if (x < PAT.x0 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  const estado = () => ({ ordem: ordem.join(''), gasto, puxada, frase: [frase.s, frase.p, frase.r], movendo: !!mov, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5ferro = () => ({ ...estado(), porta: doorK, portinhola: pesoK / SALA.dentes, julgou, bolas: bolas.map((b) => b.m.position.toArray().map((v) => +v.toFixed(2))), SALA, toca, solta: soltar });

  interactables.push({
    pos: V(SALA.alavanca[0], 0.9, SALA.alavanca[1]),
    r: 1.5,
    label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
    enabled: () => !puxada && !solved && !mov,
    use: soltar,
  });

  return {
    chapter: 5,
    name: 'Ferrugem', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('O ar tem gosto de moeda.', 'The air tastes like pennies.', 'El aire sabe a moneda.'), // (narrador, docs/cap5/textos.md)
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
    start: V(X1 - 0.8, PAT.y, SALA.mundo.entrada.z),
    startYaw: 2.5, // (de frente para a máquina, na parede do sul)
    fog: { color: '#0a0812', near: 18, far: 42 },
    ambient: { color: 0x7c7294, intensity: 2.1 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.7, fontes: [{ som: 'queda', x: 14, y: -8, z: -6, r: 30, v: 0.25, lp: 340 }] }, // (o abismo, atrás da rocha do leste)
    surfaceAt: () => 'stone',
    eco: true,
    interactables,
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R && !(Math.abs(p.x - PH.x) < PH.w / 2 && p.y < PH.h)) bb('z', Z1 - R, -1);
      else if (p.z > Z1 + PH.fundo - R) bb('z', Z1 + PH.fundo - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      lev.anda(puxada, dt);
      if (mov) {
        const antes = mov.t;
        mov.t += dt;
        for (const q of teclas) if (q.ins) q.ins.panels[0].fire = mov.teclas.includes(q.id) ? 1 : 0; // (as três palavras acendem enquanto acontece o que dizem)
        poeCalhas();
        if (antes < ANDA * 0.95 && mov.t >= ANDA * 0.95) ctx.sfx('latchShut', undefined, V(0, 4, -1), 0.8);
        if (mov.t >= ANDA + 0.5) {
          for (const q of teclas) if (q.ins) q.ins.panels[0].fire = 0;
          mov = null;
          frase.s = frase.p = frase.r = null; // (a frase fica nos vãos enquanto acontece)
          poeFrase();
          poeCalhas();
        }
      }
      if (pesoK !== gasto) {
        pesoK = pesoK < gasto ? Math.min(gasto, pesoK + dt / 1.2) : gasto;
        poePeso();
      }
      for (const q of teclas) {
        const baixa = q.id === frase.s || q.id === frase.p || q.id === frase.r;
        q.g.position.z += ((baixa ? -0.07 : 0) - q.g.position.z) * Math.min(1, dt * 14);
      }
      if (puxada && voos.length && quedaT < fim) {
        quedaT += dt;
        poeBolas();
        voos.forEach((v, k) => {
          if (v.certa && quedaT > v.trechos.at(-1)!.t1) trancas[k].k = Math.min(1, trancas[k].k + dt / 0.5);
        });
        poeTrancas();
      }
      // O JULGAMENTO: as três bolas pararam
      if (puxada && !solved && !julgou && voos.length && quedaT >= fim) {
        julgou = true;
        if (certa(CALHAS, ordem, BOLAS)) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa();
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      if (!solved) poeInicio();
      ctx.eco.clear();
    },
    // (L3) a recusa: a torre na ordem do começo, as bolas em cima, o contrapeso no alto
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a torre certa, as bolas nas taças, a portinhola em cima, a porta aberta. O painel continua obedecendo
    skip() {
      poeInicio();
      for (const [s, p, r] of SALA.solucao) ordem = manda(ordem, s, p as Palavra, r) ?? ordem;
      poeCalhas();
      gasto = pesoK = SALA.dentes;
      poePeso();
      puxada = julgou = true;
      lev.ja(true);
      voa();
      quedaT = fim;
      for (const v of voos) v.tocou = v.trechos.length;
      poeBolas();
      for (const q of trancas) q.k = 1;
      poeTrancas();
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
