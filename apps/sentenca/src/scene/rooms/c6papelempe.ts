// CAPÍTULO 6 · SALA 1 · PAPEL EM PÉ (docs/cap6/puzzles.md §2; docs/cap6/planta.md §3; PUZZLES.md; `tools/verify_c6_papelempe.mjs`).
// A DESCOBERTA DO ATRAVESSAR: cinco lâminas com frase partem a sala em celas; a sexta, na parede do oeste, é lisa e tem a fresta.
// A PORTA diz PLACA ACIMA, sem marca. A placa está numa mísula alta da cela do sudoeste, com uma pedra em cima.
// A SOLUÇÃO: atravessar a lâmina do caminho; da cela do sudoeste, cravar o NÃO na pedra da placa (o PESO deixa de contar e a placa sobe); recolher com o DE NOVO
// na mão (o eco segura a riscada); com o dado de volta, atravessar até a porta; «Tentar abrir».
// O JULGAMENTO: a placa em cima agora e a frase da porta sem risco. Senão, a recusa. Graybox: a arte é do cenógrafo; os textos, do narrador (docs/cap6/textos.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { glyphStrip } from '../fundo';
import { aguaDeitada, solido } from './c4kit';
import { stairs } from './shell';
import { olhaPara } from './c5kit';
import { comeca6, frase, lamina, mats6, TEMA6, type LaminaDef } from './c6kit';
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
  const M = mats6();
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, kit.stone, 2 * ST));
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
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS2, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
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
  rects.push([X0 - 0.6, -9, X0, Z1]);
  for (const [y0, z0, y1, z1] of [[FY0 - 0.4, FZ0 - 0.6, FY1 + 0.4, FZ0], [FY0 - 0.4, FZ1, FY1 + 0.4, FZ1 + 0.6], [FY0 - 0.4, FZ0, FY0, FZ1], [FY1, FZ0, FY1 + 0.4, FZ1]]) {
    B.stone(3.86, y1 - y0, z1 - z0, M.rocha, X0 - 0.14 - 1.93, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(X0 - 4, y0, z0), max: V(X0 - 0.14, y1, z1) });
  }
  boxes.push({ min: V(X0 - 4.2, FY0, FZ0), max: V(X0 - 0.5, FY1, FZ1) }); // (o dado não se perde lá dentro)
  B.flush(kit);
  kit.bake();
  {
    const { fundo } = SALA.fresta;
    const [w, h] = [fundo.z[1] - fundo.z[0], fundo.y[1] - fundo.y[0]];
    const parede = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paredeDoFundo(w, h));
    parede.rotation.y = Math.PI / 2;
    parede.position.set(fundo.x, (fundo.y[0] + fundo.y[1]) / 2, (fundo.z[0] + fundo.z[1]) / 2);
    parede.userData.noPlan = parede.userData.noCollide = parede.userData.noShadow = true;
    kit.group.add(parede);
  }

  // ══ A ÁGUA do abismo: um fio que entra pela porta e some numa trinca do chão, do lado de cá da primeira lâmina (graybox) ══
  {
    const A = SALA.agua;
    const agua = new THREE.MeshLambertMaterial({ color: 0x2c3a44, emissive: 0x0a1014 });
    const fio = new THREE.Mesh(aguaDeitada(A.x[0], A.x[1], A.z[0], A.z[1], 0.012), agua);
    const trinca = new THREE.Mesh(new THREE.PlaneGeometry(A.x[1] - A.x[0] + 0.9, 0.16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    trinca.position.set((A.x[0] + A.x[1]) / 2, 0.016, A.trinca);
    trinca.rotation.y = 0.12;
    for (const m of [fio, trinca]) {
      m.userData.noPlan = m.userData.noCollide = m.userData.noShadow = true;
      kit.group.add(m);
    }
  }

  // ══ AS LÂMINAS ══
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6100 + i * 20));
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
  const laje = bloco(mx1 - mx0, SALA.misula.alto, mz1 - mz0, M.clara, (mx0 + mx1) / 2, MY - SALA.misula.alto / 2, (mz0 + mz1) / 2);
  boxes.push({ min: V(mx0, MY - SALA.misula.alto, mz0), max: V(mx1, MY, mz1) });
  const [px, pz] = SALA.placa.p;
  const riscado = () => ctx.nao.riscada('peso');
  const plate = makePlate(kit, ctx, { x: px, z: pz, y: MY, half: SALA.placa.half, load: () => !riscado(), quiet: () => true, autoAim: false, contact: false });
  plate.force(true); // (a pedra já está nela)
  boxes.push(...plate.boxes);
  const [sw, sh, sd] = SALA.placa.pedra;
  const PEDRA = new THREE.MeshLambertMaterial({ color: 0xa8a8a4, emissive: 0x0c0c0e, transparent: true });
  const pedra = bloco(sw, sh, sd, PEDRA, px, MY + sh / 2, pz);
  const pedraBox: Box = { min: V(px - sw / 2, MY, pz - sd / 2), max: V(px + sw / 2, MY + 0.07 + sh, pz + sd / 2) };
  boxes.push(pedraBox);
  const corrente = bloco(0.06, 5, 0.06, M.ferro, mx1 + 0.45, MY + 5.2, -0.35);
  const contrapeso = bloco(0.55, 0.8, 0.5, M.ferro, mx1 + 0.45, MY + 2.4, -0.35);

  // ══ A FRASE DA PORTA (sem marca: riscável) ══
  const insPorta = kit.inscribe({ words: SALA.porta.palavras, x: SALA.mundo.saida.x, y: SALA.porta.y, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.5, age: 0.05, seed: 6190 });
  const porta = frase(kit, 'porta', insPorta);
  // o nome da placa, na frente da mísula (de baixo ela não se vê): riscado, aquilo não é placa nenhuma, nem acima nem abaixo
  const nome = frase(kit, 'nome', kit.inscribe({ words: SALA.misula.nome, x: px - 0.95, y: MY - 0.62, z: mz0 - 0.012, nx: 0, nz: -1, size: 0.36, age: 0.08, seed: 6192 }));
  nome.alvo = undefined; // (tão perto da pedra, a auto-mira escolheria por ele: só a mira exata o acerta)

  const RISC: Riscavel[] = [
    ...laminas.flatMap((l) => (l.risc ? [l.risc] : [])),
    porta,
    nome,
    // (o efeito de uma face: o peso na placa. A pedra fica onde está e deixa de pesar)
    { id: 'peso', caixa: pedraBox, alvo: V(px, MY + 1.25, pz - sd / 2), corpo: () => [pedra], junto: () => [laje, ...nome.corpo!()], riscar: (on) => void (PEDRA.opacity = on ? 0.4 : 1) },
  ];

  // ══ A LUZ: nenhum fogo (a legenda: «Luz sem fogo»). A escrita é a luz (docs/cap6/arte.md); aqui, luzes frias sem chama ══
  for (const [x, y, z, k] of [[5, 5, -9, 20], [5, 3.4, -2.6, 10], [0.4, 5.2, -13.5, 20], [0.4, 4.4, -4.4, 16], [-5, 6.4, -4.2, 20], [-5.2, 4.2, -13.4, 12]]) {
    const e = kit.light(x, y, z, 0xe6e4de, k);
    e.shadow = false;
  }

  let solved = false;
  let doorK = 0;
  let entrou = 0;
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
    links: [{ id: 'portao6', at: { x: entrance.entry.x, z: entrance.entry.z, dx: 1, dz: 0 }, y: PAT.y }],
    start: V(X1 - 0.9, PAT.y, SALA.mundo.entrada.z),
    startYaw: Math.PI / 2, // (de frente para o oeste: a primeira lâmina)
    fog: { color: '#0a0a0c', near: 20, far: 44 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.8 },
    surfaceAt: () => 'stone',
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
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => groundY(x, z),
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      plate.update(dt);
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
      }
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
      plate.reset();
      plate.force(true);
    },
    recomecar() {
      plate.force(true);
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

// a parede do fundo da s15 vista da fresta: fileiras de escrita que é luz (as frases com CONFIRMADO do capítulo, docs/cap6/textos.md §3.7), numa imagem só
function paredeDoFundo(w: number, h: number) {
  const FRASES = [['tempo', 'ir', 'conf'], ['sino', 'dizer', 'tempo', 'conf'], ['n2', 'pequeno', 'igual', 'grande', 'conf'], ['todos', 'ir', 'conf'], ['dizer', 'igual', 'fazer', 'conf'], ['n1', 'mais', 'n1', 'igual', 'n2', 'conf'], ['fogo', 'ir', 'escuro', 'vir', 'conf'], ['alguem', 'vir', 'depois', 'conf']];
  const PX = 28; // (por metro: daqui, a 20 m, um pixel do jogo tem uns 10 cm)
  const c = document.createElement('canvas');
  [c.width, c.height] = [w * PX, h * PX];
  const g = c.getContext('2d')!;
  g.fillStyle = '#3a3a40';
  g.fillRect(0, 0, c.width, c.height);
  const linhas = FRASES.map((f, i) => glyphStrip([f, FRASES[(i + 3) % 8], FRASES[(i + 5) % 8]], { ink: '#f4f0e4', thick: 5, seed: 6170 + i }).canvas);
  const alt = 0.62 * PX;
  for (let k = 0, y = 4; y < c.height - alt; k++, y += 0.82 * PX) {
    const s = linhas[k % 8];
    const L = (s.width / s.height) * alt;
    for (let x = -((k * 137) % L); x < c.width; x += L + 10) g.drawImage(s, x, y, L, alt);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return new THREE.MeshBasicMaterial({ map: t, fog: false });
}
