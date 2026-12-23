// CAPÍTULO 4 · SALA 14 · VERDE (docs/cap4/puzzles.md §14; docs/cap4/planta.md §4, §7 e §8; PUZZLES.md Sala 75; `tools/verify_c4_verde.mjs`).
// O RESPIRO 3: a gruta dos cristais. Entra-se num patamar, desce-se, sai-se: nada tranca. Publicada em 23/12.
// O FURO (o 5º da face 6, o A) no meio da gruta e a FOLHA p40 no caminho (`PAGE`: ela aparece quando o narrador a puser em story/herpages.ts).
// O SEGREDO (a GEMA 1 do capítulo, `c10`; a constelação C10): O CÉU EMBAIXO. No chão do fundo, uma moldura aberta (a dos conceitos) e nove colares em
// grade; nos quatro cantos, cristais miúdos chumbados em volta do colar (as fixas). O cristal maior da sala, a que vaga, está num colar igual, fora da
// moldura. Só ela troca de colar (EM VEZ DE), e entre dois colares do céu fica o risco do caminho dela (o líquido): ela ESCREVE com o caminho. Fora da
// moldura, o céu se apaga. O nicho da parede sul (a argola) abre quando os riscos são TEMPO: quatro fixas nos cantos, a moldura dos conceitos, um
// caminho fechado (src/scene/ceuEmbaixo.js, a MESMA regra do verificador). O cristal nunca acende nada: aqui ele só risca.
// NENHUM PENSAMENTO nesta sala liga o cristal a estrela (HISTORIA.md B12): seria dica. A gema fica no nicho lavrado, longe dos cristais.
// A ARTE (cenógrafo): `rooms/c4verdeArte.ts`.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { c4Mats, malhaTeto, manchaFria, solido, tetoRocha } from './c4kit';
import { arteVerde, gruta, grutaTeto } from './c4verdeArte'; // (a arte: a gruta, a água, o musgo)
import { corLiquido, criaLuzFria } from '../luzfria';
import { fineDust, lightShaft } from '../fx';
import { holeRim } from '../skyhole';
import { makeGemNiche } from '../firegrid';
import { argola } from '../argola';
import { planPlace } from '../plan';
import { ceuEmbaixo } from '../ceuEmbaixo';
import { WORDS } from '../../story/lexicon';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import type { Box, Casa, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS (docs/cap4/puzzles.md §14.2): x para o leste, z negativo para o norte, a origem no meio da parede sul; no mundo, x = 6,9 + x e
// y = -31 + z (o giro 'N' da planta, src/scene/planta_cap4.json). y 0 = o chão (-97 no mundo); a entrada (leste) fica 1 m acima, num patamar.
const SALA = {
  "sala": "Verde",
  "planta": {"nivel": -97, "largura": 7, "comprimento": 15, "teto": 8},
  "caixa": {"X0": -3.5, "X1": 3.5, "Z0": -15, "Z1": 0},
  "mundo": {"origem": [6.9, -31.0], "nota": "x do mundo = 6,9 + x; y do mundo = -31 + z (planta_cap4.py: a sala 14 em x 3,4 a 10,4, y -46 a -31)", "entrada": {"parede": "E", "z": -11.0, "de": "a s13 (o vestíbulo do oeste); entra-se a -96, 1 m acima do chão: o patamar"}, "saida": {"parede": "E", "z": -2.0, "para": "a s15, no chão (-97); respiro: a porta fica aberta"}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "mao": 1.34,
  "furo": {"mundo": [5.0, -38.5], "p": [-1.9, -7.5], "r": 0.38, "mancha": 1.3, "letra": "A"},
  "patamar": {"rect": [1.9, -12.1, 3.5, -9.9], "y": 1.0, "nota": "os degraus descem para o sul (z -9,9 a -8,1), rente à parede leste; o peitoril do oeste olha para o céu do chão"},
  "folha": {"id": "p40", "p": [1.2, -5.6], "o_que_e": "a folha p40, no caminho (o texto é do narrador)"},
  "ceu": {
    "centro": [-1.55, -13.05],
    "passo": 1.15,
    "nota": "nove colares no chão, em grade 3×3, o alto do glifo para o norte: 0 1 2 no norte, 6 7 8 no sul; em volta, talhada no chão, a moldura dos conceitos, aberta para o sul (para quem chega)",
    "casas": ["E0", "E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"],
    "moldura": "N",
    "fixas": [0, 2, 6, 8],
    "vaga": "o cristal grande, o maior da sala, num colar igual aos outros mas fora da moldura",
    "fora": {"id": "FORA", "p": [0.85, -7.6]},
    "palavra": "tempo"
  },
  "nicho": {"p": [-1.8, 1.25, 0.0], "gema": "c10", "o_que_e": "o nicho lavrado da parede sul, com a argola: longe dos cristais e do céu (11 m)"},
  "julgamento": "«Tentar abrir» o nicho (a argola): os riscos do céu são, exatamente, as linhas da palavra que cabe na moldura e nas quatro estrelas fixas; aceita: o nicho abre; senão, ctx.recusa() (o cristal volta ao colar de fora, o céu se apaga)",
  "custo": {"toque": 4, "andar": 3, "tentar": 14, "recusa": 6, "pensar": 9}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const CEU = SALA.ceu;
const REGRA = ceuEmbaixo(SALA, { lex: WORDS as unknown as { id: string; g?: { l?: [number, number][] } }[] });
const PAGE = SALA.folha.id;
const [PX0, PZ0, PX1, PZ1] = SALA.patamar.rect;
const PY = SALA.patamar.y;
const ESC = { z0: PZ1, z1: PZ1 + 1.8, n: 6 }; // (descem para o sul)
const pe = (ESC.z1 - ESC.z0) / ESC.n;
const [FX, FZ] = SALA.furo.p;
const FURO_R = SALA.furo.r;
const FRIO = 0xc8ead8;
const RC = 0.25; // o raio do colar
const FORA = CEU.fora.id;
// o meio do colar i da grade
const cel = (i: number): [number, number] => [CEU.centro[0] + ((i % 3) - 1) * CEU.passo, CEU.centro[1] + (Math.floor(i / 3) - 1) * CEU.passo];

export function buildC4Verde(ctx: Ctx): Room {
  const M = c4Mats();
  const kit = new Kit('troca');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.rockFloor, ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rock);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    c.visible = false; // (a mira e a colisão continuam neste plano; o que se vê é o teto de rocha, no fim)
    kit.add(c);
  }
  solido(B, gruta(), boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, Z1 + 0.6); // o oeste
  solido(B, gruta(), boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.dressed, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul (lavrado: o nicho)
  // A ENTRADA (leste, no patamar) e a SAÍDA (leste, no chão), na mesma parede
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PY, h: H - PY, wallMat: gruta(), uvScale: ST, thick: 0.45, frame: { ...entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1), a: -4.5, b: 4 } });
  const comS15 = !!planPlace('Embaixo do Rio'); // i18n-ok (chave da planta: sem a s15, o corredor da porta acaba numa parede)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS15, wallMat: gruta(), uvScale: ST, thick: 0.45, frame: { ...doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1), a: -4.5, b: 2 } });
  door.setOpen(1); // (respiro: a porta fica aberta)
  // o pé da parede leste debaixo da entrada
  solido(B, gruta(), boxes, [], X1, 0, Z0 - 0.6, X1 + 0.45, PY, -6.5);
  rects.push([X1, Z0, X1 + 0.45, -6.5, PY - 0.01]);

  // ══ O PATAMAR, a mureta do lado do céu e os degraus rente à parede leste ══
  solido(B, M.dressed, boxes, rects, PX0, 0, PZ0, PX1, PY, PZ1);
  for (const [x0, z0, x1, z1] of [[PX0, PZ0, PX0 + 0.18, PZ1], [PX0 + 0.18, PZ0, PX1, PZ0 + 0.18]]) {
    B.stone(x1 - x0, 0.3, z1 - z0, M.collar, (x0 + x1) / 2, PY + 0.15, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PY, z0), max: V(x1, PY + 0.3, z1) });
    rects.push([x0, z0, x1, z1]);
  }
  for (let k = 0; k < ESC.n; k++) {
    const za = ESC.z0 + k * pe;
    const top = ((ESC.n - k) * PY) / (ESC.n + 1);
    B.stone(PX1 - PX0, top, pe + 0.02, M.dressed, (PX0 + PX1) / 2, top / 2, za + pe / 2);
    boxes.push({ min: V(PX0, 0, za), max: V(PX1, top, za + pe) });
    rects.push([PX0 - 0.08, za, PX0, za + pe, top]);
  }

  // ══ O FURO (o 5º da face 6, o A) ══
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
    fineDust(kit.group, V(FX, H - 0.5, FZ), V(FX, 0.2, FZ), 0.3, 0.4, 110, 0xe8f4ee);
    manchaFria(kit.group, FX, 0, FZ, SALA.furo.mancha * 0.75, FRIO, 0.22);
    kit.light(FX, 1.6, FZ, 0x8fbcae, 9).range = 4;
  }

  // ══ A GRUTA: a rocha, os cristais, a água e o musgo (c4verdeArte.ts) ══
  const lf = criaLuzFria({ seed: 14501, longe: [[CEU.centro[0], 0, CEU.centro[1], 2.2], [CEU.fora.p[0], 0, CEU.fora.p[1], 1.4], [SALA.nicho.p[0], SALA.nicho.p[1], Z1, 2.4]] });
  arteVerde({
    kit, B, M, boxes, rects, caixa: SALA.caixa, H, lf, frio: FRIO,
    entrada: { z: SALA.mundo.entrada.z, y: PY }, saida: { z: SALA.mundo.saida.z }, furo: { x: FX, z: FZ, r: FURO_R },
    ceu: { x: CEU.centro[0], z: CEU.centro[1], m: CEU.passo + 0.6 }, folha: SALA.folha.p,
  });
  // a luz: só a do cristal (fria), duas fontes altas; e um fogo, o da saída (as lâmpadas da porta)
  kit.light(-1.0, H - 2.2, -11.4, 0x9ad8bc, 74).range = 13;
  kit.light(0.6, H - 2.2, -5.0, 0x9ad8bc, 64).range = 13;
  kit.light(-1.9, 2.0, -7.0, 0x9ad8bc, 16).range = 6; // (a da veia, baixa: a água e o pé da rocha)

  // ══ O CÉU EMBAIXO: a moldura aberta para o sul, os nove colares, as quatro fixas; e o colar de fora ══
  {
    const m = CEU.passo + 0.6;
    const [cx, cz] = CEU.centro;
    const w = 0.09;
    for (const [x, z, sx, sz] of [[cx - m, cz, w, 2 * m + w], [cx + m, cz, w, 2 * m + w], [cx, cz - m, 2 * m - w, w]]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), M.collar);
      f.rotation.x = -Math.PI / 2;
      f.position.set(x, 0.012, z);
      f.userData.noCollide = true;
      B.add(f);
    }
    const colarRaso = (x: number, z: number) => {
      const a = new THREE.Mesh(new THREE.RingGeometry(RC, RC + 0.11, 20), M.collar);
      const b = new THREE.Mesh(new THREE.CircleGeometry(RC, 20), M.dark);
      for (const [q, y] of [[a, 0.014], [b, 0.01]] as const) {
        q.rotation.x = -Math.PI / 2;
        q.position.set(x, y, z);
        q.userData.noCollide = true;
        q.userData.noPlan = true;
        B.add(q);
      }
    };
    for (let i = 0; i < 9; i++) colarRaso(...cel(i));
    colarRaso(CEU.fora.p[0], CEU.fora.p[1]);
  }
  // as FIXAS: quatro cristais miúdos chumbados na borda do colar (uma estrela de quatro pontas), que nada tira dali
  const lfF = criaLuzFria({ seed: 14601 });
  for (const i of CEU.fixas) {
    const [x, z] = cel(i);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) lfF.cacho(V(x + dx * (RC + 0.055), 0.0, z + dz * (RC + 0.055)), V(dx * 0.35, 1, dz * 0.35).normalize(), 0.17, { quantos: 2, abre: 0.3 });
  }
  // A QUE VAGA: o cristal maior (um grupo só, que a Troca leva de colar em colar)
  const vaga = new THREE.Group();
  {
    const l = criaLuzFria({ seed: 14701, forca: 1.15 });
    l.cacho(V(0, -0.03, 0), V(0, 1, 0), 1.15, { quantos: 7, abre: 0.32 });
    for (const m of l.malhas()) vaga.add(m);
    vaga.userData.noCollide = true;
    kit.group.add(vaga);
  }

  // OS RISCOS: um por pedaço entre dois colares (nascem do lado de onde ela veio)
  const riscoMat = [new THREE.MeshLambertMaterial({ color: corLiquido.fundo, emissive: corLiquido.env, emissiveIntensity: 0.7 }), new THREE.MeshLambertMaterial({ color: corLiquido.corpo, emissive: corLiquido.claro, emissiveIntensity: 0.85 })];
  interface Risco {
    g: THREE.Group;
    k: number;
    espera: number;
  }
  const malhaRisco: Record<string, THREE.Group> = {};
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 9; b++) {
      if (a >= b || REGRA.pedacos(a, b).length !== 1) continue;
      const g = new THREE.Group();
      riscoMat.forEach((mat, n) => {
        const w = n ? 0.075 : 0.17;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, w).rotateX(-Math.PI / 2).translate(0.5, n * 0.004, 0), mat);
        m.userData.noCollide = true;
        m.userData.noPlan = true;
        g.add(m);
      });
      g.position.y = 0.02;
      g.visible = false;
      kit.group.add(g);
      malhaRisco[REGRA.par(a, b)] = g;
    }
  const riscos = new Map<string, Risco>();
  const poeRisco = (a: number, b: number, espera: number, k = 0) => {
    const id = REGRA.par(a, b);
    if (riscos.has(id)) return false;
    const g = malhaRisco[id];
    const [ax, az] = cel(a);
    const [bx, bz] = cel(b);
    const L = Math.hypot(bx - ax, bz - az);
    g.position.set(ax, 0.02, az);
    g.rotation.y = Math.atan2(-(bz - az), bx - ax);
    g.scale.set(Math.max(0.001, L * k), 1, 1);
    g.userData.L = L;
    g.visible = k > 0;
    riscos.set(id, { g, k, espera });
    return true;
  };
  const apaga = () => {
    for (const r of riscos.values()) r.g.visible = false;
    riscos.clear();
  };

  // ══ O ESTADO: em que colar ela está ══
  let onde = FORA;
  let nRisco = 0; // (o som do risco: o n-ésimo do gesto)
  let aberto = false; // (o nicho abriu)
  const LUG: Record<string, [number, number]> = { ...Object.fromEntries(CEU.casas.map((id, i) => [id, cel(i)])), [FORA]: [CEU.fora.p[0], CEU.fora.p[1]] };
  const vagaBox: Box = { min: V(0, 0, 0), max: V(0, 0, 0) };
  const casas: Casa[] = Object.entries(LUG).map(([id, [x, z]]) => ({
    id,
    especie: 'coisa',
    colar: 'cristal',
    ponto: V(x, 0.1, z),
    caixa: [x - 0.42, -0.05, z - 0.42, x + 0.42, 0.3, z + 0.42],
    conteudo: () => (onde === id ? 'vaga' : null),
    sob: (p: THREE.Vector3) => p.y < 0.6 && Math.abs(p.x - x) < 0.5 && Math.abs(p.z - z) < 0.5,
    ativa: () => !aberto,
    corpo: () => (onde === id ? [vaga] : []),
  }));
  const poe = (id: string) => {
    onde = id;
    const [x, z] = LUG[id];
    vaga.position.set(x, 0, z);
    vagaBox.min.set(x - 0.28, 0, z - 0.28);
    vagaBox.max.set(x + 0.28, 1.05, z + 0.28);
    for (const c of casas) {
      const cheia = c.id === id;
      c.caixa![4] = cheia ? 1.15 : 0.3;
      c.ponto.y = cheia ? 0.5 : 0.1;
    }
  };
  poe(FORA);

  // ══ O NICHO da gema (a parede sul, lavrada; a argola: ele julga) e a FOLHA p40 no caminho ══
  const NI = SALA.nicho.p;
  const nicho = makeGemNiche(kit, ctx, NI[0], NI[1], Z1 - 0.02, 0, -1, undefined, SALA.nicho.gema);
  argola(nicho.slab, 0, 0.12, 0.065, 0, { chapa: true });
  if (nicho.taken) aberto = true;
  const interactables: Interactable[] = [
    {
      pos: V(NI[0], NI[1], Z1 - 0.7),
      r: 2.1,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !aberto && !nicho.taken && ctx.aim().d.z > 0.4,
      use: () => {
        if (aberto || ctx.dark() > 0) return;
        if (REGRA.aceita(riscos.keys())) {
          aberto = true;
          nicho.open();
        } else ctx.recusa();
      },
    },
    nicho.interactable,
  ];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }));
      leaf.position.set(SALA.folha.p[0], 0.012, SALA.folha.p[1]);
      leaf.rotation.set(0, 0.5, 0.01);
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.6,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => !taken,
        use: () => {
          taken = true;
          leaf.visible = false;
          diary.addPage(PAGE);
          ctx.sfx('gem');
        },
      });
    }
  }

  B.flush(kit);
  kit.bake();
  for (const l of [lf, lfF]) for (const m of l.malhas()) kit.group.add(m);
  kit.group.add(malhaTeto(tetoRocha({ x0: X0, x1: X1, z0: Z0, z1: Z1, y: H, seed: 14801, sobe: 1.4, fixos: [[FX, FZ, 1.3]], furos: [[FX, FZ, FURO_R]] }), grutaTeto()));

  const poeInicio = () => {
    apaga();
    poe(FORA);
  };
  if (aberto) poeInicio();
  const estado = () => ({ onde, riscos: [...riscos.keys()].sort(), aberto });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__verde = () => ({ ...estado(), aceita: REGRA.aceita(riscos.keys()), nicho: nicho.taken });

  const groundY = (x: number, z: number) => {
    if (x >= PX0 && z >= PZ0 && z <= PZ1) return PY;
    if (x >= PX0 && z > ESC.z0 && z < ESC.z1) return ((ESC.n - Math.min(ESC.n - 1, Math.floor((z - ESC.z0) / pe))) * PY) / (ESC.n + 1);
    return 0;
  };

  return {
    chapter: 4,
    eco: true,
    troca: true,
    name: 'Verde', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Tudo verde. Nenhuma planta.', 'All green. Not one plant.', 'Todo verde. Ni una planta.'), // (narrador, docs/cap4/textos.md §16: o estranho da sala; nada do chão, do céu nem de estrela, B12)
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
    skyHoles: [[FX, FZ]],
    start: new THREE.Vector3(X1 - 0.8, PY, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2,
    fog: { color: '#050404', near: 12, far: 34 },
    ambient: { color: 0x6c96ae, intensity: 3.3 },
    boxes: [...boxes, vagaBox, ...kit.boxes],
    interactables,
    ambience: { size: 0.7, quiet: true, drips: [{ x: X0 + 0.5, y: 0, z: -7.3 }], fontes: [{ som: 'brilho', x: 0.6, y: 1, z: -6.5, r: 15 }], raros: [{ som: 'tinido', cada: [7, 18] }, { som: 'furo', cada: [22, 50], x: FX, z: FZ, r: 12 }] },
    autoAim: { raio: 7 },
    casas: () => casas,
    trocar(a, b) {
      // (só há um cristal: dois colares vazios trocam nada)
      if (a !== onde && b !== onde) return;
      const de = onde;
      const para = a === onde ? b : a;
      const p = REGRA.passa(de, para);
      if (p === null) {
        if (riscos.size) ctx.sfx('cap4', 'ceuApaga', V(CEU.centro[0], 0, CEU.centro[1]));
        apaga();
      } else {
        let n = 0;
        for (const [x, y] of p) if (poeRisco(x, y, 0.35 + n * 0.3)) n++;
      }
      poe(para);
      return { a: a === para ? [vaga] : [], b: b === para ? [vaga] : [], som: [a === para ? 'cristal' : null, b === para ? 'cristal' : null] };
    },
    rects: () => {
      const [x, z] = LUG[onde];
      return [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true), [x - 0.3, z - 0.3, x + 0.3, z + 0.3, 1.0]];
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
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    calm: (x, z) => z > -7 && x < PX0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      nicho.update(dt, t);
      for (const r of riscos.values()) {
        if (r.k >= 1) continue;
        if ((r.espera -= dt) > 0) continue;
        if (r.k === 0) ctx.sfx('cap4', `risco${nRisco++ % 4}`, r.g.position);
        r.k = Math.min(1, r.k + dt / 0.3);
        r.g.visible = true;
        r.g.scale.x = Math.max(0.001, (r.g.userData.L as number) * r.k);
      }
    },
    reset() {
      poeInicio();
      aberto = nicho.taken;
      nicho.reset();
      ctx.eco.clear();
      ctx.troca.limpar();
    },
    // (L3) a recusa do nicho: a que vaga volta ao colar de fora, o céu se apaga
    recomecar() {
      if (aberto) return;
      poeInicio();
      ctx.troca.limpar();
    },
    estado,
    skip() {},
    isSolved: () => true, // (respiro: nada tranca)
    bonus: () => aberto || nicho.taken,
    dispose() {},
  };
}
