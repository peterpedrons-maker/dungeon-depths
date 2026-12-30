// CAPÍTULO 6 · SALA 5 · RETRATO (na tela «Natureza-Morta»; RESPIRO, sem puzzle; docs/cap6/puzzles.md §6; docs/cap6/planta.md; `tools/verify_c6_retrato.mjs`).
// O mural da mesma pessoa em três idades, com o glifo VIDA (o achado da palavra); a folha p45 ao pé dele, e, fechada a folha, o pensamento dele, uma vez. Duas lâminas que
// se riscam e não fecham nada. A saída está aberta.
// O ELEVADOR DA CIDADE: uma laje que sobe 35 m (-133 a -98) até o corredor do cais (rooms/c4osqueficaram.ts, a ponta `cidade6`). A regra é a do elevador da s16 do
// capítulo 5: sai sozinha com quem fica em cima, vem buscar quem espera no outro andar, e o vão de onde ela não está não se passa. Na primeira subida, a laje do corredor
// lá em cima sai do caminho, para sempre (o marco `cidade6`, que é também o que chama a 4ª história do Contador: no alto, o sino da praça toca quatro vezes, c4historia.ts).
// A arte: c6retratoArte.ts e c6retratoMural.ts (docs/cap6/arte.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { floorPlane, ST } from '../arch';
import { Batch } from '../peso';
import { CAP5, planPlace } from '../plan';
import { solido } from './c4kit';
import { sinoChama } from './c4historia';
import { caixa, comeca6, lamina, TEMA6, type LaminaDef } from './c6kit';
import { arDoRetrato, somDoElevador } from './c6som';
import { corredor6, emCinza, noQuadro } from './c6arte';
import { pelaPortaX } from './c6corte';
import { DA_COMPRIDA } from './c6correnteArte';
import { corredorDaPorta } from './c6bocafechadaArte';
import { caixaS5, comecaS5, contrapesoS5, corredorDaCidade, correntesS5, guarnicaoS5, muralS5, pocoS5, vidaS5 } from './c6retratoArte';
import { diary, diaryStore } from '../../story/diary';
import { HER_PAGES } from '../../story/herpages';
import { C6_RETRATO } from '../../story/c6textos';
import type { Box, Ctx, Rect, Riscavel, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 61 + x e y = 68 + z (src/scene/planta_cap6.json). y 0 = o chão (-134).
const SALA = {
  "sala": "Retrato",
  "planta": {"nivel": -134, "largura": 14, "comprimento": 18, "teto": 10},
  "caixa": {"X0": -7, "X1": 7, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [61, 68], "entrada": {"parede": "O", "z": -4, "y": 1}, "saida": {"parede": "L", "z": -10, "y": 0}},
  "terraco": {"rect": [-7, -18, -4.8, 0], "y": 1, "degraus": {"z0": -12, "z1": -8, "n": 4, "piso": 0.36}},
  "mural": {"caixa": [-2.6, 0.7, -18, 4.6, 3.9, -17.9], "figuras": [[-1.5, 1.0], [-0.1, 1.55], [1.3, 1.45]], "glifo": [3.2, 2.2, 0.9]},
  "folha": {"id": "p45", "p": [1.0, -17.1]},
  "laminas": [
    {"id": "R1", "eixo": "z", "c": -2.6, "de": -2.9, "ate": 0.3, "alto": 2.3, "nivel": 1.5, "palavras": ["eu", "pequeno", "mem"]},
    {"id": "R2", "eixo": "z", "c": -5.0, "de": 2.6, "ate": 6.4, "alto": 10, "nivel": 2.0, "palavras": ["ele", "grande", "agora"]}
  ],
  "elevador": {"rect": [-16.5, -17.75, -13, -14.25], "baixo": 1, "alto": 36, "teto": 39, "parede": 0.3, "vao": [-16.95, -15.05], "h": 2.7, "vel": 2.6, "arma": 0.9, "abre": 5}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const TE = SALA.terraco;
const DG = TE.degraus;
const EL = SALA.elevador;
const [px0, pz0, px1, pz1] = EL.rect;
const W = EL.parede;
const DENTRO = [px0 + W, pz0 + W, px1 - W, pz1 - W];
const naLaje = (x: number, z: number, folga = 0) => x > DENTRO[0] + folga && x < DENTRO[2] - folga && z > DENTRO[1] + folga && z < DENTRO[3] - folga;

export function buildC6Retrato(ctx: Ctx): Room {
  comeca6();
  const kit = new Kit(TEMA6);
  const A = comecaS5(SALA);
  const M = { rocha: A.rocha };
  kit.slab = kit.stone = A.degrau;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // (o que segura, sem desenho: o desenho é da arte)
  const so = (rs: Rect[], x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
    boxes.push(caixa([x0, y0, z0, x1, y1, z1]));
    if (y0 < 1.8 && rs === rects) rs.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, A.chao, 2 * ST));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), M.rocha);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, M.rocha, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  // (o oeste: a entrada fica com a parede do sul até z -14,5; dali ao canto, a parede do elevador)
  const ZW = -14.5;
  const [va, vb] = EL.vao;
  solido(B, M.rocha, boxes, [], X0 - 0.45, 0, Z0, X0, TE.y, Z1);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: TE.y, h: H - TE.y, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, ZW, Z1) });
  solido(B, M.rocha, boxes, rects, X0 - 0.45, TE.y, Z0, X0, H, va);
  solido(B, M.rocha, boxes, rects, X0 - 0.45, TE.y, vb, X0, H, ZW);
  solido(B, M.rocha, boxes, [], X0 - 0.45, TE.y + EL.h, va, X0, H, vb);
  const comS6 = !!planPlace('Corrente de Ar'); // i18n-ok (chave da planta)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 0, connected: comS6, fria: true, wallMat: M.rocha, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });

  // ══ O TERRAÇO DO OESTE (-133): da entrada ao elevador, e os degraus para a sala ══
  const [tx0, tz0, tx1, tz1] = TE.rect;
  solido(B, A.chao, boxes, rects, tx0, 0, tz0, tx1, TE.y, tz1);
  for (let k = 1; k < DG.n; k++) solido(B, kit.slab, boxes, rects, tx1 + (k - 1) * DG.piso, 0, DG.z0, tx1 + k * DG.piso, TE.y - (k * TE.y) / DG.n, DG.z1);

  // ══ O MURAL ══ a mesma pessoa, pequena, grande e velha, e a palavra ao lado (o relevo: c6retratoMural.ts)
  const MU = SALA.mural;
  {
    const [x0, y0, z0, x1, y1, z1] = MU.caixa;
    so([], x0, y0, z0, x1, y1, z1);
    const ins = kit.inscribe({ words: C6_RETRATO.mural, x: MU.glifo[0], y: MU.glifo[1], z: z1 + 0.012, nx: 0, nz: 1, size: MU.glifo[2], age: 0.05, seed: 6750 });
    for (const q of ins.panels) emCinza(q.mat, 1.5);
  }

  // ══ O CORREDOR DE BAIXO E O POÇO DO ELEVADOR ══
  const [y0, y1, topo] = [EL.baixo, EL.alto, EL.teto];
  const fimC = X0 - 0.45;
  solido(B, A.piso, boxes, [], px1 - W, 0, va - 0.3, fimC + 0.05, y0, vb + 0.3);
  for (const [a, b] of [[va - 0.3, va], [vb, vb + 0.3]]) so(rects, px1, y0, a, fimC + 0.05, y0 + EL.h + 0.3, b);
  so([], px1, y0 + EL.h, va, fimC + 0.05, y0 + EL.h + 0.3, vb);
  const parede = (xa: number, xb: number, y: number) => {
    so(rects, xa, 0, pz0, xb, topo, va);
    so(rects, xa, 0, vb, xb, topo, pz1);
    so([], xa, 0, va, xb, y, vb);
    so([], xa, y + EL.h, va, xb, topo, vb);
  };
  parede(px1 - W, px1, y0);
  parede(px0, px0 + W, y1);
  so(rects, px0 + W, 0, pz0, px1 - W, topo, pz0 + W);
  so(rects, px0 + W, 0, pz1 - W, px1 - W, topo, pz1);
  so([], px0, topo, pz0, px1, topo + 0.3, pz1);
  so([], px0, 0, pz0, px1, 0.3, pz1);
  // (o que diz, dos dois lados, que ali é um elevador: correntes na vertical, na parede de frente para cada boca; a pedra clara do contrapeso, que do alto se vê parada em
  // cima e desce quando a laje sobe; e a luz. Tudo rente à parede, fora do caminho da laje)
  const cab = new THREE.Group();
  kit.group.add(cab);
  const [mx, mz] = [(px0 + px1) / 2, (pz0 + pz1) / 2];
  const solta = (g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.userData.noPlan = m.userData.noCollide = true;
    g.add(m);
    return m;
  };
  const mesa = solta(cab, new THREE.BoxGeometry(DENTRO[2] - DENTRO[0] - 0.06, 0.24, DENTRO[3] - DENTRO[1] - 0.06), A.laje, mx, -0.12, mz);
  kit.surfaces.push(mesa);
  cab.add(guarnicaoS5(A, SALA));
  const contra = contrapesoS5(A);
  contra.position.set(DENTRO[2] + 0.05, 0, mz);
  kit.group.add(contra);
  const corre = correntesS5(kit, A, SALA);
  // (o poço entra na caixa da sala: sem isto o motor não acha a sala com o jogador lá no alto, e a laje para no meio. Só conta uma malha com o meio até 14 m do chão)
  {
    const m = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0, 46, pz1 - pz0), M.rocha);
    m.position.set(mx, 14, mz);
    m.visible = false;
    m.userData.noCollide = m.userData.noShadow = true;
    kit.group.add(m);
  }
  const mesaBox: Box = { min: V(DENTRO[0], 0, DENTRO[1]), max: V(DENTRO[2], 0, DENTRO[3]) };

  // ══ A FOLHA ══
  const pg = HER_PAGES.find((p) => p.id === SALA.folha.id);
  let tomada = (diaryStore.get().pages ?? []).includes(SALA.folha.id);
  const folha = solta(kit.group, new THREE.BoxGeometry(0.19, 0.005, 0.26), new THREE.MeshLambertMaterial({ color: 0xb9b3a2 }), SALA.folha.p[0], 0.012, SALA.folha.p[1]);
  folha.rotation.y = 0.35;
  let pensou = ctx.flag('vida6');

  B.flush(kit);
  kit.bake();
  const laminas = (SALA.laminas as LaminaDef[]).map((l, i) => lamina(kit, l, 6760 + i * 10, undefined, A.U));
  caixaS5(kit, A, SALA);
  muralS5(kit, A, SALA);
  const alto = pocoS5(kit, A, SALA);
  if (comS6) kit.group.add(corredorDaPorta((u, h, l) => V(X1 + u, h, SALA.mundo.saida.z + l), A.pecas, 6790, 0.5, 3.2));
  vidaS5(kit, SALA);
  boxes.push(...laminas.map((l) => l.box), mesaBox);
  const daVisita = pelaPortaX(kit, { x: X1, z: SALA.mundo.saida.z, y: 0, dir: -1 }, (o) => o === cab || o === contra || o === alto || o === folha); // (vista da s6)
  const RISC: Riscavel[] = laminas.flatMap((l) => (l.risc ? [l.risc] : []));

  // ══ A LUZ ══
  // (a pedra tem a luz da escrita, que é conta: estas são só para as coisas, a mão e o dado)
  for (const [x, y, z, k] of [[2.2, 2.6, -15.8, 7], [-1.6, 3, -5, 5], [-10, 3, -16, 4]]) kit.light(x, y, z, 0xe6e4de, k).shadow = false;
  kit.light(px0 + W + 0.5, y1 + 2.2, mz, 0xffb070, 10).shadow = false; // (a luz do vão do alto: vê-se do corredor do cais)
  const cabLuz = kit.light(mx, y0 + 2, mz, 0xe6e4de, 4);
  cabLuz.shadow = false;

  // ══ O ELEVADOR ══
  let cabY = y0;
  let cabVai: 0 | 1 | -1 = 0;
  const soaElev = somDoElevador(ctx, V(mx, 0, mz), y0, y1); // (docs/cap6/som.md)
  let cabArma = 0; // (há quanto tempo ele está em cima, com a laje parada; negativo = tem de sair antes)
  let levou = false; // (saiu com ele em cima? quem pisa nela no último instante, quando ela vem buscar, não tem de sair e voltar)
  let acordou = false;
  const poeCab = () => {
    cab.position.y = cabY;
    contra.position.y = y0 + y1 + 1.4 - cabY;
    mesaBox.min.y = cabY - 0.24;
    mesaBox.max.y = cabY;
    corre(cabY, contra.position.y);
    cabLuz.pos.y = cabY + 2;
  };
  poeCab();
  const sino4 = sinoChama(ctx, 4, V(px0 - 14, y1 + 2, mz), 0.8, true); // (docs/cap6/historia4.md: de longe, do lado da cidade; uma vez por visita ao jogo, até ele a ouvir)
  const sino5 = sinoChama(ctx, 5, V(px0 - 14, y1 + 2, mz), 0.8, true); // (docs/cap6/historia5.md §11: quem viu a 4ª já com a s6 resolvida ouve a 5ª ao sair da cidade)
  const naBocaDoAlto = () => ctx.flag('cidade6') && ctx.player.pos.x < px0 + W + 0.35 && ctx.player.pos.y > y1 - 3;
  const elevador = (dt: number) => {
    const q = ctx.player.pos;
    const pes = ctx.feetY();
    const aqui = ctx.here() && !ctx.paused();
    const em = aqui && naLaje(q.x, q.z, 0.28) && Math.abs(pes - cabY) < 0.5; // (0,28 e não 0,3: encostado à parede do fundo ele fica a 0,3 certos, e a laje não subia, §341)
    if (!cabVai) {
      if (aqui && !em) cabArma = 0; // (na pausa não: ao voltar dela, em cima da laje parada, ela descia sozinha)
      else if (cabArma >= 0 && (cabArma += dt) > EL.arma) cabVai = cabY < y1 - 0.01 ? 1 : -1;
      // (vem buscar quem espera no outro andar, à boca do poço)
      if (!cabVai && aqui && !naLaje(q.x, q.z) && q.x < X0 - 1.5 && Math.abs(pes - cabY) > 2 && (Math.abs(q.x - px0) < 3 || Math.abs(q.x - px1) < 3)) cabVai = pes > (y0 + y1) / 2 ? 1 : -1;
      levou = em;
      return;
    }
    const falta = cabVai > 0 ? y1 - cabY : cabY - y0;
    const feito = cabVai > 0 ? cabY - y0 : y1 - cabY;
    const antes = cabY;
    cabY = THREE.MathUtils.clamp(cabY + cabVai * dt * Math.max(0.25, EL.vel * Math.min(1, (feito + 0.12) / 1.2, (falta + 0.05) / 1.2)), y0, y1);
    // (a 1ª subida: lá em cima, a laje do corredor sai do caminho antes de ele chegar; e fica aberta para sempre)
    if (cabVai > 0 && em && antes < y1 - EL.abre && cabY >= y1 - EL.abre && !ctx.flag('cidade6')) {
      ctx.milestone('cidade6');
      ctx.sfx('cap6', 'elevAbre', V(px0 - 3, y1, mz));
    }
    if (falta < 0.004 || cabY === y0 || cabY === y1) {
      cabY = cabVai > 0 ? y1 : y0;
      cabVai = 0;
      cabArma = levou ? -1 : 0;
    }
  };

  const groundY = (x: number, z: number, feet = 0) => {
    // (o jogo salvo no meio da viagem: antes do 1º quadro da sala, a laje vai para a altura dos pés que o salvo traz)
    if (!acordou && feet > y0 + 0.3 && naLaje(x, z)) {
      cabY = Math.min(y1, feet);
      cabArma = cabY > y1 - 0.01 ? -1 : 0; // (quem carrega o jogo lá no alto espera como quem acabou de subir: ela não desce sozinha)
      poeCab();
    }
    if (x < X0) return naLaje(x, z) ? cabY : x < px0 + W || feet > (y0 + y1) / 2 ? y1 : y0;
    if (x <= tx1) return TE.y;
    if (z > DG.z0 && z < DG.z1 && x < tx1 + (DG.n - 1) * DG.piso) return TE.y - ((Math.floor((x - tx1) / DG.piso) + 1) * TE.y) / DG.n;
    return 0;
  };
  const pensa = () => {
    if (pensou || !tomada || !ctx.here() || ctx.paused() || diaryStore.get().newPage === SALA.folha.id) return; // (só depois de a folha ter sido lida, e o caderno fechado)
    pensou = true;
    ctx.milestone('vida6');
    ctx.say([{ who: 'thought', text: C6_RETRATO.pergunta }], { block: false });
  };
  const estado = () => ({ cabine: +cabY.toFixed(2), vai: cabVai, tomada, pensou });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c6retrato = () => ({ ...estado(), cidade: ctx.flag('cidade6'), lendo: ctx.paused(), SALA });
  door.setOpen(1);

  return {
    chapter: 6,
    name: 'Retrato', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: C6_RETRATO.legenda,
    theme: TEMA6,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    fora: (x, z) => x < X0 - 0.5 && z > EL.rect[3] + 1, // (o poço do elevador alarga a planta para o oeste, por cima da sala de antes: ali já é A Mais Nova)
    entranceY: TE.y,
    exit: door.exit,
    entry: entrance.entry,
    faixaY: { min: -1.5 },
    mapRects: [[X0, Z0, X1, Z1], [px0, pz0, px1, pz1]],
    links: CAP5 ? [{ id: 'cidade6', at: { x: px0, z: mz, dx: -1, dz: 0 }, y: y1, own: true, quando: naBocaDoAlto, dress: corredorDaCidade() }] : undefined, // (o corredor de cima, até o do cais)
    vistaSeguinte: () => !DA_COMPRIDA.tapa() && noQuadro(ctx, [[X1, SALA.mundo.saida.z - 1], [X1, SALA.mundo.saida.z + 1]]),
    dressCorridor: corredor6(),
    start: V(X0 + 0.9, TE.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2, // (de frente para o leste)
    fog: { color: '#0a0a0c', near: 18, far: 42 },
    ambient: { color: 0x9a9aa2, intensity: 1.7 },
    boxes: [...boxes, ...kit.boxes],
    ambience: arDoRetrato(ctx, V(mx, 0, mz), y0, y1, { x: X1, z: SALA.mundo.saida.z }), // (docs/cap6/som.md)
    surfaceAt: () => 'stone',
    eco: true,
    nao: true,
    riscaveis: () => RISC,
    autoAim: { raio: 9, chega: (_p, face) => face === 6 },
    interactables: [
      {
        pos: V(SALA.folha.p[0], 0.3, SALA.folha.p[1]),
        r: 1.7,
        label: T('Pegar a folha', 'Take the page', 'Tomar la hoja'),
        enabled: () => folha.visible && !tomada,
        use() {
          tomada = true;
          folha.visible = false;
          diary.addPage(SALA.folha.id);
          ctx.sfx('gem');
        },
      },
    ],
    rects: () => {
      const out: Rect[] = [...rects, ...laminas.flatMap((l) => l.rects()), ...kit.rects, ...door.rects(true), ...entrance.rects()];
      // (a laje longe do andar: o vão dele não se passa, nem de dentro, no meio do caminho)
      if (cabY > y0 + 0.15) out.push([px1 - W, va, px1 + 0.1, vb, topo, -1]);
      if (cabY < y1 - 0.15) out.push([px0 - 0.1, va, px0 + W, vb, topo, -1]);
      return out;
    },
    clampDie(p, v, k, R) {
      const bb = (axis: 'x' | 'y' | 'z', at: number, sgn: 1 | -1) => {
        p[axis] = at;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * k;
      };
      if (p.x < X0 - 0.5) return; // (na passagem e no poço, as caixas seguram)
      const noVao = p.y > TE.y - 0.1 && p.y < TE.y + EL.h - R && p.z > va + R && p.z < vb - R;
      if (p.x < X0 + R && !noVao) bb('x', X0 + R, 1);
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => {
      const y = groundY(x, z, ctx.feetY());
      return x < X0 && naLaje(x, z) ? cabY : y;
    },
    holdsDie: () => false,
    update(dt, t) {
      acordou = true;
      kit.tick(dt, t);
      for (const l of laminas) l.anda(dt);
      elevador(dt);
      soaElev(dt, cabY, cabVai);
      poeCab();
      A.anda(kit, cabY);
      daVisita(ctx.aim().o, ctx.here() || ctx.player.pos.x < X1);
      alto.visible = ctx.player.pos.x < px1 + 2.3; // (só se desenha de quem está ao pé do poço, nele ou na cidade)
      folha.visible = !!pg && pg.body.length > 0 && !tomada;
      pensa();
      if (ctx.feetY() > y1 - 0.3 && ctx.player.pos.x > px0 - 3 && ctx.player.pos.x < px1) (sino4(dt), sino5(dt));
    },
    reset() {
      ctx.eco.clear();
      ctx.nao.limpar();
    },
    estado,
    isSolved: () => true, // (nada a resolver: a saída está aberta desde o começo)
    skip() {},
    dispose() {},
  };
}
