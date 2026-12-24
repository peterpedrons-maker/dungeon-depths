// CAPÍTULO 5 · SALA 15 · QUASE SEM SOM, na tela «Pé Ante Pé» (docs/cap5/puzzles.md §15; docs/cap5/planta.md; PUZZLES.md; tools/verify_c5_quasesemsom.mjs).
// O QUE SE VÊ NÃO É O QUE HÁ. O chão é um espelho escuro. Na parede do leste, uma linha: cinco números e quatro ACIMA; por cima dela, cinco lanternas com
// número. No reflexo há outra linha e outras lanternas: uma delas tem outro número, e nenhuma pende na mesma altura. A verga: «ACIMA E ABAIXO DIZER VERDADE
// ENTÃO ABRIR CONFIRMADO»: as duas linhas têm de dizer a verdade, cada uma sobre as lanternas do mundo dela.
// A REGRA (src/scene/espelhoRegra.js, a MESMA do verificador): a Troca acontece nos dois mundos ao mesmo tempo. Dos dois nichos, um só tem pedra em cima e o
// outro só tem pedra no reflexo: por eles se muda UM mundo sem mexer no outro.
// O JULGAMENTO: «Tentar abrir» a porta. Errou, a Casa recusa e tudo volta.
// A GEMA (a constelação C11): só no céu do reflexo, por cima dos nove anéis do chão, cinco estrelas. O rastro do ENTÃO liga as quatro pontas em volta da que
// fica só: é VER.
// O ESPELHO é GEOMETRIA (uma cópia da sala de cabeça para baixo, debaixo de um chão que deixa ver), não um reflexo do motor: é igual em todo aparelho e em
// toda qualidade, e a sala inteira se resolve com ele.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { makeInscription, trocaPalavras } from '../inscription';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makeEco } from '../ecos';
import { FLAME_H, FLAME_W } from '../textures';
import { makeGemNiche } from '../firegrid';
import { TROCA_COR } from '../engine/troca';
import { solido } from './c4kit';
import { andaLuz5, comeca5, curvas, luz5, TEMA5 } from './c5arte';
import { aguaParada, arteQuaseSemSom, estrelaGeo, fogos, lanternaGeo, pedra15 } from './c5quasesemsomArte';
import { folhaNumeros, olhaPara } from './c5kit';
import { abre, comeca, fechaC11, LUGARES, muda, troca, type EstadoEspelho } from '../espelhoRegra';
import type { Box, Casa, Ctx, Painel, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 95,2 + x e y = 104 + z (src/scene/planta_cap5.json). y 0 = o chão (-130): por
// baixo dele, só o reflexo. `lanternas`: número → a distância do chão, em cada mundo. `linha.z0` = o meio da 1ª palavra (quem lê olha para o leste: a direita
// é o sul).
const SALA = {
  "sala": "Quase Sem Som",
  "planta": {"nivel": -130, "largura": 14.4, "comprimento": 22, "teto": 10},
  "caixa": {"X0": -7.2, "X1": 7.2, "Z0": -22, "Z1": 0},
  "mundo": {"origem": [95.2, 104.0], "nota": "x do mundo = 95,2 + x; y do mundo = 104 + z", "entrada": {"parede": "W", "z": -14.0, "de": "a s14; entra-se a -129, num patamar 1 m acima do chão"}, "saida": {"parede": "N", "x": -0.2, "para": "a s16, a -130, no nível do chão"}},
  "patamar": {"rect": [-7.2, -15.6, -5.0, -12.4], "y": 1.0, "escada": {"x0": -6.75, "x1": -5.0, "zLow": -10.15, "n": 5}},
  "fisica4": {"speed": 10, "up": 0.1, "g": 14, "e": 0.35, "fr": 3},
  "linha": {"z0": -14.8, "passo": 0.62, "y": 0.98, "tam": 0.5, "fixa": "acima"},
  "nichos": {"x": -16.2, "y": -7.6},
  "comeco": {
    "cima": {"0": 3, "1": 5, "2": 0, "3": 1, "4": 4, "x": 2, "y": null},
    "baixo": {"0": 2, "1": 5, "2": 0, "3": 1, "4": 4, "x": null, "y": 3}
  },
  "lanternas": {
    "x": 6.45,
    "z": {"1": -15.0, "5": -13.5, "0": -12.0, "4": -10.5, "2": -9.0, "3": -9.0},
    "cima": {"4": 5.8, "1": 4.9, "5": 4.0, "2": 3.1, "0": 2.2},
    "baixo": {"0": 5.8, "5": 4.9, "3": 4.0, "1": 3.1, "4": 2.2}
  },
  "verga": ["acima", "e", "abaixo", "dizer", "verdade", "seguir", "abrir", "conf"],
  "c11": {"meio": [-1.0, -5.4], "passo": 1.1, "fundo": 4.0, "olho": 1.6, "palavra": "ver", "so": 4, "tracos": [[1, 3], [3, 7], [7, 5], [5, 1]], "verga": ["escrever", "seguir", "abrir", "conf"], "nicho": [-1.0, 1.35, 0.0]},
  "gema": "c11",
  "custo": {"troca": 6, "porta": 7, "recusa": 6, "pensar": 900}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const ESC = SALA.patamar.escada;
const L = SALA.linha;
const C11 = SALA.c11;
const FN = 0.42; // a meia largura do quadro de um nicho
const casaZ = (l: string) => (l in SALA.nichos ? SALA.nichos[l as 'x' | 'y'] : L.z0 + 2 * Number(l) * L.passo);
const aneis = Array.from({ length: 9 }, (_, k) => [C11.meio[0] + ((k % 3) - 1) * C11.passo, C11.meio[1] + (Math.floor(k / 3) - 1) * C11.passo] as const);

export function buildC5QuaseSemSom(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.1 });
  // os fogos que a pedra sente: as cinco lanternas (as de cada mundo na altura delas) e as três tochas
  const TOCHAS = [[X0 + 0.25, 3.9, -19.1, 3.7], [X0 + 0.25, 3.9, -3.6, 3.7], [4.2, 4.1, Z0 + 0.25, 3.7]];
  const deLanternas = (h: Record<string, number>) => Object.entries(h).sort().map(([n, y]) => [SALA.lanternas.x + 0.1, y, SALA.lanternas.z[n as '0'], 2.0]);
  const FOGOS = fogos([...deLanternas(SALA.lanternas.cima), ...TOCHAS], [...deLanternas(SALA.lanternas.baixo), ...TOCHAS]);
  const ROCHA = pedra15(U, FOGOS, { tom: 0.86 });
  const LISA = pedra15(U, FOGOS, { tom: 1.8, liso: 0.4 });
  const OCULTA = new THREE.MeshBasicMaterial(); // (o que só segura o dado e a mira: a pedra que se vê está em c5quasesemsomArte.ts)
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x3a3446, emissive: 0x08070c });
  const ESCURO = new THREE.MeshLambertMaterial({ color: 0x0b0a10 });
  const PEDRA = new THREE.MeshLambertMaterial({ color: 0x8c869e, emissive: 0x100e16 });
  const FRESTA = new THREE.MeshLambertMaterial({ color: 0x000000, emissive: 0xd89048 });
  const NUM = new THREE.MeshLambertMaterial({ map: folhaNumeros(), color: 0xfff2d8, emissive: 0xa89a80, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const B = new Batch();
  const INV = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // o que é só de cima (não se copia no reflexo) e o que é só do reflexo (posto como se fosse em cima: o grupo o vira de cabeça para baixo)
  const soCima = new Set<THREE.Object3D>();
  const esp = new THREE.Group();
  esp.scale.y = -1;
  const poeEm = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const q = new THREE.Mesh(geo, m);
    q.position.set(x, y, z);
    q.userData.noCollide = q.userData.noPlan = true;
    g.add(q);
    return q;
  };

  // ══ O CHÃO QUE ESPELHA ══ escuro, liso, e deixa ver
  const { chao, uGota } = aguaParada(U, FOGOS, SALA.caixa, [{ x: -3.4, z: -18.2, de: H, cada: 11 }], [5, 6, 7]);
  kit.add(chao);
  soCima.add(chao);

  // ══ O TETO E AS PAREDES ══
  const teto = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  teto.position.set(0, H, (Z0 + Z1) / 2);
  kit.add(teto);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, ROCHA, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z0, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS16 = !!planPlace('Cinco Linhas'); // i18n-ok (chave da planta: sem a s16, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS16, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('B', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  argolaNaPorta(door);
  kit.inscribe({ words: SALA.verga, x: SALA.mundo.saida.x, y: 3.6, z: Z0 + 0.02, nx: 0, nz: 1, size: 0.46, plaque: true, age: 0.12, seed: 6502 });
  // ══ O PATAMAR, o parapeito e a escada (para o sul) ══
  solido(INV, OCULTA, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  const dp = (ESC.zLow - PAT.z1) / ESC.n;
  for (let k = 0; k < ESC.n; k++) {
    const zb = ESC.zLow - k * dp;
    const top = ((k + 1) * PAT.y) / ESC.n;
    solido(INV, OCULTA, boxes, [], ESC.x0, 0, zb - dp, ESC.x1, top, zb);
    solido(INV, OCULTA, boxes, [], ESC.x0, top - 0.07, zb - dp, ESC.x1, top, zb + 0.05); // (e o focinho do piso)
    for (const x of [ESC.x0, ESC.x1 - 0.08]) rects.push([x, zb - dp, x + 0.08, zb, top]);
  }
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z0, PAT.x1, PAT.z0 + 0.14]]) {
    INV.stone(x1 - x0, 0.45, z1 - z0, OCULTA, (x0 + x1) / 2, PAT.y + 0.225, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.45, z1) });
    rects.push([x0, z0, x1, z1]);
  }

  // ══ AS DUAS LINHAS, na parede do leste ══ a de cima é uma inscrição; a do reflexo, outra, virada pelo grupo do espelho (o ACIMA dela se lê ABAIXO)
  const xF = X1 - 0.03; // (a face das palavras)
  const linhaDe = (m: Record<string, number | null>, seed: number) =>
    kit.inscribe({ words: [0, 1, 2, 3, 4].flatMap((k) => [`n${m[k]}`, k < 4 ? L.fixa : 'conf']), x: xF, y: L.y, z: L.z0 + 4.5 * L.passo, nx: -1, nz: 0, size: L.tam, age: 0.06, seed });
  const soltaDe = (l: string, n: number, seed: number) => kit.inscribe({ words: [`n${n}`], x: xF, y: L.y, z: casaZ(l), nx: -1, nz: 0, size: L.tam, age: 0.06, seed });
  const cima = linhaDe(SALA.comeco.cima, 6510);
  const baixo = linhaDe(SALA.comeco.baixo, 6511);
  const xCima = soltaDe('x', SALA.comeco.cima.x, 6512);
  const yBaixo = soltaDe('y', SALA.comeco.baixo.y, 6513);
  for (const ins of [cima, baixo]) ins.panels.forEach((p, i) => (p.mesh.position.z = L.z0 + i * L.passo)); // (o passo é o da sala: as casas ficam no lugar certo)
  for (const ins of [cima, xCima]) for (const p of ins.panels) soCima.add(p.mesh);
  for (const ins of [baixo, yBaixo]) {
    for (const p of ins.panels) {
      p.mesh.renderOrder = -2;
      p.mat.emissiveIntensity = 1.35; // (no celular, o painel tem de ler os dois mundos igual) (o brilho da cal é do motor; esta não está na lista dele)
      esp.add(p.mesh); // (o caderno não lê o reflexo)
    }
    kit.inscriptions.splice(kit.inscriptions.indexOf(ins), 1);
  }
  const NOME: Record<string, { cima: [typeof cima, number] | null; baixo: [typeof cima, number] | null }> = Object.fromEntries(
    LUGARES.map((l) => [l, l === 'x' ? { cima: [xCima, 0], baixo: null } : l === 'y' ? { cima: null, baixo: [yBaixo, 0] } : { cima: [cima, 2 * +l], baixo: [baixo, 2 * +l] }]),
  );
  // a pedra de cada número (uma lajota clara) e os dois nichos: um quadro fundo e escuro; em cima, só o `x` tem lajota; no reflexo, só o `y`
  const lajota = (z: number) => new THREE.BoxGeometry(0.03, L.tam + 0.08, L.passo * 0.94).translate(X1 - 0.02, L.y, z);
  soCima.add(poeEm(kit.group, mergeGeometries(['0', '1', '2', '3', '4', 'x'].map((l) => lajota(casaZ(l)))), PEDRA));
  poeEm(esp, mergeGeometries(['0', '1', '2', '3', '4', 'y'].map((l) => lajota(casaZ(l)))), PEDRA);
  for (const l of ['x', 'y']) {
    const z = casaZ(l);
    B.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 2 * FN - 0.1, 2 * FN - 0.1).translate(X1 - 0.005, L.y, z), ESCURO));
    for (const s of [-1, 1]) {
      B.stone(0.1, 2 * FN + 0.1, 0.1, LISA, X1 - 0.05, L.y, z + s * FN);
      B.stone(0.1, 0.1, 2 * FN + 0.1, LISA, X1 - 0.05, L.y + s * FN, z);
    }
  }

  // ══ AS LANTERNAS ══ cinco em cima, cinco no reflexo: outra altura para cada uma, e um DOIS que lá é um TRÊS
  const chamas: { s: THREE.Sprite; f: number }[] = [];
  const quatro = (n: number, l: number, d: number) =>
    [0, 1, 2, 3].map((k) => {
      const g = new THREE.PlaneGeometry(l, l).translate(0, 0, d).rotateY((k * Math.PI) / 2);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, (n + uv.getX(i)) / 6);
      return g;
    });
  const lanternas = (g: THREE.Object3D, alturas: Record<string, number>, vira: boolean) => {
    const [ferro, luz, nomes]: THREE.BufferGeometry[][] = [[], [], []];
    for (const [n, y] of Object.entries(alturas)) {
      const [x, z] = [SALA.lanternas.x, SALA.lanternas.z[n as '0']];
      const q = lanternaGeo(x, y, z, H);
      ferro.push(...q.ferro);
      luz.push(...q.luz);
      nomes.push(...quatro(+n, 0.54, 0.307).map((q) => q.translate(x, y, z)));
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
      s.center.set(0.5, 0);
      s.position.set(x, y + 0.44, z); // (sai da coroa)
      s.scale.set(0.22, (0.22 * FLAME_H) / FLAME_W, 1);
      s.userData.noCollide = s.userData.noPlan = true;
      if (vira) {
        s.material.rotation = Math.PI; // (no reflexo a chama pende)
        s.renderOrder = -2;
      } else soCima.add(s);
      g.add(s);
      chamas.push({ s, f: +n * 1.7 + (vira ? 3 : 0) });
    }
    return [poeEm(g, mergeGeometries(ferro), FERRO), poeEm(g, mergeGeometries(luz), FRESTA), poeEm(g, mergeGeometries(nomes), NUM)];
  };
  for (const m of lanternas(kit.group, SALA.lanternas.cima, false)) soCima.add(m);
  lanternas(esp, SALA.lanternas.baixo, true);
  for (const [n, y] of Object.entries(SALA.lanternas.cima)) boxes.push({ min: V(SALA.lanternas.x - 0.34, y - 0.36, SALA.lanternas.z[n as '0'] - 0.34), max: V(SALA.lanternas.x + 0.34, y + 0.36, SALA.lanternas.z[n as '0'] + 0.34) });

  // ══ OS NOVE ANÉIS e a C11 ══ os anéis, no chão; as estrelas, só no céu do reflexo: do anel do meio, cada uma cai dentro do anel dela
  const PEDRA_ANEL = new THREE.MeshLambertMaterial({ color: 0x9a94b4, emissive: 0x1a1826 });
  soCima.add(poeEm(kit.group, mergeGeometries(aneis.map(([x, z]) => new THREE.RingGeometry(0.27, 0.33, 26).rotateX(-Math.PI / 2).translate(x, 0.006, z))), PEDRA_ANEL));
  const abreK = (C11.fundo + C11.olho) / C11.olho;
  const estrelas = [...new Set(C11.tracos.flat()), C11.so].map((k) => {
    const so = k === C11.so;
    const m = poeEm(
      esp,
      estrelaGeo(so ? 0.46 : 0.3),
      new THREE.MeshBasicMaterial({ color: so ? 0xfff0c8 : 0x9ad8ff, fog: false }),
      C11.meio[0] + (aneis[k][0] - C11.meio[0]) * abreK,
      C11.fundo,
      C11.meio[1] + (aneis[k][1] - C11.meio[1]) * abreK,
    );
    return { m, so };
  });
  const [nx, ny, nz] = C11.nicho;
  const liso = kit.stone;
  kit.stone = LISA as typeof liso;
  const nicho = makeGemNiche(kit, ctx, nx, ny, nz, 0, -1, undefined, SALA.gema);
  kit.stone = liso;
  kit.inscribe({ words: C11.verga, x: nx, y: ny + 0.86, z: Z1 - 0.012, nx: 0, nz: -1, size: 0.28, age: 0.25, seed: 6503 });

  // ══ OS ECOS QUE SÓ O REFLEXO TEM ══ parados, junto das paredes, de cabeça para baixo (nunca atrás de quem joga: nada aparece em cima)
  const ecos = ([[-5.9, -18.6, 0.9, 0.0], [5.6, -19.8, -0.7, 0.35], [-6.2, -5.0, 1.4, 0.2], [4.9, -2.2, -2.4, 0.1]] as const).map(([x, z, yaw, head], i) => {
    const e = makeEco({ x, z, yaw, keys: [[0, { head, lean: 0.03, armL: [0.1, 0.05, 0.2], armR: [0.1, -0.05, 0.2] }], [0.5, { head: head + 0.05, lean: 0.04, armL: [0.12, 0.05, 0.22], armR: [0.1, -0.05, 0.2] }]], period: 9 + i, n: 310, gain: 2.0, seed: 6520 + i });
    // (a ordem fica a dos ecos, 6: os pontos são opacos e não escrevem fundo; antes das paredes do reflexo, elas os apagavam)
    esp.add(e.points);
    return e;
  });

  // ══ A LUZ ══
  kit.torch(X0 + 0.05, 3.3, -19.1, 1, 0, 0.3, 0xff9a3c, 14);
  kit.torch(X0 + 0.05, 3.3, -3.6, 1, 0, 1.2, 0xff9a3c, 14);
  kit.torch(4.2, 3.5, Z0 + 0.05, 0, 1, 2.1, 0xff9a3c, 14);
  kit.light(5.4, 3.6, -11.9, 0xffb070, 16); // (a das lanternas, para o que não é pedra: o dado, a mão, os sapatos)
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 0.8, alto: 1.4, altoS: 0.8 }), ROCHA));
  B.flush(kit);
  const { pingo } = arteQuaseSemSom(kit, U, FOGOS, {
    caixa: SALA.caixa, H, pat: PAT, esc: ESC, porta: SALA.mundo.saida.x, entrada: SALA.mundo.entrada.z, verga: { y: 3.6, meia: 1.95 }, nicho: [C11.nicho[0], C11.nicho[1]],
    linha: { z0: SALA.nichos.x - 0.6, z1: SALA.nichos.y + 0.6, y: L.y }, alturas: [2.65, 3.55, 4.45, 5.35],
  }, boxes, rects);
  for (const m of INV.flush(kit)) {
    m.visible = false;
    m.userData.noShadow = true;
    soCima.add(m);
  }
  // o título dos autos (docs/cap5/textos.md §17.2): a sala o escreve ANTES de se copiar, para ele estar também no reflexo
  const titulo = makeInscription(kit.group, { words: ['espelho'], x: X0 + 0.025, y: PAT.y + 3.25, z: SALA.mundo.entrada.z, nx: 1, nz: 0, size: 0.5, age: 0.2, seed: 990, chalk: true }, []);
  titulo.chalk = titulo.autos = true;
  kit.inscriptions.push(titulo);

  // ══ AS CASAS ══ (docs/cap4/puzzles.md §M.1) números; o ponto do `y` é a boca do buraco vazio
  let E: EstadoEspelho = comeca(SALA);
  let solved = false;
  const hit = new THREE.Mesh(new THREE.PlaneGeometry(SALA.nichos.y - SALA.nichos.x + 1.1, 1.3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false }));
  hit.position.set(X1 - 0.12, L.y, (SALA.nichos.x + SALA.nichos.y) / 2);
  hit.rotation.y = -Math.PI / 2;
  hit.userData.aimOnly = hit.userData.noCollide = hit.userData.noPlan = true;
  hit.visible = false;
  kit.group.add(hit);
  kit.surfaces.push(hit);
  soCima.add(hit);
  const casas: Casa[] = LUGARES.map((l) => ({
    id: l,
    especie: 'palavra',
    familia: 'numero',
    palavra: NOME[l].cima ? { insc: NOME[l].cima![0], i: NOME[l].cima![1] } : undefined,
    ponto: V(X1 - 0.1, L.y, casaZ(l)),
    raio: 0.32,
    conteudo: () => (E.cima[l] === null ? null : `n${E.cima[l]}`),
    corpo: () => [hit, ...(NOME[l].cima ? [NOME[l].cima![0].panels[NOME[l].cima![1]].mesh] : [])],
  }));
  const NORMAL = V(-1, 0.3, 0).normalize();
  const alvos = [1, -1].flatMap((s) => casas.map((c) => ({ p: V(X1 - 0.06, L.y, casaZ(c.id)), n: V(-1, 0, 0), obj: hit as THREE.Object3D, ve: s < 0 ? V(X1 - 0.06, -L.y, casaZ(c.id)) : undefined })));
  hit.userData.painel = {
    center: (out) => out.set(X1, 0.12, (SALA.nichos.x + SALA.nichos.y) / 2),
    normal: NORMAL,
    span: 1.5,
    largura: (SALA.nichos.y - SALA.nichos.x) / 2 + 0.6,
    pick: 0.5,
    naTela: true,
    alvos: () => alvos,
    ativo: () => ctx.here() && !solved,
    rotulo: T('Tocar a parede', 'Touch the wall', 'Tocar la pared'),
    dica: { pc: T('Clique num número', 'Click a number', 'Haz clic en un número'), toque: T('Toque num número', 'Tap a number', 'Toca un número') },
  } satisfies Painel;

  kit.bake();

  // ══ O REFLEXO ══ a cópia de tudo o que é de cima (a mesma malha, o mesmo material), por baixo do chão. As peças que se mexem se copiam a cada quadro
  const pares: [THREE.Object3D, THREE.Object3D][] = [];
  const espelha = (o: THREE.Object3D, pai: THREE.Object3D) => {
    if (soCima.has(o)) return;
    let q: THREE.Object3D;
    if ((o as THREE.Mesh).isMesh) {
      const m = o as THREE.Mesh;
      q = new THREE.Mesh(m.geometry, m.material);
      const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
      if (mt.transparent) q.renderOrder = -2;
    } else if ((o as THREE.Sprite).isSprite) {
      const s = o as THREE.Sprite;
      const mt = s.material.clone();
      mt.rotation = Math.PI;
      q = new THREE.Sprite(mt);
      (q as THREE.Sprite).center.copy(s.center);
      q.renderOrder = -2;
    } else if ((o as THREE.Points).isPoints || o.type === 'Line' || o.type === 'LineSegments') return; // (a poeira e a fumaça não têm reflexo)
    else q = new THREE.Group();
    q.userData.noCollide = q.userData.noPlan = q.userData.noShadow = true;
    pai.add(q);
    pares.push([o, q]);
    for (const c of o.children) espelha(c, q);
  };
  for (const o of [...kit.group.children]) espelha(o, esp);
  const acompanha = () => {
    for (const [o, q] of pares) {
      q.position.copy(o.position);
      q.quaternion.copy(o.quaternion);
      q.scale.copy(o.scale);
      q.visible = o.visible;
      if ((o as THREE.Sprite).isSprite) {
        const [a, b] = [(o as THREE.Sprite).material, (q as THREE.Sprite).material];
        b.map = a.map;
        b.opacity = a.opacity * 0.8;
      }
    }
  };
  acompanha();
  esp.traverse((o) => (o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true));
  // o dado e o ✕ também têm reflexo
  const dadoEsp = poeEm(esp, new THREE.BoxGeometry(2 * ctx.die.R, 2 * ctx.die.R, 2 * ctx.die.R), new THREE.MeshLambertMaterial({ color: 0xc8c0a8, emissive: 0x2a2620 }));
  const risco = new THREE.Shape([[-1, -0.12], [1, -0.12], [1, 0.12], [-1, 0.12]].map(([a, b]) => new THREE.Vector2(a * 0.26, b * 0.26)));
  const xEsp = poeEm(esp, mergeGeometries([1, -1].map((s) => new THREE.ShapeGeometry(risco).rotateZ((s * Math.PI) / 4))), new THREE.MeshBasicMaterial({ color: TROCA_COR.claro, side: THREE.DoubleSide, fog: true }));
  xEsp.rotation.y = -Math.PI / 2;
  dadoEsp.visible = xEsp.visible = false;
  kit.group.add(esp);

  // ══ O ESTADO ══
  let doorK = 0;
  let c11T = 0;
  let molhou = true; // (o som do dado entrando na água: uma vez por arremesso)
  let aberto = nicho.taken;
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  // põe os números de `alvo` nas duas linhas (as trocas de palavra, uma por uma)
  const poe = (alvo: EstadoEspelho) => {
    for (const m of ['cima', 'baixo'] as const) {
      const ls = LUGARES.filter((l) => NOME[l][m]);
      const le = (l: string) => NOME[l][m]![0].panels[NOME[l][m]![1]].id;
      for (const l of ls) {
        const q = `n${alvo[m][l]}`;
        if (le(l) === q) continue;
        const o = ls.find((x) => le(x) === q)!;
        trocaPalavras(NOME[l][m]![0], NOME[l][m]![1], NOME[o][m]![0], NOME[o][m]![1]);
      }
    }
    E = alvo;
  };
  const poeInicio = () => {
    poe(comeca(SALA));
    c11T = 0;
  };
  const RESPOSTA = (): EstadoEspelho => {
    const de = (h: Record<string, number>) => Object.keys(h).sort((a, b) => h[b] - h[a]).map(Number);
    const [a, b] = [de(SALA.lanternas.cima), de(SALA.lanternas.baixo)];
    const linha = (v: number[]) => Object.fromEntries(v.map((n, i) => [String(i), n]));
    return { cima: { ...linha(a), x: 3, y: null }, baixo: { ...linha(b), x: null, y: 2 } };
  };
  const PARS: Parada[] = aneis.map(([x, z], k) => ({ id: String(k), tipo: 'marco', ponto: V(x, 0, z), raio: 0.42 }));
  const m0 = 0.45;
  const POLIDO: [number, number, number, number, number][] = [[aneis[0][0] - m0, aneis[0][1] - m0, aneis[8][0] + m0, aneis[8][1] + m0, 0]];
  const portaZ = V(SALA.mundo.saida.x, 1.2, Z0 + 0.3);
  const naPorta = () => !solved && ctx.dark() <= 0 && olhaPara(ctx, 0, -1);

  const estado = () => ({ cima: LUGARES.map((l) => E.cima[l] ?? '_').join(''), baixo: LUGARES.map((l) => E.baixo[l] ?? '_').join(''), resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5quase = () => ({
      ...estado(),
      porta: doorK,
      nicho: { aberto, pega: nicho.taken },
      SALA,
      // (o que as pedras mostram, lido das malhas: tem de dizer o mesmo que o estado)
      ve: Object.fromEntries((['cima', 'baixo'] as const).map((m) => [m, LUGARES.map((l) => (NOME[l][m] ? NOME[l][m]![0].panels[NOME[l][m]![1]].id!.slice(1) : '_')).join('')])),
      espelhos: pares.length,
      marca: xEsp.visible ? xEsp.position.toArray() : null,
    });

  const groundY = (x: number, z: number) => {
    if (x <= PAT.x1 && z >= PAT.z0 && z <= PAT.z1) return PAT.y;
    if (x < ESC.x0 || x > ESC.x1 || z >= ESC.zLow || z <= PAT.z1) return 0;
    return Math.min(PAT.y, (Math.ceil((ESC.zLow - z) / dp - 1e-6) * PAT.y) / ESC.n);
  };

  return {
    chapter: 5,
    name: 'Quase Sem Som', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Até respirar faz barulho.', 'Even breathing is loud.', 'Hasta respirar hace ruido.'), // (narrador, docs/cap5/textos.md §1)
    theme: TEMA5,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    entranceY: PAT.y,
    exit: door.exit,
    entry: entrance.entry,
    start: V(X0 + 1.0, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2,
    fog: { color: '#0a0914', near: 18, far: 44 },
    ambient: { color: 0x727098, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes],
    ambience: { size: 0.9, semMusica: true, quarto: { trickle: 0, trickleNear: 0, dripBase: 0, air: 0, caverna: 0.004, windTone: 0.2, verbLP: 5200, sizeK: 1.1, nearK: 1 } }, // (docs/cap5/som.md)
    surfaceAt: (x, z) => (groundY(x, z) > 0.01 ? 'stone' : 'raso'), // (o patamar e a escada, secos; o resto, um palmo de água)
    eco: true,
    entao: true,
    troca: true,
    autoAim: { raio: 8, chega: true },
    paradas: () => PARS,
    polido: POLIDO,
    casas: () => casas,
    // (os dois nichos entre si não trocam nada em mundo nenhum: o dado quica)
    segurada: (id) => solved || (ctx.troca.marca !== null && ctx.troca.marca !== id && !muda(E, ctx.troca.marca, id)),
    trocar(a, b) {
      const ms = (['cima', 'baixo'] as const).filter((m) => NOME[a][m] && NOME[b][m]);
      for (const m of ms) trocaPalavras(NOME[a][m]![0], NOME[a][m]![1], NOME[b][m]![0], NOME[b][m]![1]);
      E = troca(E, a, b);
      const de = (l: string) => ms.map((m) => NOME[l][m]![0].panels[NOME[l][m]![1]].mesh);
      // (o som conta em que mundo as pedras andaram: nos dois, a Troca e, atrasada, a do reflexo; só em cima, a Troca; só embaixo, ela apagada)
      if (ms.length === 2) soa('fundo15', casas.find((c) => c.id === b)!.ponto);
      return { a: de(a), b: de(b), fundo: ms.length === 1 && ms[0] === 'baixo' };
    },
    interactables: [
      nicho.interactable,
      {
        pos: portaZ,
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: naPorta,
        use: () => {
          if (!naPorta()) return;
          if (abre(SALA, E)) {
            solved = true;
            ctx.troca.limpar();
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
    clampDie(p, v, e, r) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - r) bb('y', H - r, -1);
      if (p.x < X0 + r) bb('x', X0 + r, 1);
      else if (p.x > X1 - r) bb('x', X1 - r, -1);
      if (p.z < Z0 + r) bb('z', Z0 + r, 1);
      else if (p.z > Z1 - r) bb('z', Z1 - r, -1);
    },
    groundY,
    dieFloor: groundY,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      for (let i = 0; i < 8; i++) FOGOS.uFk.value[i] = 0.93 + 0.05 * Math.sin(t * (3.1 + i * 0.7) + i * 2.3) + 0.04 * Math.sin(t * (7.3 + i) + i);
      // a gota: cai do teto, some, e o anel fica
      {
        const u = (t + 4) % 11;
        const cai = H - 4.9 * u * u;
        pingo.visible = cai > 0;
        pingo.position.set(-3.4, Math.max(0.05, cai), -18.2);
        const caiu = u - Math.sqrt(H / 4.9);
        // (docs/cap5/som.md) a gota soa quando toca a água; de longe, quase nada
        if (caiu >= 0 && caiu < 0.5 && !(uGota.value[0].z < 90) && ctx.here() && !ctx.paused()) ctx.sfx('lugar4', 'c5gota15', V(-3.4, 0, -18.2), 1 / (1 + (Math.hypot(ctx.player.pos.x + 3.4, ctx.player.pos.z + 18.2) / 8) ** 1.4));
        uGota.value[0].z = caiu;
        if (uGota.value[0].z < 0) uGota.value[0].z = 99;
      }
      for (const c of chamas) c.s.material.map = kit.frame(t * 9 + c.f, true);
      for (const e of ecos) e.update(t);
      estrelas.forEach(({ m, so }, i) => {
        m.rotation.y = t * 0.3 + i;
        m.scale.setScalar(so ? 1 : 0.92 + 0.14 * Math.sin(t * 1.7 + i * 2));
      });
      nicho.update(dt, t);
      // (de fora, a água só se vê da soleira: mais longe, o reflexo não se desenha)
      esp.visible = ctx.here() || (ctx.player.pos.z > Z0 - 6 && ctx.player.pos.x > X0 - 6);
      if (ctx.here()) acompanha();
      const d = ctx.die;
      dadoEsp.visible = ctx.here() && (d.state === 'rest' || d.state === 'flying') && d.pos.y > 0;
      dadoEsp.position.copy(d.pos);
      if (d.state !== 'flying') molhou = d.state === 'rest';
      else if (!molhou && d.pos.y < 0.25 && groundY(d.pos.x, d.pos.z) < 0.01) {
        molhou = true;
        soa('dado15', d.pos);
      }
      const marca = casas.find((c) => c.id === ctx.troca.marca);
      xEsp.visible = !!marca;
      if (marca) xEsp.position.copy(marca.ponto);
      // a C11: o rastro (o do dado, parado na ponta, ou o que o eco segura) liga as quatro pontas
      const r = ctx.entao.rastro;
      const c11A = c11T;
      c11T = !aberto && ((d.state === 'rest' && fechaC11(SALA, r)) || fechaC11(SALA, ctx.entao.rastroEco)) ? c11T + dt : 0;
      if (c11T > 0 && !c11A) soa('estrelas15', V(nx, ny, nz));
      if (c11T > 0.7) {
        nicho.open();
        aberto = true;
        soa('vaozinho', V(nx, ny, nz));
      }
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      if (!solved) poeInicio();
      nicho.reset();
      aberto = nicho.taken;
      ctx.eco.clear();
      ctx.entao.limpar();
      ctx.troca.limpar();
    },
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as duas linhas certas, a porta aberta
    skip() {
      poe(RESPOSTA());
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    vistaSeguinte: () => doorK > 0, // (com a porta fechada, a s16 não se desenha atrás dela)
    bonus: () => nicho.taken,
    isSolved: () => solved,
    dispose() {},
  };
}
