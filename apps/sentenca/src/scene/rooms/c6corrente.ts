// CAPÍTULO 6 · SALA 6 · CORRENTE DE AR (na tela «Horário de Visita»; docs/cap6/puzzles.md §7; docs/cap6/planta.md; PUZZLES.md; `tools/verify_c6_corrente.mjs`).
// OS ECOS COMO PEÇA: cinco lâminas que se riscam (uma ao comprido, quatro atravessadas) e seis ecos, dois por faixa, cada um à espera diante de uma. Riscada a lâmina, eles
// também passam; quando ela volta, ficam do outro lado. A regra deles: ../visitaRegra.js, a mesma do verificador.
// A PORTA quer todas as paredes abertas ao mesmo tempo, e o jogador só risca duas (o dado e o eco). As outras três quem segura é a gente: dois que esperam, um de cada
// lado da mesma lâmina, acham-se no lugar dela quando ela some, e ela não volta em cima de ninguém (docs/REGRAS_FACES.md §4.1, regra 4).
// A SOLUÇÃO: 1 (e fechar antes de os três darem a volta), 2, 1, 3, 2, 3; e no fim o dado e o eco na 4 e na comprida.
// O JULGAMENTO: a argola. As cinco: o dado, o eco ou dois que se acharam. Senão, a recusa, e cada um volta ao seu lugar.
// O SEGREDO (a gema 1): no canto do sudoeste, atrás da lâmina baixa que tem a marca, mora um que não anda. Entra-se pelo lado, com a comprida riscada; no avesso da baixa,
// a mesma frase tem dois lugares para o giz. Não toca nas cinco. A arte: c6correnteArte.ts (docs/cap6/arte.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeGemNiche } from '../firegrid';
import { ecoWalker, lerpPose, makeEco, type Eco, type EcoPose } from '../ecos';
import { palavraNaCasa } from '../bocaRegra';
import { anda, comeca, dentro, resolvida, segura, type SalaVisita, type Visita } from '../visitaRegra';
import { WORDS } from '../../story/lexicon';
import { c4Mats, solido } from './c4kit';
import { CASA_F, CASA_S, casaPontos } from './c4casaPontos';
import { stairs } from './shell';
import { olhaPara } from './c5kit';
import { comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';
import { marcasPelaPorta, pelaPorta, pelaPortaX, semCostas } from './c6corte';
import { corredor6, emCinza, noQuadro } from './c6arte';
import { sinoChama } from './c4historia';
import { caixaS6, comecaS6, DA_COMPRIDA, luzDaGente, paraLaS6, pedrasNoMeio, poseS6, remateS6, saidaS6, sombraS6 } from './c6correnteArte';
import { arDaVisita, passosDosEcos } from './c6som';
import type { Inscription } from '../inscription';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { C6_CORRENTE } from '../../story/c6textos';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 78,25 + x e y = 72 + z (src/scene/planta_cap6.json). y 0 = o chão (-136).
// `planos` = o z de cada lâmina atravessada; `faixas` = onde a gente anda, e as lâminas que cruzam cada uma; `gente` = diante de qual espera, e de que lado (-1 = norte).
const SALA = {
  "sala": "Corrente de Ar",
  "planta": {"nivel": -136, "largura": 12.5, "comprimento": 20, "teto": 10},
  "caixa": {"X0": -6.25, "X1": 6.25, "Z0": -20, "Z1": 0},
  "mundo": {"origem": [78.25, 72], "entrada": {"parede": "O", "z": -14, "y": 2}, "saida": {"parede": "S", "x": -0.25, "y": 0}},
  "patamar": {"rect": [-6.25, -15.3, -4.55, -12.7], "y": 2, "degraus": {"zLow": -9.7, "n": 8}},
  "laminas": [
    {"id": "V", "eixo": "x", "c": -3.6, "de": -20, "ate": 0, "alto": 10, "nivel": 2.6, "palavras": ["eu", "lembrar", "mesa"]},
    {"id": "L1", "eixo": "z", "c": -16, "de": -3.53, "ate": 6.25, "alto": 10, "palavras": ["alguem", "vir", "alguem", "ir"]},
    {"id": "L2", "eixo": "z", "c": -12, "de": -3.53, "ate": 6.25, "alto": 10, "palavras": ["tempo", "ir", "eu", "esperar"]},
    {"id": "L3", "eixo": "z", "c": -8, "de": -0.15, "ate": 6.25, "alto": 10, "palavras": ["eu", "esperar", "ele"]},
    {"id": "L4", "eixo": "z", "c": -4, "de": -3.53, "ate": -0.45, "alto": 10, "palavras": ["ninguem", "ver", "eu"]}
  ],
  "batentes": [[-0.45, -8.25, -0.15, -7.75], [-0.45, -4.25, -0.15, -3.75]],
  "passo": 1.2,
  "planos": {"L1": -16, "L2": -12, "L3": -8, "L4": -4},
  "faixas": [
    {"x": -1.95, "laminas": ["L1", "L2", "L4"]},
    {"x": 1.4, "laminas": ["L1", "L2", "L3"]},
    {"x": 4.75, "laminas": ["L1", "L2", "L3"]}
  ],
  "gente": [
    {"q": "a", "faixa": 0, "diante": "L1", "lado": 1},
    {"q": "b", "faixa": 0, "diante": "L2", "lado": 1},
    {"q": "c", "faixa": 1, "diante": "L1", "lado": 1},
    {"q": "d", "faixa": 1, "diante": "L3", "lado": 1},
    {"q": "e", "faixa": 2, "diante": "L1", "lado": 1},
    {"q": "f", "faixa": 2, "diante": "L3", "lado": -1}
  ],
  "verga": ["abrir", "n5", "seguir", "abrir", "porta", "conf"],
  "solucao": {"lances": ["L1", "L2", "L1", "L3", "L2", "L3"], "pares": ["L1", "L2", "L3"], "riscos": ["L4", "V"]},
  "avesso": {
    "caixa": [-6.25, 0, -3.27, -3.67, 2.5, -3.13],
    "frase": ["todos", "ir", "conf"],
    "y": 1.35,
    "letra": 0.34,
    "talhadas": [["todos", -5.95], ["ir", -4.28], ["conf", -3.88]],
    "casas": [-5.42, -4.8],
    "aceita": [["menos", "n1"], ["menos", "ele"], ["menos", "alguem"]],
    "banco": [-4.75, -0.85, -4.05, 0],
    "senta": [-4.4, -0.62],
    "nicho": [-6.25, 1.1, -1.35]
  },
  "gema": "visita",
  "custo": {"lance": 6, "anda": 6, "recomeca": 14, "tentar": 8, "pensar": 1500}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const IDS = SALA.laminas.map((l) => l.id);
const REGRA = SALA as unknown as SalaVisita;
const LEXICO = WORDS as unknown as { id: string }[];

const ANDA: EcoPose = { lean: 0.04, head: 0.12, armR: [0.05, 0.08, 0.14], armL: [0.05, 0.08, 0.14] }; // (as outras poses deles: c6correnteArte.ts. Ninguém olha para o jogador)
const SENTADO: [number, EcoPose][] = [
  [0, { sit: 1, seat: 0.46, lean: 0.14, head: 0.05, armR: [0.55, 0, 0.8], armL: [0.55, 0, 0.8] }],
  [0.6, { sit: 1, seat: 0.46, lean: 0.18, head: -0.08, armR: [0.55, 0, 0.8], armL: [0.55, 0, 0.8] }],
];
const NEGA: [number, EcoPose][] = [
  [0, { ...SENTADO[0][1], headYaw: 0 }],
  [0.25, { ...SENTADO[0][1], headYaw: 0.5 }],
  [0.75, { ...SENTADO[0][1], headYaw: -0.5 }],
];
const APONTA: [number, EcoPose][] = [[0, { sit: 1, seat: 0.46, lean: 0.1, head: 0, headYaw: 0.8, armR: [0.5, 0, 0.7], armL: [1.2, 0.95, 0.1] }]];

export function buildC6Corrente(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS6(SALA);
  const M = { rocha: A.rocha };
  const M4 = c4Mats();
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
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.rocha, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, M.rocha, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS7 = !!planPlace('Letra Miúda'); // i18n-ok (chave da planta: sem a s7, o corredor acaba numa folha de pedra, no escuro)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS7, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);

  // ══ O PATAMAR (-134) e os degraus, para o sul ══
  solido(B, A.piso, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const zb = DEG.zLow - k * dp;
    rects.push([PAT.x1 - 0.08, zb - dp, PAT.x1, zb, ((k + 1) * PAT.y) / DEG.n]);
  }

  // ══ OS BATENTES (a ponta das lâminas que não vão de parede a parede) ══
  for (const [x0, z0, x1, z1] of SALA.batentes) solido(B, M.rocha, boxes, rects, x0, 0, z0, x1, H, z1);

  // ══ O CANTO DO SEGREDO ══ a lâmina baixa, com a marca; por fora, a frase inteira; no avesso, a mesma, com dois lugares lisos
  const AV = SALA.avesso;
  const [ax0, , az0, ax1, ah, az1] = AV.caixa;
  solido(B, A.baixa, boxes, rects, ax0, 0, az0, ax1, ah, az1);
  const escrita = (ins: Inscription, forca: number, alcance: number) => {
    for (const q of ins.panels) emCinza(q.mat, 1.5);
    A.U.daFrase(ins, { forca, alcance });
  };
  escrita(kit.inscribe({ words: AV.frase, x: (ax0 + ax1) / 2, y: 1.6, z: az0 - 0.012, nx: 0, nz: -1, size: 0.42, age: 0.1, seed: 6860 }), 2.3, 4.6);
  for (const [i, [w, x]] of (AV.talhadas as [string, number][]).entries()) for (const q of kit.inscribe({ words: [w], x, y: AV.y, z: az1 + 0.012, nx: 0, nz: 1, size: AV.letra, age: 0.1, seed: 6863 + i }).panels) emCinza(q.mat, 1.5);
  const casas = AV.casas.map((x) => casaPontos(kit, B, M4, boxes, x, AV.y, az1, 0, 1));
  solido(B, M.rocha, boxes, rects, AV.banco[0], 0, AV.banco[1], AV.banco[2], 0.44, AV.banco[3]);
  const nicho = makeGemNiche(kit, ctx, AV.nicho[0], AV.nicho[1], AV.nicho[2], 1, 0, undefined, SALA.gema);

  // ══ A FRASE DA PORTA ══
  escrita(kit.inscribe({ words: SALA.verga, x: SALA.mundo.saida.x, y: 3.5, z: Z1 - 0.03, nx: 0, nz: -1, size: 0.42, age: 0.05, seed: 6850 }), 1.9, 4.6);
  B.flush(kit);
  kit.bake();
  caixaS6(kit, A, SALA);
  remateS6(kit, A, SALA);
  const forro = saidaS6(kit, A, SALA, !comS7);

  // ══ A GENTE ══
  let solved = false;
  let doorK = 0;
  let gente: Visita[] = comeca(REGRA);
  // (cada um se vê também através das lâminas, mais fraco quanto mais pedra houver no meio: são luz, e a pedra é fina. Só de dentro da sala)
  // (atrás das luzes de cada um, a sombra do corpo: a de cá e a que se vê pela pedra; de cada par, desenha-se uma)
  const atraves: { e: Eco; p: THREE.Points; k: { value: number }; ca: ReturnType<typeof sombraS6>; la: ReturnType<typeof sombraS6>; onde: () => { x: number; z: number } }[] = [];
  const vulto = (e: Eco, onde: () => { x: number; z: number }) => {
    kit.group.add(e.points);
    const m = e.points.material as THREE.ShaderMaterial;
    const m2 = new THREE.ShaderMaterial().copy(m);
    const k = { value: 1 };
    m2.uniforms = { ...m.uniforms, uGain: k };
    m2.depthTest = false;
    const p = new THREE.Points(e.points.geometry, m2);
    p.frustumCulled = false;
    p.renderOrder = 6;
    p.userData.noPlan = p.userData.noCollide = true;
    e.points.add(p);
    const [ca, la] = [sombraS6(e.points.geometry, false), sombraS6(e.points.geometry, true)];
    e.points.add(ca.p, la.p);
    atraves.push({ e, p, k, ca, la, onde });
  };
  const DE_CA = 2.4; // (o brilho de quem não tem pedra na frente)
  const corpos = gente.map((p, i) => {
    const e = makeEco({ x: 0, z: 0, yaw: 0, keys: [[0, ANDA]], period: 1, n: 230, color: 0xf0f0ee, gain: DE_CA, seed: 6800 + i });
    vulto(e, () => e.points.position);
    return { p, e, points: e.points, w: ecoWalker({ step: 0.38 }), yaw: 0, k: 0, x: 0, z: 0, pe: 0, espera: 0, passo: null as null | ((p: THREE.Vector3, pe: number, k: number) => void), dx: i % 2 ? 0.3 : -0.3 };
  });
  passosDosEcos(ctx, corpos, SALA.laminas, true); // (docs/cap6/som.md)
  const poe = () => {
    corpos.forEach((c, i) => {
      c.p = gente[i];
      c.yaw = c.p.d > 0 ? 0 : Math.PI;
      c.x = REGRA.faixas[c.p.faixa].x + (c.p.junto ? 0 : c.dx);
      c.z = c.p.z;
      c.w.reset(c.x, c.z, c.yaw);
      c.k = c.p.junto ? 1 : 0;
      c.espera = c.p.anda ? 0 : 1;
    });
  };
  poe();
  // o que não anda
  const sentado = makeEco({ x: AV.senta[0], z: AV.senta[1], yaw: Math.PI, keys: SENTADO, period: 9, n: 220, color: 0xf0f0ee, gain: DE_CA, seed: 6830 });
  vulto(sentado, () => ({ x: AV.senta[0], z: AV.senta[1] }));

  // ══ AS LÂMINAS ══ (a que tem gente no lugar dela não volta; com a porta aberta, nenhuma volta mais)
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6700 + i * 20, () => solved || dentro(REGRA, gente, l.id), A.U));
  boxes.push(...laminas.map((l) => l.box));
  const RISC: Riscavel[] = [
    ...laminas.flatMap((l) => (l.risc ? [l.risc] : [])),
    { id: 'baixa', caixa: { min: V(ax0, 0, az0), max: V(ax1, ah, az1) }, confirmado: true, riscar: () => {} }, // i18n-ok (um id)
  ];
  const aberta = (id: string) => ctx.nao.naoE(id);
  const fechada = (id: string) => !aberta(id);
  const doRetrato = pelaPortaX(kit, { x: X0, z: SALA.mundo.entrada.z, y: PAT.y, dir: 1 }, () => false); // (vista da s5)
  const SUL = { eixo: 'z', c: Z1, m: SALA.mundo.saida.x, y: 0, dir: -1 } as const; // (e da s7, para trás)
  const [daMiuda, marcasDaMiuda] = [pelaPorta(kit, SUL, () => false), marcasPelaPorta(kit, SUL)];
  const costas = semCostas(kit);
  const paraLa = paraLaS6(kit, SALA); // (da s5, a comprida tapa tudo isto)
  DA_COMPRIDA.tapa = () => ctx.here() && ctx.player.pos.x > SALA.laminas[0].c + 0.3 && fechada('V');
  // (o dado, o eco, ou dois que se acharam ali; quem só está passando não conta)
  const aceita = () => IDS.every((id) => ctx.nao.riscada(id) || segura(gente, id));

  // ══ O GIZ DO AVESSO ══
  let rev = -1;
  let leEm = 0;
  let disse = '';
  let gemaAberta = nicho.taken;
  const lidas = () =>
    casas.map((c) =>
      palavraNaCasa(
        ctx.chalk.dotsOn(c.mesh).filter((d) => d.nz > 0.7).map((d) => [(d.x - c.c.x) * c.r.x + (d.z - c.c.z) * c.r.z, d.y - c.c.y] as [number, number]),
        CASA_S,
        CASA_F,
        LEXICO,
      ),
    );
  const le = (dt: number) => {
    if (gemaAberta) return;
    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      leEm = 1.1; // (ele espera a mão parar)
      return;
    }
    if (leEm <= 0 || (leEm -= dt) > 0) return;
    const ws = lidas();
    const f = ws.join(' ');
    if (f === disse) return;
    disse = f;
    if (AV.aceita.some((q) => q.join(' ') === f)) {
      gemaAberta = true;
      nicho.open();
      sentado.gesto(APONTA, 3);
    } else sentado.gesto(ws.every(Boolean) ? NEGA : SENTADO, ws.every(Boolean) ? 2.4 : 9);
  };

  // ══ A LUZ ══
  // (a pedra tem a luz da escrita e a da gente, que são conta: estas são só para as coisas, a mão e o dado)
  for (const [x, y, z, k] of [[-5, 4.4, -13, 5], [-5, 3, -5.4, 5], [1.4, 3.6, -14, 6], [1.4, 3.6, -6, 6]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;

  const groundY = (x: number, z: number) => {
    if (x > PAT.x1 || z < PAT.z0 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  const sino5 = sinoChama(ctx, 5, V(X0 - 14, 5, SALA.mundo.entrada.z), 9); // (docs/cap6/historia5.md §11: de longe, da cidade; só para quem já ouviu a 4ª e saiu de lá)
  const abreTudo = () => {
    solved = true;
    ctx.milestone('visita6'); // (o gancho da 5ª história do Contador: ../../story/conto.ts)
  };
  const estado = () => ({ gente: gente.map((p) => ({ q: p.q, z: +p.z.toFixed(2), d: p.d, junto: p.junto, anda: p.anda })), resolvida: solved, segredo: gemaAberta });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6corrente = () => ({ ...estado(), aceita: aceita(), porta: doorK, lidas: lidas(), gema: nicho.taken, casas: casas.map((c) => ({ c: c.c.toArray(), r: c.r.toArray() })), SALA });

  return {
    chapter: 6,
    name: 'Corrente de Ar', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C6_CORRENTE.legenda,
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
    vistaSeguinte: () => doorK > 0 && noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z1], [SALA.mundo.saida.x + 1, Z1]]),
    dressCorridor: corredor6(),
    start: V(X0 + 0.9, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2, // (de frente para o leste)
    fog: { color: '#0a0a0c', near: 20, far: 44 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDaVisita(ctx, SALA.laminas, { x: AV.senta[0], z: AV.senta[1] }, () => solved), // (docs/cap6/som.md)
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 },
    interactables: [
      {
        pos: V(SALA.mundo.saida.x, 1.3, Z1),
        r: 1.8,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 0, 1),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (aceita()) {
            abreTudo();
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
      nicho.interactable,
    ],
    rects: () => [...rects, ...laminas.flatMap((l) => l.rects()), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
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
    groundY,
    dieFloor: groundY,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      sino5(dt);
      if (ctx.dark() <= 0) {
        for (const l of anda(REGRA, gente, aberta, dt)) if (l !== 'sala' && ctx.here()) ctx.sfx('cap6', 'acham', corpos.find((c) => c.p.junto === l && !c.k)?.e.points.position);
        // (as que têm gente dentro continuam sem ser, aconteça o que acontecer com o dado; resolvida, todas)
        for (const id of IDS) if ((solved || segura(gente, id)) && !aberta(id)) ctx.nao.espera(id);
      }
      for (const c of corpos) {
        const p = c.p;
        c.k += ((p.junto ? 1 : 0) - c.k) * Math.min(1, dt * (p.junto ? 1.6 : 6)); // (acham-se devagar)
        if (!p.junto && c.k < 0.002) c.k = 0; // (separados de vez: o próximo encontro volta a soar)
        c.x = REGRA.faixas[p.faixa].x + c.dx * (1 - c.k);
        const quer = p.d > 0 ? 0 : Math.PI;
        c.yaw += Math.atan2(Math.sin(quer - c.yaw), Math.cos(quer - c.yaw)) * Math.min(1, dt * 5);
        c.w.update(c.x, p.z, c.yaw, dt);
        c.e.points.position.set(c.x, 0, p.z);
        c.e.points.rotation.y = c.yaw;
        c.espera += Math.sign((p.anda ? 0 : 1) - c.espera) * Math.min(Math.abs((p.anda ? 0 : 1) - c.espera), dt * 3.5);
        // (a mão que estava na pedra acha a outra; e só depois as cabeças baixam, uma para a outra)
        const P = poseS6(p.d);
        const junto = lerpPose(P.palma, P.fica, Math.max(0, c.k * 2 - 1));
        c.e.gesto([[0, c.w.pose(lerpPose(lerpPose(ANDA, P.espera, c.espera), junto, Math.min(1, c.k * 2)))]], 1, true);
        c.e.update(t);
        const f = Math.floor(c.w.phase * 2);
        luzDaGente(A, SALA, fechada, corpos.indexOf(c), p, c.x, c.k, dt);
        if (f !== c.pe && p.anda && ctx.here()) c.passo?.(c.e.points.position, f, 1);
        c.pe = f;
      }
      sentado.update(t);
      // (através da pedra, só de dentro da sala; e no canto do segredo, não: ali se lê e se escreve)
      const q = ctx.player.pos;
      const ve = ctx.here() && q.x > X0 - 0.3 && !(q.x < SALA.laminas[0].c && q.z > az1);
      const olho = ctx.aim().o;
      for (const v of atraves) {
        // (sem pedra no meio, basta o que se vê; com ela, um vulto mais apagado a cada pedra, que nunca some)
        const n = pedrasNoMeio(SALA, fechada, olho, v.onde().x, v.onde().z);
        const la = ve && n > 0;
        (v.e.points.material as THREE.Material).visible = v.ca.p.visible = !la;
        v.p.visible = v.la.p.visible = la;
        v.k.value += ([DE_CA, 1.15, 0.85, 0.65][Math.min(3, n)] - v.k.value) * Math.min(1, dt * 6);
        v.la.k.value += ([0.03, 0.036, 0.055, 0.075][Math.min(3, n)] - v.la.k.value) * Math.min(1, dt * 6);
      }
      const daPorta = noQuadro(ctx, [[SALA.mundo.saida.x - 1, Z1], [SALA.mundo.saida.x + 1, Z1]]);
      forro.visible = doorK > 0 && daPorta;
      paraLa.visible = ctx.here() || q.x > X0 - 0.6 || !fechada('V');
      A.anda(kit);
      doRetrato(olho, ctx.here());
      daMiuda(olho, ctx.here());
      marcasDaMiuda(olho, ctx.here());
      costas(olho);
      le(dt);
      nicho.update(dt, t);
      for (const l of laminas) l.anda(dt);
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      gente = comeca(REGRA);
      poe();
      nicho.reset();
      gemaAberta = nicho.taken;
      disse = '';
      for (const c of casas) ctx.chalk.clear(c.mesh);
    },
    recomecar() {
      if (solved) return;
      gente = comeca(REGRA);
      poe();
    },
    bonus: () => gemaAberta || nicho.taken,
    estado,
    skip() {
      solved = true;
      gente = resolvida(REGRA);
      poe();
      doorK = 1;
      door.setOpen(1);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
