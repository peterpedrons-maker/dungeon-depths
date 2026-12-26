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
// A ARTE: as formas e a matéria estão em ./c5sucata.ts; o que ela não pode mudar, em docs/cap5/puzzles.md §5.10; o porquê, em docs/cap5/arte.md.
import * as THREE from 'three';
import { drawGlyph } from '../../book/font';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { glyphsOf } from '../../story/lexicon';
import { ST } from '../arch';
import { rng } from '../fundo';
import { somDaVaranda, VARANDA, vistaDoAbismo } from './c5varanda';
import { ARCH_TOP, buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { cai, certa, manda, type BolaRegra, type CalhaRegra } from '../torreRegra';
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { alavanca } from './c5kit';
import { solido } from './c4kit';
import { arredores, cabeceira, caco, corpoDaCalha, Corrente, FERRO, FERRUGEM, ferroVelho, MADEIRA, mancha, manchas, Monte, placaComida, po, POLIDO, PRETO, roda, voltaEntreRodas } from './c5sucata';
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

// um glifo num quadrado de ferro escuro (as placas das calhas e os três vãos da frase): grosso e com filtro liso, porque se lê de longe (sem isto os pontos somem).
// A ferrugem come só a beirada, fora do desenho
const TEX = new Map<string, THREE.CanvasTexture>();
const tela = (n: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return [c, c.getContext('2d')!] as const;
};
const emTextura = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
function glifo(id: string) {
  let t = TEX.get(id);
  if (!t) {
    const [c, g] = tela(64);
    g.fillStyle = '#17121a';
    g.fillRect(0, 0, 64, 64);
    const r = rng(5500 + id.charCodeAt(0) * 7 + id.charCodeAt(1));
    for (let i = 0; i < 64; i++)
      for (const l of [0, 1, 2, 3]) {
        const d = Math.floor(1 + 2.6 * r() * (0.5 + 0.5 * Math.sin(i * 0.23 + l * 2)));
        g.fillStyle = r() < 0.6 ? '#2c1a1a' : '#4a2c26';
        const [x, y, w, h] = [[i, 0, 1, d], [i, 64 - d, 1, d], [0, i, d, 1], [64 - d, i, d, 1]][l];
        g.fillRect(x, y, w, h);
      }
    // (o anel do ZERO maior: pequeno, o buraco dele some de longe e ele se lê UM)
    const gordo = id === 'n0' ? 0.5 : 1.5;
    for (const [dx, dy] of [[-gordo, 0], [gordo, 0], [0, -gordo], [0, gordo]]) drawGlyph(g, glyphsOf(id)[0], 32 + dx, 32 + dy, id === 'n0' ? 130 : 60, '#fff4da');
    t = emTextura(c);
    TEX.set(id, t);
  }
  return t;
}
// O ANEL da tecla ZERO: no mesmo quadro da palavra talhada (124 px), mais fino e com o buraco preto. Com o traço das outras, a claridade fechava o buraco no
// celular e ele se lia UM
function anelDaTecla() {
  let t = TEX.get('anel');
  if (!t) {
    const [c, g] = tela(124);
    const roda = (e: number, cor: string) => {
      g.fillStyle = cor;
      g.fillRect(62 - e, 62 - e + 2, 2 * e, 2 * e - 4);
      g.fillRect(62 - e + 2, 62 - e, 2 * e - 4, 2 * e);
    };
    roda(13, '#15110f');
    roda(11, '#f1ebd9');
    roda(8, '#060507');
    t = emTextura(c);
    TEX.set('anel', t);
  }
  return t;
}
const suave = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1);

export function buildC5FerroVelho(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.05 });
  const ROCHA = rocha5(U, { brilho: 1.2 });
  const FUNDO = rocha5(U, { claro: 0.55, brilho: 0.5 }); // (a parede da máquina, mais escura: as calhas saltam dela)
  const LISA = rocha5(U, { claro: 1.5, brilho: 1.4, sulcos: 0 });
  const FV = ferroVelho(U); // (o ferro, a ferrugem e a madeira: um material só)
  const M = new Monte(1); // (tudo o que é da máquina e não se mexe: uma malha só)
  const S = new Monte(2); // (as manchas no chão e na rocha: outra)
  const ESCURO = new THREE.MeshLambertMaterial({ color: 0x1c1822, emissive: 0x050408 });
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
    // (a parede inteira na mesma pedra: com o canto mais claro, a portinhola ficava num quadro)
    solido(B, FUNDO, boxes, rects, X0, 0, Z1, a, H, Z1 + 0.8);
    solido(B, FUNDO, boxes, rects, b, 0, Z1, X1 + 0.6, H, Z1 + 0.8);
    solido(B, FUNDO, boxes, [], a, PH.h, Z1, b, H, Z1 + 0.8);
    solido(B, ESCURO, boxes, rects, a, 0, Z1 + PH.fundo, b, PH.h, Z1 + 0.8);
    rects.push([a, Z1, b, Z1 + 0.8]);
    B.stone(PH.w, 0.02, PH.fundo, ESCURO, PH.x, -0.008, Z1 + PH.fundo / 2); // (o chão do vão: sem ele, via-se uma faixa clara por baixo da chapa)
  }
  solido(B, ROCHA, boxes, [], X1, 0, Z0, X1 + 0.45, PAT.y, PARTE); // (o pé da parede da entrada)
  rects.push([X1, PAT.z1, X1 + 0.45, PARTE, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, PARTE) });
  const comS6 = !!planPlace('Água Parada'); // i18n-ok (chave da planta: sem a s6, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS6, curto: VARANDA.curto, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, PARTE, Z1) });

  // ══ O PATAMAR (dali se vê a máquina inteira) e os degraus para o sul ══
  solido(B, kit.slab, boxes, [], PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  rects.push([PAT.x0, PAT.z0, PAT.x1, PAT.z1, PAT.y]);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) rects.push([PAT.x0, DEG.zLow - (k + 1) * dp, PAT.x0 + 0.08, DEG.zLow - k * dp, ((k + 1) * PAT.y) / DEG.n]);
  solido(B, LISA, boxes, [], PAT.x0, PAT.y, PAT.z0, PAT.x0 + 0.14, PAT.y + 0.7, PAT.z1);
  rects.push([PAT.x0, PAT.z0, PAT.x0 + 0.14, PAT.z1]);

  // ══ A TORRE ══ dois montantes de madeira velha calçados e cintados de ferro, a trave, e de cada lado uma corrente sem fim entre duas rodas: é por ela que as
  // calhas sobem e descem. Atrás, os prumos das colunas
  const m0 = TR.meia;
  const RD = { r: 0.425, z: TR.z - 0.105, y0: 0.87, y1: 6.62, x: 4.26 }; // (as rodas: a corrente da frente passa em z - r, a de trás em z + r, onde as travessas moram)
  for (const s of [-1, 1]) {
    M.caixa(0.15, 6.9, 0.5, s * 4.385, 3.55, -0.45, MADEIRA, 0.6);
    M.caixa(0.17, 0.3, 0.56, s * 4.375, 0.15, -0.45, FERRO, 1);
    for (const y of [1.35, 2.75, 4.2, 5.55, 6.7]) {
      M.caixa(0.17, 0.12, 0.54, s * 4.375, y, -0.45, FERRO, 0.65);
      for (const z of [-0.6, -0.3]) M.caixa(0.022, 0.045, 0.045, s * 4.298, y, z, POLIDO, 0.6);
    }
    for (const y of [RD.y0, RD.y1]) {
      // o mancal de cada roda, avançado do montante, com a escora por baixo
      M.caixa(0.1, 0.14, 0.62, s * 4.4, y, -0.98, FERRO, 1.2);
      M.barra(V(s * 4.41, y - 0.5, -0.68), V(s * 4.41, y - 0.05, -1.2), 0.05, 0.07, FERRO, 1);
      M.geo(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 8).rotateZ(Math.PI / 2).translate(s * 4.34, y, RD.z), POLIDO, 0.7);
    }
  }
  M.caixa(2 * m0 + 0.22, 0.26, 0.46, 0, 7.19, -0.45, MADEIRA, 0.6);
  for (const x of [-4.36, -2.6, 0, 2.6, 4.36]) M.caixa(0.14, 0.29, 0.5, x, 7.19, -0.45, FERRO, 0.65);
  for (const x of [-3.4, 3.4]) M.barra(V(x, 7.3, -0.4), V(x + Math.sign(x) * 0.02, 7.3, 0), 0.1, 0.1, FERRO, 1); // (chumbada na rocha)
  for (let k = 0; k <= 6; k++) {
    // (o prumo: por onde a bola cai)
    M.caixa(0.022, 5.7, 0.022, cx(k), 4.21, -0.3, FERRO, 0.8);
    M.geo(new THREE.ConeGeometry(0.045, 0.16, 6).rotateX(Math.PI).translate(cx(k), 1.29, -0.3), POLIDO, 0.5);
  }
  // (tudo da frente da máquina à parede é uma caixa só: nem o jogador nem o dado entram nela)
  boxes.push({ min: V(-m0 - 0.11, 0, -1.45), max: V(m0 + 0.11, 7.32, 0) });
  // as rodas (duas malhas: as de cima e as de baixo) e as duas correntes
  const rodas = [RD.y0, RD.y1].map((y) => {
    const R = new Monte(7);
    for (const s of [-1, 1]) roda(R, RD.r - 0.045, 0.035, 15, s * RD.x, 0, 0, FERRO, 1.25);
    const m = R.malha(FV);
    m.position.set(0, y, RD.z);
    kit.group.add(m);
    return m;
  });
  const correntes = [-1, 1].map((s) => {
    const { f, L } = voltaEntreRodas(s * RD.x, RD.z, RD.y0, RD.y1, RD.r);
    const c = new Corrente(FV, f, L, true);
    kit.group.add(c.m);
    return c;
  });
  // O MONTE DE SUCATA embaixo dela, num cocho raso: na frente, as chapas em que a bola perdida bate; atrás, os cacos
  {
    const r = rng(5503);
    for (const [x, w, h, ry] of [[-3.36, 1.5, 0.34, 0.08], [-1.75, 1.42, 0.3, -0.05], [-0.2, 1.52, 0.35, 0.04], [1.45, 1.55, 0.31, -0.07], [3.25, 1.6, 0.34, 0.05]]) {
      M.caixa(w, 0.05, 0.56, x, h, -1.84, r() < 0.6 ? FERRUGEM : FERRO, 0.7 + 0.3 * r(), (g) => g.rotateX(0.03 * (r() - 0.5)).rotateY(ry));
      for (const s of [-1, 1]) M.caixa(0.2 + 0.3 * r(), h - 0.05, 0.4, x + s * (w / 2 - 0.3), (h - 0.05) / 2, -1.84, FERRO, 0.55 + 0.3 * r(), (g) => g.rotateY(ry * 2));
    }
    M.caixa(8.5, 0.14, 0.05, 0, 0.07, -2.2, FERRO, 1.1);
    M.caixa(8.5, 0.03, 0.09, 0, 0.145, -2.2, POLIDO, 0.55);
    for (const s of [-1, 1]) M.caixa(0.05, 0.14, 1.8, s * 4.2, 0.07, -1.3, FERRO, 1);
    M.caixa(8.36, 0.03, 1.75, 0, 0.02, -1.3, PRETO, 1.4);
    for (let i = 0; i < 26; i++) {
      const [x, z] = [-3.8 + 7.6 * ((i + r()) / 26), -1.35 + 0.95 * r()];
      M.poe(caco(r, 0.3 + 0.16 * r(), i), (g) => g.rotateZ((r() < 0.5 ? 0 : 0.35) * (r() - 0.5)).rotateY(i * 1.7).translate(x, 0.1 + 0.1 * r(), z));
    }
    mancha(S, 3, 9.6, 1.5, 0, 0.012, -2.2, 'C', 0.9);
    mancha(S, 1, 2.6, 1.1, -2.4, 0.014, -2.75, 'C', 0.9);
    mancha(S, 1, 1.7, 0.9, 2.2, 0.014, -2.7, 'C', 0.8);
  }
  boxes.push({ min: V(-4.2, 0, -2.25), max: V(4.2, 0.36, -1.45) });
  rects.push([-m0 - 0.11, -2.25, m0 + 0.11, 0]);
  const TZ = { x: X1 - 0.11, y: ARCH_TOP + 0.44, passo: 0.55 }; // (as trancas: três ferrolhos que descem no arco da porta)
  for (const b of BOLAS) {
    const [bx, tx] = [cx(b.col), cx(b.taca)];
    // o bocal: o colar que cinge a bola, pendurado da trave por duas tiras; as duas garras que a seguram por baixo se mexem (`garras`)
    M.geo(new THREE.TorusGeometry(b.r + 0.05, 0.022, 5, 14).rotateX(Math.PI / 2).translate(bx, TR.bocal, TR.z), FERRO, 1.5);
    for (const s of [-1, 1]) {
      M.barra(V(bx + s * (b.r + 0.065), TR.bocal, TR.z), V(bx + s * (b.r + 0.065), 7.12, TR.z), 0.045, 0.06, FERRUGEM, 1);
      M.caixa(0.05, 0.05, 0.5, bx + s * (b.r + 0.065), 7.12, TR.z + 0.24, FERRUGEM, 0.9);
    }
    // a taça: um aro do tamanho dela, com uma saia vazada (o que é menor passa direto), no braço que vai à parede
    const [R, h] = [b.r + 0.022, 0.16];
    M.geo(new THREE.TorusGeometry(R, 0.03, 6, 18).rotateX(Math.PI / 2).translate(tx, TR.taca, TR.z), POLIDO, 1.6);
    M.geo(new THREE.TorusGeometry(R, 0.016, 4, 14).rotateX(Math.PI / 2).translate(tx, TR.taca - h, TR.z), FERRUGEM, 1.2);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      M.barra(V(tx + Math.cos(a) * R, TR.taca, TR.z + Math.sin(a) * R), V(tx + Math.cos(a) * R, TR.taca - h, TR.z + Math.sin(a) * R), 0.035, 0.035, FERRUGEM, 1.1);
    }
    const zb = TR.z + R;
    M.caixa(0.06, 0.05, -zb, tx, TR.taca, zb / 2, FERRO, 1.4);
    M.barra(V(tx, TR.taca - 0.32, -0.02), V(tx, TR.taca - 0.02, zb + 0.12), 0.045, 0.045, FERRO, 1.2);
    M.caixa(0.16, 0.5, 0.03, tx, TR.taca - 0.12, -0.02, FERRO, 1);
    // o cabo dela até a tranca: sobe atrás da trave, vai para o leste, vira o canto numa roldana e chega em cima do ferrolho
    const k = b.tam;
    const yc = 7.5 + 0.12 * k;
    const [A, C, D, E] = [V(tx, yc, -0.12), V(X1 - 0.95, yc, -0.12), V(TZ.x, 5.6 + 0.1 * k, -1.35), V(TZ.x, 5.6 + 0.1 * k, SALA.mundo.saida.z + (k - 1) * TZ.passo)];
    M.caixa(0.022, yc - TR.taca, 0.022, tx, (yc + TR.taca) / 2, -0.12, FERRO, 1.2);
    for (const [p, q] of [[A, C], [C, D], [D, E]]) M.barra(p, q, 0.022, 0.022, FERRO, 1.2);
    for (const p of [A, C, D, E]) M.geo(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 9).rotateX(Math.PI / 2).translate(p.x, p.y, p.z), FERRO, 1.4);
    M.caixa(0.1, 0.05, 0.05, X1 - 0.05, D.y, D.z, FERRO, 1);
    M.caixa(0.1, 0.05, 0.05, X1 - 0.05, E.y, E.z, FERRO, 1);
  }
  // o batente das trancas, em cima do arco da porta
  M.caixa(0.2, 0.13, 1.6, X1 - 0.1, TZ.y, SALA.mundo.saida.z, FERRO, 1.1);
  M.caixa(0.16, 0.09, 1.5, X1 - 0.08, TZ.y + 0.62, SALA.mundo.saida.z, FERRO, 1);
  for (const s of [-1, 1]) M.caixa(0.05, 0.6, 0.06, X1 - 0.03, TZ.y + 0.31, SALA.mundo.saida.z + s * 0.72, FERRO, 1);
  // a ferrugem que escorreu de cada chumbador, na rocha
  for (const [x, y, w, h] of [[-3.4, 7.2, 0.5, 1.8], [3.4, 7.2, 0.6, 2.4], [-4.36, 6.4, 0.7, 2.6], [4.36, 5.2, 0.6, 2.2], [3, 0.98, 0.3, 0.9], [-2, 0.98, 0.26, 0.9], [-3, 0.98, 0.34, 0.95], [0.9, 6.9, 1.4, 1.5]]) mancha(S, 0, w, h, x, y - h / 2, -0.012, 'S');

  // ══ AS CALHAS ══ cada uma pendurada numa travessa que corre nos montantes; a placa com o nome, na ponta do leste. A origem do grupo = a ponta alta
  const calhas = CALHAS.map((c, i) => {
    const [xa, xb] = [cx(c.alto), cx(c.baixo)];
    const d = Math.sign(xb - xa);
    const [p0, p1] = [xa - 0.32 * d, xb - 0.36 * d];
    const L = Math.abs(p1 - p0);
    const ang = Math.atan2(-TR.desce, p1 - p0) + (d < 0 ? Math.PI : 0);
    const vao = SALA.vaos[c.vao];
    // onde a bola toca a calha, na coluna `col`, medido da origem do grupo
    const alturaEm = (x: number) => -TR.desce * Math.min(1, Math.max(0, (x - p0) / (p1 - p0)));
    // o corpo (cada uma com o seu tom de ferrugem e os seus remendos; o que diz o que ela faz é a forma, não a cor)
    const C = new Monte(20 + i);
    const tom = [1.3, 1.2, 1.36, 1.24, 1.16, 1.3, 1.22][i];
    const K = new Monte(40 + i);
    corpoDaCalha(K, L, c.vao, vao, tom, 5510 + i);
    cabeceira(K, (-L / 2 + 0.005) * d, tom);
    C.poe(K, (g) => g.rotateZ(ang).translate((p0 + p1) / 2, -TR.desce / 2, 0));
    // a travessa que mora nas correntes, com as duas mãos que as agarram
    C.caixa(8.4, 0.075, 0.06, 0, -0.13, 0.32, FERRO, 0.62);
    for (const s of [-1, 1]) {
      C.caixa(0.13, 0.17, 0.1, s * 4.2, -0.13, 0.32, FERRO, 1.3);
      C.caixa(0.05, 0.05, 0.13, s * 4.17, -0.08, 0.32, POLIDO, 0.7);
    }
    // os dois estribos que a seguram por baixo: na ponta alta e entre as duas últimas colunas (nunca numa coluna: ali a bola passa)
    for (const x of [p0 + 0.06 * d, xb - 0.5 * d]) {
      const y = alturaEm(x) - (vao ? 0.145 : 0.08);
      C.caixa(0.06, Math.abs(y + 0.13) + 0.08, 0.03, x, (y - 0.13) / 2, 0.355, FERRO, 1.25);
      C.caixa(0.06, 0.03, 0.64, x, y, 0.035, FERRO, 1.25);
      C.caixa(0.06, 0.1, 0.025, x, y + 0.035, -0.292, POLIDO, 0.6);
    }
    // a placa com o nome, na ponta do leste, em dois braços
    const px = m0 - 0.5;
    for (const s of [-1, 1]) C.caixa(0.04, 0.04, 0.4, px + s * 0.22, -0.13, 0.1, FERRO, 1);
    const g = new THREE.Group();
    if (c.n) {
      C.caixa(0.67, 0.67, 0.05, px, -0.1, -0.12, FERRO, 0.9);
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64).rotateY(Math.PI), new THREE.MeshLambertMaterial({ map: glifo(c.n), emissiveMap: glifo(c.n), emissive: 0xffffff }));
      q.position.set(px, -0.1, -0.15);
      q.userData.semMateria = true;
      g.add(q);
    } else C.geo(placaComida(0.67, 0.67).translate(px, -0.1, -0.145), FERRUGEM, 0.7); // (a ferrugem comeu a placa: buracos e beiradas roídas no lugar do nome)
    const corpo = C.malha(FV);
    g.add(corpo);
    g.position.z = TR.z;
    g.traverse((o) => void (o.userData.noCollide = true));
    kit.group.add(g);
    return { ...c, g, y: 0, ponta: p1, alturaEm, bate: 9, forca: 0 }; // (`bate`: há quanto tempo ela assentou, ou levou a bola; `forca`: de quanto foi o tranco)
  });
  const calha = (id: string) => calhas.find((c) => c.id === id)!;
  const bolas = BOLAS.map((b) => {
    // (a esfera e duas costuras do molde: por elas se vê que rola)
    const m = new Monte(60 + b.tam).geo(new THREE.IcosahedronGeometry(b.r, 2), POLIDO, 1.25).geo(new THREE.TorusGeometry(b.r * 0.985, b.r * 0.06, 4, 16), FERRO, 0.9).malha(FV);
    kit.group.add(m);
    // as duas garras do bocal: cada uma abraça a bola por baixo, até um palmo da outra; abrem para os lados
    const garras = [-1, 1].map((s) => {
      const R = b.r + 0.028;
      const G = new Monte(70 + b.tam);
      const n = 4;
      for (let k = 0; k < n; k++) {
        const [a0, a1] = [k, k + 1].map((q) => (-q / n) * 1.12);
        G.barra(V(s * (Math.cos(a0) * R - R), Math.sin(a0) * R, 0), V(s * (Math.cos(a1) * R - R), Math.sin(a1) * R, 0), 0.026, 0.07, POLIDO, 0.7);
      }
      const g = G.malha(FV);
      g.position.set(cx(b.col) + s * R, TR.bocal, TR.z);
      kit.group.add(g);
      return { g, s };
    });
    return { ...b, m, garras, abre: 0, casa: V(cx(b.col), TR.bocal, TR.z) };
  });
  // as três trancas da porta: a bola na taça puxa a dela
  const trancas = BOLAS.map((b, i) => {
    // o ferrolho (a origem é a ponta de cima) e o cabo dele até a roldana
    const F = new Monte(80 + i);
    F.caixa(0.09, 0.92, 0.12, 0, -0.46, 0, FERRO, 1.5);
    F.caixa(0.11, 0.05, 0.14, 0, -0.03, 0, POLIDO, 0.8);
    F.geo(new THREE.TorusGeometry(0.05, 0.016, 4, 8).rotateY(Math.PI / 2).translate(0, 0.04, 0), POLIDO, 0.7);
    const m = F.malha(FV);
    const cabo = new Monte(84).caixa(0.022, 1, 0.022, 0, 0.5, 0, FERRO, 1.2).malha(FV);
    kit.group.add(m, cabo);
    return { id: b.id, m, cabo, k: 0, z: SALA.mundo.saida.z + (b.tam - 1) * TZ.passo, alto: 5.6 + 0.1 * b.tam };
  });

  // ══ O CONTRAPESO e A PORTINHOLA ══ um bloco que desce um dente por frase; a corrente dele passa no alto e levanta a chapa do vão do oeste
  // o peso: três lingotes numa haste, com a argola; o trilho dele, com os quatro dentes; no alto, um eixo com dois tambores, o grande (a corrente dele) e o pequeno
  const PS = new Monte(90);
  for (const [k, w] of [0.62, 0.58, 0.62].entries()) PS.bisel(w, 0.215, w * 0.8, 0.035, 0, -0.237 + k * 0.237, 0, FERRUGEM, 1.35 - 0.1 * k, POLIDO, 0.9);
  PS.vara(V(0, -0.35, 0), V(0, 0.42, 0), 0.035, 6, POLIDO, 0.7);
  PS.geo(new THREE.TorusGeometry(0.075, 0.022, 5, 10).translate(0, 0.46, 0), POLIDO, 0.8);
  PS.caixa(0.07, 0.07, 0.1, -0.345, 0, 0.28, POLIDO, 0.9); // (a unha que corre no trilho)
  const peso = PS.malha(FV);
  kit.group.add(peso);
  for (let k = 0; k <= SALA.dentes; k++) {
    M.caixa(0.34, 0.05, 0.14, CP.x - 0.5, CP.alto - k * CP.dente, -0.2, POLIDO, 1.5);
    M.caixa(0.26, 0.06, 0.11, CP.x - 0.5, CP.alto - k * CP.dente - 0.055, -0.19, FERRUGEM, 0.9);
  }
  M.caixa(0.09, 7.3, 0.12, CP.x - 0.5, 3.65, -0.1, FERRO, 1);
  M.caixa(0.3, 0.06, 0.4, CP.x - 0.5, 0.03, -0.25, FERRO, 1);
  boxes.push({ min: V(CP.x - 0.7, 0, -0.85), max: V(CP.x + 0.36, 7.3, 0) });
  rects.push([CP.x - 0.7, -0.85, CP.x + 0.36, 0]);
  const EX = { y: 7.3, z: -0.27, r1: CP.z * -1 - 0.27, r2: 0.09 };
  for (const x of [CP.x + 0.3, PH.x - 0.24]) {
    M.caixa(0.06, 0.16, 0.4, x, EX.y, -0.2, FERRO, 1.1);
    M.barra(V(x, EX.y - 0.42, -0.02), V(x, EX.y - 0.04, -0.34), 0.05, 0.06, FERRO, 1);
  }
  const eixo = (() => {
    const E = new Monte(91);
    E.vara(V(CP.x + 0.32, 0, 0), V(PH.x - 0.26, 0, 0), 0.035, 7, FERRO, 1.3);
    for (const [x, r] of [[CP.x, EX.r1 - 0.03], [PH.x, EX.r2 - 0.02]]) {
      E.geo(new THREE.CylinderGeometry(r, r, 0.14, 12).rotateZ(Math.PI / 2).translate(x, 0, 0), MADEIRA, 1.2);
      for (const s of [-1, 1]) E.geo(new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.02, 12).rotateZ(Math.PI / 2).translate(x + s * 0.08, 0, 0), FERRO, 1.3);
    }
    const m = E.malha(FV);
    m.position.set(0, EX.y, EX.z);
    kit.group.add(m);
    return m;
  })();
  // (cada corrente sobe reta e some enrolada no tambor dela: a do peso pela frente, a da portinhola por trás)
  const enrola = (x: number, r: number, s: 1 | -1) => (u: number, p: THREE.Vector3, d: THREE.Vector3) => {
    const a = Math.max(0, u - EX.y) / r;
    p.set(x, a ? EX.y + r * Math.sin(a) : u, EX.z + s * r * Math.cos(a));
    d.set(0, Math.cos(a), -s * Math.sin(a));
  };
  const corrente = new Corrente(FV, enrola(CP.x, EX.r1, -1), EX.y + 3.2, false);
  const corrente2 = new Corrente(FV, enrola(PH.x, EX.r2, 1), EX.y + 0.9, false, 0.11, 0.012);
  kit.group.add(corrente.m, corrente2.m);
  // a portinhola: uma chapa como as outras encostadas por ali
  const chapa = (() => {
    const P = new Monte(93);
    const [w, h] = [PH.w + 0.12, PH.h + 0.06];
    P.caixa(w, h, 0.03, 0, 0, 0.012, FERRUGEM, 0.62);
    for (const s of [-1, 1]) P.caixa(w - 0.02, 0.07, 0.022, 0, s * (h / 2 - 0.09), -0.012, FERRO, 0.9);
    P.caixa(0.08, 0.12, 0.09, 0, h / 2 - 0.03, -0.05, FERRO, 1);
    const m = P.malha(FV);
    kit.group.add(m);
    return m;
  })();
  for (const s of [-1, 1]) M.caixa(0.05, 1.86, 0.07, PH.x + s * (PH.w / 2 + 0.09), 0.93, -0.035, FERRO, 0.8);
  const caixaChapa: Box = { min: V(PH.x - PH.w / 2 - 0.06, 0, -0.12), max: V(PH.x + PH.w / 2 + 0.06, PH.h, 0) };
  boxes.push(caixaChapa);

  // ══ A BANCADA ══ um tampo inclinado para quem chega do norte: atrás, os três vãos da frase; na frente, as teclas e a manivela
  const tau = Math.atan2(BC.y1 - BC.y0, BC.z1 - BC.z0);
  const NT0 = BC.teclas.length;
  const tampoL = Math.hypot(BC.y1 - BC.y0, BC.z1 - BC.z0);
  const mesa = new THREE.Group();
  mesa.position.set(0, (BC.y0 + BC.y1) / 2, (BC.z0 + BC.z1) / 2);
  mesa.rotation.set(tau - Math.PI / 2, Math.PI, 0, 'YXZ'); // (no quadro da mesa: x = a direita de quem olha; y = para longe dele; z = para fora do tampo)
  kit.group.add(mesa);
  // o tampo de ferro, com a beirada da frente lustrada por quem se apoiou nela; embaixo, o corpo de tábuas velhas
  const tampo = new Monte(100).caixa(2 * BC.meia, tampoL, 0.1, 0, 0, -0.05, FERRO, 0.8).malha(FV);
  tampo.userData.noCollide = false;
  mesa.add(tampo);
  kit.surfaces.push(tampo);
  for (let k = 0; k < 4; k++) {
    // (as caixas em que o dado bate: quatro degraus)
    const [za, zb] = [BC.z0 + ((BC.z1 - BC.z0) * k) / 4, BC.z0 + ((BC.z1 - BC.z0) * (k + 1)) / 4];
    const topo = BC.y0 + ((BC.y1 - BC.y0) * k) / 4;
    boxes.push({ min: V(-BC.meia, 0, za), max: V(BC.meia, topo + (BC.y1 - BC.y0) / 8, zb) });
  }
  {
    const r = rng(5507);
    const topo = (z: number) => BC.y0 + ((BC.y1 - BC.y0) * (z - BC.z0)) / (BC.z1 - BC.z0) - 0.115;
    const [zf, zt] = [BC.z0 + 0.1, BC.z1 - 0.08];
    M.caixa(2 * BC.meia - 0.3, 0.5, 1.0, 0, 0.27, (BC.z0 + BC.z1) / 2, PRETO, 1.2); // (o escuro de dentro, que se vê pelas frestas)
    const n = 26;
    const w = (2 * BC.meia - 0.36) / n;
    for (let k = 0; k < n; k++) {
      const x = -BC.meia + 0.18 + w * (k + 0.5);
      const curta = k === 7 ? 0.2 : k === 18 ? 0.09 : 0; // (duas tábuas partidas embaixo)
      M.caixa(w - 0.022, topo(zf) - 0.05 - curta, 0.045, x, (topo(zf) + 0.05 + curta) / 2, zf + 0.012 * r(), MADEIRA, 0.85 + 0.35 * r());
      M.caixa(w - 0.022, topo(zt) - 0.05, 0.045, x, (topo(zt) + 0.05) / 2, zt, MADEIRA, 0.8 + 0.3 * r());
    }
    M.caixa(2 * BC.meia - 0.3, 0.07, 0.03, 0, 0.44, zf - 0.035, FERRO, 1.15);
    for (const s of [-1, 1]) {
      const x = s * (BC.meia - 0.12);
      // os lados: tábuas deitadas, cortadas no viés do tampo, e os dois pés de ferro
      M.perfil([[zf, 0.05], [zt, 0.05], [zt, topo(zt)], [zf, topo(zf)]], 0.05, x, MADEIRA, 0.95);
      for (const y of [0.3, 0.55]) M.caixa(0.056, 0.014, zt - zf - 0.08, x, y, (zf + zt) / 2, PRETO, 1);
      M.caixa(0.1, topo(zf), 0.1, x, topo(zf) / 2, zf, FERRO, 1.1);
      M.caixa(0.1, topo(zt), 0.1, x, topo(zt) / 2, zt, FERRO, 1.1);
      for (const z of [zf, zt]) M.caixa(0.2, 0.05, 0.2, x, 0.025, z, FERRO, 1);
    }
    // o eixo da manivela passa por baixo do chão até a máquina: a canaleta coberta
    const xm = -((NT0 - 1) / 2) * BC.passo;
    for (let k = 0; k < 3; k++) M.caixa(0.34, 0.022, 0.42, xm, 0.011, BC.z1 + 0.2 + 0.45 * k, FERRO, 1.05 + 0.12 * k);
    mancha(S, 3, 8.6, 2.1, 0, 0.011, (BC.z0 + BC.z1) / 2, 'C', 1);
    mancha(S, 2, 6.4, 1.1, -0.2, 0.013, BC.z0 - 0.62, 'C', 0.95); // (onde se fica de pé diante dela)
  }
  rects.push([-BC.meia, BC.z0, BC.meia, BC.z1, BC.y1]);
  mesa.updateMatrixWorld(true);
  const NT = BC.teclas.length;
  const E = new Monte(101); // (o que é fixo no tampo)
  E.caixa(2 * BC.meia + 0.04, 0.09, 0.14, 0, -tampoL / 2 - 0.005, -0.045, POLIDO, 0.62);
  for (const s of [-1, 1]) E.caixa(0.06, tampoL, 0.13, s * (BC.meia - 0.01), 0, -0.045, FERRO, 1.3);
  const teclas = BC.teclas.map((id, i) => {
    const x = (i - (NT - 1) / 2) * BC.passo;
    const g = new THREE.Group();
    g.position.set(x, -0.3, 0);
    mesa.add(g);
    if (id === 'manivela') {
      // a manivela: a roda presa no tampo, o braço, e o punho de madeira que a mão gastou
      const m = new Monte(102)
        .geo(new THREE.CylinderGeometry(0.1, 0.13, 0.09, 12).rotateX(Math.PI / 2).translate(0, 0, 0.085), FERRO, 1.4)
        .bisel(0.1, 0.4, 0.05, 0.014, 0, 0.13, 0.13, FERRO, 1.5, POLIDO, 0.8)
        .geo(new THREE.CylinderGeometry(0.055, 0.065, 0.2, 9).rotateX(Math.PI / 2).translate(0, 0.28, 0.26), MADEIRA, 1.9)
        .geo(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8).rotateX(Math.PI / 2).translate(0, 0.28, 0.372), POLIDO, 0.9)
        .malha(FV);
      E.geo(new THREE.CylinderGeometry(0.3, 0.32, 0.045, 18).rotateX(Math.PI / 2).translate(x, -0.3, 0.02), FERRUGEM, 0.95);
      for (let k = 0; k < 6; k++) E.caixa(0.04, 0.04, 0.03, x + 0.24 * Math.cos(k * 1.047), -0.3 + 0.24 * Math.sin(k * 1.047), 0.05, POLIDO, 0.7);
      g.add(m);
      return { id, g, ins: null };
    }
    // a tecla: um bloco de ferro com as quinas lustradas, no soquete dele; a palavra, num rebaixo escuro
    const m = new Monte(103 + i).bisel(0.74, 0.62, 0.12, 0.035, 0, 0, 0.06, FERRO, 0.62, POLIDO, 0.68).malha(FV);
    for (const s of [-1, 1]) {
      E.caixa(0.045, 0.7, 0.03, x + s * 0.4, -0.3, 0.012, FERRO, 1.25);
      E.caixa(0.76, 0.035, 0.03, x, -0.3 + s * 0.34, 0.012, FERRO, 1.25);
    }
    g.add(m);
    const ins = kit.inscribe({ words: [id], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: id === 'n0' ? 1.5 : 0.52, age: 0, seed: 5520 + i });
    const q = ins.panels[0].mesh;
    if (id === 'n0') {
      ins.panels[0].mat.map = ins.panels[0].mat.emissiveMap = anelDaTecla();
      ins.burnable = true; // (quem cuida do brilho dele é a sala, `anel`: a luz que corre nos sulcos das outras tapava o buraco)
    }
    ins.panels[0].mat.color.setHex(0xb4aea4); // (a cal da tecla, logo embaixo da luz, estourava)
    g.add(q);
    q.position.set(0, 0, 0.126);
    q.rotation.set(0, 0, 0);
    q.userData.noCollide = true;
    ins.center.set(-x, 1.05, -4.5);
    ins.normal.set(0, Math.cos(tau), -Math.sin(tau));
    return { id, g, ins };
  });
  const manivela = teclas.at(-1)!.g;
  // o ZERO aceso: o anel inteiro passa a ouro, com a claridade das outras teclas e sem halo
  let ouro = 0;
  const anel = (dt: number) => {
    const p = teclas[0].ins!.panels[0];
    ouro += ((p.fire ?? 0) - ouro) * Math.min(1, dt * 9);
    p.mat.color.setRGB(0.46 + 0.3 * ouro, 0.42 + 0.06 * ouro, 0.37 - 0.27 * ouro);
    p.mat.emissive.setRGB(1, 1 - 0.3 * ouro, 1 - 0.75 * ouro);
    p.mat.emissiveIntensity = teclas[1].ins!.panels[0].mat.emissiveIntensity + 0.12 * ouro;
  };
  // os três vãos da frase, num cocho de ferro quase deitado logo atrás das teclas (em pé, ele tapava o pé da torre para quem está no chão)
  const tabua = new THREE.Group();
  tabua.position.set(0, 0.075, 0.03);
  tabua.rotation.x = 0.27;
  mesa.add(tabua);
  {
    const Q = new Monte(120).caixa(2.36, 0.66, 0.05, 0, 0.33, -0.03, FERRO, 0.75);
    for (const y of [0.012, 0.648]) Q.caixa(2.4, 0.03, 0.075, 0, y, 0, POLIDO, 0.6);
    for (const x of [-1.165, -0.38, 0.38, 1.165]) Q.caixa(0.055, 0.62, 0.065, x, 0.33, 0, FERRO, 1.35);
    for (const s of [-1, 1]) Q.caixa(0.05, 0.5, 0.16, s * 1.0, 0.44, -0.12, FERRO, 1); // (os calços)
    for (const k of [-1, 0, 1]) Q.caixa(0.7, 0.6, 0.012, k * 0.773, 0.33, -0.002, PRETO, 1.6);
    tabua.add(Q.malha(FV));
  }
  mesa.add(E.malha(FV));
  const vaos = [-1, 0, 1].map((k) => {
    const m = new THREE.MeshLambertMaterial({ map: glifo('n0'), emissiveMap: glifo('n0'), emissive: 0xffffff });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), m);
    q.position.set(k * 0.773, 0.33, 0.012);
    q.visible = false;
    q.userData.semMateria = true;
    tabua.add(q);
    return { q, m };
  });
  boxes.push({ min: V(-1.2, 1.0, BC.z1 - 0.62), max: V(1.2, 1.44, BC.z1 - 0.05) }); // (o cocho da frase, em cima do tampo)
  mesa.traverse((o) => void (o !== tampo && (o.userData.noCollide = true)));

  // ══ A ALAVANCA (a mesma da s1 e da s2) ══
  const lev = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], -1);

  // ══ EM VOLTA ══ a sucata, o caminho gasto no chão, a talha do teto
  const volta = arredores(S, FV, { X0, X1, Z0, Z1, H }, boxes, rects);
  kit.group.add(...volta.malhas);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.5, alto: 1.4, altoS: 0.4 }), ROCHA));
  const poeira = po(U);
  kit.group.add(poeira.m);

  // ══ A LUZ ══ as tochas ficam nas paredes dos lados, adiante da máquina: a luz a pega de lado, e cada calha faz sombra na de trás
  kit.torch(X0 + 0.02, 4.5, -6.7, 1, 0, 0.4, 0xff9a3c, 27);
  kit.torch(X1 - 0.02, 4.5, -6.9, -1, 0, 1.7, 0xff9a3c, 27);
  kit.torch(X0 + 0.02, 3.3, -13.0, 1, 0, 2.6, 0xff9a3c, 15);
  kit.light(2.8, 4.8, -4.7, 0xe4d2d0, 56);
  kit.light(-2.8, 4.8, -4.7, 0xdcd0d8, 38);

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
        r: 2.3,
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
  {
    const m = M.malha(FV);
    m.userData.noPlan = true;
    const n = S.malha(manchas(U), false);
    n.userData.noPlan = n.userData.noShadow = true;
    kit.group.add(m, n);
  }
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
  type Trecho = { a: THREE.Vector3; b: THREE.Vector3; t0: number; t1: number; cai: boolean; pulo?: number };
  let voos: { trechos: Trecho[]; por: string[]; certa: boolean; tocou: number }[] = []; // (`por`: as calhas que a pegam; cada uma são três trechos: cai, rola, passa da ponta)
  const aoLado = (y: number) => V(0, y, TR.z);
  // O MOVIMENTO de uma frase: a calha que ela manda se solta (um tranco para baixo), avança até a corrente da frente, sobe ou desce com ela, recua e ASSENTA; as
  // outras vão pela corrente de trás, para o lado contrário, a da ponta primeiro (assim nenhuma alcança a outra). O tempo todo é o de sempre (ANDA)
  let corre = 0; // (quanto as correntes correram)
  const poeCalhas = () => {
    const u = mov ? Math.min(1, mov.t / ANDA) : 1;
    ordem.forEach((id, i) => {
      const c = calha(id);
      const de = mov?.de.get(id) ?? slotY(i);
      const ate = slotY(i);
      const dela = mov?.s === id;
      const fila = ate < de ? ordem.length - 1 - i : i; // (quem desce: a de baixo sai primeiro; quem sobe: a de cima)
      const a = dela ? 0.2 : 0.2 + 0.018 * fila;
      const k = suave((u - a) / 0.56);
      const y = de + (ate - de) * k;
      if (dela) corre += y - c.y;
      c.y = y;
      const fora = dela ? suave(u / 0.19) - suave((u - 0.79) / 0.19) : 0;
      // o balanço de quem anda pendurado: morre junto com o movimento
      const anda = dela ? fora : Math.sin(Math.PI * k);
      const t = mov?.t ?? 0;
      c.g.rotation.z = anda * 0.009 * Math.sin(t * 9 + i);
      c.g.rotation.x = dela ? 0.05 * Math.sin(t * 6.5) * fora : 0;
      // o tranco: cai um dedo e volta, duas vezes, cada vez menos
      const q = c.bate;
      const solta = dela ? -0.03 * Math.sin(Math.PI * Math.min(1, u / 0.12)) : 0;
      c.g.position.set(0, y + solta - (q < 0.6 ? c.forca * Math.abs(Math.sin(q * 15.7)) * Math.exp(-7 * q) : 0), TR.z - 0.85 * fora);
    });
    correntes.forEach((c) => c.anda(corre));
    for (const w of rodas) w.rotation.x = corre / RD.r;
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
    // (cada dente: ele desce devagar, chega de uma vez e quica no dente)
    const n = Math.min(SALA.dentes - 1, Math.floor(pesoK));
    const f = pesoK - n;
    const y = CP.alto - (n + (f < 0.8 ? (f / 0.8) ** 2 : 1 - 0.05 * Math.sin(((f - 0.8) / 0.2) * Math.PI))) * CP.dente;
    peso.position.set(CP.x, y, CP.z);
    corrente.anda(y + 0.52, y + 0.5, EX.y + Math.PI * EX.r1);
    const s = (pesoK / SALA.dentes) * PH.h;
    chapa.position.set(PH.x, PH.h / 2 + s, -0.06);
    corrente2.anda(PH.h + s + 0.03, PH.h + s + 0.02, EX.y + Math.PI * EX.r2);
    eixo.rotation.x = (CP.alto - y) / EX.r1;
    caixaChapa.min.y = s;
    caixaChapa.max.y = PH.h + s;
  };
  const poeTrancas = () => {
    for (const q of trancas) {
      const y = TZ.y + 0.8 + 0.62 * q.k;
      q.m.position.set(TZ.x, y, q.z);
      q.cabo.position.set(TZ.x, y + 0.06, q.z);
      q.cabo.scale.y = q.alto - y - 0.06;
    }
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
      if (boa) vai(aoLado(TR.taca + 0.05).setX(cx(col)), true);
      else {
        // fora da taça dela: se há uma taça ali e ela é maior, bate no aro e pula para a frente; senão (ou se passa pelo aro), vai direto aos cacos
        const outra = BOLAS.find((q) => q.taca === col);
        if (outra && outra.r < b.r) vai(aoLado(TR.taca + Math.sqrt((b.r + 0.03) ** 2 - (outra.r + 0.022) ** 2)).setX(cx(col)), true);
        else vai(aoLado(0.27 + b.r).setX(cx(col)), true);
        const [a, z] = [p, V(cx(col) + 0.12, 0.38 + b.r, -1.8)];
        tr.push({ a, b: z, t0: t, t1: t + 0.42, cai: true, pulo: a.y > 1 ? 0.16 : 0.34 });
        t += 0.42;
      }
      return { trechos: tr, por: por.map((h) => h.id), certa: boa, tocou: -1 };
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
      if (q.pulo) b.m.position.y = q.a.y + (q.b.y - q.a.y) * u * u + q.pulo * 4 * u * (1 - u);
      else if (q.cai) b.m.position.y = q.a.y + (q.b.y - q.a.y) * u * u;
      else if (i > 0 && v.trechos[i - 1].cai) b.m.position.y += 0.05 * Math.abs(Math.sin(Math.min(1, (quedaT - q.t0) / 0.24) * Math.PI)); // (quica uma vez na calha que a pegou)
      b.m.rotation.set(0.5, b.m.rotation.y, b.m.position.x / b.r);
      if (i > 0 && i % 3 === 1 && !q.cai && ctx.here()) ctx.sfx('cap5', `rola${b.tam}${'cgl'[CALHAS.find((c) => c.id === v.por[(i - 1) / 3])!.vao]}`, b.m.position);
      // (o som de cada batida: na chapa, na taça, na sucata)
      const feitos = i < 0 ? v.trechos.length : i;
      while (v.tocou < feitos - 1) {
        const w = v.trechos[++v.tocou];
        if (!w.cai) continue;
        const em = v.por[v.tocou / 3];
        if (em) {
          // (a calha acusa a pancada, tanto mais quanto maior a bola)
          const c = calha(em);
          c.bate = 0;
          c.forca = 0.012 + 0.014 * b.tam;
        } else if (w.pulo) poeira.solta(w.b.clone().add(V(-0.2, 0, 0)), w.b.clone().add(V(0.2, 0, 0)));
        if (!ctx.here()) continue;
        const ultimo = v.tocou === v.trechos.length - 1;
        const onde = em ? (CALHAS.find((c) => c.id === em)!.vao ? 'grade' : 'chapa') : ultimo ? (v.certa ? 'taca' : 'sucata') : w.b.y > 0.9 ? 'aro' : 'sucata';
        ctx.sfx('cap5', onde + b.tam, w.b, w.pulo ? 0.55 : 1);
      }
    });
  };
  // as garras dos bocais: fecham com a bola dentro, abrem um instante antes de ela cair
  const poeGarras = () => {
    for (const b of bolas) for (const q of b.garras) q.g.rotation.z = q.s * 1.35 * b.abre;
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
    for (const b of bolas) b.abre = 0;
    for (const c of calhas) c.bate = 9;
    for (const q of trancas) q.k = 0;
    for (const t of teclas) if (t.ins) t.ins.panels[0].fire = 0;
    poeCalhas();
    poeFrase();
    poePeso();
    poeBolas();
    poeGarras();
    poeTrancas();
  };
  poeInicio();

  // ══ O PAINEL ══ (a lousa-painel do motor, DESIGN.md §184: a câmera recua e mostra a máquina e as teclas juntas; mouse, toque e controle)
  const idDe = (n: string) => CALHAS.find((c) => c.n === n)!.id;
  let emperra = 9; // (há quanto tempo a manivela se recusou a girar)
  const nega = () => {
    emperra = 0;
    ctx.sfx('cap5', 'emperra', V(cxTecla('manivela'), 1, -4.3));
  };
  const cumpre = () => {
    const { s, p, r } = frase;
    if (!s || !p || !r) return nega();
    const nova = manda(ordem, idDe(s), p, idDe(r));
    // (nada mudaria, ou o contrapeso já está no chão: a manivela não gira. Depois da porta aberta, ele não conta mais)
    if (!nova || (!solved && gasto >= SALA.dentes)) return nega();
    mov = { s: idDe(s), t: 0, de: new Map(calhas.map((c) => [c.id, c.y])), teclas: [s, p, r] };
    ordem = nova;
    if (!solved) gasto++;
    ctx.sfx('cap5', 'calhaAnda', V(0, 4, TR.z));
    if (!solved) ctx.sfx('cap5', 'portinhola', V(PH.x, 0.5, 0));
  };
  const cxTecla = (id: string) => (BC.teclas.indexOf(id) - 4) * -BC.passo; // (de que lado soa)
  const toca = (id: string) => {
    if (mov || (puxada && !solved) || ctx.dark() > 0) return;
    if (id === 'manivela') return cumpre();
    ctx.sfx('cap5', frase.s === id || frase.p === id || frase.r === id ? 'teclaSobe' : 'tecla', V(cxTecla(id), 1, -4.3));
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

  // (na varanda, a névoa é a do abismo: o fundo está a 28 m)
  const naVaranda = () => ctx.here() && VARANDA.dentro(ctx.player.pos.x);
  const nevoa = { color: '#0a0812', near: 18, far: 42 };
  // (e o som também: docs/cap5/som.md. Dentro da sala, nada disto muda o dela)
  const varanda = somDaVaranda();
  const quedaDaqui = { som: 'queda' as const, x: 14, y: -8, z: -6, r: 30, v: 0.25, lp: 340 }; // (o abismo, atrás da rocha do leste)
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
    fog: nevoa,
    ambient: { color: 0x746c96, intensity: 1.55 },
    boxes: [...boxes, ...kit.boxes, ...VARANDA.boxes()],
    // A VARANDA até a s6 (c5varanda.ts): o abismo só se desenha com a porta aberta à vista, ou de dentro dela
    dressCorridor: VARANDA.veste,
    vistaSeguinte: naVaranda,
    saidaLarga: 'varanda',
    views: [vistaDoAbismo(VARANDA.porta, () => doorK > 0), vistaDoAbismo(VARANDA.tudo, naVaranda)],
    ambience: {
      size: (x, z) => 0.7 + 0.3 * varanda.k(x, z),
      wind: (x, z) => 0.2 * varanda.k(x, z),
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.05, dripEvery: [9, 24], dripFar: 0.8, windTone: 0.6, verbLP: 6000, nearK: 1.1 },
      fontes: [quedaDaqui, ...varanda.fontes],
      raros: [{ som: 'c5ferro', cada: [40, 95], x: X0 + 1.4, y: 1, z: Z0 + 1.4, r: 40, v: 1.4, quando: () => !mov && (!puxada || solved) && !naVaranda() }], // (o monte do canto da entrada: o mais longe da portinhola)
    },
    surfaceAt: () => 'stone',
    eco: true,
    interactables,
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      if (p.x > X1 + 0.6) return VARANDA.clampDie(p, vel, e, R);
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
    dieFloor: (x, z) => (x > X1 + 0.6 ? VARANDA.dieFloor(x, z) : groundY(x, z)),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      [nevoa.near, nevoa.far] = naVaranda() ? [27, 39.2] : [18, 42];
      if (ctx.here()) {
        const { x, z } = ctx.player.pos;
        varanda.ouve(x, z);
        quedaDaqui.v = 0.25 * varanda.fica(x, z);
      }
      andaLuz5(U, kit, t);
      lev.anda(puxada, dt);
      if (mov) {
        const antes = mov.t;
        mov.t += dt;
        for (const q of teclas) if (q.ins) q.ins.panels[0].fire = mov.teclas.includes(q.id) ? 1 : 0; // (as três palavras acendem enquanto acontece o que dizem)
        const passou = (q: number) => antes < ANDA * q && mov!.t >= ANDA * q;
        if (passou(0.98)) {
          // (a calha assenta: o tranco dela, o das outras, e a ferrugem que cai das duas pontas da travessa)
          for (const c of calhas) if (c.id === mov.s || mov.de.get(c.id) !== c.y) [c.bate, c.forca] = [0, c.id === mov.s ? 0.05 : 0.016];
          const y = calha(mov.s).y - 0.15;
          poeira.solta(V(-m0 + 0.1, y, TR.z + 0.25), V(m0 - 0.1, y, TR.z + 0.25));
        }
        poeCalhas();
        if (passou(0.98) && ctx.here()) ctx.sfx('cap5', 'calhaAssenta', V(0, 4, TR.z));
        if (mov.t >= ANDA + 0.5) {
          for (const q of teclas) if (q.ins) q.ins.panels[0].fire = 0;
          mov = null;
          frase.s = frase.p = frase.r = null; // (a frase fica nos vãos enquanto acontece)
          if (ctx.here()) ctx.sfx('cap5', 'teclaSobe', V(0, 1, -4.3));
          poeFrase();
          poeCalhas();
        }
      }
      // (o que se mexe depois de um tranco)
      let treme = false;
      for (const c of calhas)
        if (c.bate < 1) {
          c.bate += dt;
          treme = true;
        }
      if (treme && !mov) poeCalhas();
      poeira.anda(dt);
      volta.anda(t);
      anel(dt);
      emperra += dt;
      manivela.rotation.z = mov ? -Math.PI * 4 * suave(mov.t / ANDA) : emperra < 0.4 ? -0.2 * Math.sin((emperra / 0.4) * Math.PI) : 0;
      if (pesoK !== gasto) {
        const antes = pesoK;
        pesoK = pesoK < gasto ? Math.min(gasto, pesoK + dt / 1.2) : gasto;
        if (Math.floor(antes + 0.2) < Math.floor(pesoK + 0.2) && ctx.here()) ctx.sfx('cap5', 'dente', V(CP.x, 2, CP.z));
        poePeso();
      }
      for (const q of teclas) {
        const baixa = q.id === frase.s || q.id === frase.p || q.id === frase.r;
        q.g.position.z += ((baixa ? -0.07 : 0) - q.g.position.z) * Math.min(1, dt * 14);
      }
      if (puxada && voos.length && quedaT < fim) {
        const antes = quedaT;
        quedaT += dt;
        if (ctx.here()) bolas.forEach((b, k) => { const g = voos[k].trechos[0].t0 - 0.14; if (antes < g && quedaT >= g) ctx.sfx('cap5', 'garra', b.casa); });
        bolas.forEach((b, k) => (b.abre = suave((quedaT - voos[k].trechos[0].t0 + 0.14) / 0.2)));
        poeGarras();
        poeBolas();
        voos.forEach((v, k) => {
          if (v.certa && quedaT > v.trechos.at(-1)!.t1 && trancas[k].k === 0 && ctx.here()) ctx.sfx('cap5', 'tranca', V(TZ.x, TZ.y, trancas[k].z));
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
      for (const b of bolas) b.abre = 1;
      poeGarras();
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
