// CAPÍTULO 4 · SALA 17 · QUATRO LINHAS (docs/cap4/puzzles.md §17; docs/cap4/planta.md §4 e §7; docs/ROTEIRO_CENAS_4-7.md C4.8; PUZZLES.md Sala 78;
// `tools/verify_c4_quatrolinhas.mjs`). A PORTA-PUZZLE DO FIM DO CAPÍTULO E O ALTAR DO DESLIZAR. Publicada em 23/12.
// O LUGAR: embaixo, um salão; na parede do sul, a PORTA (uma laje de pedra que ocupa o vão da escada) com quatro linhas. Atrás dela, a escada sobe 8 m até o
// alto: na parede oeste, o ALTAR; na leste, a porta que dá na rua do canal da cidade (a s10), a 20 m do elevador.
// A REGRA (src/scene/portaConta.js, a MESMA do verificador): cada linha diz «PORTA DIZER n X», e é verdade se X está escrita n vezes em TUDO o que a porta
// diz: a verga, as quatro linhas (elas mesmas) e as marcas das ombreiras, que só se leem à luz do braseiro de cada lado. Mudar uma linha muda a conta das
// outras. A frase da porta se mexe de três jeitos: números TALHADOS (a Troca), BLOCOS que giram (um toque na lousa-painel) e casas lisas (o giz).
// O JULGAMENTO: «Tentar abrir» (a argola). Aceita: a laje desce e a escada fica livre. Errado: a recusa (o escuro, tudo de volta, os braseiros apagados).
// O ALTAR: o ritual de sempre (`c2altareco.ts`), com as quatro linhas da acusação juntas no tampo, a virada (`story/c4fim.ts`), o glifo SEGUIR e a face 5
// (o marco `deslizar`). Ele só racha quando o jogador chega ao alto. Depois, a porta leste abre e fica: a volta à cidade.
// A ARTE (cenógrafo): `rooms/c4linhasArte.ts` (o lugar). Perto da porta nada se acrescenta: cada coisa a mais pode ser lida como dita por ela.
import * as THREE from 'three';
import { buildDoor, buildEntrance, CORRIDOR, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { trocaPalavras, type Inscription } from '../inscription';
import { blocoGeo, c4Mats, caixaM, malhaTeto, solido, tetoRocha } from './c4kit';
import { arteLinhas } from './c4linhasArte';
import { lanternaMalha } from './c4obraparada';
import { casaPontos, lerCasa, type CasaPontos } from './c4casaPontos';
import { makeAltarEco } from './c2altareco';
import { makeBrazier } from '../brazier';
import { criaLuzFria } from '../luzfria';
import { planPlace } from '../plan';
import { portaConta } from '../portaConta';
import { drawGlyph } from '../../book/font';
import { crispGlyphMips } from '../glyphtex';
import { glyphsOf, LEX } from '../../story/lexicon';
import { chapter } from '../../story/chapters';
import { C4_LINHA4, C4_VIRADA } from '../../story/c4fim';
import { sinoChama } from './c4historia';
import type { Box, Casa, Ctx, Interactable, Painel, PainelAlvo, Rect, Room } from '../types';
import { T } from '../../i18n';
import { argola } from '../argola'; // (§245) a porta que julga

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §17.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 11,7 + x e
// y = 28 + z (o giro 'N' da planta, src/scene/planta_cap4.json). O y 0 é o ALTO (o altar e a saída, -92 no mundo); o salão da porta fica a -8 (-100).
const SALA = {
  "sala": "Quatro Linhas",
  "planta": {"nivel": -100, "largura": 16.6, "comprimento": 22, "teto": 14},
  "caixa": {"X0": -8.3, "X1": 8.3, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [11.7, 28.0], "alto": -92, "nota": "x do mundo = 11,7 + x; y do mundo = 28 + z (planta_cap4.py: a sala 17 em x 3,4 a 20, y 6 a 28); o y 0 da sala é o alto da escada (-92)", "entrada": {"parede": "N", "x": -3.7, "de": "a s16, no salão de baixo (-100)"}, "saida": {"parede": "E", "z": -11.0, "para": "a rua do canal da s10 (z -33 dela), no alto (-92)"}},
  "chao": -8,
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "muro": {"z0": -13.0, "z1": -12.4, "o_que_e": "o muro que separa o salão da escada; o vão dele é a porta"},
  "porta": {"x0": -2.2, "x1": 2.2, "h": 3.6, "argola": [1.86, 1.2]},
  "escada": {"x0": -2.2, "x1": 2.2, "z0": -12.4, "z1": -2.6, "n": 24},
  "altar": {"z": -5.0, "w": 1.6, "d": 0.95, "h": 0.95},
  "pontos": {"n1": [4], "n2": [0, 8], "n3": [0, 4, 8], "n4": [0, 2, 6, 8], "n5": [0, 2, 4, 6, 8]},
  "verga": ["porta", "dizer", "verdade", "conf"],
  "comeco": ["porta", "dizer"],
  "linhas": [
    {"y": 2.95, "n": {"tipo": "troca", "id": "T1"}, "x": {"tipo": "gira", "id": "B1"}},
    {"y": 2.33, "n": {"tipo": "giz", "id": "G1"}, "x": {"tipo": "troca", "id": "T2"}},
    {"y": 1.71, "n": {"tipo": "troca", "id": "T3"}, "x": {"tipo": "giz", "id": "G2"}},
    {"y": 1.09, "n": {"tipo": "gira", "id": "B2"}, "x": {"tipo": "troca", "id": "T4"}}
  ],
  "colunas": {"x": 0.35, "passo": 0.62, "nota": "quem lê olha para o sul: a 1ª palavra é a do leste"},
  "blocos": {
    "B1": ["brasa", "dizer", "porta", "n5", "pedra", "n2"],
    "B2": ["n2", "n5", "verdade", "n1", "pedra", "n4"]
  },
  "ombreiras": [
    {"lado": "E", "x": 3.5, "y": 1.95, "frase": ["porta", "pedra", "n4", "conf"], "braseiro": [4.6, -14.3]},
    {"lado": "W", "x": -3.5, "y": 1.95, "frase": ["porta", "pedra", "n3", "conf"], "braseiro": [-4.6, -14.3]}
  ],
  "inicio": {"t": {"T1": "n4", "T2": "n5", "T3": "n3", "T4": "n4"}, "gira": {"B1": 0, "B2": 5}, "luz": [false, false]},
  "julgamento": "«Tentar abrir» a porta (a argola): as quatro linhas são verdade ao mesmo tempo sobre tudo o que a porta diz e se lê; aceita: a laje desce no chão e fica; senão, ctx.recusa({ entrada: true }): os números, os blocos, o giz e os braseiros voltam ao começo",
  "custo": {"toque": 3, "giro": 1.2, "giz": 6, "fogo": 6, "tentar": 5, "recusa": 6, "volta": 6, "pensar": 30}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const F = SALA.chao;
const H = SALA.planta.teto + F; // (o teto, contado do alto da escada)
const REGRA = portaConta(SALA);
const MU = SALA.muro;
const PO = SALA.porta;
const ES = SALA.escada;
const run = (ES.z1 - ES.z0) / ES.n;
const FZF = MU.z0 - 0.04; // a face da laje
const colX = (c: number) => SALA.colunas.x + (1.5 - c) * SALA.colunas.passo;
const FAM = (w: string) => LEX[w]?.fam ?? '';
const RESP = { t: { T1: 'n3', T2: 'n4', T3: 'n4', T4: 'n5' }, gira: { B1: 4, B2: 3 } }; // (o `skip`: as linhas como ficam resolvidas)

// uma palavra TALHADA na face de um bloco (o sulco escuro e a cal), numa imagem só
const talhaMemo = new Map<string, THREE.MeshLambertMaterial>();
function talhada(w: string) {
  const ja = talhaMemo.get(w);
  if (ja) return ja;
  const N = 80;
  const gs = glyphsOf(w);
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d')!;
  const tam = N / gs.length;
  for (const [r, cor] of [[2.4, '#14100e'], [1.1, '#e4dcc6']] as const)
    for (let a = 0; a < 10; a++) {
      const dx = Math.round(Math.cos((a / 10) * Math.PI * 2) * r);
      const dy = Math.round(Math.sin((a / 10) * Math.PI * 2) * r);
      gs.forEach((gl, i) => drawGlyph(g, gl, tam * (i + 0.5) + dx, N / 2 + dy, tam, cor));
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  crispGlyphMips(t);
  const m = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22 });
  talhaMemo.set(w, m);
  return m;
}

export function buildC4QuatroLinhas(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ OS CHÃOS, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, MU.z1, F, M.slabs, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set(0, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, M.dressed, boxes, rects, X0 - 0.6, F, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, M.rock, boxes, rects, X0 - 0.6, F, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.dressed, boxes, [], X1, F, Z0 - 0.6, X1 + 0.6, 0, Z1 + 0.6); // o leste, abaixo da porta da saída
  rects.push([X1, Z0, X1 + 0.6, Z1, -0.01]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: F, h: H - F, wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: entryFrame('B', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const saida = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: !!planPlace('Os Que Ficaram'), wallMat: M.dressed, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) }); // i18n-ok (chave da planta: a cidade)

  // ══ O MURO, com o vão da porta; os dois maciços e o patamar do alto (y 0), a escada no meio ══
  const TOPO = 0.5; // (o muro sobe meio metro acima do alto: é o parapeito de quem está lá em cima)
  solido(B, M.dressed, boxes, rects, X0, F, MU.z0, PO.x0, TOPO, MU.z1);
  solido(B, M.dressed, boxes, rects, PO.x1, F, MU.z0, X1, TOPO, MU.z1);
  solido(B, M.dressed, boxes, [], PO.x0, F + PO.h, MU.z0, PO.x1, TOPO, MU.z1);
  rects.push([X0, MU.z0, X1, MU.z1, undefined, -1]);
  solido(B, M.dressed, boxes, rects, X0, F, MU.z1, ES.x0, 0, Z1);
  solido(B, M.dressed, boxes, rects, ES.x1, F, MU.z1, X1, 0, Z1);
  solido(B, M.dressed, boxes, rects, ES.x0, F, ES.z1, ES.x1, 0, Z1);
  kit.add(floorPlane(X0, ES.x0, MU.z1, Z1, 0.004, M.slabs, 2 * ST));
  kit.add(floorPlane(ES.x1, X1, MU.z1, Z1, 0.004, M.slabs, 2 * ST));
  kit.add(floorPlane(ES.x0, ES.x1, ES.z1, Z1, 0.004, M.slabs, 2 * ST));
  for (let k = 0; k < ES.n; k++) {
    const za = ES.z0 + k * run;
    const top = F + ((k + 1) * -F) / ES.n;
    B.stone(ES.x1 - ES.x0, top - F, run + 0.02, M.dressed, 0, (F + top) / 2, za + run / 2);
    boxes.push({ min: V(ES.x0, F, za), max: V(ES.x1, top, za + run) });
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? ES.x0 - 0.22 : ES.x1;
    B.stone(0.22, 0.5, ES.z1 - ES.z0, M.collar, x + 0.11, 0.25, (ES.z0 + ES.z1) / 2);
    boxes.push({ min: V(x, 0, ES.z0), max: V(x + 0.22, 0.5, ES.z1) });
    rects.push([x, ES.z0, x + 0.22, ES.z1, undefined, -1]);
  }
  // a cornija do muro e as pilastras do salão
  B.stone(X1 - X0, 0.3, 0.3, M.collar, 0, TOPO - 0.15, MU.z0 - 0.1);
  boxes.push({ min: V(X0, TOPO - 0.3, MU.z0 - 0.25), max: V(X1, TOPO, MU.z0) });
  for (const x of [-6.9, 6.9]) {
    solido(B, M.dressed, boxes, [], x - 0.5, F, MU.z0 - 0.35, x + 0.5, TOPO - 0.3, MU.z0);
    rects.push([x - 0.5, MU.z0 - 0.35, x + 0.5, MU.z0, TOPO]);
  }

  // ══ A PORTA: a laje, com tudo o que é dela (desce inteira) ══
  const folha = new THREE.Group();
  kit.group.add(folha);
  const fBoxes: Box[] = [];
  const Bd = new Batch();
  // (a laje é a pedra das coisas, escura: o talhado e os blocos claros se leem nela de longe)
  const lajeM = M.stone.clone();
  lajeM.color.setHex(0x9c968c);
  {
    const l = new THREE.Mesh(blocoGeo(PO.x1 - PO.x0 - 0.04, PO.h - 0.02, 0.4, 17101), lajeM);
    l.position.set((PO.x0 + PO.x1) / 2, F + PO.h / 2, FZF + 0.2);
    l.castShadow = true;
    Bd.add(l);
    fBoxes.push({ min: V(PO.x0, F, FZF), max: V(PO.x1, F + PO.h, FZF + 0.42) });
  }
  // o aro do vão
  for (const x of [PO.x0 - 0.14, PO.x1 + 0.14]) {
    B.stone(0.28, PO.h + 0.28, 0.12, M.collar, x, F + (PO.h + 0.28) / 2, MU.z0 - 0.06);
    boxes.push({ min: V(x - 0.14, F, MU.z0 - 0.12), max: V(x + 0.14, F + PO.h + 0.28, MU.z0) });
    rects.push([x - 0.14, MU.z0 - 0.12, x + 0.14, MU.z0, -1]);
  }
  B.stone(PO.x1 - PO.x0, 0.28, 0.12, M.collar, 0, F + PO.h + 0.14, MU.z0 - 0.06);
  // AS QUATRO LINHAS: «PORTA DIZER» talhado; depois o número e a palavra, cada um do seu jeito
  const pal: Record<string, Inscription> = {}; // as casas da Troca (um número talhado em cada)
  const rasoM = new THREE.MeshLambertMaterial({ color: 0x34322e }); // (o fundo do encaixe de cada número talhado)
  const casasGiz: Record<string, CasaPontos> = {};
  interface Bloco {
    g: THREE.Group;
    faces: THREE.Mesh[];
    passo: number; // quantos quartos de volta (a face da frente = passo % 4)
    k: number; // a palavra (índice em SALA.blocos)
    ang: number;
  }
  const blocos: Record<string, Bloco> = {};
  const celaP: Record<string, THREE.Vector3> = {};
  SALA.linhas.forEach((l, i) => {
    const y = F + l.y;
    SALA.comeco.forEach((w, k) => {
      // (uma inscrição por palavra: as quatro colunas no mesmo passo)
      const ins = kit.inscribe({ words: [w], x: colX(k), y, z: FZF - 0.008, nx: 0, nz: -1, size: 0.42, age: 0.25, seed: 17110 + i * 2 + k });
      for (const p of ins.panels) folha.add(p.mesh);
    });
    for (const [c, cel] of [[2, l.n], [3, l.x]] as const) {
      const x = colX(c);
      celaP[cel.id] = V(x, y, FZF);
      if (cel.tipo === 'troca') {
        // (o encaixe raso da palavra que se troca: a mesma pedra, um dedo para dentro)
        const e = new THREE.Mesh(new THREE.PlaneGeometry(0.53, 0.53).rotateY(Math.PI), rasoM);
        e.position.set(x, y, FZF - 0.004);
        e.userData.noCollide = true;
        Bd.add(e);
        pal[cel.id] = kit.inscribe({ words: [(SALA.inicio.t as Record<string, string>)[cel.id]], x, y, z: FZF - 0.012, nx: 0, nz: -1, size: 0.42, age: 0.2, seed: 17120 + i });
        for (const p of pal[cel.id].panels) folha.add(p.mesh);
      } else if (cel.tipo === 'giz') {
        casasGiz[cel.id] = casaPontos(kit, Bd, M, fBoxes, x, y, FZF, 0, -1);
        folha.add(casasGiz[cel.id].mesh);
      } else {
        // O BLOCO QUE GIRA: um cubo num pino de ferro, saindo um palmo da laje
        const g = new THREE.Group();
        g.position.set(x, y, FZF + 0.1);
        // (o vão preto atrás dele: ele roda num oco da laje)
        const oco = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.62).rotateY(Math.PI), M.dark);
        oco.position.set(x, y, FZF - 0.004);
        oco.userData.noCollide = true;
        Bd.add(oco);
        const cubo = new THREE.Mesh(caixaM(0.44, 0.44, 0.44, 17130 + i), M.stone);
        cubo.castShadow = true;
        g.add(cubo);
        const faces = [0, 1, 2, 3].map((j) => {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), talhada('n1'));
          // (a face j olha para -z quando o bloco girou j quartos)
          const a = Math.PI - (j * Math.PI) / 2;
          m.position.set(Math.sin(a) * 0.226, 0, Math.cos(a) * 0.226);
          m.rotation.y = a;
          m.userData.noCollide = true;
          g.add(m);
          return m;
        });
        for (const s of [-1, 1]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), M.iron);
          p.position.set(x, y + s * 0.26, FZF - 0.02);
          Bd.add(p);
        }
        folha.add(g);
        fBoxes.push({ min: V(x - 0.22, y - 0.32, FZF - 0.13), max: V(x + 0.22, y + 0.32, FZF) }); // (com os pinos)
        blocos[cel.id] = { g, faces, passo: 0, k: 0, ang: 0 };
      }
    }
  });
  argola(folha, PO.argola[0], F + PO.argola[1] + 0.3, FZF - 0.004, Math.PI, { chapa: true });
  for (const m of Bd.flush(new Kit('troca'), false)) {
    folha.add(m);
    kit.surfaces.push(m);
  }
  const verga = kit.inscribe({ words: SALA.verga, x: 0, y: F + PO.h + 0.72, z: MU.z0 - 0.02, nx: 0, nz: -1, size: 0.44, plaque: true, age: 0.25, seed: 17141 });
  // AS MARCAS DAS OMBREIRAS (só se leem à luz do braseiro de cada lado)
  const marcas = SALA.ombreiras.map((o, i) => kit.inscribe({ words: o.frase, x: o.x, y: F + o.y, z: MU.z0 - 0.02, nx: 0, nz: -1, size: 0.32, age: 0.4, seed: 17150 + i, hidden: true }));
  const bras = SALA.ombreiras.map((o) => makeBrazier(kit, ctx, o.braseiro[0], o.braseiro[1], false, 1, F));
  for (const b of bras) {
    boxes.push(...b.boxes);
    rects.push([b.rect[0], b.rect[1], b.rect[2], b.rect[3], -1]);
  }
  const poeMarca = (i: number) => {
    const m = marcas[i];
    if (bras[i].lit) {
      if (m.hidden) m.reveal();
    } else if (!m.hidden) {
      m.hidden = true;
      m.panels.forEach((_, k) => m.setReveal(k, 0));
    }
  };

  // ══ O ALTAR DO DESLIZAR (na parede oeste, no alto) ══
  const AL = SALA.altar;
  const altar = makeAltarEco(kit, ctx, {
    x0: X0,
    z: AL.z,
    w: AL.w,
    d: AL.d,
    h: AL.h,
    mat: M.dressed,
    plate: V(X1 - 0.3, 1.3, SALA.mundo.saida.z),
    linha: C4_LINHA4,
    antes: [1, 2, 3].map((n) => chapter(n).line), // (as três já lidas, uma por altar: a virada é vê-las juntas)
    glifo: 'seguir', // i18n-ok (id do léxico)
    flag: 'deslizar',
    face: 5,
    pensa: C4_VIRADA,
    depois: 'porta', // i18n-ok (id do léxico)
    seed: 400,
  });
  altar.begin(false);
  const sino = sinoChama(ctx, 2, V(X1 + 14, 1, SALA.mundo.saida.z), 9, true); // (a história 2 do Contador: o sino da praça, pela rua do canal)
  boxes.push(...altar.boxes);
  rects.push(...altar.rects.map((r) => [r[0], r[1], r[2], r[3], undefined, -1] as Rect));

  // ══ O ESTADO ══
  let solved = false;
  let desce = 0; // a laje (0 em pé, 1 no chão)
  let eK = 0; // a porta da saída
  altar.onPlateDone(() => eK > 0.9);
  const giz: Record<string, number[]> = {};
  const leGiz = () => {
    for (const [id, c] of Object.entries(casasGiz)) giz[id] = lerCasa(ctx, c);
  };
  const IDS_T = Object.keys(pal);
  const agora = () => ({
    t: Object.fromEntries(IDS_T.map((id) => [id, pal[id].panels[0].id!])),
    gira: Object.fromEntries(Object.entries(blocos).map(([id, b]) => [id, b.k])),
    giz,
    luz: bras.map((b) => b.lit),
  });
  const poeBloco = (id: string, k: number) => {
    const b = blocos[id];
    b.k = k;
    b.passo = 0;
    b.ang = 0;
    b.g.rotation.y = 0;
    b.faces.forEach((f) => (f.visible = false));
    b.faces[0].visible = true;
    b.faces[0].material = talhada((SALA.blocos as Record<string, string[]>)[id][k]);
  };
  const gira = (id: string) => {
    const b = blocos[id];
    const ws = (SALA.blocos as Record<string, string[]>)[id];
    b.k = (b.k + 1) % ws.length;
    b.passo++;
    const f = b.faces[b.passo % 4];
    f.material = talhada(ws[b.k]);
    f.visible = true;
    b.faces[(b.passo + 1) % 4].visible = false;
    ctx.sfx('cap4', 'bloco', celaP[id]);
  };
  const poeTroca = (alvo: Record<string, string>) => {
    for (const a of IDS_T) {
      if (pal[a].panels[0].id === alvo[a]) continue;
      const b = IDS_T.find((x) => x !== a && pal[x].panels[0].id === alvo[a] && pal[x].panels[0].id !== alvo[x]);
      if (b) trocaPalavras(pal[a], 0, pal[b], 0);
    }
  };
  const poeLaje = (k: number) => {
    desce = k;
    folha.position.y = -k * (PO.h + 0.15);
    folha.visible = k < 0.999;
    for (const b of fBoxes) {
      const y = (b.min as THREE.Vector3 & { y0?: number }).y0 ?? b.min.y;
      const Y = (b.max as THREE.Vector3 & { y0?: number }).y0 ?? b.max.y;
      (b.min as THREE.Vector3 & { y0?: number }).y0 = y;
      (b.max as THREE.Vector3 & { y0?: number }).y0 = Y;
      b.min.y = k > 0.7 ? -80 : y;
      b.max.y = k > 0.7 ? -79 : Y;
    }
  };
  const poeInicio = () => {
    poeTroca(SALA.inicio.t);
    for (const [id, k] of Object.entries(SALA.inicio.gira)) poeBloco(id, k);
    for (const c of Object.values(casasGiz)) ctx.chalk.clear(c.mesh);
    leGiz();
    bras.forEach((b, i) => {
      b.light(SALA.inicio.luz[i], true);
      poeMarca(i);
    });
    solved = false;
    poeLaje(0);
  };
  poeInicio();
  const poeSaida = (k: number) => {
    eK = k;
    saida.setOpen(k);
  };
  poeSaida(0);

  // ══ AS CASAS: os quatro números talhados (a Troca), o fogo dos dois braseiros; as palavras confirmadas da verga e das ombreiras quicam ══
  const casas: Casa[] = IDS_T.map((id) => ({
    id,
    especie: 'palavra',
    familia: FAM('n1'),
    palavra: { insc: pal[id], i: 0 },
    ponto: celaP[id].clone().setZ(FZF - 0.05),
    raio: 0.27,
    conteudo: () => pal[id].panels[0].id,
    ativa: () => !solved,
    corpo: () => [pal[id].panels[0].mesh, hit],
  }));
  bras.forEach((b, i) => casas.push({ id: `F${i}`, especie: 'fogo', ponto: b.bowl.clone(), raio: 0.55, conteudo: () => (b.lit ? 'fogo' : null), ativa: () => !solved, corpo: () => [] }));
  for (const [k, ins] of [verga, ...marcas].entries())
    ins.panels.forEach((pn, i) => {
      if (pn.id) casas.push({ id: `V${k}:${i}`, especie: 'palavra', familia: FAM(pn.id), palavra: { insc: ins, i }, ponto: pn.mesh.position.clone(), raio: 0.2, nunca: true, ativa: () => !ins.hidden, conteudo: () => pn.id, corpo: () => [pn.mesh] });
    });

  // A LOUSA-PAINEL (§184) da porta: tocar um bloco o gira; tocar um número manda o dado até ele (a face que estiver na mão)
  const PX = SALA.colunas.x;
  const PYm = F + 2.02;
  const hit = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }));
  {
    const idsP = [...Object.keys(blocos), ...IDS_T];
    const alvos: PainelAlvo[] = idsP.map((id) => ({ p: celaP[id].clone().setZ(FZF - (blocos[id] ? 0.13 : 0.01)), n: V(0, 0, -1), obj: blocos[id] ? undefined : pal[id].panels[0].mesh }));
    const p: Painel = {
      center: (out) => out.set(PX, PYm, FZF),
      normal: V(0, 0, -1),
      span: 1.3,
      largura: 1.4,
      pick: 0.3,
      maoFora: true, // (o dado da mão tapava a última palavra)
      alvos: () => alvos,
      ativo: () => ctx.here() && !solved && ctx.feetY() < F + 1,
      toque: (i) => {
        const id = idsP[i];
        if (!blocos[id]) return false;
        gira(id);
        return true;
      },
      rotulo: T('Tocar a porta', 'Touch the door', 'Tocar la puerta'),
      dica: { pc: T('Clique numa palavra', 'Click a word', 'Haz clic en una palabra'), toque: T('Toque numa palavra', 'Tap a word', 'Toca una palabra') },
    };
    hit.position.set(PX, PYm, FZF - 0.16);
    hit.visible = false;
    hit.userData.aimOnly = true;
    hit.userData.noCollide = true;
    hit.userData.noPlan = true;
    hit.userData.painel = p;
    kit.group.add(hit);
    kit.surfaces.push(hit);
  }

  // O JULGAMENTO: «Tentar abrir» (a argola da laje, à esquerda das linhas)
  const mirando = () => {
    const a = ctx.aim();
    if (a.d.z < 0.3) return false;
    const k = (FZF - a.o.z) / a.d.z;
    return Math.abs(a.o.x + a.d.x * k - PO.argola[0]) < 0.42 && Math.abs(a.o.y + a.d.y * k - (F + PO.argola[1])) < 0.8;
  };
  const interactables: Interactable[] = [
    {
      pos: V(PO.argola[0], F + PO.argola[1], FZF - 0.6),
      r: 2.2,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved && ctx.feetY() < F + 1 && mirando(),
      use: () => {
        if (solved || ctx.dark() > 0) return;
        leGiz();
        if (REGRA.aceita(agora())) {
          solved = true;
          ctx.sfx('cap4', 'laje', V(0, F + 1.2, FZF));
        } else ctx.recusa({ entrada: true });
      },
    },
    ...altar.interactables,
  ];

  // ══ A LUZ: a lanterna em cima da porta (as linhas e a verga), a do altar, e o cristal nas duas alturas ══
  for (const [x, y, z, sx, sz, i, r] of [[-1.7, F + 5.6, MU.z0 - 0.7, 0, 0.35, 29, 9.5], [1.7, F + 5.6, MU.z0 - 0.7, 0, 0.35, 29, 9.5], [X0 + 0.45, 3.0, AL.z - 1.7, -0.22, 0, 20, 8.5]] as const) {
    const lt = lanternaMalha(M.iron, kit);
    lt.position.set(x, y, z);
    kit.group.add(lt);
    B.stone(sx ? 0.5 : 0.05, 0.05, sz ? 0.72 : 0.05, M.iron, x + sx, y + 0.02, z + sz);
    boxes.push({ min: V(x - 0.18, y - 0.6, z - 0.18), max: V(x + 0.18, y + 0.06, z + 0.18) });
    kit.light(x + (sx ? 1.4 : 0), y - 0.9, z - (sz ? 1.5 : 0), 0xffb070, i).range = r;
  }
  const lf = criaLuzFria({ seed: 17201, longe: [[0, F + 2, MU.z0, 5.2], [X0, 1, AL.z, 2.4]] });
  for (const [x, z, t, q] of [[0.6, -8.0, 1.0, 7], [-5.4, -17.6, 0.7, 6], [5.6, -18.4, 0.55, 5], [5.8, -4.6, 0.6, 5]] as const) lf.cacho(V(x, H + 0.05, z), V(0, -1, 0), t, { quantos: q, abre: 0.6 });
  kit.light(0.4, H - 1.6, -7.6, 0x9ad8bc, 46).range = 13;
  // (as duas do salão moram nos arcos do norte, na fonte que corre e na que secou: a luz sai de um lugar, não do ar)
  kit.light(X0 + 2.5, F + 3.1, -19.0, 0x9ad8bc, 36).range = 12;
  kit.light(X1 - 2.5, F + 3.1, -19.0, 0x9ad8bc, 32).range = 12;
  kit.light(5.4, H - 1.8, -5.0, 0x9ad8bc, 36).range = 10;
  arteLinhas({
    kit, B, M, boxes, rects, caixa: SALA.caixa, F, H, muro: { z0: MU.z0, z1: MU.z1, topo: TOPO }, porta: PO, escada: ES, altar: AL, saidaZ: SALA.mundo.saida.z, entradaX: SALA.mundo.entrada.x, lf,
  });

  B.flush(kit);
  kit.bake();
  for (const m of lf.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 17401, sobe: 1.6 }), M.rockTeto));

  const estado = () => ({ t: agora().t, gira: agora().gira, luz: agora().luz, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__porta4 = () => {
      leGiz();
      return { ...estado(), giz: { ...giz }, linhas: REGRA.linhas(agora()), verdade: REGRA.verdade(agora()), laje: desce, saida: eK, altar: altar.state(), casas: Object.fromEntries(Object.entries(casasGiz).map(([id, c]) => [id, { c: c.c.toArray(), n: c.n.toArray(), r: c.r.toArray() }])) };
    };

  const groundY = (x: number, z: number) => {
    if (z < MU.z1) return F;
    if (x > ES.x0 && x < ES.x1 && z < ES.z1) return F + (Math.min(ES.n, Math.max(1, Math.ceil((z - ES.z0) / run - 1e-6))) * -F) / ES.n;
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Quatro Linhas', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Daqui, só para cima.', 'Nowhere to go but up.', 'De aquí, solo hacia arriba.'), // (narrador, docs/cap4/textos.md §17: o fundo do capítulo; nada da porta)
    theme: 'troca',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: F,
    exit: saida.exit,
    entry: entrance.entry,
    // A VOLTA À CIDADE: do corredor da porta do alto à parede oeste da rua do canal (a s10); esta sala é a dona do corredor
    links: [{ id: 'altar-rua', at: { x: X1 + CORRIDOR, z: SALA.mundo.saida.z, dx: 1, dz: 0 }, y: 0, own: true }],
    start: new THREE.Vector3(SALA.mundo.entrada.x, F, Z0 + 1.0),
    startYaw: Math.PI + 0.45, // (de frente para o sul: a porta e as quatro linhas)
    fog: { color: '#050404', near: 12, far: 40 },
    ambient: { color: 0x6c96ae, intensity: 3.1 },
    boxes: [...boxes, ...fBoxes, ...kit.boxes],
    sockets: bras.map((b) => b.socket),
    interactables,
    // (no alto, a porta dá na rua do canal: a água se ouve atrás dela)
    ambience: { size: 0.95, fontes: [{ som: 'canal', x: X1 + 8, y: 1, z: SALA.mundo.saida.z, r: 17, v: 0.5, lp: 650 },
      // (docs/cap4/som.md) a fonte que corre, no arco do oeste: cala antes da porta e da escada; e as tiras nas cordas, que se calam do momento em que a porta cede
      // até a face nova falar
      { som: 'bica', x: X0 + 0.45, y: F + 0.62, z: -19.85, r: 10, v: 0.9, lp: 3600, tom: 1.08 }],
      raros: [{ som: 'graos', cada: [45, 100] }, ...[-3.6, 4.5].map((x) => ({ som: 'tiras', cada: [60, 150] as [number, number], x, y: F + 6.5, z: -19.4, r: 11, quando: () => !solved || (altar.done() && altar.placa()) }))] },
    autoAim: { raio: 7, chega: true }, // (de frente para a porta, os dois braseiros ficam a 6,1 m)
    casas: () => casas,
    trocar(a, b) {
      if (a[0] === 'F') {
        const [i, j] = [+a[1], +b[1]];
        const [la, lb] = [bras[i].lit, bras[j].lit];
        bras[i].light(lb, true);
        bras[j].light(la, true);
        poeMarca(i);
        poeMarca(j);
        return { som: [lb ? 'fogo' : null, la ? 'fogo' : null] };
      }
      trocaPalavras(pal[a], 0, pal[b], 0);
      return { a: [pal[a].panels[0].mesh], b: [pal[b].panels[0].mesh] };
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...saida.rects(eK > 0.85), ...(desce < 0.7 ? [[PO.x0, FZF - 0.05, PO.x1, MU.z1, -1] as Rect] : [])],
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
      bras.forEach((b, i) => {
        if (!solved && b.touched()) b.light(true);
        poeMarca(i);
        b.update(t);
      });
      for (const b of Object.values(blocos)) {
        const alvo = (b.passo * Math.PI) / 2;
        if (b.ang !== alvo) {
          b.ang = Math.min(alvo, b.ang + dt * 9);
          b.g.rotation.y = b.ang;
        }
      }
      if (solved && desce < 1) {
        poeLaje(Math.min(1, desce + dt / 2.4));
        if (desce >= 1) for (const c of Object.values(casasGiz)) ctx.chalk.clear(c.mesh);
      }
      // o altar racha quando ele chega ao alto (de baixo não se veria)
      altar.update(dt, solved && ctx.here() && ctx.feetY() > -0.6);
      // (§271) O FECHO DO CAPÍTULO: saindo para a cidade com a face nova, o cartão «QUATRO · O Nome», uma vez, por cima do passo (não há passagem aqui)
      if (eK > 0.9 && ctx.here() && ctx.player.pos.x > X1 + 0.5 && ctx.feetY() > -0.6 && !ctx.paused() && !ctx.flag('cap4')) {
        ctx.milestone('cap4');
        ctx.cartao(4);
      }
      // (o 2º sino da praça: só depois do cartão do capítulo, já no corredor do alto, com uns segundos de silêncio)
      if (ctx.flag('cap4')) sino(dt);
      if (solved && altar.placa() && eK < 1) {
        if (eK === 0 && ctx.here()) ctx.sfx('door', 'rocha', V(X1, 1.2, SALA.mundo.saida.z));
        poeSaida(Math.min(1, eK + dt / 1.6));
      }
    },
    reset() {
      poeInicio();
      poeSaida(0);
      altar.begin(false);
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa: os números, os blocos, o giz e os braseiros
    recomecar() {
      if (solved) return;
      poeInicio();
      ctx.troca.limpar();
    },
    estado,
    // (salvamento) a sala volta resolvida: a laje no chão; com a face 5 já ganha, o altar aberto e a porta da cidade também
    skip() {
      poeInicio();
      poeTroca(RESP.t);
      for (const [id, k] of Object.entries(RESP.gira)) poeBloco(id, k);
      bras.forEach((b, i) => {
        b.light(true, true);
        poeMarca(i);
      });
      solved = true;
      poeLaje(1);
      altar.begin(true);
      if (ctx.flag('deslizar')) poeSaida(1);
    },
    isSolved: () => solved,
    // (§273) o altar em cena: da sala resolvida até a face nova falar, o dado não faz perguntas
    semPergunta: () => solved && !(altar.done() && altar.placa()),
    dispose() {},
  };
}
