// CAPÍTULO 5 · SALA 3 · FRIO NOS PÉS (docs/cap5/puzzles.md §3; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_frionospes.mjs`).
// DUAS COISAS AO MESMO TEMPO: uma balança que não pode pender, e pedras que só cabem nela se caírem juntas.
// O LUGAR: a balança grande em cima da porta do sul, um prato de cada lado: CRIME (leste) e PENA (oeste). Seis cachos de pedras pendurados sobre
// os pratos (CRIME 5, 2, 1; PENA 3, 2, 1). No chão, os pinos deles: a luz do ENTÃO chega no pino, o cacho cai. A corrente do meio é a causa, e se
// puxa quantas vezes for preciso (ela fica embaixo enquanto durar o rastro que acendeu).
// A LEI: com 1 de diferença, o prato pende; com 2, ele encosta no chão, e a Casa recusa (esse é o julgamento, com o «Tentar abrir» da porta).
// A SOLUÇÃO: (1) C m1 m2 m3 C1: cai CRIME UM; (2) o dado de Peso no prato da PENA, recolhido com DE NOVO: o eco fica pesando; (3) um traço só, C m7 C5
// m7 C m1 m2 P2 P3 P2 m2 m3 P1 m5 C2: aos 8 m caem CRIME CINCO, PENA DOIS e PENA UM juntas; aos 12 m, CRIME DOIS e PENA TRÊS; (4) «Tentar abrir».
// O SEGREDO (gema): um sétimo cacho (PENA DOIS) no escuro do teto; o pino dele está num vão do pé do patamar, atrás, e não há corrente ali: há uma
// PLACA. O eco segura o rastro placa → pino, e o dado de Peso posto na placa a faz acontecer. Com as sete pedras embaixo e a balança nivelada SEM o
// dado, o nicho do lado do prato abre.
// A ARTE (c5balanca.ts, c5arte.ts; docs/cap5/arte.md): a mesma rocha gasta, mais fria e com menos fogo. As pedras são a única coisa bruta. A regra da arte aqui: o que
// se conta (as pedras) e o que se lê (CRIME, PENA) tem de caber na tela pequena, visto do patamar.
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import { makePlate } from '../pesoFisica';
import { makeGemNiche } from '../firegrid';
import { diary } from '../../story/diary';
import { solido } from './c4kit';
import { stairs } from './shell';
import { andaLuz5, calhaDosEcos, chao5, comeca5, curvas, type Espelho5, luz5, NESPELHO, pisoCom, rocha5, TEMA5 } from './c5arte';
import { ABA, bafo, espigaoGeo, fioGeo, Forja, golaGeo, MARCO, marcoGeo, pedraDoCacho, pedraMat, pinoGeo, pratoGeo, travessaoGeo } from './c5balanca';
import { c4Mats } from './c4kit';
import { Vida } from './c4vida';
import { JUNTAS, olhaPara, polidoDe } from './c5kit';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 75 + x e y = 72 + z (src/scene/planta_cap5.json). y 0 = o chão (-104).
// `anel`: um marco. Aqui os marcos ACENDEM e ficam acesos até a corrente subir (o que já aconteceu não acontece de novo): nenhuma luz roda em volta
// para sempre, e a conta da sala é exata (o verificador a prova assim).
const SALA = {
  "sala": "Frio nos Pés",
  "planta": {"nivel": -104, "largura": 16, "comprimento": 18, "teto": 9},
  "caixa": {"X0": -8, "X1": 8, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [75.0, 72.0], "nota": "x do mundo = 75 + x; y do mundo = 72 + z", "entrada": {"parede": "W", "z": -14.0, "de": "a s2; entra-se a -101, num patamar 3 m acima do chão"}, "saida": {"parede": "S", "x": -1.0, "para": "a s4, pelo corredor da pergunta"}},
  "larg": 0.9,
  "R": 0.22,
  "patamar": {"rect": [-8.0, -15.4, -6.2, -12.6], "y": 3.0, "degraus": {"zLow": -8.2, "n": 11}, "vao": [-7.6, -15.4, -6.4, -14.5, 0.62]},
  "fonte": "C",
  "corrente": [0.0, -10.9],
  "cachos": [
    {"id": "C5", "lado": "crime", "n": 5, "rotulo": [-2.85, -14.0, 0], "pino": [-4.62, -14.62]},
    {"id": "C2", "lado": "crime", "n": 2, "rotulo": [2.0, -3.2, 1], "pino": [2.62, -3.38]},
    {"id": "C1", "lado": "crime", "n": 1, "rotulo": [-1.05, -6.0, 1], "pino": [-0.62, -6.62]},
    {"id": "P3", "lado": "pena", "n": 3, "rotulo": [6.0, -3.2, 1], "pino": [6.62, -4.62]},
    {"id": "P2", "lado": "pena", "n": 2, "rotulo": [6.0, -8.85, 1], "pino": [6.62, -7.38]},
    {"id": "P1", "lado": "pena", "n": 1, "rotulo": [4.95, -6.0, 1], "pino": [4.62, -6.62]},
    {"id": "P0", "lado": "pena", "n": 2, "gema": true}
  ],
  "balanca": {"meio": -1.0, "braco": 4.2, "z": -1.3, "pena": -5.2, "crime": 3.2, "meiaX": 1.0, "meiaZ": 0.85, "alto": 0.74, "curso": 0.62, "janela": 1, "dado": 2, "lugarDoDado": -1.75},
  "paradas": [
    {"id": "C", "tipo": "estado", "p": [0, -10], "o_que_e": "o pé da corrente (fica embaixo enquanto durar o rastro que ela acendeu)"},
    {"id": "C5", "tipo": "estado", "p": [-4, -14]},
    {"id": "C2", "tipo": "estado", "p": [2, -4]},
    {"id": "C1", "tipo": "estado", "p": [0, -6]},
    {"id": "P3", "tipo": "estado", "p": [6, -4]},
    {"id": "P2", "tipo": "estado", "p": [6, -8]},
    {"id": "P1", "tipo": "estado", "p": [4, -6]},
    {"id": "m1", "tipo": "estado", "anel": true, "p": [2, -10]},
    {"id": "m2", "tipo": "estado", "anel": true, "p": [2, -8]},
    {"id": "m3", "tipo": "estado", "anel": true, "p": [2, -6]},
    {"id": "m4", "tipo": "estado", "anel": true, "p": [0, -4]},
    {"id": "m5", "tipo": "estado", "anel": true, "p": [4, -4]},
    {"id": "m6", "tipo": "estado", "anel": true, "p": [0, -8]},
    {"id": "m7", "tipo": "estado", "anel": true, "p": [-4, -10]},
    {"id": "PL", "tipo": "instante", "p": [-7, -17], "o_que_e": "a placa atrás do patamar (o segredo)"},
    {"id": "P0", "tipo": "estado", "p": [-7, -15], "o_que_e": "o pino do sétimo cacho, no vão embaixo do patamar (o segredo)"}
  ],
  "faixas": [["C", "m1"], ["C", "m6"], ["C", "m7"], ["m1", "m2"], ["m2", "m3"], ["m2", "m6"], ["m7", "C5"], ["m3", "C1"], ["m4", "C1"], ["m3", "C2"], ["m4", "C2"], ["m5", "C2"], ["m3", "P1"], ["m5", "P1"], ["m2", "P2"], ["P2", "P3"], ["PL", "P0"]],
  "solidos": [[-8, 0, -15.4, -7.6, 3, -12.6], [-6.4, 0, -15.4, -6.2, 3, -12.6], [-7.6, 0, -14.5, -6.4, 3, -12.6], [-7.6, 0.62, -15.4, -6.4, 3, -14.5]],
  "gema": {"id": "contrapeso", "nicho": [-8.0, 1.3, -4.6]},
  "solucao": {
    "corrida1": ["C", "m1", "m2", "m3", "C1"],
    "peso": "pena",
    "corrida2": ["C", "m7", "C5", "m7", "C", "m1", "m2", "P2", "P3", "P2", "m2", "m3", "P1", "m5", "C2"],
    "segredo": ["PL", "P0"]
  },
  "custo": {"empurrao": 3.5, "corrida": 16, "peso": 12, "voltar": 14, "pensar": 15}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const VAO = SALA.patamar.vao;
const BAL = SALA.balanca;
type PS = { id: string; tipo: 'estado' | 'instante' | 'marco'; p: number[]; anel?: boolean };
type Cacho = { id: string; lado: 'crime' | 'pena'; n: number; rotulo?: number[]; pino?: number[]; gema?: boolean };
const PARADAS = SALA.paradas as PS[];
const CACHOS = SALA.cachos as Cacho[];
const CUBO = 0.36;
const PASSO = 0.52; // de uma pedra à outra no cacho: o vão com a corrente à vista é o que as separa a 16 m (com 7 cm, o CINCO era uma barra só)
const EIXO = 6.6; // o eixo do travessão
const ZT = -0.72; // e o plano dele (atrás dos cachos)
const QUEDA = 0.45; // s: do pino ao prato (todas iguais: quem parte junto chega junto)

export function buildC5FrioNosPes(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.5 });
  U.uFrio.value.set(0x8c9cd2).multiplyScalar(1.4); // (mais azul que a s1 e a s2)
  const ROCHA = rocha5(U, { brilho: 1.5 });
  const FUNDO = rocha5(U, { claro: 0.66, brilho: 0.9 }); // (a parede de trás da balança, mais escura: as pedras claras saltam dela)
  const LISA = rocha5(U, { claro: 1.6, brilho: 1.6, sulcos: 0 });
  const CHAPA = new THREE.MeshLambertMaterial({ color: 0x3b3748, emissive: 0x050509 }); // (o ferro do prato: as pedras caídas contam-se em cima dele)
  const MARCOM = rocha5(U, { claro: 0.62, brilho: 0.6, sulcos: 0 });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  const espelho: Espelho5 = {
    z: BAL.z - 0.35,
    aspero: 0.16,
    coisas: { value: Array.from({ length: NESPELHO }, () => new THREE.Vector4(0, -1, 0, 0)) },
    cores: { value: Array.from({ length: NESPELHO }, () => new THREE.Vector4(0.62, 0.62, 0.74, 0)) },
  };
  const desenho = PARADAS.map((p) => (p.anel ? { ...p, tipo: 'marco' as const } : p));
  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: desenho, faixas: SALA.faixas, larg: SALA.larg, seed: 5301, espelho })));
  const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
  kit.add(c);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS4 = !!planPlace('A Beira'); // i18n-ok (chave da planta: sem a s4, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS4, wallMat: FUNDO, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
  const comS16 = !!planPlace('Cinco Linhas'); // i18n-ok (chave da planta)
  const RET5 = { x0: -0.05, x1: 0.25, z0: 3.25, z1: 5.0 }; // (o vão da parede do corredor 3→4, 75,3 a 77 no mundo)
  let lajeRet: THREE.Object3D | undefined; // (é do corredor: a mesma pedra dele, com as juntas no mesmo lugar, rente à parede)
  argolaNaPorta(door);

  // ══ O PATAMAR, com o vão no pé (atrás, para o norte: só se vê de lá), e os degraus para o sul ══
  for (const [x0, y0, z0, x1, y1, z1] of SALA.solidos) solido(B, kit.slab, boxes, [], x0, y0, z0, x1, y1, z1);
  rects.push([PAT.x0, PAT.z0, PAT.x1, PAT.z1, PAT.y]);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z1, yHigh: PAT.y, n: DEG.n }));
  const dp = (DEG.zLow - PAT.z1) / DEG.n;
  for (let k = 0; k < DEG.n; k++) rects.push([PAT.x1 - 0.08, DEG.zLow - (k + 1) * dp, PAT.x1, DEG.zLow - k * dp, ((k + 1) * PAT.y) / DEG.n]);
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z0, PAT.x1 - 0.14, PAT.z0 + 0.14]]) {
    B.stone(x1 - x0, 0.7, z1 - z0, LISA, (x0 + x1) / 2, PAT.y + 0.35, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.7, z1) });
    rects.push([x0, z0, x1, z1]);
  }

  // ══ A BALANÇA ══ o travessão em cima da porta, com o eixo no meio; os dois pratos pendurados; o batente é o próprio chão
  const travessao = travessaoGeo(BAL.braco, 3.2);
  travessao.position.set(BAL.meio, EIXO, ZT);
  kit.group.add(travessao);
  {
    // o espigão: a rocha que sobra em cima da porta segura o eixo; no meio dele, o veio reto que o fiel cobre quando a balança está no nível
    const e = new THREE.Mesh(espigaoGeo(2.99, EIXO + 0.1, 2.3, 0.95, 0.42), LISA);
    e.position.set(BAL.meio, 0, 0);
    B.add(e);
    boxes.push({ min: V(BAL.meio - 0.55, 3.12, -0.5), max: V(BAL.meio + 0.55, EIXO + 0.6, 0) });
// (a régua: a face do espigão que avança até encostar no fiel. Quem olha de lado, do patamar, vê o fiel e o veio no mesmo lugar)
    B.stone(0.56, 2.62, 0.4, LISA, BAL.meio, 4.67, -0.66);
    B.stone(0.075, 2.62, 0.012, new THREE.MeshLambertMaterial({ color: 0x14111d }), BAL.meio, 4.67, -0.861);
    boxes.push({ min: V(BAL.meio - 0.28, 3.36, -0.9), max: V(BAL.meio + 0.28, 5.98, -0.4) });
    const F = new Forja(); // (as duas orelhas de ferro que abraçam o cubo)
    for (const s of [-1, 1]) F.barra(V(BAL.meio + s * 0.42, EIXO - 0.55, -0.5), V(BAL.meio + s * 0.12, EIXO + 0.62, -0.5), 0.14, 0.1);
    F.caixa(0.5, 0.14, 0.62, BAL.meio, EIXO + 0.62, -0.72);
    for (const k of CACHOS) if (k.pino) golaGeo(F, k.pino[0], k.pino[1]);
    golaGeo(F, -7.35, -14.75);
    kit.group.add(F.malha(false));
  }
  const YQ = 1.99; // (o meio do quadro da palavra, acima do prato)
  const LADOS = ['pena', 'crime'] as const;
  const pratos = LADOS.map((lado, i) => {
    const x = BAL[lado];
    const g = new THREE.Group();
    g.position.set(x, BAL.alto, BAL.z);
    kit.group.add(g);
    const laje = new THREE.Mesh(new THREE.BoxGeometry(2 * BAL.meiaX, 0.12, 2 * BAL.meiaZ), CHAPA);
    laje.position.y = -0.06;
    laje.receiveShadow = true;
    g.add(laje);
    kit.surfaces.push(laje);
    const { ferro, z: zq, ym } = pratoGeo(BAL.meiaX, BAL.meiaZ, EIXO - BAL.alto, ZT - BAL.z);
    g.add(ferro);
    kit.group.updateMatrixWorld(true);
    // (a palavra grande, no quadro que pende com o prato: lê-se do patamar)
    const ins = kit.inscribe({ words: [lado], x, y: BAL.alto + ym, z: BAL.z + zq, nx: 0, nz: -1, size: 0.98, age: 0, seed: 5310 + i });
    for (const p of ins.panels) g.attach(p.mesh);
    // a banqueta de pedra atrás do prato: parada, na altura do nível (as duas bordas são uma linha só, ou não são)
    solido(B, LISA, boxes, [], x - BAL.meiaX - 0.14, 0, BAL.z + BAL.meiaZ + 0.05, x + BAL.meiaX + 0.14, BAL.alto + ABA, Z1 + 0.05);
    const caixa: Box = { min: V(x - BAL.meiaX, BAL.alto - 0.12, BAL.z - BAL.meiaZ), max: V(x + BAL.meiaX, BAL.alto, BAL.z + BAL.meiaZ) };
    boxes.push(caixa);
    rects.push([x - BAL.meiaX, BAL.z - BAL.meiaZ, x + BAL.meiaX, Z1]);
    return { lado, x, g, caixa, ins };
  });

  // ══ OS CACHOS ══ um cubo = UM; pendurados em rosário sobre o prato deles; quando caem, assentam na metade de trás
  const PEDRA = pedraMat(1);
  const PEDRA7 = pedraMat(0.62); // (a do escuro do teto)
  const ordemNoPrato: Record<string, number> = { crime: 0, pena: 0 };
  const cachos = CACHOS.map((k) => {
    const prato = pratos.find((p) => p.lado === k.lado)!;
    const irmaos = CACHOS.filter((o) => o.lado === k.lado && !o.gema);
    const j = irmaos.indexOf(k);
    const x = k.gema ? prato.x + 0.1 : prato.x + (j - 1) * 0.66;
    const y0 = k.gema ? 7.7 : 3.7;
    const z = k.gema ? -0.55 : BAL.z - 0.35;
    const cubos = Array.from({ length: k.n }, (_, i) => {
      const m = new THREE.Mesh(pedraDoCacho(CUBO + 0.02, 5340 + i + j * 7 + (k.lado === 'crime' ? 50 : 0)), k.gema ? PEDRA7 : PEDRA);
      m.castShadow = true;
      m.userData.noCollide = true;
      kit.group.add(m);
      const s = ordemNoPrato[k.lado]++;
      return { m, de: V(x, y0 + i * PASSO + CUBO / 2, z), para: V(((s % 4) - 1.5) * 0.44, CUBO / 2 + Math.floor(s / 4) * (CUBO + 0.01), 0.45) };
    });
    const fio = fioGeo(H - y0);
    fio.position.set(x, y0, z);
    kit.group.add(fio);
    // o pino no chão, ao lado da parada, e o marco com o nome dele (o do segredo não tem nome: está no escuro do vão)
    const [px, pz] = k.pino ?? [-7.35, -14.75];
    const pino = pinoGeo();
    pino.position.set(px, 0.17, pz);
    kit.group.add(pino);
    if (k.rotulo) {
      const [rx, rz, sul] = k.rotulo;
      const { g, H: hm, meio } = marcoGeo();
      const q = new THREE.Mesh(g, MARCOM);
      q.position.set(rx, 0, rz);
      q.rotation.y = sul ? Math.PI : 0;
      B.add(q);
      const [mx, mz] = [MARCO.w / 2, MARCO.fundo / 2];
      boxes.push({ min: V(rx - mx, 0, rz - mz), max: V(rx + mx, hm, rz + mz) });
      rects.push([rx - mx, rz - mz, rx + mx, rz + mz, hm]);
      // (deitado na face do marco; os do sul, virados para quem olha para a balança)
      const ins = kit.inscribe({ words: [k.lado, `n${k.n}`], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.38, age: 0, seed: 5320 + j });
      const face = new THREE.Group();
      face.position.set(rx, meio, rz);
      face.rotation.set(MARCO.ang - Math.PI / 2, sul ? Math.PI : 0, 0, 'YXZ');
      ins.panels.forEach((p, n) => {
        face.add(p.mesh);
        p.mesh.position.set(n ? 0.24 : -0.24, 0, 0.006); // (os dois juntos: cabem maiores no marco)
        p.mesh.rotation.set(0, 0, 0);
        p.mesh.userData.noCollide = true;
      });
      kit.group.add(face);
      ins.center.set(rx, meio, rz);
      ins.normal.set(0, Math.cos(MARCO.ang), (sul ? -1 : 1) * Math.sin(MARCO.ang));
    }
    return { ...k, prato, cubos, fio, pino, solto: false, t: 0, pousou: false };
  });
  const cacho = (id: string) => cachos.find((k) => k.id === id)!;

  // ══ A CORRENTE do meio: a argola pendurada; puxada, desce e fica embaixo enquanto o rastro que ela acendeu durar ══
  const corrente = new THREE.Group();
  corrente.position.set(SALA.corrente[0], 0, SALA.corrente[1]);
  {
    const F = new Forja().corrente(V(0, 1.38, 0), V(0, H + 0.6, 0), 0.13, 0.025);
    F.geo(new THREE.TorusGeometry(0.16, 0.036, 7, 16).translate(0, 1.2, 0), [0.4, 0.25, 0.12]);
    F.geo(new THREE.TorusGeometry(0.16, 0.041, 7, 8, 1.9).rotateZ(-Math.PI / 2 - 0.95).translate(0, 1.2, 0), [0.52, 0.36, 0.2]); // (gasta embaixo, onde a mão pega)
    corrente.add(F.malha());
    kit.group.add(corrente);
  }

  // ══ A PLACA do segredo e o NICHO ══
  const pl = PARADAS.find((p) => p.id === 'PL')!.p;
  const placa = makePlate(kit, ctx, { x: pl[0], z: pl[1], y: -0.04, half: 0.6, autoAim: false }); // (4 cm afundada no piso: o dado que desliza não bate na laje dela)
  const [nx, ny, nz] = SALA.gema.nicho;
  const [stone0, lisoN] = [kit.stone, rocha5(U, { claro: 1.15, sulcos: 0 }) as unknown as THREE.MeshLambertMaterial];
  kit.stone = lisoN; // (o nicho é da mesma rocha gasta: sem tijolo)
  const nicho = makeGemNiche(kit, ctx, nx, ny, nz, 1, 0, undefined, SALA.gema.id);
  kit.stone = stone0;

  // ══ O ESTADO ══
  let puxada = false;
  let argK = 0;
  let presa: (readonly string[])[] = []; // (os rastros que a corrente acendeu: enquanto um deles existir, ela fica embaixo)
  let relogio = 0;
  let solta = 0; // (quando ela pode subir, se não havia rastro nenhum)
  const acesos = new Set<string>(); // os anéis por onde a luz passou
  let k = 0; // o prato: + = o CRIME desceu; 1 = encostou no chão
  let vel = 0;
  let fora = 0; // há quanto tempo a diferença passa da janela
  let tocou = false;
  let nivel = 0;
  let solved = false;
  let doorK = 0;
  // (docs/cap5/som.md) os sons da sala, só com o jogador nela; e o que o travessão fazia no quadro de antes
  const soa = (key: string, at: THREE.Vector3, vol = 1) => void (ctx.here() && ctx.sfx('cap5', key, at, vol));
  const eixo = V(BAL.meio, EIXO, ZT);
  let alvoAntes = 0;
  let quieto = true;
  let chao = false; // (um prato está no chão)
  const vivos = () => [ctx.entao.rastro, ctx.entao.rastroEco].filter((r): r is readonly string[] => !!r);
  const noPrato = (p: THREE.Vector3) => pratos.find((q) => Math.abs(p.x - q.x) < BAL.meiaX + 0.05 && Math.abs(p.z - BAL.z) < BAL.meiaZ + 0.05 && p.y > 0.3 && p.y < 2.6) ?? null;
  const pesoDe = (lado: string) => {
    let n = 0;
    for (const q of cachos) if (q.pousou && q.lado === lado) n += q.n;
    if (ctx.die.state === 'rest' && ctx.die.face === 2 && noPrato(ctx.die.pos)?.lado === lado) n += BAL.dado;
    if (ctx.eco.here && ctx.eco.face === 2 && noPrato(ctx.eco.pos)?.lado === lado) n += BAL.dado;
    return n;
  };
  const diferenca = () => pesoDe('crime') - pesoDe('pena');
  const semDado = () => {
    let d = 0;
    for (const q of cachos) if (q.pousou) d += q.lado === 'crime' ? q.n : -q.n;
    return d;
  };
  const todas = () => cachos.every((q) => q.gema || q.pousou);
  const alvoK = (d: number) => (Math.abs(d) > BAL.janela ? Math.sign(d) : d * 0.5);
  const poeCacho = (q: (typeof cachos)[number]) => {
    const u = q.pousou ? 1 : q.solto ? Math.min(1, q.t / QUEDA) : 0;
    const base = q.prato.g.position;
    // (o pino afunda na gola; a corrente, sem peso, foge para o teto)
    const w = q.pousou ? 1 : q.solto ? Math.min(1, q.t / QUEDA) : 0;
    q.pino.position.y = 0.17 - 0.44 * Math.min(1, w * 4);
    q.pino.visible = w < 1;
    q.fio.position.y = q.cubos[0].de.y - CUBO / 2 + 6 * w * w;
    q.fio.visible = w < 1;
    for (const cb of q.cubos) {
      const [ax, ay, az] = [base.x + cb.para.x, base.y + cb.para.y, base.z + cb.para.z];
      cb.m.position.set(cb.de.x + (ax - cb.de.x) * u, cb.de.y + (ay - cb.de.y) * u * u, cb.de.z + (az - cb.de.z) * u);
    }
  };
  const poeBalanca = () => {
    const dy = BAL.curso * k;
    travessao.rotation.z = -Math.asin(dy / BAL.braco);
    for (const p of pratos) {
      const y = BAL.alto - (p.lado === 'crime' ? dy : -dy);
      p.g.position.y = y;
      p.caixa.min.y = y - 0.12;
      p.caixa.max.y = y;
    }
    for (const p of pratos) p.ins.center.y = p.g.position.y + YQ;
    for (const s of sockets) s.y = BAL.alto - (s.lado === 'crime' ? dy : -dy);
  };
  const sockets = pratos.map((p) => ({ x: p.x, y: BAL.alto, z: BAL.lugarDoDado, r: 0.9, face: 2 as const, lado: p.lado }));

  const PARS: Parada[] = PARADAS.map((p) => {
    const ponto = V(p.p[0], 0, p.p[1]);
    if (p.id === SALA.fonte) return { id: p.id, tipo: p.tipo, ponto, ativa: () => puxada, corpo: () => [corrente] };
    if (p.anel) return { id: p.id, tipo: p.tipo, ponto, ativa: () => acesos.has(p.id), disparar: () => void acesos.add(p.id) };
    if (p.id === 'PL') return { id: p.id, tipo: p.tipo, ponto, ativa: () => placa.down, disparar: () => ctx.sfx('plateDown'), corpo: () => [placa.slab] };
    const q = cacho(p.id);
    return {
      id: p.id,
      tipo: p.tipo,
      ponto,
      ativa: () => q.solto,
      disparar: () => {
        if (q.solto) return;
        q.solto = true;
        q.t = 0;
        soa('pino', ponto);
        soa('foge', q.cubos[0].de);
      },
      corpo: () => [q.pino],
    };
  });

  // ══ A LUZ ══
  // (pouco fogo e longe da balança: um na entrada, dois no fundo. Quem mostra as pedras é a luz fria de cima)
  kit.torch(X0 + 0.02, 5.2, -10.8, 1, 0, 0.3, 0xff9a3c, 10);
  kit.torch(4.6, 2.9, Z0 + 0.02, 0, 1, 2.1, 0xff9a3c, 18);
  kit.light(BAL.pena + 0.9, 5.4, -4.6, 0xb2b8d8, 32);
  kit.light(BAL.crime - 0.7, 5.4, -4.6, 0xb2b8d8, 32);
  // ══ A CALHA DOS ECOS ══ pela parede do leste, do norte para o sul, descendo para o lado do abismo. (a peça foi feita para a parede do sul: aqui ela é
  // posta num grupo girado e espelhado, e as caixas trocam de eixo)
  const lado5 = new THREE.Group();
  lado5.rotation.y = Math.PI / 2;
  lado5.scale.x = -1;
  kit.group.add(lado5);
  const bx: Box[] = [];
  const calha = calhaDosEcos({ group: lado5 } as unknown as Kit, U, bx, { x0: Z0, x1: Z1, z: X1, y0: 5.5, y1: 3.75 });
  for (const b of bx) boxes.push({ min: V(b.min.z, b.min.y, b.min.x), max: V(b.max.z, b.max.y, b.max.x) });
  // ══ QUEM PASSOU ══ alguém tentou esquentar os pés aqui: um fogo pequeno, morto há muito, na pedra nua; os panos com que enrolava os pés, um deles
  // posto a secar no parapeito
  {
    const vida = new Vida(kit, B, c4Mats(), boxes, rects, 5341);
    const [fx, fz] = [5.6, -15.6];
    const cinza = [0.24, 0.23, 0.32] as const;
    vida.geo(new THREE.CylinderGeometry(0.22, 0.42, 0.03, 9).scale(1, 1, 0.8).translate(fx, 0.016, fz), cinza);
    vida.geo(new THREE.CylinderGeometry(0.09, 0.24, 0.05, 7).translate(fx + 0.05, 0.05, fz - 0.03), [0.34, 0.33, 0.44]);
    // (os tocos carvoados: caídos uns por cima dos outros, a ponta queimada para dentro)
    for (const [a, l, d, h] of [[0.4, 0.5, 0.24, 0.1], [1.5, 0.34, 0.2, 0.06], [2.7, 0.42, 0.26, 0.12], [3.9, 0.26, 0.3, 0.04], [5.1, 0.46, 0.2, 0.08]] as const) {
      const p = V(fx + Math.cos(a) * d, 0, fz + Math.sin(a) * d);
      vida.geo(new THREE.CylinderGeometry(0.028, 0.036, l, 5).rotateX(Math.PI / 2 + h * 2.2).rotateY(-a + Math.PI / 2 + h * 3).translate(p.x, 0.05 + h * 0.5, p.z), [0.028, 0.025, 0.034]);
      const q = V(fx + Math.cos(a) * (d + l * 0.52), 0.04, fz + Math.sin(a) * (d + l * 0.52));
      vida.geo(new THREE.BoxGeometry(0.075, 0.07, 0.09).rotateY(-a).translate(q.x, q.y, q.z), [0.1, 0.09, 0.12]);
    }
    vida.esteira(fx - 0.95, fz + 0.75, 0.75, 1.5, -0.85, [0.17, 0.1, 0.15]);
    vida.dobrado(fx - 1.42, 0.03, fz + 1.2, [0.27, 0.22, 0.3], 0.42, 0.3, -0.7);
    vida.pano(V(PAT.x1 + 0.02, PAT.y + 0.72, -13.55), V(PAT.x1 + 0.02, PAT.y + 0.72, -13.2), V(PAT.x1 + 0.03, PAT.y + 0.1, -13.52), V(PAT.x1 + 0.03, PAT.y + 0.22, -13.2), V(1, 0, 0), [0.34, 0.17, 0.2], { pregas: 3, fundo: 0.015, solta: 0.012 });
    vida.quad(V(PAT.x1 - 0.17, PAT.y + 0.72, -13.55), V(PAT.x1 + 0.02, PAT.y + 0.72, -13.55), V(PAT.x1 + 0.02, PAT.y + 0.72, -13.2), V(PAT.x1 - 0.17, PAT.y + 0.72, -13.2), [0.34, 0.17, 0.2], V(0, 1, 0));
    vida.fim();
  }
  const sopro = bafo();
  kit.group.add(sopro.m);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 2.2, altoS: 0.8 }), ROCHA));
  B.flush(kit);
  kit.bake();

  // o que o chão espelha: os seis cachos, os dois pratos (com o que caiu neles) e o espigão
  const poeEspelho = () => {
    const [C, K] = [espelho.coisas.value, espelho.cores.value];
    let n = 0;
    for (const q of cachos) {
      if (q.gema) continue;
      const y = q.cubos[0].m.position.y - CUBO / 2;
      C[n].set(q.cubos[0].m.position.x, q.pousou ? -1 : CUBO / 2, y, y + (q.n - 1) * PASSO + CUBO);
      K[n++].w = PASSO;
    }
    for (const p of pratos) {
      const caidas = cachos.reduce((s, q) => s + (q.pousou && q.lado === p.lado ? q.n : 0), 0);
      const y = p.g.position.y;
      C[n].set(p.x, BAL.meiaX, y - 0.1, y + 0.04 + Math.ceil(caidas / 4) * 0.36);
      K[n++].set(...((caidas ? [0.5, 0.5, 0.6] : [0.3, 0.29, 0.4]) as [number, number, number]), 0);
    }
    C[n].set(BAL.meio, 0.5, 3.2, EIXO + 0.4);
    K[n].set(0.2, 0.19, 0.3, 0);
  };
  const poeInicio = () => {
    puxada = false;
    argK = 0;
    presa = [];
    acesos.clear();
    for (const q of cachos) {
      q.solto = q.pousou = false;
      q.t = 0;
    }
    k = vel = fora = nivel = alvoAntes = 0;
    quieto = true;
    chao = false;
    tocou = false;
    placa.reset();
    nicho.reset();
    corrente.position.y = 0;
    poeBalanca();
    cachos.forEach(poeCacho);
  };
  poeInicio();
  const derruba = (gema: boolean) => {
    for (const q of cachos)
      if (!q.gema || gema) {
        q.solto = q.pousou = true;
        q.t = QUEDA;
      }
    k = alvoAntes = alvoK(diferenca());
    poeBalanca();
    cachos.forEach(poeCacho);
  };
  const groundY = (x: number, z: number) => {
    if (x > PAT.x1 || z < PAT.z0 || z >= DEG.zLow) return 0;
    return z <= PAT.z1 ? PAT.y : Math.min(PAT.y, (Math.ceil((DEG.zLow - z) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  // (embaixo do patamar, no vão, o dado está no chão: o motor pergunta pelo ponto, e quem está no vão é só ele)
  const noVao = (x: number, z: number) => x > VAO[0] && x < VAO[2] && z > VAO[1] - 0.3 && z < VAO[3] && ctx.die.pos.y < VAO[4];
  const estado = () => ({ puxada, caidos: cachos.filter((q) => q.solto).map((q) => q.id), diferenca: diferenca(), resolvida: solved });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__c5frio = () => ({ ...estado(), k: +k.toFixed(3), porta: doorK, tocou, nicho: nivel, acesos: [...acesos], placa: placa.down, SALA, puxa: () => puxar(), cai: (id: string) => PARS.find((p) => p.id === id)!.disparar!() });
  const puxar = () => {
    if (puxada || ctx.dark() > 0) return;
    puxada = true;
    presa = vivos();
    solta = relogio + 0.7;
    soa('corrente', V(SALA.corrente[0], 1.2, SALA.corrente[1]));
  };

  return {
    chapter: 5,
    name: 'Frio nos Pés', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('A pedra não esquenta.', 'The stone never warms up.', 'La piedra no se calienta.'), // (narrador, docs/cap5/textos.md)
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
    // A BOCA DO ELEVADOR DE PEDRA (a volta da s16, rooms/c5cincolinhas.ts): o corredor da porta tem um vão na parede do leste, fechado por uma laje até a
    // face 6 ser do jogador
    links: comS16 ? [{ id: 'retorno5', at: { x: RET5.x0, z: (RET5.z0 + RET5.z1) / 2 - 0.075, dx: 1, dz: 0 }, y: 0 }] : undefined,
    dressCorridor: comS16
      ? (pts, _y, toRoom) => {
          const l = toRoom(new THREE.Vector3(pts[0][0], 0, pts[0][1])); // (a sala está no giro N: do local ao mundo, só se soma)
          const [ox, oz] = [pts[0][0] - l.x, pts[0][1] - l.z];
          return {
            vaos: [[RET5.x0 - 0.05 + ox, RET5.z0 + oz, RET5.x1 + 0.05 + ox, RET5.z1 + oz]],
            build({ kit: k, y, h }) {
              const x1 = RET5.x1 - 0.02;
              const m = k.box(x1 - RET5.x0, h, RET5.z1 - RET5.z0, k.brick([1, 1], 0.85, 71), (RET5.x0 + x1) / 2 + ox, y + h / 2, (RET5.z0 + RET5.z1) / 2 + oz);
              m.userData.noPlan = m.userData.noCollide = true; // (a colisão dela é a da sala, enquanto está fechada)
              m.visible = !ctx.flag('atravessar');
              lajeRet = m;
            },
          };
        }
      : undefined,
    start: V(X0 + 0.8, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2,
    fog: { color: '#080916', near: 18, far: 44 },
    ambient: { color: 0x666ea6, intensity: 1.9 },
    boxes: [...boxes, ...kit.boxes, ...placa.boxes],
    // (docs/cap5/som.md) o ar do capítulo, mais seco e parado: nenhuma água na sala, a gota é rara, a pedra lisa devolve claro. Do abismo, atrás da rocha do
    // sul, só um resto, perto da porta
    ambience: {
      size: 0.74,
      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.05, dripEvery: [8, 20], dripFar: 0.8, windTone: 0.55, verbLP: 7600, nearK: 1 },
      fontes: [{ som: 'queda', x: -12, y: -12, z: 9, r: 34, v: 0.22, lp: 320 }],
    },
    surfaceAt: (x, z) => (groundY(x, z) > 0.01 ? 'stone' : 'wet'),
    eco: true,
    entao: true,
    paradas: () => PARS,
    polido: polidoDe(PARADAS, SALA.faixas, SALA.larg),
    sockets,
    interactables: [
      {
        pos: V(SALA.corrente[0], 1.2, SALA.corrente[1]),
        r: 1.6,
        label: T('Puxar a corrente', 'Pull the chain', 'Tirar de la cadena'),
        enabled: () => !puxada,
        use: puxar,
      },
      {
        pos: V(SALA.mundo.saida.x, 1.3, Z1 - 0.3),
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 0, 1),
        use: () => {
          if (solved || tocou || ctx.dark() > 0) return;
          if (todas() && diferenca() === 0) {
            solved = true;
            ctx.sfx('door');
          } else ctx.recusa();
        },
      },
      nicho.interactable,
    ],
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects(), ...(comS16 && !ctx.flag('atravessar') ? [[RET5.x0, RET5.z0, RET5.x1, RET5.z1] as Rect] : [])],
    clampDie(p, v, e, R) {
      const bb = (axis: 'x' | 'y' | 'z', w: number, sgn: 1 | -1) => {
        p[axis] = w;
        if (sgn * v[axis] < 0) v[axis] = -v[axis] * e;
      };
      if (p.y > H - R) bb('y', H - R, -1);
      if (p.x < X0 + R) bb('x', X0 + R, 1);
      else if (p.x > X1 - R) bb('x', X1 - R, -1);
      if (p.z < Z0 + R) bb('z', Z0 + R, 1);
      else if (p.z > Z1 - R) bb('z', Z1 - R, -1);
    },
    groundY: (x, z) => groundY(x, z),
    dieFloor: (x, z) => (noVao(x, z) ? 0 : groundY(x, z)),
    holdsDie: () => placa.holds() || !!noPrato(ctx.die.pos),
    update(dt, t) {
      if (lajeRet) lajeRet.visible = !ctx.flag('atravessar');
      relogio += dt;
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      calha.anda(t, true);
      poeEspelho();
      sopro.anda(dt, ctx.player.pos, ctx.aim().d);
      placa.update(dt);
      nicho.update(dt, t);
      // a corrente: sobe quando o rastro que ela acendeu não existe mais (sem rastro nenhum, logo)
      if (puxada && relogio > solta) {
        const v = vivos();
        if (!presa.some((r) => v.includes(r))) {
          puxada = false;
          presa = [];
          acesos.clear();
          soa('correnteVolta', V(SALA.corrente[0], 1.2, SALA.corrente[1]));
        }
      }
      argK += ((puxada ? 1 : 0) - argK) * Math.min(1, dt * 8);
      corrente.position.y = -0.45 * argK;
      // os cachos que caem
      for (const q of cachos) {
        if (!q.solto || q.pousou) continue;
        q.t += dt;
        if (q.t >= QUEDA) {
          q.pousou = true;
          soa(`cacho${q.n}`, q.prato.g.position);
        }
      }
      // a balança
      const d = diferenca();
      const alvo = alvoK(d);
      const antes = k;
      vel += (60 * (alvo - k) - 11 * vel) * Math.min(dt, 0.04);
      k += vel * Math.min(dt, 0.04);
      if (Math.abs(k) > 1) {
        k = Math.sign(k);
        vel = 0;
      }
      // (o som dela: range quando sai, assenta quando para, nivelada ou não; e o prato que chega ao chão, um nada antes da recusa)
      if (Math.abs(alvo - alvoAntes) > 0.2) {
        soa('pende', eixo, Math.min(1, 0.4 + 0.6 * Math.abs(alvo - k)));
        quieto = false;
      }
      alvoAntes = alvo;
      if (!chao && Math.abs(alvo) === 1 && k * alvo > 0.93) {
        chao = quieto = true;
        soa('encosta', pratos[k > 0 ? 1 : 0].g.position);
      } else if (chao && Math.abs(k) < 0.8) chao = false;
      if (!quieto && Math.abs(vel) < 0.06 && Math.abs(alvo - k) < 0.02) {
        quieto = true;
        soa('assenta', eixo);
      }
      const lado = ctx.die.state === 'rest' ? noPrato(ctx.die.pos)?.lado : undefined;
      if (lado) ctx.die.pos.y -= (lado === 'crime' ? 1 : -1) * BAL.curso * (k - antes);
      poeBalanca();
      cachos.forEach(poeCacho);
      // O JULGAMENTO: o prato encostou no chão (a diferença passou da janela por mais de um instante)
      fora = Math.abs(d) > BAL.janela ? fora + dt : 0;
      if (!solved && !tocou && fora > JUNTAS && (Math.abs(k) > 0.97 || fora > 1)) {
        tocou = true;
        ctx.recusa();
      }
      // o segredo: as sete embaixo e a balança nivelada sem o dado (nem o eco) em prato nenhum
      const livre = cachos.every((q) => q.pousou) && semDado() === 0 && pesoDe('crime') === pesoDe('pena') && !(ctx.eco.here && noPrato(ctx.eco.pos)) && !(ctx.die.state === 'rest' && noPrato(ctx.die.pos));
      nivel = livre ? nivel + dt : 0;
      if (nivel > 0.6) nicho.open();
      if (solved && doorK < 1) {
        doorK = Math.min(1, doorK + dt / 1.8);
        door.setOpen(doorK);
      }
    },
    reset() {
      if (!solved) poeInicio();
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: as pedras nos pratos, a porta aberta
    skip() {
      poeInicio();
      derruba(diary.hasGem(SALA.gema.id));
      solved = true;
      doorK = 1;
      door.setOpen(1);
    },
    bonus: () => nicho.taken,
    isSolved: () => solved,
    dispose() {},
  };
}
