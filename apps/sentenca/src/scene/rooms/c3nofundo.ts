// CAPÍTULO 3 · SALA 13 · NO FUNDO (docs/cap3/planta.md; DESIGN.md §213; PUZZLES.md Sala 57; `tools/verify_c3_nofundo.mjs`). A CONVERSA COM OS
// ECOS, UM MENTE (docs/IDEIAS_PUZZLES.md, ideias 20 e 10): três ecos respondem ao giz, e um deles mente. Sem o dado. Só com ?cap3=1; link de teste
// ?cap3=1&ir=nofundo.
// O LUGAR: o fundo da fenda (o chão a -44), embaixo de A Varanda e de Do Lado de Lá; por cima, a fenda aberta e, lá no alto, as galerias acesas.
// Na parede sul, uma PAREDE DE NOVE NICHOS em três por três (a casa de pontos em grande: o nicho i fica onde fica a covinha i), cada um fechado por
// uma tampa lisa que é uma casa de pontos; a tampa do nicho de baixo, no meio, está quebrada: lá dentro se veem duas pedras. Diante da parede, três
// ESTELAS, cada uma com duas casas (a da esquerda, onde se escreve; a da direita, onde o eco responde), e ao lado de cada uma um ECO MUDO de pé,
// olhando a parede. A porta (no canto sudeste) não tem frase.
//  - A CONVERSA: escrita uma palavra na casa de um eco (e o giz parado um instante), ele vem, lê SÓ OS PONTOS (como o de Arrepio), olha a parede e
//    responde em pontos de luz QUANTAS PEDRAS há nos nichos desses pontos: o número (UM a CINCO), o anel do ZERO, ou MAIS a partir de seis. Pontos
//    que não são de palavra nenhuma: ele abaixa a cabeça. É conversa livre (não é julgada, não custa nada).
//  - O MENTIROSO: o eco do meio (B) conta a parede ESPELHADA (troca a esquerda pela direita). É coerente, e concorda com os outros dois em tudo o que
//    é igual dos dois lados: os números (que, nesta parede, «voltam iguais»: UM dá UM, DOIS dá DOIS... parece um eco que só repete), os pontos do
//    meio, as palavras simétricas. Só se trai nas palavras que separam a esquerda da direita (PENA, DIZER), e só cruzando as respostas.
//  - O JULGAMENTO: «Tentar abrir» a porta. A Casa lê as oito tampas (em branco ou o anel = nenhuma pedra; UM a CINCO) e abre se cada uma diz quantas
//    pedras o nicho guarda; se não, recusa (o escuro; o giz das tampas e das casas sai, os ecos voltam ao lugar).
// A SOLUÇÃO (PUZZLES.md Sala 57): nas tampas, de cima para baixo e da esquerda para a direita: (nada) UM DOIS / UM UM UM / (nada) [aberto] DOIS.
// A ARTE (cenógrafo, 14/12; DESIGN.md §213): a cantaria cede para a rocha, as galerias acesas lá no alto, a moldura da casa, a tampa partida, o gesto
// de quem conta, o que caiu da balaustrada da Varanda e o abrigo da laje; nada disso mexe no puzzle. A FOLHA EM SEGREDO (texto do `narrador`): o
// gancho `FOLHA`/`PAGE`, atrás da laje caída no canto noroeste (no escuro): a p32 de story/herpages.ts (narrador, §213).
// COORDENADAS: x para a direita de quem entra (o OESTE do mundo), z +2 na parede da entrada (o norte) e -8 no fundo (o sul); y 0 = o chão (-44).
import * as THREE from 'three';
import { conquistas } from '../../story/conquistas';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { argolaNaPorta } from '../argola';
import { floorPlane, ST, stoneBox } from '../arch';
import { patina } from '../patina';
import { Batch } from '../peso';
import { ecoWalker, makeEco, type EcoOpts, type EcoPose, type EcoWalker } from '../ecos';
import { lerPontos } from '../gizPontos';
import { ehAnel, formasDoEco, numeroDaTampa, responde, resposta } from '../nofundoConta';
import { WORDS } from '../../story/lexicon';
import { planDoors } from '../plan';
import { c3Mats } from './c3kit';
import { casaPontosTexture, dith, gizPoTexture, gotas, gotasBatem, lanterna, pixTex } from './c3miudos';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro do bloco abaixo até o fim dele; mude os dois juntos) ──
// `casa`: a meia largura da moldura (F) e o passo da grade (S) das casas de pontos (as tampas e as das estelas). `parede`: o meio da parede dos nichos
// (x), a face das tampas (z), o passo entre os nichos e a altura das três fileiras (de cima para baixo). `nichos`: quantas pedras cada nicho guarda
// (0..8, como as covinhas). `aberto`: o nicho da tampa quebrada (as pedras à vista). `ecos`: o meio de cada estela e se ele conta a parede espelhada
// (o mentiroso). `custo` (s) e `pensar` (min): a régua (L1).
const SALA = {
  "caixa": { "X0": -9, "X1": 9, "Z0": -8, "Z1": 2, "H": 8, "entrada": 0, "porta": -5 },
  "casa": { "F": 0.25, "S": 0.15 },
  "parede": { "x": 0, "z": -7.56, "passo": 0.85, "y": [2.15, 1.35, 0.55] },
  "nichos": [0, 1, 2, 1, 1, 1, 0, 2, 2],
  "aberto": 7,
  "ecos": [
    { "nome": "A", "x": -4.8, "z": -2.0, "espelho": false },
    { "nome": "B", "x": 0, "z": -2.4, "espelho": true },
    { "nome": "C", "x": 4.8, "z": -2.0, "espelho": false }
  ],
  "custo": 90,
  "pensar": 25
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const CF = SALA.casa.F;
const CS = SALA.casa.S;
const PW = SALA.parede;
const FENDA = 5; // (a fenda aberta por cima: |x| < 5, do teto da sala até as galerias)
const ALTO = 24; // (o alto da fenda, onde ela se fecha em rocha)
const GAL = 16; // (a altura das galerias acesas, lá em cima: o chão delas fica a -28)
const PAGE = 'p32'; // (a folha em segredo, do narrador: story/herpages.ts, «No fundo, ainda acho que alguém vem me buscar.»; só com ?cap3=1)
const FOLHA = { x: 8.45, z: 1.3 }; // (no canto noroeste, atrás da laje caída encostada na parede oeste: no escuro, fora do puzzle)
const NIC = (i: number) => ({ x: PW.x + ((i % 3) - 1) * PW.passo, y: PW.y[Math.floor(i / 3)] });

interface Casa {
  mesh: THREE.Mesh;
  c: THREE.Vector3; // o meio da face, um dedo para fora
  n: THREE.Vector3;
}

export function buildC3NoFundo(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('No Fundo'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'B' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };
  const lex = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] } }[];
  const FORMAS = formasDoEco(lex);

  // ══ O CHÃO, O TETO, AS PAREDES E A FENDA POR CIMA ══
  // A ARTE (cenógrafo, 14/12; DESIGN.md §213): a obra cede para a rocha. As paredes da entrada e do fundo são cantaria (a mão que fez a parede dos
  // nichos); os lados, embaixo das galerias, são a ROCHA da fenda, com a abóbada baixa de rocha que desce para eles. No meio, a fenda aberta sobe
  // 16 m até as duas galerias acesas, uma de frente para a outra (a arcada da Varanda a oeste, a colunata de Do Lado de Lá a leste), no lugar e na
  // altura em que elas estão na planta; e lá em cima, a rocha que fecha a fenda.
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)
  // as paredes dos lados: a colisão de sempre (a caixa atrás da rocha) e, na frente, a rocha
  for (const [x0, x1] of [[X1, X1 + 0.45], [X0 - 0.45, X0]] as const) {
    boxes.push({ min: V(x0, 0, Z0 - 0.45), max: V(x1, H, Z1 + 0.45) });
    rects.push([x0, Z0 - 0.45, x1, Z1 + 0.45, H]);
  }
  const FEND_SUP = GAL - 0.42; // (até onde a rocha da fenda sobe embaixo das galerias: dali para cima, a cornija e as mísulas)
  {
    const gs: THREE.BufferGeometry[] = [];
    const sheet = (o: Parameters<typeof rockSheet>[0]) => gs.push(rockSheet(o));
    // (a rocha dos lados assenta atrás do plano da parede: no máximo uns 5 cm para dentro dele, e quem anda encosta a 0,3)
    const pinZ = (s: number) => Math.min(1, s / 0.6, (Z1 - Z0 + 1 - s) / 0.6);
    // (o pé preso perto do chão: sem fresta entre a rocha e o piso)
    const pinFoot = (_s: number, t: number) => Math.min(1, 0.3 + t / 0.6);
    sheet({ origin: V(X1 + 0.4, -0.1, Z0 - 0.5), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 1, lv: H + 0.1, amp: 0.28, freq: 0.55, seed: 1311, cell: 0.7, pin: pinFoot, bulge: (s, t) => 0.17 * Math.sin(s * 0.7 + 1) * Math.min(1, t / 2) });
    sheet({ origin: V(X0 - 0.4, -0.1, Z0 - 0.5), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 1, lv: H + 0.1, amp: 0.28, freq: 0.55, seed: 1312, cell: 0.7, flip: true, pin: pinFoot, bulge: (s, t) => 0.17 * Math.sin(s * 0.6 + 2) * Math.min(1, t / 2) });
    // a abóbada baixa de rocha: alta junto da fenda, descendo para as paredes dos lados (o teto pesa)
    for (const sx of [-1, 1]) {
      const a = sx * (FENDA - 0.5); // (entra meio metro na fenda, atrás da parede dela: sem fresta no encontro)
      const b = sx * (X1 + 0.5);
      sheet({
        origin: V(Math.min(a, b), H, Z0 - 0.5),
        u: V(1, 0, 0),
        v: V(0, 0, 1),
        lu: Math.abs(b - a),
        lv: Z1 - Z0 + 1,
        amp: 0.42,
        freq: 0.45,
        seed: 1313 + sx,
        cell: 0.8,
        // (a face olha para baixo; `bulge` + desce: a 4 m da fenda, 1,4 m mais baixa)
        bulge: (s) => {
          const d = sx > 0 ? s : Math.abs(b - a) - s;
          return 1.45 * Math.pow(Math.min(1, d / 4.4), 1.6);
        },
        pin: (s, t) => Math.min(1, (sx > 0 ? s : Math.abs(b - a) - s) / 0.5 + 0.15, pinZ(t) + 0.3),
      });
    }
    // a FENDA: as duas paredes de rocha do teto da sala até a borda das galerias, as costelas que a fecham ao norte e ao sul, e a rocha lá em cima
    // (a de cima das galerias só a leste: a oeste o pano da arcada sobe até o teto)
    const pinTop = (top: number) => (_s: number, t: number) => Math.min(1, (top - t) / 0.9);
    sheet({ origin: V(FENDA - 0.05, H - 0.4, Z0 - 0.5), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 1, lv: FEND_SUP - H + 0.4, amp: 0.38, seed: 1301, cell: 0.75, pin: pinTop(FEND_SUP - H + 0.4), bulge: (s, t) => 0.3 * Math.sin(t * 0.5 + s * 0.3) });
    sheet({ origin: V(-FENDA, H - 0.4, Z0 - 0.5), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 1, lv: FEND_SUP - H + 0.4, amp: 0.38, seed: 1302, cell: 0.75, flip: true, pin: pinTop(FEND_SUP - H + 0.4), bulge: (s, t) => 0.3 * Math.sin(t * 0.45 + s * 0.4 + 2) });
    sheet({ origin: V(-FENDA - 0.25, GAL + 5.95, Z0 - 0.5), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 1, lv: ALTO - GAL - 5.95 + 0.3, amp: 0.3, seed: 1306, cell: 0.7, flip: true, pin: (_s, t) => Math.min(1, t / 0.6) });
    // AS COSTELAS (cenógrafo): a fenda se aperta ao norte e ao sul; as duas paredes avançam e quase se tocam, e no meio fica uma FRESTA preta por
    // onde ela segue (a do sul, para o poço). (Antes as duas folhas olhavam para fora da sala e não se viam: no lugar delas, o fundo chapado.)
    const LC = 2 * FENDA + 2.4;
    const rib = (s: number, t: number) => {
      const x = Math.abs(s - LC / 2);
      const alt = Math.min(1, t / 2) * Math.min(1, Math.max(0, (GAL - H - 0.6 - t) / 2.5) + 0.25);
      return 1.3 * Math.pow(Math.min(1, x / FENDA), 1.6) * alt;
    };
    const naFresta = (p: THREE.Vector3) => Math.abs(p.x - 0.35) < 0.3 && p.y > H + 0.6;
    sheet({ origin: V(-FENDA - 1.2, H - 0.2, Z0 - 0.4), u: V(1, 0, 0), v: V(0, 1, 0), lu: LC, lv: ALTO - H + 0.6, amp: 0.4, seed: 1303, cell: 0.6, bulge: rib, skip: naFresta });
    sheet({ origin: V(-FENDA - 1.2, H - 0.2, Z1 + 0.4), u: V(1, 0, 0), v: V(0, 1, 0), lu: LC, lv: ALTO - H + 0.6, amp: 0.4, seed: 1304, cell: 0.6, flip: true, bulge: rib, skip: naFresta });
    sheet({ origin: V(-FENDA - 0.6, ALTO, Z0 - 0.5), u: V(1, 0, 0), v: V(0, 0, 1), lu: 2 * FENDA + 1.2, lv: Z1 - Z0 + 1, amp: 0.5, seed: 1305, cell: 1.0, bulge: (s) => 0.5 * Math.sin(s * 0.5) });
    // (sem `noCollide`: a conferência de colisão vê a rocha dos lados, que fica atrás das caixas das paredes; o resto está acima de quem anda)
    kit.add(mergeInto(gs, M.rock), false);
    // o fundo das duas frestas: preto; na do sul, lá longe, um fio frio (a luz do poço, onde a fenda acaba)
    for (const [z, cor] of [[Z0 - 1.1, 0x15223a], [Z1 + 1.1, 0x020305]] as const) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, ALTO - H), new THREE.MeshBasicMaterial({ color: cor }));
      f.position.set(0.35, (H + ALTO) / 2, z);
      if (z > 0) f.rotation.y = Math.PI;
      f.userData.noCollide = true;
      kit.group.add(f);
    }
  }
  buildGalerias(kit, M);

  // ══ A PAREDE DOS NOVE NICHOS (a casa de pontos em grande) ══
  const casaMat = lambert(casaPontosTexture(CF, CS), 0xffffff);
  const mkCasa = (x: number, y: number, z: number, nx: number, nz: number): Casa => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(nz) > 0.5 ? 2 * CF + 0.06 : 0.03, 2 * CF + 0.06, Math.abs(nz) > 0.5 ? 0.03 : 2 * CF + 0.06), casaMat);
    mesh.position.set(x + nx * 0.006, y, z + nz * 0.006);
    kit.add(mesh); // (é superfície: o giz risca nela)
    return { mesh, c: V(x + nx * 0.021, y, z + nz * 0.021), n: V(nx, 0, nz) };
  };
  // o glifo escrito numa casa: os pontinhos de giz no plano dela (u para a direita de quem lê, v para cima)
  const ptsCasa = (c: Casa) =>
    ctx.chalk
      .dotsOn(c.mesh)
      .filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7)
      .map((d) => [(d.x - c.c.x) * c.n.z - (d.z - c.c.z) * c.n.x, d.y - c.c.y] as [number, number]);
  const ZB = Z0; // (o fundo dos nichos: a própria parede sul)
  const ZF = PW.z; // (a face das tampas)
  {
    // a grade de pedra: os montantes e as travessas entre os nichos, a moldura de fora (a parede é uma casa: tem moldura)
    // (as aberturas de 0,6 m em volta de cada nicho; entre elas, a pedra)
    const ab = 0.3;
    const pp = PW.passo;
    const xs = [-pp - ab - 0.25, -pp - ab, -pp + ab, -ab, ab, pp - ab, pp + ab, pp + ab + 0.25].map((v) => PW.x + v);
    const [ya, yb, yc] = PW.y;
    const ys = [yc - ab - 0.2, yc - ab, yc + ab, yb - ab, yb + ab, ya - ab, ya + ab, ya + ab + 0.2];
    for (let k = 0; k < 4; k++) B.stone(xs[2 * k + 1] - xs[2 * k], ys[7] - ys[0], ZF - ZB, M.dressed, (xs[2 * k] + xs[2 * k + 1]) / 2, (ys[0] + ys[7]) / 2, (ZB + ZF) / 2);
    for (let k = 0; k < 4; k++) B.stone(xs[7] - xs[0], ys[2 * k + 1] - ys[2 * k], ZF - ZB, M.dressed, PW.x, (ys[2 * k] + ys[2 * k + 1]) / 2, (ZB + ZF) / 2);
    // A MOLDURA (cenógrafo, 14/12): a parede é uma casa, e a casa tem moldura. Uma faixa lavrada larga (24 cm), 10 cm para fora das tampas, em
    // quadrado em volta dos nove: de longe, por cima das estelas, lê como o quadrado da casa de pontos com os nove pontos dentro. Os lados correm
    // inteiros; em cima e embaixo, só entre eles (as frentes não se sobrepõem, §211). Embaixo, o degrau em que a moldura assenta (gasto no meio:
    // ali se ajoelhava para mexer nas tampas de baixo).
    const MI = pp + ab + 0.23; // (a borda de dentro da faixa, 2 cm sobre a ponta dos montantes)
    const MO = MI + 0.24;
    const MZ0 = ZF - 0.03;
    const MZ1 = ZF + 0.1;
    const yTop = ys[7] + 0.22;
    for (const sx of [-1, 1]) B.stone(MO - MI, yTop - 0.08, MZ1 - MZ0, M.dressed, PW.x + sx * (MI + MO) / 2, (yTop + 0.08) / 2, (MZ0 + MZ1) / 2);
    B.stone(2 * MI + 0.04, 0.24, MZ1 - MZ0, M.dressed, PW.x, yTop - 0.12, (MZ0 + MZ1) / 2);
    B.stone(2 * MI + 0.04, 0.18, MZ1 - MZ0, M.dressed, PW.x, 0.17, (MZ0 + MZ1) / 2);
    // (a quina de cima da faixa, chanfrada: uma régua de pedra um nada recuada que pega a luz de cima)
    B.stone(2 * MO, 0.05, 0.07, M.dressed, PW.x, yTop + 0.025, MZ1 - 0.06);
    // o degrau
    B.stone(2 * MO + 0.42, 0.1, ZF + 0.32 - (ZF - 0.12), M.dressed, PW.x, 0.05, (ZF + 0.32 + ZF - 0.12) / 2);
    kit.contact(PW.x, ZF + 0.36, 2 * MO + 0.8, 0.45);
    kit.wear([[PW.x - 0.9, ZF + 0.22], [PW.x + 0.9, ZF + 0.22]], 0.4, 0.1);
    const o = MO + 0.21;
    boxes.push({ min: V(PW.x - o, 0, ZB), max: V(PW.x + o, yTop + 0.1, ZF + 0.32) });
    rects.push([PW.x - o, ZB, PW.x + o, ZF + 0.32]);
  }
  // as tampas (oito casas de pontos) e o nicho aberto
  const tampas: (Casa | null)[] = [];
  for (let i = 0; i < 9; i++) {
    const p = NIC(i);
    if (i === SALA.aberto) {
      tampas.push(null);
      continue;
    }
    tampas.push(mkCasa(p.x, p.y, ZF - 0.025, 0, 1));
  }
  {
    // o nicho aberto: o fundo escuro, as duas pedras lá dentro, os cacos da tampa no chão
    const p = NIC(SALA.aberto);
    const fundo = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), lambert(null, 0x15181f));
    fundo.position.set(p.x, p.y, ZB + 0.01);
    kit.add(fundo, false);
    const seixoM = lambert(null, 0xa49d8e);
    const n = SALA.nichos[SALA.aberto];
    for (let k = 0; k < n; k++) {
      const r = 0.075 + 0.008 * Math.sin(k * 2.1);
      const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), seixoM);
      s.scale.set(1.05, 0.78, 0.95);
      s.position.set(p.x + (k - (n - 1) / 2) * 0.2, p.y - 0.3 + r * 0.74, (ZB + ZF) / 2 + 0.03 * Math.sin(k * 3.3));
      s.rotation.set(0.2 * k, 0.7 * k, 0.1);
      s.userData.noCollide = true;
      kit.add(s, false);
    }
    // A TAMPA QUEBRADA (cenógrafo, 14/12): o que sobrou dela presa na boca do nicho (o canto de cima à esquerda, com a covinha dele, e uma lasca
    // na direita), em recorte de pedra partida; o resto caiu e está no chão, na frente, em cacos de pedra com o mesmo talhe. A boca de baixo, no
    // meio, fica livre: as duas pedras se veem de longe.
    const casaUV = (g: THREE.BufferGeometry) => {
      const q = g.attributes.position as THREE.BufferAttribute;
      const uv = new Float32Array(q.count * 2);
      for (let k = 0; k < q.count; k++) {
        uv[k * 2] = (q.getX(k) + CF + 0.03) / (2 * CF + 0.06);
        uv[k * 2 + 1] = (q.getY(k) + CF + 0.03) / (2 * CF + 0.06);
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      return g;
    };
    const poly = (pts: number[][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const W = CF + 0.03;
    for (const pts of [
      [[-W, W], [0.02, W], [-0.03, 0.21], [-0.1, 0.17], [-0.12, 0.1], [-0.19, 0.04], [-0.2, -0.03], [-W, -0.07]],
      [[W, W], [0.19, W], [0.22, 0.16], [0.17, 0.06], [0.215, -0.05], [0.2, -0.12], [W, -0.17]],
    ]) {
      const g = casaUV(new THREE.ShapeGeometry(poly(pts)));
      const m = new THREE.Mesh(g, casaMat);
      m.position.set(p.x, p.y, ZF - 0.01);
      m.userData.noCollide = true;
      kit.add(m, false);
    }
    // os cacos no chão (com espessura; o talhe da tampa em cima), e o pó da pedra partida em volta
    const cacoM = lambert(casaPontosTexture(CF, CS), 0xbcbcbc);
    for (const [dx, dz, ry, pts] of [
      [0.12, 0.5, 0.5, [[-0.2, 0.2], [0.05, 0.22], [0.1, 0.08], [0.06, -0.1], [-0.12, -0.14], [-0.22, 0.02]]],
      [-0.32, 0.66, -0.9, [[0.0, 0.2], [0.14, 0.12], [0.1, -0.06], [-0.04, -0.1], [-0.08, 0.06]]],
      [0.46, 0.9, 1.4, [[-0.08, 0.1], [0.07, 0.08], [0.06, -0.06], [-0.06, -0.08]]],
      [-0.05, 1.05, 2.3, [[-0.05, 0.05], [0.05, 0.06], [0.04, -0.04], [-0.05, -0.03]]],
    ] as const) {
      const g = casaUV(new THREE.ExtrudeGeometry(poly(pts as unknown as number[][]), { depth: 0.035, bevelEnabled: false }));
      g.rotateX(-Math.PI / 2);
      const c = new THREE.Mesh(g, cacoM);
      c.position.set(p.x + dx, 0.002, ZF + dz);
      c.rotation.set(0.03, ry, 0.02);
      c.userData.noCollide = true;
      kit.add(c, false);
    }
    kit.decal(1.1, 0.8, 'c3nfpo', poTexture, p.x + 0.05, 0.004, ZF + 0.78, -Math.PI / 2, 0, 0.3);
    kit.light(p.x, p.y + 0.1, ZF + 0.9, 0xb4c0dc, 2.2).range = 1.6;
  }

  // ══ AS TRÊS ESTELAS E OS TRÊS ECOS ══
  const tufoM = new THREE.PointsMaterial({ color: 0xdcdcc8, size: 2, sizeAttenuation: false, transparent: true, depthWrite: false });
  const NT = 34;
  interface Estacao {
    i: number;
    sx: number;
    sz: number;
    espelho: boolean;
    lousa: Casa;
    resp: Casa;
    tufos: THREE.Points[]; // 0..8 as covinhas, 9 o anel (o ZERO)
    base: Float32Array[];
    queda: Float32Array[];
    brilho: ReturnType<Kit["light"]>;
    fig: ReturnType<typeof makeEco>;
    opts: EcoOpts;
    anda: EcoWalker;
    E0: THREE.Vector3; // onde ele fica (olhando a parede)
    ER: THREE.Vector3; // onde ele lê e escreve
    fase: 'parado' | 'vem' | 'le' | 'nao' | 'conta' | 'escreve' | 'mostra' | 'apaga' | 'volta';
    ft: number;
    lido: string;
    pedido: number[];
    resposta: number[]; // os tufos acesos (índices)
  }
  const estacoes: Estacao[] = [];
  const ang = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);
  for (const [i, e] of SALA.ecos.entries()) {
    const sx = e.x;
    const sz = e.z;
    // a estela: um bloco de pedra lavrada, as duas casas na face norte (para quem chega), o peitoril com o pó de giz
    // (baixa, 1,1 m: de quem chega, a parede dos nichos se vê por cima das três)
    const CY = 0.8;
    solid(sx - 0.72, 0, sz - 0.18, sx + 0.72, 1.06, sz + 0.18, M.dressed);
    B.stone(1.56, 0.08, 0.44, M.dressed, sx, 1.1, sz);
    // (cenógrafo) o pé em que a estela assenta e a moldura embaixo do tampo: pedra lavrada, posta ali de propósito, não um bloco
    B.stone(1.5, 0.1, 0.46, M.dressed, sx, 0.05, sz + 0.03);
    B.stone(1.5, 0.05, 0.4, M.dressed, sx, 1.02, sz);
    boxes.push({ min: V(sx - 0.78, 0.44, sz - 0.22), max: V(sx + 0.78, 1.14, sz + 0.31) }); // (o tampo e o peitoril, que saem da pedra)
    rects.push([sx - 0.78, sz - 0.22, sx + 0.78, sz + 0.31, 1.14]);
    const lousa = mkCasa(sx - 0.34, CY, sz + 0.18, 0, 1);
    const resp = mkCasa(sx + 0.34, CY, sz + 0.18, 0, 1);
    B.stone(1.3, 0.05, 0.12, M.dressed, sx, CY - CF - 0.06, sz + 0.24);
    kit.decal(0.42, 0.1, 'c3gizpo', gizPoTexture, sx - 0.34, CY - CF - 0.035 + 0.002, sz + 0.24, -Math.PI / 2, 0, 0);
    kit.contact(sx, sz, 1.8, 0.7);
    // os tufos de luz da resposta (um em cada covinha) e o anel do ZERO
    const tufos: THREE.Points[] = [];
    const base: Float32Array[] = [];
    const queda: Float32Array[] = [];
    for (let k = 0; k < 10; k++) {
      const pos: number[] = [];
      const q = new Float32Array(k < 9 ? NT : 60);
      let s = 131 + k * 17 + i * 101;
      const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
      if (k < 9)
        for (let j = 0; j < NT; j++) {
          const a = rnd() * 6.28;
          const r = Math.sqrt(rnd()) * 0.027;
          pos.push(Math.cos(a) * r, Math.sin(a) * r, 0);
          q[j] = rnd();
        }
      else
        for (let j = 0; j < 60; j++) {
          const a = (j / 60) * 6.283;
          const r = 0.45 * CS + (rnd() - 0.5) * 0.012;
          pos.push(Math.cos(a) * r, Math.sin(a) * r, 0);
          q[j] = rnd();
        }
      base.push(Float32Array.from(pos));
      queda.push(q);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const p = new THREE.Points(geo, tufoM.clone());
      // (a casa olha para o norte, +z; a direita de quem lê é o +x)
      if (k < 9) p.position.set(resp.c.x + ((k % 3) - 1) * CS, resp.c.y - (Math.floor(k / 3) - 1) * CS, resp.c.z + 0.004);
      else p.position.set(resp.c.x, resp.c.y, resp.c.z + 0.004);
      p.visible = false;
      p.userData.noPlan = true;
      p.userData.noCollide = true;
      kit.group.add(p);
      tufos.push(p);
    }
    const brilho = kit.light(resp.c.x, resp.c.y, resp.c.z + 0.5, 0xdcdcc8, 0);
    brilho.range = 2.2;
    const E0 = V(sx + 1.15, 0, sz - 0.3);
    const ER = V(sx + 1.0, 0, sz + 0.78);
    const opts: EcoOpts = { x: E0.x, z: E0.z, yaw: Math.PI, keys: [[0, { lean: 0.05, head: -0.1 }]], period: 1, n: 380, seed: 1311 + i * 7, gain: 1.6, limbs: 3 };
    const fig = makeEco(opts);
    kit.group.add(fig.points);
    estacoes.push({ i, sx, sz, espelho: e.espelho, lousa, resp, tufos, base, queda, brilho, fig, opts, anda: ecoWalker({ step: 0.32 }), E0, ER, fase: 'parado', ft: 0, lido: '', pedido: [], resposta: [] });
    kit.light(sx, 2.5, sz + 1.6, 0x9fb0d6, 5).range = 3.6;
  }

  // ══ O RESTO DO LUGAR: o que caiu lá de cima, a laje caída do canto noroeste (o segredo), a luz ══
  {
    const gs: THREE.BufferGeometry[] = [];
    const gs2: THREE.BufferGeometry[] = []; // (as lascas de pedra lavrada: o entulho da balaustrada e as pedras que calçam a laje)
    for (const [x, z, w, h, d, seed] of [[-7.6, 0.6, 1.3, 0.8, 1.1, 1321], [7.2, -6.6, 1.1, 0.6, 1.0, 1322], [-8.1, -5.6, 0.8, 0.5, 0.9, 1323]] as const) {
      gs.push(rockMass({ x, y: h / 2, z, w, h, d, seed, amp: 0.1, round: 0.35 }));
      boxes.push({ min: V(x - w * 0.55, 0, z - d * 0.55), max: V(x + w * 0.55, h, z + d * 0.55) });
      rects.push([x - w * 0.55, z - d * 0.55, x + w * 0.55, z + d * 0.55, h]);
      kit.contact(x, z, w * 1.6);
    }
    kit.add(mergeInto(gs, M.rock), false);
    // A LAJE CAÍDA do canto noroeste (cenógrafo, 14/12): uma laje de pedra lavrada, partida num canto, encostada de pé na rocha, com duas pedras
    // calçando o pé (alguém a pôs assim: é um abrigo). Embaixo, o vão escuro; na boca dele, um toco de vela com a cera escorrida. A colisão e o
    // lugar da folha são os de antes (o vão é baixo demais para entrar: a folha se pega de fora).
    {
      const L = 2.05;
      const tilt = 0.74; // (o alto dela encosta na rocha, a ~9,3 m)
      const HW = 0.585; // (a meia largura, em z: de 0,55 a 1,72; a folha fica a 0,75 m da boca do sul)
      const sh = new THREE.Shape([new THREE.Vector2(-HW, -L / 2), new THREE.Vector2(HW, -L / 2), new THREE.Vector2(HW, L / 2 - 0.42), new THREE.Vector2(HW - 0.2, L / 2 - 0.2), new THREE.Vector2(HW - 0.33, L / 2), new THREE.Vector2(-HW, L / 2)]);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.15, bevelEnabled: false });
      g.translate(0, 0, -0.075);
      g.rotateY(Math.PI / 2); // (a largura corre em z, a espessura em x)
      const q = g.attributes.position as THREE.BufferAttribute;
      const uv = new Float32Array(q.count * 2);
      for (let k = 0; k < q.count; k++) {
        uv[k * 2] = q.getZ(k) / ST;
        uv[k * 2 + 1] = q.getY(k) / ST;
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      const laje = new THREE.Mesh(g, M.dressed);
      const foot = X1 - 1.15;
      laje.position.set(foot + 0.08 + Math.sin(tilt) * (L / 2), Math.cos(tilt) * (L / 2), 1.135);
      laje.rotation.z = -tilt;
      B.add(laje);
      // as duas pedras que calçam o pé e o vão escuro embaixo (o chão e a rocha na sombra)
      for (const [z, sd] of [[0.62, 1341], [1.62, 1342]] as const) gs2.push(rockMass({ x: foot - 0.06, y: 0.07, z, w: 0.22, h: 0.16, d: 0.26, seed: sd, amp: 0.03, round: 0.4 }));
      kit.contact(foot + 0.6, 1.14, 1.4, 1.5);
      kit.contact(foot + 0.6, 1.14, 0.9, 1.1);
      // o toco de vela na boca do vão, e a cera que escorreu dele para a pedra (quem ficou aqui lia no escuro)
      const cera = lambert(null, 0xb9b09a);
      const vela = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.05, 7), cera);
      vela.position.set(foot + 0.4, 0.025, 0.42);
      vela.userData.noCollide = true;
      kit.add(vela, false);
      const pocinha = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.008, 9), cera);
      pocinha.position.set(foot + 0.42, 0.004, 0.41);
      pocinha.userData.noCollide = true;
      kit.add(pocinha, false);
    }
    boxes.push({ min: V(X1 - 1.25, 0, 0.25), max: V(X1, 2.0, 1.75) });
    rects.push([X1 - 1.25, 0.25, X1, 1.75]); // (o vão embaixo é baixo demais para entrar: a folha se pega de fora)
    // O QUE CAIU LÁ DE CIMA (cenógrafo, 14/12): embaixo do trecho partido da balaustrada da Varanda (o que a Casa remendou com ferro, lá no alto),
    // o que caiu: dois balaústres partidos, um pedaço do corrimão, um toco do plinto, lascas e o cascalho que se espalhou. No canto, fora do caminho
    // da entrada às estelas.
    const lasca = (w: number, h: number, d: number, x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
      const m = stoneBox(w, h, d, M.dressed, 0, 0, 0);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      B.add(m);
    };
    lasca(0.12, 0.62, 0.12, 4.0, 0.07, 0.75, 0.15, 0.4, Math.PI / 2 - 0.05); // um balaústre deitado
    lasca(0.17, 0.06, 0.17, 4.02, 0.08, 0.76, 0.15, 0.4, Math.PI / 2 - 0.05); // (o colar dele)
    lasca(0.12, 0.38, 0.12, 4.62, 0.065, 1.38, 1.4, -0.7, 0.1); // a metade de outro
    lasca(0.52, 0.12, 0.66, 4.55, 0.13, 0.62, 0.22, 0.35, -0.12); // o pedaço do corrimão, apoiado no entulho
    lasca(0.44, 0.18, 0.42, 3.75, 0.09, 1.3, 0.0, 0.9, 0.05); // o toco do plinto
    for (const [x, z, w, h, d, sd] of [[4.85, 0.95, 0.42, 0.26, 0.36, 1351], [4.3, 1.1, 0.3, 0.18, 0.28, 1352], [3.55, 0.55, 0.22, 0.12, 0.2, 1353], [5.0, 0.35, 0.18, 0.1, 0.2, 1354]] as const)
      gs2.push(rockMass({ x, y: h * 0.38, z, w, h, d, seed: sd, amp: 0.05, round: 0.3, cell: 0.12 }));
    kit.decal(2.6, 2.2, 'c3nfcascalho', cascalhoTexture, 4.3, 0.005, 0.85, -Math.PI / 2, 0, 0.4);
    kit.contact(4.3, 0.9, 2.2, 1.7);
    rects.push([3.4, 0.2, 5.25, 1.62, 0.45]);
    boxes.push({ min: V(3.4, 0, 0.2), max: V(5.25, 0.45, 1.62) });
    kit.add(mergeInto(gs2, M.dressed), false);
  }
  // o quente do lugar é uma lanterna de gaiola junto da porta (as do capítulo: o quente que conta); o resto é o frio da fenda, e a parede dos nichos
  // tem a luz mais clara da sala (lê de longe, da entrada)
  boxes.push(lanterna(kit, B, M.iron, ex.at + 1.05, 2.45, Z0 + 0.4, { arm: { nx: 0, nz: 1, len: 0.38 }, k: 6, range: 4.5, soot: true }).box);
  kit.light(PW.x, 3.4, Z0 + 2.6, 0xb4c2e2, 13).range = 7.5;
  kit.light(0, 3.2, Z1 - 1.5, 0x7d90bc, 4).range = 6;
  // (cenógrafo) A FENDA: o morno das galerias escorre pela rocha de cima (uma luz forte e curta no meio da fenda, na altura delas: a rocha das duas paredes se lê
  // subindo até as cornijas), e a água que sua embaixo das duas galerias cai os 16 m, de vez em quando, numa poça. (Saíram as duas luzes frias de
  // enchimento da parede e a da porta: a chave da parede ficou mais larga, a porta tem a lanterna, e a vaga das luzes de verdade fica para o que
  // importa.)
  kit.light(0, GAL + 1.2, -3, 0xd08a58, 30).range = 10;
  gotas(kit, [[4.66, GAL - 0.72, -5.5], [-4.62, GAL - 0.64, 0.85]], 0.03, { period: 6.5, perFonte: 2 });
  // (o som de cada uma batendo na poça, 16 m abaixo, no quadro em que ela bate: a mesma conta; sonoplasta, §213)
  const gotasSom = gotasBatem([[4.66, GAL - 0.72, -5.5], [-4.62, GAL - 0.64, 0.85]], 0.03, { period: 6.5, perFonte: 2 });
  kit.puddle(4.66, -5.5, 1.3, 0.6);
  kit.puddle(-4.62, 0.85, 1.1, 2.1);
  kit.damp(-7.6, 0.7, Z0, 0, 1, 1.6);
  kit.damp(7.9, 0.6, Z0, 0, 1, 1.3);
  kit.wear([[en.at, Z1], [0, -2.5], [ex.at, Z0]], 1.2);
  for (const e of SALA.ecos) kit.wear([[e.x - 0.4, e.z + 1.0], [e.x + 0.4, e.z + 1.0]], 0.9);

  // ══ A FOLHA EM SEGREDO (o texto é do narrador) ══
  const interactables: Interactable[] = [];
  {
    const pg = HER_PAGES.find((p) => p.id === PAGE);
    let taken = (diaryStore.get().pages ?? []).includes(PAGE);
    if (pg && pg.body.length > 0) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.26), lambert(null, 0xb9b3a2));
      leaf.position.set(FOLHA.x, 0.01, FOLHA.z);
      leaf.rotation.set(0, 0.6, 0.01);
      leaf.userData.noCollide = true;
      leaf.visible = !taken;
      kit.group.add(leaf);
      interactables.push({
        pos: leaf.position.clone(),
        r: 1.55, // (alcança da boca sul do abrigo, junto da vela: o corpo para a ~1,35 m)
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
  let rev = -1;
  let mudou = -1; // quando o giz mudou pela última vez (s)
  let pensou = false; // (o pensamento da 1ª resposta, se o narrador quiser um: o gancho)
  const parado: EcoPose = { lean: 0.05, head: -0.12, armR: [0.06, 0.08, 0.15], armL: [0.06, 0.08, 0.15] };
  const poeTufo = (st: Estacao, k: number, junta: number, cai: number) => {
    const b = st.base[k];
    const q = st.queda[k];
    const a = st.tufos[k].geometry.attributes.position as THREE.BufferAttribute;
    const arr = a.array as Float32Array;
    const abre = 1 + 2.4 * (1 - junta);
    for (let j = 0; j < q.length; j++) {
      const v = q[j];
      arr[j * 3] = b[j * 3] * abre + Math.sin(j * 2.3 + cai * 3) * cai * 0.025 * v;
      arr[j * 3 + 1] = b[j * 3 + 1] * abre - cai * cai * (0.1 + 0.34 * v);
      arr[j * 3 + 2] = cai * 0.01 * v;
    }
    a.needsUpdate = true;
  };
  const apagaTufos = (st: Estacao) => {
    for (let k = 0; k < st.tufos.length; k++) {
      st.tufos[k].visible = false;
      poeTufo(st, k, 1, 0);
      (st.tufos[k].material as THREE.PointsMaterial).opacity = 1;
    }
    st.brilho.intensity = 0;
  };
  const poeInicio = () => {
    solved = false;
    doorK = 0;
    door.setOpen(0);
    for (const st of estacoes) {
      st.fase = 'parado';
      st.ft = 0;
      st.lido = '';
      st.pedido = [];
      st.resposta = [];
      apagaTufos(st);
      st.anda.reset(st.E0.x, st.E0.z, Math.PI);
    }
  };
  poeInicio();
  const limpaGiz = () => {
    for (const c of tampas) if (c) ctx.chalk.clear(c.mesh);
    for (const st of estacoes) {
      ctx.chalk.clear(st.lousa.mesh);
      ctx.chalk.clear(st.resp.mesh);
    }
  };
  // o que a casa de um eco diz a ele: os pontos (o anel do ZERO não tem ponto nenhum); null = a casa está vazia
  const lePontos = (c: Casa): number[] | null => {
    const pts = ptsCasa(c);
    if (!pts.length) return null;
    if (ehAnel(pts, CS)) return [];
    return lerPontos(pts, CS, CF, lex).pontos;
  };
  // o que uma tampa diz à Casa: o número (0 = em branco ou o anel), ou null (não é número)
  const leTampa = (c: Casa) => {
    const pts = ptsCasa(c);
    return numeroDaTampa(pts, CS, pts.length ? lerPontos(pts, CS, CF, lex) : null);
  };
  const lidoTampas = () => tampas.map((c) => (c ? leTampa(c) : SALA.nichos[SALA.aberto]));
  const estado = () => ({ fases: estacoes.map((s) => s.fase).join(','), respostas: estacoes.map((s) => s.resposta.join(':')).join(','), resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__nofundo = () => ({
      ...estado(),
      tampas: lidoTampas(),
      lousas: estacoes.map((s) => lePontos(s.lousa)),
      respostasEcos: estacoes.map((s) => ({ fase: s.fase, tufos: s.resposta })),
      casas: { tampas: tampas.map((c) => (c ? [c.c.x, c.c.y, c.c.z] : null)), lousas: estacoes.map((s) => [s.lousa.c.x, s.lousa.c.y, s.lousa.c.z]) },
    });

  interactables.push({
    pos: V(ex.at, 1.2, Z0 + 0.6),
    r: 1.8,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved,
    use: () => {
      const l = lidoTampas();
      if (l.every((n, i) => n === SALA.nichos[i])) {
        solved = true;
        ctx.sfx('door');
      } else ctx.recusa();
    },
  });

  const sm = (k: number) => k * k * (3 - 2 * k);
  // O SOM (sonoplasta, §213): o eco fala sempre do mesmo jeito, qualquer que seja a resposta (audio.ts, 'ecoFala'); do lado dele e na distância
  const perto = (x: number, z: number, r: number) => Math.max(0, 1 - Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z) / r);
  const somEco = (k: string, at: THREE.Vector3) => {
    if (ctx.here()) ctx.sfx('ecoFala', k, at, 0.4 + 0.6 * perto(at.x, at.z, 12));
  };
  let ventoEm = 6; // (o ar na fresta do sul: uma rajada de vez em quando)
  const angMix = (a: number, b: number, k: number) => {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * k;
  };
  const passo = (st: Estacao, dt: number, t: number) => {
    const perto = ctx.player.pos.distanceTo(V(st.lousa.c.x, 1.2, st.lousa.c.z)) < 6;
    if (st.fase === 'parado' && t - mudou > 1.4) {
      const r = lePontos(st.lousa);
      const k = r === null ? '' : r.join(',') || 'anel';
      if (!k) st.lido = '';
      else if (perto && k !== st.lido) {
        st.pedido = r ?? [];
        st.lido = k;
        st.fase = 'vem';
        st.ft = 0;
      }
    }
    st.ft += dt;
    const yLe = ang(st.ER.x, st.ER.z, st.lousa.c.x, st.lousa.c.z);
    const yParede = ang(st.ER.x, st.ER.z, PW.x, Z0);
    const yResp = ang(st.ER.x, st.ER.z, st.resp.c.x, st.resp.c.z);
    let p: EcoPose = parado;
    let pos = st.E0;
    let yaw = Math.PI;
    switch (st.fase) {
      case 'parado': {
        // olha a parede, devagar, de um nicho a outro
        p = { ...parado, headYaw: 0.22 * Math.sin(t * 0.4 + st.i * 2), head: -0.15 + 0.08 * Math.sin(t * 0.7 + st.i) };
        break;
      }
      case 'vem': {
        const k = sm(Math.min(1, st.ft / 1.2));
        pos = st.E0.clone().lerp(st.ER, k);
        yaw = angMix(Math.PI, yLe, k);
        p = { lean: 0.05, head: 0.2, armR: [0.1, 0.08, 0.2], armL: [0.1, 0.08, 0.2] };
        if (st.ft > 1.2) {
          st.fase = 'le';
          st.ft = 0;
        }
        break;
      }
      case 'le': {
        pos = st.ER;
        yaw = yLe;
        p = { lean: 0.42, twist: 0.1, head: 0.2, headYaw: 0.22 * Math.sin(st.ft * 3.2), armR: [0.1, 0.1, 0.4], armL: [0.1, 0.1, 0.4] };
        if (st.ft > 1.5) {
          const n = responde(SALA.nichos, st.pedido, st.espelho, FORMAS);
          st.ft = 0;
          if (n === null) {
            st.fase = 'nao';
            somEco('nao', V(st.ER.x, 1.6, st.ER.z));
          } else {
            conquistas.fez('conversa');
            const r = resposta(n);
            st.resposta = r.anel ? [9] : r.pontos;
            st.fase = 'conta';
          }
        }
        break;
      }
      case 'nao': {
        pos = st.ER;
        yaw = yLe;
        // não é palavra: abaixa a cabeça (o gesto das testemunhas de Sem Resposta)
        const k = sm(Math.min(1, st.ft / 0.6)) * (1 - sm(Math.max(0, Math.min(1, (st.ft - 1.9) / 0.5))));
        p = { lean: 0.1 + 0.25 * k, head: 0.2 + 0.6 * k, armR: [0.05, 0.06, 0.1], armL: [0.05, 0.06, 0.1] };
        if (st.ft > 2.4) {
          st.fase = 'volta';
          st.ft = 0;
        }
        break;
      }
      case 'conta': {
        // ergue a cabeça e olha a parede dos nichos (por cima da estela). (cenógrafo, 14/12) O GESTO DE QUEM CONTA: vira para a parede, e a cabeça
        // CORRE a parede fileira por fileira, como quem lê (a de cima da esquerda para a direita, a do meio de volta, a de baixo de novo), com a mão
        // direita erguida diante do peito batendo de leve a cada passo. É SEMPRE O MESMO, para qualquer pergunta: não aponta nicho nenhum nem
        // diz quantos (L2/L3, §213). Os mesmos 1,7 s de antes.
        pos = st.ER;
        const k = sm(Math.min(1, st.ft / 0.4));
        yaw = angMix(yLe, yParede, k);
        const u = Math.max(0, Math.min(1, (st.ft - 0.35) / 1.25)); // (o correr da parede: 0 no canto de cima, 1 no fim da de baixo)
        const bate = Math.abs(Math.sin(u * Math.PI * 9));
        p = {
          lean: -0.04 * k,
          head: 0.2 * (1 - k) + k * (-0.36 + 0.42 * u),
          headYaw: k * 0.26 * Math.cos(Math.PI * 3 * u),
          twist: k * 0.06 * Math.cos(Math.PI * 3 * u),
          armR: [0.08 + k * (0.1 + 0.08 * bate * (u > 0 && u < 1 ? 1 : 0)), 0.04, 0.2 + k * 1.75], // (a mão junto do peito, não estendida: não aponta)
          armL: [0.08, 0.08, 0.2],
        };
        if (st.ft > 1.7) {
          st.fase = 'escreve';
          st.ft = 0;
        }
        break;
      }
      case 'escreve': {
        pos = st.ER;
        yaw = angMix(yParede, yResp, sm(Math.min(1, st.ft / 0.4)));
        // um ponto a cada 0,4 s: a mão vai até a covinha e o tufo acende (o anel, de uma vez)
        const i = Math.floor(st.ft / 0.4);
        if (i > Math.floor((st.ft - dt) / 0.4) && i >= 1 && i <= st.resposta.length) somEco(st.resposta[i - 1] === 9 ? 'anel' : 'ponto', st.resp.c);
        for (let k = 0; k < st.resposta.length; k++) {
          const tf = st.tufos[st.resposta[k]];
          tf.visible = k < i;
          const age = st.ft - (k + 1) * 0.4;
          if (k < i && age < 0.45) {
            const j = Math.min(1, age / 0.32);
            poeTufo(st, st.resposta[k], j * j * (3 - 2 * j), 0);
            (tf.material as THREE.PointsMaterial).opacity = Math.min(1, 0.25 + age * 3);
          }
        }
        st.brilho.intensity = Math.min(1, i / Math.max(1, st.resposta.length)) * 2.2;
        const alvo = st.resposta[Math.min(i, st.resposta.length - 1)] ?? 4;
        const row = alvo < 9 ? Math.floor(alvo / 3) - 1 : 0;
        p = { lean: 0.2, twist: -0.25, head: 0.15 + 0.1 * row, armR: [1.15 - 0.25 * row, 0.1, 0.35], armL: [0.1, 0.1, 0.3] };
        if (i > st.resposta.length) {
          st.fase = 'mostra';
          st.ft = 0;
          if (!pensou && ctx.here()) {
            pensou = true;
            // (narrador, §213: a 1ª resposta. Responde ao «Sem Resposta» da s3 e ao «Uma resposta.» da s7; não diz o que ele conta nem se é verdade)
            ctx.say([{ who: 'thought', text: T('Pelo menos alguém responde.', 'At least someone answers.', 'Al menos alguien responde.') }], { block: false });
          }
        }
        break;
      }
      case 'mostra': {
        pos = st.ER;
        yaw = angMix(yResp, ang(st.ER.x, st.ER.z, ctx.player.pos.x, ctx.player.pos.z), Math.min(1, st.ft / 0.8) * 0.6);
        p = { lean: 0.03, head: 0.05, armR: [0.1, 0.08, 0.2], armL: [0.1, 0.08, 0.2] };
        if (st.ft > 9) {
          st.fase = 'apaga';
          st.ft = 0;
          somEco('po', st.resp.c);
        }
        break;
      }
      case 'apaga': {
        pos = st.ER;
        yaw = yResp;
        for (const k of st.resposta) {
          poeTufo(st, k, 1, st.ft);
          (st.tufos[k].material as THREE.PointsMaterial).opacity = Math.max(0, 1 - (st.ft / 1.45) ** 1.6);
        }
        st.brilho.intensity = Math.max(0, 2.2 * (1 - st.ft / 1.4));
        if (st.ft > 1.5) {
          apagaTufos(st);
          st.resposta = [];
          st.fase = 'volta';
          st.ft = 0;
        }
        break;
      }
      case 'volta': {
        const k = sm(Math.min(1, st.ft / 1.2));
        pos = st.ER.clone().lerp(st.E0, k);
        yaw = angMix(yLe, Math.PI, k);
        p = { ...parado, head: 0.2 - 0.32 * k };
        if (st.ft > 1.2) {
          st.fase = 'parado';
          st.ft = 0;
        }
        break;
      }
    }
    st.anda.update(pos.x, pos.z, yaw, dt);
    st.opts.keys = [[0, st.anda.pose(p)]];
    st.fig.points.position.set(pos.x, 0, pos.z);
    st.fig.points.rotation.y = yaw;
    st.fig.update(t);
  };
  upd.push((dt, t) => {
    if (ctx.chalk.revision !== rev) {
      rev = ctx.chalk.revision;
      mudou = t;
    }
    for (const st of estacoes) passo(st, dt, t);
    gotasSom(t, (x, z) => {
      const k = perto(x, z, 14);
      if (ctx.here() && k > 0.03) ctx.sfx('gota', 'fundo', V(x, 0.1, z), Math.pow(k, 1.3));
    });
    if (t > ventoEm) {
      ventoEm = t + 10 + Math.random() * 14;
      if (ctx.here()) ctx.sfx('vento', 'fresta', V(0.35, 9, Z0 - 0.8), 0.45 + 0.55 * perto(0.35, Z0, 10));
      // (sonoplasta, §230) o ar da fresta chega na lanterna da porta um instante depois: a gaiola range no pino e a chama deita (só de perto)
      if (ctx.here() && perto(ex.at + 1.05, Z0 + 0.4, 9) > 0.05) ctx.sfx('vento', 'lanterna', V(ex.at + 1.05, 2.45, Z0 + 0.4), perto(ex.at + 1.05, Z0 + 0.4, 9));
    }
    if (solved && doorK < 1) {
      doorK = Math.min(1, doorK + dt / 1.4);
      door.setOpen(doorK);
    }
  });

  return {
    chapter: 3,
    eco: true,
    name: 'No Fundo', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Lá em cima, as luzes.', 'Up above, the lights.', 'Allá arriba, las luces.'), // (narrador, §213: fica. O avesso da de Pendurada, «Lá embaixo, umas luzes.»: as luzes de lá agora são as galerias por onde ele passou. Nada dos ecos nem da conta)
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
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#0c111a', near: 10, far: 46 }, // (cenógrafo: mais longe que o de antes, para as galerias lerem lá do fundo, a 17 m)
    ambient: { color: 0x7e8eb4, intensity: 2.52 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    // (o som do lugar, sonoplasta §213: debaixo da fenda o salão é alto, embaixo da abóbada é baixo; o ar sobe da fresta do sul; e o QUARTO de fundo
    // de fenda: o eco do alto, 24 m acima, volta abafado e repete baixo)
    ambience: {
      size: (x) => (Math.abs(x) < FENDA ? 1 : 0.72),
      wind: (x, z) => Math.max(Math.abs(x) < FENDA ? 0.25 : 0.1, 0.5 * Math.max(0, 1 - Math.hypot(x - 0.35, z - Z0) / 7)),
      quarto: { shaft: 0.3, shaftT: 0.14 },
    },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.85)],
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      const teto = Math.abs(p.x) < FENDA ? ALTO : H;
      if (p.y > teto - R) {
        p.y = teto - R;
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

// O CASCALHO (cenógrafo, 14/12): o que se espalhou da pedra que caiu de 16 m: lascas de 1 a 3 px, a pedra clara partida e a sombra delas, densas no
// meio e rareando para fora (na régua de ~50 px por metro do chão). E o PÓ da tampa partida: grãos claros, poucos.
let cascalhoTex: THREE.Texture | null = null;
function cascalhoTexture() {
  return (cascalhoTex ??= pixTex(132, 112, 1361, (g, rnd) => {
    for (let k = 0; k < 900; k++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.8);
      const x = Math.round(66 + Math.cos(a) * r * 64);
      const y = Math.round(56 + Math.sin(a) * r * 54);
      if (dith(x, y) < r * 0.85 - 0.12) continue;
      const w = rnd() < 0.2 ? 3 : rnd() < 0.5 ? 2 : 1;
      g.fillStyle = '#0b0d12';
      g.fillRect(x, y + 1, w, 1);
      g.fillStyle = rnd() < 0.35 ? '#8b8d96' : rnd() < 0.6 ? '#6a6c76' : '#55575f';
      g.fillRect(x, y, w, w > 2 ? 2 : 1);
    }
  }));
}
let poTex: THREE.Texture | null = null;
function poTexture() {
  return (poTex ??= pixTex(56, 40, 1362, (g, rnd) => {
    for (let k = 0; k < 140; k++) {
      const x = Math.floor(28 + (rnd() + rnd() - 1) * 27);
      const y = Math.floor(20 + (rnd() + rnd() - 1) * 19);
      g.fillStyle = rnd() < 0.4 ? '#9a9da4' : '#6f727a';
      g.fillRect(x, y, 1, 1);
    }
  }));
}

// AS GALERIAS ACESAS lá em cima (cenógrafo, 14/12): o que de baixo se vê da Varanda (a oeste, x > 0) e de Do Lado de Lá (a leste, x < 0), no lugar,
// na altura e com a forma que elas têm na planta (c3varanda.ts e c3ladodela.ts, passados para as coordenadas desta sala: x = 12 + x da Varanda,
// z = 29 + z dela; x = -12,25 - x de Do Lado de Lá, z = -8,5 - z dele). Na Varanda: a cornija da galeria com a fiada de mísulas embaixo, a
// balaustrada (no vão de cima de nós, o trecho partido que a Casa remendou com duas barras de ferro: o que caiu está aqui embaixo), o pilar, os dois
// arcos e o pano de parede até a rocha; dentro, o arco de reforço da nave e a abóbada. Em Do Lado de Lá: o parapeito cheio sobre a fenda, os pilares
// a cada 3,2 m, a verga corrida e o teto. As duas ACESAS: lanternas de gaiola nos vãos e a pedra de dentro tingida do morno delas (assado no
// material: lá em cima, a 16 m, nenhuma luz de verdade ganharia a vaga das de perto; a luz morna da fenda, logo abaixo delas, é da sala).
// Fora do alcance: sem colisão (o dado não sobe 16 m; quem anda nunca chega lá).
function buildGalerias(kit: Kit, M: ReturnType<typeof c3Mats>) {
  const B = new Batch();
  const BW = new Batch(); // (a pedra de dentro, tingida de morno)
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const ZA = SALA.caixa.Z0 - 0.45; // (a fenda vai de costela a costela: o que passa delas fica escondido na rocha)
  const ZB = SALA.caixa.Z1 + 0.45;
  const morno = (m: THREE.MeshLambertMaterial, k: number, cor = 0xff9a50) => {
    const w = patina(new THREE.MeshLambertMaterial({ map: m.map, bumpMap: m.bumpMap, bumpScale: m.bumpScale, color: m.color.getHex(), emissive: cor, emissiveMap: m.map, emissiveIntensity: k }));
    return w;
  };
  const wallW = morno(M.wall, 0.85);
  const rockW = morno(M.rock, 0.95, 0xd27a40);
  const vb = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, rx = 0, rz = 0, bt = B) => {
    const m = stoneBox(w, h, d, mat, 0, 0, 0);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    bt.add(m);
  };
  const lamps: [number, number, number, number][] = []; // (x, y, z, o comprimento da corrente)

  // ── A VARANDA (oeste) ──
  {
    const Y = GAL;
    // a cornija (o lábio do chão da galeria) e as mísulas embaixo, a cada 1,2 m (as da Varanda); a de cima de nós caiu junto com o parapeito
    vb(0.3, 0.32, ZB - ZA, M.dressed, 4.8, Y - 0.16, (ZA + ZB) / 2);
    vb(0.42, 0.08, ZB - ZA, M.dressed, 4.86, Y + 0.035, (ZA + ZB) / 2); // (a capa da cornija, saindo um dedo)
    for (let z = 1.7; z > ZA; z -= 1.2) {
      if (Math.abs(z - 0.5) < 0.1) continue;
      vb(0.36, 0.22, 0.26, M.dressed, 4.67, Y - 0.43, z);
      vb(0.22, 0.16, 0.2, M.dressed, 4.74, Y - 0.62, z);
    }
    // o toco da mísula que caiu (quebrada rente à parede)
    vb(0.12, 0.2, 0.24, M.dressed, 4.85, Y - 0.43, 0.5, 0, 0.25);
    // a BALAUSTRADA (o plinto, os balaústres com o colar, o corrimão), em três trechos: o vão do norte partido no meio (o remendo)
    const PXc = 5.2;
    const PH = 1.05;
    for (const [p0, p1] of [[2.5, 0.7], [-0.9, -2.5], [-3.5, -8.5]] as const) {
      const a = Math.min(p0, ZB);
      const b = Math.max(p1, ZA);
      if (a <= b) continue;
      vb(0.44, 0.18, a - b, M.dressed, PXc, Y + 0.09, (a + b) / 2);
      vb(0.52, 0.12, a - b, M.dressed, PXc, Y + PH - 0.06, (a + b) / 2);
      for (const [zz, sg] of [[p0, -1], [p1, 1]] as const) if (zz < ZB && zz > ZA) vb(0.4, PH - 0.3, 0.28, M.dressed, PXc, Y + 0.18 + (PH - 0.3) / 2, zz + sg * 0.14);
      const n = Math.max(1, Math.round((p0 - p1 - 0.56) / 0.3));
      for (let k = 0; k < n; k++) {
        const z = p0 - 0.28 - ((k + 0.5) * (p0 - p1 - 0.56)) / n;
        if (z > ZB || z < ZA) continue;
        vb(0.12, PH - 0.3, 0.12, M.dressed, PXc, Y + 0.18 + (PH - 0.3) / 2, z);
        vb(0.17, 0.06, 0.17, M.dressed, PXc, Y + 0.52, z);
      }
    }
    // o REMENDO: duas barras de ferro chumbadas nas pontas do parapeito partido (as da Varanda) e a pontinha quebrada do corrimão
    for (const y of [0.5, 0.98]) vb(0.06, 0.06, 1.8, M.chain, PXc, Y + y, -0.1);
    vb(0.07, 1.0, 0.07, M.chain, PXc, Y + 0.5, -0.1);
    vb(0.4, 0.1, 0.22, M.dressed, PXc, Y + 0.99, 0.62, 0.3, 0);
    // o PILAR entre os dois arcos (z = -3), com a base e a imposta; o arco de cada vão (aduelas) e o pano de parede em cima, até a rocha
    vb(1.1, 7, 1.0, M.dressed, 5.45, Y + 3.5, -3);
    vb(1.25, 0.3, 1.15, M.dressed, 5.52, Y + 0.15, -3);
    vb(1.3, 0.25, 1.2, M.dressed, 5.5, Y + 7 - 0.125, -3);
    const AR = { sp: 4.4, r: 2.5, th: 0.5 };
    for (const zc of [0, -6]) {
      const NV = 11;
      for (let k = 0; k < NV; k++) {
        const am = Math.PI - ((k + 0.5) / NV) * Math.PI;
        const len = (AR.r + AR.th / 2) * (Math.PI / NV) - 0.03;
        const z = zc + Math.cos(am) * (AR.r + AR.th / 2);
        if (z > ZB + 0.3 || z < ZA - 0.3) continue;
        vb(0.55, AR.th, len, M.dressed, 5.17, Y + AR.sp + Math.sin(am) * (AR.r + AR.th / 2), z, Math.PI / 2 - am, 0);
      }
      const ext = (z: number) => AR.sp + Math.sqrt(Math.max(0, (AR.r + AR.th) ** 2 - (z - zc) ** 2));
      for (let z = zc - 2.5; z < zc + 2.5 - 0.01; z += 0.5) {
        const zm = Math.min(zc + 2.5, z + 0.5);
        if (zm < ZA || z > ZB) continue;
        const y0 = Math.min(ext(z), ext(zm)) - 0.1;
        vb(0.5, 8.6 - y0, zm - z, M.wall, 5.17, Y + (y0 + 8.6) / 2, (z + zm) / 2);
      }
      // a lanterna pendurada do fecho do arco, na boca do vão (as da galeria: acesas)
      lamps.push([5.35, Y + 5.6, zc + (zc === 0 ? -0.9 : 0.6), 1.15]);
    }
    // DENTRO: o arco de reforço da nave (no pilar) e a abóbada de rocha por cima, tingidos do morno das lanternas; o fundo, a parede oeste
    {
      const A_X0 = 6.0;
      const A_X1 = 18.55;
      const A_CX = (A_X0 + A_X1) / 2;
      const A_HALF = (A_X1 - A_X0) / 2;
      const A_RISE = 4.3;
      const A_R = (A_HALF * A_HALF + A_RISE * A_RISE) / (2 * A_RISE);
      const A_CY = Y + 7 + A_RISE - A_R;
      const th = Math.asin(A_HALF / A_R);
      const NV = 13;
      for (let k = 0; k < NV; k++) {
        const am = Math.PI / 2 + th - ((k + 0.5) / NV) * 2 * th;
        const len = (A_R + 0.3) * ((2 * th) / NV) - 0.035;
        const x = A_CX + Math.cos(am) * (A_R + 0.3);
        if (x > 13.5) continue;
        vb(len, 0.6, 0.72, M.dressed, x, A_CY + Math.sin(am) * (A_R + 0.3), -3, 0, am - Math.PI / 2);
      }
      const vaultY = (x: number) => Math.min(Y + 12.2, Math.max(Y + 8.4, A_CY + Math.sqrt(Math.max(0, (A_R + 0.6) ** 2 - (x - A_CX) ** 2)) + 0.25));
      const vs = rockSheet({ origin: V(5.4, 0, ZA - 0.3), u: V(1, 0, 0), v: V(0, 0, 1), lu: 9, lv: ZB - ZA + 0.6, amp: 0.4, freq: 0.4, seed: 1331, cell: 1.0, bulge: (s) => -vaultY(5.4 + s) });
      kit.group.add(Object.assign(new THREE.Mesh(vs, rockW), { userData: { noCollide: true } }));
      // o fundo da nave (a parede oeste, longe) e as pontas da fenda (onde a galeria segue atrás das costelas: escuro)
      vb(0.3, 12, ZB - ZA + 0.6, wallW, 14.5, Y + 6, (ZA + ZB) / 2, 0, 0, BW);
      for (const z of [ZA - 0.3, ZB + 0.3]) vb(9, 12.5, 0.3, M.wall, 10.2, Y + 6.2, z);
    }
  }

  // ── DO LADO DE LÁ (leste) ──
  {
    const Y = GAL;
    // o parapeito cheio que sai 0,4 m sobre a fenda, a capa dele, e embaixo a fiada de mísulas que o segura (o lábio da galeria)
    vb(0.4, 1.05, ZB - ZA, M.dressed, -4.8, Y + 0.525, (ZA + ZB) / 2);
    vb(0.5, 0.08, ZB - ZA, M.dressed, -4.83, Y + 1.09, (ZA + ZB) / 2);
    vb(0.62, 0.26, ZB - ZA, M.dressed, -4.86, Y - 0.13, (ZA + ZB) / 2);
    for (let z = 1.9; z > ZA; z -= 1.05) {
      vb(0.4, 0.2, 0.24, M.dressed, -4.72, Y - 0.36, z);
      vb(0.24, 0.16, 0.18, M.dressed, -4.8, Y - 0.54, z);
    }
    // os pilares (a cada 3,2 m) e a verga corrida em cima
    for (const z of [-6.7, -3.5, -0.3]) vb(0.6, 6, 0.7, M.dressed, -4.8, Y + 3, z);
    vb(0.62, 0.6, ZB - ZA, M.dressed, -4.81, Y + 5.7, (ZA + ZB) / 2);
    // dentro: o teto (a 6 m do chão dela) e o fundo, tingidos do morno das lamparinas das testemunhas; as pontas, escuro
    vb(8, 0.3, ZB - ZA + 0.6, wallW, -9.1, Y + 6.15, (ZA + ZB) / 2, 0, 0, BW);
    vb(0.3, 6.2, ZB - ZA + 0.6, wallW, -12.4, Y + 3.1, (ZA + ZB) / 2, 0, 0, BW);
    for (const z of [ZA - 0.3, ZB + 0.3]) vb(8, 6.6, 0.3, M.wall, -9.1, Y + 3.1, z);
    for (const z of [-5.1, -1.9]) lamps.push([-5.0, Y + 4.55, z, 0.95]);
  }

  // AS LANTERNAS: a gaiola de ferro, o vidro aceso e o brilho no ar (sem luz própria: o morno está assado na pedra)
  const vidro = new THREE.MeshBasicMaterial({ color: 0xffc070 });
  for (const [x, y, z, hang] of lamps) {
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) vb(0.02, 0.24, 0.02, M.iron, x + ax * 0.075, y, z + az * 0.075);
    vb(0.21, 0.03, 0.21, M.iron, x, y + 0.13, z);
    vb(0.11, 0.04, 0.11, M.iron, x, y + 0.165, z);
    vb(0.17, 0.025, 0.17, M.iron, x, y - 0.13, z);
    vb(0.025, hang, 0.025, M.chain, x, y + 0.19 + hang / 2, z);
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.22, 0.15), vidro);
    g.position.set(x, y, z);
    g.userData.noCollide = true;
    g.userData.noShadow = true;
    kit.group.add(g);
    kit.flameGlow(x, y, z, 1.7, 0xffa850);
  }

  // O MORNO QUE ESCORRE pela rocha da fenda, embaixo de cada galeria (a luz delas no ar, junto da pedra): um véu somado, em degraus de pontilhado,
  // forte logo abaixo da cornija e sumindo uns 5 m para baixo (como o brilho de longe das tochas, kit.torch). Não grava profundidade nem colide.
  const veuM = new THREE.MeshBasicMaterial({ map: escorreTexture(), color: 0xc98552, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, side: THREE.DoubleSide });
  for (const [x, ry] of [[4.42, -Math.PI / 2], [-4.38, Math.PI / 2]] as const) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(ZB - ZA, 5.6), veuM);
    v.position.set(x, GAL - 0.75 - 2.8, (ZA + ZB) / 2);
    v.rotation.y = ry;
    v.renderOrder = 2;
    v.userData.noCollide = true;
    v.userData.noPlan = true;
    kit.group.add(v);
  }
  for (const bt of [B, BW]) for (const m of bt.flush(kit, false)) m.userData.noCollide = true;
}
let escorreTex: THREE.Texture | null = null;
function escorreTexture() {
  return (escorreTex ??= pixTex(96, 48, 1371, (g, rnd) => {
    // (v = 0 embaixo, 1 em cima; mais forte embaixo das lanternas, em manchas compridas que descem)
    const col = Array.from({ length: 96 }, (_, x) => 0.55 + 0.45 * Math.pow(Math.max(0, Math.cos(((x - 70) / 96) * Math.PI * 2.2)), 2) + 0.15 * (rnd() - 0.5));
    for (let y = 0; y < 48; y++)
      for (let x = 0; x < 96; x++) {
        const t = 1 - y / 47; // (1 no alto do canvas, que é o alto do véu)
        const k = Math.pow(t, 2.2) * col[x];
        if (k < dith(x, y) * 0.9 + 0.04) continue;
        const lv = k > 0.66 ? 3 : k > 0.4 ? 2 : 1;
        g.fillStyle = ['#000', '#3a3a3a', '#767676', '#b4b4b4'][lv];
        g.fillRect(x, y, 1, 1);
      }
  }));
}

export const _nofundo = { SALA };
