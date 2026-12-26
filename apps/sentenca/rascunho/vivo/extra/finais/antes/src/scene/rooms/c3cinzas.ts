// CAPÍTULO 3 · SALA 12 · CINZAS (o fundo da fenda, por baixo da Varanda; docs/cap3/planta.md §4; DESIGN.md §212; PUZZLES.md Sala 56;
// `tools/verify_c3_cinzas.mjs`). Só com ?cap3=1. Link de teste: ?cap3=1&ir=cinzas.
// O LUGAR: uma caverna baixa no fundo da fenda (a -44), com SEIS braseiros de vigília frios (rooms/c3kit.ts: ardem enquanto o dado de Fogo, ou o
// eco dele, está na cesta) e, no fundo, a PORTA dentro de um ALPENDRE (duas paredes que avançam da parede sul, com a verga em cima): só os
// braseiros que se veem de dentro do alpendre iluminam a porta (C e E). Na frente do alpendre pendia um LAMPIÃO de madeira: hoje só a corrente
// cortada no teto e, embaixo, a cinza, o aro de ferro e os tocos de carvão.
// O ECO DO PASSADO (a ideia 19, «o Eco repete o que aconteceu ali»): uma condenada antiga, de caderno na mão, faz a ronda dela em pontos de luz,
// como os ecos mudos: acende B, atira fogo no lampião (ele fica aceso sozinho), acende C, A, E e C de novo, e abre a porta. As chamas dela são de
// pontos (memória de fogo): os braseiros de hoje continuam frios.
// A REGRA (não escrita; a porta só diz «EU VER», e só à luz): A CASA CONTA O QUE VÊ. Um braseiro que ACENDE (estava apagado e passa a ter alguém na
// cesta) é anotado na porta, um risco de luz, se a porta JÁ estava iluminada no instante de antes; o que acende no escuro, a Casa não vê.
// O JULGAMENTO: «Tentar abrir» a porta. A Casa compara o que anotou desde o começo com o que anotou dela (C, A, E, C: o B ela acendeu no escuro,
// antes do lampião). Igual, abre; senão, a recusa (o escuro; os braseiros apagam, o eco se desfaz, a anotação some, o dado volta à mão).
// A IDEIA: fazer o que ela fez não chega, porque o lampião que queimou era a luz que deixava a Casa ver, e hoje a única luz que fica sem o dado é
// a de um eco. C e E, os únicos que iluminam a porta, estão os dois na anotação: a luz tem de vir do ÚLTIMO, aceso no escuro primeiro.
// A SOLUÇÃO (PUZZLES.md): o Fogo em E (no escuro: nenhum risco); recolher com o DE NOVO (o eco mantém E e ilumina a porta); o Fogo em C (1º
// risco); recolher com o DE NOVO em C (o eco passa para C, E apaga); o Fogo em A (2º); recolher; o Fogo em E (3º); recolher com o DE NOVO em E
// (o eco volta para E, C apaga); o Fogo em C (4º); tentar abrir.
// O MOMENTO (HISTORIA.md F3): a 1ª mentira do dado. Na 1ª chama dela que o jogador vê, o dado diz «eu ver voce acender conf»; o pensamento: «Ele
// não estava lá.» No corredor 12→13, a pergunta do dado sobre MENTIR (q17, story/quiz.ts; narrador, §212).
// A ARTE (cenógrafo, 14/12, DESIGN.md §212): a caverna de rocha, o alpendre lavrado embaixo dela, os restos do lampião, a água.
// COORDENADAS (locais; a planta: origem (83; 90), a sala anda para o SUL): x para a direita de quem olha o sul (o OESTE do mundo), z +2 na parede da entrada (o norte) e -13,5 na da porta (o sul); y 0 = o chão (-44 no mundo).
import * as THREE from 'three';
import { buildDoor, buildEntrance, doorFrame, DH, DW, entryFrame, Kit } from '../kit';
import { argolaNaPorta } from '../argola';
import { floorPlane, ST } from '../arch';
import { Batch, chainGeometry } from '../peso';
import { ecoJoints, ecoWalker, makeEco, type EcoOpts, type EcoPose } from '../ecos';
import { planDoors } from '../plan';
import { c3Mats, vigilBrazier, type Vigil } from './c3kit';
import { gotas, gotasBatem, pixTex } from './c3miudos';
import { propsCinzas } from './cap4Props';
import { RAROS_CINZAS } from '../sonsObjetos';
import { mergeInto, rockMass, rockSheet } from '../rocha';
import type { Box, Ctx, Interactable, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (o verificador LÊ este bloco: JSON puro entre `const SALA = ` e `; // fim da SALA`; mude os dois juntos) ──
// `alpendre`: a meia largura de dentro, a espessura das paredes, quanto elas avançam da parede sul e a altura da verga. `braseiros`: os seis (o
// meio da cesta). `veem`: os que iluminam a porta (o verificador confere pela vista). `lampiao`: onde ele pendia. `ela`: a ronda da condenada (o
// alvo de cada parada e onde ela fica de pé). `ronda`: o começo, o passo (m/s) e quanto dura cada parada (s). `acender`: quanto tempo uma cesta
// fica sem ninguém para que alimentá-la de novo seja ACENDER (o eco que nasce no lugar do dado não acende nada).
const SALA = {
  "caixa": { "X0": -9, "X1": 9, "Z0": -13.5, "Z1": 2, "H": 8, "entrada": 0, "porta": 0 },
  "alpendre": { "meia": 1.35, "parede": 0.5, "fundo": 3.2, "verga": 4.2 },
  "braseiros": [
    { "id": "A", "x": -6.0, "z": -8.5 },
    { "id": "B", "x": 7.4, "z": -3.0 },
    { "id": "C", "x": 2.0, "z": -6.5 },
    { "id": "D", "x": -7.4, "z": -3.5 },
    { "id": "E", "x": -2.6, "z": -2.5 },
    { "id": "F", "x": 6.2, "z": -9.5 }
  ],
  "veem": ["C", "E"],
  "lampiao": { "x": 0, "z": -9.4, "y": 4.4 },
  "ela": [
    { "alvo": "B", "em": [6.5, -2.3] },
    { "alvo": "L", "em": [0, -6.4] },
    { "alvo": "C", "em": [1.3, -5.8] },
    { "alvo": "A", "em": [-5.1, -7.9] },
    { "alvo": "E", "em": [-2.0, -1.7] },
    { "alvo": "C", "em": [2.7, -5.8] },
    { "alvo": "porta", "em": [0, -10.9] }
  ],
  "ronda": { "inicio": [0, 1.0], "passo": 1.35, "brasa": 3.4, "lampiao": 2.6, "porta": 2.4, "pausa": 3.5 },
  "acender": 0.2
}; // fim da SALA

const { X0, X1, Z0, Z1, H } = SALA.caixa;
const AL = SALA.alpendre;
const LP = SALA.lampiao;
const RD = SALA.ronda;
const VEEM = new Set(SALA.veem);
// o que a Casa anotou da condenada (a resposta): o lampião, aceso, ilumina a porta dali em diante; antes dele, a porta estava escura
const RESPOSTA: string[] = (() => {
  const r: string[] = [];
  let luz = false;
  for (const p of SALA.ela) {
    if (p.alvo === 'L') luz = true;
    else if (p.alvo !== 'porta' && luz) r.push(p.alvo);
  }
  return r;
})();
const ECO_COR = 0xdcdcc8; // (o branco-palha frio dos ecos, ecos.ts)
const ELA_BRILHO = 1.45; // (cenógrafo: ela é pequena de longe; mais pontos acesos ao mesmo tempo, para ler a 12 m no celular)

// as POSES dela (o vulto olha para +z local; o caderno na mão esquerda, junto do peito)
const LIVRO: [number, number, number] = [0.85, 0.15, 1.35];
const POSE: Record<string, EcoPose> = {
  pe: { book: 1, armL: LIVRO, armR: [0.08, 0.08, 0.2], head: 0.12 },
  alcanca: { book: 1, armL: LIVRO, armR: [1.05, 0.05, 0.12], lean: 0.32, head: 0.45 },
  escreve: { book: 1, armL: [0.95, 0.15, 1.45], armR: [0.78, -0.38, 1.3], lean: 0.08, head: 0.58 },
  arma: { book: 1, armL: LIVRO, armR: [2.1, 0.12, 1.3], lean: -0.05, head: -0.45 },
  atira: { book: 1, armL: LIVRO, armR: [2.75, 0.05, 0.05], lean: -0.1, head: -0.6 },
  olhaAlto: { book: 1, armL: LIVRO, armR: [0.1, 0.08, 0.2], head: -0.55 },
  porta: { book: 1, armL: LIVRO, armR: [1.45, 0.0, 0.08], head: 0.0 },
};

// a CINZA do lampião (o chão onde ele caiu): grãos cinzentos, uma mancha preta no meio e tocos de carvão
let cinzaTex: THREE.Texture | null = null;
const cinza = () =>
  (cinzaTex ??= pixTex(64, 64, 9127, (g, rnd) => {
    for (let i = 0; i < 1500; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.75) * 30;
      const x = Math.round(32 + Math.cos(a) * r * (1 + 0.15 * Math.sin(a * 3)));
      const y = Math.round(32 + Math.sin(a) * r);
      if (rnd() > 1.1 - r / 32) continue;
      g.fillStyle = r < 9 && rnd() < 0.5 ? '#101012' : rnd() < 0.2 ? '#18171a' : rnd() < 0.6 ? '#3a393e' : '#55545a';
      g.fillRect(x, y, 1, 1);
    }
  }));

export function buildC3Cinzas(ctx: Ctx): Room {
  const M = c3Mats();
  const kit = new Kit('eco');
  kit.lively = true;
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const PD = planDoors('Cinzas'); // i18n-ok (a chave da planta)
  const ex = PD.exit;
  const en = PD.entry;
  const wallBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material = M.wall, rect = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect && y0 < 1.8) rects.push([x0, z0, x1, z1, y1]);
  };

  // ══ O CHÃO, O TETO E AS PAREDES ══
  // (cenógrafo, 14/12; DESIGN.md §212) A CAVERNA: o fundo da fenda é ROCHA (as folhas de `rocha.ts`): os dois lados, o fundo em volta do alpendre,
  // a parede da entrada em volta do portal e o teto, que sobe e desce em bolsões. A rocha entra um nada na sala (até ~0,55 m no pé, onde ela
  // "escorre" num rodapé de pedra caída); as faixas de colisão acompanham. O que é OBRA fica lavrado: o lajeado, o portal da entrada e o alpendre.
  kit.add(floorPlane(X0, X1, Z0, Z1, 0, M.floor, 2 * ST));
  const entrance = buildEntrance(kit, { x0: X0, x1: X1, z: Z1, h: H, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: entryFrame(en.side, en.at, X0, X1, Z0, Z1) });
  const door = buildDoor(kit, { x0: 0, x1: 0, z0: 0, h: H, lamps: 1, connected: true, wallMat: M.wall, uvScale: ST, thick: 0.45, frame: doorFrame(ex.side, ex.at, X0, X1, Z0, Z1) });
  argolaNaPorta(door); // (§245) a argola: esta porta julga («Tentar abrir»)
  wallBox(X1, 0, Z0, X1 + 0.45, H, Z1, M.rock);
  wallBox(X0 - 0.45, 0, Z0, X0, H, Z1, M.rock);
  const AX = AL.meia + AL.parede;
  const AZ = Z0 + AL.fundo;
  const cl01 = (v: number) => Math.max(0, Math.min(1, v));
  const RIN = 0.18; // (o meio da folha: quanto a rocha entra na sala)
  const pe = (t: number) => 0.22 * cl01(1 - (t - 0.3) / 2.2); // (o rodapé: a rocha engorda no pé, t = metros desde 0,3 m abaixo do chão)
  const FAIXA = 0.55; // (a faixa de colisão junto da rocha)
  const rochaG: THREE.BufferGeometry[] = [];
  // os dois lados (a face olha para dentro)
  rochaG.push(rockSheet({ origin: V(X1, -0.3, Z0 - 0.4), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0 + 0.8, lv: H + 1.6, cell: 0.5, amp: 0.11, freq: 0.6, seed: 1261, bulge: (_s, t) => RIN + pe(t) }));
  rochaG.push(rockSheet({ origin: V(X0, -0.3, Z1 + 0.4), u: V(0, 0, -1), v: V(0, 1, 0), lu: Z1 - Z0 + 0.8, lv: H + 1.6, cell: 0.5, amp: 0.11, freq: 0.6, seed: 1262, bulge: (_s, t) => RIN + pe(t) }));
  // o fundo, dos dois lados do alpendre (a borda junto do alpendre fica presa no plano: a parede lavrada a cobre)
  const OV = 0.3; // (quanto a folha entra por trás da parede do alpendre: menos que a espessura dela, para não aparecer dentro)
  const ladoS = X1 - AX + 0.4 + OV;
  rochaG.push(rockSheet({ origin: V(X0 - 0.4, -0.3, Z0 + 0.03), u: V(1, 0, 0), v: V(0, 1, 0), lu: ladoS, lv: H + 1.6, cell: 0.5, amp: 0.11, freq: 0.6, seed: 1263, pin: (s) => cl01((ladoS - OV - s) / 0.8), bulge: (s, t) => (RIN + pe(t)) * cl01((ladoS - OV - s) / 0.8) }));
  rochaG.push(rockSheet({ origin: V(AX - OV, -0.3, Z0 + 0.03), u: V(1, 0, 0), v: V(0, 1, 0), lu: ladoS, lv: H + 1.6, cell: 0.5, amp: 0.11, freq: 0.6, seed: 1264, pin: (s) => cl01((s - OV) / 0.8), bulge: (s, t) => (RIN + pe(t)) * cl01((s - OV) / 0.8) }));
  // a parede da entrada, com o vão do portal (a obra lavrada em volta do arco)
  const PW = 2.2; // (a meia largura do portal)
  const PH = 4.1; // (a altura do portal)
  const foraPortal = (s: number, t: number) => {
    const x = X1 + 0.4 - s;
    const y = -0.3 + t;
    return Math.hypot(Math.max(0, Math.abs(x - en.at) - PW), Math.max(0, y - PH));
  };
  rochaG.push(
    rockSheet({
      origin: V(X1 + 0.4, -0.3, Z1 - 0.03),
      u: V(-1, 0, 0),
      v: V(0, 1, 0),
      lu: X1 - X0 + 0.8,
      lv: H + 1.6,
      cell: 0.5,
      amp: 0.11,
      freq: 0.6,
      seed: 1265,
      skip: (p) => Math.abs(p.x - en.at) < PW && p.y < PH,
      pin: (s, t) => cl01(foraPortal(s, t) / 0.7),
      bulge: (s, t) => (RIN + pe(t)) * cl01(foraPortal(s, t) / 0.7),
    }),
  );
  // o teto: sobe em bolsões (a rocha fica entre 8 e 9 m; o dado bate no plano de 8 m, como antes); preso e mais baixo onde a corrente do lampião
  // e as gotas saem dele
  const GOTAS: [number, number][] = [[8.1, -6.2], [-8.1, -10.3], [-7.3, 0.9]];
  const presoTeto = (x: number, z: number) => Math.min(...[[LP.x, LP.z], ...GOTAS].map(([px, pz]) => cl01((Math.hypot(x - px, z - pz) - 0.3) / 1.1)));
  rochaG.push(
    rockSheet({
      origin: V(X0 - 0.4, H, Z1 + 0.4),
      u: V(1, 0, 0),
      v: V(0, 0, -1),
      lu: X1 - X0 + 0.8,
      lv: Z1 - Z0 + 0.8,
      cell: 0.55,
      amp: 0.2,
      freq: 0.45,
      seed: 1266,
      flip: true,
      pin: (s, t) => presoTeto(X0 - 0.4 + s, Z1 + 0.4 - t),
      bulge: (s, t) => -0.06 - presoTeto(X0 - 0.4 + s, Z1 + 0.4 - t) * (0.48 + 0.22 * Math.sin(s * 0.55 + 0.8) * Math.sin(t * 0.7 + 0.3)),
    }),
  );
  // o rodapé de pedra caída (lascas no pé das paredes, dentro da faixa) e três penedos nos cantos
  let sl = 4421;
  const rr = () => ((sl = (sl * 16807) % 2147483647) & 0xffff) / 0x10000;
  const lasca = (x: number, z: number, k: number) => {
    const sz = 0.16 + rr() * 0.18;
    rochaG.push(rockMass({ x, y: sz * 0.3, z, w: sz * 1.4, h: sz * 0.8, d: sz, seed: 1270 + k, amp: 0.035, cell: 0.2, rotY: rr() * 3 }));
    const r = sz * 0.8 + 0.04; // (o dado bate nela; o jogador já para na faixa)
    boxes.push({ min: V(x - r, 0, z - r), max: V(x + r, sz * 0.75, z + r) });
  };
  for (let k = 0; k < 9; k++) lasca(X1 - 0.3 - rr() * 0.15, Z0 + 1.2 + k * 1.6 + rr() * 0.6, k);
  for (let k = 0; k < 9; k++) lasca(X0 + 0.3 + rr() * 0.15, Z0 + 0.8 + k * 1.6 + rr() * 0.6, 20 + k);
  for (let k = 0; k < 5; k++) lasca(X0 + 1.0 + k * 1.25 + rr() * 0.3, Z0 + 0.3 + rr() * 0.12, 40 + k);
  for (let k = 0; k < 5; k++) lasca(X1 - 1.0 - k * 1.25 - rr() * 0.3, Z0 + 0.3 + rr() * 0.12, 50 + k);
  const penedo = (x: number, z: number, w: number, h: number, d: number, seed: number, rotY: number) => {
    rochaG.push(rockMass({ x, y: h / 2 - 0.05, z, w, h, d, seed, amp: 0.1, round: 0.3, rotY }));
    const r = Math.max(w, d) * 0.55 + 0.12; // (com a volta e o ruído da rocha)
    rects.push([x - r, z - r, x + r, z + r, h]);
    boxes.push({ min: V(x - r, 0, z - r), max: V(x + r, h, z + r) });
  };
  penedo(X1 - 0.75, Z1 - 0.85, 1.5, 1.25, 1.3, 1290, 0.4);
  penedo(X0 + 0.8, Z0 + 0.9, 1.6, 1.0, 1.4, 1291, -0.3);
  penedo(X1 - 0.7, Z0 + 0.75, 1.2, 0.7, 1.1, 1292, 1.1);
  {
    const m = mergeInto(rochaG, M.rock);
    m.castShadow = true;
    m.receiveShadow = true;
    kit.add(m);
  }
  // as faixas de colisão junto da rocha (o jogador e o dado)
  const faixa = (x0: number, z0: number, x1: number, z1: number) => {
    rects.push([x0, z0, x1, z1, H]);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, H, z1) });
  };
  faixa(X1 - FAIXA, Z0, X1, Z1);
  faixa(X0, Z0, X0 + FAIXA, Z1);
  faixa(X0, Z0, -AX, Z0 + FAIXA);
  faixa(AX, Z0, X1, Z0 + FAIXA);
  faixa(X0, Z1 - FAIXA, en.at - PW + 0.25, Z1);
  faixa(en.at + PW - 0.25, Z1 - FAIXA, X1, Z1);
  // o PORTAL da entrada: duas ombreiras e a verga lavradas, que cobrem a borda da rocha
  for (const sx of [-1, 1]) {
    const x = en.at + sx * PW;
    B.stone(0.5, PH + 0.05, 0.36, M.dressed, x, (PH + 0.05) / 2, Z1 - 0.18);
    rects.push([x - 0.25, Z1 - 0.38, x + 0.25, Z1, PH]);
    boxes.push({ min: V(x - 0.25, 0, Z1 - 0.38), max: V(x + 0.25, PH, Z1) });
  }
  B.stone(2 * PW + 0.6, 0.5, 0.42, M.dressed, en.at, PH + 0.02, Z1 - 0.21);
  boxes.push({ min: V(en.at - PW - 0.3, PH - 0.23, Z1 - 0.42), max: V(en.at + PW + 0.3, PH + 0.27, Z1) });

  // ══ O ALPENDRE: duas paredes que avançam da parede sul até a verga, e a massa de pedra em cima dela (a porta fica no fundo, na sombra) ══
  // (cenógrafo) a obra lavrada vai até 5 m, com a capa; dali para cima é a rocha da caverna, que o alpendre segura. A colisão continua até o teto
  const AY = 5.0;
  wallBox(AL.meia, 0, Z0, AX, AY, AZ, M.dressed);
  wallBox(-AX, 0, Z0, -AL.meia, AY, AZ, M.dressed);
  wallBox(-AL.meia, AL.verga, Z0, AL.meia, AY, AZ, M.dressed, false);
  boxes.push({ min: V(-AX, AY, Z0), max: V(AX, H, AZ) });
  B.stone(2 * AX + 0.18, 0.16, AL.fundo + 0.09, M.dressed, 0, AY + 0.08, Z0 + (AL.fundo + 0.09) / 2);
  kit.add(mergeInto([rockMass({ x: 0, y: (AY + 0.05 + H + 1.0) / 2, z: Z0 + AL.fundo / 2 - 0.1, w: 2 * AX + 0.7, h: H + 1.0 - AY - 0.05, d: AL.fundo + 0.4, seed: 1293, amp: 0.13, round: 0.22 })], M.rock));
  // a verga lavrada (um friso que sai um dedo) e a fuligem do lampião em cima dela, de tantos anos aceso na frente
  B.stone(2 * AX + 0.1, 0.22, 0.16, M.dressed, 0, AL.verga + 0.11, AZ + 0.06);
  kit.soot(0, AL.verga + 0.22, AZ, 0, 1, 1.7, AY - AL.verga - 0.22);
  kit.soot(0, AY + 0.0, AZ + 0.09, 0, 1, 1.2, 0.16);

  // ══ O LAMPIÃO QUE NÃO ESTÁ MAIS LÁ ══
  // (cenógrafo) No teto, a corrente cortada (ainda balança um nada, no ar que sobe da fenda), com o último elo aberto. No chão, onde ele caiu e
  // queimou: a cinza, o aro de ferro torto meio enterrado, as três correntinhas que o seguravam, as ripas de madeira carbonizadas da armação, o
  // chapéu partido e os tocos de carvão. Nada brilha (brasa no chão é outra coisa na gramática do jogo): só a forma, que se lê de perto.
  const CORTE = H - 1.15;
  const pivo = new THREE.Group();
  pivo.position.set(LP.x, H + 0.35, LP.z);
  {
    const L = H + 0.35 - CORTE;
    const c = new THREE.Mesh(chainGeometry([V(0, 0, 0), V(0, -L, 0)], 0.15, 0.032), M.chain);
    const elo = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 4, 6, Math.PI * 1.25), M.chain);
    elo.scale.set(1, 1.5, 1);
    elo.rotation.set(0, Math.PI / 2, 0.5);
    elo.position.set(0.01, -L - 0.05, 0);
    for (const m of [c, elo]) {
      m.userData.noCollide = true;
      m.userData.noPlan = true;
      m.userData.noShadow = true;
      pivo.add(m);
    }
  }
  kit.group.add(pivo);
  kit.decal(2.4, 2.4, 'c3cinzaLampiao', cinza, LP.x, 0.013, LP.z, -Math.PI / 2, 0, 0.6);
  {
    const Bm = new Batch();
    const ferroQueimado = new THREE.MeshLambertMaterial({ color: 0x3e3631 });
    const carvao = new THREE.MeshLambertMaterial({ color: 0x17130f });
    const ripa = new THREE.MeshLambertMaterial({ color: 0x241b15 });
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 4, 18), ferroQueimado);
    aro.scale.set(1, 0.86, 1); // (torto da queda)
    aro.rotation.set(Math.PI / 2 - 0.16, 0, 0.3);
    aro.position.set(LP.x + 0.2, 0.04, LP.z + 0.15);
    Bm.add(aro);
    // as três correntinhas, caídas do aro para fora
    for (let c = 0; c < 3; c++) {
      const a = 0.9 + c * 2.1;
      const r0 = 0.42;
      const pts = [0, 1, 2, 3].map((k) => {
        const r = r0 + k * 0.17;
        const b = a + k * 0.22 * (c % 2 ? 1 : -1);
        return V(LP.x + 0.2 + Math.cos(b) * r, 0.025, LP.z + 0.15 + Math.sin(b) * r * 0.86);
      });
      Bm.add(new THREE.Mesh(chainGeometry(pts, 0.09, 0.016), ferroQueimado));
    }
    // as ripas da armação, carbonizadas (umas inteiras, outras partidas), espalhadas em volta
    const RIPAS: [number, number, number, number][] = [
      [-0.35, -0.25, 0.62, 0.4],
      [0.55, 0.45, 0.5, 2.0],
      [-0.6, 0.35, 0.34, 1.2],
      [0.15, -0.6, 0.44, 2.7],
      [0.85, -0.2, 0.28, 0.9],
      [-0.1, 0.75, 0.38, 2.3],
    ];
    for (const [dx, dz, len, ry] of RIPAS) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.045, 0.06), ripa);
      m.position.set(LP.x + dx, 0.023, LP.z + dz);
      m.rotation.set(0, ry, (dx * 7) % 0.08);
      Bm.add(m);
    }
    // o chapéu de madeira, partido, encostado numa ripa
    const chapeu = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 8, 1, false, 0, Math.PI * 1.15), ripa);
    chapeu.rotation.set(0.35, 1.1, 0.12);
    chapeu.position.set(LP.x - 0.45, 0.08, LP.z - 0.05);
    Bm.add(chapeu);
    for (let i = 0; i < 7; i++) {
      const toco = new THREE.Mesh(new THREE.BoxGeometry(0.22 - (i % 3) * 0.05, 0.05, 0.07), carvao);
      toco.position.set(LP.x + Math.cos(i * 2.1) * (0.3 + (i % 2) * 0.35), 0.025, LP.z + Math.sin(i * 2.1) * (0.3 + (i % 2) * 0.3));
      toco.rotation.y = i * 1.3;
      Bm.add(toco);
    }
    for (const m of Bm.flush(kit, false)) {
      m.userData.noCollide = true;
      m.userData.noShadow = true;
      m.castShadow = false;
    }
  }

  // ══ A ÁGUA: três gotas que se soltam do teto (onde a rocha sua) e as poças embaixo, longe dos braseiros e da porta ══
  gotas(kit, GOTAS.map(([x, z]) => [x, H + 0.02, z] as [number, number, number]), 0, { period: 6.5, perFonte: 1 });
  // (o som de cada uma batendo na poça, no quadro em que ela bate: a mesma conta; sonoplasta, §212)
  const gotasSom = gotasBatem(GOTAS.map(([x, z]) => [x, H + 0.02, z] as [number, number, number]), 0, { period: 6.5, perFonte: 1 });
  GOTAS.forEach(([x, z], i) => kit.puddle(x + (x > 0 ? -0.25 : 0.25), z, 1.1, i * 1.7));
  // e, por onde a água entra, um fio de luz fria lá do alto da fenda (as galerias): dá forma à rocha dos lados; longe do alpendre (o alcance não
  // chega à porta: quem ilumina a porta continua sendo só o fogo)
  for (const [x, z] of [GOTAS[0], GOTAS[2]]) {
    const fria = kit.light(x + (x > 0 ? -0.4 : 0.4), H - 0.5, z, 0x6a82b2, 5);
    fria.range = 8;
  }

  // ══ OS BRASEIROS (de vigília, todos frios) ══
  const vig: Record<string, Vigil> = {};
  for (const b of SALA.braseiros) {
    const v = vigilBrazier(kit, ctx, b.x, b.z, { poolR: 1.5 });
    vig[b.id] = v;
    boxes.push(...v.b.boxes);
    rects.push(v.b.rect);
  }
  const BR = Object.fromEntries(SALA.braseiros.map((b) => [b.id, b])) as Record<string, (typeof SALA.braseiros)[number]>;

  // ══ A PORTA: «EU VER» e os riscos da Casa, em cima do arco, dentro do alpendre (só à luz) ══
  const PZ = Z0 + 0.05;
  const ins = kit.inscribe({ words: ['eu', 'ver'], x: 0, y: 3.72, z: PZ, nx: 0, nz: 1, size: 0.26, hidden: true, plaque: true });
  const riscoMat = new THREE.MeshBasicMaterial({ color: 0xffcf70, transparent: true, opacity: 0, depthWrite: false });
  const riscos: THREE.Mesh[] = [];
  {
    // até três grupos de cinco (quatro de pé e o quinto atravessado), da esquerda de quem olha a porta para a direita
    // (do tamanho que se lê do meio da sala no celular: cada risco com ~3 px a 4,5 m)
    const g0 = -0.98;
    for (let k = 0; k < 15; k++) {
      const g = Math.floor(k / 5);
      const i = k % 5;
      const m = new THREE.Mesh(new THREE.BoxGeometry(i < 4 ? 0.042 : 0.034, i < 4 ? 0.24 : 0.5, 0.01), riscoMat);
      // (o jogador olha para -z: a esquerda dele é +x)
      const x = -(g0 + g * 0.7 + (i < 4 ? i * 0.12 : 0.18));
      m.position.set(x, 3.3, PZ + 0.005);
      if (i === 4) m.rotation.z = -1.15;
      m.visible = false;
      m.userData.noCollide = true;
      m.userData.noShadow = true;
      kit.group.add(m);
      riscos.push(m);
    }
  }
  const doorLight = kit.light(0, 2.7, Z0 + 1.3, 0xffa040, 0);

  // ══ ELA: a condenada antiga, em pontos de luz (o caderno na mão esquerda, o dado na direita) ══
  const elaO: EcoOpts = { x: RD.inicio[0], z: RD.inicio[1], yaw: Math.PI, period: 1, n: 440, seed: 1212, limbs: 2, keys: [[0, POSE.pe]] };
  const ela = makeEco(elaO);
  kit.group.add(ela.points);
  const anda = ecoWalker({ step: 0.4 });
  // pontos soltos: o dado dela (um cubinho), a chama de pontos de uma cesta (memória de fogo) e o lampião de pontos
  const pontos = (n: number, size = 2) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const mat = new THREE.PointsMaterial({ color: ECO_COR, size, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
    const p = new THREE.Points(geo, mat);
    p.frustumCulled = false;
    p.renderOrder = 6;
    p.userData.noCollide = true;
    p.userData.noPlan = true;
    kit.group.add(p);
    return { p, pos: geo.attributes.position as THREE.BufferAttribute, mat };
  };
  let semente = 7717;
  const rnd = () => ((semente = (semente * 16807) % 2147483647) & 0xffff) / 0x10000;
  const DADO_N = 56;
  const dadoP = pontos(DADO_N);
  const dadoBase: number[] = [];
  for (let i = 0; i < DADO_N; i++) {
    const h = 0.085;
    const ax = i % 3;
    const sg = rnd() < 0.5 ? -h : h;
    const u = (rnd() * 2 - 1) * h;
    const w = (rnd() * 2 - 1) * h;
    dadoBase.push(...(ax === 0 ? [sg, u, w] : ax === 1 ? [u, sg, w] : [u, w, sg]));
  }
  const CHAMA_N = 100;
  const chamaP = pontos(CHAMA_N);
  const chamaSeed: [number, number, number][] = Array.from({ length: CHAMA_N }, () => [rnd(), rnd() * Math.PI * 2, rnd()]);
  // o lampião: o aro, as três correntes até o gancho, a corrente até o teto e quatro chamas pequenas em volta do aro
  const LAMP_N = 36 + 3 * 12 + 14 + 4 * 14;
  const lampP = pontos(LAMP_N);
  const lampBase: number[] = [];
  {
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      lampBase.push(LP.x + Math.cos(a) * 0.42, LP.y, LP.z + Math.sin(a) * 0.42);
    }
    for (let c = 0; c < 3; c++) {
      const a = (c / 3) * Math.PI * 2;
      for (let i = 0; i < 12; i++) {
        const k = i / 11;
        lampBase.push(LP.x + Math.cos(a) * 0.42 * (1 - k), LP.y + k * 0.75, LP.z + Math.sin(a) * 0.42 * (1 - k));
      }
    }
    for (let i = 0; i < 14; i++) lampBase.push(LP.x, LP.y + 0.75 + (i / 13) * (H - 1.15 - LP.y - 0.75), LP.z);
  }
  const lampFlamesAt = [0, 1, 2, 3].map((k) => [LP.x + Math.cos(k * 1.5708 + 0.4) * 0.42, LP.y + 0.02, LP.z + Math.sin(k * 1.5708 + 0.4) * 0.42]);

  // A RONDA no tempo: andar de parada em parada, as paradas (B, o lampião, C, A, E, C, a porta), a entrada na porta e a pausa
  type Seg = { t0: number; t1: number; kind: 'nasce' | 'anda' | 'para' | 'sai'; a: [number, number]; b: [number, number]; alvo?: string };
  const segs: Seg[] = [];
  let tt = 0;
  let aqui: [number, number] = [RD.inicio[0], RD.inicio[1]];
  segs.push({ t0: 0, t1: 1.0, kind: 'nasce', a: aqui, b: aqui });
  tt = 1.0;
  for (const p of SALA.ela) {
    const to: [number, number] = [p.em[0], p.em[1]];
    const d = Math.hypot(to[0] - aqui[0], to[1] - aqui[1]);
    segs.push({ t0: tt, t1: tt + d / RD.passo, kind: 'anda', a: aqui, b: to });
    tt += d / RD.passo;
    const dur = p.alvo === 'L' ? RD.lampiao : p.alvo === 'porta' ? RD.porta : RD.brasa;
    segs.push({ t0: tt, t1: tt + dur, kind: 'para', a: to, b: to, alvo: p.alvo });
    tt += dur;
    aqui = to;
  }
  const dentro: [number, number] = [0, Z0 + 0.6];
  segs.push({ t0: tt, t1: tt + 1.6, kind: 'sai', a: aqui, b: dentro });
  tt += 1.6;
  const T_LACO = tt + RD.pausa;
  const T_LAMP_ON = (() => {
    const s = segs.find((x) => x.kind === 'para' && x.alvo === 'L')!;
    return s.t0 + 0.55 * (s.t1 - s.t0);
  })();
  const T_LAMP_OFF = tt;
  const alvoPos = (id: string) => (id === 'L' ? V(LP.x, LP.y, LP.z) : id === 'porta' ? V(0, 1.6, Z0) : V(BR[id].x, 1.15, BR[id].z));
  const yawPara = (from: [number, number], to: THREE.Vector3) => Math.atan2(to.x - from[0], to.z - from[1]);
  const angMix = (a: number, b: number, k: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const tmpH = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  let yawAgora = Math.PI;
  let chamaEm: string | null = null; // (a cesta em que a chama de pontos está)
  let chamaK = 0;
  let viuChama = false; // (o momento da mentira do dado: uma vez)
  let tempoAqui = 0;
  let falaPend = -1;

  // ══ O ESTADO (o que a Casa anotou e quem ilumina a porta) ══
  let anot: string[] = [];
  const alim: Record<string, boolean> = {};
  const semNinguem: Record<string, number> = {};
  let portaIluminada = false;
  let readK = 0;
  let solved = false;
  let fechada = false; // (sem a sala seguinte na planta, a porta fica fechada: «No Fundo» ainda não existe)
  let doorK = 0;
  const setRead = (k: number) => {
    readK = k;
    ins.panels.forEach((_, i) => ins.setReveal(i, k));
    ins.hidden = k < 0.5;
    riscoMat.opacity = 0.95 * k;
    riscos.forEach((m, i) => (m.visible = k > 0.02 && i < anot.length));
    doorLight.intensity = 10 * k;
  };
  const poeInicio = () => {
    for (const v of Object.values(vig)) v.reset();
    anot = [];
    for (const b of SALA.braseiros) {
      alim[b.id] = false;
      semNinguem[b.id] = 99;
    }
    portaIluminada = false;
    solved = false;
    doorK = 0;
    door.setOpen(0);
    setRead(0);
  };
  poeInicio();

  const interactables: Interactable[] = [
    {
      pos: V(ex.at, 1.2, Z0 + 0.9),
      r: 1.9,
      label: T('Tentar abrir', 'Try to open', 'Intentar abrir'),
      enabled: () => !solved,
      use: () => {
        if (solved || ctx.dark() > 0) return;
        const ok = anot.length === RESPOSTA.length && anot.every((x, i) => x === RESPOSTA[i]);
        if (ok) {
          solved = true;
          ctx.sfx('door');
        } else ctx.recusa();
      },
    },
  ];

  // ══ O DESGASTE: o caminho gasto da entrada até o alpendre, e a fuligem velha das paredes de rocha ══
  {
    // (o gasto do kit é quente; aqui, num chão frio e escuro, lia como um tapete: o mesmo desenho, num tom de pedra)
    const n0 = kit.group.children.length;
    kit.wear([[en.at, Z1 - 0.2], [0.4, -4.5], [0, AZ - 0.2]], 0.85);
    const novos = kit.group.children.slice(n0) as THREE.Mesh[];
    if (novos.length) {
      const gm = (novos[0].material as THREE.MeshBasicMaterial).clone();
      gm.color.setHex(0x23252a);
      for (const m of novos) m.material = gm;
    }
  }
  // (23/12, docs/props_salas.md) quem cuidava destes fogos: a cinza varrida, as ferramentas, os dois turnos. Tudo no pé da rocha
  propsCinzas(kit, { X0, X1, Z0, Z1, rocha: FAIXA });
  B.flush(kit);
  kit.bake();

  // A RONDA DELA, a cada quadro: onde ela está, a pose, o dado, a chama de pontos e o lampião
  const ronda = (t: number, dt: number) => {
    const tl = ((t % T_LACO) + T_LACO) % T_LACO;
    const s = segs.find((x) => tl >= x.t0 && tl < x.t1) ?? null;
    let x = RD.inicio[0];
    let z = RD.inicio[1];
    let base = POSE.pe;
    let vis = 0; // (0 = desfeita .. 1 = inteira)
    let dadoNaMao = true;
    let dadoEm: THREE.Vector3 | null = null;
    let novaChama: string | null = null;
    if (s) {
      const u = (tl - s.t0) / Math.max(1e-4, s.t1 - s.t0);
      if (s.kind === 'nasce') {
        vis = u;
        yawAgora = Math.PI;
      } else if (s.kind === 'anda') {
        vis = 1;
        x = s.a[0] + (s.b[0] - s.a[0]) * u;
        z = s.a[1] + (s.b[1] - s.a[1]) * u;
        yawAgora = angMix(yawAgora, Math.atan2(s.b[0] - s.a[0], s.b[1] - s.a[1]), Math.min(1, dt * 6));
      } else if (s.kind === 'sai') {
        vis = 1 - u;
        x = s.a[0] + (s.b[0] - s.a[0]) * u;
        z = s.a[1] + (s.b[1] - s.a[1]) * u;
        yawAgora = angMix(yawAgora, Math.PI, Math.min(1, dt * 6));
      } else {
        vis = 1;
        [x, z] = s.a;
        const alvo = s.alvo!;
        const ap = alvoPos(alvo);
        yawAgora = angMix(yawAgora, yawPara(s.a, ap), Math.min(1, dt * 5));
        if (alvo === 'L') {
          // olha para o lampião, arma o braço, atira: o dado voa até o aro (e renasce na mão dela, como o dado de Fogo)
          base = u < 0.15 ? POSE.olhaAlto : u < 0.33 ? POSE.arma : u < 0.5 ? POSE.atira : POSE.olhaAlto;
          if (u >= 0.35 && u < 0.55) {
            dadoNaMao = false;
            const k = (u - 0.35) / 0.2;
            const h = mao(x, z, POSE.atira, tmpH);
            dadoEm = tmpB.set(h.x + (LP.x - h.x) * k, h.y + (LP.y - h.y) * k + Math.sin(k * Math.PI) * 0.6, h.z + (LP.z - h.z) * k);
          } else if (u >= 0.55 && u < 0.75) dadoNaMao = false;
        } else if (alvo === 'porta') {
          base = u > 0.2 && u < 0.7 ? POSE.porta : POSE.pe;
        } else {
          // a cesta: alcança e deixa o dado (a chama de pontos sobe), escreve no caderno, pega o dado de volta
          base = u < 0.12 ? POSE.pe : u < 0.3 ? POSE.alcanca : u < 0.4 ? POSE.pe : u < 0.78 ? POSE.escreve : u < 0.9 ? POSE.alcanca : POSE.pe;
          if (u >= 0.18 && u < 0.88) {
            dadoNaMao = false;
            const k0 = Math.min(1, (u - 0.18) / 0.1);
            const k1 = u > 0.8 ? (u - 0.8) / 0.08 : 0;
            const h = mao(x, z, POSE.alcanca, tmpH);
            const bw = alvoPos(alvo);
            const kk = k0 * (1 - k1);
            dadoEm = tmpB.set(h.x + (bw.x - h.x) * kk, h.y + (bw.y + 0.06 - h.y) * kk, h.z + (bw.z - h.z) * kk);
          }
          if (u >= 0.28 && u < 0.86) novaChama = alvo;
        }
      }
    }
    // o corpo e as pernas
    anda.update(x, z, yawAgora, dt);
    elaO.keys = [[0, anda.pose(base)]];
    ela.points.position.set(x, 0, z);
    ela.points.rotation.y = yawAgora;
    ela.gain(vis * ELA_BRILHO);
    ela.update(t);
    // o dado dela
    const dm = dadoP.mat;
    if (vis > 0.02 && (dadoNaMao || dadoEm)) {
      const c = dadoEm ?? mao(x, z, base, tmpH);
      for (let i = 0; i < DADO_N; i++) dadoP.pos.setXYZ(i, c.x + dadoBase[i * 3], c.y + dadoBase[i * 3 + 1], c.z + dadoBase[i * 3 + 2]);
      dadoP.pos.needsUpdate = true;
      dm.opacity = 0.85 * vis;
    } else dm.opacity = 0;
    // a chama de pontos (memória de fogo) na cesta em que ela deixou o dado
    if (novaChama && novaChama !== chamaEm) {
      chamaEm = novaChama;
      chamaK = 0;
      if (ctx.here()) viuUmaChama(novaChama);
    }
    if (novaChama) chamaK = Math.min(1, chamaK + dt / 0.4);
    else chamaK = Math.max(0, chamaK - dt / 0.8);
    if (chamaK <= 0) chamaEm = null;
    if (chamaEm && chamaK > 0) {
      const b = BR[chamaEm];
      for (let i = 0; i < CHAMA_N; i++) {
        const [h0, a, w] = chamaSeed[i];
        const h = ((h0 + t * (0.6 + w * 0.5)) % 1) * 0.68 * chamaK;
        const r = 0.19 * Math.pow(1 - h / 0.69, 0.9) * Math.sqrt(w);
        chamaP.pos.setXYZ(i, b.x + Math.cos(a + t * 2) * r, 1.12 + h, b.z + Math.sin(a + t * 2) * r);
      }
      chamaP.pos.needsUpdate = true;
      chamaP.mat.opacity = 0.9 * chamaK;
    } else chamaP.mat.opacity = 0;
    // o lampião de pontos: aceso do arremesso até ela entrar na porta; depois se desfaz
    const lk = tl >= T_LAMP_ON && tl < T_LAMP_OFF ? Math.min(1, (tl - T_LAMP_ON) / 0.5) : tl >= T_LAMP_OFF ? Math.max(0, 1 - (tl - T_LAMP_OFF) / 1.5) : 0;
    if (lk > 0) {
      let k = 0;
      for (let i = 0; i < lampBase.length / 3; i++) lampP.pos.setXYZ(k++, lampBase[i * 3], lampBase[i * 3 + 1], lampBase[i * 3 + 2]);
      for (const [fx, fy, fz] of lampFlamesAt)
        for (let i = 0; i < 14; i++) {
          const [h0, a, w] = chamaSeed[(i * 5) % CHAMA_N];
          const h = ((h0 + t * (0.8 + w * 0.5)) % 1) * 0.28;
          const r = 0.06 * (1 - h / 0.3) * Math.sqrt(w);
          lampP.pos.setXYZ(k++, fx + Math.cos(a + t * 3) * r, fy + h, fz + Math.sin(a + t * 3) * r);
        }
      lampP.pos.needsUpdate = true;
      lampP.mat.opacity = 0.85 * lk;
    } else lampP.mat.opacity = 0;
  };
  // O SOM DA RONDA (sonoplasta, §212): tudo como lembrança (audio.ts, 'memoria'), do lado e na distância dela: os passos (a cada meia passada do
  // andar dela), a chama de pontos subindo em cada cesta e o lápis no caderno, o arremesso e o lampião pegando. Só com o jogador na sala
  const EV: { t: number; k: string; at: THREE.Vector3 }[] = [];
  for (const s of segs)
    if (s.kind === 'para' && s.alvo && s.alvo !== 'porta') {
      const d = s.t1 - s.t0;
      const b = BR[s.alvo];
      if (s.alvo === 'L') EV.push({ t: s.t0 + 0.35 * d, k: 'atira', at: V(s.a[0], 1.6, s.a[1]) }, { t: T_LAMP_ON, k: 'lampiao', at: V(LP.x, LP.y, LP.z) });
      else EV.push({ t: s.t0 + 0.28 * d, k: 'brasa', at: V(b.x, 1.15, b.z) }, { t: s.t0 + 0.42 * d, k: 'escreve', at: V(s.a[0], 1.3, s.a[1]) });
    }
  const perto = (x: number, z: number, r: number) => Math.max(0, 1 - Math.hypot(ctx.player.pos.x - x, ctx.player.pos.z - z) / r);
  let somT = -1;
  let somPe = -1;
  const somRonda = (t: number) => {
    const tl = ((t % T_LACO) + T_LACO) % T_LACO;
    const pe = anda.k > 0.5 ? Math.floor(anda.phase * 2) : -1;
    if (ctx.here() && somT >= 0 && tl >= somT) {
      for (const e of EV) if (e.t > somT && e.t <= tl) ctx.sfx('memoria', e.k, e.at, 0.35 + 0.65 * perto(e.at.x, e.at.z, 14));
      if (pe >= 0 && somPe >= 0 && pe !== somPe) {
        const q = ela.points.position;
        ctx.sfx('memoria', 'passo', V(q.x, 0.1, q.z), 0.35 + 0.65 * perto(q.x, q.z, 14));
      }
    }
    somT = tl;
    somPe = pe;
  };
  // a mão direita dela (o mundo da sala) numa pose, de pé em (x, z), virada para `yawAgora`
  function mao(x: number, z: number, pose: EcoPose, out: THREE.Vector3) {
    const J = ecoJoints(pose);
    out.copy(J[6]).applyAxisAngle(new THREE.Vector3(0, 1, 0), yawAgora);
    return out.set(out.x + x, out.y, out.z + z);
  }
  // A 1ª MENTIRA DO DADO (HISTORIA.md F3): na 1ª chama dela que o jogador vê, com o dado na mão, o dado diz «eu ver voce acender conf»; depois,
  // o pensamento. Nada do puzzle (o dado não diz quem nem o quê)
  function viuUmaChama(id: string) {
    if (viuChama || tempoAqui < 2 || ctx.die.state !== 'hand' || ctx.paused()) return;
    const b = BR[id];
    if (Math.hypot(ctx.player.pos.x - b.x, ctx.player.pos.z - b.z) > 13) return;
    viuChama = true;
    const ms = ctx.dieTalk([{ glyphs: ['eu', 'ver', 'voce', 'acender', 'conf'] }], { delay: 0.6 });
    falaPend = ms / 1000 + 0.9;
  }

  // A CASA CONTA O QUE VÊ: a cada quadro, depois dos braseiros, quem acendeu (estava sem ninguém há `acender` s e agora tem alguém) e se a porta
  // estava iluminada antes (um braseiro que a vê, alimentado)
  const conta = (dt: number) => {
    let iluminada = false;
    for (const b of SALA.braseiros) {
      const f = vig[b.id].fed;
      if (f && !alim[b.id] && semNinguem[b.id] >= SALA.acender) {
        if (portaIluminada) {
          anot.push(b.id);
          ctx.sfx('casaRisco', undefined, V(0, 3.3, PZ)); // (a Casa riscando a pedra, não o giz da mão; o mesmo para todo braseiro: §212)
        }
      }
      if (f) semNinguem[b.id] = 0;
      else semNinguem[b.id] += dt;
      alim[b.id] = f;
      if (f && VEEM.has(b.id)) iluminada = true;
    }
    portaIluminada = iluminada;
  };

  const estado = () => ({
    anotou: anot.join(''),
    porta: portaIluminada,
    fogos: Object.fromEntries(Object.entries(vig).map(([k, v]) => [k, v.fed])),
    resolvida: solved,
  });
  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__cinzas = {
      estado,
      resposta: () => RESPOSTA.join(''),
      braseiro: (id: string) => {
        const b = BR[id];
        return b ? [b.x, 1.15, b.z] : null;
      },
      laco: () => T_LACO,
    };

  return {
    chapter: 3,
    eco: true,
    name: 'Cinzas', // i18n-ok (a chave da sala: a tela traduz com roomTitle)
    subtitle: T('Frio de lareira apagada.', 'The chill of a dead hearth.', 'Frío de hogar apagado.'), // (narrador, §212: o clima, o fogo que já foi; responde ao nome sem repeti-lo e não aponta a cinza do lampião)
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
    fog: { color: '#06080d', near: 9, far: 30 },
    ambient: { color: 0x7e8eb4, intensity: 2.64 }, // (§268)
    boxes: [...boxes, ...kit.boxes],
    sockets: Object.values(vig).map((v) => v.b.socket),
    interactables,
    ambience: { size: 0.8, raros: RAROS_CINZAS },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.85)],
    clampDie(p, vel, e, R) {
      const b = (axis: 'x' | 'y' | 'z', v: number, sgn: 1 | -1) => {
        p[axis] = v;
        if (sgn * vel[axis] < 0) vel[axis] = -vel[axis] * e;
      };
      if (p.y > H - R) b('y', H - R, -1);
      if (p.x < X0 + R) b('x', X0 + R, 1);
      else if (p.x > X1 - R) b('x', X1 - R, -1);
      if (p.z > Z1 - R) b('z', Z1 - R, -1);
      // (a porta aberta: o dado passa pelo vão em arco, e só por ele; a parede em volta do arco segue fechada)
      const dx = Math.abs(p.x - ex.at);
      const porta = doorK > 0.85 && dx < DW - R && p.y < DH + Math.sqrt(Math.max(0, (DW - R) ** 2 - dx * dx));
      if (p.z < Z0 + R && !porta) b('z', Z0 + R, 1);
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => Object.values(vig).some((v) => v.holds()),
    update(dt, t) {
      kit.tick(dt, t);
      // (a corrente cortada balança um nada no ar que sobe da fenda)
      pivo.rotation.set(0.016 * Math.sin(t * 0.63 + 1), 0, 0.022 * Math.sin(t * 0.9));
      for (const v of Object.values(vig)) v.update(dt, t);
      conta(dt);
      const rt = portaIluminada ? 1 : 0;
      if (rt !== readK) setRead(rt > readK ? Math.min(1, readK + dt / 0.5) : Math.max(0, readK - dt / 0.35));
      else riscos.forEach((m, i) => (m.visible = readK > 0.02 && i < anot.length));
      doorK += ((solved && !fechada ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
      door.setOpen(doorK);
      if (ctx.here()) tempoAqui += dt;
      else tempoAqui = 0;
      ronda(t, dt);
      somRonda(t);
      gotasSom(t, (x, z) => {
        const k = perto(x, z, 12);
        if (ctx.here() && k > 0.03) ctx.sfx('gota', 'poca', V(x, 0.1, z), Math.pow(k, 1.5));
      });
      if (falaPend > 0 && !ctx.paused()) {
        falaPend -= dt;
        if (falaPend <= 0) ctx.say([{ who: 'thought', text: T('Ele não estava lá.', "It wasn't there.", 'Él no estaba ahí.') }], { block: false });
      }
    },
    seguinte(tem) {
      fechada = !tem;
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
      poeInicio();
      solved = true;
      doorK = fechada ? 0 : 1;
      door.setOpen(doorK);
    },
    isSolved: () => solved,
    dispose() {},
  };
}
