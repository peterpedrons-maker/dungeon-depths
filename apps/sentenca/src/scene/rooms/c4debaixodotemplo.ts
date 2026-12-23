// CAPÍTULO 4 · SALA 13 · DEBAIXO DO TEMPLO (docs/cap4/puzzles.md §13; docs/cap4/planta.md §4, §7 e §8; PUZZLES.md Sala 74;
// `tools/verify_c4_debaixodotemplo.mjs`). MÁQUINA (TROCA + PESO + ECO): A VIGA NUM PÉ SÓ. Publicada em 23/12.
// O LUGAR: as fundações do templo. Entra-se 2 m acima do chão, num banco de cantaria em L que corre ao lado de uma VIGA de pedra de 17 m, pousada em
// dois tambores de coluna: um no meio, outro na ponta oeste, e este está dentro da única passagem do muro que leva ao vestíbulo e à saída. Em cima
// da viga, seis colares redondos (dois ocupados por tambores finos); embaixo, quatro ganchos, e num deles um FARDO: três tambores grossos amarrados.
// A REGRA (src/scene/viga.js, a MESMA do verificador): peso vezes distância até o meio. Com os dois apoios, a viga fica enquanto não pender para o
// leste; só com o do meio, fica se os dois lados puxam igual. Os apoios e os pesos são as mesmas pedras (o mesmo colar): o tambor grosso pesa dois,
// o fino um, o dado de Peso e o eco dele dois cada, o fardo seis.
// O JULGAMENTO é da própria viga: a cada troca e a cada vez que o dado ou o eco entra ou sai dela, ela fica ou cai. Caiu: ela geme e treme (não se
// vê para que lado), o escuro, tudo de volta (`ctx.recusa({ entrada: true })`). De pé sem o apoio da ponta: dois ferros saem do muro e a prendem.
// A SOLUÇÃO (PUZZLES.md Sala 74): a grossa da passagem vai para o meio (e a fina do meio para a passagem); as duas finas do leste para -2 e -1; o
// dado de Peso em -5, recolhido com DE NOVO (o eco fica); o fardo para +2; e, por último, a fina da passagem para +1: 10 + 2 + 1 = 12 + 1.
// O FURO (o 4º da face 6, o B): no vestíbulo do oeste, atrás do muro (a luz não chega à viga). A ARTE (cenógrafo): `rooms/c4subsoloArte.ts`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { blocoGeo, c4Mats, caixaM, colarRedondo, malhaTeto, manchaFria, pilastra, solido, tetoRocha } from './c4kit';
import { amarrasFardo, arteSubsolo, ganchoViga, poQueCai, tamborCanelado } from './c4subsoloArte'; // (a arte: o lugar, e o acabamento das peças)
import { lanternaMalha } from './c4obraparada';
import { fineDust, lightShaft } from '../fx';
import { holeRim } from '../skyhole';
import { planPlace } from '../plan';
import { vigaRegra } from '../viga';
import type { Box, Casa, Ctx, Rect, Room, Socket } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §13.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 25,95 + x e
// y = -35 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-96 no mundo); a entrada (leste) fica 2 m acima, no banco.
const SALA = {
  "sala": "Debaixo do Templo",
  "planta": {"nivel": -96, "largura": 24.1, "comprimento": 11, "teto": 8},
  "caixa": {"X0": -12.05, "X1": 12.05, "Z0": -11, "Z1": 0},
  "mundo": {"origem": [25.95, -35.0], "nota": "x do mundo = 25,95 + x; y do mundo = -35 + z (planta_cap4.py: a sala 13 em x 13,9 a 38, y -46 a -35)", "entrada": {"parede": "E", "z": -6.0, "de": "a s12 (a porta oeste do Arquivo); entra-se a -94, 2 m acima do chão: o banco das fundações"}, "saida": {"parede": "W", "z": -7.0, "para": "a s14 (o vestíbulo do oeste, no chão, -96); sem folha que julgue: o que tranca é a passagem do muro"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "furo": {"mundo": [15.5, -38.5], "p": [-10.45, -3.5], "r": 0.42, "mancha": 1.5, "letra": "B"},
  "banco": {"y": 2.0, "leste": [10.6, -7.3, 12.05, 0.0], "sul": [-6.0, -2.8, 12.05, 0.0], "escada": {"x0": 10.6, "x1": 12.05, "z0": -10.2, "z1": -7.3, "n": 10}, "nota": "o banco das fundações, em L, 2 m acima do chão: da entrada, para o sul e para o oeste, ao lado da viga; os degraus descem para o norte, até o chão"},
  "muro": {"x0": -6.8, "x1": -6.0, "vao": [-5.5, -4.1], "h": 3.1, "o_que_e": "o muro que separa o vestíbulo do oeste; a única passagem é o vão em que a ponta da viga pousa, e o apoio da ponta está no meio dele"},
  "viga": {"z": -4.8, "x0": -7.0, "x1": 10.1, "y0": 2.0, "y1": 2.5, "larg": 1.2, "meio": 2.3, "casa": 1.45, "nota": "a régua: um corte na face da viga a cada casa (1,45 m), contado do meio"},
  "tambores": {"alto": 2.0, "G": 0.42, "P": 0.29, "nota": "a grossa pesa como duas finas; as duas têm a mesma altura (a altura do vão embaixo da viga)"},
  "pesos": {"G": 2, "P": 1, "dado": 2, "FD": 6},
  "casas": [
    {"id": "F1", "colar": "redondo", "apoio": "ponta", "p": [-6.4, 0.0], "o_que_e": "o apoio da ponta oeste, no meio da passagem do muro"},
    {"id": "F0", "colar": "redondo", "apoio": "meio", "p": [2.3, 0.0], "o_que_e": "o apoio do meio"},
    {"id": "A5", "colar": "redondo", "d": -5, "p": [-4.95, 2.5], "o_que_e": "em cima da viga"},
    {"id": "A2", "colar": "redondo", "d": -2, "p": [-0.6, 2.5], "o_que_e": "em cima da viga"},
    {"id": "A1", "colar": "redondo", "d": -1, "p": [0.85, 2.5], "o_que_e": "em cima da viga"},
    {"id": "B1", "colar": "redondo", "d": 1, "p": [3.75, 2.5], "o_que_e": "em cima da viga"},
    {"id": "B4", "colar": "redondo", "d": 4, "p": [8.1, 2.5], "o_que_e": "em cima da viga"},
    {"id": "B5", "colar": "redondo", "d": 5, "p": [9.55, 2.5], "o_que_e": "em cima da viga"},
    {"id": "G5", "colar": "argola", "d": -5, "p": [-4.95, 2.0], "o_que_e": "um gancho embaixo da viga"},
    {"id": "G4", "colar": "argola", "d": -4, "p": [-3.5, 2.0], "o_que_e": "um gancho embaixo da viga"},
    {"id": "H2", "colar": "argola", "d": 2, "p": [5.2, 2.0], "o_que_e": "um gancho embaixo da viga"},
    {"id": "H3", "colar": "argola", "d": 3, "p": [6.65, 2.0], "o_que_e": "um gancho embaixo da viga"}
  ],
  "inicio": {"F1": "G1", "F0": "P1", "B4": "P2", "B5": "P3", "G5": "FD"},
  "fardo": {"n": 3, "o_que_e": "três das grossas, deitadas e amarradas num fardo, com uma argola: pesa 6"},
  "romana": {"p": [9.2, 2.0, -0.55], "o_que_e": "a romana do pedreiro, no banco, encostada à parede: uma vara com cortes iguais num cutelo, uma pedrinha grossa a 1 corte de um lado e uma fina a 2 do outro, parada no meio (a mesma lei, em miniatura; nada se mexe)"},
  "julgamento": "a cada troca, a cada vez que o dado de Peso ou o eco dele entra ou sai de cima da viga: a viga fica ou cai. Caiu: um gemido, a viga treme (nunca pende para um lado: não se vê qual), ctx.recusa({ entrada: true }). A ponta sem apoio e a viga de pé: dois ferros saem do muro e prendem a viga para sempre; a passagem está livre",
  "custo": {"toque": 4, "dado": 5, "eco": 4, "andar": 3, "queda": 9, "pensar": 22}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const R = vigaRegra(SALA);
const VG = SALA.viga;
const YT = VG.y1; // o alto da viga (onde pousam os tambores)
const HT = SALA.tambores.alto;
const BY = SALA.banco.y;
const [LX0, LZ0, LX1, LZ1] = SALA.banco.leste;
const [SX0, SZ0, SX1, SZ1] = SALA.banco.sul;
const DG = SALA.banco.escada;
const dg = (DG.z1 - DG.z0) / DG.n;
const MU = SALA.muro;
const [FX, FZ] = SALA.furo.p;
const FURO_R = SALA.furo.r;
const FRIO = 0xc8ead8;
const raioDe = (t: string) => (t[0] === 'G' ? SALA.tambores.G : SALA.tambores.P);
// (salvamento) como a viga fica resolvida: os tambores da solução; sem o eco, quem segura são os ferros do muro
const RESOLVIDA: Record<string, string> = { F0: 'G1', A2: 'P2', A1: 'P3', B1: 'P1', H2: 'FD' };

export function buildC4DebaixoDoTemplo(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rock, boxes, [], X1, 0, Z0 - 0.6, X1 + 0.6, BY, Z1 + 0.6); // o pé da parede leste, abaixo da entrada
  rects.push([X1, Z0, X1 + 0.6, Z1, BY - 0.01]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: BY, h: H - BY, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS14 = !!planPlace('Verde'); // i18n-ok (chave da planta: sem a s14, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS14, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  door.setOpen(1); // (o que tranca a sala é a passagem do muro; a porta do vestíbulo fica aberta)

  // O MURO do vestíbulo, com a passagem (o vão em que a ponta da viga pousa)
  solido(B, M.dressed, boxes, rects, MU.x0, 0, Z0, MU.x1, H, MU.vao[0]);
  solido(B, M.dressed, boxes, rects, MU.x0, 0, MU.vao[1], MU.x1, H, Z1);
  solido(B, M.dressed, boxes, [], MU.x0, MU.h, MU.vao[0], MU.x1, H, MU.vao[1]);
  // (as ombreiras e a verga da passagem, dos dois lados)
  for (const [x, s] of [[MU.x1, 1], [MU.x0, -1]] as const) {
    for (const z of [MU.vao[0] - 0.16, MU.vao[1] + 0.16]) {
      B.stone(0.1, MU.h + 0.32, 0.32, M.collar, x + s * 0.05, (MU.h + 0.32) / 2, z);
      boxes.push({ min: V(Math.min(x, x + s * 0.1), 0, z - 0.16), max: V(Math.max(x, x + s * 0.1), MU.h + 0.32, z + 0.16) });
      rects.push([Math.min(x, x + s * 0.1), z - 0.16, Math.max(x, x + s * 0.1), z + 0.16]);
    }
    B.stone(0.1, 0.32, MU.vao[1] - MU.vao[0], M.collar, x + s * 0.05, MU.h + 0.16, (MU.vao[0] + MU.vao[1]) / 2);
    boxes.push({ min: V(Math.min(x, x + s * 0.1), MU.h, MU.vao[0]), max: V(Math.max(x, x + s * 0.1), MU.h + 0.32, MU.vao[1]) });
  }

  // ══ O BANCO DAS FUNDAÇÕES (+2, em L), a mureta baixa da beira e os degraus que descem para o norte ══
  solido(B, M.dressed, boxes, rects, LX0, 0, LZ0, LX1, BY, LZ1);
  solido(B, M.dressed, boxes, rects, SX0, 0, SZ0, LX0, BY, SZ1);
  kit.add(floorPlane(LX0, LX1, LZ0, LZ1, BY + 0.004, M.slabs, 2 * ST));
  kit.add(floorPlane(SX0, LX0, SZ0, SZ1, BY + 0.004, M.slabs, 2 * ST));
  const mureta = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.42, z1 - z0, M.collar, (x0 + x1) / 2, BY + 0.21, (z0 + z1) / 2);
    boxes.push({ min: V(x0, BY, z0), max: V(x1, BY + 0.42, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  mureta(SX0, SZ0, LX0 + 0.2, SZ0 + 0.2);
  mureta(LX0, LZ0, LX0 + 0.2, SZ0);
  for (let k = 0; k < DG.n; k++) {
    const za = DG.z0 + k * dg;
    const top = ((k + 1) * BY) / DG.n;
    B.stone(DG.x1 - DG.x0, top, dg + 0.02, M.dressed, (DG.x0 + DG.x1) / 2, top / 2, za + dg / 2);
    boxes.push({ min: V(DG.x0, 0, za), max: V(DG.x1, top, za + dg) });
    rects.push([DG.x0 - 0.08, za, DG.x0, za + dg, top]);
  }
  // os contrafortes do banco (a frente dele, debaixo da viga) e, no norte, os pilares das fundações com os vãos cegos entre eles
  for (const x of [-4.6, -1.4, 2.3, 6.0, 9.2]) pilastra(B, M, x, SZ0, 0, -1, BY - 0.02, { w: 0.7, prof: 0.18, boxes });
  for (const x of [-4.6, -1.4, 2.3, 6.0, 9.2]) rects.push([x - 0.5, SZ0 - 0.36, x + 0.5, SZ0, BY - 0.05]);
  const PIL = [-4.6, -0.4, 3.8, 8.0];
  for (const x of PIL) {
    solido(B, M.dressed, boxes, rects, x - 0.75, 0, Z0, x + 0.75, H, Z0 + 1.0);
    B.stone(1.8, 0.4, 1.15, M.collar, x, 0.2, Z0 + 0.575);
    boxes.push({ min: V(x - 0.9, 0, Z0), max: V(x + 0.9, 0.4, Z0 + 1.15) });
    rects.push([x - 0.9, Z0, x + 0.9, Z0 + 1.15]);
    B.stone(1.74, 0.34, 1.12, M.collar, x, 5.0, Z0 + 0.56);
    boxes.push({ min: V(x - 0.87, 4.83, Z0), max: V(x + 0.87, 5.17, Z0 + 1.12) });
  }
  for (let i = 0; i + 1 < PIL.length; i++) solido(B, M.dressed, boxes, [], PIL[i] + 0.75, 5.17, Z0, PIL[i + 1] - 0.75, H, Z0 + 0.7);

  // ══ O FURO (o 4º da face 6, o B): no vestíbulo, atrás do muro ══
  {
    const L = 5;
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(FURO_R, FURO_R + 0.06, L, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0x24221f, side: THREE.BackSide }));
    tubo.position.set(FX, H + L / 2, FZ);
    const ceu = new THREE.Mesh(new THREE.CircleGeometry(FURO_R + 0.04, 20), new THREE.MeshBasicMaterial({ color: 0xe6f2ec, fog: false }));
    ceu.rotation.x = Math.PI / 2;
    ceu.position.set(FX, H + L, FZ);
    for (const o of [tubo, ceu]) {
      o.userData.noPlan = true;
      o.userData.noCollide = true;
      kit.group.add(o);
    }
    holeRim(kit, FX, FZ, H, FURO_R);
    lightShaft(kit.group, V(FX, H, FZ), V(FX, 0, FZ), FURO_R * 0.8, SALA.furo.mancha / 2, FRIO, 0.06);
    fineDust(kit.group, V(FX, H - 0.5, FZ), V(FX, 0.2, FZ), 0.35, 0.45, 120, 0xe8f4ee);
    manchaFria(kit.group, FX, 0, FZ, SALA.furo.mancha * 0.75, FRIO);
    kit.light(FX, 1.6, FZ, 0x8fbcae, 11).range = 5.5;
  }

  // ══ A MÁQUINA: a viga (a régua cortada nela), os colares de cima, os ganchos de baixo, os colares dos dois apoios ══
  const maq = new THREE.Group(); // (treme inteira quando cai)
  kit.group.add(maq);
  {
    const Bv = new Batch();
    const viga = new THREE.Mesh(blocoGeo(VG.x1 - VG.x0, VG.y1 - VG.y0, VG.larg, 13101), M.stone); // (uma pedra só, sem junta: a junta se confundia com o corte da régua)
    viga.position.set((VG.x0 + VG.x1) / 2, (VG.y0 + VG.y1) / 2, VG.z);
    viga.castShadow = true;
    Bv.add(viga);
    // a RÉGUA: um corte fundo na face da viga a cada casa, contado do meio (o do meio, dobrado), dos dois lados
    for (let k = -5; k <= 5; k++)
      for (const s of [-1, 1])
        for (const dx of k === 0 ? [-0.07, 0.07] : [0]) {
          const m = new THREE.Mesh(caixaM(0.07, 0.34, 0.012, k), M.dark);
          m.position.set(VG.meio + k * VG.casa + dx, (VG.y0 + VG.y1) / 2, VG.z + s * (VG.larg / 2 + 0.004));
          Bv.add(m);
        }
    // os ganchos (a argola de ferro chumbada embaixo da viga)
    for (const c of SALA.casas)
      if (c.colar === 'argola') {
        // (a cinta de ferro abraça a viga, em duas tiras, com o corte da régua à vista entre elas: do banco não se vê a argola, mas se vê onde ela está)
        ganchoViga(Bv, M, c.p[0], VG.y0, VG.y1, VG.z, VG.larg);
        boxes.push({ min: V(c.p[0] - 0.16, VG.y0 - 0.18, VG.z - 0.1), max: V(c.p[0] + 0.16, VG.y0, VG.z + 0.1) });
      }
    const tmp = new Kit('troca');
    for (const m of Bv.flush(tmp, false)) maq.add(m);
    boxes.push({ min: V(VG.x0, VG.y0, VG.z - VG.larg / 2), max: V(VG.x1, VG.y1, VG.z + VG.larg / 2) });
  }
  // (os colares, num lote para os do chão e outro para os de cima: os de cima não seguram ninguém)
  for (const alto of [false, true]) {
    const g = new THREE.Group();
    for (const c of SALA.casas) if (c.colar === 'redondo' && c.p[1] > 1 === alto) colarRedondo(g, M, c.p[0], VG.z, SALA.tambores.G + 0.02, c.p[1]);
    const Bc = new Batch();
    Bc.addGroup(g);
    for (const m of Bc.flush(new Kit('troca'), false)) {
      if (alto) m.userData.noCollide = true;
      if (m.material === M.dark) m.userData.noPlan = true;
      maq.add(m);
    }
  }

  // ══ AS PEDRAS: os tambores (o grosso e os finos) e o fardo ══
  const obj: Record<string, THREE.Object3D> = {};
  for (const t of Object.values(SALA.inicio)) {
    if (t === 'FD') continue;
    const g = tamborCanelado(M, raioDe(t), HT - 0.02);
    obj[t] = g;
    maq.add(g);
  }
  {
    // três grossos deitados (2 embaixo, 1 em cima), a corda em volta deles e a argola que entra no gancho (y 0 do grupo = o meio da argola)
    const g = new THREE.Group();
    const r = SALA.tambores.G - 0.02;
    const yb = -1.28;
    const centros: [number, number][] = [[-r, yb], [r, yb], [0, yb + r * Math.sqrt(3)]];
    for (const [x, y] of centros) {
      const t = tamborCanelado(M, r, HT - 0.02);
      t.rotation.x = Math.PI / 2;
      t.position.set(x, y, 0);
      g.add(t);
    }
    const Bf = new Batch();
    amarrasFardo(Bf, M, r, centros);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 6, 12), M.iron);
    anel.rotation.y = Math.PI / 2;
    Bf.add(anel);
    const tmp = new Kit('troca');
    for (const m of Bf.flush(tmp, false)) g.add(m);
    obj.FD = g;
    maq.add(g);
  }
  // (a mira pára na pedra: a viga, os tambores e o fardo não eram superfícies, e a mira grudava ATRAVÉS deles numa casa em que o dado não chegava. Só a mira:
  // o giz continua sem riscar o que muda de lugar)
  {
    const m = new THREE.Mesh(new THREE.BoxGeometry(VG.x1 - VG.x0, VG.y1 - VG.y0, VG.larg));
    m.position.set((VG.x0 + VG.x1) / 2, (VG.y0 + VG.y1) / 2, VG.z);
    m.visible = false;
    m.userData.noCollide = m.userData.noPlan = true;
    maq.add(m);
    const alvo = (o: THREE.Object3D) => {
      if (!(o as THREE.Mesh).isMesh) return;
      o.userData.aimOnly = true;
      kit.surfaces.push(o as THREE.Mesh);
    };
    alvo(m);
    for (const o of Object.values(obj)) o.traverse(alvo);
  }

  // ══ O ESTADO: o que há em cada casa ══
  const em: Record<string, string | null> = {};
  const caixa: Record<string, Box> = Object.fromEntries(Object.values(SALA.inicio).map((t) => [t, { min: V(0, -90, 0), max: V(0, -89, 0) }]));
  const RED = SALA.casas.filter((c) => c.colar === 'redondo');
  const ALTO = RED.filter((c) => c.p[1] > 1);
  const sockets: Socket[] = ALTO.map((c) => ({ x: c.p[0], y: YT, z: VG.z, r: 0.34, face: 2 }));
  const casas: Casa[] = SALA.casas.map((c) => {
    const [x, y] = c.p;
    const cx: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];
    return {
      id: c.id,
      especie: 'coisa',
      colar: c.colar,
      ponto: V(x, y, VG.z),
      caixa: cx,
      conteudo: () => em[c.id] ?? null,
      // (no chão e nos ganchos: quem está embaixo da viga, em cima do lugar, não troca)
      sob: y > 2.2 ? undefined : (p: THREE.Vector3) => p.y < 1.5 && Math.abs(p.x - x) < (c.colar === 'argola' ? 1.15 : 0.75) && Math.abs(p.z - VG.z) < (c.colar === 'argola' ? 1.35 : 0.75),
      ativa: () => !solved && tQueda < 0,
      corpo: () => (em[c.id] ? [obj[em[c.id]!]] : []),
    };
  });
  const aplica = () => {
    for (const b of Object.values(caixa)) {
      b.min.set(0, -90, 0);
      b.max.set(0, -89, 0);
    }
    SALA.casas.forEach((c, i) => {
      const t = em[c.id];
      const [x, y] = c.p;
      const cz = casas[i];
      const alvo = cz.caixa!;
      const poe = (hx: number, y0: number, y1: number, hz: number) => {
        [alvo[0], alvo[1], alvo[2], alvo[3], alvo[4], alvo[5]] = [x - hx, y0, VG.z - hz, x + hx, y1, VG.z + hz];
        cz.ponto.set(x, (y0 + y1) / 2, VG.z);
      };
      if (c.colar === 'argola') {
        // o gancho: com o fardo, o fardo inteiro; vazio, a argola
        if (t) {
          poe(0.9, 0.1, VG.y0, 1.08); // (um dedo maior que a colisão dele, logo abaixo: o dado batia na pedra e voltava sem tocar)
          obj[t].position.set(x, VG.y0 - 0.13, VG.z);
          caixa[t].min.set(x - 0.82, 0.12, VG.z - 1.0);
          caixa[t].max.set(x + 0.82, VG.y0, VG.z + 1.0);
        } else poe(0.32, VG.y0 - 0.5, VG.y0 + 0.35, VG.larg / 2 + 0.1); // (com a cinta de ferro que abraça a viga: do banco é ela que se vê, e é nela que o dado bate)
      } else if (t) {
        const r = raioDe(t);
        poe(r + 0.06, y, y + HT, r + 0.06);
        obj[t].position.set(x, y + HT / 2, VG.z);
        caixa[t].min.set(x - r * 0.9, y, VG.z - r * 0.9);
        caixa[t].max.set(x + r * 0.9, y + HT, VG.z + r * 0.9);
      } else poe(0.5, y - 0.05, y + 0.55, 0.45); // (o colar vazio)
    });
    ALTO.forEach((c, i) => (sockets[i].y = em[c.id] ? -50 : YT));
  };
  let solved = false;
  let tQueda = -1; // a viga está caindo (s)
  let mau = 0; // há quanto tempo ela não fica de pé
  let bom = 0; // há quanto tempo ela fica de pé sem a ponta
  let ferroK = 0;
  const poeInicio = () => {
    for (const c of SALA.casas) em[c.id] = (SALA.inicio as Record<string, string>)[c.id] ?? null;
    solved = false;
    tQueda = -1;
    mau = bom = 0;
    ferroK = 0;
    maq.position.set(0, 0, 0);
    aplica();
  };
  // o que está em cima da viga sem ser de casa: o dado de Peso parado num colar vazio e o eco dele
  const bercoDe = (p: THREE.Vector3) => (Math.abs(p.z - VG.z) < 0.5 && p.y > YT - 0.1 && p.y < YT + 0.9 ? (ALTO.find((c) => Math.abs(p.x - c.p[0]) < 0.5)?.id ?? null) : null);
  const solto = () => {
    const out: string[] = [];
    if (ctx.die.state === 'rest' && ctx.die.face === 2) {
      const b = bercoDe(ctx.die.pos);
      if (b) out.push(b);
    }
    if (ctx.eco.here && ctx.eco.face === 2) {
      const b = bercoDe(ctx.eco.pos);
      if (b) out.push(b);
    }
    return out;
  };

  // OS FERROS do muro: dois ferrolhos que saem das ombreiras da passagem, por baixo da ponta da viga, quando ela fica de pé sozinha
  const ferros = [-1, 1].map((s) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.62), M.iron);
    m.userData.noCollide = true;
    m.position.set((MU.x0 + MU.x1) / 2, VG.y0 - 0.06, 0);
    m.userData.s = s;
    kit.group.add(m);
    return m;
  });
  const poeFerros = () => {
    for (const m of ferros) {
      const s = m.userData.s as number;
      const z = s < 0 ? MU.vao[0] : MU.vao[1];
      m.position.z = z + s * 0.33 - s * 0.4 * ferroK; // (guardado dentro do muro; sai 0,4 m)
      m.visible = ferroK > 0;
    }
  };
  poeInicio();
  poeFerros();

  // ══ A ROMANA do pedreiro (a mesma lei, em miniatura, parada): num bloco do banco, encostada à parede sul ══
  {
    const [rx, , rz] = SALA.romana.p;
    solido(B, M.stone, boxes, rects, rx - 0.6, BY, rz - 0.28, rx + 0.6, BY + 0.75, rz + 0.28);
    const y0 = BY + 0.75;
    rects.push([rx - 0.6, rz - 0.28, rx + 0.6, rz + 0.28]);
    const cut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.11, 0.24, 4, 1), M.iron);
    cut.position.set(rx, y0 + 0.12, rz);
    B.add(cut);
    B.stone(1.02, 0.05, 0.09, M.chain, rx, y0 + 0.26, rz); // (a vara de ferro claro, com os cortes escuros: a régua da viga, em miniatura)
    for (let k = -3; k <= 3; k++) if (k) B.stone(0.022, 0.054, 0.097, M.dark, rx + k * 0.15, y0 + 0.261, rz);
    B.stone(0.34, 0.02, 0.2, M.iron, rx, y0 + 0.01, rz);
    for (const [k, r] of [[-1, 0.066], [2, 0.044]] as const) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.28, 10), M.stone);
      t.position.set(rx + k * 0.15, y0 + 0.285 + 0.14, rz);
      B.add(t);
    }
    boxes.push({ min: V(rx - 0.5, y0, rz - 0.1), max: V(rx + 0.5, y0 + 0.56, rz + 0.1) });
  }

  // ══ A LUZ: a lanterna fechada em cima da passagem, a do banco (a romana), e a fria do cristal na rocha, em cima da viga ══
  for (const [x, y, z, bx, bz, i] of [[MU.x1 + 0.4, MU.h + 1.5, (MU.vao[0] + MU.vao[1]) / 2, -0.2, 0, 26], [8.3, BY + 2.6, Z1 - 0.4, 0, 0.2, 18]] as const) {
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(x, y, z);
    kit.group.add(lt);
    B.stone(bx ? 0.45 : 0.05, 0.05, bz ? 0.45 : 0.05, M.iron, x + bx, y + 0.02, z + bz);
    boxes.push({ min: V(x - 0.18, y - 0.6, z - 0.18), max: V(x + 0.18, y + 0.06, z + 0.18) });
    kit.light(x + (bx ? 1.2 : 0), y - 0.5, z - (bz ? 1.2 : 0), 0xffb070, i).range = 9;
  }
  const lf = arteSubsolo({
    kit, B, M, boxes, rects, caixa: SALA.caixa, H, BY, pil: PIL, furo: { x: FX, z: FZ, r: FURO_R },
    banco: { x0: SX0, z0: SZ0, lx0: LX0, lz0: LZ0 }, muro: MU, escada: { x0: DG.x0, z0: DG.z0 },
    casas: SALA.casas.map((c) => [c.p[0], c.p[1] + 0.5, VG.z, 1.5] as [number, number, number, number]),
  });
  // o pó das juntas da viga: três pontos iguais e simétricos em volta do meio dela (nenhum lado se entrega)
  poQueCai(kit, [-2.5, 0, 2.5].map((k) => [VG.meio + k * VG.casa, VG.z + 0.62, VG.y0 + 0.02, 0.02] as [number, number, number, number]));
  kit.light(5.9, H - 1.7, -7.0, 0x9ad8bc, 52).range = 14;
  kit.light(-2.5, H - 1.7, -7.0, 0x9ad8bc, 46).range = 13;
  for (const c of RED) if (c.p[1] < 1) kit.contact(c.p[0], VG.z, 1.5);

  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 13701, sobe: 1.6, cheios: [[MU.x0, Z0, MU.x1, Z1]], fixos: [[FX, FZ, 1.4]], furos: [[FX, FZ, FURO_R]] }), M.rockTeto));

  const estado = () => ({ em: { ...em }, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__viga = () => ({ ...estado(), solto: solto(), pende: R.pende(em, solto()), fica: R.fica(em, solto()), queda: tQueda });

  const groundY = (x: number, z: number) => {
    if (x >= LX0 && z >= LZ0) return BY;
    if (x >= DG.x0 && z > DG.z0 && z < DG.z1) return Math.min(BY, (Math.ceil((z - DG.z0) / dg - 1e-6) * BY) / DG.n);
    if (x > SX0 && x < SX1 && z > SZ0) return BY;
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Debaixo do Templo', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('O frio sobe pela sola.', 'The cold comes up through my soles.', 'El frío sube por las suelas.'), // (narrador, docs/cap4/textos.md §16: o clima, no corpo; nada do que a sala segura)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: BY,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[FX, FZ]],
    start: new THREE.Vector3(X1 - 0.8, BY, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste: a viga inteira de ponta, a passagem no fim dela)
    fog: { color: '#050404', near: 12, far: 40 },
    ambient: { color: 0x6c96ae, intensity: 3.0 },
    boxes: [...boxes, ...Object.values(caixa), ...kit.boxes],
    sockets,
    interactables: [],
    ambience: { size: 0.8, raros: [{ som: 'estalo', cada: [35, 80] }, { som: 'furo', cada: [20, 45], x: FX, z: FZ, r: 9 }] },
    autoAim: { raio: 8, chega: true }, // (tudo se alcança do banco: docs/cap4/puzzles.md §13; o que barra é a pedra, nunca a distância)
    casas: () => casas,
    trocar(a, b) {
      const x = em[a] ?? null;
      em[a] = em[b] ?? null;
      em[b] = x;
      aplica();
      const som = (q: string | null | undefined) => (q ? (q === 'FD' ? 'fardo' : q[0] === 'G' ? 'pedrona' : 'pedra') : null);
      return { a: em[a] ? [obj[em[a]!]] : [], b: em[b] ? [obj[em[b]!]] : [], som: [som(em[a]), som(em[b])] };
    },
    rects: () => {
      const r: Rect[] = [...rects, ...kit.rects, ...door.rects(true), ...entrance.rects()];
      // (a passagem: com o tambor no meio, não se passa; livre, a viga já está presa pelos ferros)
      if (!solved) r.push([MU.x0, MU.vao[0], MU.x1, MU.vao[1]]);
      for (const c of RED) if (c.p[1] < 1 && em[c.id] && c.id !== R.PONTA) r.push([c.p[0] - raioDe(em[c.id]!) - 0.05, VG.z - raioDe(em[c.id]!) - 0.05, c.p[0] + raioDe(em[c.id]!) + 0.05, VG.z + raioDe(em[c.id]!) + 0.05, HT]);
      for (const c of SALA.casas) if (c.colar === 'argola' && em[c.id]) r.push([c.p[0] - 0.84, VG.z - 1.02, c.p[0] + 0.84, VG.z + 1.02, 1.9]);
      return r;
    },
    clampDie(p, vel, e, Rd) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - Rd) bb('y', H - Rd, -1);
      if (p.x < X0 + Rd) bb('x', X0 + Rd, 1);
      else if (p.x > X1 - Rd) bb('x', X1 - Rd, -1);
      if (p.z < Z0 + Rd) bb('z', Z0 + Rd, 1);
      else if (p.z > Z1 - Rd) bb('z', Z1 - Rd, -1);
      // (o dorso da viga, fora dos colares, e o alto de um tambor não seguram o dado: ele escorrega para o lado. Em cima da viga, só nos colares.
      // O dado da Troca ainda no arremesso passa: a regra o jogava para fora antes de ele tocar a pedra a que ia)
      if (!(ctx.die.face === 4 && vel.lengthSq() > 1) && Math.abs(p.z - VG.z) < VG.larg / 2 + Rd && p.x > VG.x0 - Rd && p.x < VG.x1 + Rd && p.y > YT && !(p.y < YT + 0.7 && ALTO.some((c) => !em[c.id] && Math.abs(p.x - c.p[0]) < 0.44))) {
        const naViga = p.y < YT + Rd + 0.12;
        const noTambor = p.y > YT + HT && p.y < YT + HT + Rd + 0.12 && ALTO.some((c) => em[c.id] && Math.abs(p.x - c.p[0]) < 0.5);
        if (naViga || noTambor) vel.z = (p.z >= VG.z ? 1 : -1) * Math.max(1.3, Math.abs(vel.z));
      }
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    // o dado de Peso parado em cima da viga não volta sozinho (ele pesa)
    holdsDie: () => ctx.die.state === 'rest' && ctx.die.face === 2 && !!bercoDe(ctx.die.pos),
    update(dt, t) {
      kit.tick(dt, t);
      // (o gancho vazio: do chão, mira-se a argola; do banco, a cinta na face da viga)
      const alto = ctx.feetY() > 1.2;
      for (const c of casas)
        if (c.colar === 'argola' && !em[c.id]) {
          const x = (c.caixa![0] + c.caixa![3]) / 2;
          if (alto) c.ponto.set(x, VG.y0 + 0.2, VG.z + (ctx.player.pos.z > VG.z ? 1 : -1) * (VG.larg / 2 + 0.06));
          else c.ponto.set(x, VG.y0 - 0.25, VG.z);
        }
      if (solved) {
        if (ferroK < 1) {
          ferroK = Math.min(1, ferroK + dt / 0.35);
          poeFerros();
        }
        return;
      }
      if (tQueda >= 0) {
        // a queda: ela geme e treme no lugar (nunca pende: não se vê para que lado), e a Casa apaga
        const antes = tQueda;
        tQueda += dt;
        const k = Math.min(1, tQueda / 0.6);
        maq.position.set(0, -0.03 * k + 0.018 * k * Math.sin(tQueda * 61), 0.014 * k * Math.sin(tQueda * 47));
        if (antes < 0.75 && tQueda >= 0.75) ctx.recusa({ entrada: true });
        return;
      }
      const s = solto();
      const fica = R.fica(em, s);
      mau = fica ? 0 : mau + dt;
      bom = fica && !em[R.PONTA] ? bom + dt : 0;
      if (mau > 0.45) {
        // (o jogador saiu e o eco se desfez: a viga volta ao começo sem ninguém ver)
        if (!ctx.here()) poeInicio();
        else {
          tQueda = 0;
          ctx.sfx('cap4', 'viga');
        }
      } else if (bom > 0.7) {
        solved = true;
        ctx.sfx('cap4', 'ferros', V(MU.x1, VG.y0, VG.z));
      }
    },
    reset() {
      poeInicio();
      poeFerros();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: os tambores e o fardo de volta (o eco e o dado, o motor devolve)
    recomecar() {
      if (solved) return;
      poeInicio();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as pedras da solução, os ferros por baixo da ponta, a passagem livre
    skip() {
      for (const c of SALA.casas) em[c.id] = RESOLVIDA[c.id] ?? null;
      aplica();
      solved = true;
      tQueda = -1;
      ferroK = 1;
      poeFerros();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
