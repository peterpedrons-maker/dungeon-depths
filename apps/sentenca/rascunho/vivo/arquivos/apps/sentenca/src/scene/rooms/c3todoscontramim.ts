// CAPÍTULO 3 · SALA 17 · TODOS CONTRA MIM (docs/cap3/planta.md §4; DESIGN.md §217; PUZZLES.md Sala 61; `tools/verify_c3_todoscontramim.mjs`). O FIM
// DO CAPÍTULO 3: a porta-puzzle e o tribunal dos ecos (docs/IDEIAS_PUZZLES.md, ideias 18 e 19), com o Fogo, o Peso, o Eco e o giz; depois, o ALTAR
// DA TROCA (a face 4) e a linha 3 da acusação. Só com ?cap3=1; link de teste `?cap3=1&ir=todoscontramim`.
// O LUGAR: o tribunal do fundo, embaixo da Varanda. SETE TESTEMUNHAS (ecos mudos) sentadas em cadeiras de pedra que GIRAM sobre um disco; cada uma
// olha (e aponta) para uma coisa: um braseiro ou outra testemunha (um fio de pontos sai dos olhos dela até o que ela olha). Ao lado de cada cadeira,
// uma PLACA: com o Peso nela (o dado ou o eco dele), a cadeira gira e a testemunha passa a olhar outra coisa. TRÊS BRASEIROS de vigília (arde
// enquanto o dado de Fogo, ou o eco dele, está na cesta), com o nome talhado num marco baixo: QUATRO, DOIS e CINCO. Na parede oeste, ao sul da porta,
// a frase da porta: «TODOS VER VOCÊ ACENDER BRASEIRO ▢» (a última casa é de pontos: o giz escreve o nome do braseiro).
//  - AS TESTEMUNHAS SÓ REAGEM AO QUE VEEM ACONTECER: quando o que uma testemunha olha PEGA FOGO (o dado entra na cesta de um braseiro apagado), ela
//    VIU: ergue uma chama de pontos e fica com ela erguida. Quando a testemunha que ela olha ERGUE a chama, ela REPETE (o boato): ergue também. O que
//    já está aceso, ou já erguido, ela não vê acontecer (virar a cadeira para um fogo que já arde não faz nada). O eco nascendo não acende nada (§192).
//  - O JULGAMENTO: «Tentar abrir» a porta. A Casa lê a casa da frase e as sete testemunhas: abre se TODAS VIRAM o braseiro que a casa nomeia pegar
//    fogo (nenhuma só repetiu, nenhuma viu outro); se não, recusa (o escuro; as chamas apagam, as cadeiras voltam, o giz da casa sai).
//  - ACEITO: a porta NÃO abre; as sete se viram para o jogador e apontam (todos contra mim), e o altar racha (o ritual do altar do Eco, `c2altareco.ts`,
//    agora com a Troca: a linha 3 a giz no tampo, «VOCÊ ACENDER DE NOVO BOATO»; o EM VEZ DE no fundo do nicho; e, na parede em cima do altar, os pares
//    CONFIRMADO · VERDADE e BOATO · MENTIRA, o achado de MENTIRA, HISTORIA.md F3). O dado volta com a face 4 e diz «PORTA»: a porta abre; dali, o fecho
//    do capítulo 3 (o cartão «TRÊS · As Testemunhas» com a linha 3, por cima da imagem, e a tela de fim: o capítulo 4 ainda não existe).
// A SOLUÇÃO (PUZZLES.md Sala 61): o nome QUATRO na casa; cinco acendimentos do braseiro QUATRO, cada um com o ECO segurando uma placa (o dado é quem
// acende): C, F, B, A, G (as letras do bloco SALA). Entre um e outro o dado sai do braseiro (ele apaga) e o eco passa para a placa seguinte.
// A ARTE é básica e legível (o `cenografo` faz a fina): as cadeiras, os discos, as placas e as barras de ferro, os fios do olhar, as chamas de pontos.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert } from '../kit';
import { argolaNaPorta } from '../argola';
import { floorPlane, ST, stoneBox } from '../arch';
import { Batch } from '../peso';
import { makePlate } from '../pesoFisica';
import { ecoJoints, lerpPose, makeEco, type Eco, type EcoPose } from '../ecos';
import { lerPontos } from '../gizPontos';
import { WORDS } from '../../story/lexicon';
import { CAP4, planDoors } from '../plan';
import { c3Mats, vigilBrazier, type Vigil } from './c3kit';
import { casaPontosTexture, gizPoTexture, gotas, gotasBatem, lanterna } from './c3miudos';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import { makeAltarEco } from './c2altareco';
import { propsTribunal } from './cap4Props';
import { RAROS_TRIBUNAL } from '../sonsObjetos';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para a direita de quem entra (o LESTE do mundo), z +2 na parede da entrada (o sul) e -23 na do fundo (o norte); y 0 = o chão
// (-44 no mundo). A porta fica na parede da ESQUERDA (o oeste), em z = `porta`.
// `testemunhas`: onde fica a cadeira (o meio do disco), o que ela olha com a cadeira parada (`olha`) e com a placa pesada (`virada`): a letra de uma
// testemunha ou de um braseiro; `placa`: o meio da placa dela. `braseiros`: o meio, e o NOME talhado no marco (o id do número). `certo`: o braseiro
// que a porta pede (o verificador PROVA que é o único). `frase`: as palavras da frase da porta, na parede oeste, da primeira (em z0) para o norte
// (null = a casa de pontos). `olho`/`brasa`: a altura dos olhos de quem está sentada e a da cesta (onde o fio do olhar chega). `reage`/`boato`: os
// segundos até a chama subir (quem viu; e cada passo do boato: só a imagem, a conta é feita na hora, §217).
const SALA = {
  "caixa": { "X0": -7, "X1": 7, "Z0": -23, "Z1": 2, "H": 9.5, "entrada": 1, "porta": -17 },
  "testemunhas": [
    { "id": "A", "x": 1.15, "z": -11.1, "olha": "G", "virada": "X", "placa": [2.2, -10.35] },
    { "id": "B", "x": 3.65, "z": -11.9, "olha": "A", "virada": "X", "placa": [4.35, -12.95] },
    { "id": "C", "x": 2.5, "z": -15.9, "olha": "D", "virada": "X", "placa": [3.55, -16.65] },
    { "id": "D", "x": -1.9, "z": -8.4, "olha": "X", "virada": "E", "placa": [-3.2, -8.6] },
    { "id": "E", "x": 0.4, "z": -7.05, "olha": "X", "virada": "Y", "placa": [1.7, -7.05] },
    { "id": "F", "x": 0.2, "z": -17.1, "olha": "B", "virada": "X", "placa": [1.3, -17.8] },
    { "id": "G", "x": -3.2, "z": -11.6, "olha": "Z", "virada": "X", "placa": [-4.3, -11.0] }
  ],
  "braseiros": [
    { "id": "X", "x": -2.05, "z": -15.7, "nome": "n4", "marco": [0, 0.85] },
    { "id": "Y", "x": 0.75, "z": -3.1, "nome": "n2", "marco": [0, 0.85] },
    { "id": "Z", "x": 3.0, "z": -7.8, "nome": "n5", "marco": [0, 0.85] }
  ],
  "certo": "X",
  "frase": { "palavras": ["todos", "ver", "voce", "acender", "brasa", null], "z0": -10.9, "passo": 0.64, "y": 1.5 },
  "casa": { "F": 0.25, "S": 0.15 },
  "altar": { "z": -20.6, "w": 1.6, "d": 0.95, "h": 0.95 },
  "disco": 0.6,
  "placa": 0.42,
  "olho": 1.18,
  "brasa": 1.2,
  "giro": 1.5,
  "reage": 0.55,
  "boato": 0.85
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const PORTA = SALA.caixa.porta;
const CF = SALA.casa.F;
const CS = SALA.casa.S;
type Id = string;
type Causa = null | 'boato' | string; // null = calada; o id de um braseiro = VIU ele pegar fogo; 'boato' = repetiu
const W = SALA.testemunhas;
const BR = SALA.braseiros;
const isBrasa = (id: Id) => BR.some((b) => b.id === id);

// AS POSES (sentada, de frente para o que olha): olhando e apontando; com a chama erguida; e, no fim, virada para o jogador, apontando para ele
const sentada = { sit: 1, seat: 0.5 };
const POSE = {
  olha: { ...sentada, lean: 0.22, head: -0.02, armR: [1.42, 0.04, 0.05], armL: [0.45, 0.05, 0.85] } as EcoPose,
  ergue: { ...sentada, lean: 0.05, head: -0.06, armR: [2.75, 0.12, 0.12], armL: [0.45, 0.05, 0.85] } as EcoPose,
  aponta: { ...sentada, lean: 0.18, head: -0.04, armR: [2.75, 0.12, 0.12], armL: [1.45, -0.04, 0.04] } as EcoPose,
};
// (a cabeça e a mão direita, no corpo dela: o fio do olhar sai da cabeça; a chama fica em cima da mão erguida)
const HEAD = ecoJoints(POSE.olha)[3];
const HAND = ecoJoints(POSE.ergue)[6];

export function buildC3TodosContraMim(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const upd: ((dt: number, t: number) => void)[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Todos Contra Mim'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'L' as const, at: PORTA } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };
  const lex = WORDS as unknown as { id: string; g?: { F?: string; s?: number; p: number[]; ring?: number[]; l?: [number, number][] } }[];

  // ══ O CHÃO, O TETO E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  // A ROCHA EM CIMA DA OBRA (cenógrafo, 15/12; DESIGN.md §217): a cantaria vai até a cornija (5,2 m); dali para cima a sala é a ROCHA que a obra
  // não venceu, saindo da parede para dentro conforme sobe, e o teto é a rocha bruta, mais baixa junto das paredes compridas (a abóbada que a
  // pedra fez sozinha). No canto nordeste ela desceu e empurrou a cornija para o chão (a pedra caída e o entulho, mais abaixo). Tudo acima de
  // quem anda (5,3 m ou mais) e um desenho só.
  const CORN = 5.31; // (o alto da cornija)
  // (a rocha desta sala, um tom acima da do capítulo: a textura é quase preta e aqui a luz chega de baixo, raspando; sem isso ela some no teto)
  const rocha = M.rock.clone();
  rocha.color.setScalar(1.55);
  {
    const gs: THREE.BufferGeometry[] = [];
    const lv = H - CORN + 0.5;
    // (o pé preso atrás do lábio da cornija; a barriga cresce subindo: a rocha avança uns 0,5 m sobre a sala lá em cima)
    const pin = (_s: number, t: number) => Math.min(1, 0.12 + t / 1.4);
    const barriga = (f: number) => (s: number, t: number) => Math.min(1, t / 2.6) * (0.28 + 0.2 * Math.sin(s * 0.55 + f)) + 0.04;
    gs.push(rockSheet({ origin: V(X1 - 0.1, CORN, Z0 - 0.4), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 0.8, lv, amp: 0.3, freq: 0.55, seed: 1781, cell: 0.7, pin, bulge: barriga(0.4) }));
    gs.push(rockSheet({ origin: V(X0 + 0.1, CORN, Z0 - 0.4), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 0.8, lv, amp: 0.3, freq: 0.55, seed: 1782, cell: 0.7, flip: true, pin, bulge: barriga(2.1) }));
    gs.push(rockSheet({ origin: V(X0 - 0.4, CORN, Z0 + 0.1), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0 + 0.8, lv, amp: 0.3, freq: 0.55, seed: 1783, cell: 0.7, pin, bulge: barriga(1.3) }));
    gs.push(rockSheet({ origin: V(X0 - 0.4, CORN, Z1 - 0.1), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0 + 0.8, lv, amp: 0.3, freq: 0.55, seed: 1784, cell: 0.7, flip: true, pin, bulge: barriga(3.0) }));
    // o teto: a face para baixo; 1,3 m mais baixo junto das paredes compridas, alto no meio (e um pouco mais alto em cima das cadeiras)
    const LU = X1 - X0 + 1.0;
    gs.push(
      rockSheet({
        origin: V(X0 - 0.5, H + 0.2, Z0 - 0.5),
        u: V(1, 0, 0),
        v: V(0, 0, 1),
        lu: LU,
        lv: Z1 - Z0 + 1.0,
        amp: 0.45,
        freq: 0.42,
        seed: 1785,
        cell: 0.85,
        bulge: (s, t) => {
          const d = Math.min(s, LU - s);
          return 1.5 * Math.pow(1 - Math.min(1, d / 4.6), 1.7) + 0.25 * Math.sin(t * 0.4 + s * 0.2) + 0.2;
        },
      }),
    );
    // (sem `noCollide`: está tudo acima de quem anda; o dado bate no teto de `clampDie`)
    kit.add(mergeInto(gs, rocha), false);
  }
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  // (a porta leva ao capítulo 4, que ainda não existe: o corredor curto atrás dela acaba na luz, como a porta do fim do capítulo 2 antes do 3; §217)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: false, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)
  solid(X1, 0, Z0 - 0.45, X1 + 0.45, H, Z1); // a direita (o leste)
  solid(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // a do fundo (o norte)
  // a cornija das quatro paredes (a obra; dali para cima, a rocha: o cenógrafo veste)
  for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0 + 0.24], [X0, Z1 - 0.24, X1, Z1], [X0, Z0, X0 + 0.24, Z1], [X1 - 0.24, Z0, X1, Z1]] as const)
    B.stone(x1 - x0, 0.22, z1 - z0, M.dressed, (x0 + x1) / 2, 5.2, (z0 + z1) / 2);
  // o rodapé das paredes compridas (menos no vão da porta)
  solid(X1 - 0.12, 0, Z0, X1, 0.22, Z1, M.dressed);
  for (const [z0, z1] of [[Z0, PORTA - 1.4], [PORTA + 1.4, Z1]] as const) solid(X0, 0, z0, X0 + 0.12, 0.22, z1, M.dressed);

  // ══ A FRASE DA PORTA, na parede oeste, ao sul da porta (de quem olha a parede, da esquerda para a direita = do sul para o norte) ══
  const FR = SALA.frase;
  const casaMat = lambert(casaPontosTexture(CF, CS), 0xffffff);
  let casa: { mesh: THREE.Mesh; c: THREE.Vector3; n: THREE.Vector3 } | null = null;
  const frasePaineis: ReturnType<Kit['inscribe']>[] = [];
  FR.palavras.forEach((w, i) => {
    const z = FR.z0 - i * FR.passo;
    if (w) frasePaineis.push(kit.inscribe({ words: [w], x: X0 + 0.012, y: FR.y, z, nx: 1, nz: 0, size: 0.4, age: 0.22, seed: 1701 + i }));
    else {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2 * CF + 0.06, 2 * CF + 0.06), casaMat);
      mesh.position.set(X0 + 0.006, FR.y, z);
      kit.add(mesh); // (é superfície: o giz risca nela)
      casa = { mesh, c: V(X0 + 0.021, FR.y, z), n: V(1, 0, 0) };
    }
  });
  {
    // a faixa lavrada da frase (em cima e embaixo), as pontas e o peitoril com o pó de giz embaixo da casa
    const za = FR.z0 + 0.42;
    const zb = FR.z0 - (FR.palavras.length - 1) * FR.passo - 0.42;
    for (const dy of [-0.4, 0.4]) B.stone(0.1, 0.09, za - zb, M.dressed, X0 + 0.05, FR.y + dy, (za + zb) / 2);
    for (const z of [za + 0.05, zb - 0.05]) B.stone(0.1, 0.89, 0.1, M.dressed, X0 + 0.05, FR.y, z);
    const zc = FR.z0 - (FR.palavras.length - 1) * FR.passo;
    B.stone(0.14, 0.05, 2 * CF + 0.24, M.dressed, X0 + 0.07, FR.y - CF - 0.055, zc);
    boxes.push({ min: V(X0, FR.y - CF - 0.08, zc - CF - 0.12), max: V(X0 + 0.14, FR.y - CF - 0.03, zc + CF + 0.12) });
    kit.decal(0.1, 2 * CF, 'c3gizpo', gizPoTexture, X0 + 0.07, FR.y - CF - 0.028, zc, -Math.PI / 2, 0, Math.PI / 2);
  }
  const leCasa = (): string | null => {
    const c = casa;
    if (!c) return null;
    const dots = ctx.chalk.dotsOn(c.mesh).filter((d) => d.nx * c.n.x + d.nz * c.n.z > 0.7);
    if (!dots.length) return null;
    const pts = dots.map((d) => [(d.x - c.c.x) * c.n.z - (d.z - c.c.z) * c.n.x, d.y - c.c.y] as [number, number]);
    return lerPontos(pts, CS, CF, lex).id;
  };

  // ══ OS BRASEIROS (de vigília) e os marcos com o nome ══
  const vig: Record<Id, Vigil> = {};
  const fedAntes: Record<Id, boolean> = {};
  for (const b of BR) {
    const v = vigilBrazier(kit, ctx, b.x, b.z, { poolR: 1.8, lightK: 0.85 });
    vig[b.id] = v;
    fedAntes[b.id] = false;
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
    // o MARCO: uma pedra baixa ao sul do braseiro, com o nome talhado nas duas faces (de quem vem da entrada e de quem está no fundo)
    const mx = b.x + b.marco[0];
    const mz = b.z + b.marco[1];
    solid(mx - 0.2, 0, mz - 0.07, mx + 0.2, 0.5, mz + 0.07, M.dressed);
    for (const s of [1, -1]) kit.inscribe({ words: [b.nome], x: mx, y: 0.3, z: mz + s * 0.072, nx: 0, nz: s, size: 0.26, frame: true, age: 0.25, seed: 1731 + BR.indexOf(b) * 2 + (s > 0 ? 0 : 1) });
  }

  // ══ AS TESTEMUNHAS: o disco que gira, a cadeira, o eco mudo, a placa e a barra que liga a placa ao disco ══
  const ptOf = (id: Id): THREE.Vector3 => {
    const b = BR.find((q) => q.id === id);
    if (b) return V(b.x, SALA.brasa, b.z);
    return tes[W.findIndex((q) => q.id === id)].head;
  };
  const yawTo = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);
  interface Testemunha {
    id: Id;
    x: number;
    z: number;
    olha: Id;
    virada: Id;
    g: THREE.Group;
    eco: Eco;
    keys: [number, EcoPose][];
    flame: THREE.Points;
    plate: ReturnType<typeof makePlate>;
    a0: number; // o giro parada (olhando `olha`)
    a1: number; // o giro com a placa pesada (olhando `virada`)
    a: number; // o giro de agora
    causa: Causa;
    sobe: number; // quando a chama sobe (s do relógio da sala; Infinity = não)
    up: number; // 0..1: a pose da chama erguida
    head: THREE.Vector3; // a cabeça agora (local da sala)
    mov: boolean; // (o som) a cadeira está girando para `goalSom`
    goalSom: number;
    virou: boolean; // (o som) no aceite, já chegou virada para o jogador (o baque de parar uma vez só)
  }
  const tes: Testemunha[] = [];
  const discoM = lambert(null, 0x5a5e6a);
  const ferroM = M.iron;
  // (cenógrafo, 15/12) a chama de pontos: somada (o escuro em volta não suja), a cor por ponto (o pé morno, a ponta palha e mais fraca: a chama
  // que ela VIU, na cor do eco; nunca o dourado da escrita acesa)
  const flameMat = new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
  const NFL = 34;
  const FH = 0.44; // (a altura da chama: lê de longe como uma língua de fogo em cima da mão)
  W.forEach((w, j) => {
    const R = SALA.disco;
    // o aro parado no chão (a pedra em volta do disco) e o disco, que gira com a cadeira
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.12, R + 0.14, 0.06, 20), M.dressed);
    aro.position.set(w.x, 0.03, w.z);
    B.add(aro);
    const g = new THREE.Group();
    g.position.set(w.x, 0, w.z);
    kit.group.add(g);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.1, 20), discoM);
    disco.position.y = 0.06;
    g.add(disco);
    // a cadeira de pedra (o assento e o encosto), de frente para +z dentro do grupo
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.4, 0.5), M.dressed);
    seat.position.set(0, 0.31, -0.05);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.75, 0.1), M.dressed);
    back.position.set(0, 0.86, -0.27);
    g.add(back);
    // (a seta talhada no disco, na frente da cadeira: para onde ela está virada, mesmo de longe)
    const seta = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.3), ferroM);
    seta.position.set(0, 0.116, 0.42);
    g.add(seta);
    // a colisão: a caixa do disco (parada; a cadeira gira dentro dela)
    boxes.push({ min: V(w.x - 0.5, 0, w.z - 0.5), max: V(w.x + 0.5, 1.25, w.z + 0.5) });
    rects.push([w.x - 0.5, w.z - 0.5, w.x + 0.5, w.z + 0.5, 1.25]);
    kit.contact(w.x, w.z, 1.6, 1.6);
    // o eco mudo, sentado
    const keys: [number, EcoPose][] = [[0, POSE.olha]];
    const eco = makeEco({ x: 0, y: 0.06, z: -0.02, yaw: 0, period: 8, keys, n: 380, seed: 171 + j * 13, limbs: 3 });
    g.add(eco.points);
    // a chama de pontos em cima da mão erguida (só aparece quando ela ergue)
    const fp = new Float32Array(NFL * 3);
    const fgeo = new THREE.BufferGeometry();
    fgeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    fgeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NFL * 3), 3));
    const flame = new THREE.Points(fgeo, flameMat);
    flame.position.set(HAND.x, HAND.y + 0.06 + 0.06, HAND.z - 0.02);
    flame.visible = false;
    flame.frustumCulled = false;
    flame.userData.noCollide = true;
    flame.userData.noPlan = true;
    g.add(flame);
    // a placa e a barra de ferro (no chão) da placa até o aro
    const plate = makePlate(kit, ctx, { x: w.placa[0], z: w.placa[1], half: SALA.placa, batch: B });
    boxes.push(...plate.boxes);
    {
      const dx = w.x - w.placa[0];
      const dz = w.z - w.placa[1];
      const L = Math.hypot(dx, dz) - SALA.placa - R - 0.14;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, Math.max(0.05, L)), ferroM);
      const k = (SALA.placa + 0.04 + L / 2) / Math.hypot(dx, dz);
      bar.position.set(w.placa[0] + dx * k, 0.015, w.placa[1] + dz * k);
      bar.rotation.y = Math.atan2(dx, dz);
      bar.userData.noCollide = true;
      B.add(bar);
    }
    tes.push({ id: w.id, x: w.x, z: w.z, olha: w.olha, virada: w.virada, g, eco, keys, flame, plate, a0: 0, a1: 0, a: 0, causa: null, sobe: Infinity, up: 0, head: V(w.x, SALA.olho, w.z), mov: false, goalSom: 0, virou: false });
  });
  // os giros (depois que todas existem: o alvo pode ser outra testemunha)
  const headAt = (t: Testemunha, a: number, out: THREE.Vector3) => out.set(t.x + Math.sin(a) * HEAD.z + Math.cos(a) * HEAD.x, HEAD.y + 0.06, t.z + Math.cos(a) * HEAD.z - Math.sin(a) * HEAD.x);
  for (const t of tes) headAt(t, 0, t.head);
  for (const t of tes) {
    const p0 = ptOf(t.olha);
    const p1 = ptOf(t.virada);
    t.a0 = yawTo(t.x, t.z, p0.x, p0.z);
    t.a1 = yawTo(t.x, t.z, p1.x, p1.z);
    t.a = t.a0;
    t.g.rotation.y = t.a;
  }
  for (const t of tes) headAt(t, t.a, t.head);

  // O FIO DO OLHAR: de cada testemunha, uns pontos que correm dos olhos dela até o que ela olha (só com a cadeira parada)
  // (cenógrafo, 15/12) um ponto a cada ~20 cm (de longe o fio lê como LINHA, não como poeira) e um pulso que corre dos olhos para o alvo: o ponto
  // mais claro na frente, o rastro se apagando para trás (quem olha QUEM se lê pelo sentido). Somado: no escuro não suja, na luz quase some.
  const NF = 48;
  const FIO_PASSO = 0.2;
  const FIO_ONDA = 1.5; // (de quantos em quantos metros vem um pulso)
  const fioPos = new Float32Array(tes.length * NF * 3);
  const fioCor = new Float32Array(tes.length * NF * 3);
  const fioGeo = new THREE.BufferGeometry();
  fioGeo.setAttribute('position', new THREE.BufferAttribute(fioPos, 3));
  fioGeo.setAttribute('color', new THREE.BufferAttribute(fioCor, 3));
  const fio = new THREE.Points(fioGeo, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
  fio.frustumCulled = false;
  fio.userData.noCollide = true;
  fio.userData.noPlan = true;
  kit.group.add(fio);

  // ══ O ALTAR DA TROCA (na parede oeste, ao norte da porta): o mesmo ritual do altar do Eco ══
  const AL = SALA.altar;
  const altar = makeAltarEco(kit, ctx, {
    x0: X0,
    z: AL.z,
    w: AL.w,
    d: AL.d,
    h: AL.h,
    mat: M.dressed,
    plate: V(X0 + 0.3, 1.3, PORTA),
    linha: ['voce', 'acender', 'denovo', 'boato'],
    glifo: 'trocar',
    flag: 'troca',
    face: 4,
    // (narrador, §217) ao ler a linha 3, uma vez, sem travar (o lugar do «Que crime?» da linha 2): uma afirmação, não pergunta. Lê o DE NOVO sem
    // traduzir; a leitura dele erra (a «primeira vez» foi o capítulo 1, à vista: ninguém acendeu a Casa antes do boato, HISTORIA.md B9). Força 0
    pensa: T('Nem lembro da primeira vez.', "I don't even remember the first time.", 'Ni me acuerdo de la primera vez.'),
    depois: 'porta',
    seed: 300,
  });
  altar.begin(false);
  altar.onPlateDone(() => eK > 0.9); // (o dado para de olhar para a porta quando ela abriu)
  boxes.push(...altar.boxes);
  rects.push(...altar.rects);
  // OS PARES, na parede em cima do altar (o achado de MENTIRA, HISTORIA.md F3): «CONFIRMADO VERDADE» e «BOATO MENTIRA», a moldura ⊓ em volta da
  // marca. Escondidos até a pedra abrir (nunca se misturam com o puzzle)
  const pares = [
    kit.inscribe({ words: ['conf', 'verdade'], x: X0 + 0.012, y: 1.95, z: AL.z, nx: 1, nz: 0, size: 0.26, age: 0.15, seed: 1761, hidden: true }),
    kit.inscribe({ words: ['boato', 'mentira'], x: X0 + 0.012, y: 1.55, z: AL.z, nx: 1, nz: 0, size: 0.26, age: 0.15, seed: 1763, hidden: true }),
  ];
  const mostraPares = (on: boolean) => {
    for (const p of pares) {
      if (on) p.reveal();
      else {
        p.hidden = true;
        p.panels.forEach((_, i) => p.setReveal(i, 0));
      }
    }
  };

  // ══ A LUZ: lanternas frias nas paredes compridas, longe das cadeiras (o quente é dos braseiros) ══
  for (const [x, z, nx] of [[X1 - 0.05, -4.5, -1], [X1 - 0.05, -14.5, -1], [X0 + 0.05, -6.5, 1]] as const) lanterna(kit, B, M.iron, x - nx * 0.35, 3.1, z, { arm: { nx, nz: 0, len: 0.35 }, color: 0x9fb2d6, k: 7, range: 7 });
  {
    // (o gasto do chão: o caminho de quem entrou e foi até a porta; o tom frio da pedra pisada, não o marrom das salas de tocha)
    const n0 = kit.group.children.length;
    kit.wear([[en.at, Z1], [0.5, -2], [0, -9], [-1, -14], [-4.5, PORTA]], 1.0);
    const wm = (kit.group.children[n0] as THREE.Mesh | undefined)?.material as THREE.MeshBasicMaterial | undefined;
    wm?.color.set(0x23262c);
  }

  // ══ O TRIBUNAL (cenógrafo, 15/12; DESIGN.md §217) ══
  // Para que servia: a Casa julgava aqui. As testemunhas no meio; contra a parede do fundo, no estrado, a CADEIRA DO JUIZ, vazia (só a lanterna
  // em cima dela, como quem espera); na entrada, a BARRA onde fica quem é julgado (o jogador entra por ela). A rocha que venceu a obra lá em cima
  // desceu no canto nordeste: a cornija caiu, e a água pinga do bloco. Nada disso fica perto de um olhar (tudo encostado nas paredes ou na
  // entrada, a 2,5 m ou mais das cadeiras, dos braseiros e das placas) nem usa a gramática do puzzle (nenhuma brasa, nenhuma escrita).
  const JX = 0.4; // (o meio do estrado: um pouco fora do eixo da sala)
  const PINGO: [number, number, number][] = [[5.55, 4.42, -21.7]]; // (de onde a água pinga, embaixo do bloco de rocha do canto nordeste)
  const gotasSom = gotasBatem(PINGO, 0.02, { period: 5.8, perFonte: 2 }); // (a mesma conta do shader: cada gota que bate na poça, §213)
  {
    // o ESTRADO: um bloco de 0,52 m (alto demais para subir: não é degrau) com a capa lavrada saindo um dedo; os dois pilares que o enquadram, do
    // chão à cornija
    solid(JX - 1.75, -0.01, Z0, JX + 1.75, 0.44, Z0 + 1.85, M.wall);
    solid(JX - 1.83, 0.44, Z0, JX + 1.83, 0.52, Z0 + 1.93, M.dressed);
    for (const s of [-1, 1]) {
      const px = JX + s * 2.15;
      solid(px - 0.24, -0.01, Z0, px + 0.24, 4.97, Z0 + 0.3, M.dressed); // (o alto fica dentro do capitel: sem duas faces no mesmo plano)
      solid(px - 0.3, -0.01, Z0, px + 0.3, 0.3, Z0 + 0.36, M.dressed); // (o pé)
      solid(px - 0.3, 4.95, Z0, px + 0.3, 5.09, Z0 + 0.36, M.dressed, false); // (o capitel, embaixo da cornija)
    }
    // a CADEIRA, de pedra lavrada, larga e alta, de frente para as testemunhas: o assento, os braços e o espaldar que sobe até 3,3 m
    const y = 0.52;
    // (a silhueta: os braços saem dos lados do espaldar, que é mais estreito e sobe, com a capa e o remate em degrau: lê como cadeira, não como
    // bloco, de longe)
    solid(JX - 0.6, y, Z0 + 0.25, JX + 0.6, y + 0.46, Z0 + 1.0, M.dressed, false);
    for (const s of [-1, 1]) {
      solid(JX + s * 0.7 - 0.12, y, Z0 + 0.27, JX + s * 0.7 + 0.12, y + 0.8, Z0 + 1.02, M.dressed, false);
      solid(JX + s * 0.7 - 0.15, y + 0.8, Z0 + 0.82, JX + s * 0.7 + 0.15, y + 0.9, Z0 + 1.1, M.dressed, false); // (a ponta do braço)
    }
    solid(JX - 0.52, y, Z0 + 0.02, JX + 0.52, 3.2, Z0 + 0.25, M.dressed, false);
    solid(JX - 0.66, 3.2, Z0 + 0.02, JX + 0.66, 3.36, Z0 + 0.34, M.dressed, false);
    solid(JX - 0.36, 3.36, Z0 + 0.02, JX + 0.36, 3.56, Z0 + 0.28, M.dressed, false);
    solid(JX - 0.14, 3.56, Z0 + 0.02, JX + 0.14, 3.72, Z0 + 0.22, M.dressed, false);
    // (ninguém senta ali faz muito tempo: a teia entre o braço e o espaldar)
    kit.web(JX - 0.4, y + 0.72, Z0 + 0.26, 0, 1, false, 0.45);
    // o FUNDO da cadeira: entre os dois pilares, a parede é a própria rocha (a cadeira foi posta contra a pedra viva, não contra a obra): a
    // pedra lavrada clara contra a rocha escura, e a cadeira lê de longe pela silhueta
    {
      const lu = 3.82;
      const fundo = mergeInto(
        [rockSheet({ origin: V(JX - lu / 2, 0.5, Z0 + 0.03), u: V(1, 0, 0), v: V(0, 1, 0), lu, lv: CORN - 0.5, amp: 0.07, freq: 0.9, seed: 1786, cell: 0.32, pin: (s2, t2) => Math.min(1, s2 / 0.3, (lu - s2) / 0.3, t2 / 0.3, (CORN - 0.5 - t2) / 0.25), bulge: (s2, t2) => 0.06 + 0.05 * Math.sin(s2 * 1.7 + t2 * 0.9) })],
        M.rockDark,
      );
      kit.add(fundo, false);
      boxes.push({ min: V(JX - lu / 2, 0.5, Z0), max: V(JX + lu / 2, CORN, Z0 + 0.2) }); // (o dado que cair no estrado bate na rocha, não a atravessa)
    }
    kit.contact(JX, Z0 + 1.0, 3.9, 2.4);
    // a lanterna pendurada em cima da cadeira (era a do meio da parede do fundo: a mesma luz fria, agora com um motivo)
    lanterna(kit, B, M.iron, JX, 4.05, Z0 + 0.85, { arm: { nx: 0, nz: 1, len: 0.85 }, color: 0x9fb2d6, k: 7, range: 6.5 });
  }
  {
    // a BARRA: um parapeito baixo de pedra de parede a parede, com o vão do caminho no meio (quatro metros, na frente da entrada); quem é julgado
    // fica aqui. O corrimão lavrado, os balaústres e o pé corrido; as colunas da ponta, mais grossas, no vão
    const BZ = -0.4;
    for (const [a, b, ponta] of [[X0 + 0.12, -1.0, 1], [3.0, X1 - 0.12, -1]] as const) {
      B.stone(b - a, 0.12, 0.26, M.dressed, (a + b) / 2, 0.06, BZ);
      B.stone(b - a, 0.11, 0.3, M.dressed, (a + b) / 2, 0.905, BZ);
      const n = Math.round((b - a) / 0.42);
      for (let k = 1; k < n; k++) B.stone(0.11, 0.73, 0.11, M.wall, a + ((b - a) * k) / n, 0.485, BZ);
      const xp = ponta > 0 ? b - 0.14 : a + 0.14; // (a coluna passa 2 cm da ponta do corrimão: sem face no mesmo plano)
      B.stone(0.32, 1.04, 0.36, M.dressed, xp, 0.52, BZ);
      boxes.push({ min: V(a, 0, BZ - 0.18), max: V(b, 1.04, BZ + 0.18) });
      rects.push([a, BZ - 0.18, b, BZ + 0.18, 1.04]);
      kit.contact((a + b) / 2, BZ, b - a, 0.6);
    }
  }
  {
    // O CANTO QUE CEDEU (nordeste): a rocha desceu por cima da cornija (o bloco que a engole), a cornija caiu em dois pedaços, o entulho no
    // canto, e a água que a rocha sua pinga do bloco numa poça
    const gs: THREE.BufferGeometry[] = [rockMass({ x: 6.2, y: 5.3, z: -22.05, w: 2.3, h: 2.1, d: 2.0, amp: 0.24, freq: 1.1, seed: 1791, cell: 0.4, round: 0.28 })];
    gs.push(rockMass({ x: 6.55, y: 0.16, z: -22.5, w: 0.7, h: 0.34, d: 0.6, amp: 0.07, seed: 1792, cell: 0.2 }));
    gs.push(rockMass({ x: 6.0, y: 0.09, z: -22.65, w: 0.36, h: 0.18, d: 0.3, amp: 0.05, seed: 1793, cell: 0.15 }));
    gs.push(rockMass({ x: 6.75, y: 0.1, z: -21.6, w: 0.34, h: 0.2, d: 0.4, amp: 0.05, seed: 1794, cell: 0.15 }));
    kit.add(mergeInto(gs, rocha), false);
    for (const [w, x, z, ry, rz] of [[1.25, 6.05, -20.75, 0.55, 0.1], [0.7, 6.6, -19.95, 1.95, -0.06]] as const) {
      const p = stoneBox(w, 0.22, 0.24, M.dressed, 0, 0, 0);
      p.position.set(x, 0.12, z);
      p.rotation.set(0, ry, rz);
      B.add(p);
    }
    boxes.push({ min: V(5.45, 0, -23), max: V(7, 0.4, -19.5) });
    rects.push([5.45, -23, 7, -19.5, 0.4]);
    kit.contact(6.3, -21.3, 1.8, 3.2);
    gotas(kit, PINGO, 0.02, { period: 5.8, perFonte: 2 });
    kit.puddle(5.25, -21.7, 1.0, 0.8);
    kit.damp(6.0, 0.7, Z0, 0, 1, 1.7);
    kit.damp(X1, 0.6, -21.2, -1, 0, 1.4);
  }
  kit.damp(X0, 0.55, 0.9, 1, 0, 1.2);
  // A LUZ DE CIMA: um frio fraco e largo lá no alto, no meio da sala, para a rocha da abóbada e das paredes se ler por cima da cornija (as
  // lanternas, na altura de quem anda, só raspam nela). Sem fonte que se veja (é a luz que sobra no alto); a mais fraca: no celular é a
  // primeira que o motor deixa de fora
  kit.light(0.5, 7.4, -11, 0x7086bc, 9).range = 11;
  {
    // A BOCA DA PORTA OESTE: o corredor da porta (o do motor, de tijolo) acaba numa boca de ROCHA, e a luz do fim entra por ela (o caminho do
    // capítulo 4, a caverna). `noCollide`: fica no fim do corredor, depois do fecho (que começa um passo dentro dele, a 1 m da parede); o
    // jogador não chega lá
    const xb = X0 - 0.45 - 2.5;
    // (a boca: uma passagem baixa e torta na rocha, de lados quase retos e o alto irregular, mais baixo de um lado; nada de forma redonda nem de
    // ponta em cima, que no pixel liam como um vulto de pé na luz)
    const boca = (p: THREE.Vector3) => {
      const dz = p.z - (PORTA + 0.12);
      const w = 0.6 + 0.07 * Math.sin(p.y * 3.7 + 0.8) + 0.04 * Math.sin(p.y * 9.1);
      const alto = 1.95 - 0.28 * (dz / 0.6) - 0.22 * (dz / 0.6) ** 2 + 0.09 * Math.sin(dz * 11.3);
      return Math.abs(dz) < w && p.y < alto;
    };
    const m = mergeInto(
      [rockSheet({ origin: V(xb, -0.05, PORTA - 1.1), u: V(0, 0, 1), v: V(0, 1, 0), lu: 2.2, lv: 2.9, amp: 0.12, freq: 1.4, seed: 1795, cell: 0.16, flip: true, skip: boca, bulge: (s, t) => 0.12 * Math.sin(s * 2.1 + t * 1.3) })],
      M.rock,
    );
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    kit.group.add(m);
  }

  const cabine: Interactable = {
    pos: V(X0 - 2.3, 1.2, PORTA),
    r: 1.5,
    label: T('Entrar na cabine', 'Step into the cage', 'Entrar en la cabina'),
    enabled: () => ctx.flag('passagem3') && ctx.aim().d.x < -0.3,
    use: () => void ctx.viaja?.(),
  };

  // (23/12, docs/props_salas.md) quem esperava ser chamado, atrás da barra; o que ficou dos julgados, contra a parede da direita; as pilastras da cornija
  propsTribunal(kit, { X0, X1, Z0, Z1 }, (w, h, d, x, y, z) => B.stone(w, h, d, M.dressed, x, y, z));

  B.flush(kit);
  kit.bake();

  // ══ O ESTADO ══
  let now = 0; // (o relógio da sala)
  let solved = false;
  let eK = 0;
  let pende = 0;
  let olham = -1; // (narrador, §217) s até o «Agora me olham.», depois do aceite (-1 = nada)
  const setE = (k: number) => {
    eK = k;
    door.setOpen(k);
  };
  // para onde a testemunha está olhando AGORA (a cadeira parada), ou nada (girando)
  const olhando = (t: Testemunha): Id | null => {
    if (Math.abs(t.a - t.a0) < 0.03 && !t.plate.down) return t.olha;
    if (Math.abs(t.a - t.a1) < 0.03 && t.plate.down) return t.virada;
    return null;
  };
  // UM ACONTECIMENTO: o braseiro `b` pegou fogo agora. Quem olha para ele VIU; quem olha para quem ergue REPETE, e assim por diante. A conta é toda
  // feita AGORA, com as cadeiras como estão (o modelo do verificador); só a imagem vem depois (a chama sobe em `reage` s, e cada passo do boato em
  // `boato` s)
  const pegouFogo = (b: Id) => {
    const look = tes.map(olhando);
    let nivel: number[] = [];
    tes.forEach((t, i) => {
      if (t.causa === null && look[i] === b) {
        t.causa = b;
        t.sobe = now + SALA.reage;
        nivel.push(i);
      }
    });
    let k = 1;
    while (nivel.length) {
      const ids = nivel.map((i) => tes[i].id);
      const prox: number[] = [];
      tes.forEach((t, i) => {
        if (t.causa === null && look[i] !== null && ids.includes(look[i]!)) {
          t.causa = 'boato';
          t.sobe = now + SALA.reage + k * SALA.boato;
          prox.push(i);
        }
      });
      nivel = prox;
      k++;
    }
  };
  const poeInicio = () => {
    for (const t of tes) {
      t.causa = null;
      t.sobe = Infinity;
      t.up = 0;
      t.a = t.a0;
      t.g.rotation.y = t.a;
      t.flame.visible = false;
      t.plate.reset();
      t.mov = false;
      t.virou = false;
    }
    for (const b of BR) {
      vig[b.id].reset();
      fedAntes[b.id] = false;
    }
    if (casa) ctx.chalk.clear(casa.mesh);
    for (const p of frasePaineis) p.panels.forEach((q) => q.id && (q.fire = 0));
    solved = false;
    pende = 0;
    olham = -1;
    setE(0);
  };
  poeInicio();

  const estado = () => ({
    causas: Object.fromEntries(tes.map((t) => [t.id, t.causa])),
    placas: tes.filter((t) => t.plate.down).map((t) => t.id),
    fogos: Object.fromEntries(BR.map((b) => [b.id, vig[b.id].fed])),
    resolvida: solved,
  });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__todos = () => ({
      ...estado(),
      olhando: Object.fromEntries(tes.map((t) => [t.id, olhando(t)])),
      casa: leCasa(),
      altar: altar.debug(),
      porta: +eK.toFixed(2),
      lugares: { braseiros: Object.fromEntries(BR.map((b) => [b.id, [b.x, b.z]])), placas: Object.fromEntries(W.map((w) => [w.id, w.placa])), casa: casa ? [casa.c.x, casa.c.y, casa.c.z] : null },
    });

  // (testes, só em desenvolvimento) a sala aceita como se o jogador tivesse resolvido: as sete viram o braseiro certo, e o altar racha em seguida
  const aceita = () => {
    solved = true;
    for (const p of frasePaineis) p.panels.forEach((q) => q.id && (q.fire = 1));
    for (const t of tes) t.sobe = Math.min(t.sobe, now);
    // (sonoplasta, §217) o som do aceite: o peso da sala; e as sete cadeiras se virando para ele, cada uma do lado dela e no tempo do giro dela
    ctx.sfx('tribunal', 'aceite');
    const pj = ctx.player.pos;
    tes.forEach((t, j) => {
      let d = yawTo(t.x, t.z, pj.x, pj.z) - t.a;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      if (Math.abs(d) > 0.03 && ctx.here()) ctx.sfx('tribunal', `v${j}:${Math.round((Math.abs(d) / (SALA.giro * 0.7)) * 100)}`, V(t.x, 0.5, t.z), perto(t.x, t.z));
    });
    olham = 0.8; // (quando os fios do olhar começam a vir para ele; antes de a pedra rachar, aos 2 s)
  };
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__todosAceita = () => {
      for (const t of tes) {
        t.causa = SALA.certo;
        t.sobe = now;
      }
      aceita();
    };

  // ══ O JULGAMENTO: «Tentar abrir» a porta ══
  const tentar: Interactable = {
    pos: V(X0 + 0.6, 1.2, PORTA),
    r: 2.0,
    label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
    enabled: () => !solved,
    use() {
      const nome = BR.find((b) => b.id === SALA.certo)!.nome;
      // (aceito: a frase acende; a porta continua fechada e o altar racha, o mesmo ritual da Balança Grande)
      if (leCasa() === nome && tes.every((t) => t.causa === SALA.certo)) aceita();
      else ctx.recusa();
    },
  };

  // (sonoplasta, §217) o volume de um som da sala pela distância até o jogador (o lado vem de `ctx.sfx`)
  const perto = (x: number, z: number) => {
    const p = ctx.player.pos;
    return 0.3 + 0.7 * Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / 16);
  };
  const fioTmp = V(0, 0, 0);
  const fioTgt = V(0, 0, 0);
  upd.push((dt, t) => {
    now += dt;
    // OS BRASEIROS: um acontecimento quando um pega fogo (o dado entrou na cesta apagada)
    for (const b of BR) {
      const f = vig[b.id].fed;
      if (f && !fedAntes[b.id] && !solved) pegouFogo(b.id);
      fedAntes[b.id] = f;
    }
    const alvoJogador = solved ? ctx.player.pos : null;
    let fi = 0;
    for (let j = 0; j < tes.length; j++) {
      const tt = tes[j];
      // o giro: para a placa (pesada ou não) e, no fim, para o jogador
      const goal = alvoJogador ? yawTo(tt.x, tt.z, alvoJogador.x, alvoJogador.z) : tt.plate.down ? tt.a1 : tt.a0;
      let d = goal - tt.a;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      const passo = SALA.giro * dt * (alvoJogador ? 0.7 : 1);
      // (sonoplasta, §217) o som: o giro começa (ou muda de rumo no meio: a placa soltou) e dura o tempo do giro; a cadeira chega e para. No aceite
      // o giro vem de `aceita` (para onde está o jogador), e o baque de parar só na 1ª chegada (depois ela só acompanha o jogador, calada)
      const longe = Math.abs(d) > 0.03;
      const at = V(tt.x, 0.5, tt.z);
      if (!alvoJogador && longe && (!tt.mov || goal !== tt.goalSom) && ctx.here()) ctx.sfx('tribunal', `g${j}:${Math.round((Math.abs(d) / SALA.giro) * 100)}`, at, perto(tt.x, tt.z));
      tt.a = Math.abs(d) <= passo ? goal : tt.a + Math.sign(d) * passo;
      const chegou = longe && Math.abs(d) - passo <= 0.03; // (chegou neste quadro: a 3 centésimos do alvo, como o olhar conta)
      if (chegou && !(alvoJogador && tt.virou) && ctx.here()) ctx.sfx('tribunal', `a${j}`, at, perto(tt.x, tt.z) * (alvoJogador ? 0.8 : 1));
      if (chegou && alvoJogador) tt.virou = true;
      tt.mov = longe && !chegou;
      tt.goalSom = goal;
      tt.g.rotation.y = tt.a;
      headAt(tt, tt.a, tt.head);
      // a chama
      if (now >= tt.sobe && !tt.flame.visible) {
        tt.flame.visible = true;
        // (sonoplasta, §217) a chama de pontos erguendo: o MESMO sopro para quem viu e para quem repetiu (a cascata do boato é ele de novo, em outra
        // testemunha, quando a chama dela sobe); de longe, quase só sala
        if (ctx.here()) ctx.sfx('tribunal', 'chama', V(tt.x, 1.6, tt.z), perto(tt.x, tt.z));
      }
      const upGoal = tt.flame.visible ? 1 : 0;
      tt.up += (upGoal - tt.up) * Math.min(1, dt * 5);
      tt.keys[0] = [0, alvoJogador ? lerpPose(POSE.ergue, POSE.aponta, Math.min(1, (now - tt.sobe) * 0.8)) : lerpPose(POSE.olha, POSE.ergue, tt.up)];
      tt.eco.update(t);
      if (tt.flame.visible) {
        // (cenógrafo, 15/12) a língua de pontos: cada ponto sobe do pé à ponta e recomeça; larga embaixo, fina em cima; os quatro primeiros são
        // o miolo, parados no pé (o que lê de longe); o pé morno, a ponta palha e mais fraca
        const fp = tt.flame.geometry.attributes.position as THREE.BufferAttribute;
        const fc = tt.flame.geometry.attributes.color as THREE.BufferAttribute;
        const sway = pende > 0 ? 0.05 : 0.012;
        for (let i = 0; i < fp.count; i++) {
          const ph = i < 4 ? 0.06 + i * 0.05 : (t * 1.4 + i * 0.618) % 1;
          const h = ph * FH;
          const r = (i < 4 ? 0.025 : 0.085) * (1 - ph) * Math.min(1, ph * 5 + 0.35) * (0.55 + 0.45 * Math.sin(i * 7.7) ** 2);
          fp.setXYZ(i, Math.sin(i * 2.3 + t * 3.1) * r + (Math.random() - 0.5) * sway * ph, h, Math.cos(i * 1.7 + t * 2.7) * r);
          const k = i < 4 ? 1 : 1 - ph * 0.6;
          fc.setXYZ(i, (1.0 - 0.04 * ph) * k, (0.74 + 0.2 * ph) * k, (0.46 + 0.38 * ph) * k);
        }
        fp.needsUpdate = true;
        fc.needsUpdate = true;
      }
      // O FIO DO OLHAR
      const quem = alvoJogador ? 'jogador' : olhando(tt);
      if (quem) {
        if (alvoJogador) fioTgt.set(alvoJogador.x, alvoJogador.y - 0.35, alvoJogador.z);
        else fioTgt.copy(ptOf(quem));
        fioTmp.copy(tt.head);
        const L = fioTmp.distanceTo(fioTgt);
        // (os pontos ficam parados, a cada ~20 cm, saindo um palmo à frente da cabeça; o que corre é o pulso, a ~1,3 m/s, dos olhos para o alvo)
        const n = Math.min(NF, Math.max(6, Math.ceil(L / FIO_PASSO)));
        const u0 = Math.min(0.3, 0.12 / Math.max(0.1, L));
        for (let k = 0; k < NF; k++) {
          const c = fi;
          if (k < n) {
            const u = u0 + ((1 - u0) * (k + 0.5)) / n;
            fioPos[fi++] = fioTmp.x + (fioTgt.x - fioTmp.x) * u;
            fioPos[fi++] = fioTmp.y + (fioTgt.y - fioTmp.y) * u;
            fioPos[fi++] = fioTmp.z + (fioTgt.z - fioTmp.z) * u;
            const ph = (((t * 0.85 - (u * L) / FIO_ONDA) % 1) + 1) % 1;
            const b = 0.15 + 0.4 * (1 - ph) ** 3; // (somado: onde os fios se cruzam na vista, não estoura em branco)
            fioCor[c] = 0.8 * b;
            fioCor[c + 1] = 0.83 * b;
            fioCor[c + 2] = 0.9 * b;
          } else {
            fioPos[fi++] = 0;
            fioPos[fi++] = -50;
            fioPos[fi++] = 0;
          }
        }
      } else
        for (let k = 0; k < NF; k++) {
          fioPos[fi++] = 0;
          fioPos[fi++] = -50;
          fioPos[fi++] = 0;
        }
    }
    fioGeo.attributes.position.needsUpdate = true;
    fioGeo.attributes.color.needsUpdate = true;
    // (a água do canto nordeste: cada gota que se vê bater na poça)
    gotasSom(t, (x, z) => {
      const p = ctx.player.pos;
      const k = 1 - Math.hypot(p.x - x, p.z - z) / 14;
      if (ctx.here() && k > 0.03) ctx.sfx('gota', 'fundo', V(x, 0.1, z), Math.pow(k, 1.3) * 0.8);
    });
    if (pende > 0) pende = Math.max(0, pende - dt);
    // (narrador, §217) as sete se viram para ele: o avesso do «Nem me olham.» da s2 (a sala de espera); uma vez, sem travar, só no aceite de verdade
    if (olham > 0 && (olham -= dt) <= 0 && ctx.here()) ctx.say([{ who: 'thought', text: T('Agora me olham.', 'Now they look at me.', 'Ahora me miran.') }], { block: false });
    // o altar (racha depois do aceite) e os pares (com a pedra aberta)
    altar.update(dt, solved);
    const ab = altar.state() === 'open' || altar.state() === 'ritual' || altar.state() === 'done';
    if (ab && pares[0].hidden) mostraPares(true);
    // a porta abre quando o dado diz PORTA (ou o jogo carregou com a Troca)
    if (solved && altar.placa() && eK < 1) {
      // (sonoplasta, §217: a laje da porta oeste subindo, a porta de sempre, do lado dela, com os grãos da boca de rocha; continua sendo `door`: o
      // pó da verga, o olhar e o salvamento do motor vêm com ele)
      if (eK === 0 && ctx.here()) ctx.sfx('door', 'rocha', V(X0, 1.2, PORTA), Math.max(0.85, perto(X0, PORTA)));
      setE(Math.min(1, eK + dt / 1.6));
    }
  });

  return {
    chapter: 3,
    eco: true,
    name: 'Todos Contra Mim',
    subtitle: T('Todos sentados. Menos eu.', 'Everyone seated. Except me.', 'Todos sentados. Menos yo.'), // (narrador, §217: o lugar e o clima, o de pé num tribunal; nada do puzzle)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#04060a', near: 9, far: 30 },
    ambient: { color: 0x7e8eb4, intensity: 2.4 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    sockets: Object.values(vig).map((v) => v.b.socket),
    // (sonoplasta, §217) o quarto do tribunal: alto (a rocha a 9,5 m devolve, ida e volta em ~0,055 s, baixinho), a cauda longa e clara de rocha
    // seca, menos reflexão de perto (sala larga, nada nas paredes), o ar quieto (sem abertura) e gota de fundo rara, quase sempre longe; a gota do
    // canto nordeste é da sala (`gotasBatem`, no update)
    ambience: { size: 0.95, raros: RAROS_TRIBUNAL, quarto: { verbLP: 6500, sizeK: 1.12, nearK: 0.9, shaft: 0.25, shaftT: 0.055, windTone: 0.9, air: 0.04, dripBase: 0.03, dripFar: 0.75, dripEvery: [3, 9] } },
    interactables: [tentar, ...altar.interactables, ...(CAP4 ? [cabine] : [])],
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(eK > 0.85)],
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) {
        p.y = H - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      const naPorta = eK > 0.85 && Math.abs(p.z - PORTA) < 1;
      if (p.x < X0 + R && !naPorta) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => tes.some((t) => t.plate.holds()) || Object.values(vig).some((v) => v.holds()),
    // (o fim do capítulo 3: passando pela porta, o fecho; DESIGN.md §217)
    // (§239) a VIAGEM para o capítulo 4 sai daqui: a boca do poço é a boca de rocha no fim do corredor da porta oeste (a 0,45 + 2,5 m da porta)
    viagem: { boca: 2.95 },
    // (§271) quem voltou do 4 (ou já desceu uma vez) usa a mesma cabine, no fim do corredor
    ...(CAP4 ? { cabines: [{ x: X0 - 2.95 - 1.75, z: PORTA, y: 0, dx: 1, dz: 0, alvo: 'Pedra Solta', sobe: false, pronta: () => ctx.flag('passagem3') }] } : {}), // i18n-ok (a chave da sala)
    exitReached: () => solved && eK > 0.9 && ctx.player.pos.x < X0 - 1.0 && Math.abs(ctx.player.pos.z - PORTA) < 1.3,
    fecho: {
      olhar: V(0.6, 1.3, -11.5),
      pende: () => {
        pende = 3;
      },
    },
    update(dt, t) {
      kit.tick(dt, t);
      for (const t2 of tes) t2.plate.update(dt);
      for (const v of Object.values(vig)) v.update(dt, t);
      for (const f of upd) f(dt, t);
    },
    reset() {
      poeInicio();
      altar.begin(false);
      mostraPares(false);
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      // (resolvida num jogo carregado: as sete com a chama erguida, viradas para o meio; o altar aberto, se a Troca já veio)
      for (const t of tes) {
        t.causa = SALA.certo;
        t.sobe = 0;
        t.flame.visible = true; // (já erguida: sem o sopro de erguer ao carregar)
        t.virou = true;
      }
      solved = true;
      for (const p of frasePaineis) p.panels.forEach((q) => q.id && (q.fire = 1));
      altar.begin(true);
      if (ctx.flag('troca')) {
        mostraPares(true);
        setE(1);
      }
    },
    isSolved: () => solved,
    // (§273) o altar em cena: da sala resolvida até a face nova falar, o dado não faz perguntas
    semPergunta: () => solved && !(altar.done() && altar.placa()),
    dispose() {},
  };
}

// (o verificador e os testes)
export const _todosContraMim = { SALA, isBrasa };
