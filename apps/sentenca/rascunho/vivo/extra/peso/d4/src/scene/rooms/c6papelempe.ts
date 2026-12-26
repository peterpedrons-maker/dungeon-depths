// CAPÍTULO 6 · SALA 1 · PAPEL EM PÉ (docs/cap6/puzzles.md §2; docs/cap6/planta.md §3; PUZZLES.md; `tools/verify_c6_papelempe.mjs`).
// A DESCOBERTA DO ATRAVESSAR: cinco lâminas com frase partem a sala em celas; a sexta, na parede do oeste, é lisa e tem a fresta.
// A PORTA diz PLACA ACIMA, sem marca. A placa está numa mísula alta da cela do sudoeste, com uma pedra em cima.
// A SOLUÇÃO: atravessar a lâmina do caminho; da cela do sudoeste, cravar o NÃO na pedra da placa (o PESO deixa de contar e a placa sobe); recolher com o DE NOVO
// na mão (o eco segura a riscada); com o dado de volta, atravessar até a porta; «Tentar abrir».
// O JULGAMENTO: a placa em cima agora e a frase da porta sem risco. Senão, a recusa. Graybox: a arte é do cenógrafo; os textos, do narrador (docs/cap6/textos.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { solido } from './c4kit';
import { stairs } from './shell';
import { olhaPara } from './c5kit';
import { comeca6, frase, lamina, mats6, TEMA6, type LaminaDef } from './c6kit';
import { blocoBruto, corredor6, DO_ABISMO, enfeite, noQuadro, pedra6, pedraQueSome } from './c6arte';
import { aguaS1, caixaS1, comecaS1, correnteS1, frestaS1, misulaS1, vidaS1 } from './c6papelempeArte';
import { passosDosEcos } from './c6som';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 29 + x e y = 115 + z (src/scene/planta_cap6.json). y 0 = o chão (-130).
const SALA = {
  "sala": "Papel em Pé",
  "planta": {"nivel": -130, "largura": 14, "comprimento": 18, "teto": 16},
  "caixa": {"X0": -7, "X1": 7, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [29, 115], "entrada": {"parede": "E", "z": -15, "y": 2}, "saida": {"parede": "N", "x": 0, "y": 0}},
  "patamar": {"rect": [5.2, -16.4, 7, -13.8], "y": 2, "degraus": {"zLow": -10.2, "n": 8}},
  "laminas": [
    {"id": "A", "eixo": "x", "c": 3.0, "de": -18, "ate": 0, "alto": 16, "nivel": 3.3, "palavras": ["eu", "colocar", "mesa"]},
    {"id": "B", "eixo": "z", "c": -9.0, "de": -7, "ate": 2.93, "alto": 16, "palavras": ["ele", "dizer", "eu", "fazer"]},
    {"id": "C", "eixo": "x", "c": -2.0, "de": -8.93, "ate": 0, "alto": 16, "palavras": ["ninguem", "ler", "livro"]},
    {"id": "D", "eixo": "x", "c": -1.3, "de": -18, "ate": -9.07, "alto": 16, "palavras": ["medo", "vir", "depois"]},
    {"id": "F", "eixo": "z", "c": -6.0, "de": 3.07, "ate": 7, "alto": 16, "palavras": ["todos", "menos", "n1"]}
  ],
  "porta": {"palavras": ["placa", "acima"], "y": 3.55, "larg": 1.5},
  "misula": {"rect": [-6.2, -1.8, -3.2, 0], "y": 4.2, "alto": 0.95, "nome": ["placa"]},
  "placa": {"p": [-4.7, -0.95], "half": 0.8, "pedra": [1.2, 1.6, 1.4]},
  "fresta": {"z": [-2.75, -2.25], "y": [0.9, 7], "fundo": {"x": -25.6, "z": [-5, 11], "y": [-15, 8]}},
  "volta": {"z": [-3.45, -1.55], "alto": 7},
  "agua": {"x": [3.3, 4.1], "z": [-17.2, -8.2], "trinca": -8.1},
  "custo": {"arremesso": 5, "recolher": 2, "eco": 4, "andar": 3, "tentar": 10, "pensar": 480}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;

export function buildC6PapelEmPe(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS1(); // (a pedra e a luz: c6papelempeArte.ts)
  const M = { ferro: mats6().ferro, rocha: A.rocha, clara: A.degrau, lamina: A.lisa };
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
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X0, H, -9); // o oeste, ao norte da lâmina lisa
  solido(B, M.rocha, boxes, [], X1, 0, Z0, X1 + 0.45, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X1, Z0, X1 + 0.45, PAT.z0, PAT.y], [X1, PAT.z1, X1 + 0.45, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('R', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS2 = !!planPlace('Por um Triz'); // i18n-ok (chave da planta)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS2, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);

  // ══ O PATAMAR (-128) e os degraus, para o sul ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const zb = DEG.zLow - k * dp;
    rects.push([PAT.x0, zb - dp, PAT.x0 + 0.08, zb, ((k + 1) * PAT.y) / DEG.n]);
  }
  solido(B, M.clara, boxes, [], PAT.x0, PAT.y, PAT.z0, PAT.x0 + 0.14, PAT.y + 0.7, PAT.z1);
  solido(B, M.clara, boxes, [], PAT.x0, PAT.y, PAT.z0, PAT.x1, PAT.y + 0.7, PAT.z0 + 0.14);
  rects.push([PAT.x0, PAT.z0, PAT.x0 + 0.14, PAT.z1], [PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.14]);

  // ══ A LÂMINA LISA e a FRESTA (a parede do oeste, z -9 a 0) ══ ninguém nunca disse nada dela: o dado quica. Pela fresta, 4 m de rocha adiante, a parede do
  // fundo da s15 (que ainda não existe): uma peça só, para se ver daqui. O peitoril esconde o pé dela
  const [FZ0, FZ1] = SALA.fresta.z;
  const [FY0, FY1] = SALA.fresta.y;
  for (const [y0, z0, y1, z1] of [[0, -9, H, FZ0], [0, FZ1, H, Z1], [0, FZ0, FY0, FZ1], [FY1, FZ0, H, FZ1]]) solido(B, M.lamina, boxes, [], X0 - 0.14, y0, z0, X0, y1, z1);
  const daLisa: Rect = [X0 - 0.6, -9, X0, Z1];
  const caixasDaLisa = boxes.slice(-4);
  for (const [y0, z0, y1, z1] of [[FY0 - 0.4, FZ0 - 0.6, FY1 + 0.4, FZ0], [FY0 - 0.4, FZ1, FY1 + 0.4, FZ1 + 0.6], [FY0 - 0.4, FZ0, FY0, FZ1], [FY1, FZ0, FY1 + 0.4, FZ1]]) boxes.push({ min: V(X0 - 4, y0, z0), max: V(X0 - 0.14, y1, z1) });
  boxes.push({ min: V(X0 - 4.2, FY0, FZ0), max: V(X0 - 0.5, FY1, FZ1) }); // (o dado não se perde lá dentro)
  const lisas = B.flush(kit).filter((m) => m.material === M.lamina);
  kit.bake();
  caixaS1(kit, A, SALA);
  const antesDaFresta = kit.group.children.length;
  frestaS1(kit, A, SALA);
  // ══ A FRESTA LARGA (docs/cap6/puzzles.md §16.8) ══ só depois do último altar (o marco `cap6`): é por ela que se volta da s15. Até lá, tudo fica como está
  const estreita = [...lisas, ...kit.group.children.slice(antesDaFresta)];
  const [wz0, wz1] = SALA.volta.z;
  const larga = new THREE.Group();
  const caixasLarga: Box[] = [];
  for (const [y0, z0, y1, z1] of [[0, -9, H, wz0], [0, wz1, H, Z1], [SALA.volta.alto, wz0, H, wz1]]) {
    const m = stoneBox(0.14, y1 - y0, z1 - z0, M.lamina, X0 - 0.07, (y0 + y1) / 2, (z0 + z1) / 2);
    larga.add(m);
    caixasLarga.push({ min: V(X0 - 0.14, -500, z0), max: V(X0, -499.9, z1) });
  }
  larga.visible = false;
  larga.userData.noPlan = true;
  kit.group.add(larga);
  boxes.push(...caixasLarga);
  const fechos = [...caixasDaLisa, ...boxes.slice(boxes.indexOf(caixasDaLisa[3]) + 1, -3)]; // (as da lisa, as da goela e a que segura o dado)
  let aberta = false;
  const alarga = () => {
    aberta = true;
    for (const o of estreita) o.visible = false;
    larga.visible = true;
    for (const b of fechos) (b.min.y = -500), (b.max.y = -499.9);
    [[0, H], [0, H], [SALA.volta.alto, H]].forEach(([a, b], i) => ((caixasLarga[i].min.y = a), (caixasLarga[i].max.y = b)));
  };
  const comVolta = !!planPlace('Vinte Passos'); // i18n-ok (chave da planta)
  // ══ A ÁGUA do abismo: um fio que entra pela rocha e some numa trinca do chão, do lado de cá da primeira lâmina ══
  const agua = aguaS1(kit, SALA, A);
  const ecos = vidaS1(kit);
  passosDosEcos(ctx, ecos, SALA.laminas); // (docs/cap6/som.md)

  // ══ AS LÂMINAS ══
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6100 + i * 20, undefined, A.U));
  boxes.push(...laminas.map((l) => l.box));

  // ══ A MÍSULA: a placa, a pedra em cima dela e o contrapeso (desce quando a placa sobe) ══
  const [mx0, mz0, mx1, mz1] = SALA.misula.rect;
  const MY = SALA.misula.y;
  const bloco = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.userData.noPlan = true;
    kit.group.add(m);
    kit.surfaces.push(m);
    return m;
  };
  const laje = misulaS1(A, SALA);
  kit.group.add(laje);
  kit.surfaces.push(laje);
  boxes.push({ min: V(mx0, MY - SALA.misula.alto, mz0), max: V(mx1, MY, mz1) });
  const [px, pz] = SALA.placa.p;
  const riscado = () => ctx.nao.riscada('peso');
  const plate = makePlate(kit, ctx, { x: px, z: pz, y: MY, half: SALA.placa.half, load: () => !riscado(), quiet: () => true, autoAim: false, contact: false });
  plate.force(true); // (a pedra já está nela)
  boxes.push(...plate.boxes);
  const [sw, sh, sd] = SALA.placa.pedra;
  const pesa = pedraQueSome(A.U, blocoBruto(sw, sh, sd, 6131, { k: 1.8, camadas: 3 }), sw, sh, sd);
  const pedra = pesa.grupo;
  pedra.position.set(px, MY + sh / 2, pz);
  kit.group.add(pedra);
  kit.surfaces.push(pesa.pedra);
  const pedraBox: Box = { min: V(px - sw / 2, MY, pz - sd / 2), max: V(px + sw / 2, MY + 0.07 + sh, pz + sd / 2) };
  boxes.push(pedraBox);
  const FERRO = pedra6(A.U, { tom: 0.62, liso: 0.6 });
  const corrente = new THREE.Mesh(correnteS1(5), FERRO);
  corrente.position.set(mx1 + 0.45, MY + 5.2, -0.35);
  kit.group.add(enfeite(corrente));
  const contrapeso = bloco(0.55, 0.8, 0.5, FERRO, mx1 + 0.45, MY + 2.4, -0.35);

  // ══ A FRASE DA PORTA (sem marca: riscável) ══
  const insPorta = kit.inscribe({ words: SALA.porta.palavras, x: SALA.mundo.saida.x, y: SALA.porta.y, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.5, age: 0.05, seed: 6190 });
  const porta = frase(kit, 'porta', insPorta, { luz: A.U.daFrase(insPorta, { alcance: 4.6, forca: 1.1 }) });
  // o nome da placa, na frente da mísula (de baixo ela não se vê): riscado, aquilo não é placa nenhuma, nem acima nem abaixo
  const insNome = kit.inscribe({ words: SALA.misula.nome, x: px - 0.95, y: MY - 0.62, z: mz0 - 0.012, nx: 0, nz: -1, size: 0.36, age: 0.08, seed: 6192 });
  const nome = frase(kit, 'nome', insNome, { luz: A.U.daFrase(insNome, { alcance: 2.6 }) });
  nome.alvo = undefined; // (tão perto da pedra, a auto-mira escolheria por ele: só a mira exata o acerta)

  const RISC: Riscavel[] = [
    ...laminas.flatMap((l) => (l.risc ? [l.risc] : [])),
    porta,
    nome,
    // (o efeito de uma face: o peso na placa. A pedra fica onde está e deixa de pesar)
    { id: 'peso', caixa: pedraBox, alvo: V(px, MY + 1.25, pz - sd / 2), corpo: () => [pedra], junto: () => [laje, ...nome.corpo!()], riscar: (on) => pesa.risca(on), semPontos: true },
  ];

  // ══ A LUZ: nenhum fogo (a legenda: «Luz sem fogo»). A escrita é a luz (docs/cap6/arte.md); aqui, luzes frias sem chama ══
  // (as de verdade são para o dado, a mão, as placas e as letras; a da pedra é a conta de c6arte.ts)
  for (const [x, y, z, k] of [[5, 3.8, -11.5, 9], [5, 3, -3, 6], [0.6, 3.6, -14.5, 9], [0.4, 3, -4.4, 8], [-5.4, 3.4, -4.4, 8], [-4.4, 3, -13.4, 7]]) {
    const e = kit.light(x, y, z, 0xe6e4de, k);
    e.shadow = false;
  }

  const longe = [...laminas.slice(1).map((l) => l.corpo), ...porta.corpo!(), ...nome.corpo!()];
  let abertaC = 0; // (a réstia da fresta passa pela lâmina do oeste quando ela não é)
  const luzDaC = (q: number, dt: number) => (abertaC += Math.sign(q - abertaC) * Math.min(Math.abs(q - abertaC), dt * 1.6));
  let solved = false;
  let doorK = 0;
  let entrou = 0;
  let placaBaixo = true; // (o som do contrapeso)
  const naFresta = () => ctx.player.pos.x < -5 && ctx.player.pos.z > -5;
  const aceita = () => !plate.down && !ctx.nao.naoE('nome') && !ctx.nao.naoE('porta');
  const groundY = (x: number, z: number) => {
    if (x < PAT.x0 || z < PAT.z0 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  const estado = () => ({ placa: plate.down, resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6papel = () => ({ ...estado(), aceita: aceita(), porta: doorK, SALA });

  return {
    chapter: 6,
    name: 'Papel em Pé', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Luz sem fogo.', 'Light, and no fire.', 'Luz sin fuego.'), // (narrador, docs/cap6/textos.md §2.1)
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
    // A ENTRADA vem do portão PEQUENO do abismo (c6portao.ts, dono do corredor), não da sala anterior da fila («Cinco Linhas»)
    linkedEntry: true,
    links: [
      { id: 'portao6', at: { x: entrance.entry.x, z: entrance.entry.z, dx: 1, dz: 0 }, y: PAT.y },
      { id: 'volta6', at: { x: X0 - 0.14, z: (wz0 + wz1) / 2, dx: -1, dz: 0 }, y: 0 }, // (a volta da s15, dona do corredor: c6vintepassos.ts)
    ],
    // (a s2 só se desenha pela porta aberta; ao norte da parede dela, a s1 não se vê mais)
    vistaSeguinte: () => doorK > 0 && ctx.player.pos.z > Z0 - 14 && noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z0], [SALA.mundo.saida.x + 1, Z0]]),
    dressCorridor: corredor6(),
    start: V(X1 - 0.9, PAT.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste: a primeira lâmina)
    fog: { color: '#0a0a0c', near: 20, far: 44 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    // (docs/cap6/som.md) O SILÊNCIO: a água que entra com o jogador some na trinca (é a última do jogo) e, para lá da primeira lâmina, quase não se ouve (enquanto a
    // lâmina é: riscada, ela não abafa nada); o ar pela fresta; e os passos dos ecos (`ecos`, acima)
    ambience: {
      size: 0.62,
      get fontes() {
        const A = SALA.agua;
        const k = ctx.player.pos.x < SALA.laminas[0].c && !ctx.nao.naoE('A') ? 0.4 : 1;
        const x = (A.x[0] + A.x[1]) / 2;
        return [
          { som: 'canal' as const, x, y: 0.1, z: A.z[0], ate: [x, 0.1, A.z[1]] as [number, number, number], r: 8, v: 0.34 * k, lp: k < 1 ? 500 : 1500 },
          { som: 'bica' as const, x, y: -0.6, z: A.trinca, r: 11, v: 0.6 * k, lp: k < 1 ? 480 : 1300, tom: 0.7 },
          { som: 'sopro' as const, x: X0 - 0.3, y: FY0, z: (FZ0 + FZ1) / 2, ate: [X0 - 0.3, FY1, (FZ0 + FZ1) / 2] as [number, number, number], r: 9, v: 0.5 },
        ];
      },
    },
    surfaceAt: (x, z) => (x > SALA.agua.x[0] && x < SALA.agua.x[1] && z < SALA.agua.trinca ? 'wet' : 'stone'),
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 13, chega: true }, // (a pedra da mísula se mira do chão da cela)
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
    rects: () => [...rects, ...(aberta ? ([[X0 - 0.6, -9, X0, wz0], [X0 - 0.6, wz1, X0, Z1]] as Rect[]) : [daLisa]), ...laminas.flatMap((l) => l.rects()), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, vel, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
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
      if (!aberta && comVolta && ctx.flag('cap6')) alarga();
      A.U.anda(kit);
      // (o abismo só se desenha para quem o vê pela boca do patamar: a faixa do leste, ou a sala toda com a lâmina do caminho riscada)
      DO_ABISMO.seVe = (ctx.player.pos.x > SALA.laminas[0].c - 0.4 || ctx.nao.naoE('A')) && Math.abs(ctx.player.pos.z - SALA.mundo.entrada.z) < 1 + (X1 - ctx.player.pos.x) * 1.1 && noQuadro(ctx, [[X1, SALA.mundo.entrada.z - 0.95], [X1, SALA.mundo.entrada.z + 0.95]], 0.6);
      for (const l of laminas) l.anda(dt);
      // (de lá, só se vê até a primeira lâmina)
      for (const o of longe) o.visible = !DO_ABISMO.aqui;
      pesa.anda(dt);
      A.U.uX.value.x = luzDaC(ctx.nao.naoE('C') ? 1 : 0, dt);
      agua.update();
      for (const q of ecos) q.anda(dt, t, ctx.here() && ctx.dark() <= 0);
      plate.update(dt);
      if (plate.down !== placaBaixo) {
        placaBaixo = plate.down;
        ctx.sfx('cap6', placaBaixo ? 'contraSobe' : 'contraDesce', contrapeso.position); // (docs/cap6/som.md)
      }
      pedra.position.y = MY + 0.07 * (1 - plate.k) + sh / 2;
      contrapeso.position.y = MY + 2.4 - 1.3 * (1 - plate.k);
      corrente.scale.y = (MY + 7.7 - contrapeso.position.y - 0.4) / 5;
      corrente.position.y = (MY + 7.7 + contrapeso.position.y + 0.4) / 2;
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
      // O CARTÃO DO CAPÍTULO («UM ZERO · O Silêncio»), uma vez, depois de uns passos; não por cima da parede do fundo, para quem está na fresta
      if (!ctx.flag('cap6abre') && ctx.here() && !ctx.paused() && !naFresta() && (entrou += dt) > 6) {
        ctx.milestone('cap6abre');
        ctx.cartao(6, 'open');
        ctx.sfx('cap6', 'cartao'); // (docs/cap6/som.md: uma nota, e depois nada)
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      plate.reset();
      plate.force(true);
      placaBaixo = true;
    },
    recomecar() {
      plate.force(true);
      placaBaixo = true;
    },
    estado,
    skip() {
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
