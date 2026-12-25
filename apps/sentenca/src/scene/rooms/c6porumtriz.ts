// CAPÍTULO 6 · SALA 2 · POR UM TRIZ (docs/cap6/puzzles.md §3; docs/cap6/planta.md §3; PUZZLES.md; `tools/verify_c6_porumtriz.mjs`).
// O DADO E O PESO. Uma parede de rocha corta a sala. O único vão dela é fechado por uma LÂMINA com frase; em cima da lâmina, um nicho; ao lado, uma torre
// com duas prateleiras (cada uma com a frase PEDRA ACIMA, que a segura) e duas pedras, a pequena embaixo da grande; e uma CALHA que pende para a placa DOIS, ou,
// com peso na placa UM, para cima da lâmina. A PORTA, do outro lado: PLACA UM ABAIXO, PLACA DOIS ABAIXO, PLACA TRÊS ACIMA.
// A CONTA: a placa UM só tem o Peso e a TRÊS só tem o NÃO, os dois postos do lado de cá: não sobra mão para o vão. Ele tem de ficar aberto sozinho.
// A SOLUÇÃO: o eco do Peso na UM; riscar a prateleira de baixo (a pequena corre para cima da lâmina); riscar a lâmina (a pequena cai no vão, e a lâmina
// não volta em cima dela); com o eco fora da UM, riscar a prateleira de cima e a de baixo (a grande cai na DOIS); o Peso na UM e o NÃO na pedra da TRÊS,
// um pelo dado e o outro pelo eco; passar pelo vão; «Tentar abrir».
// O JULGAMENTO: as três placas como a porta diz, agora. Senão, a recusa. Graybox: a arte é do cenógrafo; os textos, do narrador (docs/cap6/textos.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { caixaDentro, pessoaDentro } from '../naoRegra';
import { cai, pesoEm, type Lugar, type Pedras } from '../trizRegra';
import { solido } from './c4kit';
import { stairsX } from './shell';
import { olhaPara } from './c5kit';
import { apagada, caixa, comeca6, frase, lamina, seis, TEMA6, type LaminaDef } from './c6kit';
import { corredor6, emCinza, noQuadro } from './c6arte';
import { caixaS2, calhaS2, cavaletesS2, comecaS2, correnteS2, fechoS2, pedraDaTres, pedraGrande, pedraPequena, prateleira, soPelaPorta, vidaS2 } from './c6porumtrizArte';
import { passosDosEcos } from './c6som';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 28 + x e y = 93 + z (src/scene/planta_cap6.json). y 0 = o chão (-132).
// `rocha`: os sólidos parados [x0, y0, z0, x1, y1, z1]. `grades`: o dado não passa. `vao`: a cela de dentro do vão (o jogador na lâmina).
const SALA = {
  "sala": "Por um Triz",
  "planta": {"nivel": -132, "largura": 16, "comprimento": 18, "teto": 12},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [28, 93], "entrada": {"parede": "S", "x": 1, "y": 2}, "saida": {"parede": "N", "x": -2, "y": 0}},
  "patamar": {"rect": [-0.4, -2.2, 2.4, 0], "y": 2, "degraus": {"xLow": -4.0, "n": 8}},
  "rocha": [
    [-8, 0, -11.5, -3.7, 12, -9],
    [-3.7, 7.6, -11.2, -0.3, 12, -9],
    [-0.3, 0, -11.5, 2.4, 4.2, -9],
    [2.4, 7.6, -11.2, 5.4, 12, -9],
    [5.4, 0, -11.5, 8, 12, -9],
    [-3.7, 4, -11.5, 5.4, 12, -11.2],
    [2.4, 0, -11.5, 5.4, 4, -11.2],
    [1.9, 0, -9, 2.4, 5, -5],
    [2.4, 5, -9, 8, 5.3, -5]
  ],
  "grades": [[2.4, 0, -9.12, 5.4, 7.6, -9], [2.4, 0, -5.1, 6.6, 5, -5], [6.6, 2.3, -5.1, 8, 5, -5], [5.1, 0, -9, 5.2, 5, -7.4]],
  "vao": {"x": [-3.7, -0.3], "z": [-11.5, -9], "alto": 4},
  "laminas": [
    {"id": "L", "eixo": "z", "c": -10.25, "de": -3.7, "ate": -0.3, "alto": 4, "palavras": ["vir", "agora"]},
    {"id": "d1", "eixo": "x", "c": -6.6, "de": -5.6, "ate": -2.53, "alto": 4.6, "vao": 0.2, "palavras": ["todos", "dizer", "verdade", "mem"]},
    {"id": "d2", "eixo": "x", "c": -5.4, "de": -5.6, "ate": -2.53, "alto": 4.6, "vao": 0.2, "palavras": ["eu", "ver", "ele", "mem"]},
    {"id": "d3", "eixo": "z", "c": -2.6, "de": -5.33, "ate": 2.4, "alto": 2.4, "nivel": 1.5, "palavras": ["esperar", "eu"]},
    {"id": "d4", "eixo": "z", "c": -2.6, "de": -8, "ate": -6.67, "alto": 4.6, "tamanho": 0.3, "vao": 0.05, "palavras": ["dizer", "nome", "agora"]},
    {"id": "C1", "eixo": "x", "c": -7.2, "de": -8.6, "ate": -6.2, "alto": 5, "vao": 0.3, "palavras": ["tempo", "ir", "conf"]},
    {"id": "C2", "eixo": "x", "c": 2.6, "de": -17, "ate": -12.8, "alto": 6, "palavras": ["sino", "dizer", "tempo", "conf"]}
  ],
  "prateleiras": [
    {"id": "Q1", "caixa": [-0.3, 6.5, -11.2, 2.4, 7.0, -9], "palavras": ["pedra", "acima"]},
    {"id": "Q2", "caixa": [-0.3, 8.4, -11.2, 2.4, 8.9, -9], "palavras": ["pedra", "acima"]}
  ],
  "pedras": {"s": {"l": 1.1, "peso": 1}, "b": {"l": 2.2, "peso": 2}},
  "lugares": {
    "Q2": {"x": [1.05, 1.05], "y": 8.9}, "Q1": {"x": [1.05, 1.05], "y": 7.0}, "calha": {"x": [1.05, 1.05], "y": 5.5},
    "topo": {"x": [-1.0, -1.55], "y": 4.0}, "vao": {"x": [-1.0, -1.55], "y": 0}, "p2": {"x": [3.9, 3.9], "y": 0.02}
  },
  "zPedra": -10.1,
  "placas": [
    {"id": "p1", "p": [6.7, -7.6], "half": 0.7, "nome": ["placa", "n1"], "rotulo": [7.97, 1.9, -7.4, -1, 0]},
    {"id": "p2", "p": [3.9, -10.1], "half": 1.05, "nome": ["placa", "n2"], "rotulo": [6.35, 2.6, -8.97, 0, 1]},
    {"id": "p3", "p": [3.5, -7.1], "half": 0.85, "nome": ["placa", "n3"], "rotulo": [2.43, 2.3, -7.1, 1, 0], "pedra": 1.3}
  ],
  "porta": [["placa", "n1", "abaixo", "conf"], ["placa", "n2", "abaixo", "conf"], ["placa", "n3", "acima", "conf"]],
  "custo": {"arremesso": 6, "recolher": 2, "eco": 4, "andar": 3, "tentar": 12, "pensar": 900}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
type Quem = 's' | 'b';
const LADO = { s: SALA.pedras.s.l, b: SALA.pedras.b.l };
const ZP = SALA.zPedra;
const G = 16; // (a queda, m/s²)

export function buildC6PorUmTriz(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS2(); // (a pedra e a luz: c6porumtrizArte.ts)
  const M = { rocha: A.rocha, clara: A.degrau };
  kit.slab = kit.stone = A.degrau;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6);
  solido(B, M.rocha, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1 + 0.6);
  solido(B, M.rocha, boxes, [], X0, 0, Z1, X1, PAT.y, Z1 + 0.45); // o pé da parede da entrada
  rects.push([X0, Z1, PAT.x0, Z1 + 0.45, PAT.y], [PAT.x1, Z1, X1, Z1 + 0.45, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS3 = !!planPlace('Boca Fechada'); // i18n-ok (chave da planta: sem a s3, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS3, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  for (const [a, b, c, d, e, f] of SALA.rocha) solido(B, M.rocha, boxes, rects, a, b, c, d, e, f);
  // as grades (vê-se por elas; o dado não passa): a do poço da placa DOIS, e a da alcova das placas UM e TRÊS, com a passagem no canto do leste
  for (const g of SALA.grades) {
    const [a, y0, c, d, , f] = g;
    boxes.push(caixa(g));
    if (y0 < 1.8) rects.push([a, c, d, f]);
  }

  // ══ O PATAMAR (-130) e os degraus, para o oeste ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairsX(kit, { z0: PAT.z0, z1: PAT.z1, xLow: DEG.xLow, xHigh: PAT.x0, yHigh: PAT.y, n: DEG.n }));
  const dp = (PAT.x0 - DEG.xLow) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const xa = DEG.xLow + k * dp;
    rects.push([xa, PAT.z0, xa + dp, PAT.z0 + 0.08, ((k + 1) * PAT.y) / DEG.n]);
  }
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z0, PAT.x1 - 0.14, PAT.z0 + 0.14]]) {
    solido(B, M.clara, boxes, [], x0, PAT.y, z0, x1, PAT.y + 0.7, z1);
    rects.push([x0, z0, x1, z1]);
  }
  B.flush(kit);
  kit.bake();
  caixaS2(kit, A, SALA);
  if (!comS3) fechoS2(kit, A.U, SALA.mundo.saida.x, Z0 - 3.2);
  const ecos = vidaS2(kit);
  // (docs/cap6/som.md: as lâminas, e a parede de rocha dos dois lados do vão)
  passosDosEcos(ctx, ecos, [...SALA.laminas, ...[[-8, -3.7], [-0.3, 8]].map(([de, ate]) => ({ id: '_rocha', eixo: 'z', c: -10.25, de, ate }))]);

  const peca = (m: THREE.Mesh, pai: THREE.Object3D = kit.group) => {
    m.userData.noPlan = true;
    if (m.parent !== pai) pai.add(m);
    kit.surfaces.push(m);
    return m;
  };

  // ══ AS DUAS PEDRAS ══ (as caixas delas andam com elas; a regra da queda: ../trizRegra.js)
  const e: Pedras = { s: 'Q1', b: 'Q2' };
  const pedras = { s: peca(pedraPequena(A, LADO.s)), b: peca(pedraGrande(A, LADO.b, LADO.b, 2)) };
  const caixas: Record<Quem, Box> = { s: caixa([0, 0, 0, 0, 0, 0]), b: caixa([0, 0, 0, 0, 0, 0]) };
  boxes.push(caixas.s, caixas.b);
  const alvoDe = (q: Quem) => {
    const l = SALA.lugares[e[q]];
    const y = q === 'b' && e.s === e.b ? l.y + LADO.s : l.y; // (a grande por cima da pequena)
    return [l.x[q === 's' ? 0 : 1], y + LADO[q] / 2];
  };
  const vel = { s: 0, b: 0 };
  const poeCaixa = (q: Quem) => {
    const p = pedras[q].position;
    const [m, d] = [LADO[q] / 2, q === 's' ? LADO.s / 2 : 1];
    caixas[q].min.set(p.x - m, p.y - m, ZP - d);
    caixas[q].max.set(p.x + m, p.y + m, ZP + d);
  };
  const poeJa = () => {
    for (const q of ['s', 'b'] as const) {
      const [x, y] = alvoDe(q);
      pedras[q].position.set(x, y, ZP);
      vel[q] = 0;
      poeCaixa(q);
    }
  };
  const parada = (q: Quem) => {
    const [x, y] = alvoDe(q);
    return Math.abs(pedras[q].position.x - x) < 1e-3 && Math.abs(pedras[q].position.y - y) < 1e-3;
  };
  const dentroDe = (b: Box) => () => (['s', 'b'] as const).some((q) => caixaDentro([seis(b)], seis(caixas[q])));

  // ══ AS LÂMINAS e AS PRATELEIRAS (a frase é o que as segura na torre) ══
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6200 + i * 20, l.id === 'L' ? () => dentroDe(LBOX)() : undefined, A.U));
  const LBOX = caixa(seis(laminas[0].box));
  boxes.push(...laminas.map((l) => l.box));
  const abrem: { anda(dt: number): void }[] = [];
  const prats = SALA.prateleiras.map((p, i) => {
    const [x0, y0, z0, x1, y1, z1] = p.caixa;
    const [corpo, some] = [new THREE.Group(), new THREE.Group()];
    kit.group.add(corpo, some);
    const pq = prateleira(A, p.caixa, i);
    pq.grupo.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    pq.pedra.position.copy(pq.grupo.position);
    peca(pq.pedra, corpo);
    kit.group.add(pq.grupo); // (a cópia que se abre, e os pontos do que ela era)
    abrem.push(pq);
    const ins = kit.inscribe({ words: p.palavras, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: z1 + 0.012, nx: 0, nz: 1, size: 0.42, age: 0.08, seed: 6300 + i });
    const luz = A.U.daFrase(ins, { forca: 1.7, alcance: 3 });
    for (const q of ins.panels) emCinza(q.mat, 1.5);
    apagada(ins, corpo, some, true);
    some.visible = false;
    const box = caixa(p.caixa);
    boxes.push(box);
    const solidoP = caixa(p.caixa);
    const risc: Riscavel = {
      id: p.id,
      caixa: caixa([x0, y0 - 0.15, z0, x1, y1 + 0.1, z1 + 0.05]),
      alvo: V((x0 + x1) / 2, (y0 + y1) / 2, z1 + 0.03),
      solido: [solidoP],
      semPontos: true,
      ocupado: dentroDe(solidoP),
      corpo: () => [corpo],
      junto: () => [pedras.s, pedras.b, ...calha.children],
      riscar(on) {
        corpo.position.y = on ? -500 : 0;
        some.visible = on;
        pq.risca(on);
        luz.liga(on ? 0 : 1);
        box.min.y = on ? -500 : y0;
        box.max.y = on ? -499.9 : y1;
      },
    };
    return risc;
  });

  // ══ A CALHA: pende para a placa DOIS; com peso na UM, para cima da lâmina ══
  const calha = new THREE.Group();
  calha.position.set(1.05, 5.15, ZP);
  kit.group.add(calha);
  peca(calhaS2(A, calha), calha).userData.noCollide = true;
  cavaletesS2(kit, A, calha.position);
  let inclina = -1; // (-1 = para a DOIS, 1 = para a lâmina)
  let pende = -1; // (o som: para que lado ela já soou)
  const corre = { s: false, b: false }; // (o som: a pedra já corre na calha)

  // ══ AS TRÊS PLACAS, com o nome talhado ao lado (o nome também é uma frase: riscado, a placa não é nem acima nem abaixo) ══
  const [P1, P2, P3] = SALA.placas;
  const D3 = P3.pedra!;
  const naoP3 = () => ctx.nao.riscada('peso3');
  const mk = (p: (typeof SALA.placas)[number], load?: () => boolean) => makePlate(kit, ctx, { x: p.p[0], z: p.p[1], half: p.half, load, quiet: () => true, contact: false, autoAim: p.id === 'p1' });
  const placas = [mk(P1), mk(P2, () => pesoEm(e, 'p2') >= 2 && parada('b')), mk(P3, () => !naoP3())];
  placas[2].force(true);
  boxes.push(...placas.flatMap((p) => p.boxes));
  const pesa3 = pedraDaTres(A, D3);
  const pedra3 = pesa3.grupo;
  pedra3.position.set(P3.p[0], D3 / 2, P3.p[1]);
  kit.group.add(pedra3);
  peca(pesa3.pedra, pedra3);
  abrem.push(pesa3);
  const caixa3 = caixa([P3.p[0] - D3 / 2, 0, P3.p[1] - D3 / 2, P3.p[0] + D3 / 2, D3 + 0.07, P3.p[1] + D3 / 2]);
  boxes.push(caixa3);
  rects.push([caixa3.min.x, caixa3.min.z, caixa3.max.x, caixa3.max.z]);
  const nomes = SALA.placas.map((p, i) => {
    const [x, y, z, nx, nz] = p.rotulo;
    const ins = kit.inscribe({ words: p.nome, x, y, z, nx, nz, size: 0.36, age: 0.08, seed: 6320 + i });
    return frase(kit, p.nome[1], ins, { luz: A.U.daFrase(ins, { forca: 2.5, alcance: 3.8 }) });
  });
  // a corrente da placa UM até o eixo da calha: sobe na parede do leste, corre por baixo do teto da alcova e entra na torre
  correnteS2(kit, A);

  // ══ A PORTA: três frases CONFIRMADAS (o dado quica) ══
  const linhas = SALA.porta.map((w, i) => {
    const ins = kit.inscribe({ words: w, x: SALA.mundo.saida.x, y: 4.75 - i * 0.6, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.46, age: 0.05, seed: 6340 + i });
    return frase(kit, `porta${i}`, ins, { confirmado: true, luz: i === 1 ? A.U.daFrase(ins, { forca: 3.0, alcance: 5.5 }) : undefined }); // i18n-ok (um id)
  });
  for (const l of linhas) for (const m of l.corpo!()) m.traverse((q) => (q as THREE.Mesh).isMesh && emCinza((q as THREE.Mesh).material as THREE.Material, 1.5));

  const RISC: Riscavel[] = [
    ...laminas.flatMap((l) => (l.risc ? [l.risc] : [])),
    ...prats,
    ...nomes,
    ...linhas,
    { id: 'peso3', caixa: caixa3, alvo: V(P3.p[0], 0.75, P3.p[1]), corpo: () => [pedra3], riscar: (on) => pesa3.risca(on), semPontos: true },
  ];

  // ══ A LUZ (sem fogo: docs/cap6/arte.md, a escrita é a luz) ══
  // (as de verdade são para o dado, a mão, as placas e as letras; a da pedra é a conta de c6arte.ts)
  for (const [x, y, z, k] of [[-2, 5.6, -5.4, 12], [4.6, 3.6, -6.9, 9], [1.2, 9.6, -7, 8], [-2.2, 4.6, -14.8, 11], [-6.4, 3.6, -1.4, 6], [3.9, 3.2, -9.9, 5]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;

  // (de fora, pela porta do norte, só se desenha o que se pode ver: c6porumtrizArte.ts)
  const mexe = new Set<THREE.Object3D>([pedras.s, pedras.b, calha, pedra3, ...laminas[0].risc!.corpo!()]);
  const pelaPorta = soPelaPorta(kit, SALA, (o) => mexe.has(o) || o.name === 'ecoRalo');

  let solved = false;
  let doorK = 0;
  const VAO: [number, number, number, number, number, number] = [SALA.vao.x[0], 0, ZP - 1.2, SALA.vao.x[1], 2, ZP + 1.2];
  const p1abaixo = () => placas[0].down && !ctx.nao.naoE('n1');
  const aceita = () => p1abaixo() && placas[1].down && !ctx.nao.naoE('n2') && !placas[2].down && !ctx.nao.naoE('n3');
  const estado = () => ({ s: e.s, b: e.b, resolvida: solved });
  const groundY = (x: number, z: number) => {
    if (z < PAT.z0 || x > PAT.x1 || x < DEG.xLow) return 0;
    return x >= PAT.x0 ? PAT.y : Math.min(PAT.y, (Math.max(1, Math.ceil((x - DEG.xLow) / dp - 1e-6)) * PAT.y) / DEG.n);
  };
  const poeInicio = () => {
    e.s = 'Q1';
    e.b = 'Q2';
    poeJa();
    placas[0].force(false);
    placas[1].force(false);
    placas[2].force(true);
    pende = -1;
    corre.s = corre.b = false;
  };
  poeInicio();
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6triz = () => ({ ...estado(), placas: placas.map((p) => p.down), quietas: parada('s') && parada('b'), aceita: aceita(), porta: doorK, SALA });

  // uma pedra anda até o lugar dela: cai com o peso, corre na calha
  const anda = (q: Quem, dt: number) => {
    const p = pedras[q].position;
    const [x, y] = alvoDe(q);
    if (parada(q)) return;
    const lado = Math.abs(p.x - x) > 1e-3;
    if (lado) {
      if (!corre[q]) ctx.sfx('cap6', `${q}_corre`, V(x, y, ZP));
      corre[q] = true;
      // (na calha: de lado, e para baixo no mesmo passo)
      const passo = Math.min(Math.abs(p.x - x), 3.4 * dt);
      const u = passo / Math.abs(p.x - x);
      p.x += Math.sign(x - p.x) * passo;
      if (e[q] === 'topo') p.y += (y - p.y) * u;
      else if (p.y > SALA.lugares.topo.y + LADO[q] / 2) p.y += (SALA.lugares.topo.y + LADO[q] / 2 - p.y) * u;
      vel[q] = 0;
      if (Math.abs(p.x - x) < 1e-3) {
        p.x = x;
        corre[q] = false;
        if (e[q] === 'topo') ctx.sfx('cap6', `${q}_topo`, V(x, y, ZP));
      }
    } else {
      vel[q] += G * dt;
      p.y = Math.max(y, p.y - vel[q] * dt);
      if (p.y === y) {
        if (vel[q] > 1.5) {
          ctx.sfx('cap6', `${q}_${e[q]}`, V(x, y, ZP)); // (docs/cap6/som.md)
          if (q === 'b' && vel[q] > 5) ctx.shake(0.02, 0.25);
        }
        vel[q] = 0;
      }
    }
    poeCaixa(q);
  };

  return {
    chapter: 6,
    name: 'Por um Triz', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Cotovelos colados no corpo.', 'Elbows in.', 'Codos pegados al cuerpo.'), // (narrador, docs/cap6/textos.md §2.1)
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    // (a s3 só se desenha pela porta aberta)
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z0], [SALA.mundo.saida.x + 1, Z0]]),
    dressCorridor: corredor6(),
    start: V(SALA.mundo.entrada.x, PAT.y, Z1 - 0.9),
    startYaw: 0, // (de frente para o norte: a parede, o vão, a torre)
    fog: { color: '#0a0a0c', near: 18, far: 42 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.55, quarto: { windTone: 0.1, caverna: 0 } }, // (docs/cap6/som.md: aqui só soam os passos dos ecos)
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 14, chega: (_p, face) => face === 6 }, // (as prateleiras se miram do chão)
    interactables: [
      {
        pos: V(SALA.mundo.saida.x, 1.3, Z0),
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 0, -1),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (aceita()) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [
      ...rects,
      ...laminas.flatMap((l) => l.rects()),
      ...(['s', 'b'] as const).filter((q) => e[q] === 'vao' && caixas[q].min.y < 1.75).map((q) => [caixas[q].min.x, caixas[q].min.z, caixas[q].max.x, caixas[q].max.z] as Rect),
      ...kit.rects,
      ...door.rects(doorK > 0.9),
      ...entrance.rects(),
    ],
    clampDie(p, v, k, R) {
      const bb = (axis: 'x' | 'y' | 'z', at: number, sgn: 1 | -1) => {
        p[axis] = at;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * k;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => placas[0].holds(),
    update(dt, t) {
      kit.tick(dt, t);
      A.U.anda(kit);
      pelaPorta(ctx.aim().o, ctx.here());
      for (const l of laminas) l.anda(dt);
      for (const q of abrem) q.anda(dt);
      for (const q of ecos) q.anda(dt, t, ctx.here() && ctx.dark() <= 0);
      placas.forEach((p) => p.update(dt));
      pedra3.position.y = 0.07 * (1 - placas[2].k) + D3 / 2;
      const quer = p1abaixo() ? 1 : -1;
      if (quer !== pende) {
        pende = quer;
        ctx.sfx('cap6', 'calha', calha.position);
      }
      inclina += Math.sign(quer - inclina) * Math.min(Math.abs(quer - inclina), dt * 3.2);
      calha.rotation.z = 0.36 * inclina;
      if (parada('s') && parada('b')) {
        // (a de cima da lâmina não cai em cima de quem está no vão)
        const gente = pessoaDentro([VAO], ctx.player.pos.clone().setY(ctx.feetY()).toArray(), 0.3, 1.75);
        const n = cai(e, { Q1: ctx.nao.naoE('Q1'), Q2: ctx.nao.naoE('Q2'), L: ctx.nao.naoE('L') && !gente }, inclina > 0 ? 'topo' : 'p2');
        e.s = n.s as Lugar;
        e.b = n.b as Lugar;
      }
      anda('s', dt);
      anda('b', dt);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
      if (e.s === 'vao' && parada('s') && !ctx.nao.naoE('L')) ctx.nao.espera('L'); // (um jogo carregado: a pedra já está no vão, e a lâmina espera por ela)
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      poeInicio();
    },
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    skip() {
      e.s = 'vao';
      e.b = 'p2';
      poeJa();
      placas[1].force(true);
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
