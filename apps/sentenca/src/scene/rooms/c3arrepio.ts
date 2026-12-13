// CAPÍTULO 3 · SALA 7 · ARREPIO (docs/cap3/planta.md §4; DESIGN.md §201; PUZZLES.md Sala 51; `tools/verify_c3_arrepio.mjs`). A CONVERSA COM O ECO PELO
// GIZ (docs/IDEIAS_PUZZLES.md, ideia 20, a preferida do Pedro): a 1ª vez que um eco LÊ o que o jogador escreve e responde. Sem o dado. Só com
// ?cap3=1; link de teste ?cap3=1&ir=arrepio.
// O LUGAR: a galeria da margem leste da fenda, ao norte de Do Lado de Lá (a parede oeste é o parapeito sobre o vão: do outro lado, a Varanda). No
// parapeito, perto de um pilar largo, QUATRO pedras pequenas em fila; diante delas, de pé, um ECO MUDO olhando para elas. No pilar, duas casas de
// pontos (as nove covinhas da grade talhadas numa laje lisa): a da esquerda é onde se escreve para ele; a da direita, onde ele responde. Atrás dele,
// no meio da sala, uma pedra GRANDE; na parede leste, três braseiros frios. A porta (no fundo) tem, à esquerda, a frase talhada «EU ▢ ▢ ▢ CONFIRMADO»
// com três casas de pontos no meio.
//  - A CONVERSA: escrita uma palavra na casa dele (e o giz parado um instante), o eco vem, lê e responde na casa da direita em PONTOS DE LUZ, a
//    matéria dele, que se apagam depois. Ele só lê e só escreve os PONTOS (os ecos perderam as linhas e as molduras: HISTORIA.md B4) e responde com
//    a palavra que vem DEPOIS daquela na frase que ele repete desde sempre (a dele: «EU VER QUATRO PEDRA CONFIRMADO»; depois da última, a 1ª de
//    novo). Palavra que não está na frase dele: ele abaixa a cabeça (sem resposta).
//  - O JULGAMENTO: «Tentar abrir» a porta. A Casa lê as três casas da frase da porta (o glifo INTEIRO: pontos, linhas e moldura; gizPontos.js) e abre
//    se a frase é a do eco; se não, recusa (o escuro; o giz das casas sai, a sala volta ao começo).
//  - A IDEIA: a resposta dele é só o esqueleto (os pontos). QUATRO, IGUAL, ABRIR, DE NOVO e GRANDE têm os mesmos quatro pontos; VER e MAIS, os mesmos
//    cinco; PEDRA e BRASEIRO, os mesmos três. A gramática (EU e um verbo; o número antes da coisa) e o que ELE VÊ (as quatro pedras na frente dele;
//    a grande e os braseiros ficam atrás) escolhem a palavra, e o jogador escreve as linhas e a moldura que o eco não sabe mais.
// A SOLUÇÃO (PUZZLES.md Sala 51): nas três casas da porta, VER, QUATRO e PEDRA (com as linhas do VER e a moldura da PEDRA), e tentar abrir.
// A ARTE é básica e legível (o `cenografo` faz a fina). A FOLHA NO CAMINHO (F3, «Achei a minha letra numa parede...», texto do `narrador`): o gancho
// `FOLHA`/`PAGE` (ela aparece quando o narrador a escrever em story/herpages.ts, com o id de `PAGE`).
// COORDENADAS: x para a direita de quem entra (o LESTE do mundo), z +2 na parede da entrada (o sul) e -18 no fundo (o norte); y 0 = o chão (-28).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch, perMeter } from '../peso';
import { makeBrazier } from '../brazier';
import { makeEco, type EcoOpts, type EcoPose } from '../ecos';
import { lerPontos } from '../gizPontos';
import { WORDS } from '../../story/lexicon';
import { planDoors } from '../plan';
import { c3Mats } from './c3kit';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro do bloco abaixo até o fim dele; mude os dois juntos) ──
// `casa`: a meia largura da moldura (F) e o passo da grade (S) das casas de pontos. `eco`: a frase que ele repete (ids), onde ele fica, para onde
// olha. `lousa`/`resposta`: as duas casas no pilar dele (o meio; a parede olha para o norte). `porta`: a frase da porta (null = casa), da esquerda
// para a direita, e onde ela fica. `ve`: o que fica NA FRENTE dele (o que ele vê); `atras`: o que fica na sala e ele não vê. `custo` (s) e `pensar`
// (min): a régua (L1).
const SALA = {
  "caixa": { "X0": -7.25, "X1": 7.25, "Z0": -18, "Z1": 2, "H": 6, "entrada": -0.25, "porta": 0.75 },
  "casa": { "F": 0.25, "S": 0.15 },
  "pilar": { "x0": -7.25, "x1": -5.4, "z0": -9.6, "z1": -7.4 },
  "lousa": { "x": -6.0, "y": 1.45, "z": -9.6 },
  "resposta": { "x": -6.75, "y": 1.45, "z": -9.6 },
  "eco": { "frase": ["eu", "ver", "n4", "pedra", "conf"], "x": -5.9, "z": -10.9, "le": { "x": -6.3, "z": -10.45 } },
  "pedras": { "x": -7.45, "y": 1.05, "z": [-10.35, -10.7, -11.05, -11.4] },
  "grande": { "x": -2.0, "z": -10.9, "l": 0.75 },
  "braseiros": [{ "x": 5.6, "z": -4.5 }, { "x": 5.6, "z": -9.5 }, { "x": 5.6, "z": -14.5 }],
  "ve": { "pedra": 4 },
  "atras": { "pedra grande": 1, "brasa": 3 },
  "porta": { "frase": ["eu", null, null, null, "conf"], "x0": -4.8, "passo": 0.72, "y": 1.45 },
  "resposta_certa": ["ver", "n4", "pedra"],
  "custo": 60,
  "pensar": 20
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const CF = SALA.casa.F;
const CS = SALA.casa.S;
const PAGE = 'p30'; // (a folha no caminho, F3: o texto é do narrador; ela só aparece quando existir em story/herpages.ts)
const FOLHA = { x: 6.3, z: -1.2 }; // (no chão, junto da parede leste, logo depois da entrada: no caminho, fora do puzzle)
// os pontos de uma palavra (o que o eco lê e escreve): os do glifo; as linhas e a moldura ele não sabe mais
const PONTOS = (id: string) => {
  const w = WORDS.find((x) => x.id === id);
  const g = w?.g as { p: number[]; l?: [number, number][] } | undefined;
  return g ? [...new Set([...g.p, ...(g.l ?? []).flat()])].sort((a, b) => a - b).join(',') : '';
};

// a textura da casa de pontos: a pedra lisa, as nove covinhas e o quadrado da moldura riscado de leve
let casaTex: THREE.CanvasTexture | null = null;
function casaTexture() {
  if (casaTex) return casaTex;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d')!;
  let s = 731;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  g.fillStyle = '#41464a';
  g.fillRect(0, 0, N, N);
  for (let k = 0; k < 260; k++) {
    g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
    g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
  }
  // a moldura (o quadrado de F) riscada de leve, e a borda da laje
  const px = (m: number) => Math.round(N / 2 + (m / (CF + 0.03)) * (N / 2));
  g.fillStyle = 'rgba(20,22,24,0.55)';
  for (const t of [px(-CF), px(CF)]) {
    g.fillRect(px(-CF), t, px(CF) - px(-CF) + 1, 1);
    g.fillRect(t, px(-CF), 1, px(CF) - px(-CF) + 1);
  }
  // as nove covinhas
  for (let i = 0; i < 9; i++) {
    const cx = px(((i % 3) - 1) * CS);
    const cy = px((Math.floor(i / 3) - 1) * CS);
    g.fillStyle = '#1c1f22';
    g.fillRect(cx - 1, cy - 1, 3, 3);
    g.fillStyle = 'rgba(150,156,160,0.35)';
    g.fillRect(cx - 1, cy + 2, 3, 1);
  }
  g.fillStyle = '#16181a';
  g.fillRect(0, 0, N, 1);
  g.fillRect(0, N - 1, N, 1);
  g.fillRect(0, 0, 1, N);
  g.fillRect(N - 1, 0, 1, N);
  casaTex = new THREE.CanvasTexture(c);
  casaTex.magFilter = THREE.NearestFilter;
  casaTex.minFilter = THREE.NearestFilter;
  casaTex.colorSpace = THREE.SRGBColorSpace;
  return casaTex;
}

interface Casa {
  mesh: THREE.Mesh;
  c: THREE.Vector3; // o meio da face, um dedo para fora
  n: THREE.Vector3;
}

export function buildC3Arrepio(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Arrepio'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'B' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };
  const lex = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] } }[];

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 0.6, Z1 - Z0), perMeter(M.wall.clone()));
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2 - 0.3, H, (Z0 + Z1) / 2);
    kit.add(c, false);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a parede leste
  // a parede OESTE é a borda da fenda: o parapeito e os pilares até o teto, aberto entre eles (do outro lado, a Varanda)
  solid(X0 - 0.4, 0, Z0, X0, 1.05, Z1, M.dressed);
  for (const z of [Z1 - 0.6, -3.4, -14.4, Z0 + 0.4]) solid(X0 - 0.5, 0, z - 0.35, X0 + 0.1, H, z + 0.35, M.dressed);
  solid(X0 - 0.5, H - 0.6, Z0, X0 + 0.1, H, Z1, M.dressed, false);
  // o PILAR LARGO da conversa (do parapeito para dentro), com as duas casas na face norte
  const PI = SALA.pilar;
  solid(PI.x0 - 0.5, 0, PI.z0, PI.x1, H, PI.z1, M.dressed);

  // ══ AS CASAS DE PONTOS ══
  const casaMat = lambert(casaTexture(), 0xffffff);
  const mkCasa = (x: number, y: number, z: number, nx: number, nz: number): Casa => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(nz) > 0.5 ? 2 * CF + 0.06 : 0.03, 2 * CF + 0.06, Math.abs(nz) > 0.5 ? 0.03 : 2 * CF + 0.06), casaMat);
    mesh.position.set(x + nx * 0.006, y, z + nz * 0.006);
    kit.add(mesh); // (é superfície: o giz risca nela)
    return { mesh, c: V(x + nx * 0.021, y, z + nz * 0.021), n: V(nx, 0, nz) };
  };
  // o glifo escrito numa casa: os pontinhos de giz no plano dela (u para a direita de quem lê, v para cima)
  const leCasa = (c: Casa) => {
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
    if (!dots.length) return null;
    const pts = dots.map((d) => [(d.x - c.c.x) * c.n.z - (d.z - c.c.z) * c.n.x, d.y - c.c.y] as [number, number]);
    return lerPontos(pts, CS, CF, lex);
  };
  const lousa = mkCasa(SALA.lousa.x, SALA.lousa.y, SALA.lousa.z, 0, -1);
  const resp = mkCasa(SALA.resposta.x, SALA.resposta.y, SALA.resposta.z, 0, -1);
  // a frase da porta, na parede do fundo, à esquerda da porta (virada para quem chega: o sul)
  const casasPorta: Casa[] = [];
  SALA.porta.frase.forEach((w, i) => {
    const x = SALA.porta.x0 + i * SALA.porta.passo;
    if (w) kit.inscribe({ words: [w], x, y: SALA.porta.y, z: Z0 + 0.012, nx: 0, nz: 1, size: 0.4, age: 0.2, seed: 701 + i });
    else casasPorta.push(mkCasa(x, SALA.porta.y, Z0, 0, 1));
  });
  // a faixa de pedra lavrada em que a frase está
  B.stone(SALA.porta.passo * 5 + 0.2, 0.09, 0.1, M.dressed, SALA.porta.x0 + SALA.porta.passo * 2, SALA.porta.y - 0.4, Z0 + 0.05);
  B.stone(SALA.porta.passo * 5 + 0.2, 0.09, 0.1, M.dressed, SALA.porta.x0 + SALA.porta.passo * 2, SALA.porta.y + 0.4, Z0 + 0.05);

  // ══ O QUE O ECO VÊ (as quatro pedras pequenas no parapeito) e o que fica ATRÁS dele (a pedra grande, os três braseiros) ══
  for (const [i, z] of SALA.pedras.z.entries()) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.15), M.dressed);
    p.position.set(SALA.pedras.x, SALA.pedras.y + 0.065, z);
    p.rotation.y = 0.3 * Math.sin(i * 2.1);
    kit.add(p, false);
  }
  {
    const G = SALA.grande;
    const p = new THREE.Mesh(new THREE.BoxGeometry(G.l, G.l * 0.85, G.l), M.dressed);
    p.position.set(G.x, (G.l * 0.85) / 2, G.z);
    p.rotation.y = 0.35;
    kit.add(p, false);
    boxes.push({ min: V(G.x - G.l * 0.6, 0, G.z - G.l * 0.6), max: V(G.x + G.l * 0.6, G.l * 0.85, G.z + G.l * 0.6) });
    rects.push([G.x - G.l * 0.6, G.z - G.l * 0.6, G.x + G.l * 0.6, G.z + G.l * 0.6]);
    kit.contact(G.x, G.z, 1.2);
  }
  for (const br of SALA.braseiros) {
    const b = makeBrazier(kit, ctx, br.x, br.z, false, 1, 0, 1.2, 0.6);
    boxes.push(...b.boxes);
    rects.push(b.rect);
  }

  // ══ O ECO ══
  const E0 = V(SALA.eco.x, 0, SALA.eco.z);
  const ER = V(SALA.eco.le.x, 0, SALA.eco.le.z);
  const Y0 = -Math.PI / 2; // (olha para o oeste: as pedras)
  const YR = 0; // (olha para o sul: o pilar, as casas)
  const parado: EcoPose = { lean: 0.12, head: 0.5, armR: [0.08, 0.08, 0.2], armL: [0.08, 0.08, 0.2] };
  const ecoO: EcoOpts = { x: E0.x, z: E0.z, yaw: Y0, keys: [[0, parado]], period: 1, n: 380, seed: 731, gain: 1.6, limbs: 3 };
  const fig = makeEco(ecoO);
  kit.group.add(fig.points);
  // a escrita dele: um tufo de pontos de luz em cada covinha da casa da resposta, que acende quando a mão passa e se desfaz em pó depois
  const tufos: THREE.Points[] = [];
  const tufoM = new THREE.PointsMaterial({ color: 0xdcdcc8, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false });
  for (let i = 0; i < 9; i++) {
    const pos: number[] = [];
    let s = 91 + i * 13;
    const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    for (let k = 0; k < 26; k++) {
      const a = rnd() * 6.28;
      const r = Math.sqrt(rnd()) * 0.026;
      pos.push(Math.cos(a) * r, Math.sin(a) * r, 0);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, tufoM.clone());
    // (na casa da resposta: a parede olha para o norte, -z; a direita de quem lê é o -x)
    p.position.set(resp.c.x - ((i % 3) - 1) * CS, resp.c.y - (Math.floor(i / 3) - 1) * CS, resp.c.z - 0.004);
    p.visible = false;
    p.userData.noPlan = true;
    p.userData.noCollide = true;
    kit.group.add(p);
    tufos.push(p);
  }
  const brilho = kit.light(resp.c.x, resp.c.y, resp.c.z - 0.5, 0xdcdcc8, 0);
  brilho.range = 2.5;

  // ══ A LUZ ══
  kit.torch(X1 - 0.05, 2.3, -6.5, -1, 0, 0.3);
  kit.torch(-3.2, 2.5, Z0 + 0.05, 0, 1, 0.8); // (a frase da porta)
  kit.torch(-5.38, 2.6, -8.5, 1, 0, 0.5); // (no pilar, do lado de dentro: as casas dele e as pedras)
  kit.wear([[en.at, Z1], [-3, -9.5], [-5.6, -10.4]], 1.1);
  kit.wear([[-1, -9], [-2.6, Z0 + 0.6], [ex.at, Z0]], 1.0);

  // ══ A FOLHA NO CAMINHO (F3; o texto é do narrador) ══
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      leaf.position.set(FOLHA.x, 0.01, FOLHA.z);
      leaf.rotation.set(0, -0.4, 0.01);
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

  // ══ O ESTADO ══
  let solved = false;
  let doorK = 0;
  // a conversa: 'parado' (olha as pedras) → 'vem' → 'le' → 'escreve' | 'nao' → 'mostra' → 'apaga' → 'volta'
  type Fase = 'parado' | 'vem' | 'le' | 'escreve' | 'nao' | 'mostra' | 'apaga' | 'volta';
  let fase: Fase = 'parado';
  let ft = 0; // o tempo na fase
  let rev = -1;
  let mudou = -1; // quando o giz da casa dele mudou pela última vez (s)
  let lido = ''; // o que ele já respondeu (os pontos), para não responder de novo à mesma escrita
  let pedido = ''; // o que ele está lendo agora
  let resposta: number[] = [];
  const frase = SALA.eco.frase;
  const pontosDe = frase.map(PONTOS);
  const responde = (p: string): number[] | null => {
    const i = pontosDe.indexOf(p);
    if (i < 0) return null;
    return pontosDe[(i + 1) % frase.length].split(',').map(Number);
  };
  const poeInicio = () => {
    solved = false;
    doorK = 0;
    door.setOpen(0);
    fase = 'parado';
    ft = 0;
    lido = '';
    pedido = '';
    resposta = [];
    for (const p of tufos) p.visible = false;
    brilho.intensity = 0;
  };
  poeInicio();
  const limpaGiz = () => {
    for (const c of [lousa, ...casasPorta]) ctx.chalk.clear(c.mesh);
  };
  const lePorta = () => casasPorta.map((c) => leCasa(c)?.id ?? null);
  const estado = () => ({ fase, resposta: resposta.join(','), resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__arrepio = () => ({ ...estado(), lousa: leCasa(lousa), porta: lePorta(), casas: { lousa: [lousa.c.x, lousa.c.y, lousa.c.z], porta: casasPorta.map((c) => [c.c.x, c.c.y, c.c.z]) } });

  interactables.push({
    pos: V(ex.at, 1.2, Z0 + 0.6),
    r: 1.8,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved,
    use: () => {
      const lido3 = lePorta();
      if (lido3.every((id, i) => id === SALA.resposta_certa[i])) {
        solved = true;
        ctx.sfx('door');
      } else ctx.recusa();
    },
  });

  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
  const sm = (k: number) => k * k * (3 - 2 * k);
  const angMix = (a: number, b: number, k: number) => {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * k;
  };
  const pose = (p: EcoPose, pos: THREE.Vector3, yaw: number) => {
    ecoO.keys = [[0, p]];
    fig.points.position.set(pos.x, 0, pos.z);
    fig.points.rotation.y = yaw;
  };
  upd.push((dt, t) => {
    // a casa dele: o giz mudou? (e o jogador perto)
    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      mudou = t;
    }
    const perto = ctx.player.pos.distanceTo(V(SALA.lousa.x, 1.4, SALA.lousa.z)) < 7;
    const r = fase === 'parado' && t - mudou > 1.4 ? leCasa(lousa) : null;
    if (fase === 'parado' && !r) lido = '';
    if (fase === 'parado' && r && perto) {
      const p = r.pontos.join(',');
      if (p && p !== lido) {
        pedido = p;
        fase = 'vem';
        ft = 0;
      }
    }
    ft += dt;
    let p: EcoPose = parado;
    let pos = E0;
    let yaw = Y0;
    switch (fase) {
      case 'parado': {
        // olha as pedras (devagar, uma por uma)
        const k = Math.sin(t * 0.5);
        p = { ...parado, headYaw: 0.25 * k, head: 0.5 + 0.05 * Math.sin(t * 0.9) };
        break;
      }
      case 'vem': {
        const k = sm(Math.min(1, ft / 1.1));
        pos = E0.clone().lerp(ER, k);
        yaw = angMix(Y0, YR, k);
        p = { lean: 0.05, head: 0.2, armR: [0.1, 0.08, 0.2], armL: [0.1, 0.08, 0.2], legR: [0.3 * Math.sin(ft * 9) * (1 - k), 0.2], legL: [-0.3 * Math.sin(ft * 9) * (1 - k), 0.2] };
        if (ft > 1.1) {
          fase = 'le';
          ft = 0;
        }
        break;
      }
      case 'le': {
        pos = ER;
        yaw = YR;
        // se inclina e os olhos correm a casa
        p = { lean: 0.38, twist: 0.12, head: 0.15, headYaw: 0.22 * Math.sin(ft * 3.2), armR: [0.1, 0.1, 0.4], armL: [0.1, 0.1, 0.4] };
        if (ft > 1.5) {
          const rr = responde(pedido);
          lido = pedido;
          ft = 0;
          if (rr) {
            resposta = rr;
            fase = 'escreve';
          } else fase = 'nao';
        }
        break;
      }
      case 'nao': {
        pos = ER;
        yaw = YR;
        // sem resposta: abaixa a cabeça (o gesto das testemunhas de Sem Resposta)
        const k = sm(Math.min(1, ft / 0.6)) * (1 - sm(Math.max(0, Math.min(1, (ft - 1.9) / 0.5))));
        p = { lean: 0.1 + 0.25 * k, head: 0.2 + 0.6 * k, armR: [0.05, 0.06, 0.1], armL: [0.05, 0.06, 0.1] };
        if (ft > 2.4) {
          fase = 'volta';
          ft = 0;
        }
        break;
      }
      case 'escreve': {
        pos = ER;
        yaw = YR;
        // um ponto a cada 0,4 s: a mão vai até a covinha e o tufo acende
        const i = Math.floor(ft / 0.4);
        for (let k = 0; k < resposta.length; k++) tufos[resposta[k]].visible = k < i;
        brilho.intensity = Math.min(1, i / Math.max(1, resposta.length)) * 2.2;
        const alvo = resposta[Math.min(i, resposta.length - 1)];
        const col = (alvo % 3) - 1;
        const row = Math.floor(alvo / 3) - 1;
        p = { lean: 0.18, twist: 0.42 + 0.08 * col, head: 0.12 + 0.1 * row, armR: [1.2 - 0.25 * row, 0.12, 0.35], armL: [0.1, 0.1, 0.3] };
        if (i > resposta.length) {
          fase = 'mostra';
          ft = 0;
        }
        break;
      }
      case 'mostra': {
        pos = ER;
        yaw = angMix(YR, Math.atan2(ctx.player.pos.x - ER.x, ctx.player.pos.z - ER.z), Math.min(1, ft / 0.8) * 0.6);
        p = { lean: 0.03, head: 0.05, armR: [0.1, 0.08, 0.2], armL: [0.1, 0.08, 0.2] };
        if (ft > 9) {
          fase = 'apaga';
          ft = 0;
        }
        break;
      }
      case 'apaga': {
        pos = ER;
        yaw = YR;
        // a escrita dele se desfaz: os tufos caem e somem
        for (const k of resposta) {
          const tf = tufos[k];
          tf.position.y = resp.c.y - (Math.floor(k / 3) - 1) * CS - ft * ft * 0.25;
          (tf.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - ft / 1.4);
        }
        brilho.intensity = Math.max(0, 2.2 * (1 - ft / 1.4));
        if (ft > 1.5) {
          for (const k of resposta) {
            const tf = tufos[k];
            tf.visible = false;
            tf.position.y = resp.c.y - (Math.floor(k / 3) - 1) * CS;
            (tf.material as THREE.PointsMaterial).opacity = 1;
          }
          resposta = [];
          fase = 'volta';
          ft = 0;
        }
        break;
      }
      case 'volta': {
        const k = sm(Math.min(1, ft / 1.1));
        pos = ER.clone().lerp(E0, k);
        yaw = angMix(YR, Y0, k);
        p = { ...parado, head: lerp(0.2, 0.5, k) };
        if (ft > 1.1) {
          fase = 'parado';
          ft = 0;
        }
        break;
      }
    }
    pose(p, pos, yaw);
    fig.update(t);
    if (solved && doorK < 1) {
      doorK = Math.min(1, doorK + dt / 1.4);
      door.setOpen(doorK);
    }
  });

  return {
    chapter: 3,
    eco: true,
    name: 'Arrepio', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Alguém lê por cima do ombro.', 'Someone reads over your shoulder.', 'Alguien lee por encima del hombro.'), // (PROVISÓRIA: o narrador acerta)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    views: [{ room: 'A Varanda', box: [X0 - 0.6, 1.0, Z0, X0 + 0.1, H - 0.6, Z1] }], // i18n-ok (a chave da sala)
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#0e131d', near: 7, far: 34 },
    ambient: { color: 0x3a4a6c, intensity: 0.75 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.8, wind: (x) => Math.max(0, Math.min(1, (-x - 4.5) / 3)) * 0.35 },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.85)],
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) {
        p.y = H - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      for (const f of upd) f(dt, t);
    },
    reset() {
      poeInicio();
      limpaGiz();
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
      limpaGiz();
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

export const _arrepio = { SALA, PONTOS };
