// CAPÍTULO 5 · SALA 2 · ESCORREGÃO (docs/cap5/puzzles.md §2; docs/cap5/planta.md; PUZZLES.md; `tools/verify_c5_escorregao.mjs`).
// A CORRIDA: a mesma alavanca solta a luz por dois braços do chão ao mesmo tempo, e a frase se escreve ENTRE eles.
// O LUGAR: a alavanca no meio; ao norte, lajes com PEGAR, E, DOIS, LIVRO; ao sul, PEDRA, ABRIR, PORTA, SINO. A porta, no leste, tem uma PEDRA na
// frente; a verga em cima dela está lisa, e as palavras se escrevem ali na ordem em que acendem.
// A SOLUÇÃO: «PEGAR PEDRA E ABRIR PORTA». Um rastro L a1 a2 PEGAR a5 a6 E (o eco o segura, com DE NOVO) e outro L b1 b2 b3 PEDRA b4 b5 b6 ABRIR PORTA;
// puxar a alavanca; «Tentar abrir» a porta.
// O JULGAMENTO: as palavras que acenderam desde a alavanca têm de ser essas cinco, nessa ordem e só elas (duas juntas não contam). Senão, a recusa.
// A ARTE (c5arte.ts, DESIGN.md §283): a mesma rocha da s1, já sem bloco nenhum: gasta até ficar lisa. O corrimão que havia foi arrancado. O subtítulo é o do
// `narrador` (docs/cap5/textos.md).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';
import { ST } from '../arch';
import { Batch } from '../peso';
import { planPlace } from '../plan';
import { argolaNaPorta } from '../argola';
import type { Inscription } from '../inscription';
import { c4Mats, solido } from './c4kit';
import { stairs } from './shell';
import { Vida } from './c4vida';
import { andaLuz5, calhaDosEcos, chao5, comeca5, curvas, luz5, pedraPendurada, pisoCom, rocha5, TEMA5 } from './c5arte';
import { alavanca, historia, JUNTAS, olhaPara, polidoDe } from './c5kit';
import type { Box, Ctx, Parada, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// Coordenadas LOCAIS: x para o leste, z negativo para o norte; no mundo, x = 56 + x e y = 72 + z (src/scene/planta_cap5.json). y 0 = o chão (-101).
const SALA = {
  "sala": "Escorregão",
  "planta": {"nivel": -101, "largura": 14, "comprimento": 18, "teto": 8},
  "caixa": {"X0": -7, "X1": 7, "Z0": -18, "Z1": 0},
  "mundo": {"origem": [56.0, 72.0], "nota": "x do mundo = 56 + x; y do mundo = 72 + z (planta_cap5.py: a sala 2 em x 49 a 63, y 54 a 72)", "entrada": {"parede": "W", "z": -6.0, "de": "a s1; entra-se a -99, num patamar 2 m acima do chão"}, "saida": {"parede": "E", "z": -14.0, "para": "a s3 (a -101)"}},
  "larg": 0.9,
  "R": 0.22,
  "patamar": {"rect": [-7.0, -7.4, -5.4, -4.6], "y": 2.0, "degraus": {"zLow": -10.2, "n": 7}},
  "fonte": "L",
  "alavanca": [0.85, -9.0],
  "acesas": [],
  "ordem": ["PEGAR", "PEDRA", "E", "ABRIR", "PORTA"],
  "pedra": [5.35, -15.0, 6.45, -13.0, 1.5],
  "paradas": [
    {"id": "L", "tipo": "estado", "p": [0, -9], "o_que_e": "o pé da alavanca (uma vez só: ela desce e trava)"},
    {"id": "PEGAR", "tipo": "estado", "p": [-2, -14], "palavra": "pegar"},
    {"id": "E", "tipo": "estado", "p": [0, -14], "palavra": "e"},
    {"id": "DOIS", "tipo": "estado", "p": [4, -14], "palavra": "n2"},
    {"id": "PEDRA", "tipo": "estado", "p": [0, -4], "palavra": "pedra"},
    {"id": "ABRIR", "tipo": "estado", "p": [-2, -2], "palavra": "abrir"},
    {"id": "PORTA", "tipo": "estado", "p": [0, -2], "palavra": "porta"},
    {"id": "SINO", "tipo": "estado", "p": [2, -2], "palavra": "sino"},
    {"id": "a1", "tipo": "marco", "p": [0, -12]},
    {"id": "a2", "tipo": "marco", "p": [-2, -12]},
    {"id": "LIVRO", "tipo": "estado", "p": [2, -12], "palavra": "livro"},
    {"id": "a4", "tipo": "marco", "p": [2, -14]},
    {"id": "a5", "tipo": "marco", "p": [-2, -16]},
    {"id": "a6", "tipo": "marco", "p": [0, -16]},
    {"id": "b1", "tipo": "marco", "p": [0, -6]},
    {"id": "b2", "tipo": "marco", "p": [2, -6]},
    {"id": "b3", "tipo": "marco", "p": [2, -4]},
    {"id": "b4", "tipo": "marco", "p": [-2, -4]},
    {"id": "b5", "tipo": "marco", "p": [-4, -4]},
    {"id": "b6", "tipo": "marco", "p": [-4, -2]}
  ],
  "faixas": [["L", "a1"], ["a1", "a2"], ["a1", "LIVRO"], ["a1", "E"], ["a2", "PEGAR"], ["PEGAR", "E"], ["PEGAR", "a5"], ["a5", "a6"], ["a6", "E"], ["LIVRO", "a4"], ["E", "a4"], ["a4", "DOIS"], ["L", "b1"], ["b1", "b2"], ["b2", "b3"], ["b3", "PEDRA"], ["b3", "SINO"], ["PEDRA", "b4"], ["PEDRA", "PORTA"], ["SINO", "PORTA"], ["PORTA", "ABRIR"], ["ABRIR", "b4"], ["ABRIR", "b6"], ["b4", "b5"], ["b5", "b6"]],
  "solidos": [[0.65, 0, -9.2, 1.05, 1.2, -8.8]],
  "solucao": [["L", "a1", "a2", "PEGAR", "a5", "a6", "E"], ["L", "b1", "b2", "b3", "PEDRA", "b4", "b5", "b6", "ABRIR", "PORTA"]],
  "custo": {"empurrao": 3.5, "montar": 14, "julgar": 12, "pensar": 12}
}; // fim da SALA

const { X0, X1, Z0, Z1 } = SALA.caixa;
const H = SALA.planta.teto;
const PAT = { x0: SALA.patamar.rect[0], z0: SALA.patamar.rect[1], x1: SALA.patamar.rect[2], z1: SALA.patamar.rect[3], y: SALA.patamar.y };
const DEG = SALA.patamar.degraus;
const [RX0, RZ0, RX1, RZ1, RH] = SALA.pedra;
const SOBE = 2.5; // quanto a pedra sobe na corrente
const VERGA = { y: 4.05, z0: -15.9, size: 0.42 }; // onde a verga começa a escrever (ela corre para o sul: lida de dentro da sala)
type PS = { id: string; tipo: 'estado' | 'instante' | 'marco'; p: number[]; palavra?: string };
const PARADAS = SALA.paradas as PS[];

export function buildC5Escorregao(ctx: Ctx): Room {
  const M = c4Mats();
  comeca5();
  const kit = new Kit(TEMA5);
  const U = luz5({ frio: 1.55 });
  const ROCHA = rocha5(U, { brilho: 1.5 });
  const LISA = rocha5(U, { claro: 1.6, brilho: 1.6, sulcos: 0 });
  const VERGA5 = rocha5(U, { claro: 0.5, brilho: 0.8, sulcos: 0 }); // (escura e lisa, numa moldura clara: vazia, já é o lugar de uma frase)
  const FERRO = new THREE.MeshLambertMaterial({ color: 0x57525f, emissive: 0x09080c });
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // ══ O CHÃO, O TETO E AS PAREDES ══
  // (a palavra fica ao lado da parada: o dado nela não a tapa)
  const lugar = (p: PS): [number, number] => {
    const n = p.p[1] < SALA.alavanca[1];
    return [p.p[0] + (n ? 0.76 : -0.76), p.p[1] + (n ? -0.76 : 0.76)];
  };
  kit.add(pisoCom(SALA.caixa, [], chao5(U, SALA.caixa, { paradas: PARADAS, faixas: SALA.faixas, larg: SALA.larg, placas: PARADAS.filter((p) => p.palavra).map(lugar), seed: 5201 })));
  {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.2, Z1 - Z0 + 1.2), ROCHA);
    c.rotation.x = Math.PI / 2;
    c.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    kit.add(c);
  }
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z0 - 0.6, X1 + 0.6, H, Z0); // o norte
  solido(B, ROCHA, boxes, rects, X0 - 0.6, 0, Z1, X1 + 0.6, H, Z1 + 0.6); // o sul
  solido(B, ROCHA, boxes, [], X0 - 0.45, 0, Z0, X0, PAT.y, Z1); // o pé da parede da entrada
  rects.push([X0 - 0.45, Z0, X0, PAT.z0, PAT.y], [X0 - 0.45, PAT.z1, X0, Z1, PAT.y]);
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, y0: PAT.y, h: H - PAT.y, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: entryFrame('L', SALA.mundo.entrada.z, X0, X1, Z0, Z1) });
  const comS3 = !!planPlace('Frio nos Pés'); // i18n-ok (chave da planta: sem a s3, o corredor da porta acaba numa luz)
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: comS3, wallMat: ROCHA, uvScale: ST, thick: 0.45, frame: doorFrame('R', SALA.mundo.saida.z, X0, X1, Z0, Z1) });
  argolaNaPorta(door);

  // ══ O PATAMAR (dali se vê o desenho inteiro) e os degraus para o norte ══
  solido(B, kit.slab, boxes, rects, PAT.x0, 0, PAT.z0, PAT.x1, PAT.y, PAT.z1);
  boxes.push(...stairs(kit, { x0: PAT.x0, x1: PAT.x1, zLow: DEG.zLow, zHigh: PAT.z0, yHigh: PAT.y, n: DEG.n }));
  const dp = (PAT.z0 - DEG.zLow) / DEG.n;
  for (let k = 0; k < DEG.n; k++) {
    const za = DEG.zLow + k * dp;
    rects.push([PAT.x1 - 0.08, za, PAT.x1, za + dp, ((k + 1) * PAT.y) / DEG.n]);
  }
  for (const [x0, z0, x1, z1] of [[PAT.x1 - 0.14, PAT.z0, PAT.x1, PAT.z1], [PAT.x0, PAT.z1 - 0.14, PAT.x1 - 0.14, PAT.z1]]) {
    B.stone(x1 - x0, 0.7, z1 - z0, LISA, (x0 + x1) / 2, PAT.y + 0.35, (z0 + z1) / 2);
    boxes.push({ min: V(x0, PAT.y, z0), max: V(x1, PAT.y + 0.7, z1) });
    rects.push([x0, z0, x1, z1]);
  }

  // ══ O CHÃO QUE ESCORREGA e as LAJES: a palavra fica ao lado da parada (o dado nela não a tapa), e se lê de quem vem da alavanca ══
  const lajes = new Map<string, { ins: Inscription; verga: Inscription; acesa: boolean }>();
  for (const p of PARADAS) {
    if (!p.palavra) continue;
    const norte = p.p[1] < SALA.alavanca[1];
    const [x, z] = lugar(p);
    const ins = kit.inscribe({ words: [p.palavra], x, y: 0.014, z, nx: 0, nz: 1, size: 0.46, age: 0.1, seed: 5200 + lajes.size });
    const m = ins.panels[0].mesh;
    m.position.set(x, 0.014, z);
    m.rotation.set(-Math.PI / 2, 0, norte ? 0 : Math.PI); // (deitada; no braço do sul, virada para quem olha para o sul)
    m.userData.noCollide = true;
    ins.normal.set(0, 1, 0);
    const verga = kit.inscribe({ words: [p.palavra], x: X1 - 0.062, y: VERGA.y, z: VERGA.z0, nx: -1, nz: 0, size: VERGA.size, age: 0.1, seed: 5230 + lajes.size, hidden: true });
    lajes.set(p.id, { ins, verga, acesa: false });
  }
  // a verga: a faixa lisa em cima da porta, com um filete em cima e outro embaixo (vazia, ela já é o lugar de uma frase)
  B.stone(0.06, 0.8, 7.2, VERGA5, X1 - 0.035 + 0.02, VERGA.y, VERGA.z0 + 3.35);
  for (const d of [-0.46, 0.46]) B.stone(0.16, 0.12, 7.44, LISA, X1 - 0.05, VERGA.y + d, VERGA.z0 + 3.35);

  // ══ A PEDRA na frente da porta, pendurada numa corrente: a única coisa bruta da sala ══
  const [RXM, RZM] = [(RX0 + RX1) / 2, (RZ0 + RZ1) / 2];
  const { grupo: pedra, corpo: pedraCorpo } = pedraPendurada(U, FERRO, RX1 - RX0, RH, RZ1 - RZ0, H);
  pedra.position.set(RXM, 0, RZM);
  kit.surfaces.push(pedraCorpo);
  kit.group.add(pedra);
  {
    // (o anel do teto por onde a corrente passa)
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 6, 14).rotateX(Math.PI / 2), FERRO);
    anel.position.set(RXM, H - 0.06, RZM);
    B.add(anel);
  }
  // ══ A ROCHA SEM QUINA, e a calha alta dos ecos: a mesma da s1, mais embaixo ══
  B.add(new THREE.Mesh(curvas(X0, X1, Z0, Z1, H, boxes, rects, { r: 1, alto: 2.2 }), ROCHA));
  const calha = calhaDosEcos(kit, U, boxes, { x0: X0, x1: X1, z: Z1, y0: 3.7, y1: 2.85 });
  const caixaPedra: Box = { min: V(RX0, 0, RZ0), max: V(RX1, RH, RZ1) };
  boxes.push(caixaPedra);
  const rectPedra: Rect = [RX0, RZ0, RX1, RZ1];

  // ══ A ALAVANCA e o ESTADO ══
  const lev = alavanca(kit, boxes, rects, SALA.alavanca[0], SALA.alavanca[1], 1);
  const hist = historia(SALA.ordem);
  let puxada = false;
  let solved = false;
  let doorK = 0;
  let relogio = 0;
  let cursor = VERGA.z0;
  let ultima = { t: -9, z: VERGA.z0 }; // (a última palavra da verga: quando e onde começou)
  const escreve = (id: string, t: number) => {
    const l = lajes.get(id)!;
    if (l.acesa) return;
    l.acesa = true;
    l.ins.panels[0].fire = 1;
    // a verga escreve a palavra a seguir da última; se as duas chegaram JUNTAS (a história não tem ordem), uma cai por cima da outra: a verga
    // nunca mostra uma frase certa que a Casa vá recusar
    if (t - ultima.t > JUNTAS) ultima = { t, z: cursor };
    const m = l.verga.panels[0].mesh;
    const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
    m.position.z = ultima.z + w / 2;
    l.verga.center.copy(m.position);
    cursor = Math.max(cursor, ultima.z + w + 0.12);
    l.verga.reveal();
  };
  const apaga = () => {
    for (const l of lajes.values()) {
      l.acesa = false;
      l.ins.panels[0].fire = 0;
      l.verga.hidden = true;
      l.verga.panels[0].mesh.visible = false;
    }
    cursor = VERGA.z0;
    ultima = { t: -9, z: VERGA.z0 };
  };
  const PARS: Parada[] = PARADAS.map((p) => {
    const ponto = V(p.p[0], 0, p.p[1]);
    if (p.id === SALA.fonte) return { id: p.id, tipo: p.tipo, ponto, ativa: () => puxada, corpo: lev.corpo };
    if (!p.palavra) return { id: p.id, tipo: p.tipo, ponto };
    return {
      id: p.id,
      tipo: p.tipo,
      ponto,
      ativa: () => lajes.get(p.id)!.acesa,
      disparar: () => {
        escreve(p.id, relogio);
        hist.conta(p.id, relogio);
        ctx.sfx('cap5', 'palavra', ponto); // (docs/cap5/som.md)
      },
    };
  });

  // ══ A LUZ ══
  // (poucas e baixas de força: quem manda aqui é o frio da pedra lisa. Nenhuma perto da verga nem da calha)
  kit.torch(X0 + 0.02, 4.2, -2.9, 1, 0, 0.3, 0xff9a3c, 22);
  kit.torch(X0 + 0.02, 3.0, -15.2, 1, 0, 1.3, 0xff9a3c, 22);
  kit.torch(1.2, 3.0, Z0 + 0.02, 0, 1, 2.1, 0xff9a3c, 24);
  kit.torch(X1 - 0.02, 2.9, -5.6, -1, 0, 2.7, 0xff9a3c, 24);

  // ══ QUEM PASSOU ══ «nada onde segurar»: o corrimão da parede do oeste foi arrancado. Ficaram os furos dos pinos, dois tocos e a barra no chão
  {
    for (let k = 0; k < 5; k++) {
      const z = -11.2 - k * 1.25;
      B.stone(0.03, 0.12, 0.12, M.dark as unknown as THREE.Material, X0 + 0.02, 1.02 + 0.02 * (k % 2), z);
      if (k === 1 || k === 4) solido(B, FERRO, boxes, rects, X0, 0.995, z - 0.025, X0 + 0.16, 1.045, z + 0.025);
    }
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.1, 6).rotateX(Math.PI / 2), FERRO);
    barra.position.set(X0 + 0.55, 0.035, -13.6);
    B.add(barra);
    boxes.push({ min: V(X0 + 0.52, 0, -15.15), max: V(X0 + 0.58, 0.065, -12.05) }); // (o jogador passa por cima; o dado, não)
  }
  const vida = new Vida(kit, B, M, boxes, rects, 5241);
  vida.sandalias(X0 + 1.2, 0, -10.75, 2.4);
  vida.pote(6.3, -9.2, 0.55, { tipo: 'bilha', tomba: 1.35 });
  vida.balde(6.2, -10.4, { tomba: true, ry: 0.7 });
  vida.fim();

  B.flush(kit);
  kit.bake();

  const poeInicio = () => {
    puxada = false;
    hist.limpa();
    lev.ja(false);
    apaga();
  };
  const poePorta = () => {
    // (a Casa faz o que a frase diz: primeiro a pedra sobe, depois a porta abre)
    const [a, b] = [Math.min(1, doorK * 2), Math.max(0, doorK * 2 - 1)];
    pedra.position.y = SOBE * a;
    caixaPedra.min.y = SOBE * a;
    caixaPedra.max.y = RH + SOBE * a;
    door.setOpen(b);
  };
  const groundY = (x: number, z: number) => {
    if (x > PAT.x1 || z > PAT.z1 || z <= DEG.zLow) return 0;
    return z >= PAT.z0 ? PAT.y : Math.min(PAT.y, (Math.ceil((z - DEG.zLow) / dp - 1e-6) * PAT.y) / DEG.n);
  };
  const estado = () => ({ puxada, historia: hist.ids, acesas: [...lajes].filter(([, l]) => l.acesa).map(([id]) => id), resolvida: solved });
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5escorregao = () => ({ ...estado(), aceita: hist.aceita(), porta: doorK, SALA, puxa: () => (puxada = true) });

  return {
    chapter: 5,
    name: 'Escorregão', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Nada onde segurar.', 'Nothing to hold on to.', 'Nada de donde agarrarse.'), // (narrador, docs/cap5/textos.md)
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
    startYaw: -Math.PI / 2, // (de frente para o leste: o desenho inteiro do chão, a pedra e a porta)
    fog: { color: '#0a0814', near: 16, far: 42 },
    ambient: { color: 0x7a74a4, intensity: 2.2 },
    boxes: [...boxes, ...kit.boxes],
    // (docs/cap5/som.md) nenhuma água dentro da sala: a queda do abismo, do outro lado da rocha do sul
    ambience: { size: 0.68, fontes: [{ som: 'queda', x: -4, y: -8, z: 10, r: 34, v: 0.42, lp: 420 }] },
    surfaceAt: (x, z) => (groundY(x, z) > 0.01 ? 'stone' : 'wet'), // (nos degraus, o motor troca a pedra pelo degrau)
    eco: true,
    entao: true,
    paradas: () => PARS,
    polido: polidoDe(PARADAS, SALA.faixas, SALA.larg),
    interactables: [
      {
        pos: V(SALA.alavanca[0], 0.9, SALA.alavanca[1]),
        r: 1.5,
        label: T('Puxar a alavanca', 'Pull the lever', 'Tirar de la palanca'),
        enabled: () => !puxada && !solved,
        use: () => {
          if (puxada || solved || ctx.dark() > 0) return;
          puxada = true;
          ctx.sfx('cap5', 'alavanca', V(SALA.alavanca[0], 0.6, SALA.alavanca[1]));
        },
      },
      {
        pos: V(RX0, 1.3, SALA.mundo.saida.z), // (a pedra está na frente: tenta-se por cima dela)
        r: 1.9,
        label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
        enabled: () => !solved && olhaPara(ctx, 1, 0),
        use: () => {
          if (solved || ctx.dark() > 0) return;
          if (hist.aceita()) {
            solved = true;
            ctx.sfx('cap5', 'pedra', V(RXM, 1, RZM)); // (a porta soa quando começa a abrir: `update`)
          } else ctx.recusa();
        },
      },
    ],
    rects: () => [...rects, ...(doorK > 0.45 ? [] : [rectPedra]), ...kit.rects, ...door.rects(doorK > 0.9), ...entrance.rects()],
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
      relogio += dt;
      kit.tick(dt, t);
      andaLuz5(U, kit, t);
      calha.anda(t, true);
      lev.anda(puxada, dt);
      if (solved && doorK < 1) {
        const antes = doorK;
        doorK = Math.min(1, doorK + dt / 3.2);
        if (antes < 0.5 && doorK >= 0.5) ctx.sfx('door'); // (a pedra já está em cima)
        poePorta();
      }
    },
    reset() {
      poeInicio();
      ctx.eco.clear();
      ctx.entao.limpar();
    },
    // (L3) a recusa: a alavanca sobe, as palavras apagam, a verga fica lisa
    recomecar() {
      if (!solved) poeInicio();
    },
    estado,
    // (salvamento) a sala de trás volta resolvida: a frase na verga, a pedra em cima, a porta aberta
    skip() {
      poeInicio();
      puxada = true;
      lev.ja(true);
      SALA.ordem.forEach((id, i) => escreve(id, i));
      solved = true;
      doorK = 1;
      poePorta();
    },
    isSolved: () => solved,
    dispose() {},
  };
}
