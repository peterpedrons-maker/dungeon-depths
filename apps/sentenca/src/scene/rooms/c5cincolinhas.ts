// CAPÍTULO 5 · SALA 16 · CINCO LINHAS, na tela «Nó na Garganta» (docs/cap5/puzzles.md §16; docs/cap5/planta.md; docs/ROTEIRO_CENAS_4-7.md C5.12; PUZZLES.md;
// tools/verify_c5_cincolinhas.mjs). A PORTA-PUZZLE DO FIM DO CAPÍTULO, O ALTAR DO ATRAVESSAR E O ELEVADOR DE PEDRA.
// O DADO É A PALAVRA. Oito placas lisas no chão, ligadas por um sulco, da alavanca à porta. O dado pousado numa placa deixa nela o glifo da face que ficou
// para cima. A alavanca solta a luz: ela lê as placas na ordem, e a porta obedece. A porta tem cinco linhas de chamas, e cada uma diz quantas quer.
// A REGRA (src/scene/cincoRegra.js, a MESMA do verificador): ACENDER, IGUAL, DE NOVO, EM VEZ DE, ENTÃO, na linha da vez.
// O JULGAMENTO: a luz acabou de ler. As cinco linhas são verdade: a laje desce. Senão, a Casa recusa: as placas ficam lisas e as chamas se apagam.
// O ALTAR: o ritual de sempre (c2altareco.ts), com as cinco linhas da acusação juntas, o glifo ATRAVESSAR e a face 6 (o marco `atravessar`). Depois a porta
// do oeste abre: o cartão do capítulo, o ELEVADOR DE PEDRA (24 m) e o corredor entre a s3 e a beira, onde o fim de agora («continua») aparece uma vez.
// Nesta sala o dado não corre, não troca nem ecoa: as faces são só o que está escrito nelas (sem `entao`, `troca` nem `eco`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, CORRIDOR, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { FLAME_H, FLAME_W } from '../textures';
import { crispGlyphMips } from '../glyphtex';
import { drawGlyph } from '../../book/font';
import { glyphsOf } from '../../story/lexicon';
import { solido } from './c4kit';
import { makeAltarEco } from './c2altareco';
import { andaLuz5, comeca5, luz5, TEMA5 } from './c5arte';
import { arteCincoLinhas, copoGeo, fogos16, FRESTA16, lajeDasLinhas, pedra16, pocoDoElevador, sulcoDaLuz, TOCHAS16 } from './c5cincolinhasArte';
import { aceita, corre, FACE, type Corrida5 } from '../cincoRegra';
import { chapter } from '../../story/chapters';
import { CAP6 } from '../plan';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 94,2 + x e y = 78 + z (src/scene/planta_cap5.json). y 0 = o ALTO (o altar e a
// saída, -128 no mundo); o chão do salão fica a -4 (-132) e a entrada a -2 (-130).
const SALA = {
  "sala": "Cinco Linhas",
  "planta": {"nivel": -132, "largura": 16.4, "comprimento": 22, "teto": 15},
  "caixa": {"X0": -8.2, "X1": 8.2, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [94.2, 78.0], "alto": -128, "nota": "x do mundo = 94,2 + x; y do mundo = 78 + z", "entrada": {"parede": "S", "x": 0.8, "de": "a s15; entra-se a -130, num patamar 2 m acima do chão"}, "saida": {"parede": "W", "z": -2.75, "para": "o elevador de pedra, a -128, no nível do altar"}},
  "chao": -4,
  "patamar": {"rect": [-0.8, -2.4, 2.4, 0.0], "y": -2, "escada": {"x0": 2.4, "x1": 5.4, "n": 8}},
  "galeria": -5.0,
  "muro": {"z0": -14.6, "z1": -14.0, "topo": 3.0},
  "porta": {"x0": 1.8, "x1": 6.2, "h": 3.7},
  "escada": {"x0": -5.0, "x1": 1.4, "n": 16},
  "placas": {"n": 8, "x0": -3.0, "passo": 1.25, "z": -8.0, "lado": 0.92},
  "alavanca": [0.4, -5.2],
  "sulco": [[0.4, -5.2], [-4.25, -5.2], [-4.25, -8.0]],
  "pede": [1, 3, 3, 2, 2],
  "linhas": {"y": [3.2, 2.62, 2.04, 1.46, 0.88], "copos": [2.42, 0.34], "igual": 4.3, "numero": 4.88, "conf": 5.46, "tam": 0.42, "vez": 2.02},
  "verga": ["todos", "dizer", "verdade", "seguir", "abrir", "conf"],
  "solucao": ["acender", "seguir", "acender", "acender", "denovo", "denovo", "trocar", "igual"],
  "tempo": {"chega": 1.6, "passo": 0.5, "porta": 1.4, "morre": 1.6, "laje": 2.4},
  "altar": {"z": -11.0, "w": 1.6, "d": 0.95, "h": 0.95},
  "poco": {"rect": [-15.7, -4.5, -12.2, -1.0], "alto": 24, "teto": 27, "parede": 0.3, "embaixo": [-3.5, -2.0], "emcima": [-2.6, -1.3], "h": 2.7, "vel": 2.0},
  "custo": {"placa": 5, "corrida": 12, "recusa": 6, "pensar": 2100}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const F = SALA.chao;
const H = SALA.planta.teto + F;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const EP = SALA.patamar.escada;
const GX = SALA.galeria;
const MU = SALA.muro;
const PO = SALA.porta;
const ES = SALA.escada;
const PL = SALA.placas;
const LI = SALA.linhas;
const TP = SALA.tempo;
const PC = SALA.poco;
const FACE_LAJE = MU.z1 + 0.04; // (a face das cinco linhas, para o sul)
const plX = (i: number) => PL.x0 + i * PL.passo;
export const RETORNO5 = 'retorno5'; // (a ligação do alto do elevador ao corredor 3→4: rooms/c5frionospes.ts)

// o glifo que o dado deixa numa placa: aceso, visto de quem olha para a porta (o alto da palavra para o norte)
const marcaMemo = new Map<string, THREE.CanvasTexture>();
function marcaTex(w: string) {
  const ja = marcaMemo.get(w);
  if (ja) return ja;
  const N = 96;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const gs = glyphsOf(w);
  const tam = N / gs.length;
  for (let a = 0; a < 10; a++) gs.forEach((gl, i) => drawGlyph(g, gl, tam * (i + 0.5) + Math.round(Math.cos(a * 0.628) * 2), N / 2 + Math.round(Math.sin(a * 0.628) * 2), tam, '#ffffff'));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  crispGlyphMips(t);
  marcaMemo.set(w, t);
  return t;
}

export function buildC5CincoLinhas(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.1 });
  const FOGOS = fogos16();
  const ROCHA = pedra16(U, FOGOS, { tom: 0.86 });
  const LISA = pedra16(U, FOGOS, { tom: 1.0 });
  const CHAO = pedra16(U, FOGOS, { tom: 0.92, liso: 0.3, lajes: [1.9, 1.45] });
  const NALAJE = pedra16(U, FOGOS, { geo: true, quente: 0.24 });
  const OCULTA = new THREE.MeshBasicMaterial(); // (o que só segura o dado e a mira: a pedra que se vê está em c5cincolinhasArte.ts)
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x57536a, emissive: 0x0a0a12 });
  const COPO = new THREE.MeshLambertMaterial({ color: 0xc8c2e4, emissive: 0x8a84a8 });
  const LATAO = new THREE.MeshLambertMaterial({ color: 0xc8a050, emissive: 0x20160a });
  const INV = new Batch();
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
  const cx = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const piso = (x0: number, z0: number, x1: number, z1: number, y: number, m: THREE.Material) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), m);
    p.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    kit.add(p);
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  piso(X0, Z0, X1, Z1, F, CHAO);
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  teto.position.set(0, H, (Z0 + Z1) / 2);
  kit.add(teto);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, F, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X1, F, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, ROCHA, boxes, [], X0 - 0.6, F, Z1, X1 + 0.6, PAT.y, Z1 + 0.45); // o pé da parede da entrada
  rects.push([X0 - 0.6, Z1, PAT.x0, Z1 + 0.45, PAT.y], [PAT.x1, Z1, X1 + 0.6, Z1 + 0.45, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('F', SALA.mundo.entrada.x, X0, X1, Z0, Z1) });
  const saida = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('L', SALA.mundo.saida.z, X0, X1, Z0, Z1) });

  // ══ O PATAMAR e a escada dele (para o leste) ══
  solido(B, LISA, boxes, rects, PAT.x0, F, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const epP = (EP.x1 - EP.x0) / EP.n;
  const epH = (PAT.y - F) / EP.n;
  for (let k = 1; k < EP.n; k++) {
    solido(B, LISA, boxes, [], EP.x0 + (k - 1) * epP, F, PAT.z0, EP.x0 + k * epP, PAT.y - k * epH, PAT.z1);
    rects.push([EP.x0 + (k - 1) * epP, PAT.z0, EP.x0 + k * epP, PAT.z0 + 0.08, PAT.y - k * epH]);
  }
  for (const [x0, z0, x1, z1] of [[PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.14], [PAT.x0, PAT.z0, PAT.x0 + 0.14, PAT.z1]]) {
    INV.stone(x1 - x0, 0.45, z1 - z0, OCULTA, (x0 + x1) / 2, PAT.y + 0.225, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.45, z1) });
    rects.push([x0, z0, x1, z1]);
  }

  // ══ A GALERIA DO ALTAR (y 0, a parede do oeste inteira), o muro da porta, a escada atrás dele ══
  solido(B, ROCHA, boxes, [], X0, F, Z0, GX, -0.01, Z1);
  boxes[boxes.length - 1].max.y = 0;
  piso(X0, Z0, GX, Z1, 0, CHAO);
  rects.push([X0, MU.z1, GX, Z1, -0.01]);
  INV.stone(0.2, 0.5, Z1 - MU.z1, OCULTA, GX - 0.1, 0.25, (Z1 + MU.z1) / 2);
  boxes.push({ min: V(GX - 0.2, 0, MU.z1), max: V(GX, 0.5, Z1) });
  rects.push([GX - 0.2, MU.z1, GX, Z1, undefined, -1]);
  for (const [a, b, y0, y1] of [[GX, PO.x0, F, MU.topo], [PO.x1, X1, F, MU.topo], [PO.x0, PO.x1, F + PO.h, MU.topo]]) solido(B, ROCHA, boxes, [], a, y0, MU.z0, b, y1, MU.z1);
  rects.push([GX, MU.z0, PO.x0, MU.z1], [PO.x1, MU.z0, X1, MU.z1], [PO.x0, MU.z0, PO.x1, MU.z1, undefined, -1.5]);
  const esP = (ES.x1 - ES.x0) / ES.n;
  for (let k = 0; k < ES.n; k++) solido(B, LISA, boxes, [], ES.x0 + k * esP, F, Z0, ES.x0 + (k + 1) * esP, F + ((ES.n - k) * -F) / (ES.n + 1), MU.z0);

  // ══ A PORTA: a laje, com as cinco linhas (desce inteira) ══
  const folha = new THREE.Group();
  kit.group.add(folha);
  const laje = new THREE.Mesh(new THREE.BoxGeometry(PO.x1 - PO.x0 - 0.02, PO.h - 0.02, 0.4), OCULTA);
  laje.position.set((PO.x0 + PO.x1) / 2, F + PO.h / 2, FACE_LAJE - 0.2);
  laje.visible = false; // (a que se vê: `lajeDasLinhas`)
  folha.add(laje);
  kit.surfaces.push(laje);
  folha.add(lajeDasLinhas(NALAJE, { x0: PO.x0, x1: PO.x1, F, h: PO.h, face: FACE_LAJE, ys: LI.y, copos: LI.copos, vez: LI.vez }));
  const lajeBox: Box = { min: V(PO.x0, F, FACE_LAJE - 0.4), max: V(PO.x1, F + PO.h, FACE_LAJE) };
  const copos: THREE.BufferGeometry[] = [];
  const chamas = LI.y.map((y, l) =>
    [0, 1, 2, 3, 4].map((k) => {
      const x = LI.copos[0] + k * LI.copos[1];
      copos.push(copoGeo(x, F + y - 0.19, FACE_LAJE + 0.12));
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
      s.center.set(0.5, 0);
      s.scale.set(0.3, (0.3 * FLAME_H) / FLAME_W, 1);
      s.position.set(x, F + y - 0.12, FACE_LAJE + 0.13);
      s.userData.noCollide = s.userData.noPlan = true;
      s.visible = false;
      folha.add(s);
      return { s, f: l * 1.3 + k * 2.1 };
    }),
  );
  solto(folha, mergeGeometries(copos), COPO);
  LI.y.forEach((y, l) => {
    for (const [w, x] of [['igual', LI.igual], [`n${SALA.pede[l]}`, LI.numero], ['conf', LI.conf]] as const) {
      const ins = kit.inscribe({ words: [w], x, y: F + y, z: FACE_LAJE + 0.008, nx: 0, nz: 1, size: LI.tam, age: 0.12, seed: 6610 + l * 3 });
      for (const p of ins.panels) folha.add(p.mesh);
    }
  });
  // a linha da vez: uma barra que acende à esquerda dela
  const vezM = new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0, depthWrite: false });
  const vez = solto(folha, new THREE.PlaneGeometry(0.09, 0.42), vezM, LI.vez, F + LI.y[0], FACE_LAJE + 0.012);
  kit.inscribe({ words: SALA.verga, x: (PO.x0 + PO.x1) / 2, y: F + PO.h + 0.5, z: MU.z1 + 0.02, nx: 0, nz: 1, size: 0.44, plaque: true, age: 0.15, seed: 6601 });

  // ══ AS OITO PLACAS, o sulco e a alavanca ══
  const L2 = PL.lado / 2;
  const [ax, az] = SALA.alavanca;
  // (a alavanca fica no meio, diante da porta: quem a puxa vê a frase e as cinco linhas; a luz vai dela, pelo sulco, até a primeira placa)
  const SU = SALA.sulco;
  const CANTO = SU[2];
  const placasG: THREE.BufferGeometry[] = [];
  // (até a primeira placa, por baixo das oito, e da última à porta)
  const sulco = sulcoDaLuz(U, F + 0.02, [...SU.slice(1).map(([c, d], k) => [...SU[k], c, d] as [number, number, number, number]), [CANTO[0], PL.z, PO.x1 - 0.2, PL.z], [PO.x1 - 0.2, PL.z, PO.x1 - 0.2, MU.z1]]);
  kit.group.add(sulco.m);
  const placas = Array.from({ length: PL.n }, (_, i) => {
    const x = plX(i);
    placasG.push(cx(PL.lado, 0.06, PL.lado, x, F + 0.03, PL.z));
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, color: 0xb9a4ff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const m = solto(kit.group, new THREE.PlaneGeometry(PL.lado * 0.86, PL.lado * 0.86).rotateX(-Math.PI / 2), mat, x, F + 0.066, PL.z);
    m.visible = false;
    return { x, w: null as string | null, m, mat, k: 0 };
  });
  const placaM = new THREE.Mesh(mergeGeometries(placasG), OCULTA);
  placaM.visible = false; // (as que se veem estão na arte)
  kit.add(placaM);
  // a luz que corre
  const orbe = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.flameGlow(0, F - 50, 0, 0.1).material.map, color: 0xd8c8ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  orbe.scale.set(1.1, 1.1, 1);
  orbe.visible = false;
  orbe.userData.noCollide = orbe.userData.noPlan = true;
  kit.group.add(orbe);
  const orbeLuz = kit.light(ax, F + 0.8, PL.z, 0xc8b4ff, 0);
  // a alavanca
  INV.add(new THREE.Mesh(cx(0.4, 0.3, 0.4, ax, F + 0.15, az), OCULTA));
  boxes.push({ min: V(ax - 0.2, F, az - 0.2), max: V(ax + 0.2, F + 1.1, az + 0.2) });
  rects.push([ax - 0.2, az - 0.2, ax + 0.2, az + 0.2, F + 1.1]);
  const braco = new THREE.Group();
  braco.position.set(ax, F + 0.28, az);
  kit.group.add(braco);
  solto(braco, new THREE.CylinderGeometry(0.03, 0.045, 0.76, 6).translate(0, 0.38, 0), FERRO);
  solto(braco, new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8).translate(0, 0.84, 0), LATAO);
  let bracoK = 0;

  // ══ O ALTAR DO ATRAVESSAR (na parede do oeste, no alto) ══
  const AL = SALA.altar;
  const altar = makeAltarEco(kit, ctx, {
    x0: X0,
    z: AL.z,
    w: AL.w,
    d: AL.d,
    h: AL.h,
    mat: LISA,
    plate: V(X0 + 0.3, 1.3, SALA.mundo.saida.z),
    linha: chapter(5).line, // (a linha 5, a giz, embaixo das quatro já lidas)
    antes: [1, 2, 3, 4].map((n) => chapter(n).line),
    glifo: 'atravessar', // i18n-ok (id do léxico)
    flag: 'atravessar',
    face: 6,
    pensa: null, // (narrador, docs/cap5/textos.md §17.4: silêncio, de propósito; os dois da face 6 estão no caderno)
    depois: 'porta', // i18n-ok (id do léxico)
    seed: 500,
  });
  altar.begin(false);
  boxes.push(...altar.boxes);
  rects.push(...altar.rects.map((r) => [r[0], r[1], r[2], r[3], undefined, -1] as Rect));

  // ══ O ELEVADOR DE PEDRA ══ atrás da porta do oeste: o corredor, o poço de 24 m, a laje que sobe com quem pisa nela, e a boca do alto
  const [px0, pz0, px1, pz1] = PC.rect;
  const w = PC.parede;
  const fimC = X0 - CORRIDOR;
  const meioZ = SALA.mundo.saida.z;
  const meiaC = 0.95;
  piso(px1 - w, meioZ - meiaC, fimC + 0.1, meioZ + meiaC, 0.002, CHAO);
  for (const s of [-1, 1]) solido(B, ROCHA, boxes, rects, px1, 0, s < 0 ? meioZ - meiaC - 0.3 : meioZ + meiaC, fimC + 0.05, PC.h + 0.3, s < 0 ? meioZ - meiaC : meioZ + meiaC + 0.3);
  solido(B, ROCHA, boxes, [], px1, PC.h, meioZ - meiaC, fimC + 0.05, PC.h + 0.3, meioZ + meiaC);
  const vao = (lado: 'E' | 'W', y: number, [a, b]: number[]) => {
    const [xa, xb] = lado === 'E' ? [px1 - w, px1] : [px0, px0 + w];
    solido(INV, OCULTA, boxes, rects, xa, -0.3, pz0, xb, PC.teto, a);
    solido(INV, OCULTA, boxes, rects, xa, -0.3, b, xb, PC.teto, pz1);
    if (y > 0) solido(INV, OCULTA, boxes, [], xa, -0.3, a, xb, y, b);
    solido(INV, OCULTA, boxes, [], xa, y + PC.h, a, xb, PC.teto, b);
  };
  vao('E', 0, PC.embaixo);
  vao('W', PC.alto, PC.emcima);
  solido(INV, OCULTA, boxes, rects, px0 + w, -0.3, pz0, px1 - w, PC.teto, pz0 + w);
  solido(INV, OCULTA, boxes, rects, px0 + w, -0.3, pz1 - w, px1 - w, PC.teto, pz1);
  solido(INV, OCULTA, boxes, [], px0, PC.teto, pz0, px1, PC.teto + 0.3, pz1);
  solido(INV, OCULTA, boxes, [], px0, -0.6, pz0, px1, -0.3, pz1);
  const DENTRO = [px0 + w, pz0 + w, px1 - w, pz1 - w];
  const poco = pocoDoElevador(kit, U, { rect: PC.rect, alto: PC.alto, teto: PC.teto, w, embaixo: PC.embaixo, emcima: PC.emcima, h: PC.h });
  const cab = poco.cab;
  const mesa = solto(cab, cx(DENTRO[2] - DENTRO[0] - 0.06, 0.24, DENTRO[3] - DENTRO[1] - 0.06, (px0 + px1) / 2, -0.12, (pz0 + pz1) / 2), OCULTA);
  mesa.visible = false;
  kit.surfaces.push(mesa);
  rects.push([...poco.canto, PC.teto, -1]);
  const cabLuz = kit.light(poco.lampada.x + 0.3, 1.7, poco.lampada.z + 0.3, 0xffb070, 2.2);
  const mesaBox: Box = { min: V(DENTRO[0], -0.24, DENTRO[1]), max: V(DENTRO[2], 0, DENTRO[3]) };
  let cabY = 0;
  const LAMP_Y = 1.7;
  const naBocaDoAlto = () => ctx.flag('atravessar') && ctx.player.pos.x < px0 + w + 0.35 && ctx.player.pos.y > PC.alto - 3;
  let cabVai: 0 | 1 | -1 = 0;
  let levou = false; // (saiu com ele em cima? ver c6retrato.ts)
  let cabArma = 0; // (há quanto tempo ele está em cima, com a laje parada; negativo = tem de sair antes)
  const naLaje = (x: number, z: number, folga = 0) => x > DENTRO[0] + folga && x < DENTRO[2] - folga && z > DENTRO[1] + folga && z < DENTRO[3] - folga;

  // ══ A LUZ ══
  TOCHAS16.forEach(([x, y, z, nx, nz], i) => kit.torch(x, y, z, nx, nz, i * 1.1 + 0.3, 0xff9a3c, 15));
  B.flush(kit);
  const arte = arteCincoLinhas(kit, U, FOGOS, {
    caixa: SALA.caixa, F, H, pat: PAT, ep: EP, gx: GX, muro: { z0: MU.z0, z1: MU.z1, topo: MU.topo }, porta: PO, escada: ES, placas: PL, alavanca: SALA.alavanca, altar: SALA.altar.z,
    entrada: SALA.mundo.entrada.x, saida: SALA.mundo.saida.z,
  }, boxes, rects);
  for (const m of INV.flush(kit)) {
    m.visible = false;
    m.userData.noShadow = true;
  }
  kit.bake();

  // ══ O ESTADO ══
  let solved = false;
  let desce = 0;
  let eK = 0;
  let fimT = 0;
  let fase: 'quieta' | 'corre' | 'fim' = 'quieta'; // i18n-ok
  let R: Corrida5 | null = null;
  let tf = 0;
  let iP = -1; // o passo que a luz lê agora
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  // (o som do elevador: de onde vem, e quanto chega a quem espera longe dele)
  const cabOnde = () => V((px0 + px1) / 2, cabY, (pz0 + pz1) / 2);
  const cabVol = () => 1 / (1 + (cabOnde().distanceTo(V(ctx.player.pos.x, ctx.feetY(), ctx.player.pos.z)) / 9) ** 1.6);
  altar.onPlateDone(() => eK > 0.9);
  const poeChamas = (c: number[]) => chamas.forEach((l, i) => l.forEach((q, k) => (q.s.visible = k < c[i])));
  const poePlaca = (i: number, w0: string | null) => {
    const p = placas[i];
    p.w = w0;
    p.m.visible = !!w0;
    if (w0) {
      p.mat.map = marcaTex(w0);
      p.mat.needsUpdate = true;
    }
    p.k = w0 ? 1 : 0;
  };
  const poeLaje = (k: number) => {
    desce = k;
    folha.position.y = -(PO.h + 0.05) * k;
    folha.visible = k < 1;
    lajeBox.min.y = F - 6 * k; // (a caixa vai com ela para dentro do chão)
    lajeBox.max.y = F + PO.h * (1 - k);
  };
  const poeSaida = (k: number) => {
    eK = k;
    saida.setOpen(k);
  };
  const poeInicio = () => {
    fase = 'quieta';
    R = null;
    tf = 0;
    iP = -1;
    placas.forEach((_, i) => poePlaca(i, null));
    poeChamas([0, 0, 0, 0, 0]);
    vezM.opacity = 0;
    vez.position.y = F + LI.y[0];
    orbe.visible = false;
    orbeLuz.intensity = 0;
  };
  poeInicio();
  poeLaje(0);
  poeSaida(0);
  const puxar = () => {
    if (fase !== 'quieta' || solved || ctx.dark() > 0) return;
    R = corre(placas.map((p) => p.w));
    fase = 'corre'; // i18n-ok
    tf = -TP.chega;
    iP = -1;
    soa('alavanca', V(ax, F + 0.9, az));
    soa('solta16', V(ax, F + 0.9, az));
  };

  const estado = () => ({ placas: placas.map((p) => p.w ?? '_').join(' '), fase, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5cinco = () => ({
      ...estado(),
      passo: iP,
      passos: R?.passos.length ?? 0,
      chamas: chamas.map((l) => l.filter((q) => q.s.visible).length),
      laje: desce,
      saida: eK,
      altar: altar.state(),
      altarD: altar.debug(),
      pedra: altar.stoneAt.toArray(),
      cabine: +cabY.toFixed(2),
      SALA,
    });

  let acordou = false; // (a sala já rodou um quadro)
  const groundY = (x: number, z: number, feet = 0) => {
    // (o jogo salvo no meio da viagem: antes do 1º quadro da sala, a laje vai para a altura dos pés que o salvo traz, e de lá segue para cima)
    if (x < X0 && !acordou && feet > 0.3 && naLaje(x, z)) cabY = Math.min(PC.alto, feet);
    if (x < X0) return naLaje(x, z) ? cabY : x < px0 + w || feet > 12 ? PC.alto : 0; // (a passagem de baixo, a laje, a soleira do alto)
    if (x <= GX) return 0;
    if (z < MU.z0) {
      if (x >= ES.x1) return F;
      const k = Math.min(ES.n - 1, Math.max(0, Math.floor((x - ES.x0) / esP)));
      return F + ((ES.n - k) * -F) / (ES.n + 1);
    }
    if (z > PAT.z0) {
      if (x >= PAT.x0 && x <= PAT.x1) return PAT.y;
      if (x > PAT.x1 && x < EP.x1) return Math.max(F, PAT.y - (Math.floor((x - EP.x0) / epP) + 1) * epH);
    }
    return F;
  };
  // onde a luz está, para o passo `k` (a placa; depois do último, a porta)
  const alvoOrbe = (k: number) => {
    if (!R || k < 0) {
      const u = Math.min(1, 1 + tf / TP.chega); // (da alavanca à primeira placa, pelo sulco)
      const c = u < 0.62 ? 1 : 2;
      const v = c === 1 ? u / 0.62 : (u - 0.62) / 0.38;
      return V(THREE.MathUtils.lerp(SU[c - 1][0], SU[c][0], v), F + 0.35, THREE.MathUtils.lerp(SU[c - 1][1], SU[c][1], v));
    }
    if (k < R.passos.length) return V(plX(R.passos[k].i), F + 0.35, PL.z);
    return V(PO.x1 - 0.2, F + 0.6, MU.z1 + 0.2);
  };

  return {
    chapter: 5,
    name: 'Cinco Linhas', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Só os meus passos.', 'Just my own footsteps.', 'Solo mis pasos.'), // (narrador, docs/cap5/textos.md §1)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: saida.exit,
    entry: entrance.entry,
    mapRects: [[X0, Z0, X1, Z1], [px0, pz0, px1, pz1]],
    links: [{ id: RETORNO5, at: { x: px0, z: (PC.emcima[0] + PC.emcima[1]) / 2, dx: -1, dz: 0 }, y: PC.alto, own: true, quando: naBocaDoAlto }], // (do poço só se vê o corredor: a s3 espera quem chega à soleira)
    start: V(SALA.mundo.entrada.x, PAT.y, Z1 - 1.0),
    startYaw: 0,
    fog: { color: '#0a0914', near: 18, far: 46 },
    ambient: { color: 0x727098, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes, lajeBox, mesaBox],
    ambience: { size: 1, quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0, caverna: 0.006, windTone: 0.3, verbLP: 4600, sizeK: 1.15, nearK: 1 }, fontes: [{ som: 'queda', x: px0 - 0.5, y: FRESTA16.y0, z: (FRESTA16.z0 + FRESTA16.z1) / 2, ate: [px0 - 0.5, FRESTA16.y1, (FRESTA16.z0 + FRESTA16.z1) / 2], r: 9, v: 1, lp: 2600 }], silencio: () => fase !== 'quieta' },
    surfaceAt: () => 'stone',
    interactables: [
      {
        pos: V(ax, F + 0.9, az),
        r: 1.7,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => fase === 'quieta' && !solved && ctx.feetY() < F + 1,
        use: puxar,
      },
      ...altar.interactables,
    ],
    rects: () => {
      const out: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...saida.rects(eK > 0.85)];
      if (desce < 0.75) out.push([PO.x0, FACE_LAJE - 0.4, PO.x1, FACE_LAJE + 0.05, -1]);
      // a laje do elevador longe do andar: o vão dele não se passa (nem de dentro, no meio do caminho)
      if (cabY > 0.15) out.push([px1 - w, PC.embaixo[0], px1 + 0.1, PC.embaixo[1], PC.teto, -1]);
      if (cabY < PC.alto - 0.15) out.push([px0 - 0.1, PC.emcima[0], px0 + w, PC.emcima[1], PC.teto, -1]);
      return out;
    },
    clampDie(p, v, e, r) {
      const bb = (axis: 'x' | 'y' | 'z', q: number, sgn: 1 | -1) => {
        p[axis] = q;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.x < X0 - 0.6) return; // (na passagem e no poço, as caixas seguram)
      const noVao = eK > 0.85 && p.y > -0.1 && p.y < 2.2 && Math.abs(p.z - SALA.mundo.saida.z) < 0.85;
      if (p.x < X0 + r && !noVao) bb('x', X0 + r, 1);
      if (p.y > H - r) bb('y', H - r, -1);
      if (p.x > X1 - r) bb('x', X1 - r, -1);
      if (p.z < Z0 + r) bb('z', Z0 + r, 1);
      else if (p.z > Z1 - r) bb('z', Z1 - r, -1);
    },
    groundY,
    dieFloor: (x, z) => {
      const y = groundY(x, z, ctx.feetY());
      return y === F && Math.abs(z - PL.z) < L2 && placas.some((p) => Math.abs(x - p.x) < L2) ? F + 0.06 : y;
    },
    holdsDie: () => false,
    update(dt, t) {
      acordou = true;
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      arte.anda(t);
      for (const l of chamas) for (const q of l) if (q.s.visible) q.s.material.map = kit.frame(t * 9 + q.f, true);
      // ── o dado parado numa placa: a palavra da face que ficou para cima fica nela ──
      const d = ctx.die;
      if (fase === 'quieta' && !solved && ctx.dark() <= 0.02 && d.state === 'rest' && d.pos.y < F + 0.6 && Math.abs(d.pos.z - PL.z) < L2) {
        const i = placas.findIndex((p) => Math.abs(d.pos.x - p.x) < L2);
        const palavra = FACE[d.face];
        if (i >= 0 && palavra && placas[i].w !== palavra) {
          poePlaca(i, palavra);
          placas[i].k = 2.2;
          soa('placa16', V(placas[i].x, F, PL.z));
        }
      }
      bracoK += ((fase === 'quieta' && !solved ? 0 : 1) - bracoK) * Math.min(1, dt * 9);
      braco.rotation.z = 0.5 - 1.1 * bracoK;
      // ── a luz corre ──
      if (fase === 'corre' && R) {
        tf += dt;
        const k = Math.min(R.passos.length, Math.max(0, Math.floor(tf / TP.passo)));
        while (iP < k - 1) {
          iP++;
          const p = R.passos[iP];
          poeChamas(p.c);
          vez.position.y = F + LI.y[p.linha];
          if (p.w) placas[p.i].k = 2.4;
          // (docs/cap5/som.md) a placa lida e, na porta, só o que se vê mudar
          soa(p.morre ? 'pequena' : p.w === 'denovo' ? 'denovo16' : 'le16', V(plX(p.i), F + 0.2, PL.z), 0.8);
          const antes = iP ? R.passos[iP - 1].c : p.c.map(() => 0);
          const mudou = p.c.some((n, l) => n !== antes[l]);
          const faz = p.morre ? null : p.w === 'seguir' ? 'barra16' : !mudou ? null : p.w === 'acender' ? (p.c[p.linha] ? 'chama16' : 'apagam16') : p.w === 'trocar' ? 'troca16' : 'iguala16';
          if (faz) soa(faz, V(3.2, F + LI.y[p.linha], MU.z1));
        }
        // (a luz chega à placa e o passo acontece: ela já está a caminho da próxima)
        const u = THREE.MathUtils.clamp((tf / TP.passo - k) * 1.6, 0, 1);
        orbe.position.lerpVectors(alvoOrbe(k - 1), alvoOrbe(k), k < R.passos.length || !R.morreu ? u : 0);
        orbe.visible = !(R.morreu && k >= R.passos.length);
        if (k >= R.passos.length) {
          fase = 'fim'; // i18n-ok
          tf = 0;
          if (!R.morreu) soa('chega16', alvoOrbe(R.passos.length));
        }
      } else if (fase === 'fim' && R) {
        tf += dt;
        orbe.position.lerpVectors(alvoOrbe(R.passos.length - 1), alvoOrbe(R.passos.length), Math.min(1, tf / 0.7));
        orbe.visible = !R.morreu && tf < 1;
        if (!solved && tf > (R.morreu ? TP.morre : TP.porta)) {
          if (aceita(SALA, R)) {
            solved = true;
            soa('laje16', V((PO.x0 + PO.x1) / 2, F + 1, FACE_LAJE));
          } else {
            tf = -99;
            ctx.recusa();
          }
        }
      }
      orbeLuz.pos.copy(orbe.position);
      orbeLuz.intensity = orbe.visible ? 7 : 0;
      sulco.uOrbe.value.copy(orbe.position);
      sulco.uK.value += ((orbe.visible ? 1 : 0) - sulco.uK.value) * Math.min(1, dt * 6);
      vezM.opacity += ((fase !== 'quieta' && !solved ? 0.95 : 0) - vezM.opacity) * Math.min(1, dt * 8);
      for (const p of placas) {
        p.k += ((p.w ? 1 : 0) - p.k) * Math.min(1, dt * 3);
        p.mat.opacity = Math.min(1, 0.72 * p.k);
        p.mat.color.setHex(p.k > 1.3 ? 0xffffff : 0xb9a4ff);
      }
      if (solved && desce < 1) poeLaje(Math.min(1, desce + dt / TP.laje));
      // ── o altar racha quando ele chega ao alto ──
      altar.update(dt, solved && ctx.here() && ctx.feetY() > -0.6);
      if (solved && altar.placa() && eK < 1) {
        if (eK === 0) ctx.sfx('door');
        poeSaida(Math.min(1, eK + dt / 1.6));
      }
      // ── O FECHO DO CAPÍTULO: saindo com a face nova, o cartão «CINCO · A Ordem», uma vez, por cima do passo ──
      const q = ctx.player.pos;
      const aqui = ctx.here() && !ctx.paused();
      if (eK > 0.9 && aqui && q.x < X0 - 0.5 && !ctx.flag('cap5')) {
        ctx.milestone('cap5');
        ctx.cartao(5);
      }
      // ── o elevador: sai sozinho com quem fica em cima; vem buscar quem espera no outro andar ──
      const pes = ctx.feetY();
      const em = aqui && naLaje(q.x, q.z, 0.28) && Math.abs(pes - cabY) < 0.5; // (0,28: ver c6retrato.ts)
      if (!cabVai) {
        if (aqui && !em) cabArma = 0; // (na pausa não: ver c6retrato.ts)
        else if (cabArma >= 0 && (cabArma += dt) > 0.9) cabVai = cabY < PC.alto - 0.01 ? 1 : -1;
        const espera = aqui && !naLaje(q.x, q.z) && q.x < X0 - 1.5 && ctx.flag('cap5');
        if (!cabVai && espera && Math.abs(pes - cabY) > 2 && (Math.abs(q.x - px0) < 3 || Math.abs(q.x - px1) < 3)) cabVai = pes > PC.alto / 2 ? 1 : -1;
        levou = em;
        if (cabVai) soa('elevSai16', cabOnde(), cabVol());
      } else {
        const falta = cabVai > 0 ? PC.alto - cabY : cabY;
        const feito = cabVai > 0 ? cabY : PC.alto - cabY;
        const antesY = cabY;
        cabY = THREE.MathUtils.clamp(cabY + cabVai * dt * Math.max(0.25, PC.vel * Math.min(1, (feito + 0.12) / 1.2, (falta + 0.05) / 1.2)), 0, PC.alto);
        const anda = Math.min(1, Math.abs(cabY - antesY) / Math.max(1e-4, dt * PC.vel)) * cabVol();
        soa('elev16', cabOnde(), anda);
        soa('elevPedra16', cabOnde(), anda);
        // (o contrapeso desce pela calha do norte enquanto a pedra sobe: ouve-se passar pelo meio, a uns 12 m; o corpo dele fica a 24,2 m menos a pedra)
        const longe = Math.abs(PC.alto + 0.7 - cabY - (pes + 1.6));
        if (longe < 6 && Math.abs(pes - cabY) < 3) soa('contra16', V((px0 + px1) / 2, cabY + 1, pz0), 1 / (1 + (longe / 1.7) ** 2));
        const meio = (PC.alto + 0.2) / 2;
        if (antesY < meio !== cabY < meio) soa('cruza16', V((px0 + px1) / 2, cabY + 1, pz0), cabVol());
        // (a 1ª subida: lá em cima, a laje do corredor sai do caminho antes de ele chegar)
        if (cabVai > 0 && em && !ctx.flag('fim5') && antesY < PC.alto - 5 && cabY >= PC.alto - 5) soa('corredor16', V(px0 - 6, PC.alto, (PC.emcima[0] + PC.emcima[1]) / 2));
        if (falta < 0.004 || cabY === 0 || cabY === PC.alto) {
          cabY = cabVai > 0 ? PC.alto : 0;
          cabVai = 0;
          cabArma = levou ? -1 : 0;
          soa('elevPara16', cabOnde(), cabVol());
        }
      }
      cabLuz.pos.y = cabY + LAMP_Y;
      poco.ve(eK > 0 || (aqui && q.x < X0));
      poco.anda(t, cabY);
      cabLuz.intensity = eK > 0 ? 2.2 : 0;
      mesaBox.min.y = cabY - 0.24;
      mesaBox.max.y = cabY;
      // O FIM, POR ENQUANTO (o molde do §280): no alto, fora do elevador, a tela «continua», uma vez. Dali o jogo segue
      if (ctx.flag('cap5') && !ctx.flag('fim5') && aqui && pes > PC.alto - 0.3 && q.x < px0 + 0.1) {
        if ((fimT += dt) > 0.4) {
          ctx.milestone('fim5');
          if (!CAP6) ctx.fimPorAgora?.(5); // (com o capítulo 6, dali se volta ao portão do abismo)
        }
      } else fimT = 0;
    },
    reset() {
      poeInicio();
      solved = false;
      poeLaje(0);
      poeSaida(0);
      altar.begin(false);
      if (altar.done()) {
        solved = true; // (a face já é do jogador: a sala não se fecha atrás dele)
        poeLaje(1);
        poeSaida(1);
      }
    },
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala volta resolvida: a laje no chão; com a face 6 já ganha, o altar aberto e a porta do elevador também
    skip() {
      poeInicio();
      SALA.solucao.forEach((p, i) => poePlaca(i, p));
      solved = true;
      poeLaje(1);
      altar.begin(true);
      if (ctx.flag('atravessar')) poeSaida(1);
    },
    isSolved: () => solved,
    // (§273) o altar em cena: da sala resolvida até a face nova falar, o dado não faz perguntas
    semPergunta: () => solved && !(altar.done() && altar.placa()),
    dispose() {},
  };
}
