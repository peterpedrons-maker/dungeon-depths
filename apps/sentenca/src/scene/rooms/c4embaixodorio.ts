// CAPÍTULO 4 · SALA 15 · EMBAIXO DO RIO (docs/cap4/puzzles.md §15; docs/cap4/planta.md §4; PUZZLES.md Sala 76; `tools/verify_c4_embaixodorio.mjs`).
// OS ECOS COMO PEÇA (TROCA): A FILA QUE PASSA A FRASE ADIANTE. Publicada em 23/12.
// O LUGAR: uma galeria baixa por baixo do rio do abismo; a água pinga do teto. Ao longo da parede leste, sete ECOS sentados em bancos de pedra, um atrás do
// outro. Na ponta norte, uma PEDRA com a frase talhada, «ALGUÉM DIZER EU VER VOCÊ CONFIRMADO». Em cima de cada eco, a laje lisa em que ele diz, em
// pontos de luz, o que ouviu do de antes. Na ponta sul, a porta (a argola), com a lei na verga: «ANTES IGUAL DEPOIS CONFIRMADO».
// A REGRA (src/scene/filaEcos.js, a MESMA do verificador): cada eco repete a frase com UMA mania, em vez de uma palavra diz outra; se a palavra dele não
// está na frase, ele a repete inteira. Duas palavras que viram a mesma nunca mais se separam. A Troca leva o banco com quem está sentado nele.
// A SOLUÇÃO (PUZZLES.md Sala 76): a ordem em que a frase sai como entrou, uma só entre 5.040. «Tentar abrir». Errado: a recusa (o escuro, os ecos de volta).
// A ARTE (cenógrafo): `rooms/c4rioArte.ts` (o lugar e a forma dos bancos); a frase, a verga, o nome na tela e a legenda passam pelo `narrador`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { lerpPose, makeEco, type Eco, type EcoPose } from '../ecos';
import { blocoGeo, c4Mats, colarChao, malhaTeto, solido, tetoRocha } from './c4kit';
import { arteRio, bancoEco } from './c4rioArte';
import { lanternaMalha } from './c4obraparada';
import { criaLuzFria } from '../luzfria';
import { planPlace } from '../plan';
import { filaEcos } from '../filaEcos';
import { drawGlyph } from '../../book/font';
import { crispGlyphMips } from '../glyphtex';
import { glyphsOf } from '../../story/lexicon';
import type { Box, Casa, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argolaNaPorta } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §15.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 17,7 + x e
// y = -10 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-98 no mundo); a entrada (norte) fica 1 m acima, num patamar.
const SALA = {
  "sala": "Embaixo do Rio",
  "planta": {"nivel": -98, "largura": 7.4, "comprimento": 16, "teto": 5.5},
  "caixa": {"X0": -3.7, "X1": 3.7, "Z0": -16, "Z1": 0},
  "mundo": {"origem": [17.7, -10.0], "nota": "x do mundo = 17,7 + x; y do mundo = -10 + z (planta_cap4.py: a sala 15 em x 14 a 21,4, y -26 a -10)", "entrada": {"parede": "N", "x": -0.2, "de": "a s14; entra-se a -97, 1 m acima do chão: o patamar"}, "saida": {"parede": "S", "x": -0.2, "para": "a s16, no chão (-98): a porta que julga"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "patamar": {"rect": [-2.2, -16.0, 1.8, -14.3], "y": 1.0, "degraus": {"z1": -12.8, "n": 6}, "nota": "os degraus descem para o sul"},
  "frase": ["alguem", "dizer", "eu", "ver", "voce"],
  "pedra": {"p": [3.7, 2.15, -14.65], "o_que_e": "a pedra do começo, na parede leste: a frase talhada, com o CONFIRMADO (quica)"},
  "lugares": [
    {"id": "L1", "p": [3.0, -12.4]},
    {"id": "L2", "p": [3.0, -10.65]},
    {"id": "L3", "p": [3.0, -8.9]},
    {"id": "L4", "p": [3.0, -7.15]},
    {"id": "L5", "p": [3.0, -5.4]},
    {"id": "L6", "p": [3.0, -3.65]},
    {"id": "L7", "p": [3.0, -1.9]}
  ],
  "laje": {"y": 2.15, "largura": 1.62, "altura": 0.46, "passo": 0.31, "o_que_e": "a laje lisa em cima de cada lugar, onde o eco diz a frase em pontos de luz"},
  "ecos": [
    {"id": "A", "mania": ["eu", "ele"], "nome": [0, 1, 3, 7]},
    {"id": "B", "mania": ["alguem", "eu"], "nome": [2, 4, 5, 6]},
    {"id": "C", "mania": ["voce", "alguem"], "nome": [1, 5, 6, 8]},
    {"id": "D", "mania": ["voce", "ele"], "nome": [0, 2, 7]},
    {"id": "E", "mania": ["alguem", "voce"], "nome": [3, 4, 8]},
    {"id": "F", "mania": ["eu", "alguem"], "nome": [0, 5, 7, 8]},
    {"id": "G", "mania": ["ele", "eu"], "nome": [1, 2, 3, 6]}
  ],
  "inicio": {"L1": "B", "L2": "G", "L3": "E", "L4": "F", "L5": "D", "L6": "A", "L7": "C"},
  "verga": {"frase": ["antes", "igual", "depois", "conf"], "y": 3.55},
  "julgamento": "«Tentar abrir» a porta da parede sul (olhando para ela, a da argola): o que o último eco diz é, palavra por palavra, o que a pedra do começo diz; aceita: a porta sobe e fica; senão, ctx.recusa({ entrada: true }) e os ecos voltam aos lugares",
  "custo": {"toque": 4, "andar": 4, "tentar": 6, "recusa": 6, "pensar": 18}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const R = filaEcos(SALA);
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PY = SALA.patamar.y;
const DG = { z0: PZ1, z1: SALA.patamar.degraus.z1, n: SALA.patamar.degraus.n };
const dg = (DG.z1 - DG.z0) / DG.n;
const LJ = SALA.laje;
const BANCO = { w: 0.72, h: 0.44 };
const PASSA = 0.42; // (s) o tempo que a frase leva de um eco ao outro
const SOLUCAO: Record<string, string> = { L1: 'A', L2: 'B', L3: 'C', L4: 'D', L5: 'E', L6: 'F', L7: 'G' };

// uma palavra em PONTOS DE LUZ (a escrita dos ecos: branco-palha): o glifo desenhado e depois furado em pontilhado, com um halo fraco
const luzMemo = new Map<string, THREE.MeshBasicMaterial>();
function palavraLuz(w: string) {
  const ja = luzMemo.get(w);
  if (ja) return ja;
  const N = 64;
  const gs = glyphsOf(w);
  const c = document.createElement('canvas');
  c.width = N * gs.length;
  c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  gs.forEach((gl, i) => drawGlyph(g, gl, N * (i + 0.5), N / 2, N, '#ffffff'));
  const src = g.getImageData(0, 0, c.width, N);
  const out = g.createImageData(c.width, N);
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < c.width && y < N && src.data[(y * c.width + x) * 4 + 3] > 60;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < c.width; x++) {
      const o = (y * c.width + x) * 4;
      const miolo = on(x, y);
      const perto = miolo || on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1);
      if (!perto) continue;
      const k = miolo ? ((x + y) % 2 ? 1 : 0.78) : (x + 2 * y) % 3 === 0 ? 0.45 : 0;
      if (!k) continue;
      out.data[o] = 232 * k;
      out.data[o + 1] = 230 * k;
      out.data[o + 2] = 206 * k;
      out.data[o + 3] = 255;
    }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  crispGlyphMips(t);
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35, depthWrite: false, fog: false });
  luzMemo.set(w, m);
  return m;
}

export function buildC4EmbaixoDoRio(ctx: Ctx): Room {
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
    c.position.set(0, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, M.dressed, boxes, rects, X1, 0, Z0 - 0.6, X1 + 0.6, H, Z1 + 0.6); // o leste (a parede dos ecos, lavrada)
  solido(B, M.rock, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste (a rocha)
  solido(B, M.rock, boxes, [], X0, 0, Z0 - 0.45, X1, PY, Z0); // o pé da parede da entrada
  rects.push([X0, Z0 - 0.45, X1, Z0, PY - 0.01]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PY, h: H - PY, wallMat: M.rock, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const comS16 = !!planPlace('Céu Pequeno'); // i18n-ok (chave da planta: sem a s16, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS16, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);

  // ══ O PATAMAR e os degraus (para o sul) ══
  solido(B, M.dressed, boxes, rects, PX0, 0, PZ0, PX1, PY, PZ1);
  for (let k = 0; k < DG.n; k++) {
    const za = DG.z0 + k * dg;
    const top = ((DG.n - k) * PY) / (DG.n + 1);
    B.stone(PX1 - PX0, top, dg + 0.02, M.dressed, (PX0 + PX1) / 2, top / 2, za + dg / 2);
    boxes.push({ min: V(PX0, 0, za), max: V(PX1, top, za + dg) });
    rects.push([PX0, za, PX0 + 0.06, za + dg, top], [PX1 - 0.06, za, PX1, za + dg, top]);
  }
  for (const x of [PX0, PX1 - 0.18]) {
    B.stone(0.18, 0.3, PZ1 - PZ0, M.collar, x + 0.09, PY + 0.15, (PZ0 + PZ1) / 2);
    boxes.push({ min: V(x, PY, PZ0), max: V(x + 0.18, PY + 0.3, PZ1) });
    rects.push([x, PZ0, x + 0.18, PZ1]);
  }

  // ══ A PEDRA DO COMEÇO, as sete LAJES e os sete LUGARES (o colar quadrado no chão) ══
  const moldura = (z: number, w: number) => {
    const m = new THREE.Mesh(blocoGeo(0.1, LJ.altura + 0.16, w + 0.12, Math.round(-z * 100)), M.stone);
    m.position.set(X1 - 0.05, LJ.y, z);
    B.add(m);
    boxes.push({ min: V(X1 - 0.1, LJ.y - LJ.altura / 2 - 0.08, z - w / 2 - 0.06), max: V(X1, LJ.y + LJ.altura / 2 + 0.08, z + w / 2 + 0.06) });
  };
  moldura(SALA.pedra.p[2], 2.44);
  kit.inscribe({ words: [...SALA.frase, 'conf'], x: X1 - 0.108, y: LJ.y, z: SALA.pedra.p[2], nx: -1, nz: 0, size: 0.29, age: 0.3, seed: 15101 });
  const quad = new THREE.PlaneGeometry(1, 1).rotateY(-Math.PI / 2);
  const falas = SALA.lugares.map((l) => {
    const z = l.p[1];
    moldura(z, LJ.largura);
    const e = new THREE.Mesh(new THREE.PlaneGeometry(LJ.largura - 0.06, LJ.altura - 0.02).rotateY(-Math.PI / 2), M.dark);
    e.position.set(X1 - 0.104, LJ.y, z);
    e.userData.noCollide = true;
    B.add(e);
    colarChao(B, M, l.p[0], z, BANCO.w + 0.06);
    // (quem lê olha para o leste: a direita dele é o sul, +z; a frase e a fila correm para o mesmo lado, da pedra para a porta)
    return SALA.frase.map((w, i) => {
      const m = new THREE.Mesh(quad, palavraLuz(w));
      const n = glyphsOf(w).length;
      m.position.set(X1 - 0.112, LJ.y, z + (i - (SALA.frase.length - 1) / 2) * LJ.passo);
      m.scale.set(1, 0.33, 0.33 * n);
      m.userData.noCollide = true;
      m.userData.noPlan = true;
      m.userData.noShadow = true;
      kit.group.add(m);
      return m;
    });
  });
  const verga = kit.inscribe({ words: SALA.verga.frase, x: SALA.mundo.saida.x, y: SALA.verga.y, z: Z1 - 0.03, nx: 0, nz: -1, size: 0.32, plaque: true, age: 0.3, seed: 15102 });
  void verga;

  // ══ OS SETE ECOS, cada um no seu banco (o banco leva o nome dele em pontos: é assim que se sabe quem é quem) ══
  interface Sentado {
    id: string;
    banco: THREE.Group;
    fig: Eco;
    pose: EcoPose;
    yaw: number;
    fala: number; // (s) até quando está dizendo
  }
  const OUVE: EcoPose = { sit: 1, seat: BANCO.h, lean: 0.1, head: 0.25, armR: [0.5, 0.1, 0.5], armL: [0.5, 0.1, 0.5] };
  const DIZ: EcoPose = { sit: 1, seat: BANCO.h, lean: 0.3, head: -0.05, armR: [1.7, 0.25, 1.5], armL: [0.5, 0.1, 0.5] };
  const FIG: Record<string, Sentado> = {};
  SALA.ecos.forEach((e, i) => {
    const banco = bancoEco(M, BANCO.w, BANCO.h, e.nome, 15200 + i);
    kit.group.add(banco);
    const fig = makeEco({ x: 0, z: 0, yaw: 0, keys: [[0, OUVE]], period: 1, n: 300, seed: 15300 + i * 19, gain: 1.85, limbs: 3.2 });
    kit.group.add(fig.points);
    FIG[e.id] = { id: e.id, banco, fig, pose: OUVE, yaw: -Math.PI / 2, fala: -1 };
  });

  // ══ O ESTADO: quem está em cada lugar, e o que cada laje mostra (a frase anda de eco em eco) ══
  const em: Record<string, string> = {};
  let solved = false;
  let doorK = 0;
  let onda = -1; // o índice do lugar em que a frase está agora (-1 = parada)
  let tOnda = 0;
  let descansa = 9; // (s) até a próxima vez que a frase passa sozinha
  let mudou = false; // (a onda de agora leva uma frase nova: as lajes trocam quando ela chega)
  const mostra = (i: number, f: string[]) =>
    falas[i].forEach((m, k) => {
      m.material = palavraLuz(f[k]);
      m.scale.z = 0.33 * glyphsOf(f[k]).length;
    });
  const casaBox: Record<string, Box> = Object.fromEntries(SALA.lugares.map((l) => [l.id, { min: V(l.p[0] - BANCO.w / 2, 0, l.p[1] - BANCO.w / 2), max: V(l.p[0] + BANCO.w / 2, BANCO.h, l.p[1] + BANCO.w / 2) }]));
  const aplica = () => {
    for (const l of SALA.lugares) {
      const f = FIG[em[l.id]];
      f.banco.position.set(l.p[0], 0, l.p[1]);
      f.fig.points.position.set(l.p[0], 0, l.p[1]);
    }
  };
  const poeInicio = () => {
    Object.assign(em, SALA.inicio);
    solved = false;
    doorK = 0;
    door.setOpen(0);
    onda = -1;
    descansa = 5;
    mudou = false;
    aplica();
    R.vozes(em).forEach((f, i) => mostra(i, f));
  };
  poeInicio();

  const casas: Casa[] = SALA.lugares.map((l) => ({
    id: l.id,
    especie: 'coisa',
    colar: 'quadrado',
    ponto: V(l.p[0], 0.75, l.p[1]),
    caixa: [l.p[0] - 0.5, 0, l.p[1] - 0.44, l.p[0] + 0.44, 1.4, l.p[1] + 0.44],
    conteudo: () => em[l.id],
    ativa: () => !solved,
    corpo: () => [FIG[em[l.id]].banco],
  }));

  // O JULGAMENTO: «Tentar abrir» a porta (olhando para ela, a da argola)
  const interactables: Interactable[] = [
    {
      pos: V(SALA.mundo.saida.x, 1.2, Z1 - 0.7),
      r: 1.9,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.aim().d.z > 0.4,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        if (R.aceita(em)) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa({ entrada: true });
      },
    },
  ];

  // ══ A LUZ: a lanterna da porta, o cristal do teto (três cachos) e o rio que pinga ══
  {
    const lt = lanternaMalha(M.iron, kit);
    const lx = SALA.mundo.saida.x - 2.1;
    lt.position.set(lx, 3.1, Z1 - 0.35);
    kit.group.add(lt);
    B.stone(0.05, 0.05, 0.4, M.iron, lx, 3.12, Z1 - 0.2);
    boxes.push({ min: V(lx - 0.18, 2.5, Z1 - 0.55), max: V(lx + 0.18, 3.16, Z1) });
    kit.light(lx + 0.6, 2.8, Z1 - 1.7, 0xffb070, 25).range = 8; // (forte: da entrada, ela é quem mostra a saída)
  }
  const lf = criaLuzFria({ seed: 15401, longe: SALA.lugares.map((l) => [X1, LJ.y, l.p[1], 1.3] as [number, number, number, number]) });
  const PINGA: [number, number][] = [[-1.6, -11.4], [-2.4, -7.6], [-1.2, -3.8]];
  const frias = PINGA.map(([x, z], i) => {
    lf.cacho(V(x, H + 0.05, z), V(0, -1, 0), 0.55 - i * 0.08, { quantos: 6, abre: 0.6 });
    const l = kit.light(x + 0.9, H - 1.2, z, 0x9ad8bc, 27);
    l.range = 9;
    return l;
  });
  const { barril } = arteRio({
    kit, B, M, boxes, rects, caixa: SALA.caixa, H, lugares: SALA.lugares.map((l) => l.p[1]), pinga: PINGA, patamar: { x0: PX0, x1: PX1, z1: PZ1 }, lf, frias,
    som: (k, p, a) => {
      if (ctx.here() && !ctx.paused() && ctx.dark() <= 0) ctx.sfx('lugar4', k, p, Math.max(0, 1 - Math.hypot(ctx.player.pos.x - p.x, ctx.player.pos.z - p.z) / a));
    },
  });

  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 15501, sobe: 0.9, fixos: PINGA.map(([x, z]) => [x, z, 0.6] as [number, number, number]) }), M.rockTeto));

  const estado = () => ({ em: { ...em }, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__fila = () => ({ ...estado(), vozes: R.vozes(em).map((f) => f.join(' ')), aceita: R.aceita(em), onda });

  const groundY = (x: number, z: number) => {
    if (x > PX0 && x < PX1 && z <= PZ1) return PY;
    if (x > PX0 && x < PX1 && z > DG.z0 && z < DG.z1) return ((DG.n - Math.min(DG.n - 1, Math.floor((z - DG.z0) / dg))) * PY) / (DG.n + 1);
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Embaixo do Rio', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('O rio passa por cima.', 'The river runs overhead.', 'El río pasa por encima.'), // (narrador, docs/cap4/textos.md §16.2: a causa embaixo do efeito)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PY,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(SALA.mundo.entrada.x, PY, Z0 + 0.9),
    startYaw: Math.PI, // (de frente para o sul: a fila à esquerda, a porta no fim)
    fog: { color: '#050404', near: 10, far: 32 },
    ambient: { color: 0x6c96ae, intensity: 3.0 },
    boxes: [...boxes, ...Object.values(casaBox), ...kit.boxes],
    interactables,
    // (o rio do abismo corre em cima do teto: o grave dele na galeria inteira, e a queda longe, atrás da pedra)
    ambience: { size: 0.6, drips: PINGA.map(([x, z]) => ({ x, y: 0, z })), fontes: [{ som: 'rio', x: 0, y: H, z: (Z0 + Z1) / 2, r: 26, v: 1.3, lp: 520 }, { som: 'queda', x: 0, y: H + 4, z: Z0, r: 24, v: 0.3, lp: 380 },
      // (docs/cap4/som.md) a calha caindo no barril, e o rego rente à rocha, do norte ao ralo (só para quem chega perto dele)
      { som: 'bica', x: barril.x, y: barril.y, z: barril.z, r: 8, v: 0.8, lp: 2400, tom: 0.84 }, { som: 'canal', x: X0 + 0.46, y: 0.02, z: Z0, ate: [X0 + 0.46, 0.02, Z1], r: 5.5, v: 0.7, lp: 1700 }],
      raros: [{ som: 'travessa', cada: [60, 140] }] },
    autoAim: { raio: 12, chega: true }, // (a galeria inteira: com 7 m, quem mirava o último banco de longe pegava o vizinho dele)
    casas: () => casas,
    trocar(a, b) {
      [em[a], em[b]] = [em[b], em[a]];
      aplica();
      // a frase volta a passar a partir do primeiro que mudou
      onda = Math.min(R.LUGARES.indexOf(a), R.LUGARES.indexOf(b)) - 1;
      tOnda = PASSA * 0.4;
      mudou = true;
      return { a: [FIG[em[a]].banco], b: [FIG[em[b]].banco], som: ['banco', 'banco'] };
    },
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.85), ...entrance.rects(), ...SALA.lugares.map((l) => [l.p[0] - 0.5, l.p[1] - 0.42, l.p[0] + 0.42, l.p[1] + 0.42, 1.4] as Rect)],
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
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      // A FRASE PASSA: de tempos em tempos sozinha, e logo que alguém muda de lugar; cada eco se inclina para o seguinte quando ela chega nele
      if (onda >= -1 && (onda >= 0 || mudou)) {
        tOnda -= dt;
        if (tOnda <= 0) {
          onda++;
          if (onda >= R.LUGARES.length) {
            onda = -1;
            mudou = false;
            descansa = 11;
          } else {
            tOnda = PASSA;
            const f = FIG[em[R.LUGARES[onda]]];
            f.fala = t + PASSA * 2.2;
            if (mudou) mostra(onda, R.vozes(em)[onda]);
            const [x, z] = SALA.lugares[onda].p;
            if (ctx.here()) ctx.sfx('lugar4', 'passa', V(x, 1.2, z), 0.25 + 0.5 * Math.max(0, 1 - Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z) / 9));
          }
        }
      } else if ((descansa -= dt) <= 0) {
        onda = 0;
        tOnda = PASSA;
        FIG[em[R.LUGARES[0]]].fala = t + PASSA * 2.2;
      }
      for (const l of SALA.lugares) {
        const f = FIG[em[l.id]];
        const falando = t < f.fala;
        const kk = 1 - Math.exp(-dt * 6);
        f.pose = lerpPose(f.pose, falando ? DIZ : OUVE, kk);
        const yaw = falando ? -0.75 : -Math.PI / 2; // (diz virado para o de depois, ao sul)
        f.yaw += (yaw - f.yaw) * kk;
        f.fig.gesto([[0, { ...f.pose, lean: (f.pose.lean ?? 0) + 0.02 * Math.sin(t * 1.2 + l.p[1]) }]], 1, true);
        f.fig.points.rotation.y = f.yaw;
        f.fig.update(t);
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.4);
        door.setOpen(doorK);
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: os sete de volta aos lugares do começo
    recomecar() {
      if (solved) return;
      poeInicio();
      ctx.troca.limpar();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a fila na ordem certa, a porta aberta
    skip() {
      Object.assign(em, SOLUCAO);
      aplica();
      R.vozes(em).forEach((f, i) => mostra(i, f));
      onda = -1;
      mudou = false;
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
