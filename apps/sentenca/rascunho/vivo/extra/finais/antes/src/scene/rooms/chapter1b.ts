// Capítulo 1, segunda metade (PUZZLES_PROPOSTAS.md §2, §4 fichas 4 a 10, §5): as salas 12 a 17 do plano, montadas sobre o construtor fire.ts.
// Cada uma tem verificador em tools/ e a solução em PUZZLES.md. (A numeração das salas no jogo é automática e conta os respiros.)

import * as THREE from 'three';
import type { FireExtra, FireExtraApi, FireSpec } from './fire';
import { emberTexture } from './fire';
import { glyphPattern, makeCloth, makeGemNiche, makeTorch, makeWallBoard, type Torch, type WallBoard } from '../firegrid';
import { constellation } from './chapter1';
import { lambert } from '../kit';
import { calFrame, makeCal, type CalText } from '../cal';
import { shotGate, slopedWall, wedge } from './shell';
import type { Box, Parada, Rect } from '../types';
import * as calhas from '../calhasRegra';
import { calhasDePedra, FRISO, lenhaNova, paredeDaEntrada } from './c5gema4Arte';
import { windNear } from '../ambience';
import { descendingFog, NEBLINA_OFF } from '../neblina';
import { frentes } from '../trilha';
import { T } from '../../i18n';
import { CAP5, DURO, IR } from '../plan';
import { muralSize, muralTex } from '../murais';
import DURO_CAP1 from './duro_cap1.json';

const mkBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  min: new THREE.Vector3(x0, y0, z0),
  max: new THREE.Vector3(x1, y1, z1),
});
const NUMS = ['n1', 'n2', 'n3', 'n4', 'n5'];
// o número que estas casas escrevem (1 a 5), ou 0
const numberOf = (cells: number[]) => {
  const k = [...cells].sort((a, b) => a - b).join();
  const i = NUMS.findIndex((n) => glyphPattern(n).p.join() === k);
  return i + 1;
};
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALA 12 · A SOMBRA (nível 7; tools/verify_sombra.mjs; Ficha 4)
// No meio do salão, uma TELA DE PEDRA com nove "olhos" (só o de cima à esquerda e o do centro são furos). Na parede do fundo, sobre a porta,
// «ACENDER ▢ BRASEIRO», e a casa ▢ é uma MOLDURA 3×3 de pedra clara: a luz de cada braseiro passa pelos furos e cai em casas fixas da moldura.
// Quando a moldura mostra um NÚMERO e o número de braseiros acesos BATE, a frase é verdade e a porta abre; se mostra um número e não bate, a
// frase mentiria: depois de 3 s a Casa pune (escuro) e os braseiros ficam frios 6 s. Outro desenho: nada.
// Solução: F + AE + BD (F e AE já fazem a diagonal TRÊS com dois braseiros; o BD só reacende a casa 0, mas faz serem três).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const SOMBRA_SPOTS = [
  [0, 4], // F: na frente da tela, meia altura
  [0], // BD: baixo, à direita
  [4, 8], // AE: alto, à esquerda (pedestal alto)
  [1], // BC: baixo, no centro
  [2], // BE: baixo, à esquerda
];
const SCREEN_DZ = 6.5; // a tela de pedra (distância do fundo)
function sombraExtra(api: FireExtraApi): FireExtra {
  const { kit, ctx, X0, X1, Z0, H, boxes, braziers } = api;
  // ── a frase do fundo, alta, sobre a porta: ACENDER [moldura] BRASEIRO ──
  const FY = 4.1;
  const acender = kit.inscribe({ words: ['acender'], x: -3.45, y: FY, z: Z0 + 0.025, nx: 0, nz: 1, size: 0.95, age: 0.25, seed: 121, lead: true });
  const brasa = kit.inscribe({ words: ['brasa'], x: 3.25, y: FY, z: Z0 + 0.025, nx: 0, nz: 1, size: 0.95, age: 0.25, seed: 123 });
  // a moldura 3×3: laje de pedra clara com nove casas rebaixadas
  const MS = 2.3;
  const CS = MS * 0.302; // distância entre casas
  const cellW = CS * 0.9;
  const cellAt = (i: number) => new THREE.Vector3(((i % 3) - 1) * CS, FY + (1 - Math.floor(i / 3)) * CS, Z0 + 0.075);
  kit.box(MS + 0.16, MS + 0.16, 0.08, kit.slab, 0, FY, Z0 + 0.04, false);
  const frameTex = canvasTex(96, 96, (g) => {
    g.fillStyle = '#cfc6b4';
    g.fillRect(0, 0, 96, 96);
    g.fillStyle = '#3a3430';
    g.fillRect(0, 0, 96, 4);
    g.fillRect(0, 92, 96, 4);
    g.fillRect(0, 0, 4, 96);
    g.fillRect(92, 0, 4, 96);
    for (let i = 0; i < 9; i++) {
      const cx = 8 + (i % 3) * 29;
      const cy = 8 + Math.floor(i / 3) * 29;
      g.fillStyle = '#8a8274';
      g.fillRect(cx, cy, 22, 22);
      g.fillStyle = '#b8b0a0';
      g.fillRect(cx + 2, cy + 2, 18, 18);
    }
  });
  const frameMesh = new THREE.Mesh(new THREE.PlaneGeometry(MS, MS), new THREE.MeshLambertMaterial({ map: frameTex }));
  frameMesh.position.set(0, FY, Z0 + 0.082);
  kit.group.add(frameMesh);
  // as manchas de luz (uma por casa): mancha quente, borda suave em pixels
  const spotTex = canvasTex(16, 16, (g) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5) / 8;
        if (d > 1) continue;
        g.fillStyle = d < 0.55 ? '#fff0c0' : d < 0.8 ? '#ffc870' : (x + y) % 2 ? '#ff9a40' : 'rgba(0,0,0,0)';
        g.fillRect(x, y, 1, 1);
      }
  });
  const spots = Array.from({ length: 9 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(cellW, cellW), new THREE.MeshBasicMaterial({ map: spotTex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.position.copy(cellAt(i)).setZ(Z0 + 0.09);
    kit.group.add(m);
    return { m, k: 0 };
  });
  const spotLight = kit.light(0, FY, Z0 + 1.2, 0xffc070, 0);

  // ── a tela de pedra com nove olhos (dois furos de verdade: 0 e 4) ──
  const SZ = Z0 + SCREEN_DZ;
  const SW = 3.0;
  const SH = 2.2;
  const SB = 0.15; // base
  kit.box(SW + 0.4, SB, 0.7, kit.slab, 0, SB / 2, SZ);
  kit.box(SW, SH, 0.32, kit.stone, 0, SB + SH / 2, SZ);
  kit.box(SW + 0.2, 0.12, 0.42, kit.slab, 0, SB + SH + 0.06, SZ);
  const eyesTex = (front: boolean) =>
    canvasTex(96, 72, (g) => {
      g.clearRect(0, 0, 96, 72);
      for (let i = 0; i < 9; i++) {
        const cx = 20 + (i % 3) * 28;
        const cy = 12 + Math.floor(i / 3) * 24;
        const real = i === 0 || i === 4;
        // a moldura do olho (anel talhado) e o fundo: furo = preto fundo; cego = cavidade rasa, cinza
        g.fillStyle = '#2a2430';
        g.beginPath();
        g.ellipse(cx, cy, 10, 8, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = real ? '#000000' : '#4a4450';
        g.beginPath();
        g.ellipse(cx, cy, 7, 5, 0, 0, Math.PI * 2);
        g.fill();
        if (!real) {
          g.fillStyle = '#5c5662';
          g.fillRect(cx - 4, cy - 3, 3, 2);
        }
        void front;
      }
    });
  const eyesMat = new THREE.MeshLambertMaterial({ map: eyesTex(true), transparent: true, alphaTest: 0.05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
  for (const side of [1, -1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(SW - 0.4, (SW - 0.4) * 0.75), eyesMat);
    m.position.set(0, SB + SH / 2 + 0.1, SZ + side * 0.165);
    m.rotation.y = side > 0 ? 0 : Math.PI;
    kit.group.add(m);
  }
  // o brilho dos dois furos quando há luz atravessando
  const holeGlow = [0, 4].map((i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.11, 10), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    const u = ((i % 3) - 1) * 0.73;
    const v = SB + SH / 2 + 0.1 + (1 - Math.floor(i / 3)) * 0.58;
    m.position.set(-u, v, SZ - 0.17); // visto de trás (do lado da moldura), a casa 0 fica à direita
    m.rotation.y = Math.PI;
    kit.group.add(m);
    return m;
  });
  kit.contact(0, SZ, 3.6, 1.1);
  boxes.push(mkBox(-SW / 2 - 0.2, 0, SZ - 0.35, SW / 2 + 0.2, SB + SH + 0.12, SZ + 0.35));
  const rects: Rect[] = [[-SW / 2 - 0.2, SZ - 0.35, SW / 2 + 0.2, SZ + 0.35]];
  // o pedestal alto do AE (o braseiro fica em cima dele)
  const ae = braziers[2];
  kit.box(0.8, 1.8, 0.8, kit.stone, ae.x, 0.9, ae.z);
  kit.box(0.95, 0.12, 0.95, kit.slab, ae.x, 1.76, ae.z);
  boxes.push(mkBox(ae.x - 0.4, 0, ae.z - 0.4, ae.x + 0.4, 1.8, ae.z + 0.4), mkBox(ae.x - 0.475, 1.7, ae.z - 0.475, ae.x + 0.475, 1.82, ae.z + 0.475)); // (e a capa, mais larga: §124)
  rects.push([ae.x - 0.45, ae.z - 0.45, ae.x + 0.45, ae.z + 0.45]);
  const f = braziers[0];
  kit.box(0.8, 0.7, 0.8, kit.stone, f.x, 0.35, f.z);
  boxes.push(mkBox(f.x - 0.4, 0, f.z - 0.4, f.x + 0.4, 0.7, f.z + 0.4));
  // luz baixa e fria para o salão; as frases ficam na sombra até a luz escrever
  kit.torch(X0 + 0.1, 2.0, Z0 + 11, 1, 0, 0.4, 0x9ab0e0, 20);
  kit.torch(X1 - 0.1, 2.0, Z0 + 11, -1, 0, 1.4, 0x9ab0e0, 20);
  // a frase do fundo pega um pouco de luz fria de baixo (para dar para ler a moldura apagada)
  kit.light(0, 2.4, Z0 + 2.2, 0x8a9ac8, 6);
  void H;

  let mismatch = 0;
  let readK = 0;
  const gate = shotGate(ctx.die);
  return {
    update(dt, t) {
      gate.tick();
      if (!api.solved() && api.cold() <= 0) for (const b of braziers) if (b.touched()) b.light(true);
      // as casas que a luz acende
      const on = new Set<number>();
      braziers.forEach((b, i) => {
        if (b.lit) for (const c of SOMBRA_SPOTS[i]) on.add(c);
      });
      spots.forEach((s, i) => {
        s.k += ((on.has(i) ? 1 : 0) - s.k) * Math.min(1, dt * 5);
        s.m.material.opacity = s.k * (0.88 + 0.12 * Math.sin(t * 9 + i));
      });
      spotLight.intensity = on.size ? 4 + on.size * 1.5 : 0;
      const anyLit = braziers.some((b) => b.lit);
      holeGlow.forEach((m) => (m.material.opacity += ((anyLit ? 0.85 : 0) - m.material.opacity) * Math.min(1, dt * 5)));
      // o julgamento: a moldura mostra um número?
      if (!api.solved() && api.cold() <= 0) {
        const n = numberOf([...on]);
        const nLit = braziers.filter((b) => b.lit).length;
        if (n > 0 && n === nLit) {
          api.markSolved();
          ctx.sfx('door');
          mismatch = 0;
        } else if (n > 0) {
          mismatch += ctx.paused() ? 0 : dt;
          if (mismatch > 3) {
            mismatch = 0;
            api.punish(6); // (com as leis novas: a recusa, DESIGN.md §159)
            if (!DURO) ctx.caption(T('A frase mentia', 'The sentence lied', 'La frase mentía'), '', '#cfc6e8');
          }
        } else mismatch = 0;
      }
      // a Casa lê: as palavras acendem quando a frase é verdade
      readK += ((api.solved() ? 1 : 0) - readK) * Math.min(1, dt * 3);
      for (const p of [...acender.panels, ...brasa.panels]) p.fire = readK;
    },
    reset() {
      mismatch = 0;
      readK = 0;
      spots.forEach((s) => {
        s.k = 0;
        s.m.material.opacity = 0;
      });
    },
    recomecar() {
      mismatch = 0;
    },
    rects: () => rects,
  };
}
export const FIRE_SOMBRA: FireSpec = {
  name: 'A Sombra',
  subtitle: T('Uma pedra de pé.', 'A standing stone.', 'Una piedra en pie.'), // (§164: «tela» dizia projeção)
  hx: 7,
  z0: -14,
  h: 6,
  braziers: [
    { x: 0, dz: SCREEN_DZ + 1.7, y: 0.7 }, // F
    { x: 2.9, dz: 9.6 }, // BD
    { x: -2.7, dz: 10.6, y: 1.8 }, // AE
    { x: 1.4, dz: 11.6 }, // BC
    { x: -4.9, dz: 8.9 }, // BE
  ],
  rule: { kind: 'custom' },
  words: [], // a frase é da sala (com a moldura no lugar do número)
  torches: 'few',
  fog: { color: '#07070d', near: 6, far: 26 },
  ambient: { color: 0x5a5a8a, intensity: 1.05 },
  extra: sombraExtra,
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALA 13 · O ESCURO (nível 7; tools/verify_escuro.mjs; Ficha 5)
// Sala baixa e opressiva. Quatro braseiros já acesos nos cantos (só luz). Na parede esquerda, junto da porta: «ACENDER ▢ ▢ ▢ ORDEM», três lousas.
// Não há pista à vista. A Casa julga quando as três lousas mostram um número completo: certo abre; errado é o ESCURO de 4 s, e no escuro aparecem,
// no TETO, em cal, três frases (e ESCURO ao lado da porta). Errar de propósito é a ferramenta. Resposta: DOIS, CINCO, UM.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
function escuroExtra(api: FireExtraApi): FireExtra {
  const { kit, ctx, X0, Z0, H, braziers } = api;
  for (const b of braziers) b.socket.autoAim = false; // (§184: os braseiros dos cantos só dão luz)
  const W = X0 + 0.02;
  const BY = 1.45;
  kit.inscribe({ words: ['acender'], x: X0 + 0.025, y: BY, z: Z0 + 8.35, nx: 1, nz: 0, size: 0.42, age: 0.22, seed: 131, lead: true });
  const boards: WallBoard[] = [6.95, 5.6, 4.25].map((dz, k) => makeWallBoard(kit, ctx, { x: W, y: BY, z: Z0 + dz, nx: 1, nz: 0, step: 0.3, key: `escuro${k}`, painel: true })); // (§184, ?painel=1: o painel solta no escuro)
  const ordem = kit.inscribe({ words: ['ordem'], x: X0 + 0.025, y: BY, z: Z0 + 3.0, nx: 1, nz: 0, size: 0.42, age: 0.22, seed: 133 });
  kit.torch(X0 + 0.1, 2.35, Z0 + 5.6, 1, 0, 0.6, 0xffa050, 26);
  // o teto: as três frases em cal, espalhadas (de um lugar só não se lê tudo) e ESCURO ao lado da porta
  const cals: CalText[] = [
    makeCal(kit, ctx, { words: ['n5', 'antes', 'n1', 'conf'], x: 0.4, y: H - 0.02, z: Z0 + 1.7, ceil: true, size: 0.3, seed: 141 }),
    makeCal(kit, ctx, { words: ['n1', 'antes', 'n2', 'boato'], x: -0.6, y: H - 0.02, z: Z0 + 4.7, ceil: true, size: 0.3, seed: 143 }),
    makeCal(kit, ctx, { words: ['n2', 'antes', 'n5', 'conf'], x: 0.7, y: H - 0.02, z: Z0 + 7.8, ceil: true, size: 0.3, seed: 145 }),
    makeCal(kit, ctx, { words: ['escuro'], x: 2.2, y: 1.9, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.4, seed: 147 }),
  ];
  const WANT = [2, 5, 1];
  let settle = 0;
  let lastSig = '';
  const idle = [0, 0, 0];
  let dark = 0; // segundos do escuro em curso (as lousas não aceitam fogo)
  let darkWas = false;
  const gate = shotGate(ctx.die);
  return {
    update(dt, t) {
      gate.tick();
      for (const b of boards) b.update(dt, t);
      for (const c of cals) c.update();
      // os braseiros dos cantos se apagam no escuro (só a cal brilha) e voltam com a luz
      const isDark = ctx.dark() > 0.3;
      if (isDark !== darkWas) {
        darkWas = isDark;
        braziers.forEach((b) => b.light(!isDark, true));
      }
      if (api.solved()) return;
      dark = Math.max(0, dark - (ctx.paused() ? 0 : dt));
      if (dark <= 0) {
        boards.forEach((b, k) => {
          const i = b.hit();
          if (i >= 0 && !b.grid.lit[i] && gate.take()) {
            b.grid.ignite(i);
            ctx.sfx('ignite', `escuro${k}`);
            idle[k] = 0;
          }
        });
      }
      const nums = boards.map((b) => numberOf(b.grid.points()));
      const sig = boards.map((b) => b.grid.points().join('.')).join('|');
      if (sig !== lastSig) {
        lastSig = sig;
        settle = 0;
      } else settle += ctx.paused() ? 0 : dt;
      // uma lousa com pontos que não formam número, parada por muito tempo, se apaga sozinha
      boards.forEach((b, k) => {
        if (b.grid.points().length && !nums[k]) {
          idle[k] += ctx.paused() ? 0 : dt;
          if (idle[k] > 7) {
            b.grid.clear();
            ctx.sfx('burnout');
            idle[k] = 0;
          }
        } else idle[k] = 0;
      });
      // as três mostram um número completo (e ficaram assim um instante): a Casa julga
      if (nums.every((n) => n > 0) && settle > 3) {
        if (nums.every((n, k) => n === WANT[k])) {
          api.markSolved();
          ctx.sfx('door');
        } else if (DURO) {
          // (L3, DESIGN.md §159) a recusa: o mesmo escuro de 4 s (a cal aparece nele), e no escuro a sala volta ao começo
          settle = -1e9; // (até o escuro, não julga de novo)
          ctx.recusa({ secs: 4 });
        } else {
          boards.forEach((b) => b.grid.clear());
          ctx.sfx('error');
          ctx.blackout(4);
          dark = 4.6;
          settle = 0;
        }
      }
      // a Casa vai ler: ORDEM pulsa enquanto as três lousas mostram números
      for (const p of ordem.panels) p.fire = nums.every((n) => n > 0) ? 0.45 + 0.45 * Math.sin(t * 8) : 0;
    },
    reset() {
      boards.forEach((b) => b.grid.clear());
      settle = 0;
      dark = 0;
      lastSig = '';
    },
    recomecar() {
      boards.forEach((b) => b.grid.clear());
      settle = 0;
      lastSig = '';
      idle.fill(0);
      dark = ctx.dark() > 0.5 ? 4.6 : 0; // (no escuro da recusa as lousas não aceitam fogo, como antes)
      darkWas = false; // (o recomeçar reacende os braseiros dos cantos: no próximo quadro eles se apagam de novo, até a luz voltar)
    },
    estado: () => ({ lousas: boards.map((b) => b.grid.points().length) }),
  };
}
export const FIRE_ESCURO: FireSpec = {
  name: 'O Escuro',
  subtitle: T('Quente e pequena.', 'Hot and small.', 'Caliente y pequeña.'), // (§164: a antiga mandava procurar a pista em outro lugar)
  hx: 3.4,
  z0: -9,
  h: 3.0,
  blackout: 4,
  braziers: [
    { x: -2.6, dz: 0.9, lit: true, scale: 0.7 },
    { x: 2.6, dz: 0.9, lit: true, scale: 0.7 },
    { x: -2.6, dz: 10.1, lit: true, scale: 0.7 },
    { x: 2.6, dz: 10.1, lit: true, scale: 0.7 },
  ],
  rule: { kind: 'custom' },
  words: [],
  torches: 'few',
  fog: { color: '#08070c', near: 3, far: 14 },
  ambient: { color: 0x6a6496, intensity: 1.2 },
  extra: escuroExtra,
};
void lambert;

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALA 14 · A LEI PEQUENA (nível 8; tools/verify_lei.mjs; Ficha 6)
// A sala SOBE. Térreo: as duas confirmadas (na frente do mezanino: de cima não se veem) e o mural da balança («DOIS IGUAL DOIS»). Uma rampa
// larga junto à parede direita, com os três boatos gastos na parede. No mezanino: os quatro braseiros, a lei «UM BOATO IGUAL VERDADE» e a porta.
// «DOIS ANTES UM» e «UM DEPOIS DOIS» dizem a mesma coisa: não podem ser os dois verdade (a lei diz um só) → são mentira; o verdadeiro é
// «DOIS DEPOIS QUATRO». Ordem: UM, QUATRO, DOIS, TRÊS.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const LEI = { hx: 6, z0: -15, h: 7.5, level: 3.0, mze: -9.5, rx0: 3.7, rLow: 0 };
const leiRampY = (z: number) => LEI.level * Math.min(1, Math.max(0, (LEI.rLow - z) / (LEI.rLow - LEI.mze)));
const leiFloor = (x: number, z: number) => (z < LEI.mze ? LEI.level : x > LEI.rx0 && z <= LEI.rLow ? leiRampY(z) : 0);
function leiExtra(api: FireExtraApi): FireExtra {
  const { kit, X0, X1, Z0, H, boxes } = api;
  const { level: LV, mze: MZE, rx0: RX } = LEI;
  // o mezanino (bloco de alvenaria) com piso de pedra por cima
  const MZ = MZE - Z0;
  kit.box(X1 - X0, LV, MZ, kit.stone, 0, LV / 2, (Z0 + MZE) / 2);
  kit.plane(X1 - X0, MZ, kit.floorMat([(X1 - X0) / 2, MZ / 2]), 0, LV + 0.002, (Z0 + MZE) / 2, -Math.PI / 2);
  kit.box(X1 - X0, 0.12, 0.3, kit.slab, 0, LV - 0.06, MZE + 0.1, false); // a capa da borda
  boxes.push(mkBox(X0, 0, Z0, X1, LV, MZE), mkBox(X0, LV - 0.12, MZE, X1, LV, MZE + 0.25)); // (e a capa, que sai 25 cm: §124)
  // o parapeito (deixa o vão da rampa)
  kit.box(RX - X0, 0.95, 0.24, kit.stone, (X0 + RX) / 2, LV + 0.475, MZE + 0.12);
  kit.box(RX - X0 + 0.06, 0.08, 0.32, kit.slab, (X0 + RX) / 2, LV + 0.99, MZE + 0.12, false);
  boxes.push(mkBox(X0, LV, MZE, RX, LV + 1.0, MZE + 0.24));
  // a rampa, colada na parede direita, com mureta do lado de dentro
  kit.add(wedge(RX, MZE, X1, LEI.rLow, (_x, z) => leiRampY(z), kit.stone, kit.slab));
  slopedWall(kit, { x0: RX - 0.16, z0: MZE, x1: RX, z1: LEI.rLow, top: (_x, z) => leiRampY(z) + 0.9, segs: 8 }).forEach((b) => boxes.push(b));
  kit.contact(0, MZE + 0.3, X1 - X0, 1.2);
  // térreo: as confirmadas, na FRENTE do mezanino (quem está em cima não as vê) e o mural da balança na parede esquerda
  kit.inscribe({ words: ['n4', 'depois', 'n1', 'conf'], x: -3.2, y: 1.7, z: MZE + 0.025, nx: 0, nz: 1, size: 0.34, age: 0.15, seed: 151, plaque: true });
  kit.inscribe({ words: ['n2', 'antes', 'n3', 'conf'], x: 0.9, y: 1.7, z: MZE + 0.025, nx: 0, nz: 1, size: 0.34, age: 0.15, seed: 153, plaque: true });
  // (§229: refeito no traço do mural do Contador, `murais.ts`: a mesma balança em equilíbrio, DOIS braseirinhos acesos em cada prato, numa laje)
  const mural = new THREE.Mesh(new THREE.PlaneGeometry(...muralSize('balanca2')), new THREE.MeshLambertMaterial({ map: muralTex('balanca2'), color: 0xcccccc, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  mural.position.set(X0 + 0.02, 2.45, -4.2);
  mural.rotation.y = Math.PI / 2;
  kit.group.add(mural);
  kit.inscribe({ words: ['n2', 'igual', 'n2', 'conf'], x: X0 + 0.025, y: 1.55, z: -4.2, nx: 1, nz: 0, size: 0.32, age: 0.15, seed: 155, plaque: true });
  // a rampa: os três boatos, gastos, na parede direita
  for (const [k, [z, words]] of ([
    [-1.6, ['n2', 'antes', 'n1', 'boato']],
    [-4.7, ['n1', 'depois', 'n2', 'boato']],
    [-7.8, ['n2', 'depois', 'n4', 'boato']],
  ] as [number, string[]][]).entries())
    kit.inscribe({ words, x: X1 - 0.025, y: leiRampY(z) + 1.75, z, nx: -1, nz: 0, size: 0.3, age: 0.6, seed: 157 + k * 2 });
  // o mezanino: a lei, à direita da porta
  kit.inscribe({ words: ['n1', 'boato', 'igual', 'verdade', 'conf'], x: 3.55, y: LV + 1.75, z: Z0 + 0.025, nx: 0, nz: 1, size: 0.3, age: 0.15, seed: 163, plaque: true });
  // luz: térreo, rampa e mezanino
  kit.torch(X0 + 0.1, 2.2, -1.6, 1, 0, 0.4);
  kit.torch(X0 + 0.1, 2.2, -7.0, 1, 0, 1.1);
  kit.torch(X1 - 0.1, leiRampY(-3.2) + 2.2, -3.2, -1, 0, 1.7);
  kit.torch(X1 - 0.1, leiRampY(-6.3) + 2.2, -6.3, -1, 0, 2.3);
  kit.torch(-4.6, LV + 1.8, Z0 + 0.1, 0, 1, 3.1);
  kit.torch(4.9, LV + 1.8, Z0 + 0.1, 0, 1, 3.7);
  kit.light(-1, 2.6, MZE + 2.2, 0xffb070, 10); // as frases do térreo
  void H;
  // colisão do jogador: o mezanino (para quem está embaixo), o parapeito e a mureta da rampa (em pedaços, subindo)
  const rects: Rect[] = [[X0, Z0, X1, MZE, LV], [X0, MZE - 0.02, RX, MZE + 0.26, LV + 1.0]];
  const N = 12;
  for (let k = 0; k < N; k++) {
    const za = MZE + ((LEI.rLow - MZE) * k) / N;
    const zb = MZE + ((LEI.rLow - MZE) * (k + 1)) / N;
    rects.push([RX - 0.18, za, RX + 0.02, zb, leiRampY(za) + 0.9]);
  }
  return {
    rects: () => rects,
    floorY: (x, z) => leiFloor(x, z),
    dieFloor: (x, z) => leiFloor(x, z),
  };
}
export const FIRE_LEI: FireSpec = {
  name: 'A Lei Pequena',
  subtitle: T('A sala sobe.', 'The room rises.', 'La sala sube.'),
  hx: LEI.hx,
  z0: LEI.z0,
  h: LEI.h,
  vault: true, // (cenógrafo, DESIGN.md §100)
  doorY: LEI.level,
  braziers: [
    { x: -4.2, dz: 2.4, mark: 'n1', y: LEI.level },
    { x: -2.0, dz: 4.3, mark: 'n2', y: LEI.level },
    { x: 2.2, dz: 4.4, mark: 'n3', y: LEI.level },
    { x: 4.4, dz: 2.2, mark: 'n4', y: LEI.level },
  ],
  rule: { kind: 'order', seq: [0, 3, 1, 2], hints: false, penalty: 10 }, // UM, QUATRO, DOIS, TRÊS
  words: ['acender', 'n4', 'brasa', 'ordem', 'conf'],
  torches: 'few',
  fog: { color: '#0a0a11', near: 6, far: 26 },
  ambient: { color: 0x7a78b8, intensity: 1.8 },
  extra: leiExtra,
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALA 15 · O FOGO QUE CORRE (nível 8; tools/verify_fogo_corre.mjs; Ficha 8)
// Salão aberto com nove plataformas em grade 3×3, em alturas diferentes, um braseiro em cada. Canaletas descem de uma plataforma a outra (a altura
// mostra o sentido) e cada uma leva um TEMPO (reta e curta 1 s; com uma volta 2 s; em zigue-zague 3 s). Cada braseiro queima SÓ 6,5 s (o do centro,
// menor, 5,75 s) e SÓ UMA VEZ por tentativa (o óleo acaba: o pote fica vazio). A porta («ACENDER DOIS BRASEIRO TEMPO» + QUATRO talhado) abre se, num
// instante, os acesos forem EXATAMENTE os quatro cantos. Quando tudo se apaga sem acertar: escuro e a Casa reabastece. Solução: fogo no centro; quando
// o centro começar a morrer (~4 s), no canto da frente à esquerda (janela de ~2,8 a ~8,4 s. O dado que acende volta à mão logo depois da cena dele
// queimando, que para o relógio: quem acende o 6 com pressa erra sempre, porque o 6 também corre para o 7).
// C5: tochas nos nove postes + 3 de parede; no escuro de uma tentativa que falhou, MENOS em cal no teto; acender os postes do meio (3, 4, 5).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const FC = { hx: 9, z0: -18, h: 9 };
// quanto queima cada braseiro (s). O do CENTRO é MENOR e queima menos (a regra da Chama Curta: o tamanho diz quanto dura; DESIGN.md §94): ele é o
// primeiro a morrer, aos 4,25 s, e é essa a referência de tempo para a 2ª ignição. (Com 5,5 e o centro a 4,5 a janela começava em 1,55 s, no meio
// do tempo de quem acende o 6 com pressa: acertar dependia da mão; tools/verify_fogo_corre.mjs mede a pressa e as âncoras)
const FC_BURN = [6.5, 6.5, 6.5, 6.5, 5.75, 6.5, 6.5, 6.5, 6.5];
const FC_DIE = 1.5; // a fase de MORRER: a chama treme, encolhe de vez, solta fumaça e o glifo TEMPO pulsa
const FC_X = [-5, 0, 5];
const FC_DZ = [4.2, 9.2, 14.2]; // linha 0 = a do fundo (perto da porta)
const FC_HY = [0.25, 0.55, 0.25, 1.85, 1.0, 1.0, 1.85, 1.4, 0.25]; // altura de cada plataforma (o fogo só desce)
const FC_EDGES: [number, number, number][] = [[4, 2, 3], [4, 8, 2], [6, 4, 2], [5, 8, 1], [5, 1, 1], [6, 7, 3], [7, 4, 3], [3, 0, 2], [7, 8, 1], [3, 7, 3], [4, 0, 2], [1, 0, 1]];
const FC_TARGET = [0, 2, 6, 8];
const FC_PH = 1.2; // meia largura da plataforma
const fcCell = (i: number) => ({ x: FC_X[i % 3], dz: FC_DZ[Math.floor(i / 3)], y: FC_HY[i] });
function fogoCorreExtra(api: FireExtraApi): FireExtra {
  const { kit, ctx, X0, X1, Z0, H, boxes, braziers } = api;
  // ── as plataformas (blocos de alvenaria com tampo de pedra) ──
  const rects: Rect[] = [];
  const SEG = CAP5 && (ctx.flag('deslizar') || IR === 'seguir'); // (a volta, a gema 4: ver «A VOLTA» abaixo. `ir=seguir`, o link de teste: os marcos dele só chegam depois de as salas prontas)
  for (let i = 0; i < 9; i++) {
    const c = fcCell(i);
    const z = Z0 + c.dz;
    kit.box(FC_PH * 2, c.y, FC_PH * 2, kit.stone, c.x, c.y / 2, z);
    kit.box(FC_PH * 2 + 0.1, 0.08, FC_PH * 2 + 0.1, kit.slab, c.x, c.y - 0.04, z, false);
    kit.contact(c.x, z, FC_PH * 2 + 0.6);
    boxes.push(mkBox(c.x - FC_PH, 0, z - FC_PH, c.x + FC_PH, c.y, z + FC_PH), mkBox(c.x - FC_PH - 0.05, c.y - 0.08, z - FC_PH - 0.05, c.x + FC_PH + 0.05, c.y, z + FC_PH + 0.05)); // (e o tampo, que sai 5 cm)
    rects.push([c.x - FC_PH, z - FC_PH, c.x + FC_PH, z + FC_PH, c.y]);
  }
  const platAt = (x: number, z: number) => {
    for (let i = 0; i < 9; i++) {
      const c = fcCell(i);
      if (Math.abs(x - c.x) < FC_PH && Math.abs(z - (Z0 + c.dz)) < FC_PH) return c.y;
    }
    return 0;
  };
  // ── as canaletas: um sulco de pedra que desce do tampo de uma plataforma ao da outra; o caminho mostra o tempo (reta, uma volta, zigue-zague) ──
  const grooveMat = lambert(null, 0x2a2228);
  const offMat = new THREE.MeshBasicMaterial({ color: 0x3a2a24, fog: true });
  interface Chan {
    a: number;
    b: number;
    d: number;
    pts: THREE.Vector3[];
    pieces: { m: THREE.Mesh; k: number }[];
    t: number; // -1 = parada; >= 0 = segundos desde que o fogo entrou
    front: THREE.Sprite;
  }
  const chans: Chan[] = FC_EDGES.map(([a, b, d]) => {
    const A = fcCell(a);
    const B = fcCell(b);
    const ax = A.x;
    const az = Z0 + A.dz;
    const bx = B.x;
    const bz = Z0 + B.dz;
    const dx = bx - ax;
    const dzz = bz - az;
    const len = Math.hypot(dx, dzz);
    const ux = dx / len;
    const uz = dzz / len;
    const px = -uz;
    const pz = ux;
    // sai da borda de A e chega à borda de B
    const s0 = FC_PH * (Math.abs(ux) > 0.5 && Math.abs(uz) > 0.5 ? 1.35 : 1) - 0.25;
    const sA = new THREE.Vector3(ax + ux * s0, A.y + 0.02, az + uz * s0);
    const sB = new THREE.Vector3(bx - ux * s0, B.y + 0.02, bz - uz * s0);
    const raw: [number, number][] = [[0, 0]];
    if (d === 2) raw.push([0.5, 0.7]);
    if (d === 3) raw.push([0.2, 0.75], [0.4, -0.75], [0.6, 0.75], [0.8, -0.75]);
    raw.push([1, 0]);
    const pts = raw.map(([u, w]) => new THREE.Vector3().lerpVectors(sA, sB, u).add(new THREE.Vector3(px * w, 0, pz * w)));
    // a altura segue o comprimento percorrido (o sulco desce pela lateral da plataforma de cima)
    const segL = pts.slice(1).map((p, k) => p.distanceTo(pts[k]));
    const total = segL.reduce((x, y) => x + y, 0);
    let acc = 0;
    pts.forEach((p, k) => {
      if (k) acc += segL[k - 1];
      p.y = A.y + (B.y - A.y) * (acc / total) + 0.03;
    });
    // em pedaços: cada pedaço acende quando a frente do fogo passa
    const pieces: { m: THREE.Mesh; k: number }[] = [];
    let run = 0;
    for (let k = 1; k < pts.length; k++) {
      const p0 = pts[k - 1];
      const p1 = pts[k];
      const n = Math.max(2, Math.round(p0.distanceTo(p1) / 0.35));
      for (let j = 0; j < n; j++) {
        const q0 = new THREE.Vector3().lerpVectors(p0, p1, j / n);
        const q1 = new THREE.Vector3().lerpVectors(p0, p1, (j + 1) / n);
        const mid = q0.clone().add(q1).multiplyScalar(0.5);
        const l = q0.distanceTo(q1);
        const g = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, l + 0.02), grooveMat);
        // (as canaletas ficam de fora da colisão, a decidir com o Pedro e o enigmista: são calhas no ar entre as plataformas, de 0,3 a 1,85 m;
        // barrar o jogador nelas fecharia a circulação entre as plataformas, e no dado mudariam o arremesso de um puzzle com tempo. DESIGN.md §124)
        g.userData.noCollide = true;
        g.position.copy(mid).setY(mid.y - 0.02);
        g.lookAt(q1.x, mid.y - 0.02 + (q1.y - q0.y) / 2, q1.z);
        if (!SEG) kit.group.add(g); // (na volta, as calhas de pedra: c5gema4Arte.ts)
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, l + 0.02), offMat);
        f.userData.noCollide = true;
        f.position.copy(mid).setY(mid.y + 0.015);
        f.lookAt(q1.x, mid.y + 0.015 + (q1.y - q0.y) / 2, q1.z);
        if (!SEG) kit.group.add(f);
        run += l;
        pieces.push({ m: f, k: run / total });
      }
    }
    const front = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    front.scale.set(0.3, 0.26, 1);
    front.visible = false;
    kit.group.add(front);
    return { a, b, d, pts, pieces, t: -1, front };
  });
  const litMat = new THREE.MeshBasicMaterial({ color: 0xffa040, fog: false });
  const burntMat = new THREE.MeshBasicMaterial({ color: 0x6a3018, fog: true });
  const along = (ch: Chan, u: number) => {
    const segL = ch.pts.slice(1).map((p, k) => p.distanceTo(ch.pts[k]));
    const total = segL.reduce((x, y) => x + y, 0);
    let target = u * total;
    for (let k = 0; k < segL.length; k++) {
      if (target <= segL[k]) return new THREE.Vector3().lerpVectors(ch.pts[k], ch.pts[k + 1], target / segL[k]);
      target -= segL[k];
    }
    return ch.pts[ch.pts.length - 1].clone();
  };
  // ── a porta: QUATRO talhado à direita da porta ──
  kit.inscribe({ words: ['n4'], x: (FC.hx + 1.25) / 2, y: 2.2, z: Z0 + 0.025, nx: 0, nz: 1, size: 0.7, age: 0.15, seed: 171, frame: true });
  // ── C5: postes com tocha ao lado de cada braseiro, 3 tochas de parede, MENOS em cal no teto ──
  const torches: Torch[] = [];
  const cells: (number | null)[] = [];
  for (let i = 0; i < 9; i++) {
    const c = fcCell(i);
    const tx = c.x + 0.85;
    const tz = Z0 + c.dz + 0.85;
    kit.box(0.14, 1.4, 0.14, lambert(null, 0x4a3426), tx, c.y + 0.7, tz, false);
    // (o poste é sólido até o alto: o dado que bate no topo dele fica a ~25 cm da chama e a acende, como antes; §124)
    boxes.push(mkBox(tx - 0.07, c.y, tz - 0.07, tx + 0.07, c.y + 1.4, tz + 0.07));
    rects.push([tx - 0.07, tz - 0.07, tx + 0.07, tz + 0.07, c.y + 1.4, c.y]);
    torches.push(makeTorch(kit, ctx, tx, c.y + 1.3, tz, 0, 1, 40, true));
    cells.push(i);
  }
  torches.push(makeTorch(kit, ctx, X0 + 0.1, 2.4, Z0 + 6.7, 1, 0), makeTorch(kit, ctx, X1 - 0.1, 2.4, Z0 + 11.7, -1, 0), makeTorch(kit, ctx, X0 + 0.1, 2.4, Z0 + 16.5, 1, 0));
  cells.push(null, null, null);
  const C = constellation(api, torches, cells, [3, 4, 5], [2.5, Z0 + 11.7], [X1 - 0.02, 1.25, Z0 + 3.0, -1, 0], 'p18');
  const cal = makeCal(kit, ctx, { words: ['menos'], x: 0, y: H - 0.02, z: Z0 + 9.2, ceil: true, size: 1.6, seed: 173 });
  // luz alta e fria para o salão; os braseiros fazem o resto
  for (const [x, z] of [[X0 + 0.1, Z0 + 2.5], [X1 - 0.1, Z0 + 7.5], [X0 + 0.1, Z0 + 12], [X1 - 0.1, Z0 + 17]] as [number, number][]) kit.torch(x, 4.6, z, x < 0 ? 1 : -1, 0, x + z, 0xb8c4f0, 24);

  // a fumaça de quem está morrendo (pontos cinzentos que sobem e se espalham)
  const NSM = 80;
  const smP = new Float32Array(NSM * 3);
  const smV = new Float32Array(NSM * 3);
  const smL = new Float32Array(NSM);
  for (let k = 0; k < NSM; k++) smP[k * 3 + 1] = -50;
  const smGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(smP, 3));
  const smoke = new THREE.Points(smGeo, new THREE.PointsMaterial({ color: 0x6a6670, size: 4, sizeAttenuation: false, transparent: true, opacity: 0.6, depthWrite: false }));
  smoke.frustumCulled = false;
  kit.group.add(smoke);
  let smNext = 0;
  const smokeT = Array(9).fill(-1);
  const puff = (at: THREE.Vector3) => {
    const k = smNext++ % NSM;
    smP[k * 3] = at.x + (Math.random() - 0.5) * 0.2;
    smP[k * 3 + 1] = at.y + 0.35;
    smP[k * 3 + 2] = at.z + (Math.random() - 0.5) * 0.2;
    smV[k * 3] = (Math.random() - 0.5) * 0.25;
    smV[k * 3 + 1] = 0.7 + Math.random() * 0.4;
    smV[k * 3 + 2] = (Math.random() - 0.5) * 0.25;
    smL[k] = 1.4 + Math.random() * 0.5;
  };
  const smokeTick = (dt: number) => {
    for (let k = 0; k < NSM; k++) {
      if (smL[k] <= 0) {
        smP[k * 3 + 1] = -50;
        continue;
      }
      smL[k] -= dt;
      for (let c = 0; c < 3; c++) smP[k * 3 + c] += smV[k * 3 + c] * dt;
      smV[k * 3] *= 1 + dt * 0.8;
      smV[k * 3 + 2] *= 1 + dt * 0.8;
    }
    smGeo.attributes.position.needsUpdate = true;
  };

  // ── a regra: queima 6,5 s (o centro 5,75), uma vez; o fogo corre; os quatro cantos sozinhos num instante ──
  const used = Array(9).fill(false);
  const left = Array(9).fill(0);
  let refill = -1;
  let maos = 0; // (a volta) quantos a mão acendeu nesta tentativa
  const ignite = (i: number, quiet = false) => {
    if (used[i] || braziers[i].lit) return;
    used[i] = true;
    left[i] = FC_BURN[i];
    braziers[i].light(true, quiet); // (com som: o próprio braseiro toca o fogo e a cena do dado queimando)
    for (const ch of chans) if (ch.a === i && ch.t < 0 && !used[ch.b]) ch.t = 0;
  };
  const refillAll = () => {
    used.fill(false);
    left.fill(0);
    maos = 0;
    braziers.forEach((b) => b.light(false, true));
    for (const ch of chans) {
      ch.t = -1;
      ch.front.visible = false;
      ch.pieces.forEach((p) => (p.m.material = offMat));
    }
  };
  // ══ A VOLTA (a gema 4 do capítulo 5; docs/cap5/puzzles.md §17; ../calhasRegra.js; tools/verify_c5_gema4.mjs) ══ Só com o Deslizar no dado e a sala já
  // resolvida: a Casa reabasteceu os nove, as canaletas servem de calha ao dado (para baixo e para cima), e a frase que o SEGUIR do alto da entrada
  // começava aparece inteira. UM aceso com a mão; todos os nove acesos no mesmo instante: o nicho ao lado da entrada se abre. Sem a face 5 nada disto existe.
  const nicho = SEG ? makeGemNiche(kit, ctx, 3.6, 1.35, 2, 0, -1, undefined, 'seguir') : null; // i18n-ok (id da gema)
  const pedra = SEG ? calhasDePedra(kit, chans) : null;
  const lenha = SEG ? braziers.map((_, i) => { const c = fcCell(i); return lenhaNova(kit, c.x, c.y, Z0 + c.dz, i === 4 ? 0.72 : 1, i); }) : [];
  if (SEG) {
    // (o título, a giz, fica no meio: x 0, y 3,25; quem lê está de frente para a entrada, então o começo da frase fica em +x)
    kit.inscribe({ words: ['acender', 'n1'], x: 0.98, y: FRISO.y, z: FRISO.face - 0.012, nx: 0, nz: -1, size: 0.4, age: 0.2, seed: 175 });
    kit.inscribe({ words: ['acender', 'todos', 'tempo', 'conf'], x: -1.72, y: FRISO.y, z: FRISO.face - 0.012, nx: 0, nz: -1, size: 0.4, age: 0.2, seed: 176 });
    // (o mesmo título, no mesmo lugar em que o motor o escreve: aqui, só para o giz clarear um pouco ao lado da pedra nova)
    const giz = kit.inscribe({ words: ['seguir'], x: 0, y: FRISO.y, z: 1.975, nx: 0, nz: -1, size: 0.5, age: 0.2, seed: 919, chalk: true });
    giz.chalk = giz.autos = true;
    giz.panels.forEach((q) => q.mat.emissive.set(0x868e94));
    paredeDaEntrada(kit, 2, boxes, rects, { x: 3.6, y: 1.35 });
  }
  let seg = false;
  let naHora = false; // (a porta se abriu agora, com o jogador aqui)
  const jaTinha = !!nicho?.taken; // (a gema de outra visita: o nicho fica aberto e vazio)
  let aberto = jaTinha;
  const v3 = (p: { x: number; y: number; z: number }, dy = 0) => new THREE.Vector3(p.x, p.y + dy, Z0 + p.z);
  const PARS: Parada[] = SEG
    ? Array.from({ length: 9 }, (_, i) => ({
        id: `${i}`,
        tipo: 'estado' as const, // i18n-ok
        ponto: v3(calhas.parada(i)),
        raio: 0.5,
        ativa: () => braziers[i].lit,
        disparar: () => {
          if (used[i] || aberto || refill >= 0) return;
          ignite(i, true);
          ctx.sfx('spread');
        },
      }))
    : [];
  const sulcos = new Map<string, { pts: THREE.Vector3[]; m: number } | null>();
  const calha = (a: string, b: string) => {
    const k = `${a}>${b}`;
    if (!sulcos.has(k)) {
      const c = calhas.calha(+a, +b);
      // (no sulco, a fita e o dado por cima da pedra da canaleta, que sobra 5 cm do tampo)
      sulcos.set(k, c && { m: c.m, pts: c.pts.map((p, q) => v3(p, q > 0 && q < c.pts.length - 1 ? 0.06 : 0)) });
    }
    return sulcos.get(k)!;
  };
  const gate = shotGate(ctx.die);
  // (docs/cap5/som.md) na volta, o fogo que corre numa canaleta se ouve, como o das trilhas do capítulo 4
  const soaFogo = (ch: Chan) => {
    let fs = frentes.get(kit.group);
    if (!fs) frentes.set(kit.group, (fs = new Map()));
    fs.set(chans.indexOf(ch), { p: ch.front.position, em: performance.now() / 1000 });
  };
  return {
    volta: SEG ? { on: () => seg, paradas: () => PARS, calha } : undefined,
    interactables: nicho ? [C.niche.interactable, nicho.interactable] : [C.niche.interactable],
    update(dt, t) {
      // (quem acabou de resolver a sala vê os quatro cantos acesos, como sempre: a Casa só reabastece com o jogador fora dela, ou no jogo que volta)
      if (SEG && !seg && api.solved() && refill < 0 && (!naHora || !ctx.here())) {
        seg = true;
        refillAll();
      }
      nicho?.update(dt, t);
      if (jaTinha) nicho!.slab.visible = false;
      pedra?.anda(dt, t, (c) => (chans[c].t === -2 ? 2 : chans[c].t < 0 ? -1 : Math.min(1, chans[c].t / chans[c].d)), [ctx.entao.rastro, ctx.entao.rastroEco]);
      lenha.forEach((m, i) => (m.visible = !used[i] || braziers[i].lit));
      const parada = () => api.solved() && !seg; // (a sala resolvida do capítulo 1: nada mais queima nem pega)
      gate.tick();
      C.update(dt, t);
      cal.update();
      const p = ctx.paused();
      const step = p ? 0 : dt;
      if (!parada() && !(seg && aberto) && refill < 0)
        for (let i = 0; i < 9; i++)
          if (braziers[i].touched() && !used[i]) {
            maos++;
            ignite(i);
          }
      // o óleo é o relógio: a chama encolhe devagar (até ~60%) enquanto queima e, no último 1,5 s, MORRE: treme, encolhe de vez e solta fumaça
      for (let i = 0; i < 9; i++) {
        if (!braziers[i].lit) continue;
        if (!(seg && aberto)) left[i] -= step;
        const L = left[i];
        braziers[i].flameK =
          L > FC_DIE ? 0.62 + (0.38 * (L - FC_DIE)) / (FC_BURN[i] - FC_DIE) : Math.max(0.15, (0.62 * L) / FC_DIE) * (0.7 + 0.3 * Math.abs(Math.sin(t * 23 + i * 1.7)));
        if (L < FC_DIE && !p && t - smokeT[i] > 0.07) {
          smokeT[i] = t;
          puff(braziers[i].bowl);
        }
        if (L <= 0 && !parada()) braziers[i].light(false);
      }
      smokeTick(step);
      // as canaletas
      for (const ch of chans) {
        if (ch.t < 0) continue;
        ch.t += step;
        const u = Math.min(1, ch.t / ch.d);
        ch.pieces.forEach((pc) => (pc.m.material = pc.k <= u ? (u < 1 ? litMat : burntMat) : offMat));
        ch.front.visible = u < 1;
        if (u < 1) {
          ch.front.position.copy(along(ch, u)).setY(along(ch, u).y + 0.15);
          if (seg) soaFogo(ch); // (o som, só na volta)
          ch.front.material.map = kit.frame(t * 10 + ch.a);
        } else {
          ch.t = -2; // terminou
          ch.front.visible = false;
          ch.pieces.forEach((pc) => (pc.m.material = burntMat));
          if (!used[ch.b]) {
            ignite(ch.b, true);
            ctx.sfx('spread');
          }
        }
      }
      // a porta: exatamente os quatro cantos acesos, num instante
      const litNow = braziers.map((b, i) => (b.lit ? i : -1)).filter((i) => i >= 0);
      if (!api.solved() && litNow.length === 4 && FC_TARGET.every((i) => litNow.includes(i))) {
        api.markSolved();
        naHora = true;
        ctx.sfx('door');
      }
      // (a volta) os nove no mesmo instante, com um só da mão: o segredo se abre, e eles ficam acesos
      if (seg && !aberto && maos === 1 && litNow.length === 9) {
        aberto = true;
        ctx.sfx('cap5', 'nove17', new THREE.Vector3(0, 1.5, Z0 + 9.2));
        ctx.sfx('cap5', 'vaozinho', new THREE.Vector3(3.6, 1.35, 2));
        left.forEach((_, i) => (left[i] = FC_BURN[i]));
        nicho!.open();
      }
      // tudo apagado sem acertar: escuro, e a Casa reabastece
      if (!parada() && !(seg && ctx.entao.luzes) && refill < 0 && used.some(Boolean) && litNow.length === 0 && !chans.some((c) => c.t >= 0)) {
        if (DURO) {
          // (L3, DESIGN.md §159) a recusa: no escuro, a Casa reabastece tudo (o recomeçar)
          refill = 1e9;
          ctx.recusa();
        } else {
          refill = 1.2;
          ctx.sfx('error');
          ctx.blackout(2.5);
        }
      }
      if (refill >= 0) {
        refill -= step;
        if (refill < 0) refillAll();
      }
      // o glifo TEMPO pulsa só quando alguma chama está MORRENDO (a chama que encolhe devagar não pulsa)
      for (const [k, glow] of [['tempo', braziers.some((b, i) => b.lit && left[i] < FC_DIE) ? 0.55 + 0.45 * Math.sin(t * 7) : litNow.length ? 0.35 : 0]] as [string, number][]) api.glow(k, glow, dt);
    },
    reset() {
      refillAll();
      refill = -1;
      seg = false;
      C.reset();
    },
    recomecar() {
      refillAll();
      refill = -1;
    },
    estado: () => ({ usados: used.filter(Boolean).length, correndo: chans.filter((c) => c.t !== -1).length }),
    bonus: C.bonus,
    rects: () => [...rects, ...C.rect()],
    floorY: (x, z) => platAt(x, z),
    dieFloor: (x, z) => platAt(x, z),
  };
}
export const FIRE_FOGO_CORRE: FireSpec = {
  name: 'O Fogo que Corre',
  subtitle: T('Nove plataformas.', 'Nine platforms.', 'Nueve plataformas.'),
  hx: FC.hx,
  z0: FC.z0,
  h: FC.h,
  braziers: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ x: fcCell(i).x, dz: fcCell(i).dz, y: fcCell(i).y, scale: i === 4 ? 0.72 : undefined })), // (o do centro é o menor: queima menos)
  rule: { kind: 'custom', lamps: 1 },
  words: ['acender', 'n2', 'brasa', 'tempo'],
  torches: 'few',
  fog: { color: '#0a0a11', near: 7, far: 30 },
  ambient: { color: 0x7a78b8, intensity: 1.7 },
  extra: fogoCorreExtra,
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALA 16 · OS QUE DIZEM O MESMO (nível 9; tools/verify_dizem_mesmo.mjs; Ficha 9)
// Claustro a céu aberto: um pátio quadrado com galerias cobertas em volta (8 colunas: 4 nos cantos, 4 no meio dos lados) e uma fonte no meio.
// Cinco braseiros no pátio: UM, DOIS, TRÊS (o GRANDE), QUATRO e CINCO (o PEQUENO). Confirmadas talhadas nas paredes das galerias; cinco BOATOS em
// estandartes de pano entre as colunas; na fonte, a lei «DOIS BOATO IGUAL VERDADE». Porta: «ACENDER TODOS BRASEIRO ORDEM» e «ACENDER UM BOATO».
// Com os cinco estandartes a lei não tem solução: é preciso queimar UM (o boato sai da conta). Só sem «DOIS ANTES QUATRO» sobra uma ordem:
// 1, 5, 2, 3, 4. Queimar um 2º estandarte: a Casa pendura todos de volta. A porta só aceita a ordem se o queimado for «DOIS ANTES QUATRO».
// C6: tochas nas 8 colunas e na fonte (grade 3×3) + 3 de parede; os frisos (galeria do fundo, a viga diagonal, galeria da frente) formam um Z:
// DE NOVO. Acender as quatro colunas dos cantos.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const DM = { hx: 9, z0: -18, h: 6.5, gx: 4.5, gz: [4.5, 9, 13.5], roof: 4.2 };
const dmCell = (i: number): [number, number] => [[-DM.gx, 0, DM.gx][i % 3], DM.gz[Math.floor(i / 3)]];
const DM_BANNERS: { words: string[]; at: [number, number]; n: [number, number] }[] = [
  { words: ['n2', 'antes', 'n4'], at: [-DM.gx / 2, DM.gz[0]], n: [0, 1] }, // entre as colunas 0 e 1 (o certo)
  { words: ['grande', 'depois', 'n2'], at: [DM.gx / 2, DM.gz[0]], n: [0, 1] }, // entre 1 e 2
  { words: ['n2', 'antes', 'n3'], at: [-DM.gx, (DM.gz[0] + DM.gz[1]) / 2], n: [1, 0] }, // entre 0 e 3
  { words: ['n3', 'antes', 'n1'], at: [DM.gx, (DM.gz[0] + DM.gz[1]) / 2], n: [-1, 0] }, // entre 2 e 5
  { words: ['n3', 'depois', 'n4'], at: [0, DM.gz[2]], n: [0, -1] }, // na galeria da frente
];
// ── SALA 21 · O CLAUSTRO DO VENTO (nível 9; DESIGN.md §93; tools/verify_vento.mjs): o mesmo claustro e a mesma lei, com o VENTO ──
// Os estandartes ficam em gaiolas de ferro penduradas sob o telhado das galerias: o dado não chega neles. O claustro é aberto e o vento gira em
// ciclo (para o fundo, para a esquerda, para a frente, para a direita; 6 s cada): o cata-vento em cima da estela da fonte e as fagulhas mostram
// para onde. Três FOGARÉUS (cestos de ferro em postes) no pátio: acender um com o dado solta fagulhas por 4 s, que voam a favor do vento numa
// faixa e põem fogo em todo estandarte dentro dela. A lógica continua a de Os Que Dizem o Mesmo (só sem «DOIS ANTES QUATRO» sobra uma ordem:
// 1, 5, 2, 3, 4); o novo é COMO queimá-lo sozinho: o fogaréu da esquerda da fonte, com as fagulhas no vento para o fundo (aceso no fim do vento
// para a direita ou no começo do vento para o fundo). O fogaréu grande do meio queima os dois do fundo; aceso tarde, o da esquerda pega também
// o da galeria da esquerda. Queimar dois: a Casa pendura tudo de volta.
const VT_BANNERS = DM_BANNERS.map((b, k) => (k === 4 ? { ...b, at: [-DM.gx / 2, DM.gz[2]] as [number, number] } : b)); // (o 5º entre as colunas 6 e 7, não dentro da coluna)
// [x, dz, meia-largura da faixa das fagulhas, comprimento]: a mesma ordem do verificador (FIRES)
const VT_FIRES: [number, number, number, number][] = [
  [-2.25, 7.6, 0.6, 6],
  [2.25, 7.6, 0.6, 6],
  [0, 6.0, 1.8, 8],
];
const VT_PHASE = 6;
// (§154) a névoa do ar do Claustro do Vento: densidade por metro (constante; a do alto, no topo das paredes; a escala da altura; a rente ao
// chão; a escala dela) e as cores (embaixo; perto da abertura). Ajustada para a frase da porta, no fundo, ainda se ler da entrada no celular
const HAZE = { a: 0.022, b: 0.14, S: 1.8, c: 0.12, s2: 0.3, lo: new THREE.Color('#4a4862'), hi: new THREE.Color('#827e9e') };
const VT_BURN = 4;
const VT_DIRS: [number, number][] = [
  [0, -1],
  [-1, 0],
  [0, 1],
  [1, 0],
]; // para onde o vento sopra: o fundo, a esquerda, a frente, a direita
const dizemExtra = (api: FireExtraApi) => claustroExtra(api, false);
const ventoExtra = (api: FireExtraApi) => claustroExtra(api, true);
// (DESIGN.md §163, ?duro=1) o Claustro duro: os mesmos estandartes nas mesmas gaiolas, com as frases de duro_cap1.json; queimar é montar
const ventoDuroExtra = (api: FireExtraApi) => claustroExtra(api, true, true);
function claustroExtra(api: FireExtraApi, vento: boolean, duro = false): FireExtra {
  const { kit, ctx, X0, X1, Z0, H, boxes } = api;
  // ── as galerias: telhado de pedra entre as paredes e a linha das colunas ──
  const R = DM.roof;
  const ix0 = -DM.gx;
  const ix1 = DM.gx;
  const iz0 = Z0 + DM.gz[0];
  const iz1 = Z0 + DM.gz[2];
  for (const [x0, x1, z0, z1] of [
    [X0, X1, Z0, iz0], // fundo
    [X0, X1, iz1, 2], // frente
    [X0, ix0, iz0, iz1], // esquerda
    [ix1, X1, iz0, iz1], // direita
  ] as [number, number, number, number][]) {
    kit.box(x1 - x0, 0.3, z1 - z0, kit.stone, (x0 + x1) / 2, R + 0.15, (z0 + z1) / 2, false);
    kit.plane(x1 - x0, z1 - z0, kit.brick([(x1 - x0) / 2, (z1 - z0) / 2], 0.6, 27), (x0 + x1) / 2, R - 0.001, (z0 + z1) / 2, Math.PI / 2, 0, false);
  }
  // os frisos e a viga da constelação C6 (fundo 0-2, viga 2-6, frente 6-8), à altura do telhado
  const FRIEZES: [number, number][] = [[0, 2], [2, 6], [6, 8]];
  const frieze = FRIEZES.map(([a, b]) => {
    const [ax, adz] = dmCell(a);
    const [bx, bdz] = dmCell(b);
    const az = Z0 + adz;
    const bz = Z0 + bdz;
    const len = Math.hypot(bx - ax, bz - az);
    const yaw = Math.atan2(-(bz - az), bx - ax);
    const stone = new THREE.Mesh(new THREE.BoxGeometry(len, 0.3, 0.36), kit.slab);
    stone.position.set((ax + bx) / 2, R - 0.2, (az + bz) / 2);
    stone.rotation.y = yaw;
    kit.group.add(stone);
    const geo = new THREE.PlaneGeometry(len, 0.14);
    geo.rotateX(Math.PI / 2);
    geo.translate(len / 2, 0, 0);
    const fire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffa040, fog: false }));
    fire.position.set(ax, R - 0.36, az);
    fire.rotation.y = yaw;
    fire.scale.x = 0.0001;
    fire.visible = false;
    kit.group.add(fire);
    return { a, b, fire, k: 0 };
  });
  // a fonte, no meio do pátio (seca), com a lei numa estela
  const [fx, fdz] = dmCell(4);
  const fz = Z0 + fdz;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.55, 14), kit.slab);
  basin.position.set(fx, 0.275, fz);
  kit.add(basin);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1.15, 14), lambert(null, 0x1c1a22));
  inner.rotation.x = -Math.PI / 2;
  inner.position.set(fx, 0.56, fz);
  kit.group.add(inner);
  kit.box(0.5, 1.6, 0.5, kit.stone, fx, 0.8, fz);
  kit.box(1.9, 1.0, 0.22, kit.slab, fx, 1.95, fz + 0.36);
  kit.inscribe({ words: ['n2', 'boato', 'igual', 'verdade', 'conf'], x: fx, y: 1.95, z: fz + 0.475, nx: 0, nz: 1, size: 0.22, age: 0.12, seed: 181, plaque: true });
  // (cenógrafo) a bacia é REDONDA também na colisão: cinco retângulos cruzados com as quinas no círculo, no lugar de um quadrado de 2,9 m. O
  // quadrado sobrava 1 m nas diagonais, justo onde ficam os dois fogaréus do lado: entre o poste e a quina invisível sobravam 63 cm, e o
  // jogador (60 cm) esbarrava no ar a mais de 1 m da pedra. Agora a passagem é a que se vê (~1 m na parte mais justa, junto ao pé do poste)
  const round = (r: number) => [9, 27, 45, 63, 81].map((a) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)]);
  // (o dado: nove retângulos, até o pé da bacia, que é mais largo; a borda redonda fica a menos de 1 cm deles: §124)
  for (const a of [5, 15, 25, 35, 45, 55, 65, 75, 85]) boxes.push(mkBox(fx - 1.47 * Math.cos((a * Math.PI) / 180), 0, fz - 1.47 * Math.sin((a * Math.PI) / 180), fx + 1.47 * Math.cos((a * Math.PI) / 180), 0.55, fz + 1.47 * Math.sin((a * Math.PI) / 180)));
  const basinRects: Rect[] = round(1.45).map(([hx, hz]) => [fx - hx, fz - hz, fx + hx, fz + hz, 0.55]);
  boxes.push(mkBox(fx - 0.95, 0, fz - 0.25, fx + 0.95, 2.45, fz + 0.47));
  kit.contact(fx, fz, 3.4);
  // ── os estandartes (boatos de pano) ──
  const BN = duro ? VT_BANNERS.map((b, k) => ({ ...b, words: claustroWords(DC.estandartes[k]) })) : vento ? VT_BANNERS : DM_BANNERS;
  const queimar = duro ? DC.queimar : 0; // o estandarte que a lei pede queimado (o único)
  const banners = BN.map((b, k) => {
    const [x, dz] = b.at;
    const rodTop = R - 0.45;
    // (no Claustro do Vento o bordado é grosso: o estandarte fica no alto e atrás das barras da gaiola, e o traço fino não se lia do pátio)
    // (§151) SOLTOS: pendem entre as colunas, sem parede atrás, e balançam para os dois lados; no Claustro, dentro da gaiola (até 15 cm do prumo,
    // longe das barras), com o vento dele
    return makeCloth(kit, ctx, { x: x + b.n[0] * 0.08, y: rodTop - 0.55, z: Z0 + dz + b.n[1] * 0.08, nx: b.n[0], nz: b.n[1], words: b.words, size: 0.34, color: ['#8a3040', '#5a4280', '#8a5a2a', '#3a6a4a', '#7a3a6a'][k], tall: 0.25, key: `dm${k}`, secs: 2.2, thick: vento ? 3 : undefined, free: vento ? 0.15 : 0.6, wind: 0.45 });
  });
  const wind = vento ? buildWind(api, BN, banners, fx, fz) : null;
  // (§163.1) com ?duro=1, o PEQUENO sem número fica sobre a base redonda (baseSemNome)
  const semNome: Rect[] = duro ? DC.braseiros.filter((b) => !(b as { mark?: string }).mark).map((b) => baseSemNome(api, b.x, Z0 + b.dz, DURO_SCALE[b.tamanho])) : [];
  let restoreT = -1;
  // ── C6: tochas nas 8 colunas e na fonte (grade 3×3) + 3 iscas ──
  const torches: Torch[] = [];
  const cells: (number | null)[] = [];
  for (let i = 0; i < 9; i++) {
    const [cx, cdz] = dmCell(i);
    if (i === 4) torches.push(makeTorch(kit, ctx, fx, 2.6, fz - 0.26, 0, -1, 40, true));
    else torches.push(makeTorch(kit, ctx, cx, 2.3, Z0 + cdz + (cdz > 9 ? -0.5 : 0.5), 0, cdz > 9 ? -1 : 1));
    cells.push(i);
  }
  torches.push(makeTorch(kit, ctx, X0 + 0.1, 2.3, Z0 + 2.2, 1, 0), makeTorch(kit, ctx, X1 - 0.1, 2.3, Z0 + 16, -1, 0), makeTorch(kit, ctx, X1 - 0.1, 2.3, Z0 + 2.2, -1, 0));
  cells.push(null, null, null);
  const C = constellation(api, torches, cells, [0, 2, 6, 8], [fx + 2.2, fz + 2.0], [X0 + 0.02, 1.25, Z0 + 15.5, 1, 0], 'c6'); // (uma das 21 gemas: DESIGN.md §69)
  const litCell = (c: number) => torches[cells.indexOf(c)]?.lit ?? false;
  // luz das galerias (o pátio já tem o céu)
  for (const [x, z] of [[X0 + 0.1, Z0 + 6], [X0 + 0.1, Z0 + 12], [X1 - 0.1, Z0 + 6], [X1 - 0.1, Z0 + 12]] as [number, number][]) kit.torch(x, 3.0, z, x < 0 ? 1 : -1, 0, x + z, 0xffa860, 22);
  kit.light(0, H + 2, Z0 + 9, 0xc8d0e8, 30);
  return {
    update(dt, t) {
      C.update(dt, t);
      wind?.update(dt, t, api.solved());
      for (const f of frieze) {
        const on = litCell(f.a) && litCell(f.b);
        f.k = on ? Math.min(1, f.k + dt / 1.2) : Math.max(0, f.k - dt / 0.6);
        f.fire.visible = f.k > 0.001;
        f.fire.scale.x = Math.max(0.0001, f.k);
      }
      // os estandartes: o Fogo os queima; queimar um 2º faz a Casa pendurar todos de volta
      const solved = api.solved();
      banners.forEach((b) => b.update(dt, t, !vento && !solved && restoreT < 0)); // (no Claustro do Vento o dado não chega neles: só as fagulhas)
      const gone = banners.filter((b) => b.k > 0 || b.burning).length;
      // (com ?duro=1 não: «a Casa pendurou tudo de novo» respondia «você queimou demais», uma dica da L2; queimar é montar, a Casa só julga a ordem)
      if (!duro && gone >= 2 && restoreT < 0 && banners.every((b) => !b.burning)) {
        restoreT = 1.2;
        ctx.sfx('error');
        ctx.caption(T('A Casa pendurou tudo de novo', 'The House hung everything back up', 'La Casa volvió a colgarlo todo'), '', '#cfc6e8');
        wind?.douse(); // (e abafa os fogaréus: as fagulhas que ainda voavam queimariam os estandartes novos)
      }
      if (restoreT >= 0) {
        restoreT -= ctx.paused() ? 0 : dt;
        if (restoreT < 0) {
          banners.forEach((b) => b.restore());
          ctx.sfx('door');
        }
      }
      // os estandartes voltam quando o jogador sai da sala (como os panos)
      const lp = ctx.player.pos;
      if (!solved && banners.some((b) => b.k > 0) && (lp.z > 2.6 || lp.z < Z0 - 1.2)) banners.forEach((b) => b.restore());
    },
    // a ordem certa só vale se o ÚNICO estandarte queimado for «DOIS ANTES QUATRO» (com ?duro=1, o do JSON: «QUATRO ANTES PEQUENO»)
    accept: () => banners.every((b, k) => (k === queimar ? b.k >= 1 : b.k === 0 && !b.burning)),
    reset() {
      banners.forEach((b) => b.restore());
      restoreT = -1;
      wind?.reset();
      C.reset();
      for (const f of frieze) f.k = 0;
    },
    // (L3) a recusa: os estandartes voltam (queimar um é parte da tentativa) e os fogaréus se apagam
    recomecar() {
      banners.forEach((b) => b.restore());
      restoreT = -1;
      wind?.reset();
    },
    estado: () => ({ estandartes: banners.map((b) => b.k > 0 || b.burning) }),
    bonus: C.bonus,
    rects: () => [...C.rect(), ...basinRects, [fx - 1.0, fz - 0.3, fx + 1.0, fz + 0.5] as Rect, ...(wind?.rects ?? []), ...semNome],
    // (cenógrafo, §154) a NÉVOA DO AR do Claustro: a neblina que entra pela abertura se espalha pela sala. Densa no alto e perto da abertura,
    // um véu fino na altura do olho e uma camada rente ao chão; engrossa um pouco quando a onda chega. O que brilha atravessa (post.ts)
    haze: vento && !NEBLINA_OFF
      ? { box: [X0, 0, Z0, X1, H + 1, 2], dens: [HAZE.a, HAZE.b, HAZE.S, HAZE.c, HAZE.s2], H, lo: HAZE.lo, hi: HAZE.hi, k: () => 1 + 0.7 * (wind?.fogLevel() ?? 0) }
      : undefined,
    interactables: [C.niche.interactable],
  };
}
// o VENTO do claustro: o ciclo, o cata-vento, as gaiolas dos estandartes, os três fogaréus e as fagulhas
function buildWind(api: FireExtraApi, BN: typeof DM_BANNERS, banners: ReturnType<typeof makeCloth>[], fx: number, fz: number) {
  const { kit, ctx, Z0, boxes } = api;
  const R = DM.roof;
  const iron = lambert(null, 0x2a282e);
  const rects: Rect[] = [];
  // ── as gaiolas: barras de ferro em volta de cada estandarte, penduradas do telhado por quatro correntes (passa-se por baixo; o dado bate
  // nelas). Param abaixo dos frisos da constelação C6 (que correm na linha das colunas, a 3,85 m): o friso continua inteiro à vista ──
  const CAGE_Y = 2.35;
  const CAGE_TOP = R - 0.42;
  // (cenógrafo) as peças da gaiola são fixas: vão todas para uma malha só no kit.bake (eram ~40 desenhos por gaiola, 210 na sala)
  const cagePart = (m: THREE.Mesh) => {
    m.userData.merge = true;
    kit.group.add(m);
  };
  BN.forEach((b, k) => {
    const c = banners[k].center;
    const n = new THREE.Vector3(b.n[0], 0, b.n[1]);
    const right = new THREE.Vector3(n.z, 0, -n.x);
    const w = 1.95;
    const dep = 0.5;
    const hh = CAGE_TOP - CAGE_Y;
    const mid = c.clone().addScaledVector(n, 0.06);
    for (const side of [-1, 1]) {
      // barras a cada 28 cm (eram 15): o dado continua sem passar, e o bordado do estandarte aparece entre elas (com 14 barras por face, cada
      // símbolo ficava atrás de três)
      for (let a = -w / 2; a <= w / 2 + 1e-6; a += w / 7) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, hh, 0.04), iron);
        bar.position.copy(mid).addScaledVector(right, a).addScaledVector(n, (side * dep) / 2);
        bar.position.y = CAGE_Y + hh / 2;
        cagePart(bar);
      }
      for (const y of [CAGE_Y, CAGE_Y + hh * 0.5, CAGE_TOP]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.05, 0.05), iron);
        rail.position.copy(mid).addScaledVector(n, (side * dep) / 2);
        rail.position.y = y;
        rail.rotation.y = Math.atan2(right.x, right.z) - Math.PI / 2;
        cagePart(rail);
      }
    }
    for (const a of [-w / 2, w / 2]) {
      for (const y of [CAGE_Y, CAGE_TOP]) {
        const end = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, dep), iron);
        end.position.copy(mid).addScaledVector(right, a);
        end.position.y = y;
        end.rotation.y = Math.atan2(n.x, n.z);
        cagePart(end);
      }
      for (const side of [-1, 1]) {
        const chain = new THREE.Mesh(new THREE.BoxGeometry(0.02, R - CAGE_TOP, 0.02), iron);
        chain.position.copy(mid).addScaledVector(right, a * 0.9).addScaledVector(n, (side * dep) / 2);
        chain.position.y = (R + CAGE_TOP) / 2;
        cagePart(chain);
      }
    }
    const hx = Math.abs(right.x) * w / 2 + Math.abs(n.x) * dep / 2;
    const hz = Math.abs(right.z) * w / 2 + Math.abs(n.z) * dep / 2;
    boxes.push(mkBox(mid.x - hx, CAGE_Y - 0.03, mid.z - hz, mid.x + hx, R, mid.z + hz));
  });
  // ── o cata-vento, em cima da estela da fonte ──
  const vane = new THREE.Group();
  vane.position.set(fx, 2.45, fz + 0.36);
  kit.group.add(vane);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.7, 0.05), iron);
  pole.position.y = 0.35;
  vane.add(pole);
  // (cenógrafo) a seta em bronze velho, maior, com a cauda larga: contra o céu claro e contra a pedra escura ela se lê dos dois jeitos (em ferro
  // escuro sumia na parede do fundo); as quatro hastes fixas embaixo dão a régua (fundo, esquerda, frente, direita) para o olho comparar
  const bronze = lambert(null, 0x9a7a44);
  const arrow = new THREE.Group();
  arrow.position.y = 0.72;
  vane.add(arrow);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), bronze);
  arrow.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 4), bronze);
  head.rotation.x = Math.PI / 2;
  head.position.z = 0.62;
  arrow.add(head);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.3, 0.34), bronze);
  tail.position.z = -0.44;
  arrow.add(tail);
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.36), iron);
    arm.position.set(Math.sin(a) * 0.18, 0.5, Math.cos(a) * 0.18);
    arm.rotation.y = a;
    vane.add(arm);
  }
  // ── os fogaréus ──
  const fires = VT_FIRES.map(([x, dz, hw, len], k) => {
    const z = Z0 + dz;
    const big = k === 2;
    const ph = big ? 1.45 : 1.25;
    kit.box(0.12, ph, 0.12, iron, x, ph / 2, z);
    kit.box(0.34, 0.06, 0.34, iron, x, 0.03, z);
    const r = big ? 0.34 : 0.22;
    const hb = big ? 0.34 : 0.24;
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.6, hb, 8, 1, true), iron);
    basket.position.set(x, ph + 0.12, z);
    basket.userData.noCollide = true; // (o cesto é o alvo; a caixa do fogaréu vai até a metade dele, como no braseiro: §124)
    kit.add(basket, false);
    // (cenógrafo) um CESTO de fogo e não uma taça num poste: aro grosso na boca e garras de ferro que sobem dele (o fogaréu dos pátios). Fica
    // longe da cara das tochas da constelação (tocha de parede, nas colunas): nada aqui parece uma delas
    const rimY = ph + 0.12 + hb / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 4, 8), iron);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, rimY, z);
    rim.userData.merge = true;
    // (a boca do cesto, as garras e o carvão são o ALVO do Fogo: o dado tem de chegar a 45 cm do meio do cesto, e uma caixa na boca o seguraria
    // a 44 cm vindo de lado; quem segura o dado é o cesto até a metade, como no braseiro. DESIGN.md §124)
    rim.userData.noCollide = true;
    kit.group.add(rim);
    for (let q = 0; q < 6; q++) {
      const a = (q / 6) * Math.PI * 2 + 0.3;
      const claw = new THREE.Mesh(new THREE.BoxGeometry(0.03, big ? 0.2 : 0.15, 0.03), iron);
      claw.position.set(x + Math.cos(a) * (r + 0.02), rimY + (big ? 0.09 : 0.065), z + Math.sin(a) * (r + 0.02));
      claw.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); // (abertas para fora)
      claw.userData.merge = true;
      claw.userData.noCollide = true;
      kit.group.add(claw);
    }
    // o carvão: um monte (cone baixo), que de lado aparece na boca do cesto
    const coals = new THREE.Mesh(new THREE.ConeGeometry(r * 0.8, big ? 0.16 : 0.12, 8), new THREE.MeshBasicMaterial({ color: 0x2a1610 }));
    coals.position.set(x, rimY - (big ? 0.06 : 0.05), z);
    coals.userData.noCollide = true;
    kit.group.add(coals);
    // a brasa fraca que pulsa no carvão: a mesma dos soquetes das frases ("isto pode ser aceso")
    const ember = new THREE.Sprite(new THREE.SpriteMaterial({ map: emberTexture(), fog: false, transparent: true, depthWrite: false }));
    ember.position.set(x, rimY + 0.03, z);
    kit.group.add(ember);
    rects.push([x - 0.17, z - 0.17, x + 0.17, z + 0.17]); // (o poste e o pé barram o jogador, como barram o dado; antes ele atravessava o ferro)
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.scale.set(big ? 0.62 : 0.42, big ? 0.66 : 0.46, 1);
    flame.position.set(x, ph + (big ? 0.42 : 0.32), z);
    flame.visible = false;
    kit.group.add(flame);
    const light = kit.light(x, ph + 0.6, z, 0xff8a3a, 0);
    boxes.push(mkBox(x - r, 0, z - r, x + r, ph + 0.2, z + r));
    kit.contact(x, z, 0.9);
    return { x, z, hw, len, top: new THREE.Vector3(x, ph + 0.2, z), coals, flame, light, t: -1, big, ember };
  });
  // as fagulhas (pontos que voam a favor do vento)
  const NS = 90;
  const sp = new Float32Array(NS * 3);
  const sv = new Float32Array(NS * 3);
  const life = new Float32Array(NS);
  const sparkGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xffa040, size: 3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.95, depthWrite: false }));
  sparks.frustumCulled = false;
  kit.group.add(sparks);
  for (let i = 0; i < NS; i++) sp[i * 3 + 1] = -50;
  // (cenógrafo) FOLHAS SECAS que o vento arrasta pelo pátio: mostram para onde ele sopra o tempo todo, mesmo sem fogaréu aceso, e viram junto
  // quando ele vira. Poucas, baixas, só no pátio (o claustro é aberto: é daí que elas vêm), cor de folha seca (nunca a das fagulhas)
  const NL = 26;
  const lp = new Float32Array(NL * 3);
  const lby = new Float32Array(NL);
  const lph = new Float32Array(NL);
  const LX0 = -DM.gx + 0.5;
  const LX1 = DM.gx - 0.5;
  const LZ0 = Z0 + DM.gz[0] + 0.5;
  const LZ1 = Z0 + DM.gz[2] - 0.5;
  for (let i = 0; i < NL; i++) {
    lp[i * 3] = LX0 + Math.random() * (LX1 - LX0);
    lp[i * 3 + 2] = LZ0 + Math.random() * (LZ1 - LZ0);
    lby[i] = 0.12 + Math.random() * Math.random() * 1.5;
    lph[i] = Math.random() * 10;
  }
  const leafGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const leaves = new THREE.Points(leafGeo, new THREE.PointsMaterial({ color: 0x5e5644, size: 2, sizeAttenuation: false, depthWrite: false })); // (pardo apagado: nada de laranja, que é brasa)
  leaves.frustumCulled = false;
  kit.group.add(leaves);
  let lvx = 0;
  let lvz = -1;
  const blowLeaves = (dt: number, t: number, ux: number, uz: number) => {
    lvx += (ux - lvx) * Math.min(1, dt * 1.4);
    lvz += (uz - lvz) * Math.min(1, dt * 1.4);
    for (let i = 0; i < NL; i++) {
      const o = i * 3;
      const v = 1.2 + 0.8 * Math.sin(t * 0.9 + lph[i]); // (rajadas: cada folha no seu tempo)
      const wob = Math.sin(t * 2.3 + lph[i] * 2) * 0.3;
      lp[o] += (lvx * v - lvz * wob) * dt;
      lp[o + 2] += (lvz * v + lvx * wob) * dt;
      lp[o + 1] = lby[i] + 0.18 * Math.sin(t * 3.1 + lph[i]) * (0.4 + lby[i]);
      // saiu do pátio: volta pela beirada de onde o vento vem
      if (lp[o] < LX0 || lp[o] > LX1 || lp[o + 2] < LZ0 || lp[o + 2] > LZ1) {
        lp[o] = Math.abs(lvx) > 0.5 ? (lvx > 0 ? LX0 : LX1) : LX0 + Math.random() * (LX1 - LX0);
        lp[o + 2] = Math.abs(lvz) > 0.5 ? (lvz > 0 ? LZ0 : LZ1) : LZ0 + Math.random() * (LZ1 - LZ0);
      }
    }
    leafGeo.attributes.position.needsUpdate = true;
  };
  // (cenógrafo, §154) a NEBLINA QUE DESCE pela abertura, em ondas, com o MESMO vento das folhas (neblina.ts). Some perto do cata-vento e das
  // gaiolas, afina na altura dos frisos da C6 e nunca desce abaixo de ~3 m nem entra embaixo dos telhados das galerias
  const fog = descendingFog(kit, {
    X0: api.X0,
    X1: api.X1,
    Z0,
    Z1: 2,
    H: api.H,
    roof: R + 0.15,
    court: [-DM.gx, Z0 + DM.gz[0], DM.gx, Z0 + DM.gz[2]],
    // (§154: ela desce mais, até ~2,5 m no meio aberto do pátio; perto do que se lê ou se acerta some antes da altura do olho: a estela e o
    // cata-vento, as gaiolas, os braseiros e os fogaréus)
    clear: [
      [fx, fz + 0.36, 1.5, 3.6] as [number, number, number, number],
      ...banners.map((b) => [b.center.x, b.center.z, 1.1, 3.9] as [number, number, number, number]),
      ...api.braziers.map((b) => [b.x, b.z, 0.9, 2.9] as [number, number, number, number]),
      ...VT_FIRES.map(([x, dz]) => [x, Z0 + dz, 0.7, 2.9] as [number, number, number, number]),
    ],
    thin: ([[0, 2], [2, 6], [6, 8]] as [number, number][]).map(([a, b]) => [dmCell(a)[0], Z0 + dmCell(a)[1], dmCell(b)[0], Z0 + dmCell(b)[1], R - 0.3] as [number, number, number, number, number]),
  });
  let next = 0;
  let wt = 0; // o relógio do vento (para durante cenas e conversas)
  let vaneA = 0;
  const gate = shotGate(ctx.die);
  const dirAt = () => VT_DIRS[Math.floor(wt / VT_PHASE) % 4];
  // a Casa abafa os fogaréus (e as fagulhas no ar se apagam)
  const douse = () => {
    for (const f of fires) {
      f.t = -1;
      f.flame.visible = false;
      f.light.intensity = 0;
      (f.coals.material as THREE.MeshBasicMaterial).color.setHex(0x2a1610);
    }
    life.fill(0);
  };
  // a faixa: o estandarte k está a favor do vento do fogaréu f, dentro da largura e do comprimento (a mesma conta do verificador)
  const inBand = (f: (typeof fires)[number], k: number, [ux, uz]: [number, number]) => {
    const [bx, bdz] = BN[k].at;
    const ax = bx - f.x;
    const az = Z0 + bdz - f.z;
    const along = ax * ux + az * uz;
    const lat = Math.abs(ax * uz - az * ux);
    return along > 0 && along < f.len && lat < f.hw + 0.7 ? along : -1;
  };
  const SPARK_V = 3.2; // m/s: o estandarte a `along` metros pega fogo quando as fagulhas chegam (o verificador usa a mesma conta)
  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__vento = {
      state: () => ({ wt: +wt.toFixed(2), dir: Math.floor(wt / VT_PHASE) % 4, fires: fires.map((f) => +f.t.toFixed(2)), banners: banners.map((b) => +b.k.toFixed(2)), burning: banners.map((b) => b.burning) }),
      setWind: (s: number) => (wt = s),
      light: (k: number) => (fires[k].t = 0),
      spots: () => fires.map((f) => f.top.toArray()),
    };
  }
  return {
    update(dt: number, t: number, solved: boolean) {
      const paused = ctx.paused();
      if (!paused) wt = (wt + dt) % (4 * VT_PHASE);
      const [ux, uz] = dirAt();
      // o cata-vento aponta para onde o vento vai (vira depressa quando muda)
      const want = Math.atan2(ux, uz);
      let da = want - vaneA;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      vaneA += da * Math.min(1, dt * 6);
      arrow.rotation.y = vaneA + Math.sin(t * 7) * 0.04;
      if (!paused) blowLeaves(dt, t, ux, uz);
      fog.update(paused ? 0 : dt, lvx, lvz); // (§154) a neblina anda com o vento das folhas (o mesmo que vira os estandartes)
      // (§151) os estandartes balançam com o MESMO vento das folhas (viram junto com ele, devagar): pano só repete o que o cata-vento já diz
      for (const b of banners) b.sim.setWind(lvx, lvz, 0.8);
      // o dado de Fogo num cesto acende o fogaréu
      gate.tick();
      const d = ctx.die;
      if (!solved && d.face === 3 && (d.state === 'flying' || d.state === 'rest'))
        for (const [k, f] of fires.entries()) {
          if (f.t >= 0 || d.pos.distanceTo(f.top) > (f.big ? 0.55 : 0.45) || !gate.take()) continue;
          f.t = 0;
          ctx.sfx('ignite', `fogareu${k}`);
        }
      // aceso: as fagulhas voam com o vento por 4 s e põem fogo nos estandartes da faixa
      // a brasa fraca dos cestos apagados pulsa (some no aceso e com a sala resolvida)
      for (const f of fires) {
        f.ember.visible = f.t < 0 && !solved;
        const es = (f.big ? 0.2 : 0.15) + 0.06 * (0.5 + 0.5 * Math.sin(t * 3 + f.x));
        f.ember.scale.set(es, es, 1);
      }
      for (const f of fires) {
        if (f.t < 0) continue;
        if (!paused) f.t += dt;
        const on = f.t < VT_BURN;
        f.flame.visible = on;
        f.flame.material.map = kit.frame(t * 9 + f.x);
        f.light.intensity = on ? 34 : 0;
        (f.coals.material as THREE.MeshBasicMaterial).color.setHex(on ? 0xff7a2e : 0x2a1610);
        if (!on) {
          f.t = -1;
          f.flame.visible = false;
          ctx.sfx('burnout');
          continue;
        }
        if (!paused) {
          for (let e = 0; e < (f.big ? 5 : 3); e++) {
            const i = next++ % NS;
            const sp0 = SPARK_V * (0.8 + Math.random() * 0.4);
            sp[i * 3] = f.top.x + (Math.random() - 0.5) * 0.3;
            sp[i * 3 + 1] = f.top.y + 0.2;
            sp[i * 3 + 2] = f.top.z + (Math.random() - 0.5) * 0.3;
            const spread = (Math.random() - 0.5) * f.hw * 1.6;
            sv[i * 3] = ux * sp0 + uz * spread;
            sv[i * 3 + 1] = 0.9 + Math.random() * 0.9;
            sv[i * 3 + 2] = uz * sp0 - ux * spread;
            life[i] = f.len / sp0;
          }
          for (let k = 0; k < banners.length; k++)
            if (!banners[k].burning && banners[k].k === 0 && f.t * SPARK_V >= inBand(f, k, [ux, uz]) && inBand(f, k, [ux, uz]) > 0) {
              banners[k].ignite(true);
              ctx.sfx('spread');
            }
        }
      }
      for (let i = 0; i < NS; i++) {
        if (life[i] <= 0) {
          sp[i * 3 + 1] = -50;
          continue;
        }
        life[i] -= dt;
        sp[i * 3] += sv[i * 3] * dt;
        sp[i * 3 + 1] += sv[i * 3 + 1] * dt;
        sp[i * 3 + 2] += sv[i * 3 + 2] * dt;
        sv[i * 3 + 1] -= 0.6 * dt;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    },
    reset() {
      wt = 0;
      douse();
    },
    douse,
    rects,
    fogLevel: fog.level,
  };
}

export const FIRE_DIZEM: FireSpec = {
  name: 'Os Que Dizem o Mesmo',
  subtitle: T('Um pátio a céu aberto.', 'A courtyard open to the sky.', 'Un patio a cielo abierto.'),
  hx: DM.hx,
  z0: DM.z0,
  h: DM.h,
  sky: true,
  // o som do lugar (§60): o vento corre no pátio aberto e entra um pouco nas galerias cobertas; o céu aberto ecoa pouco
  ambience: {
    size: 0.45,
    wind: windNear([{ x: 0, z: DM.z0 + DM.gz[1], hx: DM.gx, hz: (DM.gz[2] - DM.gz[0]) / 2, r: 4.5, k: 0.75 }], 0.1),
  },
  braziers: [
    { x: -2.4, dz: 6.6, mark: 'n1' },
    { x: 2.5, dz: 6.4, mark: 'n2' },
    { x: -2.6, dz: 11.6, mark: 'n3', scale: 1.5 }, // GRANDE
    { x: 2.6, dz: 11.7, mark: 'n4' },
    { x: 0, dz: 12.4, mark: 'n5', scale: 0.6 }, // PEQUENO
  ],
  rule: { kind: 'order', seq: [0, 4, 1, 2, 3], hints: false, penalty: 12 }, // UM, CINCO, DOIS, TRÊS, QUATRO
  words: ['acender', 'todos', 'brasa', 'ordem', 'conf'],
  tablets: [
    { words: ['acender', 'n1', 'boato', 'conf'], wall: 'backR' },
    { words: ['pequeno', 'antes', 'n3', 'conf'], wall: 'left', dz: 6.5, seal: true, y: 2.0, size: 0.34 },
    { words: ['n1', 'antes', 'n5', 'conf'], wall: 'left', dz: 12.5, seal: true, y: 2.0, size: 0.34 },
    { words: ['n5', 'antes', 'n2', 'conf'], wall: 'right', dz: 9, seal: true, y: 2.0, size: 0.34 },
  ],
  pillars: [0, 1, 2, 3, 5, 6, 7, 8].map((i) => dmCell(i)),
  pillarH: DM.roof + 0.3, // as colunas seguram o telhado das galerias (antes atravessavam e subiam soltas até 6,5 m no céu aberto; §67)
  torches: 'few',
  fog: { color: '#1a1c26', near: 8, far: 34 },
  ambient: { color: 0x9aa0c8, intensity: 2.2 },
  extra: dizemExtra,
};
// a sala que está no jogo: o mesmo claustro, com o vento (Os Que Dizem o Mesmo, acima, fica na reserva)
export const FIRE_VENTO: FireSpec = {
  ...FIRE_DIZEM,
  name: 'O Claustro do Vento',
  subtitle: T('O céu, longe demais.', 'The sky, too far away.', 'El cielo, demasiado lejos.'), // (§164: a mesma da sala dura; a antiga ensinava o vento)
  // (UM e DOIS mais para o fundo: os fogaréus ficam a quase 2 m deles, e o dado que vai num cesto não acende um braseiro sem querer)
  braziers: FIRE_DIZEM.braziers.map((b, i) => (i === 0 ? { ...b, x: -2.6, dz: 5.7 } : i === 1 ? { ...b, x: 2.6, dz: 5.7 } : b)),
  extra: ventoExtra,
};
// ── (DESIGN.md §163) O CLAUSTRO DO VENTO com ?duro=1: seis braseiros (UM a CINCO, o TRÊS é o GRANDE, e um PEQUENO SEM NÚMERO), quatro confirmadas
// nas galerias, as frases novas nos estandartes (duro_cap1.json; tools/verify_duro_claustro.mjs). A lei não tem resposta com os cinco: dois boatos
// são provados pelas confirmadas e dois se negam (um só deles é verdade), e isso já são três verdades. Queima-se uma VERDADE, a do par que deixa
// uma ordem só: «QUATRO ANTES PEQUENO» (a gaiola do fundo à esquerda, a mesma do vento de sempre). Ordem: UM, DOIS, QUATRO, PEQUENO, CINCO, TRÊS ──
const DC = DURO_CAP1.claustro;
// (cenógrafo, §163.1) O BRASEIRO SEM NÚMERO: os que têm número levam o rótulo talhado na frente do pé; o que não tem fica sobre uma BASE REDONDA de
// pedra lavrada, em dois degraus baixos. Redonda não tem frente, e frente é onde se escreve o nome: é outro tipo de peça, acabada e cuidada, e não
// um pedestal que perdeu a placa. A base não sobe o braseiro (a cesta continua na altura de sempre; o pé do modelo afunda nela) e é baixa demais
// para segurar o jogador (11 cm); segura o dado. Nada de moldura vazia, sulco ou marca: o quadro vazio é linguagem do escuro (a cal) nestas salas.
function baseSemNome(api: FireExtraApi, x: number, z: number, s: number): Rect {
  const { kit, boxes } = api;
  const r1 = 0.3 * s + 0.32; // o degrau de baixo (o pé do modelo tem uns 0,3 m de raio por escala): ~1 m de largura no PEQUENO, lê-se a 5 m
  const r2 = 0.3 * s + 0.15;
  const lo = new THREE.Mesh(new THREE.CylinderGeometry(r1, r1 + 0.02, 0.06, 12), kit.slab);
  lo.position.set(x, 0.03, z);
  lo.rotation.y = Math.PI / 12;
  kit.add(lo);
  const hi = new THREE.Mesh(new THREE.CylinderGeometry(r2, r2 + 0.015, 0.05, 12), kit.slab);
  hi.position.set(x, 0.085, z);
  hi.rotation.y = Math.PI / 12;
  kit.add(hi);
  kit.contact(x, z, 2 * r1 + 0.5, 2 * r1 + 0.5);
  // (o dado: duas caixas cruzadas no degrau de baixo e uma no de cima; a borda redonda fica a poucos cm delas: §124)
  const q = r1 * 0.92;
  boxes.push(mkBox(x - q, 0, z - r1 * 0.38, x + q, 0.06, z + r1 * 0.38), mkBox(x - r1 * 0.38, 0, z - q, x + r1 * 0.38, 0.06, z + q));
  boxes.push(mkBox(x - r2 * 0.7, 0.06, z - r2 * 0.7, x + r2 * 0.7, 0.11, z + r2 * 0.7));
  return [x - r1, z - r1, x + r1, z + r1, 0.11];
}
const claustroWords = (s: { a: string; rel: string; b: string }) => [s.a, s.rel, s.b];
const claustroIdx = (e: string) => DC.braseiros.findIndex((b) => b.id === e || b.tamanho === e);
const DURO_SCALE: Record<string, number> = { medio: 1, grande: 1.5, pequeno: 0.6 };
export const FIRE_VENTO_DURO: FireSpec = {
  ...FIRE_VENTO,
  // (narrador, §163.2) a legenda própria da sala dura: «O vento leva o fogo.» ensina, antes de ele ver, como os estandartes queimam (uma dica de
  // mecânica, L2); aqui só o que se sente ao sair no pátio, a única sala sem teto. (§164: a publicada passou a ser a mesma)
  subtitle: T('O céu, longe demais.', 'The sky, too far away.', 'El cielo, demasiado lejos.'),
  braziers: DC.braseiros.map((b) => ({ x: b.x, dz: b.dz, mark: (b as { mark?: string }).mark, scale: DURO_SCALE[b.tamanho] })),
  rule: { kind: 'order', seq: DC.solucao.map(claustroIdx), hints: false },
  tablets: [FIRE_DIZEM.tablets![0], ...DC.confirmadas.map((c) => ({ words: [...claustroWords(c), 'conf'], wall: c.onde as 'left' | 'right', dz: c.dz, seal: true, y: 2.0, size: 0.34 }))],
  extra: ventoDuroExtra,
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// SALA 17 · A MEMÓRIA DA CASA (nível 9; tools/verify_lei.mjs; Ficha 10). Ensaio do Tribunal.
// Um salão redondo (o hub, anel de colunas) com os quatro braseiros e a porta; TRÊS ANEXOS em volta, cada um uma câmara curta com batente:
//  A (à esquerda, perto da entrada): «PEQUENO ANTES DOIS» CONFIRMADO.
//  B (à direita): os quatro boatos, gastos: «UM ANTES GRANDE» · «QUATRO DEPOIS TRÊS» · «GRANDE ANTES PEQUENO» · «TRÊS ANTES DOIS».
//  C (à esquerda, perto da porta): a lei «DOIS BOATO IGUAL VERDADE» e um QUADRO DE FRASE VAZIO com um SOQUETE FRIO embaixo (ensinado na R5):
//    acendê-lo traz o escuro (2,5 s) e, no quadro, em cal, «UM DEPOIS QUATRO» CONFIRMADO. Repetível.
// Porta: «ACENDER TODOS BRASEIRO ORDEM CONFIRMADO»; o glifo TODOS se enche conforme os braseiros acendem. Ordem: QUATRO, UM, TRÊS, DOIS.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const MEM = { hx: 9, z0: -16, h: 5.5 };
function memoriaExtra(api: FireExtraApi): FireExtra {
  const { kit, ctx, X0, X1, Z0, H, boxes, braziers, sign } = api;
  const rects: Rect[] = [];
  // ── os anexos: paredes de partição com um batente (a passagem) para o hub ──
  const AX = 5.2; // onde começam os anexos (|x|)
  const annex = (side: number, z0: number, z1: number, torchZ: number) => {
    const x = side * AX;
    const zm = (z0 + z1) / 2;
    // a parede de partição tem um vão de 1,8 m no meio
    for (const [za, zb] of [[z0, zm - 0.9], [zm + 0.9, z1]] as [number, number][]) {
      kit.box(0.4, H, zb - za, kit.brick([1, 1], 0.95, 61 + Math.round(za)), x, H / 2, (za + zb) / 2);
      boxes.push(mkBox(x - 0.2, 0, za, x + 0.2, H, zb));
      rects.push([x - 0.2, za, x + 0.2, zb]);
    }
    kit.box(0.5, 0.5, 1.8, kit.slab, x, 2.75, zm, false); // a verga
    kit.box(0.4, H - 3.0, 1.8, kit.stone, x, (H + 3.0) / 2, zm, false);
    boxes.push(mkBox(x - 0.25, 2.5, zm - 0.9, x + 0.25, H, zm + 0.9)); // (desde o pé da verga, que desce a 2,5 m: §124)
    // as paredes de fundo e frente do anexo (fecham a câmara)
    for (const z of [z0, z1]) {
      kit.box(Math.abs(X1) - AX, H, 0.4, kit.brick([1, 1], 0.95, 71 + Math.round(z)), side * (AX + (Math.abs(X1) - AX) / 2), H / 2, z);
      boxes.push(mkBox(Math.min(x, side * Math.abs(X1)), 0, z - 0.2, Math.max(x, side * Math.abs(X1)), H, z + 0.2));
      rects.push([Math.min(x, side * Math.abs(X1)), z - 0.2, Math.max(x, side * Math.abs(X1)), z + 0.2]);
    }
    kit.torch(side * (Math.abs(X1) - 0.1), 2.4, torchZ, -side, 0, z0 + side, 0xffa860, 26);
  };
  annex(-1, Z0 + 10.5, Z0 + 16.5, Z0 + 11.4); // A
  annex(1, Z0 + 4, Z0 + 14, Z0 + 9); // B
  annex(-1, Z0 + 1.2, Z0 + 9, Z0 + 5.0); // C
  // A: a confirmada
  kit.inscribe({ words: ['pequeno', 'antes', 'n2', 'conf'], x: X0 + 0.025, y: 2.0, z: Z0 + 13.5, nx: 1, nz: 0, size: 0.34, age: 0.12, seed: 191, plaque: true });
  // B: os quatro boatos, gastos
  [['n1', 'antes', 'grande', 'boato'], ['n4', 'depois', 'n3', 'boato'], ['grande', 'antes', 'pequeno', 'boato'], ['n3', 'antes', 'n2', 'boato']].forEach((w, k) =>
    kit.inscribe({ words: w, x: X1 - 0.025, y: 2.6 - (k % 2) * 0.9, z: Z0 + (k < 2 ? 6.6 : 11.4), nx: -1, nz: 0, size: 0.3, age: 0.6, seed: 193 + k * 2 }),
  );
  // C: a lei e o quadro vazio com o soquete frio
  kit.inscribe({ words: ['n2', 'boato', 'igual', 'verdade', 'conf'], x: X0 + 0.025, y: 2.7, z: Z0 + 3.4, nx: 1, nz: 0, size: 0.28, age: 0.12, seed: 201, plaque: true });
  const QZ = Z0 + 6.6;
  const QY = 2.0;
  kit.box(0.05, 0.62, 1.4, kit.slab, X0 + 0.025, QY, QZ, false);
  const frameTex = canvasTex(140, 62, (g) => {
    g.clearRect(0, 0, 140, 62);
    const groove = (x: number, y: number, w: number, h: number, t: number, col: string) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, t);
      g.fillRect(x, y + h - t, w, t);
      g.fillRect(x, y, t, h);
      g.fillRect(x + w - t, y, t, h);
    };
    groove(3, 3, 134, 56, 4, '#2a2430');
    groove(5, 5, 130, 52, 1, '#8a8478');
    groove(108, 18, 22, 26, 3, '#2a2430');
  });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.6), new THREE.MeshLambertMaterial({ map: frameTex, transparent: true, alphaTest: 0.05, depthWrite: false }));
  fm.position.set(X0 + 0.055, QY, QZ);
  fm.rotation.y = Math.PI / 2;
  kit.group.add(fm);
  const cal = makeCal(kit, ctx, { words: ['n1', 'depois', 'n4', 'conf'], x: X0 + 0.06, y: QY, z: QZ, nx: 1, nz: 0, size: 0.22, seed: 203 });
  const SY = 1.0;
  const sock = new THREE.Vector3(X0 + 0.32, SY + 0.12, QZ);
  kit.box(0.34, 0.12, 0.34, kit.stone, X0 + 0.2, SY - 0.06, QZ, false);
  // (o suporte de pedra é sólido; a tigela é o alvo do Fogo e fica de fora, como a cesta do braseiro: DESIGN.md §124)
  boxes.push(mkBox(X0, SY - 0.12, QZ - 0.17, X0 + 0.37, SY, QZ + 0.17));
  rects.push([X0, QZ - 0.2, X0 + 0.52, QZ + 0.2, SY + 0.13]);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.13, 10, 1, true), lambert(null, 0x6a5234));
  bowl.position.set(X0 + 0.32, SY + 0.065, QZ);
  bowl.userData.noCollide = true;
  kit.add(bowl, false);
  const bowlIn = new THREE.Mesh(new THREE.CircleGeometry(0.17, 10), new THREE.MeshBasicMaterial({ color: 0x1a1412 }));
  bowlIn.rotation.x = -Math.PI / 2;
  bowlIn.position.set(X0 + 0.32, SY + 0.11, QZ);
  bowlIn.userData.noCollide = true;
  kit.add(bowlIn, false);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  flame.scale.set(0.3, 0.26, 1);
  flame.position.set(X0 + 0.32, SY + 0.3, QZ);
  flame.visible = false;
  kit.group.add(flame);
  // ── o hub: um anel de colunas e um círculo talhado no chão ──
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.8, 32), new THREE.MeshLambertMaterial({ color: 0x4a4250, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.01, Z0 + 9);
  kit.group.add(ring);
  // TODOS na porta: enche conforme os braseiros acendem
  const todos = sign.panels.filter((p) => p.id === 'todos');
  let lit = 0;
  let busy = false;
  const gate = shotGate(ctx.die);
  void H;
  return {
    update(dt, t) {
      gate.tick();
      cal.update();
      // o soquete frio: acender traz o escuro e a frase em cal no quadro
      if (!busy && ctx.die.face === 3 && (ctx.die.state === 'flying' || ctx.die.state === 'rest') && ctx.die.pos.distanceTo(sock) < 0.45 && gate.take()) {
        busy = true;
        lit = 0.001;
        flame.visible = true;
        ctx.sfx('ignite', 'memoria');
        ctx.blackout(2.5);
      }
      if (lit > 0) {
        lit += dt;
        flame.material.map = kit.frame(t * 8);
        if (lit > 1.5 && ctx.dark() < 0.02) {
          lit = 0;
          flame.visible = false;
          busy = false;
        }
      }
      const n = braziers.filter((b) => b.lit).length;
      for (const p of todos) p.fire = (p.fire ?? 0) + ((api.solved() ? 1 : n / 4) - (p.fire ?? 0)) * Math.min(1, dt * 5);
    },
    reset() {
      lit = 0;
      flame.visible = false;
      busy = false;
    },
    rects: () => rects,
  };
}
export const FIRE_MEMORIA: FireSpec = {
  name: 'A Memória da Casa',
  subtitle: T('Três câmaras em volta.', 'Three chambers around.', 'Tres cámaras alrededor.'),
  hx: MEM.hx,
  z0: MEM.z0,
  h: MEM.h,
  braziers: [
    { x: -2.4, dz: 7.2, mark: 'n1' },
    { x: 2.4, dz: 7.4, mark: 'n2' },
    { x: -1.8, dz: 11.2, mark: 'n3', scale: 1.5 }, // GRANDE
    { x: 2.0, dz: 10.9, mark: 'n4', scale: 0.6 }, // PEQUENO
  ],
  rule: { kind: 'order', seq: [3, 0, 2, 1], hints: false, penalty: 12 }, // QUATRO, UM, TRÊS, DOIS
  words: ['acender', 'todos', 'brasa', 'ordem', 'conf'],
  pillars: [[-3.7, 5.3], [3.7, 5.3], [-3.7, 12.7], [3.7, 12.7]],
  torches: 'few',
  fog: { color: '#0a0a11', near: 6, far: 26 },
  ambient: { color: 0x7a78b8, intensity: 1.9 },
  extra: memoriaExtra,
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// (DESIGN.md §163) A MEMÓRIA DA CASA com ?duro=1 (duro_cap1.json; tools/verify_duro_memoria.mjs). A mesma sala (o salão, os três anexos, o quadro
// vazio e o soquete frio da Antecâmara), com SETE braseiros em roda: UM a CINCO com o número no pedestal, um GRANDE e um PEQUENO sem número (o
// tamanho é o nome). A IDEIA: o soquete traz o escuro, e no escuro o quadro mostra, em cal, A MEMÓRIA DO ÚLTIMO FOGO: a frase do último braseiro
// aceso (ele é o sujeito; a marca é a dela, CONFIRMADO ou BOATO). Sem braseiro aceso, o quadro fica vazio. As memórias com BOATO entram na conta da
// lei. A 7ª ignição pede o julgamento: a memória do último só se lê numa tentativa em que ele é aceso antes. Nada pisca, nada explica (L2).
// A: «TRÊS ANTES DOIS» CONFIRMADO · B: «DOIS ANTES GRANDE» e «GRANDE ANTES UM» (boatos) · C: a lei «DOIS BOATO IGUAL VERDADE» e o quadro.
// Ordem: QUATRO, PEQUENO, GRANDE, TRÊS, CINCO, DOIS, UM.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const MD = DURO_CAP1.memoria;
type Frase = { a: string; rel: string; b: string; marca?: string };
const MEM_RING = { r: 2.5, dz: 9 }; // a roda dos sete, no meio do salão (dentro do círculo talhado)
function memoriaDuroExtra(api: FireExtraApi): FireExtra {
  const { kit, ctx, X0, X1, Z0, H, boxes, braziers, sign } = api;
  const rects: Rect[] = [];
  // ── os anexos (os mesmos da Memória de sempre) ──
  const AX = 5.2;
  const annex = (side: number, z0: number, z1: number, torchZ: number | null) => {
    const x = side * AX;
    const zm = (z0 + z1) / 2;
    for (const [za, zb] of [[z0, zm - 0.9], [zm + 0.9, z1]] as [number, number][]) {
      kit.box(0.4, H, zb - za, kit.brick([1, 1], 0.95, 61 + Math.round(za)), x, H / 2, (za + zb) / 2);
      boxes.push(mkBox(x - 0.2, 0, za, x + 0.2, H, zb));
      rects.push([x - 0.2, za, x + 0.2, zb]);
    }
    kit.box(0.5, 0.5, 1.8, kit.slab, x, 2.75, zm, false);
    kit.box(0.4, H - 3.0, 1.8, kit.stone, x, (H + 3.0) / 2, zm, false);
    boxes.push(mkBox(x - 0.25, 2.5, zm - 0.9, x + 0.25, H, zm + 0.9));
    for (const z of [z0, z1]) {
      kit.box(Math.abs(X1) - AX, H, 0.4, kit.brick([1, 1], 0.95, 71 + Math.round(z)), side * (AX + (Math.abs(X1) - AX) / 2), H / 2, z);
      boxes.push(mkBox(Math.min(x, side * Math.abs(X1)), 0, z - 0.2, Math.max(x, side * Math.abs(X1)), H, z + 0.2));
      rects.push([Math.min(x, side * Math.abs(X1)), z - 0.2, Math.max(x, side * Math.abs(X1)), z + 0.2]);
    }
    if (torchZ !== null) kit.torch(side * (Math.abs(X1) - 0.1), 2.4, torchZ, -side, 0, z0 + side, 0xffa860, 26);
  };
  annex(-1, Z0 + 10.5, Z0 + 16.5, Z0 + 11.4); // A
  annex(1, Z0 + 4, Z0 + 14, Z0 + 9); // B
  // (cenógrafo, §163.1) a tocha do anexo C não fica na parede do quadro: o `clearTorches` a empurrava para cima dele (a cal não conta como
  // escrita para ele), e a chama ficava acesa a meio metro da memória no escuro. Ela vai para a parede do fundo do anexo, de frente para a
  // entrada dele: ilumina a lei (a 2,5 m) e o quadro de lado, e fica fora da vista de quem lê o quadro.
  annex(-1, Z0 + 1.2, Z0 + 9, null); // C
  kit.torch(X0 + 2.1, 2.4, Z0 + 1.2 + 0.3, 0, 1, 7, 0xffa860, 26);
  const w = (s: Frase, mark: string) => [s.a, s.rel, s.b, mark];
  // A: a confirmada · B: os dois boatos, gastos · C: a lei
  MD.confirmadas.forEach((c, k) => kit.inscribe({ words: w(c, 'conf'), x: X0 + 0.025, y: 2.0, z: Z0 + 13.5 + k * 1.2, nx: 1, nz: 0, size: 0.34, age: 0.12, seed: 591 + k, plaque: true }));
  MD.boatos.forEach((b, k) => kit.inscribe({ words: w(b, 'boato'), x: X1 - 0.025, y: 2.3 - k * 0.9, z: Z0 + (k ? 11.4 : 6.6), nx: -1, nz: 0, size: 0.3, age: 0.6, seed: 593 + k * 2 }));
  kit.inscribe({ words: ['n2', 'boato', 'igual', 'verdade', 'conf'], x: X0 + 0.025, y: 2.7, z: Z0 + 3.4, nx: 1, nz: 0, size: 0.28, age: 0.12, seed: 201, plaque: true });
  // C: o quadro vazio e o soquete frio (os da Antecâmara)
  // (cenógrafo, §163.1) o quadro sob medida para as memórias (as sete têm quatro palavras de um símbolo: a mesma largura, 1,5 m) com o sulco da
  // marca embaixo da última palavra (o antigo, de 1,36 m, deixava a frase passar das bordas e a marca cair fora do sulco), e 20 cm mais alto: no
  // celular o dado da mão ocupa o canto de baixo à direita da tela, a partir do meio, e o quadro em cima do olhar fica fora dele. O soquete fica
  // onde estava (é o alvo do Fogo); a frase, o tamanho e o que se lê não mudam.
  const QZ = Z0 + 6.6;
  const QY = 2.2;
  // as SETE memórias, uma por braseiro, no mesmo quadro: só a do último fogo aparece no escuro
  const MEMS = MD.braseiros.map((b) => (MD.memorias as Record<string, Frase>)[b.id]);
  const cals = MEMS.map((m, k) => makeCal(kit, ctx, { words: w(m, m.marca ?? 'conf'), x: X0 + 0.06, y: QY, z: QZ, nx: 1, nz: 0, size: 0.22, seed: 611 + k * 3 }));
  calFrame(kit, cals.reduce((a, c) => (c.ins.panels.length > a.ins.panels.length ? c : a)), { x: X0, y: QY, z: QZ, nx: 1, nz: 0 });
  // (a cal não é escrita para o `clearTorches`: o lugar dela fica livre de chama de enfeite)
  kit.keepClear.push([new THREE.Vector3(X0 + 0.3, QY, QZ), 2.4]);
  const SY = 1.0;
  const sock = new THREE.Vector3(X0 + 0.32, SY + 0.12, QZ);
  kit.box(0.34, 0.12, 0.34, kit.stone, X0 + 0.2, SY - 0.06, QZ, false);
  boxes.push(mkBox(X0, SY - 0.12, QZ - 0.17, X0 + 0.37, SY, QZ + 0.17));
  rects.push([X0, QZ - 0.2, X0 + 0.52, QZ + 0.2, SY + 0.13]);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.13, 10, 1, true), lambert(null, 0x6a5234));
  bowl.position.set(X0 + 0.32, SY + 0.065, QZ);
  bowl.userData.noCollide = true;
  kit.add(bowl, false);
  const bowlIn = new THREE.Mesh(new THREE.CircleGeometry(0.17, 10), new THREE.MeshBasicMaterial({ color: 0x1a1412 }));
  bowlIn.rotation.x = -Math.PI / 2;
  bowlIn.position.set(X0 + 0.32, SY + 0.11, QZ);
  bowlIn.userData.noCollide = true;
  kit.add(bowlIn, false);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  flame.scale.set(0.3, 0.26, 1);
  flame.position.set(X0 + 0.32, SY + 0.3, QZ);
  flame.visible = false;
  kit.group.add(flame);
  // o círculo talhado no chão do salão (a roda dos sete fica dentro dele)
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.8, 32), new THREE.MeshLambertMaterial({ color: 0x4a4250, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.01, Z0 + MEM_RING.dz);
  kit.group.add(ring);
  // (cenógrafo, §163.1) A RODA DOS SETE. O GRANDE e o PEQUENO sem número sobre a base redonda (a mesma do Claustro: «sem número» se lê igual nas
  // duas salas). E a luz de cima: um véu frio e baixo sobre a roda (a terceira camada; até aqui o salão só tinha o ambiente e as tochas quentes
  // dos anexos, e os sete eram vultos escuros no escuro). Ela dá forma ao tamanho (o puzzle pede distinguir o GRANDE e o PEQUENO de longe) e
  // aos números nos pés; quando os braseiros acendem, o quente deles manda. Sem fonte à vista e sem poça no chão: não é fogo, não promete nada.
  MD.braseiros.forEach((b) => {
    if ((b as { mark?: string }).mark) return;
    const a = memAng(b.ang);
    rects.push(baseSemNome(api, +(MEM_RING.r * Math.sin(a)).toFixed(2), Z0 + +(MEM_RING.dz - MEM_RING.r * Math.cos(a)).toFixed(2), DURO_SCALE[b.tamanho]));
  });
  kit.light(0, H - 1.5, Z0 + MEM_RING.dz + 0.4, 0xa8b0d8, 34);
  const todos = sign.panels.filter((p) => p.id === 'todos');
  // a memória: o último braseiro que pegou fogo (−1: nenhum) e a que o quadro mostra neste escuro (guardada quando o soquete pega)
  let ultimo = -1;
  let mostra = -1;
  let antes = braziers.map((b) => b.lit);
  let lit = 0;
  let busy = false;
  const gate = shotGate(ctx.die);
  const apaga = () => cals.forEach((c) => c.ins.panels.forEach((_, i) => c.ins.setReveal(i, 0)));
  apaga();
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__memoria = { state: () => ({ ultimo, mostra, busy }), sock: () => sock.toArray() };
  return {
    update(dt, t) {
      gate.tick();
      braziers.forEach((b, i) => {
        if (b.lit && !antes[i]) ultimo = i;
      });
      antes = braziers.map((b) => b.lit);
      if (!busy && ctx.die.face === 3 && (ctx.die.state === 'flying' || ctx.die.state === 'rest') && ctx.die.pos.distanceTo(sock) < 0.45 && gate.take()) {
        busy = true;
        lit = 0.001;
        mostra = ultimo;
        flame.visible = true;
        ctx.sfx('ignite', 'memoria');
        ctx.blackout(2.5);
      }
      // só a memória guardada aparece (a cal dela segue o escuro); as outras ficam lisas
      cals.forEach((c, k) => {
        if (k === mostra && busy) c.update();
        else c.ins.panels.forEach((_, i) => c.ins.setReveal(i, 0));
      });
      if (lit > 0) {
        lit += dt;
        flame.material.map = kit.frame(t * 8);
        if (lit > 1.5 && ctx.dark() < 0.02) {
          lit = 0;
          flame.visible = false;
          busy = false;
          mostra = -1;
        }
      }
      const n = braziers.filter((b) => b.lit).length;
      for (const p of todos) p.fire = (p.fire ?? 0) + ((api.solved() ? 1 : n / braziers.length) - (p.fire ?? 0)) * Math.min(1, dt * 5);
    },
    reset() {
      lit = 0;
      flame.visible = false;
      busy = false;
      ultimo = -1;
      mostra = -1;
      antes = braziers.map(() => false);
      apaga();
    },
    // (L3) a recusa: os braseiros apagam (o construtor) e a memória vai junto
    recomecar() {
      lit = 0;
      flame.visible = false;
      busy = false;
      ultimo = -1;
      mostra = -1;
      antes = braziers.map(() => false);
      apaga();
    },
    estado: () => ({ ultimo }),
    rects: () => rects,
  };
}
const memAng = (k: number) => (k * 2 * Math.PI) / MD.braseiros.length;
export const FIRE_MEMORIA_DURO: FireSpec = {
  ...FIRE_MEMORIA,
  // (narrador, §163.2) a legenda própria da sala dura: o meio do salão agora é a roda dos sete, e a frase devolve a 1ª legenda do jogo («Uma
  // porta. Um braseiro frio.»); nada do quadro, do soquete nem da memória (L2)
  subtitle: T('Sete braseiros frios.', 'Seven cold braziers.', 'Siete braseros fríos.'),
  braziers: MD.braseiros.map((b) => ({ x: +(MEM_RING.r * Math.sin(memAng(b.ang))).toFixed(2), dz: +(MEM_RING.dz - MEM_RING.r * Math.cos(memAng(b.ang))).toFixed(2), mark: (b as { mark?: string }).mark, scale: DURO_SCALE[b.tamanho] })),
  rule: { kind: 'order', seq: MD.solucao.map((e) => MD.braseiros.findIndex((b) => b.id === e)), hints: false },
  extra: memoriaDuroExtra,
};
