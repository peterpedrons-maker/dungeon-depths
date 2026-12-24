// CAPÍTULO 5 · SALA 12 · PARAPEITO, na tela «Lugar na Janela» (docs/cap5/puzzles.md §12; docs/cap5/planta.md; PUZZLES.md; tools/verify_c5_parapeito.mjs).
// O LUGAR: uma sala e, atrás do arco do norte, uma galeria rasa na rocha do abismo: a janela larga, a boca do tobogã (fechada) e uma escada que sobe a um púlpito,
// com uma fresta que dobra no escuro. Da janela vê-se a parede do oeste, com quatro braseiros e quatro bifurcações. A parede do sul é a que está debaixo da janela.
// A REGRA (parapeitoRegra.js): o dado desce sozinho; em cada bifurcação a que chega, gasta a palavra seguinte da fila, ACIMA ou ABAIXO.
// 1. A CALHA PEQUENA, na parede da sala: duas palavras, duas bifurcações, tudo à vista. O braseiro aceso abre o arco.
// 2. A LOUSA DE ONZE, na parede do sul: as palavras da descida grande. Com as onze escritas, a portinhola do púlpito se abre.
// O JULGAMENTO: quando o dado para lá embaixo, sempre à mesma hora. Quatro acesos: a boca do tobogã se abre. Um só: o vão pequeno, com a folha p43. Outra coisa: a Casa recusa.
// A SOLUÇÃO: ACIMA ABAIXO ACIMA ACIMA ABAIXO ACIMA ABAIXO (o sul, visto da beira, na s4) ABAIXO ACIMA ABAIXO ACIMA (o oeste, visto dali).
// O que ele escreveu fica escrito quando ele sai da sala; só o erro o apaga.
import * as THREE from 'three';
import { AB, bloco, BOCAS, bocaGeo, folhaGeo, fundoY, juntaPedras, type Boca } from '../abismo';
import { makeBrazier } from '../brazier';
import { buildEntrance, entryFrame, Kit } from '../kit';
import { makeInscription } from '../inscription';
import { ST } from '../arch';
import { Batch } from '../peso';
import { ABISMO, descida, ENSAIO, NOS_ENSAIO, onde, T_AGUA, T_JULGA, T_PARTIDA, trilha, veredito, type Ponto, type Trilha } from '../parapeitoRegra';
import { flameFrames } from '../textures';
import { solido } from './c4kit';
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { segura } from './c5bemenceradoArte';
import { casaQuente } from './c5quemvemlaArte';
import { arteParapeito, LAMPADAS12, beiraDeLonge, chaoDaGaleria, escadaDaGaleria, gotasDaJanela, pedraDaGaleria, pulpitoDaGaleria, rastroDeBrasa, tampaDaBoca, voltaDeDentro, pintaParapeito } from './c5parapeitoArte';
import { dadoNoAbismo, FOGOS_S12, LONGE_DA_BOCA } from './c5abismo';
import type { Box, Ctx, Painel, Rect, Room } from '../types';
import { HER_PAGES } from '../../story/herpages';
import { diary, diaryStore } from '../../story/diary';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 65,5 + x e y = 122 + z. y 0 = o chão (-117). A GALERIA vai nas coordenadas do ABISMO
// (as de abismo.ts): local = abismo + `do_abismo`.
const SALA = {
  "sala": "Parapeito",
  "planta": {"nivel": -117, "largura": 17, "comprimento": 12, "teto": 8},
  "caixa": {"X0": -8.5, "X1": 8.5, "Z0": -12, "Z1": 0},
  "mundo": {"origem": [65.5, 122.0], "nota": "x do mundo = 65,5 + x; y do mundo = 122 + z", "entrada": {"parede": "E", "z": -10.0, "de": "a s11; entra-se a -116, num patamar 1 m acima do chão"}, "saida": {"parede": "N", "x": -5.5, "para": "a s13, pela boca do tobogã"}},
  "do_abismo": [-13.5, -11, -16],
  "patamar": {"rect": [5.2, -12.0, 8.5, -8.0], "y": 1.0, "n": 5, "passo": 0.34, "z0": -11.3},
  "arco": {"x": -5.5, "w": 1.9, "h": 2.7},
  "galeria": {"x0": -1.6, "x1": 9.8, "z0": 0.5, "z1": 3.55, "teto": 16.6, "teto_oeste": 19.2, "ate": 3.4, "limite": 0.55},
  "escada": {"z0": 2.35, "xBaixo": 6.4, "xAlto": -0.1, "n": 26},
  "pulpito": {"x1": 0.9, "y": 16.6, "fresta": [-0.12, 16.95]},
  "vao": {"z": 1.42, "w": 0.7, "y": 11.55, "h": 0.8, "folha": "p43"},
  "lousa": {"n": 11, "x": -1.0, "y": 1.45, "passo": 0.56},
  "lousinha": {"n": 2, "x": 7.2, "y": 2.55, "passo": 0.56},
  "vergas": {
    "arco": ["acender", "n1", "brasa", "seguir", "abrir", "conf"],
    "boca": ["acender", "n4", "brasa", "seguir", "abrir", "conf"],
    "vao": ["acender", "n1", "brasa", "seguir", "abrir", "conf"]
  },
  "ensaio": ["acima", "abaixo"],
  "resposta": ["acima", "abaixo", "acima", "acima", "abaixo", "acima", "abaixo", "abaixo", "acima", "abaixo", "acima"],
  "segredo": ["acima", "abaixo", "acima", "acima", "abaixo", "acima", "abaixo", "acima", "acima", "abaixo", "acima"],
  "custo": {"abrir": 1.5, "palavra": 1.0, "passo": 4.2, "soltar": 1.5, "recusa": 3.1, "pensar": 600}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const [AX, AY, AZ] = SALA.do_abismo;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y, n: SALA.patamar.n, passo: SALA.patamar.passo, zc: SALA.patamar.z0 };
const ARCO = SALA.arco;
const GAL = SALA.galeria;
const ESC = SALA.escada;
const PUL = SALA.pulpito;
const VAO = SALA.vao;
const CHAO = AB.PARAPEITO;
type Palavra = 'acima' | 'abaixo' | null;

export function buildC5Parapeito(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.4 });
  const ROCHA = casaQuente(segura(rocha5(U, { brilho: 1.2 }), 0.3), U, LAMPADAS12);
  const LISA = casaQuente(segura(rocha5(U, { claro: 1.4, brilho: 1.0, sulcos: 0 }), 0.3), U, LAMPADAS12);
  const PEDRA = segura(rocha5(U, { claro: 0.66, brilho: 0.4, sulcos: 0 }), 0.12);
  const FUNDA = new THREE.MeshLambertMaterial({ color: 0x1a1724 });
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x5d5866, emissive: 0x0c0b10 });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  FOGOS_S12.on.fill(false);
  FOGOS_S12.quieto = true;

  // ══ A CASCA ══
  kit.add(pisoCom(SALA.caixa, [], casaQuente(chao5(U, SALA.caixa, { paradas: [], faixas: [], larg: 0.9, seed: 6201, pinta: pintaParapeito([[3.4, -9.7, -5.5, -11.6, 1.5, 1.2], [2.6, -9.4, -1, -1.4, 1.3, 1], [-5.4, -11, -1.6, -1.6, 1.3, 1], [-3.6, -1.35, 1.6, -1.35, 1, 0.9]]) }), U, LAMPADAS12)));
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  teto.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
  kit.add(teto);
  const [a0, a1] = [ARCO.x - ARCO.w / 2, ARCO.x + ARCO.w / 2];
  const zN = GAL.z1 + AZ; // (a face de dentro da galeria: a parede do norte tem 45 cm)
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, zN, a0, H, Z0);
  solido(B, ROCHA, boxes, rects, a1, 0, zN, X1 + 0.6, H, Z0);
  solido(B, ROCHA, boxes, [], a0, ARCO.h, zN, a1, H, Z0);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0, X0, H, Z1); // o oeste
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  solido(B, ROCHA, boxes, [], X1, 0, Z0, X1 + 0.45, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X1, PAT.z1, X1 + 0.45, Z1, PAT.y]);

  // ══ O PATAMAR E OS DEGRAUS ══ (para o oeste)
  solido(B, LISA, boxes, [], PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const sobe = PAT.y / PAT.n;
  const degX = (k: number) => PAT.x0 - k * PAT.passo;
  for (let k = 1; k < PAT.n; k++) solido(B, LISA, boxes, [], degX(k), 0, PAT.zc, degX(k - 1), PAT.y - k * sobe, PAT.z1);
  rects.push([PAT.x0, PAT.z1 - 0.08, PAT.x1, PAT.z1, PAT.y]); // (de baixo não se entra na pedra; de cima, desce-se)
  for (let k = 1; k < PAT.n; k++) rects.push([degX(k), PAT.z1 - 0.08, degX(k - 1), PAT.z1, PAT.y - k * sobe]);

  // ══ A GALERIA ══ na pedra e na luz do abismo: a geometria vai nas coordenadas dele; a malha é que se desloca
  const G = (x: number, y: number, z: number) => V(x + AX, y + AY, z + AZ); // (do abismo para a sala)
  const X = V(1, 0, 0);
  const Y = V(0, 1, 0);
  const Z = V(0, 0, 1);
  const NEG = (v: THREE.Vector3) => v.clone().negate();
  const topo = GAL.teto_oeste;
  const dentro = (b: Boca): Boca => ({ ...b, c: b.c.clone().setZ(GAL.z0), n: [0, 1], prof: 0.45, aro: 0.32 });
  const furos = [dentro(BOCAS.s12), dentro(BOCAS.s13)];
  const arco: Boca = { c: V(ARCO.x - AX, CHAO, GAL.z1), n: [0, -1], w: ARCO.w, h: ARCO.h, prof: 0.45, aro: 0.3 };
  const alto = PUL.y - CHAO;
  const degG = (k: number) => ESC.xBaixo - (k * (ESC.xBaixo - ESC.xAlto)) / ESC.n;
  const caixaG = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, k: number, solida = true) => {
    if (solida) boxes.push({ min: G(x0, y0, z0), max: G(x1, y1, z1) });
    return bloco(x0, x1, y0, y1, z0, z1, k, 1.2);
  };
  const ABIS = pedraDaGaleria();
  const naGaleria = (gs: THREE.BufferGeometry[]) => {
    const m = new THREE.Mesh(juntaPedras(gs.map((g) => (g.index ? g.toNonIndexed() : g))), ABIS);
    m.position.set(AX, AY, AZ);
    m.userData.noShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const [v0, v1] = [VAO.z - VAO.w / 2, VAO.z + VAO.w / 2];
  // (o avesso do aro do arco fica dentro da parede: da sala não se vê)
  const bocaArco = bocaGeo(arco, true);
  {
    const p = bocaArco.attributes.position;
    for (let k = 0; k < p.count; k++) p.setZ(k, Math.min(p.getZ(k), GAL.z1 + 0.42));
  }
  for (const [x0, y0, x1, y1] of [[a0 - 0.32, 0, a0 + 0.03, ARCO.h], [a1 - 0.03, 0, a1 + 0.32, ARCO.h], [a0, ARCO.h - 0.12, a1, ARCO.h + 0.3]])
    boxes.push({ min: V(x0, y0, zN - 0.27), max: V(x1, y1, Z0) });
  // (a volta do arco, em fatias: a curva é a de `meiaLargura`, abismo.ts)
  for (let k = 0; k < 10; k++) {
    const pe = ARCO.h * 0.42;
    const y = (u: number) => pe + (ARCO.h - pe) * u;
    const m = (ARCO.w / 2) * Math.sqrt(1 - ((k + 0.95) / 10) ** 2) - 0.1;
    for (const [x0, x1] of [[a0, ARCO.x - m], [ARCO.x + m, a1]]) boxes.push({ min: V(x0, y(k / 10), zN - 0.27), max: V(x1, y((k + 1) / 10), Z0) });
  }
  boxes.push({ min: V(ARCO.x + 0.56, 1.88, zN - 0.04), max: V(a1, 2.25, zN + 0.06) }); // (o recorte da folha da parede passa um dedo para dentro da volta)
  const gal = naGaleria([
    chaoDaGaleria(GAL.x0 - 0.3, GAL.x1 + 0.3, CHAO - 0.4, CHAO, -0.35, GAL.z1 + 0.45, 5.4, arco.c.x, ESC.xBaixo),
    folhaGeo({ o: V(GAL.x0 - 0.2, CHAO - 0.1, GAL.z0), u: X, v: Y, lu: GAL.x1 - GAL.x0 + 0.4, lv: topo - CHAO + 0.2, cell: 0.35, amp: 0, furos: furos.map((b) => (b.janela ? { ...b, w: b.w + 0.3, h: b.h + 0.3, c: b.c.clone().setY(b.c.y - 0.15) } : b)), k: 0.5 }), // (o recorte da janela, um palmo maior que a volta: os quadrados da malha não aparecem no vão)
    folhaGeo({ o: V(GAL.x1 + 0.2, CHAO - 0.1, GAL.z1), u: NEG(X), v: Y, lu: GAL.x1 - GAL.x0 + 0.4, lv: topo - CHAO + 0.2, cell: 0.35, amp: 0, furos: [arco], k: 0.72 }),
    folhaGeo({ o: V(GAL.x0, CHAO - 0.1, GAL.z1 + 0.1), u: NEG(Z), v: Y, lu: GAL.z1 - GAL.z0 + 0.2, lv: topo - CHAO + 0.2, cell: 0.7, amp: 0.1, seed: 42, k: 0.75 }),
    folhaGeo({ o: V(GAL.x1, CHAO - 0.1, GAL.z0 - 0.1), u: Z, v: Y, lu: GAL.z1 - GAL.z0 + 0.2, lv: topo - CHAO + 0.2, cell: 0.7, amp: 0.1, seed: 43, k: 0.75 }),
    folhaGeo({ o: V(GAL.ate - 0.05, GAL.teto, GAL.z0 - 0.1), u: X, v: Z, lu: GAL.x1 - GAL.ate + 0.3, lv: GAL.z1 - GAL.z0 + 0.3, cell: 0.7, amp: 0.1, seed: 44, k: 0.55 }),
    folhaGeo({ o: V(GAL.x0 - 0.2, topo, GAL.z0 - 0.1), u: X, v: Z, lu: GAL.ate - GAL.x0 + 0.3, lv: GAL.z1 - GAL.z0 + 0.3, cell: 0.7, amp: 0.1, seed: 45, k: 0.55 }),
    folhaGeo({ o: V(GAL.ate, GAL.teto - 0.1, GAL.z0 - 0.1), u: Z, v: Y, lu: GAL.z1 - GAL.z0 + 0.2, lv: topo - GAL.teto + 0.2, cell: 0.7, amp: 0, k: 0.6 }),
    ...furos.map((b) => voltaDeDentro(b, b.c.x === BOCAS.s12.c.x ? [-99, 6.55] : b.c.x === BOCAS.s13.c.x ? [6.2, 99] : [-99, 99])),
    bocaArco,
    // a escada, com o corrimão de pedra, e a massa do púlpito (com o vão pequeno na face do leste)
    // (as caixas são degrau por degrau, com 40 cm de corrimão: o desenho é o de `escadaDaGaleria`)
    ...escadaDaGaleria({ xBaixo: ESC.xBaixo, xAlto: ESC.xAlto, n: ESC.n, z0: ESC.z0, z1: GAL.z1, chao: CHAO, alto }),
    caixaG(GAL.x0, ESC.xAlto, CHAO, PUL.y, ESC.z0, GAL.z1, 1.15),
    caixaG(GAL.x0, PUL.x1 - 0.6, CHAO, PUL.y, GAL.z0, ESC.z0, 1.15),
    caixaG(PUL.x1 - 0.6, PUL.x1, CHAO, VAO.y, GAL.z0, ESC.z0, 1.0),
    caixaG(PUL.x1 - 0.6, PUL.x1, VAO.y + VAO.h, PUL.y, GAL.z0, ESC.z0, 1.0),
    caixaG(PUL.x1 - 0.6, PUL.x1, VAO.y, VAO.y + VAO.h, GAL.z0, v0, 1.0),
    caixaG(PUL.x1 - 0.6, PUL.x1, VAO.y, VAO.y + VAO.h, v1, ESC.z0, 1.0),
    caixaG(PUL.x1 - 0.14, PUL.x1, PUL.y, PUL.y + 0.55, GAL.z0, ESC.z0 + 0.1, 1.05),
    caixaG(ESC.xAlto, PUL.x1, PUL.y, PUL.y + 0.55, ESC.z0 - 0.02, ESC.z0 + 0.12, 1.05),
    ...pulpitoDaGaleria({ x0: GAL.x0, x1: PUL.x1, xAlto: ESC.xAlto, y: PUL.y, z0: GAL.z0, z1: ESC.z0, fresta: [PUL.fresta[0], PUL.fresta[1]] }),
  ]);
  kit.add(gal);
  for (let k = 1; k < ESC.n; k++) {
    const y = CHAO + (alto * k) / ESC.n;
    boxes.push({ min: G(degG(k), CHAO, ESC.z0), max: G(degG(k - 1), y, GAL.z1) }, { min: G(degG(k), y, ESC.z0 - 0.04), max: G(degG(k - 1), y + 0.5, ESC.z0 + 0.14) });
  }
  boxes.push({ min: G(PUL.fresta[0] - 0.4, PUL.y, GAL.z0), max: G(PUL.fresta[0] + 0.4, PUL.fresta[1] - 0.1, GAL.z0 + 0.46) });
  boxes.push({ min: G(GAL.x0 - 0.3, CHAO - 0.4, -0.35), max: G(GAL.x1 + 0.3, CHAO, GAL.z1 + 0.45) });
  // (até onde se anda: a 85 cm da face da rocha, docs/cap5/puzzles.md §12.8)
  const gx = (x: number) => x + AX;
  const gz = (z: number) => z + AZ;
  // (a boca do tobogã é uma passagem de verdade quando a pedra dela subiu: aí o meio desta borda se abre, `portaDaBoca`)
  const [bx0, bx1] = [gx(BOCAS.s13.c.x - 0.86), gx(BOCAS.s13.c.x + 0.86)];
  rects.push([gx(GAL.x0) - 1, gz(-1), bx0, gz(GAL.limite)], [bx1, gz(-1), gx(GAL.x1) + 1, gz(GAL.limite)]);
  const portaDaBoca: Rect = [bx0, gz(-1), bx1, gz(GAL.limite)];
  rects.push([gx(GAL.x0) - 1, gz(0), gx(GAL.x0), gz(GAL.z1) + 0.4], [gx(GAL.x1), gz(0), gx(GAL.x1) + 1, gz(GAL.z1) + 0.4]);
  rects.push([gx(GAL.x0) - 1, gz(GAL.z1), X0, gz(GAL.z1) + 0.5]);
  rects.push([gx(GAL.x0), gz(GAL.z0), gx(PUL.x1), gz(ESC.z0), alto - 0.3]); // o púlpito, de baixo
  rects.push([gx(PUL.x1) - 0.14, gz(GAL.z0), gx(PUL.x1), gz(ESC.z0)]); // a guarda do púlpito
  rects.push([gx(ESC.xAlto), gz(ESC.z0) - 0.02, gx(ESC.xBaixo) - 0.25, gz(ESC.z0) + 0.12]); // o corrimão

  const groundY = (x: number, z: number) => {
    if (z < Z0) {
      const [xa, za] = [x - AX, z - AZ];
      if (za > GAL.z1) return 0; // (o vão do arco)
      if (za >= ESC.z0) return xa <= ESC.xAlto ? alto : xa >= ESC.xBaixo ? 0 : (alto * Math.min(ESC.n, Math.floor(((ESC.xBaixo - xa) / (ESC.xBaixo - ESC.xAlto)) * ESC.n) + 1)) / ESC.n;
      return xa < PUL.x1 ? alto : 0;
    }
    if (z > PAT.z1) return 0;
    if (x >= PAT.x0) return PAT.y;
    if (z < PAT.zc) return 0;
    const k = Math.floor((PAT.x0 - x) / PAT.passo) + 1;
    return k < PAT.n ? PAT.y - k * sobe : 0;
  };

  // ══ O ARCO ══ as barras (pelas quais já se vê a janela) e o que ele pede
  const barras = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, ARCO.h, 6), FERRO);
    m.position.set(a0 + 0.2 + i * 0.3, ARCO.h / 2, Z0 - 0.2);
    m.userData.noCollide = true;
    barras.add(m);
  }
  for (const y of [0.5, 1.75]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ARCO.w, 0.07, 0.035), FERRO);
    m.position.set(ARCO.x, y, Z0 - 0.2);
    m.userData.noCollide = true;
    barras.add(m);
  }
  kit.group.add(barras);
  const barrasBox: Box = { min: V(a0, 0, Z0 - 0.26), max: V(a1, ARCO.h, Z0 - 0.14) };
  boxes.push(barrasBox);
  kit.inscribe({ words: SALA.vergas.arco, x: ARCO.x, y: 3.35, z: Z0 + 0.012, nx: 0, nz: 1, size: 0.4, age: 0.1, seed: 6210 });
  // ══ A BOCA DO TOBOGÃ ══ (a s13) fechada com a pedra rente à face de dentro, até a sala se resolver
  const b13 = BOCAS.s13;
  const tampa = naGaleria(tampaDaBoca(b13.c.x, CHAO));
  kit.group.add(tampa);
  kit.surfaces.push(tampa);
  kit.inscribe({ words: SALA.vergas.boca, x: gx(8.05), y: 4.05, z: gz(GAL.z0) + 0.012, nx: 0, nz: 1, size: 0.38, age: 0.1, seed: 6211 });
  // ══ O VÃO PEQUENO (o segredo: a folha p43) ══ no pé do púlpito
  const laje = naGaleria([bloco(PUL.x1 - 0.12, PUL.x1 - 0.02, VAO.y, VAO.y + VAO.h, v0, v1, 1.6)]);
  kit.group.add(laje);
  const lajeBox: Box = { min: G(PUL.x1 - 0.12, VAO.y, v0), max: G(PUL.x1 - 0.02, VAO.y + VAO.h, v1) };
  boxes.push(lajeBox);
  kit.inscribe({ words: SALA.vergas.vao, x: gx(PUL.x1) + 0.012, y: VAO.y + VAO.h + 0.42 + AY, z: gz(VAO.z), nx: 1, nz: 0, size: 0.18, age: 0.3, seed: 6212 });
  const pg = HER_PAGES.find((p) => p.id === VAO.folha);
  let tomada = (diaryStore.get().pages ?? []).includes(VAO.folha);
  const folha = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.006, 0.19), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }));
  folha.position.copy(G(PUL.x1 - 0.34, VAO.y + 0.01, VAO.z));
  folha.rotation.y = 0.25;
  folha.userData.noCollide = folha.userData.noPlan = true;
  kit.group.add(folha);

  // ══ A CALHA PEQUENA ══ na parede do norte: tudo à vista
  for (const [a, b] of ENSAIO.calhas) {
    const [p, q] = [V(...NOS_ENSAIO[a]), V(...NOS_ENSAIO[b])];
    // (o desenho é o de `calhaPequena`, em c5parapeitoArte.ts)
    for (let k = 0; k < 6; k++) {
      const [c, d] = [p.clone().lerp(q, k / 6), p.clone().lerp(q, (k + 1) / 6)];
      boxes.push({ min: V(Math.min(c.x, d.x) - 0.04, Math.min(c.y, d.y) - 0.24, Z0), max: V(Math.max(c.x, d.x) + 0.04, Math.max(c.y, d.y) - 0.04, Z0 + 0.5) });
    }
  }
  rects.push([-0.7, Z0, 5.9, Z0 + 0.55]);
  const nLuz = kit.emitters.length;
  const bz = makeBrazier(kit, ctx, -0.35, Z0 + 0.42, false, 0.62);
  for (const e of kit.emitters.slice(nLuz)) e.range = 6; // (sem sombra, a luz dele passaria pela parede para a galeria)
  boxes.push({ min: V(-0.6, 0, Z0 + 0.17), max: V(-0.1, 0.72, Z0 + 0.67) });

  // ══ AS LOUSAS ══ uma casa por palavra: vazia, ACIMA, ABAIXO. Cada toque passa à seguinte
  let escreveu = -1e9;
  const lousa = (o: { n: number; x: number; y: number; passo: number }, z: number, nz: 1 | -1, seed: number, pode: () => boolean) => {
    const w = o.n * o.passo + 0.24;
    B.stone(w, 0.86, 0.12, PEDRA, o.x, o.y, z + nz * 0.06);
    boxes.push({ min: V(o.x - w / 2, o.y - 0.43, Math.min(z, z + nz * 0.12)), max: V(o.x + w / 2, o.y + 0.43, Math.max(z, z + nz * 0.12)) });
    rects.push([o.x - w / 2, Math.min(z, z + nz * 0.12), o.x + w / 2, Math.max(z, z + nz * 0.12)]);
    const estado: Palavra[] = Array(o.n).fill(null);
    const zf = z + nz * 0.125;
    const casas = estado.map((_, i) => {
      const x = o.x + nz * (i - (o.n - 1) / 2) * o.passo; // (da esquerda para a direita de quem a olha)
      const fundo = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.62), FUNDA);
      fundo.position.set(x, o.y, zf);
      fundo.rotation.y = nz > 0 ? 0 : Math.PI;
      fundo.userData.noCollide = true;
      kit.group.add(fundo);
      const pals = (['acima', 'abaixo'] as const).map((p, j) => {
        const g = new THREE.Group();
        kit.group.add(g);
        // (fora de `kit.inscriptions`: é ele quem escreve; não é frase da Casa para o caderno copiar)
        makeInscription(g, { words: [p], x, y: o.y, z: zf + nz * 0.012, nx: 0, nz, size: 0.5, age: 0.1, seed: seed + i * 2 + j, chalk: true }, []);
        g.traverse((q) => (q.userData.noCollide = q.userData.noPlan = true));
        return { p, g };
      });
      return { x, fundo, pals };
    });
    const mostra = () => casas.forEach((c, i) => c.pals.forEach((q) => (q.g.visible = estado[i] === q.p)));
    mostra();
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }));
    hit.position.set(o.x, o.y, zf + nz * 0.04);
    hit.rotation.y = nz > 0 ? 0 : Math.PI;
    hit.userData.aimOnly = hit.userData.noCollide = hit.userData.noPlan = true;
    hit.visible = false;
    const alvos = casas.map((c) => ({ p: V(c.x, o.y, zf), n: V(0, 0, nz), obj: c.fundo }));
    const painel: Painel = {
      center: (out) => out.set(o.x, o.y, zf),
      normal: V(0, 0, nz),
      span: 0.55,
      largura: o.n > 4 ? w / 2 - 0.2 : w / 2 + 0.15, // (a fila de onze enche a tela: no celular, ~45 px por casa)
      pick: 0.45,
      alvos: () => alvos,
      ativo: () => ctx.here() && pode(),
      toque(i) {
        if (!pode()) return;
        estado[i] = estado[i] === 'acima' ? 'abaixo' : 'acima';
        mostra();
        escreveu = performance.now();
        ctx.sfx('cap5', 'lousa', V(casas[i].x, o.y, zf));
      },
      rotulo: T('Tocar a lousa', 'Touch the board', 'Tocar la pizarra'),
      dica: { pc: T('Clique numa casa', 'Click a cell', 'Haz clic en una casilla'), toque: T('Toque numa casa', 'Tap a cell', 'Toca una casilla') },
    };
    hit.userData.painel = painel;
    kit.group.add(hit);
    kit.surfaces.push(hit);
    return {
      estado,
      cheia: () => estado.every((p) => !!p),
      poe(ps: Palavra[] | null) {
        for (let i = 0; i < o.n; i++) estado[i] = ps ? ps[i] : null;
        mostra();
      },
    };
  };
  const perto = (p: THREE.Vector3, m: number) => 1 / (1 + (Math.hypot(p.x - ctx.player.pos.x, p.y - ctx.feetY() - 1.6, p.z - ctx.player.pos.z) / m) ** 1.6); // (o som de longe chega mais baixo)
  const parado = () => !desce && !recusou && ctx.dark() <= 0;
  const grande = lousa(SALA.lousa, Z1, -1, 6220, () => parado());
  const pequena = lousa(SALA.lousinha, Z0, 1, 6260, () => parado() && !ensaiou);
  // as portinholas: a pedra que tapa a saída do dado enquanto falta palavra
  const portinhola = (p: THREE.Vector3, eixo: 'x' | 'z', w: number, h: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(eixo === 'x' ? 0.08 : w, h, eixo === 'x' ? w : 0.08), PEDRA);
    m.userData.noCollide = m.userData.noPlan = true;
    kit.group.add(m);
    let k = 0;
    let era: boolean | null = null;
    return {
      anda(aberta: boolean, dt: number) {
        if (era !== null && era !== aberta && ctx.here() && ctx.dark() <= 0.02) ctx.sfx('cap5', aberta ? 'fresta' : 'frestaFecha', p, 0.3 + 0.7 * perto(p, 5));
        era = aberta;
        k = Math.min(1, Math.max(0, k + (aberta ? dt : -dt) / 0.4));
        m.position.copy(p).add(V(0, k * h * 0.92, 0));
      },
      aberta: () => k > 0.8,
    };
  };
  const [fx, fy] = PUL.fresta;
  const T0 = V(...NOS_ENSAIO.T0);
  const portaP = portinhola(V(T0.x - 0.42, T0.y + 0.04, T0.z), 'x', 0.4, 0.36);
  const portaG = portinhola(G(fx, fy + 0.12, GAL.z0 + 0.05), 'z', 0.56, 0.6);
  const furo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.56), FUNDA);
  furo.position.copy(G(fx, fy + 0.12, GAL.z0 + 0.008));
  furo.userData.noCollide = true;
  kit.group.add(furo);

  // ══ A LUZ ══
  kit.torch(ARCO.x, 2.75, Z1 - 0.06, 0, -1, 0.4, 0xff9a3c, 17); // (longe da galeria: a luz não faz sombra, e passaria pela parede)
  kit.torch(3.5, 2.75, Z1 - 0.06, 0, -1, 2.1, 0xff9a3c, 17);
  kit.torch(X1 - 0.06, 3.6, -5.2, -1, 0, 1.3, 0xff9a3c, 18);
  // (o claro que entra pela janela: cai na parede de dentro, no chão e no pé da escada; a parede da janela, essa, fica em silhueta)
  kit.light(gx(3.7), 13.7 + AY, gz(0.95), 0xaeb4dc, 9).range = 7;
  const lustre = arteParapeito(kit, U, B, {
    caixa: SALA.caixa, H, arco: ARCO,
    lousas: [{ ...SALA.lousa, w: SALA.lousa.n * SALA.lousa.passo + 0.24, z: Z1, nz: -1 }, { ...SALA.lousinha, w: SALA.lousinha.n * SALA.lousinha.passo + 0.24, z: Z0, nz: 1 }],
    calha: { x0: -0.62, x1: 6.05, y0: 0.2, y1: 2.72 },
    G,
    janela: { x0: BOCAS.s12.c.x - BOCAS.s12.w / 2, x1: BOCAS.s12.c.x + BOCAS.s12.w / 2, y: BOCAS.s12.c.y, z: GAL.z0 },
  }, { rocha: ROCHA, clara: LISA, escura: PEDRA }, boxes, rects);
  const brasas = rastroDeBrasa(kit);
  const beira = beiraDeLonge(kit, G);
  const gotas = gotasDaJanela(kit, [[2.3, 1], [4.1, 0], [5.35, 0.6]].map(([x, q]) => { const g = G(x, 15.72 + 0.1 * q, -0.24 - 0.06 * q); return { x: g.x, y: g.y, z: g.z, ate: AY }; }));
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.8, alto: 2.1 }), ROCHA));
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let ensaiou = false;
  let solved = false;
  let recusou = false; // (entre o erro e o escuro)
  let vaoAberto = tomada;
  let [arcoK, bocaK, vaoK] = [0, 0, tomada ? 1 : 0];
  type Desce = { peq: boolean; tr: Trilha; pts: Ponto[]; t: number; solto: boolean; fogo: boolean; acesos: number; i: number; fim: number };
  let desce: Desce | null = null;
  let semDado = 0; // há quanto tempo ninguém pergunta onde está o dado: ele voltou para a mão (o jogador saiu da sala)
  const naMao = V(0, 0, 0);
  const rola = new THREE.Quaternion();
  const eixo = V(0, 0, 0);
  const antes = V(0, 0, 0);
  // (o dado longe, no escuro: a chama que ele leva é o que se acompanha da janela)
  const FOGO = flameFrames();
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: FOGO[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  brilho.scale.set(0.75, 1.1, 1);
  brilho.userData.noCollide = brilho.userData.noPlan = true;
  brilho.visible = false;
  kit.group.add(brilho);

  const pontos = (peq: boolean, tr: Trilha): Ponto[] => {
    if (!peq) return descida(tr).map(([t, p, id]) => [t, [p[0] + AX, p[1] + AY + 0.1, p[2] + AZ], id]);
    let t = 0;
    const out: Ponto[] = [];
    tr.via.forEach((id, i) => {
      const p = NOS_ENSAIO[id];
      if (i) t += V(...p).distanceTo(V(...NOS_ENSAIO[tr.via[i - 1]])) / 1.7;
      out.push([t, [p[0], p[1] + 0.08, p[2]], id]);
    });
    if (tr.partida) {
      const [x, , z] = NOS_ENSAIO[tr.fim];
      out.push([t + 0.45, [x - 0.4, 0.2, z + 0.35], 'chao'], [t + 0.8, [x - 0.8, 0.2, z + 0.7]]);
    }
    return out;
  };
  const solta = (peq: boolean) => {
    const L = peq ? pequena : grande;
    if (!parado() || !L.cheia()) return;
    const tr = trilha(peq ? ENSAIO : ABISMO, L.estado);
    const pts = pontos(peq, tr);
    const fogo = ctx.mao() === 3;
    const face = ctx.faceQ(ctx.mao());
    const pousa = peq ? T0.clone().add(V(0, 0.08, 0)) : G(fx, fy + 0.1, GAL.z0 + 0.24);
    naMao.copy(pousa);
    antes.copy(pousa);
    rola.copy(face);
    const d: Desce = { peq, tr, pts, t: 0, solto: false, fogo, acesos: 0, i: 0, fim: peq ? pts[pts.length - 1][0] + 0.9 : T_JULGA };
    const foi = ctx.emprestaDado(
      (o) => {
        semDado = 0;
        o.p.copy(naMao);
        o.q.copy(rola);
        o.s = peq || naMao.z > gz(0.1) ? 0.42 : 0.7; // (longe, um pouco maior: é o que se acompanha da janela)
      },
      () => {
        d.solto = true;
        ctx.sfx('cap5', peq ? 'largaP' : 'larga', naMao);
      },
    );
    if (!foi) return;
    desce = d;
    semDado = 0;
    if (!peq) {
      FOGOS_S12.quieto = true;
      FOGOS_S12.on.fill(false); // (os de antes se apagam: a descida se julga pelo que ELA acende)
    }
  };
  // ══ O SOM DA DESCIDA ══ (docs/cap5/som.md) até a hora da ponta partida (T_PARTIDA) ele soa SEMPRE do mesmo lugar, venha por onde vier, sem nenhuma bifurcação: o ouvido não diz qual
  // palavra errou, nem quantas são de cá. Da parede que se vê em diante, soa de onde está
  const OUVE = pontos(false, trilha(ABISMO, SALA.resposta as Palavra[]));
  const CAIU = G(-9.6, -0.4, -1);
  const ouvido = V(0, 0, 0);
  const soaRolando = (d: Desce) => {
    if (!ctx.here()) return;
    if (d.peq) {
      if (d.t < d.pts[d.tr.via.length - 1][0]) ctx.sfx('cap5', 'calha', naMao, perto(naMao, 5));
      return;
    }
    if (d.t < (d.tr.partida ? T_PARTIDA : d.pts[d.pts.length - 1][0])) {
      const [x, y, z] = d.t < T_PARTIDA ? onde(OUVE, d.t) : naMao.toArray();
      ouvido.set(x, y, z);
      const atras = Math.max(0, 1 - d.t / 1.6); // (some pela fresta: dali em diante há rocha no meio)
      ctx.sfx('cap5', 'calha', ouvido, (0.22 + 0.78 * atras) * perto(ouvido, 3.5));
      ctx.sfx('cap5', 'calhaL', ouvido, (1 - atras) * (0.3 + 0.7 * perto(ouvido, 13)));
    }
    if (d.acesos) ctx.sfx('cap5', 'ressoa', undefined, 0.25 * Math.min(4, d.acesos));
  };
  const fogosDeFora = () => {
    FOGOS_S12.quieto = true;
    FOGOS_S12.on.fill(solved);
  };
  const devolve = () => {
    desce = null;
    ctx.emprestaDado(null);
  };
  const julga = (d: Desce) => {
    const v = d.peq ? (d.acesos ? 'ensaio' : 'recusa') : veredito(d.acesos);
    if (v === 'recusa') {
      desce = null;
      recusou = true;
      ctx.recusa(); // (o dado fica lá até o escuro)
      return;
    }
    devolve();
    if (v === 'ensaio') {
      ensaiou = true;
      ctx.sfx('door');
    } else if (v === 'quatro') {
      if (!solved) {
        ctx.sfx('door');
        ctx.sfx('cap5', 'boca', G(b13.c.x, CHAO + 1.5, GAL.z0));
      }
      solved = true;
    } else {
      if (!vaoAberto) ctx.sfx('cap5', 'vaozinho', G(PUL.x1, VAO.y, VAO.z));
      vaoAberto = true;
      if (solved) grande.poe(SALA.resposta as Palavra[]); // (a lousa volta à descida que abriu a boca: a gema da s13 conta as palavras dela)
      fogosDeFora();
    }
  };
  const poeInicio = () => {
    if (desce || recusou) devolve();
    recusou = false;
    if (!ensaiou) {
      pequena.poe(null);
      bz.light(false, true);
    }
    grande.poe(null);
    fogosDeFora();
  };
  const estado = () => ({ palavras: [...grande.estado], fogos: solved ? [false, false, false, false] : [...FOGOS_S12.on], descendo: !!desce });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5parapeito = () => ({
      ...estado(),
      pequena: [...pequena.estado],
      acesos: [...FOGOS_S12.on],
      ensaiou,
      resolvida: solved,
      vao: vaoK,
      arco: arcoK,
      boca: bocaK,
      tomada,
      t: desce ? +(desce as Desce).t.toFixed(2) : null,
      via: desce ? (desce as Desce).tr.via : null,
      dado: naMao.toArray().map((v) => +v.toFixed(2)),
      SALA,
    });

  const QUEDA = { som: 'queda' as const, x: AX, y: AY, z: AZ - 21, r: 60, v: 0.2, lp: 380 };
  const [jx0, jx1] = [BOCAS.s12.c.x - BOCAS.s12.w / 2, BOCAS.s12.c.x + BOCAS.s12.w / 2];
  const naJanela = (x: number, y: number) => x > jx0 && x < jx1 && y > BOCAS.s12.c.y && y < BOCAS.s12.c.y + BOCAS.s12.h;
  const naBoca = (x: number, y: number) => bocaK > 0.9 && Math.abs(x - b13.c.x) < b13.w / 2 && y > CHAO && y < CHAO + b13.h;

  return {
    chapter: 5,
    name: 'Parapeito', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('O abismo, de frente.', 'The abyss, head-on.', 'El abismo, de frente.'), // (narrador, docs/cap5/textos.md)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: { x: ARCO.x, z: Z0, dx: 0, dz: -1 },
    entry: entrance.entry,
    // (a passagem até o abismo é a galeria e a boca, que já são da sala: o motor guarda só o caminho, sem a pedra genérica do corredor)
    dressCorridor: () => ({ bare: true, plain: true, build() {} }),
    vistaSeguinte: () => !LONGE_DA_BOCA.v, // (quem já desceu não vê esta sala: c5abismo.ts)
    views: [{ room: 'O Abismo', box: [gx(jx0), BOCAS.s12.c.y + AY, gz(0) - 0.2, gx(b13.c.x + 1.3), BOCAS.s12.c.y + BOCAS.s12.h + AY, gz(GAL.z0)], quando: () => !LONGE_DA_BOCA.v && (ctx.player.pos.z < Z0 + 0.4 || ctx.player.pos.x < 4) }], // i18n-ok (chave da planta)
    start: V(X1 - 1.0, PAT.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2,
    fog: { color: '#0a0814', near: 21, far: 39.2 },
    ambient: { color: 0x6e6890, intensity: 1.5 },
    boxes: [...boxes, ...kit.boxes],
    surfaceAt: () => 'stone',
    // (docs/cap5/som.md) na sala, o abismo é só um grave atrás da pedra; na galeria ele se abre, e na janela o ar sobe. Enquanto o dado desce, nada solto soa
    ambience: {
      size: 0.8,
      wind: (_x, z) => (z < Z0 ? 0.04 + 0.2 * Math.max(0, 1 - (z - gz(0)) / 4) : 0.02),
      silencio: () => !!desce,
      fontes: [QUEDA, { som: 'sopro', x: gx(jx0), y: 1.6, z: gz(0), ate: [gx(jx1), 1.6, gz(0)], r: 5.5, v: 0.8 }],
    },
    interactables: [
      {
        pos: V(T0.x + 0.1, T0.y + 0.05, T0.z + 0.1),
        r: 1.7,
        label: T('Soltar o dado', 'Let go of the die', 'Soltar el dado'),
        enabled: () => !ensaiou && parado() && ctx.have().die && portaP.aberta() && ctx.feetY() > 0.6 && performance.now() - escreveu > 250,
        use: () => solta(true),
      },
      {
        pos: G(fx, fy + 0.1, GAL.z0 + 0.3),
        r: 1.9,
        label: T('Soltar o dado', 'Let go of the die', 'Soltar el dado'),
        enabled: () => parado() && ctx.have().die && portaG.aberta() && ctx.feetY() > alto - 0.4,
        use: () => solta(false),
      },
      {
        pos: G(PUL.x1 - 0.2, VAO.y + 0.2, VAO.z),
        r: 1.7,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !tomada && vaoK > 0.7 && ctx.feetY() < 0.5,
        use: () => {
          tomada = true;
          folha.visible = false;
          diary.addPage(VAO.folha);
          ctx.sfx('gem');
        },
      },
    ],
    rects: () => [...rects, ...(bocaK > 0.9 ? [] : [portaDaBoca]), ...kit.rects, ...entrance.rects(), ...(arcoK > 0.85 ? [] : [[a0, Z0 - 0.45, a1, Z0] as Rect])],
    clampDie(p, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.z < Z0 - 0.1) {
        // a galeria e, pela janela, o abismo (nas coordenadas dele)
        p.set(p.x - AX, p.y - AY, p.z - AZ);
        const vaza = naJanela(p.x, p.y) || naBoca(p.x, p.y);
        if (p.z < 0) dadoNoAbismo(p, v, e, R);
        else {
          if (p.x < GAL.x0 + R) bb('x', GAL.x0 + R, 1);
          else if (p.x > GAL.x1 - R) bb('x', GAL.x1 - R, -1);
          if (p.z < GAL.z0 + R && !vaza) bb('z', GAL.z0 + R, 1);
          const th = p.x < GAL.ate ? topo : GAL.teto;
          if (p.y > th - R) bb('y', th - R, -1);
          const noArco = Math.abs(p.x - arco.c.x) < ARCO.w / 2 && p.y < CHAO + ARCO.h;
          if (p.z > GAL.z1 - R && !noArco) bb('z', GAL.z1 - R, -1);
        }
        p.set(p.x + AX, p.y + AY, p.z + AZ);
        return;
      }
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      const noArco = arcoK > 0.85 && p.x > a0 && p.x < a1 && p.y < ARCO.h;
      if (p.z < Z0 + R && !noArco) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => {
      if (z < gz(0)) return fundoY(x - AX, z - AZ) + AY;
      if (z < gz(GAL.z0) && x - AX > jx0 && x - AX < jx1) return BOCAS.s12.c.y + AY; // (o peitoril)
      return groundY(x, z);
    },
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      bz.update(t);
      const naGal = ctx.player.pos.z < Z0;
      [QUEDA.v, QUEDA.lp] = naGal ? [0.55, 1100] : [0.14, 380];
      portaP.anda(ensaiou || pequena.cheia(), dt);
      portaG.anda(grande.cheia(), dt);
      if (desce) {
        const d: Desce = desce;
        semDado += dt;
        if (semDado > 0.6) {
          // (ele saiu da sala com o dado na calha: o dado voltou, e a descida que não se julgou apaga o que se escreveu, como o erro)
          desce = null;
          poeInicio();
        } else if (d.solto) {
          d.t += dt;
          const q = onde(d.pts, d.t);
          naMao.set(q[0], q[1], q[2]);
          const passo = naMao.distanceTo(antes);
          if (passo > 1e-4) {
            eixo.set(naMao.z - antes.z, 0, antes.x - naMao.x).normalize();
            if (eixo.lengthSq() > 0.5) rola.premultiply(new THREE.Quaternion().setFromAxisAngle(eixo, passo / 0.24));
            antes.copy(naMao);
          }
          while (d.i < d.pts.length && d.pts[d.i][0] <= d.t) {
            const id = d.pts[d.i++][2];
            if (!id) continue;
            if (id === 'agua') ctx.sfx('cap5', 'dadoAgua', CAIU, 0.9);
            else if (id === 'chao') ctx.sfx('cap5', 'tomba', naMao, 0.8);
            else if (id === 'FIM') ctx.sfx('cap5', 'paraL', naMao);
            else if (d.peq && id === ENSAIO.braseiros[0]) ctx.sfx('cap5', 'paraP', naMao);
            else if ((d.peq ? ENSAIO : ABISMO).calhas.filter((c) => c[0] === id).length > 1 && (d.peq || d.t > T_PARTIDA)) ctx.sfx('cap5', d.peq ? 'no' : 'noL', naMao);
            if (id === 'agua' || id === 'chao') continue;
            if (d.fogo && d.peq && id === ENSAIO.braseiros[0]) {
              d.acesos++;
              bz.light(true);
            } else if (d.fogo && !d.peq && ABISMO.braseiros.includes(id)) {
              d.acesos++;
              ctx.sfx('cap5', `pega${Math.min(4, d.acesos)}`, naMao); // (longe: não é o fogo de um braseiro ao lado)
              FOGOS_S12.on[ABISMO.braseiros.indexOf(id)] = true;
            }
          }
          soaRolando(d);
          if (d.t >= d.fim) julga(d);
        }
      }
      // (com o Fogo para fora; na água ela se apaga)
      brilho.visible = !!desce && !desce.peq && desce.solto && desce.fogo && naMao.z < gz(0.1) && !(desce.tr.partida && desce.t > T_AGUA);
      if (brilho.visible) {
        brilho.position.copy(naMao);
        brilho.position.y += 0.42;
        brilho.material.map = FOGO[Math.floor(t * 9) % FOGO.length];
      }
      // (a luz e as brasas dele só na parede do oeste, a que daqui se vê: do sul, nada chega à janela)
      brasas.anda(brilho.visible && naMao.z < gz(-3.4) ? naMao : null, dt);
      lustre.anda(t);
      const olha = ctx.here() && ctx.player.pos.z < Z0 + 0.4;
      gotas(dt, olha);
      beira(t, olha);
      if (ensaiou && arcoK < 1) arcoK = Math.min(1, arcoK + dt / 1.4);
      if (solved && bocaK < 1) bocaK = Math.min(1, bocaK + dt / 2.2);
      if (vaoAberto && vaoK < 1) vaoK = Math.min(1, vaoK + dt / 1.2);
      poePedras();
    },
    reset: poeInicio,
    recomecar: poeInicio,
    estado,
    // (salvamento) a sala de trás volta resolvida: o arco e a boca abertos, a resposta escrita, os quatro braseiros acesos lá fora
    skip() {
      ensaiou = solved = true;
      arcoK = bocaK = 1;
      pequena.poe(SALA.ensaio as Palavra[]);
      grande.poe(SALA.resposta as Palavra[]);
      bz.light(true, true);
      fogosDeFora();
      poePedras();
    },
    isSolved: () => solved,
    dispose() {},
  };

  function poePedras() {
    barras.position.y = arcoK * (ARCO.h - 0.15);
    barrasBox.min.y = arcoK * ARCO.h;
    barrasBox.max.y = arcoK * ARCO.h + ARCO.h;
    tampa.position.y = AY + bocaK * 3.2;
    laje.position.y = AY - vaoK * (VAO.h + 0.02);
    lajeBox.min.y = VAO.y + AY - vaoK * VAO.h;
    lajeBox.max.y = lajeBox.min.y + VAO.h;
    folha.visible = !tomada && !!pg;
  }
}
