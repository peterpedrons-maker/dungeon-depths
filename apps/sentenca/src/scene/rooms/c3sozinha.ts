// CAPÍTULO 3 · SALA 15 · SOZINHA (o fundo, a -44, a volta no poço; docs/cap3/planta.md §4 e §10 item 5; DESIGN.md §216; PUZZLES.md Sala 59;
// `tools/verify_c3_sozinha.mjs`; a regra da luz em `scene/sozinhaLuz.js`, a mesma no verificador). Só com ?cap3=1. Link: ?cap3=1&ir=sozinha.
// A MÁQUINA (a ideia 1 do Pedro, docs/IDEIAS_PUZZLES.md): a luz do FURO (o canto sudeste da face 5; aqui o furo é a peça, a exceção aprovada na
// planta) cai no espelho inclinado do RECEPTOR e sai deitada; OITO PILARES DE ESPELHO, numa grade de 2,25 m, a levam (ou não) até o DISCO de bronze na
// porta. No meio, num estrado, o CONSOLE de três teclas: MAIS e MENOS giram 45° TUDO O QUE ESTÁ EM PÉ (um eixo só, embaixo do chão, engata em todo
// pilar de pé; o receptor também, e ele não tem telhado: gira sempre), ABRIR pede o céu à Casa.
//  - O PESO no telhado de um pilar o AFUNDA: ele desengata do eixo (não gira) e desce abaixo da luz (ela passa por cima). O dado fica no telhado, e
//    o telhado afundado põe o dado na altura da luz: o DADO BARRA. O eco do Peso também afunda o pilar, e não barra (o eco não é sólido).
//  - O CÉU: no começo (e depois de toda recusa) o furo está aberto e a luz mostra a lei do espelho (o receptor → P3 → P2 → a parede do fundo, a mancha
//    queimada). Qualquer mudança na máquina (um giro, um pilar que afunda ou sobe) fecha a tampa do furo. ABRIR é o JULGAMENTO: a Casa só abre o
//    céu para a luz que chega ao disco; senão, recusa (o escuro; tudo volta ao começo, o dado à mão, o eco desfeito).
// A SOLUÇÃO (PUZZLES.md): o dado de Peso em P1; recolher com o DE NOVO (o eco segura P1); o dado em P2; MAIS, MAIS (o receptor aponta a porta, P6 e
// P7 viram «/», P1 e P2 ficam «\»); recolher; o dado em P5; recolher com o DE NOVO (o eco passa para P5, P1 sobe); ABRIR.
// A IDEIA: a luz do começo já corre pela fileira de P2 até P5: «afundar P2 e P5» parece o caminho, e pede dois afundados (o dado e o eco); o dado barra.
// O caminho certo afunda um só, com o eco, e o eco faz duas coisas, uma depois da outra: segura P1 no giro e deixa a luz passar por P5.
// COORDENADAS (locais; a planta: origem (99; 136,5), a sala anda para o SUL): x para a direita de quem entra (o OESTE do mundo: o furo fica à
// esquerda, a porta no fundo à direita), z +2 na parede da entrada (o norte) e -9 na do fundo (o sul); y 0 = o chão (-44 no mundo).
import * as THREE from 'three';
import { ARCH_TOP, buildDoor, buildEntrance, doorFrame, entryFrame, Kit, lambert, T as TEXM } from '../kit';
import { floorPlane, ST } from '../arch';
import { wearTexture } from '../textures';
import { Batch } from '../peso';
import { planDoors } from '../plan';
import { ceilingWithHoles, holeCeilingMat, holeRim } from '../skyhole';
import { FOG_PARS, fineDust, fogFade, lightShaft, share, withFog } from '../fx';
import { makeInscription } from '../inscription';
import { stairs } from './shell';
import { c3Mats } from './c3kit';
import { dith, lanterna, pixTex } from './c3miudos';
import { mergeInto, rockSheet } from '../rocha';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GRADE, M0, PILARES, INICIO, COLUNA, traca, xz, type Peso, type Traco } from '../sozinhaLuz';
import type { Box, Ctx, Painel, PainelAlvo, Rect, Room, Socket } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// `faixa`: a altura em que a luz corre (o espelho em pé a cobre). `pilar`: o espelho em pé (de, até), o alto do telhado em pé, quanto ele afunda com
// o Peso, o raio do tambor no chão. `estrado` e `escada`: o console no meio (a escada sobe do norte). `disco`: o bronze na porta. `alvo`: o que a luz
// precisa (o giro do receptor e dos quatro espelhos da rota; onde fica o eco). `custo`: os tempos da régua (s: uma tentativa da rota certa, uma da
// tentadora; min: pensar).
const SALA = {
  "caixa": { "X0": -3.5, "X1": 14, "Z0": -9, "Z1": 2, "H": 8, "entrada": 0, "porta": -3.5 },
  "furo": { "x": -1.5, "z": -3.5, "r": 0.5 },
  "faixa": { "y0": 1.35, "y1": 2.05 },
  "pilar": { "espelho": [1.32, 2.08], "telhado": 2.2, "desce": 0.9, "tambor": 0.45 },
  "estrado": { "x0": 4.15, "x1": 6.35, "z0": -4.6, "z1": -2.4, "alto": 1.5 },
  "escada": { "x0": 4.75, "x1": 5.75, "zPe": -0.4, "zAlto": -2.4, "n": 6 },
  "disco": { "x": 14.08, "y": 1.7, "z": -3.5, "r": 0.42 },
  "alvo": { "m0": 0, "m": { "P1": 3, "P2": 3, "P6": 1, "P7": 1 }, "eco": "P5" },
  "custo": { "tentativa": 60, "tentadora": 110, "pensar": 25 }
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const FR = SALA.furo.r; // (o raio dos furos do capítulo 3: 0,5 m, como o do poço da §214 e o da s16)
const PI = SALA.pilar;
const ES = SALA.estrado;
const EC = SALA.escada;
const DC = SALA.disco;
const FY = GRADE.y; // a altura da luz (o meio do espelho)
const HEAD0 = PI.espelho[0] - 0.04; // a base da cabeça do pilar em pé (o eixo termina aqui)
const ROOF_T = 0.08; // a espessura do telhado
const R_DIE = 0.22;
const ROOF_HALF = 0.31; // o meio lado do telhado
const NP = PILARES.length;
const ang = (m: number) => (m * Math.PI) / 4;

export function buildC3Sozinha(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Sozinha'); // i18n-ok (a chave da planta)
  const ex = PD.exit.side === 'B' && PD.exit.at === 0 ? { side: 'R' as const, at: SALA.caixa.porta } : PD.exit;
  const en = PD.entry.side === 'F' && PD.entry.at === 0 ? { side: 'F' as const, at: SALA.caixa.entrada } : PD.entry;
  const wallBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };
  const bronze = lambert(null, 0x8a6a3a);
  const bronzeHi = lambert(null, 0xb08a4a);
  // A ARTE (cenógrafo, 14/12; DESIGN.md §216): a máquina é de AÇO e bronze velho. O aço (as hastes, os eixos, as molduras) é frio, do capítulo; o
  // bronze fica nas engrenagens, nos frisos e no disco (o que gira e o que se lê). O ESPELHO é metal polido: um degradê frio com o brilho em
  // diagonal e as bordas gastas, aceso por dentro o bastante para ler no escuro (é a peça da sala).
  const aco = lambert(null, 0x566074);
  const bronzeVelho = lambert(null, 0x78839a); // (as engrenagens: ferro velho. Um bronze apagado, no frio do capítulo, caía nos marrons da pedra acesa e lia como ferrugem; o bronze vivo fica para o friso e o disco)
  const espelhoTex = pixTex(24, 32, 1561, (g, rnd) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 24; x++) {
        const v = y / 31;
        const sheen = Math.max(0, 1 - Math.abs(x + y * 0.55 - 19) / 4.5); // (a faixa de brilho, em diagonal)
        let k = 0.62 + 0.2 * (1 - v) + 0.34 * sheen + (dith(x, y) - 0.5) * 0.08;
        if (x === 0 || x === 23 || y === 0 || y === 31) k *= 0.62; // (a borda, gasta e escura)
        const r = Math.round(Math.min(255, 150 * k + 12));
        const gg = Math.round(Math.min(255, 168 * k + 14));
        const b = Math.round(Math.min(255, 194 * k + 18));
        g.fillStyle = `rgb(${r},${gg},${b})`;
        g.fillRect(x, y, 1, 1);
      }
    // uns riscos finos (o pano de quem poliu)
    g.fillStyle = 'rgba(70,80,100,0.55)';
    for (let i = 0; i < 5; i++) g.fillRect(2 + Math.floor(rnd() * 18), 3 + Math.floor(rnd() * 26), 2 + Math.floor(rnd() * 3), 1);
  });
  const espelhoM = new THREE.MeshLambertMaterial({ map: espelhoTex, color: 0xffffff, emissive: 0x3c4a66, emissiveMap: espelhoTex });
  const costasM = lambert(null, 0x3a4152);

  // ══ O CHÃO, O TETO (com o furo) E AS PAREDES ══
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  kit.group.add(ceilingWithHoles(X0, X1, Z0, Z1, H, [[SALA.furo.x, SALA.furo.z]], holeCeilingMat(kit, 0.3, 23), FR));
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const antesDaPorta = kit.group.children.length;
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  // (coordenador, §216) a RUNA vermelha de toda porta fechada cobria o disco: aqui o disco de bronze é o selo, e a runa some. Só nesta sala (a laje
  // da porta guarda a runa num plano 1 × 1 com a textura dela; o material sai de cena, e o setOpen da porta, que mexe só no `visible` da malha,
  // não a traz de volta)
  for (const o of kit.group.children.slice(antesDaPorta))
    o.traverse((q) => {
      const m = q as THREE.Mesh;
      const mat = m.material as THREE.MeshBasicMaterial | undefined;
      const g = m.geometry as THREE.PlaneGeometry | undefined;
      if (m.isMesh && mat?.isMeshBasicMaterial && mat.map && mat.alphaTest === 0.5 && mat.polygonOffset && g?.parameters?.width === 1 && g.parameters.height === 1) mat.visible = false;
    });
  wallBox(X0 - 0.45, 0, Z0 - 0.45, X0, H, Z1); // a parede do furo (o leste do mundo)
  wallBox(X0 - 0.45, 0, Z0 - 0.45, X1 + 0.45, H, Z0); // a do fundo (o sul)
  // A OBRA CEDE PARA A ROCHA (cenógrafo, §216; como em No Fundo, §213): a cantaria sobe até a CORNIJA, a 5 m (bem acima das portas e do disco
  // erguido); dali para cima, a rocha das quatro paredes e o teto de rocha, que sobe num funil raso até o aro do furo. A rocha assenta na cornija
  // e nunca passa dela para dentro da sala.
  const CORN = 5.0;
  {
    // a cornija: duas fiadas de pedra lavrada, a de cima mais saliente; as do comprido (x) correm inteiras e as do través param nelas (sem faces
    // de topo uma sobre a outra nos cantos)
    const fiada = (y0: number, y1: number, sai: number) => {
      for (const [z0, z1] of [[Z0 - 0.05, Z0 + sai], [Z1 - sai, Z1 + 0.05]] as const) B.stone(X1 - X0 + 0.1, y1 - y0, z1 - z0, M.dressed, (X0 + X1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      for (const [x0, x1] of [[X0 - 0.05, X0 + sai], [X1 - sai, X1 + 0.05]] as const) B.stone(x1 - x0, y1 - y0, Z1 - Z0 - 2 * sai, M.dressed, (x0 + x1) / 2, (y0 + y1) / 2, (Z0 + Z1) / 2);
    };
    fiada(CORN - 0.2, CORN, 0.26);
    fiada(CORN - 0.36, CORN - 0.2, 0.14);
    for (const [x0, z0, x1, z1] of [[X0, Z0, X1, Z0 + 0.26], [X0, Z1 - 0.26, X1, Z1], [X0, Z0, X0 + 0.26, Z1], [X1 - 0.26, Z0, X1, Z1]] as const)
      boxes.push({ min: V(x0, CORN - 0.36, z0), max: V(x1, CORN, z1) });
    const gs: THREE.BufferGeometry[] = [];
    const D = 0.24; // (a rocha fica entre a parede e a borda da cornija)
    const pe = (_s: number, t: number) => Math.min(1, 0.15 + t / 0.9); // (o pé assentado na cornija)
    const alto = H - CORN + 0.4;
    gs.push(rockSheet({ origin: V(X0 - 0.3, CORN - 0.04, Z0 + D), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0 + 0.6, lv: alto, cell: 0.75, amp: 0.2, freq: 0.6, seed: 1591, pin: pe }));
    gs.push(rockSheet({ origin: V(X0 - 0.3, CORN - 0.04, Z1 - D), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0 + 0.6, lv: alto, cell: 0.75, amp: 0.2, freq: 0.6, seed: 1592, flip: true, pin: pe }));
    gs.push(rockSheet({ origin: V(X0 + D, CORN - 0.04, Z0 - 0.3), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 0.6, lv: alto, cell: 0.75, amp: 0.2, freq: 0.6, seed: 1593, flip: true, pin: pe }));
    gs.push(rockSheet({ origin: V(X1 - D, CORN - 0.04, Z0 - 0.3), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 0.6, lv: alto, cell: 0.75, amp: 0.2, freq: 0.6, seed: 1594, pin: pe }));
    // o teto: rocha a ~35 cm abaixo do plano do teto, subindo num funil até o aro do furo (o aro e o lábio cobrem a borda)
    const fx = SALA.furo.x;
    const fz = SALA.furo.z;
    const dFuro = (s: number, t: number) => Math.hypot(X0 - 0.3 + s - fx, Z0 - 0.3 + t - fz);
    const funil = (s: number, t: number) => {
      const d = dFuro(s, t);
      const k = Math.min(1, Math.max(0, (d - FR - 0.32) / 1.6));
      return k * k * (3 - 2 * k);
    };
    gs.push(
      rockSheet({
        origin: V(X0 - 0.3, H - 0.38, Z0 - 0.3),
        u: V(1, 0, 0),
        v: V(0, 0, 1),
        lu: X1 - X0 + 0.6,
        lv: Z1 - Z0 + 0.6,
        cell: 0.8,
        amp: 0.24,
        freq: 0.45,
        seed: 1595,
        bulge: (s, t) => -0.32 * (1 - funil(s, t)),
        pin: (s, t) => funil(s, t),
        skip: (p) => Math.hypot(p.x - fx, p.z - fz) < FR,
      }),
    );
    // (a boca: os vértices de dentro do aro vão para a borda dele, rentes ao lábio; sem lascas cortadas, que deixavam o teto liso aparecer em
    // dentes em volta do aro)
    {
      const g = gs[gs.length - 1];
      const P = g.attributes.position as THREE.BufferAttribute;
      const UV = g.attributes.uv as THREE.BufferAttribute;
      const RB = FR + 0.26;
      for (let i = 0; i < P.count; i++) {
        const dx = P.getX(i) - fx;
        const dz = P.getZ(i) - fz;
        const d = Math.hypot(dx, dz);
        if (d >= RB) continue;
        const k = RB / Math.max(1e-4, d);
        P.setXYZ(i, fx + dx * k, H - 0.04, fz + dz * k);
      }
      // (e sai o triângulo que, puxado para a borda, cairia na boca do furo: o meio dele dentro do aro)
      const pos: number[] = [];
      const uvs: number[] = [];
      for (let i = 0; i < P.count; i += 3) {
        const cx = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3 - fx;
        const cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3 - fz;
        if (Math.hypot(cx, cz) < RB - 0.04) continue;
        for (let k = 0; k < 3; k++) {
          pos.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k));
          uvs.push(UV.getX(i + k), UV.getY(i + k));
        }
      }
      const ng = new THREE.BufferGeometry();
      ng.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      ng.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      ng.computeVertexNormals();
      g.dispose();
      gs[gs.length - 1] = ng;
    }
    kit.add(mergeInto(gs, M.rock), false);
  }
  // as juntas do chão na grade dos pilares (as lajes de 2,25 m: o eixo corre embaixo delas, de pilar a pilar)
  {
    const jm = new THREE.MeshBasicMaterial({ color: 0x0b0d12, transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < GRADE.ni; i++) {
      const [x] = xz(i, 0);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(0.05, Z1 - Z0 - 0.6), jm);
      g.rotation.x = -Math.PI / 2;
      g.position.set(x, 0.012, (Z0 + Z1) / 2);
      g.userData.noPlan = true;
      kit.group.add(g);
    }
    for (let j = 0; j < GRADE.nj; j++) {
      const [, z] = xz(0, j);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 - 0.6, 0.05), jm);
      g.rotation.x = -Math.PI / 2;
      g.position.set((X0 + X1) / 2, 0.012, z);
      g.userData.noPlan = true;
      kit.group.add(g);
    }
  }
  // O EIXO EMBAIXO DO CHÃO (cenógrafo, §216): onde ele corre, a junta é uma calha coberta de chapas de ferro rebitadas, do estrado a cada tambor
  // (uma árvore só: o console no meio, os galhos até os pilares e o receptor). É o desenho da máquina, rente ao chão (1,8 cm acima dele).
  {
    const tex = pixTex(8, 16, 1581, (g) => {
      g.fillStyle = '#2c3240';
      g.fillRect(0, 0, 8, 16);
      g.fillStyle = '#3d4555';
      g.fillRect(1, 1, 6, 14);
      g.fillStyle = '#20242e';
      g.fillRect(0, 15, 8, 1); // (a emenda entre duas chapas)
      g.fillStyle = '#6a7486';
      for (const [x, y] of [[1, 3], [6, 3], [1, 11], [6, 11]]) g.fillRect(x, y, 1, 1); // (os rebites)
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const cm = new THREE.MeshLambertMaterial({ map: tex });
    const tem = new Set([M0, ...PILARES.map((p) => [p.i, p.j])].map(([i, j]) => i + ',' + j));
    const galhos: [number, number, number, number][] = [
      [0, 2, 3, 2],
      [3, 2, 5, 2],
      [0, 2, 0, 0],
      [1, 2, 1, 1],
      [4, 2, 4, 1],
      [5, 2, 5, 1],
      [5, 2, 5, 4],
    ];
    const W = 0.2;
    const geos: THREE.BufferGeometry[] = [];
    for (const [i0, j0, i1, j1] of galhos) {
      const [ax, az] = xz(i0, j0);
      const [bx, bz] = xz(i1, j1);
      const L = Math.hypot(bx - ax, bz - az);
      const dx = (bx - ax) / L;
      const dz = (bz - az) / L;
      // os cortes: o tambor (meio metro em volta), o estrado (a coluna fica no meio dele), o pé do galho que sai de um nó sem tambor
      const cortes: [number, number][] = [];
      const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0));
      for (let k = 0; k <= n; k++) {
        const i = i0 + (Math.sign(i1 - i0) * k);
        const j = j0 + (Math.sign(j1 - j0) * k);
        const d = k * GRADE.passo;
        if (tem.has(i + ',' + j)) cortes.push([d - 0.52, d + 0.52]);
        else if (i === COLUNA[0] && j === COLUNA[1]) cortes.push([d - (ES.x1 - ES.x0) / 2 - 0.06, d + (ES.x1 - ES.x0) / 2 + 0.06]);
        else if (k === 0) cortes.push([-1, W / 2]);
      }
      cortes.sort((p, q) => p[0] - q[0]);
      let t0 = 0;
      const peca = (a: number, b: number) => {
        if (b - a < 0.08) return;
        const g = new THREE.PlaneGeometry(W, b - a);
        const uv = g.attributes.uv as THREE.BufferAttribute;
        for (let q = 0; q < uv.count; q++) uv.setY(q, uv.getY(q) * ((b - a) / 0.4));
        g.rotateX(-Math.PI / 2); // (o comprimento da chapa corre em -z)
        g.rotateY(Math.atan2(-dx, -dz));
        g.translate(ax + dx * (a + b) / 2, 0.018, az + dz * (a + b) / 2);
        geos.push(g);
      };
      for (const [c0, c1] of cortes) {
        if (c0 > t0) peca(t0, Math.min(c0, L));
        t0 = Math.max(t0, c1);
      }
      if (t0 < L) peca(t0, L);
    }
    const calha = new THREE.Mesh(mergeGeometries(geos)!, cm);
    calha.userData.noPlan = true;
    calha.receiveShadow = true;
    kit.group.add(calha);
  }

  // ══ O FURO (o canto sudeste da face 5) e A TAMPA dele ══
  // (o furo de sempre: o aro, o tubo, o céu; a luz e a poeira são desta sala, porque a TAMPA, uma laje redonda que corre dentro do tubo, fecha o céu
  // quando a máquina mexe, e só a Casa a abre)
  const FX = SALA.furo.x;
  const FZ = SALA.furo.z;
  holeRim(kit, FX, FZ, H, FR);
  {
    const tubeM = kit.brick([(2 * Math.PI * FR) / TEXM, 3.2 / TEXM], 0.75, 41);
    tubeM.side = THREE.BackSide;
    kit.group.add(new THREE.Mesh(new THREE.CylinderGeometry(FR, FR, 3.2, 24, 1, true).translate(FX, H + 1.6, FZ), tubeM));
    const sky = new THREE.Mesh(new THREE.CircleGeometry(FR + 0.05, 24), new THREE.MeshBasicMaterial({ color: 0xdfe6f0, fog: false }));
    sky.rotation.x = Math.PI / 2;
    sky.position.set(FX, H + 3.2, FZ);
    kit.group.add(sky);
  }
  // A TAMPA, vista de baixo (cenógrafo, §216): uma laje redonda cintada de ferro, com o olhal no meio, um dedo menor que o tubo; fechada, o céu
  // vaza em volta dela num ARO de luz fino (o furo continua lá em cima). Ela corre para dentro do RASGO escuro no lado do tubo.
  const TY = H + 1.0;
  const tampa = new THREE.Group();
  tampa.position.set(FX, TY, FZ);
  kit.group.add(tampa);
  {
    tampa.add(new THREE.Mesh(new THREE.CylinderGeometry(FR - 0.12, FR - 0.12, 0.18, 24), M.dressed));
    const cinta = new THREE.Mesh(new THREE.CylinderGeometry(FR - 0.1, FR - 0.1, 0.08, 24, 1, true), M.iron);
    cinta.position.y = -0.04;
    tampa.add(cinta);
    const olhal = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 4, 12), M.iron);
    olhal.position.y = -0.13;
    tampa.add(olhal);
    const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), M.iron);
    pino.position.y = -0.105;
    tampa.add(pino);
    // as duas barras de ferro em cruz na cara de baixo (leem como peça feita, de longe)
    for (const r of [0, Math.PI / 2]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2 * FR - 0.3, 0.035, 0.08), M.iron);
      b.position.y = -0.1;
      b.rotation.y = r;
      tampa.add(b);
    }
    // o rasgo: uma faixa escura no lado do tubo para onde a tampa corre
    const rasgo = new THREE.Mesh(new THREE.CylinderGeometry(FR - 0.012, FR - 0.012, 0.3, 16, 1, true, Math.PI / 2 - 1.05, 2.1), new THREE.MeshBasicMaterial({ color: 0x040507, side: THREE.BackSide }));
    rasgo.position.set(FX, TY, FZ);
    rasgo.userData.noPlan = true;
    kit.group.add(rasgo);
  }
  const aroLuzM = new THREE.MeshBasicMaterial({ color: 0xe8f0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const aroLuz = new THREE.Mesh(new THREE.RingGeometry(FR - 0.13, FR - 0.005, 32).rotateX(Math.PI / 2), aroLuzM);
  aroLuz.position.set(FX, TY + 0.1, FZ);
  aroLuz.userData.noPlan = true;
  aroLuz.renderOrder = 3;
  kit.group.add(aroLuz);
  const furoLuz = kit.light(FX, H - 0.8, FZ, 0xc8d8ff, 0);
  furoLuz.shadow = true; // (a luz que conta: o céu aberto faz a sombra dos espelhos no chão)
  furoLuz.range = 9;
  const coluna = lightShaft(kit.group, V(FX, H - 0.1, FZ), V(FX, FY, FZ), FR * 0.95, FR * 1.1, 0xe8eeff, 0);
  const colunaM = coluna.material as THREE.ShaderMaterial;
  const poeira = fineDust(kit.group, V(FX, H - 0.3, FZ), V(FX, 0.3, FZ), FR * 0.9, FR, 160, 0xe8eeff);

  // ══ O RECEPTOR (embaixo do furo: o espelho inclinado, sem telhado; gira com o eixo, sempre) ══
  // A COROA DENTADA de cada tambor (cenógrafo, §216): uma engrenagem de bronze em cima do tambor, presa ao eixo; gira com o espelho (o pilar
  // afundado desengata e ela para). As nove num desenho só (InstancedMesh), postas de novo só quando algum giro muda.
  const coroaG = (() => {
    const gs: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.33, 0.33, 0.05, 20, 1).toNonIndexed(), new THREE.CylinderGeometry(0.12, 0.12, 0.09, 10, 1).translate(0, 0.02, 0).toNonIndexed()];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      gs.push(new THREE.BoxGeometry(0.07, 0.05, 0.06).translate(0.35, 0, 0).rotateY(a).toNonIndexed());
    }
    // os quatro raios rebaixados (o olho lê a engrenagem girando pelos raios)
    for (let k = 0; k < 4; k++) gs.push(new THREE.BoxGeometry(0.42, 0.065, 0.05).rotateY((k * Math.PI) / 4).translate(0, 0.008, 0).toNonIndexed());
    for (const g of gs) g.deleteAttribute('uv');
    return mergeGeometries(gs)!;
  })();
  const coroas = new THREE.InstancedMesh(coroaG, bronzeVelho, NP + 1);
  coroas.userData.noPlan = true;
  coroas.userData.noCollide = true;
  coroas.frustumCulled = false;
  kit.group.add(coroas);
  const coroaXZ: [number, number][] = [];
  const pilarBase = (x: number, z: number) => {
    // o tambor no chão (com a coroa dentada do eixo em cima) e o rasgo do eixo
    const dr = new THREE.Mesh(new THREE.CylinderGeometry(PI.tambor, PI.tambor + 0.04, 0.34, 16), M.dressed);
    dr.position.set(x, 0.17, z);
    B.add(dr);
    // o aro de ferro do pé do tambor (um dedo acima do chão)
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(PI.tambor + 0.055, PI.tambor + 0.065, 0.06, 16, 1, true), M.iron);
    pe.position.set(x, 0.035, z);
    B.add(pe);
    coroaXZ.push([x, z]);
    boxes.push({ min: V(x - PI.tambor, 0, z - PI.tambor), max: V(x + PI.tambor, 0.34, z + PI.tambor) });
    rects.push([x - PI.tambor, z - PI.tambor, x + PI.tambor, z + PI.tambor]);
    kit.contact(x, z, 1.1, 1.1);
  };
  const [m0x, m0z] = xz(M0[0], M0[1]);
  pilarBase(m0x, m0z);
  const receptor = new THREE.Group();
  receptor.position.set(m0x, 0, m0z);
  kit.group.add(receptor);
  {
    receptor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, HEAD0 - 0.3, 8).translate(0, 0.3 + (HEAD0 - 0.3) / 2, 0), aco));
    receptor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 16).translate(0, HEAD0 + 0.02, 0), aco));
    // o espelho inclinado: a cara olha para cima e para a frente (+x do grupo, a direção da luz que sai); o grupo gira com o eixo
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.04), [costasM, costasM, costasM, costasM, espelhoM, costasM]);
    // (a cara olha para (1, 1, 0); a largura do espelho corre em z, entre as duas hastes, e ele se inclina no pino: um quadrado deitado, não um losango)
    plate.quaternion.setFromAxisAngle(V(0, 0, 1), Math.PI / 4).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2));
    plate.position.set(0, FY, 0);
    receptor.add(plate);
    // (a moldura de aço do espelho inclinado, atrás da cara: lê como peça, não como placa solta)
    const mold = new THREE.Mesh(
      mergeGeometries([
        new THREE.BoxGeometry(0.74, 0.04, 0.05).translate(0, 0.35, -0.03),
        new THREE.BoxGeometry(0.74, 0.04, 0.05).translate(0, -0.35, -0.03),
        new THREE.BoxGeometry(0.04, 0.74, 0.05).translate(0.35, 0, -0.03),
        new THREE.BoxGeometry(0.04, 0.74, 0.05).translate(-0.35, 0, -0.03),
      ])!,
      aco,
    );
    mold.quaternion.copy(plate.quaternion);
    mold.position.copy(plate.position);
    receptor.add(mold);
    for (const s of [-1, 1]) receptor.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, FY - HEAD0 + 0.2, 0.05).translate(0, (FY + HEAD0) / 2, s * 0.39), aco));
    // os pinos do eixo do espelho, nas duas hastes (é nele que o espelho se inclina)
    receptor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 8).rotateX(Math.PI / 2).translate(0, FY, 0), bronzeVelho));
  }
  boxes.push({ min: V(m0x - 0.5, HEAD0 - 0.2, m0z - 0.5), max: V(m0x + 0.5, FY + 0.32, m0z + 0.5) }, { min: V(m0x - 0.09, 0.3, m0z - 0.09), max: V(m0x + 0.09, HEAD0, m0z + 0.09) });

  // ══ OS OITO PILARES DE ESPELHO ══
  interface Pilar {
    id: string;
    x: number;
    z: number;
    m: number; // o giro (em passos de 45°, sem volta: o desenho anda até ele)
    ang: number; // o giro desenhado (rad)
    y: number; // quanto a cabeça desceu (0 em pé .. PI.desce afundado)
    cab: THREE.Group;
    telhado: THREE.Mesh;
    sock: Socket;
    roofBox: Box;
    bodyBox: Box;
    eixoBox: Box;
    peso: Peso; // o que está no telhado agora (lido a cada quadro)
  }
  const poeAltura = (p: Pilar, y: number) => {
    p.y = y;
    p.cab.position.y = -y;
    p.sock.y = PI.telhado - y;
    p.roofBox.min.y = PI.telhado - ROOF_T - y;
    p.roofBox.max.y = PI.telhado - y;
    p.bodyBox.min.y = HEAD0 - y;
    p.bodyBox.max.y = PI.telhado - ROOF_T - y;
    p.eixoBox.max.y = Math.max(0.34, HEAD0 - y);
  };
  const pilares: Pilar[] = PILARES.map((p, k) => {
    const [x, z] = xz(p.i, p.j);
    pilarBase(x, z);
    const cab = new THREE.Group();
    cab.position.set(x, 0, z);
    kit.group.add(cab);
    // o eixo (desce para dentro do tambor quando o pilar afunda), a base da cabeça, as duas hastes, o espelho de duas caras e o TELHADO (a placa
    // onde o Peso vai), que segura as hastes por cima
    // (cenógrafo, §216: o eixo de aço com dois colares de bronze; a cabeça é uma moldura de aço com o espelho dentro, o travessão de cima e o de
    // baixo, as hastes até o telhado; cada material num desenho por pilar)
    cab.add(new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(0.07, 0.07, HEAD0, 8).translate(0, HEAD0 / 2, 0), new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16).translate(0, HEAD0 + 0.02, 0)])!, aco));
    cab.add(
      new THREE.Mesh(
        mergeGeometries([new THREE.CylinderGeometry(0.1, 0.1, 0.06, 10).translate(0, HEAD0 - 0.06, 0), new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10).translate(0, 0.72, 0)])!,
        bronzeVelho,
      ),
    );
    const vira = new THREE.Group(); // (gira com o eixo)
    cab.add(vira);
    const ey0 = PI.espelho[0];
    const ey1 = PI.espelho[1];
    vira.add(new THREE.Mesh(new THREE.BoxGeometry(0.66, ey1 - ey0, 0.035).translate(0, (ey0 + ey1) / 2, 0), espelhoM));
    vira.add(
      new THREE.Mesh(
        mergeGeometries([
          new THREE.BoxGeometry(0.7, 0.04, 0.07).translate(0, ey0 - 0.01, 0),
          new THREE.BoxGeometry(0.7, 0.03, 0.06).translate(0, ey1 + 0.02, 0),
          ...[-1, 1].map((s) => new THREE.BoxGeometry(0.04, PI.telhado - ROOF_T - HEAD0, 0.07).translate(s * 0.35, (HEAD0 + PI.telhado - ROOF_T) / 2, 0)),
        ])!,
        aco,
      ),
    );
    const telhado = new THREE.Mesh(new THREE.BoxGeometry(2 * ROOF_HALF, ROOF_T, 2 * ROOF_HALF).translate(0, PI.telhado - ROOF_T / 2, 0), M.dressed);
    cab.add(telhado);
    // (o friso de bronze em cima do telhado gira com o espelho e corre na linha dele: do estrado se lê o giro de cada pilar)
    vira.add(new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.025, 0.06).translate(0, PI.telhado + 0.012, 0), bronzeHi));
    // (o número do pilar não está escrito em lugar nenhum: o jogador os nomeia como quiser; P1..P8 são do verificador)
    const sock: Socket = { x, y: PI.telhado, z, r: 0.34, face: 2 };
    telhado.userData.socket = sock;
    kit.surfaces.push(telhado);
    const roofBox: Box = { min: V(x - ROOF_HALF, PI.telhado - ROOF_T, z - ROOF_HALF), max: V(x + ROOF_HALF, PI.telhado, z + ROOF_HALF) };
    const bodyBox: Box = { min: V(x - 0.36, HEAD0, z - 0.36), max: V(x + 0.36, PI.telhado - ROOF_T, z + 0.36) };
    const eixoBox: Box = { min: V(x - 0.09, 0.3, z - 0.09), max: V(x + 0.09, HEAD0, z + 0.09) };
    boxes.push(roofBox, bodyBox, eixoBox);
    const m = INICIO.m[k];
    vira.rotation.y = -ang(m);
    cab.userData.vira = vira;
    return { id: p.id, x, z, m, ang: ang(m), y: 0, cab, telhado, sock, roofBox, bodyBox, eixoBox, peso: null };
  });

  // ══ O ESTRADO E O CONSOLE (no meio: a coluna dele barra a luz) ══
  wallBox(ES.x0, 0, ES.z0, ES.x1, ES.alto, ES.z1, M.dressed, false);
  rects.push([ES.x0, ES.z0, ES.x1, ES.z1, ES.alto]);
  boxes.push(...stairs(kit, { x0: EC.x0, x1: EC.x1, zLow: EC.zPe, zHigh: EC.zAlto, yLow: 0, yHigh: ES.alto, n: EC.n }));
  // (os lados da escada: de baixo não se entra nela pelo lado, a não ser nos dois primeiros degraus)
  rects.push([EC.x0 - 0.08, EC.zAlto, EC.x0, EC.zPe - 0.3, ES.alto], [EC.x1, EC.zAlto, EC.x1 + 0.08, EC.zPe - 0.3, ES.alto]);
  // o guarda-corpo (menos na boca da escada)
  const GC = ES.alto + 1.0;
  const railRect = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.06, z1 - z0, M.iron, (x0 + x1) / 2, GC, (z0 + z1) / 2);
    rects.push([x0, z0, x1, z1, GC]);
    boxes.push({ min: V(x0, ES.alto, z0), max: V(x1, GC, z1) });
  };
  railRect(ES.x0, ES.z0, ES.x1, ES.z0 + 0.06);
  railRect(ES.x0, ES.z0, ES.x0 + 0.06, ES.z1);
  railRect(ES.x1 - 0.06, ES.z0, ES.x1, ES.z1);
  railRect(ES.x0, ES.z1 - 0.06, EC.x0, ES.z1);
  railRect(EC.x1, ES.z1 - 0.06, ES.x1, ES.z1);
  for (const [px, pz] of [[ES.x0 + 0.03, ES.z0 + 0.03], [ES.x1 - 0.03, ES.z0 + 0.03], [ES.x0 + 0.03, ES.z1 - 0.03], [ES.x1 - 0.03, ES.z1 - 0.03], [EC.x0, ES.z1 - 0.03], [EC.x1, ES.z1 - 0.03]] as const)
    B.stone(0.06, 1.0, 0.06, M.iron, px, ES.alto + 0.5, pz);
  // a coluna do console (o eixo da máquina sobe por ela) e o tampo de ferro com as três teclas, virado para a escada
  const CX = (ES.x0 + ES.x1) / 2;
  const CZ = (ES.z0 + ES.z1) / 2;
  B.stone(0.5, 0.95, 0.5, M.dressed, CX, ES.alto + 0.475, CZ);
  // (cenógrafo, §216) o CONSOLE como peça de culto e de máquina: o plinto lavrado, o capitel atrás do tampo (não cobre as teclas), a moldura de
  // bronze do tampo e, na coluna, a COROA do eixo, que gira com o receptor (é o mesmo eixo: aperta-se aqui, gira lá)
  B.stone(0.74, 0.17, 0.74, M.dressed, CX, ES.alto + 0.035, CZ);
  B.stone(0.62, 0.08, 0.5, M.dressed, CX, ES.alto + 0.98, CZ - 0.06);
  boxes.push({ min: V(CX - 0.37, ES.alto, CZ - 0.37), max: V(CX + 0.37, ES.alto + 0.12, CZ + 0.37) }, { min: V(CX - 0.31, ES.alto + 0.94, CZ - 0.31), max: V(CX + 0.31, ES.alto + 1.02, CZ + 0.19) });
  const coroaConsole = new THREE.Mesh(coroaG, bronzeVelho);
  coroaConsole.scale.set(1.25, 1.2, 1.25);
  coroaConsole.position.set(CX, ES.alto + 0.5, CZ);
  coroaConsole.userData.noPlan = true;
  kit.group.add(coroaConsole);
  boxes.push({ min: V(CX - 0.48, ES.alto + 0.46, CZ - 0.48), max: V(CX + 0.48, ES.alto + 0.54, CZ + 0.48) });
  boxes.push({ min: V(CX - 0.25, ES.alto, CZ - 0.25), max: V(CX + 0.25, ES.alto + 1.2, CZ + 0.25) });
  rects.push([CX - 0.54, CZ - 0.3, CX + 0.54, CZ + 0.36, ES.alto + 1.4]);
  const PN = { x: CX, y: ES.alto + 1.12, z: CZ + 0.27, n: V(0, 0, 1) };
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.46, 0.06), lambert(null, 0x2d3140));
  tampo.position.set(PN.x, PN.y, PN.z - 0.03);
  kit.group.add(tampo);
  kit.surfaces.push(tampo);
  boxes.push({ min: V(PN.x - 0.5, PN.y - 0.24, PN.z - 0.07), max: V(PN.x + 0.5, PN.y + 0.24, PN.z + 0.06) });
  // a moldura de bronze do tampo (fora dele: nada na frente das teclas nem das palavras)
  for (const [w, h, x, y] of [[1.06, 0.04, 0, 0.25], [1.06, 0.04, 0, -0.25], [0.04, 0.46, -0.51, 0], [0.04, 0.46, 0.51, 0]] as const) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), bronzeVelho);
    m.position.set(PN.x + x, PN.y + y, PN.z - 0.03);
    B.add(m);
  }
  // A LÂMPADA DO CONSOLE: uma lanterna pendurada do teto, um pouco à frente do tampo, alta (a 1,9 m das palavras e acima delas). É o quente
  // da sala até a luz chegar ao disco.
  boxes.push(lanterna(kit, B, M.chain, CX, 4.4, CZ + 0.9, { hang: 3.2, k: 9, range: 6, glow: 0.5 }).box); // (o ferro claro das correntes: a corrente lê contra a rocha escura)
  const TECLAS = ['mais', 'menos', 'abrir'];
  const keyX = [-0.3, -0.06, 0.3]; // (ABRIR afastada das outras duas)
  const teclaCara = lambert(null, 0x8b93a3);
  const teclaLado = lambert(null, 0x4a5162);
  const teclas = TECLAS.map((w, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.06), [teclaLado, teclaLado, teclaLado, teclaLado, teclaCara, teclaLado]);
    const p = V(PN.x + keyX[i], PN.y - 0.11, PN.z + 0.02);
    m.position.copy(p);
    kit.group.add(m);
    const ins = makeInscription(kit.group, { words: [w], x: PN.x + keyX[i], y: PN.y + 0.08, z: PN.z + 0.005, nx: 0, nz: 1, size: 0.13, frame: true, age: 0.15, seed: 1500 + i }, []);
    kit.inscriptions.push(ins);
    return { w, m, p };
  });

  // ══ O DISCO DA PORTA (bronze; sobe com a porta quando ela abre) ══
  // (cenógrafo, §216) a cara do disco: bronze batido com dois sulcos e o miolo; aceso, os anéis e o miolo brilham e os sulcos ficam escuros
  const discoTex = pixTex(32, 32, 1571, (g) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const r = Math.hypot(x - 15.5, y - 15.5) / 15.5;
        let k = 0.78 + 0.22 * (1 - r) + (dith(x, y) - 0.5) * 0.1;
        if ((r > 0.6 && r < 0.68) || (r > 0.86 && r < 0.93) || (r > 0.24 && r < 0.3)) k = 0.28; // (os sulcos)
        if (r < 0.24) k = 1.05;
        g.fillStyle = `rgb(${Math.round(Math.min(255, 190 * k))},${Math.round(Math.min(255, 150 * k))},${Math.round(Math.min(255, 92 * k))})`;
        g.fillRect(x, y, 1, 1);
      }
  });
  const discoM = new THREE.MeshLambertMaterial({ map: discoTex, color: 0xb8b0a4, emissive: 0x000000, emissiveMap: discoTex });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(DC.r, DC.r, 0.06, 28), [bronze, discoM, bronze]);
  const discoBrilho = kit.flameGlow(DC.x - 0.14, DC.y, DC.z, 1.7, 0xffd890);
  discoBrilho.material.opacity = 0;
  disco.rotation.z = Math.PI / 2;
  disco.position.set(DC.x, DC.y, DC.z);
  kit.group.add(disco);
  const discoAro = new THREE.Mesh(new THREE.TorusGeometry(DC.r + 0.02, 0.035, 6, 28), bronzeHi);
  discoAro.rotation.y = Math.PI / 2;
  discoAro.position.set(DC.x - 0.02, DC.y, DC.z);
  kit.group.add(discoAro);
  const discoLuz = kit.light(DC.x - 0.6, DC.y, DC.z, 0xfff0c8, 0);

  // ══ A LUZ (os trechos do caminho, refeitos quando o caminho muda) ══
  // A ARTE (cenógrafo, §216): o feixe é um FIO claro (o núcleo) dentro de um tubo macio de luz (o halo, que some nas bordas, sem casca, com um
  // tremor que corre ao longo dele), e a poeira fina dentro; em cada espelho onde ela vira, um BRILHO que estoura quando a frente da luz chega e
  // fica aceso; e a FRENTE da luz, enquanto anda (o ABRIR aceito), é uma faísca com uma luz de verdade que acende cada pilar por onde passa.
  const luzG = new THREE.Group();
  kit.group.add(luzG);
  const nucleoM = new THREE.MeshBasicMaterial({ color: 0xfff4dc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const haloM = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: { value: 0 }, uDim: { value: 1 }, uK: { value: 0 }, uColor: { value: new THREE.Color(0xe4ecff) } }),
      vertexShader: `
        ${FOG_PARS}
        varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vFog;
        void main(){
          vec4 w = modelMatrix * vec4(position, 1.0);
          vec4 mv = viewMatrix * w;
          vW = w.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          vV = cameraPosition - w.xyz;
          vFog = ${fogFade('-mv.z')};
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uT; uniform float uK; uniform float uDim; uniform vec3 uColor;
        varying vec3 vN; varying vec3 vV; varying vec3 vW; varying float vFog;
        void main(){
          vec3 n = normalize(vN);
          float e = abs(dot(n, normalize(vV)));
          e = e * e;
          float run = 0.82 + 0.18 * sin(uT * 3.3 - (vW.x + vW.z) * 2.1);
          gl_FragColor = vec4(uColor, uK * e * run * vFog * uDim);
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: true,
    }),
  );
  let trechos: { a: THREE.Vector3; b: THREE.Vector3; len: number; core: THREE.Mesh; halo: THREE.Mesh; po: THREE.Points; at: number }[] = [];
  let luzLen = 0; // quanto da luz já andou (m)
  let luzTotal = 0;
  let pausaT = 0; // (s: a luz parada num espelho, antes de seguir)
  const LUZ_VEL = 8; // m/s (cenógrafo, §216: a luz anda devagar e para um instante em cada espelho)
  const LUZ_PAUSA = 0.28;
  let luzAcabaNoDisco = false;
  // os brilhos: o do receptor (a luz do céu caindo nele), um por espelho onde ela vira, o do fim (quando ela para num fio, num dado, na coluna)
  // (o brilho da luz do céu: branco, não o morno das chamas)
  const brilhoTex = pixTex(24, 24, 1591, (g) => {
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5) / 11.5;
        if (d >= 1) continue;
        // (o miolo e uma cruz fina: brilho de metal, não de fogo)
        const cruz = Math.max(0, 1 - Math.min(Math.abs(x - 11.5), Math.abs(y - 11.5)) / 1.2) * (1 - d) * 0.8;
        const lvl = Math.floor(Math.min(1, (1 - d) ** 2.4 + cruz) * 4 + dith(x, y)) / 4;
        if (lvl <= 0) continue;
        g.fillStyle = `rgba(255,${Math.round(236 + 19 * lvl)},${Math.round(210 + 45 * lvl)},${lvl})`;
        g.fillRect(x, y, 1, 1);
      }
  });
  const brilho = (size: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 }));
    s.scale.set(size, size, 1);
    s.renderOrder = 4;
    s.visible = false;
    s.userData.noPlan = true;
    kit.group.add(s);
    return s;
  };
  const brilhoRec = brilho(0.9);
  brilhoRec.position.set(xz(M0[0], M0[1])[0], FY, xz(M0[0], M0[1])[1]);
  const brilhos = Array.from({ length: 10 }, () => brilho(0.95));
  let brilhoAt: number[] = [];
  const brilhoFim = brilho(0.7);
  // a frente da luz: a faísca e a luz de verdade que anda com ela
  const frente = brilho(0.8);
  const frenteLuz = kit.light(0, FY, 0, 0xfff2d8, 0);
  frenteLuz.range = 4.5;
  const marcaM = new THREE.MeshBasicMaterial({ color: 0xfff2d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const fimDoTraco = (r: Traco): THREE.Vector3[] => {
    const pts = r.pts.map(([i, j]) => {
      const [x, z] = xz(i, j);
      return V(x, FY, z);
    });
    const last = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const dir = last.clone().sub(prev).normalize();
    if (r.fim === 'disco') last.set(DC.x - 0.04, FY, DC.z);
    else if (r.fim === 'parede') {
      // até a parede, na direção em que ela ia
      const tx = dir.x > 0 ? (X1 - prev.x) / dir.x : dir.x < 0 ? (X0 - prev.x) / dir.x : Infinity;
      const tz = dir.z > 0 ? (Z1 - prev.z) / dir.z : dir.z < 0 ? (Z0 - prev.z) / dir.z : Infinity;
      last.copy(prev).addScaledVector(dir, Math.min(tx, tz) - 0.02);
    } else if (r.fim === 'coluna') last.addScaledVector(dir, -0.28);
    else if (r.fim === 'dado') last.addScaledVector(dir, -0.24);
    else if (r.fim === 'receptor') last.addScaledVector(dir, -0.4);
    return pts;
  };
  let marca: THREE.Mesh | null = null; // (onde a luz bate na parede: a mancha clara)
  let fimTipo: Traco['fim'] = 'parede';
  const montaLuz = (r: Traco) => {
    for (const t of trechos) {
      luzG.remove(t.core, t.halo, t.po);
      t.core.geometry.dispose();
      t.halo.geometry.dispose();
      t.po.geometry.dispose();
      (t.po.material as THREE.Material).dispose();
    }
    trechos = [];
    const pts = fimDoTraco(r);
    let acc = 0;
    brilhoAt = [];
    for (let s = 0; s + 1 < pts.length; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      const len = a.distanceTo(b);
      if (len < 0.01) continue;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6, 1, true), nucleoM);
      const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 12, 1, true), haloM);
      for (const m of [core, halo]) {
        m.userData.noPlan = true;
        m.userData.noCollide = true;
        m.renderOrder = 3;
        luzG.add(m);
      }
      const po = fineDust(luzG, a, b, 0.11, 0.11, Math.max(8, Math.round(len * 14)), 0xfff2dc, 0.85);
      po.userData.noPlan = true;
      po.visible = false;
      // (o brilho do espelho onde este trecho começa: todos menos o do receptor)
      if (s > 0 && brilhoAt.length < brilhos.length) {
        brilhos[brilhoAt.length].position.copy(a);
        brilhoAt.push(acc);
      }
      trechos.push({ a, b, len, core, halo, po, at: acc });
      acc += len;
    }
    luzTotal = acc;
    luzAcabaNoDisco = r.fim === 'disco';
    fimTipo = r.fim;
    brilhoFim.position.copy(pts[pts.length - 1]);
    if (marca) {
      luzG.remove(marca);
      marca.geometry.dispose();
      marca = null;
    }
    if (r.fim === 'parede') {
      const p = pts[pts.length - 1];
      marca = new THREE.Mesh(new THREE.CircleGeometry(0.32, 16), marcaM);
      const d = p.clone().sub(pts[pts.length - 2]).normalize();
      marca.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone().negate());
      marca.position.copy(p).addScaledVector(d, -0.01);
      marca.userData.noPlan = true;
      luzG.add(marca);
    }
  };
  const desenhaLuz = (k: number) => {
    const Y = V(0, 1, 0);
    for (const t of trechos) {
      const vis = Math.max(0, Math.min(t.len, luzLen - t.at));
      const on = vis > 0.01 && k > 0.01;
      t.core.visible = t.halo.visible = on;
      t.po.visible = on && vis >= t.len - 0.01;
      if (!on) continue;
      const dir = t.b.clone().sub(t.a).normalize();
      for (const m of [t.core, t.halo]) {
        m.scale.set(1, vis, 1);
        m.quaternion.setFromUnitVectors(Y, dir);
        m.position.copy(t.a).addScaledVector(dir, vis / 2);
      }
    }
    nucleoM.opacity = 0.7 * k;
    haloM.uniforms.uK.value = 0.22 * k;
    if (marca) marcaM.opacity = luzLen >= luzTotal - 0.01 ? 0.45 * k : 0;
    // os brilhos: o do receptor sempre que há luz; o de cada espelho estoura quando a frente chega (a 14 m/s, ~0,3 s) e fica
    brilhoRec.visible = k > 0.01;
    brilhoRec.material.opacity = 0.38 * k;
    for (let i = 0; i < brilhos.length; i++) {
      const at = brilhoAt[i];
      const on = at !== undefined && luzLen >= at && k > 0.01;
      brilhos[i].visible = on;
      if (!on) continue;
      const pop = Math.exp(-((luzLen - at) / 14) * 5);
      brilhos[i].material.opacity = k * (0.42 + 0.5 * pop);
      const sc = 0.95 * (1 + 0.9 * pop);
      brilhos[i].scale.set(sc, sc, 1);
    }
    const chegou = luzLen >= luzTotal - 0.01;
    brilhoFim.visible = chegou && k > 0.01 && fimTipo !== 'parede' && fimTipo !== 'disco';
    brilhoFim.material.opacity = 0.45 * k;
    // a frente, enquanto anda
    const andando = k > 0.01 && luzLen > 0 && !chegou;
    frente.visible = andando;
    frenteLuz.intensity = andando ? 16 * k : 0;
    if (andando) {
      const t = trechos.find((q) => luzLen >= q.at && luzLen <= q.at + q.len) ?? trechos[trechos.length - 1];
      if (t) {
        frente.position.copy(t.a).addScaledVector(t.b.clone().sub(t.a).normalize(), Math.min(t.len, luzLen - t.at));
        frenteLuz.pos.copy(frente.position);
      }
      frente.material.opacity = 0.85 * k;
    }
  };
  // a MANCHA QUEIMADA na parede do fundo, onde a luz do começo bate há tanto tempo
  {
    const r0 = traca(INICIO.m0, INICIO.m, new Array(NP).fill(null));
    const pts = fimDoTraco(r0);
    const p = pts[pts.length - 1];
    if (r0.fim === 'parede' && Math.abs(p.z - Z0) < 0.1) kit.soot(p.x, FY - 0.6, Z0 + 0.03, 0, 1, 0.8, 1.4);
  }

  // ══ A LUZ DA SALA (cenógrafo, §216: saíram as quatro tochas, que deixavam tudo quente e marrom) ══
  // O frio do fundo: uma luz alta e larga sobre a grade (é ela que acende os telhados e os frisos, vistos do estrado, com a tampa fechada), uma
  // fraca na entrada e uma na parede da porta (o disco lê como bronze apagado, no frio: o quente dele é a recompensa). O QUENTE é só a lâmpada
  // do console e, no fim, o disco.
  kit.light(4.5, 6.4, -3.8, 0x9cb0da, 19).range = 12;
  kit.light(0.4, 3.0, 0.4, 0x7d90bc, 4).range = 6;
  kit.light(12.4, 2.9, -3.5, 0x8498c6, 6).range = 5.5;
  // (o caminho gasto: da entrada ao pé da escada do estrado, e a volta pela grade até a porta)
  // (frio: o gasto do kit é morno, e somado no chão frio vira ocre na paleta do capítulo, §214)
  {
    const wm = new THREE.MeshBasicMaterial({ map: wearTexture(), color: 0x1a202a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const gasto = (pts: [number, number][], w: number) => {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, az] = pts[i];
        const [bx, bz] = pts[i + 1];
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w, Math.hypot(bx - ax, bz - az) + 0.3), wm);
        p.rotation.set(-Math.PI / 2, 0, Math.atan2(bx - ax, -(bz - az)));
        p.position.set((ax + bx) / 2, 0.015 + i * 0.002, (az + bz) / 2);
        p.renderOrder = 1;
        p.userData.noPlan = true;
        kit.group.add(p);
      }
    };
    gasto([[0, 1.6], [1.9, 0.6], [EC.x0 + 0.5, EC.zPe + 0.2]], 1.1);
    gasto([[EC.x1 - 0.2, EC.zPe + 0.3], [8.6, -1.6], [11.3, -3.5], [13.4, -3.5]], 0.9);
  }
  // a umidade: o canto do furo (a chuva desce pelo tubo e escorre pela parede) e o pé da parede do fundo
  kit.damp(X0, 0.5, FZ + 1.6, 1, 0, 1.8);
  kit.damp(X0, 0.5, FZ - 1.9, 1, 0, 1.4);
  kit.damp(2.2, 0.4, Z0, 0, 1, 1.5);
  kit.puddle(FX - 0.95, FZ + 0.95, 0.9, 0.6);

  B.flush(kit);
  kit.bake();

  // as coroas: a 1ª é a do receptor, as outras na ordem dos pilares (só reescritas quando algum giro mudou)
  const cq = new THREE.Quaternion();
  const cm4 = new THREE.Matrix4();
  const cUm = V(1, 1, 1);
  const cY = V(0, 1, 0);
  let coroaSig = '';
  const poeCoroas = () => {
    const sig = m0Ang.toFixed(3) + pilares.map((p) => p.ang.toFixed(3)).join();
    if (sig === coroaSig) return;
    coroaSig = sig;
    for (let k = 0; k <= NP; k++) {
      const a = k === 0 ? m0Ang : pilares[k - 1].ang;
      const [x, z] = coroaXZ[k];
      cq.setFromAxisAngle(cY, -a);
      coroas.setMatrixAt(k, cm4.compose(V(x, 0.36, z), cq, cUm));
    }
    coroas.instanceMatrix.needsUpdate = true;
    coroaConsole.rotation.y = -m0Ang * 0.5;
  };

  // ══ O ESTADO ══
  let m0 = INICIO.m0; // o giro do receptor
  let m0Ang = ang(m0);
  let ceu = 1; // a tampa: 1 aberta .. 0 fechada
  let demo = true; // nada mexeu desde o começo: o céu fica aberto (a luz do começo)
  let solved = false;
  let luzK = 1; // a luz (0..1)
  let abrindo = false; // ABRIR aceito: o céu abre, a luz anda, o disco acende, a porta abre
  let discoK = 0;
  let eK = 0;
  let girando = 0; // s: o eixo ainda gira (as teclas esperam)
  let ultimoSig = '';
  let ceuSom = 1; // (o rumo da tampa que já soou)
  const traco = () =>
    traca(
      m0,
      pilares.map((p) => p.m),
      pilares.map((p) => p.peso),
    );
  const dadoNo = (p: Pilar) => {
    const d = ctx.die;
    if (d.state !== 'rest' && d.state !== 'placing') return false;
    const top = PI.telhado - p.y;
    return Math.abs(d.pos.x - p.x) < ROOF_HALF + 0.05 && Math.abs(d.pos.z - p.z) < ROOF_HALF + 0.05 && d.pos.y > top - 0.15 && d.pos.y < top + R_DIE + 0.3;
  };
  const ecoNo = (p: Pilar) => {
    const e = ctx.eco;
    return e.here && e.face === 2 && Math.abs(e.pos.x - p.x) < ROOF_HALF + 0.05 && Math.abs(e.pos.z - p.z) < ROOF_HALF + 0.05 && e.pos.y > PI.telhado - PI.desce - 0.3 && e.pos.y < PI.telhado + R_DIE + 0.45;
  };
  const lePesos = () => {
    for (const p of pilares) {
      const dado = dadoNo(p) && ctx.die.state === 'rest';
      const pesa = (dado && ctx.die.face === 2) || ecoNo(p);
      p.peso = !pesa ? null : dado ? 'd' : 'e';
    }
  };
  const fechaCeu = () => {
    demo = false; // (o som da tampa: no `update`, quando o céu muda de rumo; sonoplasta, §216)
  };
  const poeInicio = () => {
    m0 = INICIO.m0;
    m0Ang = ang(m0);
    receptor.rotation.y = -m0Ang;
    for (const [k, p] of pilares.entries()) {
      p.m = INICIO.m[k];
      p.ang = ang(p.m);
      (p.cab.userData.vira as THREE.Group).rotation.y = -p.ang;
      poeAltura(p, 0);
      p.peso = null;
    }
    ceu = 1;
    demo = true;
    solved = false;
    abrindo = false;
    discoK = 0;
    eK = 0;
    girando = 0;
    luzK = 1;
    ultimoSig = '';
    door.setOpen(0);
    disco.position.y = DC.y;
    discoAro.position.y = DC.y;
    discoM.emissive.setHex(0x000000);
    discoLuz.intensity = 0;
  };
  poeInicio();
  poeCoroas();

  // ══ O CONSOLE (a lousa-painel do motor: «Tocar o console», toca-se a tecla) ══
  const toque = (i: number) => {
    if (i < 0 || solved || abrindo || ctx.dark() > 0) return;
    const w = TECLAS[i];
    if (!w) return;
    // (sonoplasta, §216) a tecla de pedra: a mesma para as três (o ABRIR só um pouco mais grave), aceito ou recusado
    ctx.sfx('maquina', w === 'abrir' ? 'abrir' : 'tecla', teclas[i].p);
    if (w === 'abrir') {
      // O JULGAMENTO: a Casa olha o caminho que a luz faria
      lePesos();
      const r = traco();
      if (r.ok) {
        abrindo = true;
        solved = true;
        luzLen = 0;
        pausaT = 0;
        montaLuz(r);
      } else ctx.recusa();
      return;
    }
    const s = w === 'mais' ? 1 : -1;
    fechaCeu();
    lePesos();
    m0 += s;
    for (const p of pilares) if (!p.peso) p.m += s;
    ctx.sfx('maquina', 'giro', V(CX, 0.5, CZ)); // (um dente do eixo por toque; o mesmo quantos pilares girem)
    girando = 0.55; // (a tecla não espera: o desenho alcança o giro)
  };
  const alvosP: PainelAlvo[] = teclas.map((t) => ({ p: t.p.clone(), n: PN.n.clone() }));
  const painel: Painel = {
    center: (out) => out.set(PN.x, PN.y, PN.z),
    normal: PN.n,
    span: 0.36,
    pick: 0.12,
    alvos: () => alvosP,
    ativo: () => !solved && !abrindo,
    toque,
    rotulo: T('Tocar o console', 'Touch the console', 'Tocar la consola'),
    dica: { pc: T('Clique numa tecla', 'Click a key', 'Haz clic en una tecla'), toque: T('Toque numa tecla', 'Tap a key', 'Toca una tecla') },
  };
  tampo.userData.painel = painel;

  const poeResolvida = (filme = false) => {
    m0 = SALA.alvo.m0;
    m0Ang = ang(m0);
    receptor.rotation.y = -m0Ang;
    for (const p of pilares) {
      const a = (SALA.alvo.m as Record<string, number>)[p.id];
      if (a !== undefined) {
        p.m = a;
        p.ang = ang(a);
        (p.cab.userData.vira as THREE.Group).rotation.y = -p.ang;
      }
      p.peso = p.id === SALA.alvo.eco ? 'e' : null;
      poeAltura(p, p.peso ? PI.desce : 0);
    }
    solved = true;
    abrindo = true;
    demo = false;
    ceu = filme ? 0 : 1;
    montaLuz(traco());
    luzLen = filme ? 0 : luzTotal;
    pausaT = 0;
    discoK = filme ? 0 : 1;
    eK = filme ? 0 : 1;
    door.setOpen(eK);
    disco.position.y = DC.y + eK * (ARCH_TOP + 0.2);
    discoAro.position.y = disco.position.y;
  };

  const estado = () => ({
    receptor: ((m0 % 8) + 8) % 8,
    espelhos: pilares.map((p) => ((p.m % 8) + 8) % 8),
    afundados: pilares.map((p) => p.peso),
    ceu: +ceu.toFixed(2),
    porta: +eK.toFixed(2),
    resolvida: solved,
  });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__sozinha = {
      estado,
      toque,
      traco: () => {
        lePesos();
        return traco();
      },
      // (testes de arte) a cena do ABRIR aceito, do começo (a tampa fechada, a luz por andar); sem o eco de verdade: P5 afundado de enfeite
      filme: () => poeResolvida(true),
      // (testes) onde fica cada telhado, para pôr o dado com __mdd.drop
      telhado: (id: string) => {
        const p = pilares.find((q) => q.id === id)!;
        return { x: p.x, y: PI.telhado - p.y, z: p.z };
      },
    };

  // o chão: o estrado e a escada
  const groundY = (x: number, z: number, feet = 0) => {
    if (x > ES.x0 && x < ES.x1 && z > ES.z0 && z < ES.z1 && feet > ES.alto - 0.6) return ES.alto;
    if (x > EC.x0 && x < EC.x1 && z < EC.zPe && z >= EC.zAlto) {
      const y = ((EC.zPe - z) / (EC.zPe - EC.zAlto)) * ES.alto;
      const step = Math.ceil((y / ES.alto) * EC.n - 1e-6) * (ES.alto / EC.n);
      return feet < y - 1.2 ? 0 : step;
    }
    return 0;
  };

  return {
    chapter: 3,
    eco: true,
    name: 'Sozinha',
    subtitle: T('Saíram todos.', "Everyone's gone out.", 'Salieron todos.'), // (narrador, §216: o lugar vazio, com o humor seco do fio do capítulo (a visita, a vizinhança, a rua); conversa com o nome, «Sozinha», que vem da p33. Nada de espelho, luz nem de quantos são precisos. Revisão de continuidade, 15/12: era «Ninguém em casa.», o nome da s8 na tela nos três idiomas; docs/REVISAO_HISTORIA_CAP1-3.md)
    theme: 'eco',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    skyHoles: [[FX, FZ]],
    start: new THREE.Vector3(en.at, 0, Z1 - 1.2),
    startYaw: 0,
    fog: { color: '#05070c', near: 9, far: 32 },
    ambient: { color: 0x7e8eb4, intensity: 1.8 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    sockets: pilares.map((p) => p.sock),
    // (sonoplasta, §216) o quarto: cantaria fria e alta (8 m), o eco claro e um pouco mais de reflexão de perto (paredes de pedra lavrada) e o
    // chão-teto devolvendo de leve; com o céu aberto, um fio de vento embaixo do furo (com a tampa fechada, nada)
    ambience: {
      size: 0.8,
      wind: (x, z) => 0.05 + ceu * 0.3 * Math.max(0, 1 - Math.hypot(x - FX, z - FZ) / 4),
      quarto: { verbLP: 7000, sizeK: 1, nearK: 1.15, shaft: 0.2, shaftT: 0.05, windTone: 1.15, dripBase: 0.02 },
    },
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
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z < Z0 + R) b('z', Z0 + R, 1);
      else if (p.z > Z1 - R) b('z', Z1 - R, -1);
    },
    groundY,
    dieFloor: (x, z) => groundY(x, z, 9),
    holdsDie: () => pilares.some((p) => dadoNo(p)),
    update(dt, t) {
      kit.tick(dt, t);
      colunaM.uniforms.uT.value = t;
      // os pesos nos telhados (o dado de Peso parado, o eco do Peso)
      if (!solved) {
        const antes = pilares.map((p) => p.peso);
        lePesos();
        if (pilares.some((p, k) => !!p.peso !== !!antes[k])) {
          fechaCeu();
          for (const [k, p] of pilares.entries()) if (!!p.peso !== !!antes[k] && ctx.here()) ctx.sfx('maquina', p.peso ? 'afunda' : 'sobe', V(p.x, 1, p.z));
        }
      }
      // os pilares: a cabeça desce com o Peso (e o dado vai junto), e gira até o giro dela
      for (const p of pilares) {
        const alvo = p.peso ? PI.desce : 0;
        if (p.y !== alvo) {
          const ny = p.y < alvo ? Math.min(alvo, p.y + dt * 2.2) : Math.max(alvo, p.y - dt * 2.2);
          const dy = ny - p.y;
          if (ctx.die.state === 'rest' && dadoNo(p)) ctx.die.pos.y -= dy;
          poeAltura(p, ny);
        }
        const ta = ang(p.m);
        if (p.ang !== ta) {
          p.ang = p.ang < ta ? Math.min(ta, p.ang + dt * 2.4) : Math.max(ta, p.ang - dt * 2.4);
          (p.cab.userData.vira as THREE.Group).rotation.y = -p.ang;
        }
      }
      {
        const ta = ang(m0);
        if (m0Ang !== ta) {
          m0Ang = m0Ang < ta ? Math.min(ta, m0Ang + dt * 2.4) : Math.max(ta, m0Ang - dt * 2.4);
          receptor.rotation.y = -m0Ang;
        }
      }
      if (girando > 0) girando -= dt;
      // o céu: aberto no começo (a luz do começo) e depois do ABRIR aceito; fechado no resto
      const ceuAlvo = demo || abrindo || solved ? 1 : 0;
      // (sonoplasta, §216) a tampa corre quando o céu muda de rumo: fecha no 1º mexer da máquina, abre no ABRIR aceito e no recomeço
      if (ceuAlvo !== ceuSom) {
        ceuSom = ceuAlvo;
        if (ctx.here() && ctx.dark() === 0) ctx.sfx('maquina', ceuAlvo ? 'tampaAbre' : 'tampaFecha', V(FX, H - 0.5, FZ)); // (no recomeço, no escuro da recusa, a sala volta calada)
      }
      if (ceu !== ceuAlvo) ceu = ceuAlvo > ceu ? Math.min(1, ceu + dt / 0.9) : Math.max(0, ceu - dt / 0.5);
      tampa.position.x = FX + ceu * (FR * 2 + 0.3);
      tampa.visible = ceu < 0.99;
      // (cenógrafo) fechada, o céu vaza num aro fino em volta da tampa, e um resto de luz fria desce pelo tubo (sem feixe: a luz não sai do receptor)
      aroLuzM.opacity = 0.9 * Math.max(0, 1 - ceu * 3);
      aroLuz.visible = ceu < 0.33;
      furoLuz.intensity = 30 * ceu + 2.5 * (1 - ceu);
      colunaM.uniforms.uK.value = 0.085 * ceu;
      poeira.visible = ceu > 0.15;
      // a luz: no começo, o caminho de agora (ele só muda quando o céu já fechou); no ABRIR aceito, ela anda até o disco
      if (demo) {
        lePesos();
        const r = traco();
        const sig = r.pts.join(';');
        if (sig !== ultimoSig) {
          ultimoSig = sig;
          montaLuz(r);
          luzLen = 999;
        }
      }
      if (abrindo && ceu > 0.6 && luzLen < luzTotal) {
        if (pausaT > 0) pausaT -= dt;
        else {
          const nx = luzLen + dt * LUZ_VEL;
          const esp = brilhoAt.find((a) => a > luzLen + 1e-4 && a <= nx);
          // (sonoplasta, §216) a luz sai do receptor e chega a cada espelho: uma nota baixa, subindo
          if (luzLen === 0 && ctx.here()) ctx.sfx('maquina', 'b0', V(FX, FY, FZ));
          if (esp !== undefined) {
            luzLen = esp;
            pausaT = LUZ_PAUSA;
            const i = brilhoAt.indexOf(esp);
            if (ctx.here()) ctx.sfx('maquina', 'b' + (i + 1), brilhos[i].position);
          } else luzLen = Math.min(luzTotal, nx);
        }
      }
      luzK = Math.max(0, Math.min(1, (ceu - 0.4) / 0.5));
      desenhaLuz(luzK);
      // o disco acende quando a luz chega nele; meio segundo depois, a porta sobe
      if (abrindo && luzAcabaNoDisco && luzLen >= luzTotal - 0.01) {
        if (discoK === 0) ctx.sfx('maquina', 'disco', V(DC.x, DC.y, DC.z));
        discoK = Math.min(1, discoK + dt / 0.6);
        if (discoK >= 1 && eK === 0) {
          ctx.sfx('door');
          // (narrador, §216: o fio da luz do capítulo, «Luz, lá no fim. Longe demais.» (s1) e «Agora a luz está perto. O chão, não.» (a ponte); depois de
          // aceito, nada da solução)
          ctx.say([{ who: 'thought', text: T('Desta vez, a luz veio.', 'This time, the light came.', 'Esta vez, la luz vino.') }], { block: false });
        }
      }
      discoM.emissive.setRGB(0.75 * discoK, 0.56 * discoK, 0.26 * discoK);
      discoLuz.intensity = 14 * discoK;
      discoBrilho.material.opacity = 0.42 * discoK;
      discoBrilho.position.y = disco.position.y;
      // (cenógrafo) as coroas dentadas giram com o espelho de cada uma (e a do console com o receptor: o mesmo eixo)
      poeCoroas();
      if (discoK >= 1 && eK < 1) {
        eK = Math.min(1, eK + dt / 1.4);
        door.setOpen(eK);
        const dy = eK * (ARCH_TOP + 0.2);
        disco.position.y = DC.y + dy;
        discoAro.position.y = DC.y + dy;
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
    },
    recomecar() {
      poeInicio();
    },
    estado,
    skip() {
      // (o salvo: a sala resolvida, a luz no disco e a porta aberta; o eco não fica no salvo, P5 fica afundado de enfeite)
      poeResolvida();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
