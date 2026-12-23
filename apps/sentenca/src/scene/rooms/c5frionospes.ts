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
// (GRAYBOX do enigmista: a arte acaba com o cenógrafo.)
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
import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';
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
const QUEDA = 0.45; // s: do pino ao prato (todas iguais: quem parte junto chega junto)

export function buildC5FrioNosPes(ctx: Ctx): Room {
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.55 });
  const ROCHA = rocha5(U, { brilho: 1.5 });
  const LISA = rocha5(U, { claro: 1.6, brilho: 1.6, sulcos: 0 });
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x57525f, emissive: 0x09080c });
  const PEDRA = new THREE.MeshLambertMaterial({ color: 0xaab4ac, emissive: 0x10120f }); // (a pedra aferida das balanças do capítulo 2)
  const BRASEADO = new THREE.MeshLambertMaterial({ color: 0xc8a050, emissive: 0x20160a });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  const desenho = PARADAS.map((p) => (p.anel ? { ...p, tipo: 'marco' as const } : p));
  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: desenho, faixas: SALA.faixas, larg: SALA.larg, placas: CACHOS.filter((c) => c.rotulo).map((c) => [c.rotulo![0], c.rotulo![1]] as [number, number]), seed: 5301 })));
  const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2).rotateX(Math.PI / 2), ROCHA);
  c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
  kit.add(c);
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1); // o leste
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS4 = !!planPlace('A Beira'); // i18n-ok (chave da planta: sem a s4, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS4, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('F', SALA.mundo.saida.x, X0, X1, Z0, Z1) });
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
  const travessao = new THREE.Group();
  const EIXO = 6.2;
  travessao.position.set(BAL.meio, EIXO, -0.3);
  {
    const barra = new THREE.Mesh(new THREE.BoxGeometry(2 * BAL.braco + 0.3, 0.22, 0.2), FERRO);
    const fiel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.08), BRASEADO);
    fiel.position.set(0, 0.55, 0.0);
    barra.userData.noCollide = fiel.userData.noCollide = true;
    travessao.add(barra, fiel);
    kit.group.add(travessao);
    B.stone(0.7, 0.7, 0.3, LISA, BAL.meio, EIXO, -0.15);
    B.stone(0.12, 0.3, 0.06, LISA, BAL.meio, EIXO + 1.25, -0.05); // (a marca do meio, atrás do fiel)
  }
  const LADOS = ['pena', 'crime'] as const;
  const pratos = LADOS.map((lado, i) => {
    const x = BAL[lado];
    const g = new THREE.Group();
    g.position.set(x, BAL.alto, BAL.z);
    kit.group.add(g);
    const laje = new THREE.Mesh(new THREE.BoxGeometry(2 * BAL.meiaX, 0.12, 2 * BAL.meiaZ), PEDRA);
    laje.position.y = -0.06;
    g.add(laje);
    kit.surfaces.push(laje);
    for (const sx of [-1, 1]) {
      const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, EIXO - BAL.alto, 5), FERRO);
      vara.position.set(sx * (BAL.meiaX - 0.06), (EIXO - BAL.alto) / 2, 0.75);
      vara.userData.noCollide = true;
      g.add(vara);
    }
    g.updateMatrixWorld(true);
    kit.group.updateMatrixWorld(true);
    const ins = kit.inscribe({ words: [lado], x, y: BAL.alto - 0.34, z: BAL.z - BAL.meiaZ - 0.03, nx: 0, nz: -1, size: 0.4, age: 0.1, seed: 5310 + i });
    const placa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.05), PEDRA);
    placa.position.set(0, -0.34, -BAL.meiaZ + 0.0);
    placa.userData.noCollide = true;
    g.add(placa);
    for (const p of ins.panels) g.attach(p.mesh);
    const caixa: Box = { min: V(x - BAL.meiaX, BAL.alto - 0.12, BAL.z - BAL.meiaZ), max: V(x + BAL.meiaX, BAL.alto, BAL.z + BAL.meiaZ) };
    boxes.push(caixa);
    rects.push([x - BAL.meiaX, BAL.z - BAL.meiaZ, x + BAL.meiaX, Z1]);
    return { lado, x, g, caixa };
  });

  // ══ OS CACHOS ══ um cubo = UM; pendurados em rosário sobre o prato deles; quando caem, assentam na metade de trás
  const ordemNoPrato: Record<string, number> = { crime: 0, pena: 0 };
  const cachos = CACHOS.map((k) => {
    const prato = pratos.find((p) => p.lado === k.lado)!;
    const irmaos = CACHOS.filter((o) => o.lado === k.lado && !o.gema);
    const j = irmaos.indexOf(k);
    const x = k.gema ? prato.x + 0.1 : prato.x + (j - 1) * 0.66;
    const y0 = k.gema ? 7.7 : 3.7;
    const z = k.gema ? -0.55 : BAL.z - 0.35;
    const cubos = Array.from({ length: k.n }, (_, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(CUBO, CUBO, CUBO), PEDRA);
      m.castShadow = true;
      m.userData.noCollide = true;
      kit.group.add(m);
      const s = ordemNoPrato[k.lado]++;
      return { m, de: V(x, y0 + i * (CUBO + 0.07) + CUBO / 2, z), para: V(((s % 4) - 1.5) * 0.44, CUBO / 2 + Math.floor(s / 4) * (CUBO + 0.01), 0.45) };
    });
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, H - y0, 4), FERRO);
    fio.position.set(x, (H + y0) / 2, z);
    fio.userData.noCollide = true;
    kit.group.add(fio);
    // o pino no chão, ao lado da parada, e o nome dele deitado na pedra (o do segredo não tem nome: está no escuro do vão)
    const [px, pz] = k.pino ?? [-7.35, -14.75];
    const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.34, 8), BRASEADO);
    pino.position.set(px, 0.17, pz);
    pino.userData.noCollide = true;
    kit.group.add(pino);
    if (k.rotulo) {
      const ins = kit.inscribe({ words: [k.lado, `n${k.n}`], x: k.rotulo[0], y: 0.014, z: k.rotulo[1], nx: 0, nz: 1, size: 0.36, age: 0.1, seed: 5320 + j });
      const m = ins.panels[0].mesh;
      m.position.set(k.rotulo[0], 0.014, k.rotulo[1]);
      m.rotation.set(-Math.PI / 2, 0, k.rotulo[2] ? Math.PI : 0); // (deitado; os do sul, virados para quem olha para a balança)
      m.userData.noCollide = true;
      ins.normal.set(0, 1, 0);
    }
    return { ...k, prato, cubos, fio, pino, solto: false, t: 0, pousou: false };
  });
  const cacho = (id: string) => cachos.find((k) => k.id === id)!;

  // ══ A CORRENTE do meio: a argola pendurada; puxada, desce e fica embaixo enquanto o rastro que ela acendeu durar ══
  const corrente = new THREE.Group();
  corrente.position.set(SALA.corrente[0], 0, SALA.corrente[1]);
  {
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, H, 5), FERRO);
    fio.position.y = 1.35 + H / 2;
    const argola = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 6, 14), BRASEADO);
    argola.position.y = 1.2;
    fio.userData.noCollide = argola.userData.noCollide = true;
    corrente.add(fio, argola);
    kit.group.add(corrente);
  }

  // ══ A PLACA do segredo e o NICHO ══
  const pl = PARADAS.find((p) => p.id === 'PL')!.p;
  const placa = makePlate(kit, ctx, { x: pl[0], z: pl[1], y: -0.04, half: 0.6, autoAim: false }); // (4 cm afundada no piso: o dado que desliza não bate na laje dela)
  const [nx, ny, nz] = SALA.gema.nicho;
  const nicho = makeGemNiche(kit, ctx, nx, ny, nz, 1, 0, undefined, SALA.gema.id);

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
    q.pino.visible = !q.solto;
    q.fio.visible = !q.solto;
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
        ctx.sfx('cap5', 'pedra', ponto); // (som provisório: o do pino é do sonoplasta)
      },
      corpo: () => [q.pino],
    };
  });

  // ══ A LUZ ══
  kit.torch(X0 + 0.02, 5.2, -10.8, 1, 0, 0.3, 0xff9a3c, 22);
  kit.torch(X1 - 0.02, 3.0, -5, -1, 0, 1.3, 0xff9a3c, 24);
  kit.torch(3, 3.0, Z0 + 0.02, 0, 1, 2.1, 0xff9a3c, 24);
  kit.torch(BAL.meio + 2.2, 3.4, Z1 - 0.02, 0, -1, 2.9, 0xff9a3c, 22);
  // (a balança se lê da entrada, a 15 m: uma luz fria em cima dos pratos e dos cachos)
  kit.light(BAL.pena + 0.6, 4.2, -3.6, 0xb9c4ff, 26);
  kit.light(BAL.crime - 0.4, 4.2, -3.6, 0xb9c4ff, 26);
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 2.2 }), ROCHA));
  B.flush(kit);
  kit.bake();

  const poeInicio = () => {
    puxada = false;
    argK = 0;
    presa = [];
    acesos.clear();
    for (const q of cachos) {
      q.solto = q.pousou = false;
      q.t = 0;
    }
    k = vel = fora = nivel = 0;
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
    k = alvoK(diferenca());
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
    ctx.sfx('cap5', 'alavanca', V(SALA.corrente[0], 1.2, SALA.corrente[1]));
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
    start: V(X0 + 0.8, PAT.y, SALA.mundo.entrada.z),
    startYaw: -Math.PI / 2,
    fog: { color: '#0a0814', near: 16, far: 42 },
    ambient: { color: 0x7a74a4, intensity: 2.2 },
    boxes: [...boxes, ...kit.boxes, ...placa.boxes],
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
    rects: () => [...rects, ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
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
      relogio += dt;
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      placa.update(dt);
      nicho.update(dt, t);
      // a corrente: sobe quando o rastro que ela acendeu não existe mais (sem rastro nenhum, logo)
      if (puxada && relogio > solta) {
        const v = vivos();
        if (!presa.some((r) => v.includes(r))) {
          puxada = false;
          presa = [];
          acesos.clear();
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
          ctx.sfx('weightDown');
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
      const lado = ctx.die.state === 'rest' ? noPrato(ctx.die.pos)?.lado : undefined;
      if (lado) ctx.die.pos.y -= (lado === 'crime' ? 1 : -1) * BAL.curso * (k - antes);
      poeBalanca();
      cachos.forEach(poeCacho);
      // O JULGAMENTO: o prato encostou no chão (a diferença passou da janela por mais de um instante)
      fora = Math.abs(d) > BAL.janela ? fora + dt : 0;
      if (!solved && !tocou && fora > JUNTAS && (Math.abs(k) > 0.97 || fora > 1)) {
        tocou = true;
        ctx.sfx('plateDown');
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
