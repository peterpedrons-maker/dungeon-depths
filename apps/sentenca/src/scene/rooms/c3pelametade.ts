// CAPÍTULO 3 · SALA 9 · PELA METADE (o vão: a ponte quebrada no meio da fenda; docs/cap3/planta.md; DESIGN.md §204; PUZZLES.md Sala 53;
// `tools/verify_c3_pelametade.mjs`). Eco e Peso no vazio. A sala fica DENTRO da fenda: entra-se pela margem leste (de «Ninguém em Casa») e sai-se
// pela oeste (para «Fique à Vontade»).
// O LUGAR: na margem leste, a GALERIA (a obra que corria rente à parede) e, saindo dela, a CABEÇA da ponte e o PILAR do meio: a ponte de pedra
// existe até a metade. Do pilar até a margem oeste, o vão; nele pende a LAJE P (a metade de lá), em correntes de um pórtico de ferro. A laje SOBE
// enquanto a placa R (no pilar) está afundada, até o alto do pórtico (acima do chão: não se pisa nela); sem R, ela cai até o fundo das correntes.
// Ela não para sozinha no nível da ponte. A LÍNGUA Z, uma barra de ferro, sai do pilar por cima do rasgo do meio da laje (a laje passa por ela sem
// encostar) enquanto a placa Q (lá no norte da galeria, longe do pilar) está afundada.
// A REGRA NOVA (do motor do eco, §192, regra 3, que nenhuma sala tinha usado): o eco NÃO SE MEXE. Se a coisa embaixo dele sai, ele fica no ar,
// onde o dado estava. E o eco do Peso é um peso parado: a laje que SOBE até ele encosta e não o levanta (o puxão de R não basta para os dois);
// a que desce passa por ele.
// O JULGAMENTO: a travessia. Pisar no vão sem a laje, ou estar na laje quando ela se mexe, é cair: a Casa recusa (o escuro; a sala volta ao
// começo e o jogador, à entrada).
// A SOLUÇÃO (PUZZLES.md): o Peso em Q (a língua sai); o DE NOVO e recolher (o eco em Q segura a língua); do pilar, o Peso na língua; o DE NOVO e
// recolher: o eco novo fica na língua e o velho, em Q, se desfaz; Q sobe, a língua recolhe, e o eco fica NO AR sobre o vão, na altura da ponte; o
// Peso em R: a laje sobe, encosta no eco e para ali: a ponte inteira. Atravessar.
// A GEMA (a constelação da fenda, C9): do meio da laje, olhando para o norte, as luzinhas das paredes desenham VER; para o sul, DE NOVO (de outro
// lugar, elas se desencontram: constelacaoFenda.js). Escritos a giz nas duas casas da margem oeste (o do norte na parede norte do nicho, o do
// sul na sul), o nicho da gema abre.
// A ARTE é básica e legível (o `cenografo` faz a fina); os textos são provisórios (o `narrador` revisa).
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, lambert, type Frame } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { makeGemNiche } from '../firegrid';
import { mergeInto, rockSheet } from '../rocha';
import { planDoors } from '../plan';
import { lerPontos } from '../gizPontos';
import { lumes } from '../constelacaoFenda';
import { WORDS } from '../../story/lexicon';
import { c3Mats, fixedChain, sheave, stretchChain } from './c3kit';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';
import { fxDim, share } from '../fx';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o NORTE (a direita de quem entra), z +2 na entrada (o LESTE) e -8,5 no fundo do nicho da porta (o oeste); y 0 = o chão
// da galeria (-28 no mundo). `fenda`: as paredes de rocha (leste e oeste), o fundo e o teto, e as costelas de rocha do norte e do sul (o fim da
// sala; a do norte com uma fresta junto da parede leste, por onde se vê a fenda adiante; a do sul fecha: lá fica a s11). `galeria`, `cabeca` (a cabeça da ponte), `pilar` e `oeste` (a margem de lá): onde se anda. `vao`: a
// coluna da laje. `laje`: as três alturas (o fundo das correntes, o nível da ponte, o alto do pórtico), a meia largura do rasgo do meio, a tara
// (o peso dela: R puxa 2) e as velocidades. `lingua`: a barra (o meio em x, a meia largura, a boca no pilar e o comprimento para fora). `placas`:
// o meio, a meia largura e o que movem. `constelacao`: o olho de quem lê (o meio da laje, de pé), a meia abertura da grade e os dois glifos.
// `gema`: as casas de pontos (meia largura da moldura F e passo S, como em Arrepio) e o nicho. `custo` (s) e `pensar` (min): a régua (L1).
const SALA = {
  "caixa": { "X0": -8, "X1": 12, "Z0": -8.5, "Z1": 2, "entrada": 0, "porta": 2 },
  "fenda": { "leste": 2.0, "oeste": -7.5, "fundo": -16, "teto": 8, "norte": 12, "sul": -8, "fresta": 1.2 },
  "galeria": { "x0": -7.6, "x1": 11.6, "z0": 0.4, "z1": 2.0, "parapeito": 1.05 },
  "cabeca": { "x0": -0.2, "x1": 2.2, "z0": -1.0, "z1": 0.4 },
  "pilar": { "x0": -0.6, "x1": 2.6, "z0": -3.8, "z1": -1.0 },
  "vao": { "x0": -0.2, "x1": 2.2, "z0": -6.5, "z1": -3.8 },
  "oeste": { "x0": -1.4, "x1": 4.6, "z0": -8.5, "z1": -6.5, "nicho": -7.5, "alto": 3.6 },
  "laje": { "baixo": -6.0, "nivel": 0, "alto": 2.6, "rasgo": 0.18, "esp": 0.25, "tara": 1, "puxa": 2, "eco": 2, "sobe": 1.4, "desce": 2.2 },
  "lingua": { "x": 1.0, "meia": 0.12, "boca": -3.8, "comp": 1.6 },
  "placas": [
    { "id": "Q", "x": 9.6, "z": 1.2, "meia": 0.5, "move": "lingua" },
    { "id": "R", "x": 2.0, "z": -1.6, "meia": 0.5, "move": "laje" }
  ],
  "constelacao": { "olho": [1.0, 1.6, -5.15], "k": 0.5, "passo": 0.2, "cone": [5, 9], "norte": "ver", "sul": "denovo" },
  "gema": {
    "id": "c9", "F": 0.25, "S": 0.15,
    "casas": [
      { "le": "norte", "x": 4.35, "y": 1.35, "z": -8.0, "nx": -1, "nz": 0 },
      { "le": "sul", "x": -1.15, "y": 1.35, "z": -8.0, "nx": 1, "nz": 0 }
    ],
    "nicho": { "x": -0.05, "y": 1.25, "z": -8.5, "nx": 0, "nz": 1 }
  },
  "custo": { "andar": 7, "por": 5, "rec": 1.5, "cruzar": 5, "cair": 16 },
  "pensar": 15
}; // fim da SALA

const { Z0, Z1 } = SALA.caixa;
const F = SALA.fenda;
const GAL = SALA.galeria;
const CAB = SALA.cabeca;
const PIL = SALA.pilar;
const VAO = SALA.vao;
const OES = SALA.oeste;
const LJ = SALA.laje;
const LG = SALA.lingua;
const PL = (id: string) => SALA.placas.find((p) => p.id === id)!;
const PAR = GAL.parapeito;
const PORTICO = 5.0; // (a viga do pórtico da laje)

export function buildC3PelaMetade(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Pela Metade'); // i18n-ok (a chave da planta)
  const exAt = PD.exit.side === 'B' && PD.exit.at !== 0 ? PD.exit.at : SALA.caixa.porta;
  const enAt = PD.entry.side === 'F' ? PD.entry.at : SALA.caixa.entrada;
  // um bloco de pedra que o dado e o jogador sentem (`rect`: o jogador; `top`: por cima dele se passa)
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.dressed, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y1 > 0.3 && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };
  const parapeito = (x0: number, z0: number, x1: number, z1: number) => {
    solid(x0, 0, z0, x1, PAR, z1);
    B.stone(x1 - x0 + 0.08, 0.08, z1 - z0 + 0.08, M.dressed, (x0 + x1) / 2, PAR + 0.04, (z0 + z1) / 2);
    boxes.push({ min: V(x0 - 0.04, PAR, z0 - 0.04), max: V(x1 + 0.04, PAR + 0.08, z1 + 0.04) }); // (a capa, para o dado)
  };

  // ══ O CHÃO: a galeria, a cabeça da ponte, o pilar e a margem oeste (o nicho incluído) ══
  kit.add(floorPlane(GAL.x0, GAL.x1, GAL.z0, GAL.z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(CAB.x0, CAB.x1, CAB.z0, CAB.z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(PIL.x0, PIL.x1, PIL.z0, PIL.z1, 0, M.floor, 2 * ST));
  kit.add(floorPlane(OES.x0, OES.x1, OES.z0, OES.z1, 0, M.floor, 2 * ST));
  // embaixo de cada um, a obra até a rocha: a galeria é uma bancada cortada na parede leste; a cabeça e o pilar descem até o fundo da fenda; a
  // margem oeste é uma bancada na parede de lá
  solid(GAL.x0, -1.2, GAL.z0, GAL.x1, -0.02, GAL.z0 + 0.6, M.wall, false);
  solid(CAB.x0, -1.0, CAB.z0, CAB.x1, -0.02, CAB.z1, M.dressed, false);
  solid(PIL.x0 + 0.25, F.fundo, PIL.z0 + 0.25, PIL.x1 - 0.25, -0.02, PIL.z1 - 0.25, M.wall, false);
  B.stone(PIL.x1 - PIL.x0, 0.35, PIL.z1 - PIL.z0, M.dressed, (PIL.x0 + PIL.x1) / 2, -0.19, (PIL.z0 + PIL.z1) / 2); // (a capa do pilar)
  boxes.push({ min: V(PIL.x0, -0.37, PIL.z0), max: V(PIL.x1, 0, PIL.z1) });
  solid(OES.x0, -1.2, OES.z1 - 0.6, OES.x1, -0.02, OES.z1, M.wall, false);

  // ══ OS PARAPEITOS (o vão só se abre onde a ponte passa: na cabeça da galeria, na boca do pilar para a laje e na margem oeste) ══
  parapeito(GAL.x0, GAL.z0 - 0.3, CAB.x0, GAL.z0);
  parapeito(CAB.x1, GAL.z0 - 0.3, GAL.x1, GAL.z0);
  parapeito(CAB.x0 - 0.25, CAB.z0, CAB.x0, CAB.z1 - 0.3);
  parapeito(CAB.x1, CAB.z0, CAB.x1 + 0.25, CAB.z1 - 0.3);
  parapeito(PIL.x0, PIL.z0, PIL.x0 + 0.25, PIL.z1);
  parapeito(PIL.x1 - 0.25, PIL.z0, PIL.x1, PIL.z1);
  parapeito(PIL.x0, PIL.z1 - 0.25, CAB.x0 - 0.25, PIL.z1);
  parapeito(CAB.x1 + 0.25, PIL.z1 - 0.25, PIL.x1, PIL.z1);
  parapeito(PIL.x0 + 0.25, PIL.z0, VAO.x0, PIL.z0 + 0.25);
  parapeito(VAO.x1, PIL.z0, PIL.x1 - 0.25, PIL.z0 + 0.25);
  parapeito(OES.x0, OES.z1 - 0.25, VAO.x0, OES.z1);
  parapeito(VAO.x1, OES.z1 - 0.25, OES.x1, OES.z1);
  parapeito(OES.x0, OES.nicho, OES.x0 + 0.25, OES.z1 - 0.25);
  parapeito(OES.x1 - 0.25, OES.nicho, OES.x1, OES.z1 - 0.25);
  // as pontas da galeria (o norte e o sul): a rocha da costela fecha
  solid(GAL.x1, 0, GAL.z0 - 0.3, F.norte, 3.2, GAL.z1, M.wall);
  solid(F.sul, 0, GAL.z0 - 0.3, GAL.x0, 3.2, GAL.z1, M.wall);

  // ══ A PAREDE LESTE (a da entrada: a obra da galeria até 4,5 m, a rocha em cima) E O NICHO DA MARGEM OESTE ══
  const WALL_H = 4.5;
  const enFrame: Frame = { q: 0, x: enAt, z: Z1, a: GAL.x0 - enAt, b: GAL.x1 - enAt };
  const entrance = buildEntrance(kit, { x0: GAL.x0, x1: GAL.x1, z: Z1, h: WALL_H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: enFrame });
  const exFrame: Frame = { q: 0, x: exAt, z: Z0, a: OES.x0 + 0.25 - exAt, b: OES.x1 - 0.25 - exAt };
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: OES.alto, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: exFrame });
  door.setOpen(1);
  // as paredes do nicho (norte e sul) e o teto dele
  solid(OES.x1 - 0.25, 0, Z0, OES.x1 + 0.2, OES.alto, OES.nicho, M.wall);
  solid(OES.x0 - 0.2, 0, Z0, OES.x0 + 0.25, OES.alto, OES.nicho, M.wall);
  B.stone(OES.x1 - OES.x0 + 0.4, 0.4, OES.nicho - Z0 + 0.3, M.dressed, (OES.x0 + OES.x1) / 2, OES.alto + 0.2, (Z0 + OES.nicho) / 2 + 0.15);

  // ══ A ROCHA DA FENDA: as duas paredes, o fundo, o teto e as duas costelas (com a fresta junto da parede leste, por onde se vê adiante) ══
  const rockGeos: THREE.BufferGeometry[] = [];
  const sheet = (origin: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, lu: number, lv: number, seed: number, flip = false, amp = 0.25) =>
    rockGeos.push(rockSheet({ origin, u, v, lu, lv, cell: 0.9, amp, freq: 0.5, seed, flip }));
  const N2 = F.norte + 10; // (a fenda continua para lá da costela do norte: o que se vê pela fresta. Ao sul, não: lá embaixo fica a s11)
  const S2 = F.sul;
  // a parede leste: embaixo da galeria (até o fundo) e em cima da obra (até o teto), e para lá das costelas
  sheet(V(S2, F.fundo, F.leste), V(1, 0, 0), V(0, 1, 0), N2 - S2, -F.fundo - 0.05, 9101, true, 0.15);
  sheet(V(S2, WALL_H, F.leste), V(1, 0, 0), V(0, 1, 0), N2 - S2, F.teto - WALL_H, 9102, true, 0.15);
  // a parede oeste (o nicho é um furo nela: a rocha em volta dele)
  sheet(V(S2, F.fundo, F.oeste), V(1, 0, 0), V(0, 1, 0), N2 - S2, -F.fundo, 9103, false, 0.15);
  sheet(V(S2, OES.alto + 0.4, F.oeste), V(1, 0, 0), V(0, 1, 0), N2 - S2, F.teto - OES.alto - 0.4, 9104, false, 0.15);
  sheet(V(S2, 0, F.oeste), V(1, 0, 0), V(0, 1, 0), OES.x0 - 0.2 - S2, OES.alto + 0.4, 9105, false, 0.15);
  sheet(V(OES.x1 + 0.2, 0, F.oeste), V(1, 0, 0), V(0, 1, 0), N2 - OES.x1 - 0.2, OES.alto + 0.4, 9106, false, 0.15);
  // o fundo e o teto
  sheet(V(S2, F.fundo, F.oeste), V(1, 0, 0), V(0, 0, 1), N2 - S2, F.leste - F.oeste, 9107, true, 0.35);
  sheet(V(S2, F.teto, F.oeste), V(1, 0, 0), V(0, 0, 1), N2 - S2, F.leste - F.oeste, 9108, false, 0.3);
  // as costelas: do fundo ao teto; a do norte, da parede oeste até a fresta; a do sul, de parede a parede (as luzes do meio da constelação ficam nelas)
  sheet(V(F.norte, F.fundo, F.oeste), V(0, 0, 1), V(0, 1, 0), F.leste - F.fresta - F.oeste, F.teto - F.fundo, 9109, false, 0.12);
  sheet(V(F.sul, F.fundo, F.oeste), V(0, 0, 1), V(0, 1, 0), F.leste - F.oeste, F.teto - F.fundo, 9110, true, 0.12);
  const rockMesh = mergeInto(rockGeos, M.rock);
  rockMesh.userData.noPlan = true;
  kit.group.add(rockMesh);
  // (o longe, pela fresta do norte: o escuro da fenda e, lá no fim, o brilho frio do balcão de Vertigem; ao sul, só o escuro)
  for (const [x, glow] of [[N2 - 0.2, true]] as const) {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(F.leste - F.oeste, F.teto - F.fundo), new THREE.MeshBasicMaterial({ color: 0x05070c, side: THREE.DoubleSide }));
    back.rotation.y = Math.PI / 2;
    back.position.set(x, (F.teto + F.fundo) / 2, (F.leste + F.oeste) / 2);
    back.userData.noPlan = true;
    kit.group.add(back);
    if (glow) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ color: 0x8a6a44, fog: false, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
      g.rotation.y = Math.PI / 2;
      g.position.set(x - 0.1, 1.4, F.leste - 1.2);
      g.userData.noPlan = true;
      kit.group.add(g);
    }
  }

  // ══ O PÓRTICO DA LAJE (quatro pés, nas pontas do vão, e as vigas lá em cima) E AS CORRENTES ══
  const PX = [VAO.x0 - 0.25, VAO.x1 + 0.25];
  const PZ = [VAO.z1 + 0.15, VAO.z0 - 0.15];
  for (const x of PX)
    for (const z of PZ) {
      B.stone(0.22, PORTICO + 0.2, 0.22, M.iron, x, PORTICO / 2 + 0.1, z);
      boxes.push({ min: V(x - 0.11, 0, z - 0.11), max: V(x + 0.11, PORTICO + 0.2, z + 0.11) });
      rects.push([x - 0.11, z - 0.11, x + 0.11, z + 0.11]);
    }
  for (const x of PX) B.stone(0.18, 0.22, PZ[0] - PZ[1] + 0.22, M.iron, x, PORTICO, (PZ[0] + PZ[1]) / 2);
  for (const z of PZ) B.stone(PX[1] - PX[0] + 0.22, 0.2, 0.18, M.iron, (PX[0] + PX[1]) / 2, PORTICO + 0.2, z);
  // as roldanas sobre os quatro cantos da laje, e as correntes que descem até ela (esticadas a cada quadro)
  const CANTOS = [[VAO.x0 + 0.15, VAO.z1 - 0.2], [VAO.x1 - 0.15, VAO.z1 - 0.2], [VAO.x0 + 0.15, VAO.z0 + 0.2], [VAO.x1 - 0.15, VAO.z0 + 0.2]];
  const susp = CANTOS.map(([x, z]) => {
    sheave(B, M.chain, x < 1 ? PX[0] + 0.12 : PX[1] - 0.12, PORTICO - 0.18, z, 'x', 0.14, 0);
    return { ch: stretchChain(kit, M.chain), x, z };
  });
  // a corrente de R: sobe da orelha da placa até a viga do pórtico do lado do pilar (é ela que puxa a laje)
  {
    const r = PL('R');
    fixedChain(kit, M.chain, [V(r.x + 0.55, 0.1, r.z), V(r.x + 0.55, PORTICO + 0.1, r.z), V(PX[1] - 0.1, PORTICO + 0.1, PZ[0])]);
    sheave(B, M.chain, r.x + 0.55, PORTICO + 0.1, r.z, 'x', 0.14, 0);
    B.stone(0.2, 0.16, 0.2, M.chain, r.x + 0.55, 0.08, r.z);
    B.stone(0.3, 0.2, 0.3, M.iron, r.x + 0.55, PORTICO + 0.3, r.z);
    boxes.push({ min: V(r.x + 0.45, 0, r.z - 0.1), max: V(r.x + 0.65, 0.16, r.z + 0.1) });
  }

  // ══ A LAJE P (duas metades com o rasgo do meio, por onde a língua passa; presas embaixo, longe do alcance da língua) ══
  const laje = new THREE.Group();
  kit.group.add(laje);
  {
    const half = (x0: number, x1: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, LJ.esp, VAO.z1 - VAO.z0 - 0.04), M.dressed);
      m.position.set((x0 + x1) / 2, -LJ.esp / 2, (VAO.z0 + VAO.z1) / 2);
      laje.add(m);
    };
    half(VAO.x0, LG.x - LJ.rasgo);
    half(LG.x + LJ.rasgo, VAO.x1);
    // as travessas de ferro embaixo (só da ponta da língua para lá: a língua nunca bate nelas) e as cintas nas bordas
    for (const z of [VAO.z0 + 0.12, LG.boca - LG.comp - 0.3]) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(VAO.x1 - VAO.x0, 0.12, 0.16), M.iron);
      t.position.set((VAO.x0 + VAO.x1) / 2, -LJ.esp - 0.06, z);
      laje.add(t);
    }
    for (const x of [VAO.x0 + 0.05, VAO.x1 - 0.05]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, VAO.z1 - VAO.z0 - 0.04), M.iron);
      c.position.set(x, 0.0, (VAO.z0 + VAO.z1) / 2);
      laje.add(c);
    }
  }
  laje.traverse((o) => kit.surfaces.push(o));
  const lajeBox: Box = { min: V(VAO.x0, 0, VAO.z0), max: V(VAO.x1, 0, VAO.z1) };
  boxes.push(lajeBox);

  // ══ A LÍNGUA Z (a barra de ferro que sai da boca no pilar, por cima do rasgo da laje) ══
  const LTOT = LG.comp + 0.4;
  const lingua = new THREE.Mesh(new THREE.BoxGeometry(2 * LG.meia, 0.1, LTOT), M.chain);
  kit.group.add(lingua);
  kit.surfaces.push(lingua);
  {
    // a boca no pilar (o rasgo escuro na face oeste dele) e o canal no chão por onde a corrente de Q chega
    const boca = new THREE.Mesh(new THREE.PlaneGeometry(2 * LG.meia + 0.12, 0.2), new THREE.MeshBasicMaterial({ color: 0x05060a }));
    boca.rotation.y = Math.PI;
    boca.position.set(LG.x, -0.12, LG.boca - 0.002);
    boca.userData.noPlan = true;
    boca.userData.noCollide = true;
    kit.group.add(boca);
    const q = PL('Q');
    const canal = (x0: number, z0: number, x1: number, z1: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0) + 0.16, Math.abs(z1 - z0) + 0.16), new THREE.MeshBasicMaterial({ color: 0x0b0d12 }));
      m.rotation.x = -Math.PI / 2;
      m.position.set((x0 + x1) / 2, 0.006, (z0 + z1) / 2);
      m.userData.noPlan = true;
      kit.group.add(m);
    };
    const cz = GAL.z0 + 0.25;
    canal(q.x - 0.55, cz, LG.x, cz);
    canal(LG.x, cz, LG.x, LG.boca + 0.1);
    fixedChain(kit, M.chain, [V(q.x - 0.55, 0.03, q.z), V(q.x - 0.55, 0.03, cz), V(LG.x, 0.03, cz), V(LG.x, 0.03, LG.boca + 0.1)]);
  }
  const linguaBox: Box = { min: V(LG.x - LG.meia, -0.1, LG.boca), max: V(LG.x + LG.meia, 0, LG.boca) };
  boxes.push(linguaBox);

  // ══ AS PLACAS ══
  const plates = Object.fromEntries(SALA.placas.map((p) => [p.id, makePlate(kit, ctx, { x: p.x, z: p.z, half: p.meia, batch: B })])) as Record<'Q' | 'R', ReturnType<typeof makePlate>>;
  for (const p of Object.values(plates)) boxes.push(...p.boxes);

  // ══ A CONSTELAÇÃO (C9): as luzinhas nas paredes da fenda (o desenho é de constelacaoFenda.js; o verificador usa o mesmo arquivo) ══
  const lex = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] } }[];
  const C = SALA.constelacao;
  const PAREDES = { leste: F.leste, oeste: F.oeste, norte: F.norte, sul: F.sul, teto: F.teto, fundo: F.fundo };
  const todas = [
    ...lumes({ olho: C.olho as [number, number, number], sentido: 1, k: C.k, passo: C.passo, paredes: PAREDES }, lex.find((w) => w.id === C.norte)!.g!),
    ...lumes({ olho: C.olho as [number, number, number], sentido: -1, k: C.k, passo: C.passo, paredes: PAREDES }, lex.find((w) => w.id === C.sul)!.g!),
  ];
  // (cada luz no fundo de um FURINHO na rocha apontado para o olho de quem lê: só aparece perto da linha dele, `cone` graus; a mesma conta de
  // `brilho` em constelacaoFenda.js, aqui no shader. Os furinhos, escuros, se veem de qualquer lugar: pontos pretos na rocha)
  const cosIn = Math.cos((C.cone[0] * Math.PI) / 180);
  const cosOut = Math.cos((C.cone[1] * Math.PI) / 180);
  for (const big of [true, false]) {
    const ls = todas.filter((l) => l.no === big);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(ls.flatMap((l) => [l.x, l.y, l.z]), 3));
    g.setAttribute('aim', new THREE.Float32BufferAttribute(ls.flatMap((l) => { const d = V(C.olho[0] - l.x, C.olho[1] - l.y, C.olho[2] - l.z).normalize(); return [d.x, d.y, d.z]; }), 3));
    const mat = share(
      new THREE.ShaderMaterial({
        uniforms: { uDim: fxDim, uColor: { value: new THREE.Color(big ? 0xcfe0f4 : 0x9fb4d0) }, uIn: { value: cosIn }, uOut: { value: cosOut }, uSize: { value: big ? 4 : 2 } },
        vertexShader: `
        uniform float uIn; uniform float uOut; uniform float uSize;
        attribute vec3 aim;
        varying float vA;
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vec3 toCam = normalize(cameraPosition - wp.xyz);
          vec3 aimW = normalize(mat3(modelMatrix) * aim);
          vA = smoothstep(uOut, uIn, dot(aimW, toCam));
          gl_Position = projectionMatrix * viewMatrix * wp;
          gl_PointSize = uSize;
        }`,
        fragmentShader: `
        uniform vec3 uColor; uniform float uDim;
        varying float vA;
        void main(){ if (vA < 0.05) discard; gl_FragColor = vec4(uColor * vA * uDim, 1.0); }`,
        depthWrite: false,
      }),
    );
    const pts = new THREE.Points(g, mat);
    pts.userData.noPlan = true;
    pts.userData.noCollide = true;
    pts.frustumCulled = false;
    pts.renderOrder = 5;
    kit.group.add(pts);
    // o furinho (um ponto escuro na rocha, logo atrás da luz)
    const gh = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ls.flatMap((l) => { const d = V(l.x - C.olho[0], l.y - C.olho[1], l.z - C.olho[2]).normalize().multiplyScalar(0.06); return [l.x + d.x, l.y + d.y, l.z + d.z]; }), 3));
    const holes = new THREE.Points(gh, new THREE.PointsMaterial({ color: 0x020305, size: big ? 3 : 2, sizeAttenuation: false }));
    holes.userData.noPlan = true;
    holes.userData.noCollide = true;
    kit.group.add(holes);
  }

  // ══ A GEMA: as duas casas de pontos nas paredes do nicho e o nicho no fundo dele ══
  const GM = SALA.gema;
  interface Casa {
    mesh: THREE.Mesh;
    c: THREE.Vector3;
    n: THREE.Vector3;
    le: string;
  }
  const casaMat = lambert(null, 0x8d8a83);
  const casas: Casa[] = GM.casas.map((k) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(k.nz) > 0.5 ? 2 * GM.F + 0.06 : 0.03, 2 * GM.F + 0.06, Math.abs(k.nz) > 0.5 ? 0.03 : 2 * GM.F + 0.06), casaMat);
    mesh.position.set(k.x + k.nx * 0.006, k.y, k.z + k.nz * 0.006);
    kit.add(mesh);
    // as nove covinhas (pontos escuros) e a moldura riscada de leve
    for (let i = 0; i < 9; i++) {
      const u = ((i % 3) - 1) * GM.S;
      const v = (1 - Math.floor(i / 3)) * GM.S;
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.035), new THREE.MeshBasicMaterial({ color: 0x3a3833 }));
      d.position.set(k.x + k.nx * 0.024 + (k.nx ? 0 : u), k.y + v, k.z + k.nz * 0.024 + (k.nx ? -u * k.nx : 0));
      d.rotation.y = Math.atan2(k.nx, k.nz);
      d.userData.noPlan = true;
      kit.group.add(d);
    }
    return { mesh, c: V(k.x + k.nx * 0.021, k.y, k.z + k.nz * 0.021), n: V(k.nx, 0, k.nz), le: k.le };
  });
  const leCasa = (c: Casa) => {
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
    if (!dots.length) return null;
    const pts = dots.map((d) => [(d.x - c.c.x) * c.n.z - (d.z - c.c.z) * c.n.x, d.y - c.c.y] as [number, number]);
    return lerPontos(pts, GM.S, GM.F, lex);
  };
  const nicho = makeGemNiche(kit, ctx, GM.nicho.x, GM.nicho.y, GM.nicho.z, GM.nicho.nx, GM.nicho.nz, undefined, GM.id);
  let gemaAberta = false;
  let rev = -1;

  // ══ A LUZ ══
  kit.torch(GAL.x1 - 1.0, 2.3, GAL.z1 - 0.05, 0, -1, 0.4);
  kit.torch(3.6, 2.3, GAL.z1 - 0.05, 0, -1, 1.3);
  kit.torch(-4.6, 2.3, GAL.z1 - 0.05, 0, -1, 2.2);
  kit.torch(OES.x1 - 0.55, 2.2, Z0 + 0.05, 0, 1, 0.9);
  // (frias: o pilar, a laje e o vão, para a máquina ler de longe; e a placa Q lá no norte)
  kit.light(1.0, 3.2, -2.4, 0x7d8ca8, 9);
  kit.light(1.0, 3.6, -5.2, 0x7d8ca8, 10);
  kit.light(1.0, -3.0, -5.2, 0x3c4960, 8);
  kit.light(PL('Q').x, 2.4, PL('Q').z - 0.4, 0xd89a5c, 6);
  kit.light(PL('R').x, 2.4, PL('R').z, 0xd89a5c, 5);
  kit.light(4.0, -8, -2.5, 0x2c374b, 7);

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let lajeY: number = LJ.baixo; // a altura do chão da laje
  let lajeAlvo: number = LJ.baixo;
  let kZ = 0; // a língua: 0 dentro do pilar .. 1 toda fora
  let solved = false;
  let caindo = false;
  let lajeSom = 0;
  const R = ctx.die.R;
  const naLaje = (x: number, z: number, m = 0) => x > VAO.x0 - m && x < VAO.x1 + m && z > VAO.z0 - m && z < VAO.z1 + m;
  const pontaLingua = () => LG.boca - LG.comp * kZ;
  const naLingua = (x: number, z: number) => kZ > 0.02 && Math.abs(x - LG.x) < LG.meia + 0.13 && z < LG.boca && z > pontaLingua();
  // o dado parado em cima da laje (anda com ela) e em cima da língua
  const dadoNaLaje = () => ctx.die.state === 'rest' && naLaje(ctx.die.pos.x, ctx.die.pos.z) && Math.abs(ctx.die.pos.y - R - lajeY) < 0.06;
  const dadoNaLingua = () => ctx.die.state === 'rest' && naLingua(ctx.die.pos.x, ctx.die.pos.z) && Math.abs(ctx.die.pos.y - R) < 0.06 && lajeY < -0.05;

  const setLaje = (y: number) => {
    const dy = y - lajeY;
    lajeY = y;
    laje.position.y = y;
    lajeBox.min.y = y - LJ.esp;
    lajeBox.max.y = y;
    for (const s of susp) s.ch.set(V(s.x, PORTICO - 0.32, s.z), V(s.x, y + 0.02, s.z));
    // o dado parado na laje vai junto (o eco, não: ele não se mexe)
    if (dy && dadoNaLajeAntes) ctx.die.pos.y += dy;
  };
  let dadoNaLajeAntes = false;
  const setLingua = (k: number) => {
    kZ = k;
    const tip = pontaLingua();
    lingua.position.set(LG.x, -0.053, tip + LTOT / 2);
    linguaBox.min.z = tip;
    linguaBox.max.z = LG.boca;
  };

  // O QUE A LAJE QUER: a placa R puxa (2), a laje pesa a tara (1) e o dado que estiver nela (2). Subindo, ela encosta no primeiro PESO PARADO no
  // caminho dela (o eco do Peso, ou o dado de Peso em cima da língua) e fica ali: o puxão (2 - 1 = 1) não levanta o peso (2). Descendo, passa
  // por ele (o peso só ajuda a descer). Resolvida, ela fica no nível da ponte.
  const alvoDaLaje = () => {
    if (solved) return LJ.nivel;
    const puxa = (plates.R.down ? LJ.puxa : 0) - LJ.tara - (dadoNaLaje() && ctx.die.face === 2 ? 2 : 0);
    if (puxa <= 0) return LJ.baixo;
    let alvo: number = LJ.alto;
    const pesa = (p: THREE.Vector3) => {
      if (!naLaje(p.x, p.z)) return;
      const h = p.y - R; // (o chão do peso: onde a laje encosta)
      if (h >= lajeY - 0.03 && h < alvo && puxa <= LJ.eco) alvo = Math.max(lajeY, h);
    };
    const e = ctx.eco;
    if (e.here && e.face === 2) pesa(e.pos);
    if (dadoNaLingua() && ctx.die.face === 2) pesa(ctx.die.pos);
    return alvo;
  };

  const poeInicio = () => {
    for (const p of Object.values(plates)) p.reset();
    solved = false;
    caindo = false;
    dadoNaLajeAntes = false;
    setLaje(LJ.baixo);
    lajeAlvo = LJ.baixo;
    setLingua(0);
    if (!gemaAberta) for (const c of casas) ctx.chalk.clear(c.mesh);
  };
  poeInicio();

  const estado = () => ({ laje: +lajeY.toFixed(2), alvo: +lajeAlvo.toFixed(2), lingua: +kZ.toFixed(2), Q: plates.Q.down, R: plates.R.down, resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__pelametade = () => ({
      ...estado(),
      gema: gemaAberta,
      casas: casas.map((c) => [c.le, leCasa(c)?.id ?? null]),
      dadoNaLingua: dadoNaLingua(),
      dadoNaLaje: dadoNaLaje(),
      ponta: +pontaLingua().toFixed(2),
      olho: SALA.constelacao.olho,
      casasPos: casas.map((c) => [c.c.x, c.c.y, c.c.z]),
    });

  // o chão: onde se anda e onde o dado para
  const firme = (x: number, z: number) =>
    (x > GAL.x0 && x < GAL.x1 && z > GAL.z0 && z <= Z1 + 0.5) ||
    (x > CAB.x0 && x < CAB.x1 && z > CAB.z0 - 0.01 && z <= GAL.z0 + 0.01) ||
    (x > PIL.x0 && x < PIL.x1 && z > PIL.z0 && z <= PIL.z1 + 0.01) ||
    (x > OES.x0 && x < OES.x1 && z >= Z0 - 0.5 && z < OES.z1);
  const groundY = (x: number, z: number, feet = 0) => {
    if (firme(x, z)) return 0;
    if (naLaje(x, z)) return lajeY <= feet + 0.45 ? lajeY : F.fundo; // (a laje alta é parede: os retângulos barram)
    return F.fundo;
  };
  const dieFloor = (x: number, z: number) => {
    if (firme(x, z)) return 0;
    if (naLaje(x, z)) return naLingua(x, z) ? Math.max(lajeY, 0) : lajeY;
    if (naLingua(x, z)) return 0;
    return F.fundo;
  };

  return {
    chapter: 3,
    eco: true,
    name: 'Pela Metade',
    subtitle: T('Nem cá, nem lá.', 'Neither here nor there.', 'Ni aquí ni allá.'), // (provisória: o narrador revisa; o lugar e o clima, nada do que fazer)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables: [nicho.interactable],
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    mapRects: [
      [GAL.x0, GAL.z0, GAL.x1, GAL.z1],
      [CAB.x0, CAB.z0, CAB.x1, CAB.z1],
      [PIL.x0, PIL.z0, PIL.x1, PIL.z1],
      [VAO.x0, VAO.z0, VAO.x1, VAO.z1],
      [OES.x0, OES.z0, OES.x1, OES.z1],
    ],
    start: new THREE.Vector3(enAt, 0, Z1 - 1.1),
    startYaw: 0,
    fog: { color: '#0e131d', near: 12, far: 40 },
    ambient: { color: 0x44587e, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 1.0, wind: (x, z) => (firme(x, z) && z > GAL.z0 ? 0.25 : 0.55) },
    rects: (feet) => {
      const r: Rect[] = [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(true)];
      // a laje acima do chão é uma parede para quem está no pilar ou na margem oeste
      if (lajeY > feet + 0.45) r.push([VAO.x0, VAO.z0, VAO.x1, VAO.z1]);
      return r;
    },
    clampDie(p, vel, e, R) {
      const bounce = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      // (as faces de rocha têm relevo: o dado para um palmo antes delas)
      const RR = 0.16;
      if (p.y > F.teto - RR - R) bounce('y', F.teto - RR - R, -1);
      if (p.x < F.sul + RR + R) bounce('x', F.sul + RR + R, 1);
      else if (p.x > F.norte - RR - R) bounce('x', F.norte - RR - R, -1);
      if (p.z > F.leste - R) bounce('z', F.leste - R, -1);
      // a parede oeste (no nicho, o fundo dele)
      const noNicho = p.x > OES.x0 && p.x < OES.x1 && p.y < OES.alto;
      const fundoOeste = noNicho ? Z0 : F.oeste + RR;
      if (p.z < fundoOeste + R) bounce('z', fundoOeste + R, 1);
    },
    groundY: (x, z, feet) => groundY(x, z, feet ?? 0),
    dieFloor: (x, z) => dieFloor(x, z),
    holdsDie: () => Object.values(plates).some((p) => p.holds()) || dadoNaLingua() || dadoNaLaje(),
    update(dt, t) {
      kit.tick(dt, t);
      nicho.update(dt, t);
      for (const p of Object.values(plates)) p.update(dt);
      // a língua: sai com Q afundada (1,0 s), volta sem ela (0,8 s). O eco que estiver nela fica onde está: ele não vai junto
      const lt = plates.Q.down ? 1 : 0;
      if (lt !== kZ) setLingua(lt > kZ ? Math.min(1, kZ + dt / 1.0) : Math.max(0, kZ - dt / 0.8));
      // a laje
      dadoNaLajeAntes = dadoNaLaje();
      lajeAlvo = alvoDaLaje();
      const y0 = lajeY;
      if (Math.abs(lajeAlvo - lajeY) > 1e-3) setLaje(lajeAlvo > lajeY ? Math.min(lajeAlvo, lajeY + LJ.sobe * dt) : Math.max(lajeAlvo, lajeY - LJ.desce * dt));
      const anda = Math.abs(lajeY - y0) > 1e-5;
      if (ctx.here()) {
        if (anda) ctx.chain?.(Math.min(1, Math.abs(lajeY - y0) / dt / LJ.desce));
        if (anda && !lajeSom) ctx.sfx('liftStart', undefined, V(1, lajeY, -5.15));
        if (!anda && lajeSom) ctx.sfx('liftStop', undefined, V(1, lajeY, -5.15));
      }
      lajeSom = anda ? 1 : 0;
      // A GEMA: a Casa lê as duas casas quando o giz muda; com VER na do norte e DE NOVO na do sul, o nicho abre (e fica)
      if (!gemaAberta && ctx.chalk.revision !== rev) {
        rev = ctx.chalk.revision;
        const ok = casas.every((c) => leCasa(c)?.id === (c.le === 'norte' ? SALA.constelacao.norte : SALA.constelacao.sul));
        if (ok) {
          gemaAberta = true;
          nicho.open();
        }
      }
      if (!ctx.here() || caindo) return;
      const p = ctx.player.pos;
      const feet = ctx.feetY();
      // A RECUSA: caiu no vão (sem a laje embaixo, ou com ela lá no fundo), ou estava na laje quando ela se mexeu
      const naLajeAgora = naLaje(p.x, p.z, -0.05) && Math.abs(feet - y0) < 0.12;
      if (feet < -1.0 || (naLajeAgora && anda && !solved)) {
        caindo = true;
        ctx.recusa({ entrada: true });
        return;
      }
      // passou para a margem oeste: a sala está resolvida (a laje assenta no nível da ponte e fica: a volta pelo capítulo)
      if (!solved && p.z < OES.z1 - 0.4 && feet > -0.2) {
        solved = true;
        ctx.sfx('bridgeLock');
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      nicho.reset();
      gemaAberta = false;
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      solved = true;
      setLaje(LJ.nivel);
      lajeAlvo = LJ.nivel;
    },
    isSolved: () => solved,
    bonus: () => nicho.taken,
    dispose() {},
  };
}
