// CAPÍTULO 5 · SALA 9 · BEM ENCERADO (docs/cap5/puzzles.md §9; docs/cap5/textos.md §12; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_bemencerado.mjs`).
// Só com ?cap5=1. O que se vê: c5bemenceradoArte.ts. O RELÓGIO. Cai «cada coisa acontece uma vez»: a luz que volta a um anel sai dele outra vez, e nunca mais para.
// AS PEÇAS (a regra dos tambores: src/scene/relogioRegra.js, a MESMA do verificador; quem leva a luz é a do Deslizar): a alavanca (L), três anéis, quatro
// TAMBORES de seis dentes e o fecho (S). A luz que chega a um tambor o vira um dente; só quando ele cai de CINCO em ZERO ela segue adiante.
// O QUE SE PEDE: «TODOS IGUAL MEMÓRIA ENTÃO ABRIR CONFIRMADO». A estela MEMÓRIA guarda o que os tambores mostravam quando o jogador chegou; eles rodam e perdem.
// O JULGAMENTO: a luz chega ao fecho (os quatro têm de estar como a estela), ou se apaga com a alavanca puxada, ou «Tentar abrir». A Casa recusa e tudo
// volta. Enquanto o relógio anda, o dado está preso: não se empurra (só se recolhe, e a luz morre).
// O SEGREDO (a folha p42, só depois da nota): no pé do patamar, um anel e uma laje polida, «TODOS IGUAL QUATRO ENTÃO ABRIR CONFIRMADO».
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch, type PesoMats } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { achadoRelief } from '../achados';
import { makeEco } from '../ecos';
import { solido } from './c4kit';
import { stairs } from './shell';
import { andaLuz5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
import { arteBemEncerado, juntaPedra, piso9, rocha9, segura, tambores9 } from './c5bemenceradoArte';
import { alavanca, olhaPara, polidoDe } from './c5kit';
import { confere, DENTES, pressa, vira } from '../relogioRegra';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { C5_ENCERADO } from '../../story/c5textos';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 46 + x e y = 145 + z (src/scene/planta_cap5.json). y 0 = o chão (-113).
// `mostra` = o que o tambor diz no começo; `memoria` = o que a estela guarda; `corpo` = onde ele está de pé e para onde olha (graus, 0 = sul, 180 = norte).
const SALA = {
  "sala": "Bem Encerado",
  "planta": {"nivel": -113, "largura": 16, "comprimento": 17, "teto": 8},
  "caixa": {"X0": -8, "X1": 8, "Z0": -17, "Z1": 0},
  "mundo": {"origem": [46.0, 145.0], "nota": "x do mundo = 46 + x; y do mundo = 145 + z", "entrada": {"parede": "N", "x": 0.0, "de": "a s8; entra-se a -111, num patamar 2 m acima do chão"}, "saida": {"parede": "E", "z": -8.0, "para": "a s10"}},
  "patamar": {"x0": -3.2, "x1": 8, "z1": -14.4, "y": 2.0, "escada": {"x0": 5.7, "x1": 7.6, "zLow": -11.9, "n": 7}},
  "larg": 0.9,
  "alavanca": [-4.95, -10.0],
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [-4, -10]},
    {"id": "a", "tipo": "marco", "p": [-2, -10]},
    {"id": "b", "tipo": "marco", "p": [2, -10]},
    {"id": "A", "tipo": "estado", "p": [-2, -8], "mostra": 5, "memoria": 3, "corpo": [-2, -6.95, 180]},
    {"id": "B", "tipo": "estado", "p": [2, -8], "mostra": 3, "memoria": 5, "corpo": [3, -6.95, 180]},
    {"id": "C", "tipo": "estado", "p": [4, -8], "mostra": 4, "memoria": 0, "corpo": [5.2, -7.6, 225]},
    {"id": "D", "tipo": "estado", "p": [4, -10], "mostra": 3, "memoria": 0, "corpo": [5.2, -10.2, 225]},
    {"id": "c", "tipo": "marco", "p": [2, -4]},
    {"id": "S", "tipo": "estado", "p": [4, -4]},
    {"id": "N", "tipo": "estado", "p": [-2, -12]}
  ],
  "faixas": [["L", "a"], ["a", "b"], ["a", "A"], ["A", "B"], ["B", "b"], ["B", "C"], ["b", "D"], ["D", "C"], ["C", "S"], ["B", "c"], ["c", "S"], ["a", "N"]],
  "solidos": [[-2.52, 0, -7.5, -1.48, 1.6, -6.4], [2.48, 0, -7.5, 3.52, 1.6, -6.4], [4.58, 0, -8.22, 5.82, 1.6, -6.98], [4.58, 0, -10.82, 5.82, 1.6, -9.58]],
  "estela": {"x0": -3.8, "x1": 1.3, "z": -5.3, "alto": 4.95},
  "verga": ["todos", "igual", "memoria", "seguir", "abrir", "conf"],
  "nicho": {"x": -2, "meia": 0.5, "alto": 1.35, "fundo": 0.55, "quer": 4, "verga": ["todos", "igual", "n4", "seguir", "abrir", "conf"], "folha": "p42"},
  "relevos": [-11.45, -10.0],
  "correntes": [{"z": -6.4, "palavra": "forte"}, {"z": -4.4, "palavra": "fraco"}],
  "ecos": [[-4.6, -2.0, 1.2], [1.6, -1.7, 2.6]],
  "solucao": ["L", "a", "A", "B", "b", "a", "b", "D", "C", "S"],
  "segredo": ["L", "a", "N", "a", "b", "D", "b", "B", "A", "B", "b", "a"],
  "custo": {"empurrao": 3.5, "recusa": 8, "volta": 8, "pensar": 1500}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = SALA.patamar;
const ESC = PAT.escada;
const NI = SALA.nicho;
type PS = { id: string; tipo: Parada['tipo']; p: number[]; mostra?: number; memoria?: number; corpo?: number[] };
const PARADAS = SALA.paradas as PS[];
const TAMBORES = PARADAS.filter((p) => p.corpo) as Required<PS>[];
const QUER = Object.fromEntries(TAMBORES.map((p) => [p.id, p.memoria]));
const QUATRO = Object.fromEntries(TAMBORES.map((p) => [p.id, NI.quer]));

// os seis algarismos, grandes e abertos (o ZERO do léxico, neste tamanho, fecha o buraco e se lê UM)
const PONTOS: number[][] = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8]];
const numeros: THREE.CanvasTexture[] = [];
function numero(n: number) {
  if (numeros[n]) return numeros[n];
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d')!;
  g.strokeStyle = g.fillStyle = '#fff';
  if (n === 0) {
    g.lineWidth = 6.5;
    g.beginPath();
    g.arc(24, 24, 15.5, 0, 7);
    g.stroke();
  }
  for (const k of PONTOS[n]) {
    g.beginPath();
    g.arc(8 + (k % 3) * 16, 8 + Math.floor(k / 3) * 16, 5.5, 0, 7);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return (numeros[n] = t);
}

export function buildC5BemEncerado(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.2 });
  const ROCHA = rocha9(U);
  const LISA = segura(rocha5(U, { claro: 1.6, brilho: 1.8, sulcos: 0 }), 0.42);
  const ESTELA = segura(rocha5(U, { claro: 0.55, brilho: 1.2, sulcos: 0 }), 0.3);
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x4e4e7c, emissive: 0x0a0a12 });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const solto = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const q = new THREE.Mesh(geo, m);
    q.position.set(x, y, z);
    q.userData.noCollide = q.userData.noPlan = true;
    g.add(q);
    return q;
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(pisoCom(SALA.caixa, [], piso9(U, SALA.caixa, TAMBORES.map(({ corpo: [x, z, graus] }) => ({ x, z, graus })), SALA.estela, { paradas: PARADAS, faixas: SALA.faixas, larg: SALA.larg, seed: 5901 })));
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  ceu.position.set(0, H, (Z0 + Z1) / 2);
  kit.add(ceu);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, ROCHA, boxes, [], X0, 0, Z0 - 0.45, X1, PAT.y, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, PAT.x0, Z0, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS10 = !!planPlace('Encosta'); // i18n-ok (chave da planta: sem a s10, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS10, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  kit.inscribe({ words: SALA.verga, x: X1 - 0.02, y: 3.6, z: SALA.mundo.saida.z, nx: -1, nz: 0, size: 0.46, plaque: true, age: 0.15, seed: 5902 });

  // ══ O PATAMAR (a varanda sobre a máquina), com o nicho no pé, o parapeito e a escada para o sul ══
  const [n0, n1, nf] = [NI.x - NI.meia, NI.x + NI.meia, PAT.z1 - NI.fundo];
  for (const [x0, y0, z0, x1, y1, z1] of [
    [PAT.x0, 0, Z0, PAT.x1, PAT.y, nf],
    [PAT.x0, 0, nf, n0, PAT.y, PAT.z1],
    [n1, 0, nf, PAT.x1, PAT.y, PAT.z1],
    [n0, NI.alto, nf, n1, PAT.y, PAT.z1],
  ])
    solido(B, kit.slab, boxes, [], x0, y0, z0, x1, y1, z1);
  rects.push([PAT.x0, Z0, PAT.x1, PAT.z1, PAT.y]);
  const antesDaEscada = kit.surfaces.length;
  boxes.push(...stairs(kit, { x0: ESC.x0, x1: ESC.x1, zLow: ESC.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: ESC.n }));
  juntaPedra(kit, antesDaEscada); // (catorze pedras, dois desenhos)
  const dp = (ESC.zLow - PAT.z1) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const zb = ESC.zLow - k * dp;
    rects.push([ESC.x0, zb - dp, ESC.x0 + 0.08, zb, ((k + 1) * PAT.y) / ESC.n]);
  }
  solido(B, kit.slab, boxes, rects, ESC.x1, 0, PAT.z1, X1, PAT.y, ESC.zLow); // (entre a escada e a parede)
  for (const [x0, z0, x1, z1] of [[PAT.x0, Z0, PAT.x0 + 0.14, PAT.z1], [PAT.x0, PAT.z1 - 0.14, ESC.x0, PAT.z1]]) {
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.6, z1) });
    rects.push([x0, z0, x1, z1]);
  }
  // o nicho: a laje polida que o fecha, a frase em cima e, dentro, a folha
  const laje = new THREE.Mesh(new THREE.BoxGeometry(2 * NI.meia - 0.04, NI.alto - 0.02, 0.1), LISA);
  kit.group.add(laje);
  kit.surfaces.push(laje);
  const lajeBox: Box = { min: V(n0, 0, PAT.z1 - 0.12), max: V(n1, NI.alto, PAT.z1 - 0.02) };
  boxes.push(lajeBox);
  solido(B, LISA, boxes, [], n0, 0, nf, n1, 0.4, PAT.z1 - 0.13);
  // (seis símbolos: um pouco para o leste, para o primeiro não encostar na quina do patamar)
  kit.inscribe({ words: NI.verga, x: NI.x + 0.2, y: 1.68, z: PAT.z1 + 0.012, nx: 0, nz: 1, size: 0.24, age: 0.3, seed: 5903 });
  const temNota = () => ctx.flag('nota5');
  const pg = HER_PAGES.find((p) => p.id === NI.folha);
  let tomada = (diaryStore.get().pages ?? []).includes(NI.folha);
  const leaf = solto(kit.group, new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }), NI.x + 0.06, 0.41, PAT.z1 - 0.34);
  leaf.rotation.y = 0.3;

  // ══ A ALAVANCA e os TAMBORES ══
  const alav = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], -1);
  const ALT = 0.62; // a altura de cada face
  const AP = ALT / 2 / Math.tan(Math.PI / DENTES); // (o tambor é um prisma de seis faces)
  const CY = 0.98;
  const faz = tambores9({ ALT, AP, CY, dentes: DENTES, numero: (n) => numero(n).image as HTMLCanvasElement });
  const tambores = TAMBORES.map((p) => {
    const [x, z, graus] = p.corpo;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = (graus * Math.PI) / 180;
    kit.group.add(g);
    const { roda, bate, anda } = faz(g); // (a carcaça só deixa ver a face da frente)
    const c = Math.abs(Math.cos(g.rotation.y)) > 0.9 ? [0.52, 0.55] : [0.62, 0.62];
    boxes.push({ min: V(x - c[0], 0, z - c[1]), max: V(x + c[0], 1.6, z + c[1]) });
    rects.push([x - c[0], z - c[1], x + c[0], z + c[1]]);
    return { id: p.id, comeco: p.mostra, memoria: p.memoria, n: p.memoria, giro: p.memoria, ang: p.memoria, roda, bate, anda, g, bateu: false, p: V(x, CY, z) };
  });
  // (`giro` = quantos dentes já virou, sem voltar atrás; `ang` = onde a roda está, correndo atrás dele)
  const poeRoda = (t: (typeof tambores)[number]) => (t.roda.rotation.x = -(t.ang * 2 * Math.PI) / DENTES);

  // ══ A ESTELA «MEMÓRIA»: a máquina vista de cima, com o que cada tambor dizia ══
  const ES = SALA.estela;
  boxes.push({ min: V(ES.x0, 0, ES.z), max: V(ES.x1, ES.alto, ES.z + 0.4) });
  rects.push([ES.x0, ES.z, ES.x1, ES.z + 0.4, ES.alto]);
  const ex = (x: number) => (ES.x0 + ES.x1) / 2 + x * 0.55;
  const ey = (z: number) => 1.55 + (z + 10) * 0.41;
  const face = ES.z - 0.012;
  kit.inscribe({ words: ['memoria'], x: ex(-1.2), y: 4.35, z: face, nx: 0, nz: -1, size: 0.8, age: 0.1, seed: 5904 });
  // (o desenho inteiro numa textura só: riscos, anéis e números. Quem o olha está virado para o sul: o leste fica à esquerda)
  {
    const PX = 32; // pontos por metro
    const larg = ES.x1 - ES.x0;
    const cv = document.createElement('canvas');
    cv.width = Math.round(larg * PX);
    cv.height = Math.round(ES.alto * PX);
    const g = cv.getContext('2d')!;
    const u = (x: number) => Math.round((ES.x1 - ex(x)) * PX);
    const w = (z: number) => Math.round((ES.alto - ey(z)) * PX);
    g.imageSmoothingEnabled = false;
    g.strokeStyle = g.fillStyle = '#a098c8';
    g.lineWidth = 3;
    for (const [i, j] of SALA.faixas) {
      if (i === 'N' || j === 'N') continue; // (o anel do nicho não está no desenho)
      const [p, q] = [i, j].map((id) => PARADAS.find((k) => k.id === id)!.p);
      g.beginPath();
      g.moveTo(u(p[0]) + 0.5, w(p[1]) + 0.5);
      g.lineTo(u(q[0]) + 0.5, w(q[1]) + 0.5);
      g.stroke();
    }
    for (const p of PARADAS) {
      if (p.id === 'N') continue;
      const [cx, cy] = [u(p.p[0]), w(p.p[1])];
      g.fillStyle = p.corpo ? '#100d1a' : '#a098c8';
      g.beginPath();
      g.arc(cx, cy, p.corpo ? 11 : 4.5, 0, 7);
      g.fill();
      if (p.memoria === undefined) continue;
      g.drawImage(numero(p.memoria).image as HTMLCanvasElement, cx - 9, cy - 9, 18, 18);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    const des = solto(kit.group, new THREE.PlaneGeometry(larg, ES.alto), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35 }), (ES.x0 + ES.x1) / 2, ES.alto / 2, face);
    des.rotation.y = Math.PI;
  }

  // ══ OS RELEVOS (o achado de MEMÓRIA), na parede do leste, entre a escada e a porta ══
  SALA.relevos.forEach((z, i) => {
    const r = achadoRelief(kit, B, { dressed: ESTELA } as unknown as PesoMats, i ? 'esteve' : 'esta', { x: X1, y: 1.85, z, nx: -1, nz: 0, w: 1.05, words: C5_ENCERADO.relevos[i], wordSize: 0.3, seed: 5905 + i });
    boxes.push(r.box);
    rects.push(r.rect);
  });
  // ══ AS DUAS CORRENTES (FORTE e FRACO), na parede do oeste: não são da máquina ══
  const correntes: { x: number; z: number; y0: number; presa: boolean }[] = [];
  for (const c of SALA.correntes) {
    const inteira = c.palavra === 'forte';
    const [x, y0] = [-7.1, inteira ? 1.1 : 0];
    correntes.push({ x, z: c.z, y0, presa: inteira });
    boxes.push({ min: V(x - 0.42, y0, c.z - 0.42), max: V(x + 0.42, y0 + 0.8, c.z + 0.42) });
    rects.push([x - 0.42, c.z - 0.42, x + 0.42, c.z + 0.42, y0 + 0.8]);
    kit.inscribe({ words: [c.palavra], x: X0 + 0.02, y: 2.6, z: c.z, nx: 1, nz: 0, size: 0.42, age: 0.3, seed: inteira ? 5907 : 5908 });
  }
  const ecos = SALA.ecos.map(([x, z, yaw], i) => {
    const pose = { head: 0.35, armR: [0.1, 0.1, 0.1] as [number, number, number], armL: [0.1, 0.1, 0.1] as [number, number, number] };
    const e = makeEco({ x, z, yaw, period: 11 + i * 2, delay: i * 3, seed: 5910 + i, n: 260, keys: [[0, pose], [0.6, { ...pose, head: 0.42 }]] });
    kit.group.add(e.points);
    return e;
  });

  // ══ A LUZ ══
  kit.torch(-3.0, 4.3, Z0 + 0.02, 0, 1, 0.3, 0xff9a3c, 16);
  kit.torch(X0 + 0.02, 3.2, -10.5, 1, 0, 1.3, 0xff9a3c, 18);
  kit.torch(X1 - 0.02, 4.1, -4.3, -1, 0, 2.1, 0xff9a3c, 16);
  kit.light(3.8, 5.6, -11.2, 0xb8b4d8, 34);
  kit.light(-1.0, 5.2, -2.2, 0x9aa2d4, 26);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.8, alto: 1.2, altoS: 0.8 }), ROCHA));
  const arte = arteBemEncerado(kit, U, B, { caixa: SALA.caixa, H, pat: PAT, escX0: ESC.x0, estela: ES, correntes }, { estela: ESTELA, ferro: FERRO });
  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let puxada = false;
  let tempo = 0; // s desde a alavanca
  let veio: boolean | null = null; // (a luz chegou ao fecho neste quadro: e os tambores, naquele instante, estavam como a estela?)
  let morta = 0; // s sem luz nenhuma, com a alavanca puxada
  let volta = -1; // (a 1ª vez, a recusa e o recomeço) os tambores mostram a MEMÓRIA, e em `volta` s rodam até o começo
  let tocou = false;
  let solved = false;
  let doorK = 0;
  let nichoOn = false;
  let nichoK = 0;
  let nestaVolta = false; // o nicho abriu com a alavanca puxada: aqui não há o que recusar
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  const mostra = () => Object.fromEntries(tambores.map((t) => [t.id, t.n]));
  const poeNicho = () => {
    laje.position.set(NI.x, NI.alto / 2 - (NI.alto + 0.05) * nichoK, PAT.z1 - 0.07);
    lajeBox.max.y = NI.alto - (NI.alto + 0.05) * nichoK;
    lajeBox.min.y = lajeBox.max.y - NI.alto;
    leaf.visible = !!pg && pg.body.length > 0 && !tomada && temNota() && nichoK > 0.05;
  };
  const poeInicio = (rola: boolean) => {
    puxada = tocou = nestaVolta = false;
    veio = null;
    tempo = morta = 0;
    for (const t of tambores) {
      t.n = rola ? t.memoria : t.comeco;
      t.giro = t.ang = t.n;
      t.bateu = false;
      poeRoda(t);
    }
    volta = rola ? 0 : -1;
  };
  poeInicio(true);
  poeNicho();
  const parando = () => volta >= 0;
  // (o dado ainda corre para a última parada? então a alavanca espera por ele)
  const correndo = () => {
    const r = ctx.entao.rastro;
    if (!r || ctx.die.state !== 'rest') return false;
    const p = PARADAS.find((x) => x.id === r[r.length - 1])!.p;
    return Math.hypot(ctx.die.pos.x - p[0], ctx.die.pos.z - p[1]) > 0.06;
  };
  const PARS: Parada[] = PARADAS.map((p) => {
    const ponto = V(p.p[0], 0, p.p[1]);
    const t = tambores.find((x) => x.id === p.id);
    if (p.id === 'L') return { id: p.id, tipo: p.tipo, ponto, ativa: () => puxada, corpo: alav.corpo };
    if (t)
      return {
        id: p.id,
        tipo: p.tipo,
        ponto,
        // (o tambor ACONTECE no instante em que cai em ZERO, e só nele: o motor pergunta logo depois de o disparar, e a resposta vale uma vez)
        ativa: () => {
          const b = t.bateu;
          t.bateu = false;
          return b;
        },
        disparar: () => {
          const r = vira(t.n);
          t.n = r.n;
          t.giro++;
          t.bateu = r.bate;
          if (r.bate) t.bate();
          soa(`${r.bate ? 'cai' : 'dente'}${tambores.indexOf(t)}`, t.p); // (docs/cap5/som.md: o dente e a queda; nunca se o número está certo)
        },
        corpo: () => [t.g],
      };
    if (p.id === 'S') return { id: p.id, tipo: p.tipo, ponto, ativa: () => solved, disparar: () => void (veio ??= confere(mostra(), QUER)) };
    if (p.id === 'N')
      return {
        id: p.id,
        tipo: p.tipo,
        ponto,
        ativa: () => nichoOn,
        disparar: () => {
          if (nichoOn || !confere(mostra(), QUATRO)) return;
          nichoOn = nestaVolta = true;
          soa('lajeNicho', laje.position);
        },
      };
    return { id: p.id, tipo: p.tipo, ponto };
  });
  const estado = () => ({ puxada, mostra: tambores.map((t) => `${t.id}${volta >= 0 ? t.comeco : t.n}`).join(' '), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5encerado = () => ({ ...estado(), agora: mostra(), volta, tempo, luzes: ctx.entao.luzes, porta: doorK, nicho: nichoOn, SALA });
  const puxar = () => {
    if (puxada || parando() || correndo() || ctx.dark() > 0.02) return;
    puxada = true;
    tempo = morta = 0;
    nestaVolta = false;
    soa('alavancaRelogio', V(SALA.alavanca[0], 1, SALA.alavanca[1]));
  };
  const polido = polidoDe(PARADAS, SALA.faixas, SALA.larg);

  const groundY = (x: number, z: number) => {
    if (x >= PAT.x0 && z <= PAT.z1) return PAT.y;
    if (x >= ESC.x0 && z < ESC.zLow) return x > ESC.x1 ? PAT.y : Math.min(PAT.y, (Math.ceil((ESC.zLow - z) / dp - 1e-6) * PAT.y) / ESC.n);
    return 0;
  };

  return {
    chapter: 5,
    name: 'Bem Encerado', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C5_ENCERADO.legenda,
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
    start: V(SALA.mundo.entrada.x, PAT.y, Z0 + 0.8),
    startYaw: Math.PI,
    fog: { color: '#090815', near: 18, far: 44 },
    ambient: { color: 0x70709c, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes],
    ambience: {
      size: 0.7,
      // (docs/cap5/som.md) seco e cuidado: nenhuma gota; a pedra encerada devolve claro e de perto
      quarto: { air: 0.01, trickle: 0, trickleNear: 0, dripBase: 0, windTone: 0.45, verbLP: 9000, nearK: 1.35, sizeK: 0.85, caverna: 0.03 },
      // (junto do nicho, nada solto soa: quem pega a folha não pode ouvir coisa nenhuma atrás de si)
      silencio: () => Math.hypot(ctx.player.pos.x - NI.x, ctx.player.pos.z - PAT.z1) < 4,
      raros: [
        { som: 'c5lustra', cada: [45, 100], x: X0 - 1, y: 0.5, z: Z1 + 1, r: 34, v: 1.3, quando: () => !puxada },
        { som: 'c5forte', cada: [30, 75], x: -7.1, y: 3, z: SALA.correntes[0].z, r: 13, v: 1.2, quando: () => !puxada },
        { som: 'c5fraco', cada: [26, 70], x: -6.4, y: 0.1, z: SALA.correntes[1].z, r: 11, v: 1.2, quando: () => !puxada },
      ],
    },
    surfaceAt: () => 'stone',
    eco: true,
    entao: true,
    paradas: () => PARS,
    // (com o relógio andando o dado está preso: o rastro é o que era quando a alavanca desceu)
    get polido() {
      return puxada ? [] : polido;
    },
    pressaDaLuz: () => (puxada ? pressa(tempo) : 1),
    interactables: [
      {
        pos: V(SALA.alavanca[0], 1.0, SALA.alavanca[1]),
        r: 1.9,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => !puxada && !parando() && !correndo() && ctx.dark() <= 0.02,
        use: puxar,
      },
      {
        pos: V(X1 - 0.3, 1.3, SALA.mundo.saida.z),
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && !tocou && ctx.dark() <= 0.02 && olhaPara(ctx, 1, 0),
        use: () => {
          tocou = true;
          ctx.recusa();
        },
      },
      {
        pos: V(leaf.position.x, 0.6, leaf.position.z),
        r: 1.9,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => leaf.visible && nichoK > 0.7,
        use: () => {
          tomada = true;
          leaf.visible = false;
          diary.addPage(NI.folha);
          ctx.sfx('gem');
        },
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      for (const e of ecos) e.update(t);
      alav.anda(puxada, dt);
      arte.anda(t);
      for (const q of tambores) q.anda(dt);
      // os tambores perdem o que mostravam: a 1ª vez espera o jogador estar ali, sem nada na tela; depois, a luz voltar
      if (volta >= 0 && ctx.here() && !ctx.paused() && ctx.dark() <= 0.02) {
        const antes = volta;
        volta += dt;
        if (antes < 1.6 && volta >= 1.6) for (const q of tambores) q.giro += (q.comeco - q.n + DENTES) % DENTES || DENTES;
        if (volta >= 2.8) {
          for (const q of tambores) {
            q.n = q.comeco;
            q.giro = q.ang = q.comeco;
            poeRoda(q);
          }
          volta = -1;
        }
      }
      for (const q of tambores) {
        if (q.ang === q.giro) continue;
        const v = volta >= 0 ? 5.5 : 7 * pressa(tempo);
        const de = Math.floor(q.ang);
        q.ang = Math.min(q.giro, q.ang + v * dt);
        if (volta >= 0 && Math.floor(q.ang) > de) {
          soa(`${Math.floor(q.ang) % DENTES ? 'dente' : 'cai'}${tambores.indexOf(q)}`, q.p, 0.4);
          if (!(Math.floor(q.ang) % DENTES)) q.bate();
        }
        poeRoda(q);
      }
      if (puxada) {
        tempo += dt;
        if (veio !== null) {
          if (!solved && veio) {
            solved = true;
            ctx.sfx('door');
            ctx.entao.limpar();
          } else if (!solved && !tocou) {
            tocou = true;
            ctx.recusa();
          }
        }
        morta = ctx.entao.luzes === 0 ? morta + dt : 0;
        if (morta > 0.7 && !tocou) {
          if (solved || nestaVolta) {
            // (nada a recusar: o relógio para, espera e volta ao começo)
            if (morta > 3) {
              soa('alavancaSobe', V(SALA.alavanca[0], 1, SALA.alavanca[1]));
              poeInicio(true);
            }
          } else {
            tocou = true;
            ctx.recusa();
          }
        }
      }
      veio = null;
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
      if (nichoOn && nichoK < 1) {
        nichoK = Math.min(1, nichoK + dt / 1.6);
        poeNicho();
      }
    },
    reset() {
      poeInicio(true);
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    // (L3) a recusa: os tambores mostram outra vez a memória, e a perdem quando a luz volta
    recomecar() {
      poeInicio(true);
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a porta aberta; o nicho, se a folha já foi pega
    skip() {
      poeInicio(false);
      solved = true;
      doorK = 1;
      door.setOpen(1);
      nichoOn = tomada;
      nichoK = tomada ? 1 : 0;
      poeNicho();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
