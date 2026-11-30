// O CORREDOR DE CARGA (DESIGN.md §126.1): o corredor de ligação do Poço de Carga até A Placa, uns 30 m em L, no capítulo 2, que passa POR BAIXO
// do Vestíbulo (a sala 2, onde tudo começou). Pedido do Pedro: no corredor comprido, coisas no meio, bem iluminado, coisas nas paredes que puxem o
// jogador adiante, e na 1ª passagem um mini evento: a Casa se mexe lá em cima.
// O LUGAR: por aqui a Casa arrastava a carga do poço até as salas de baixo. No chão, os TRILHOS de ferro sobre dormentes (com a curva na
// esquina; um carrinho descarrilou ali e ficou tombado no canto de fora); no teto, VIGAS DE FERRO sobre pilastras de pedra lavrada, a cada 3 m;
// das vigas pendem os LAMPIÕES (sempre o próximo à vista) e dois ganchos de carga; nas paredes, argolas com corrente frouxa, ganchos, os riscos da
// carga, um contrapeso velho encostado e outro partido, as contagens e os desenhos a giz dos condenados. Debaixo do Vestíbulo o teto foi ESCORADO
// (quadros de madeira) e pinga; mais adiante, uma GRADE no teto: um respiro que sobe até o chão do Vestíbulo, e a luz fria do poço dele entra
// pelas juntas das lajes lá em cima (não há buraco no chão do Vestíbulo: a luz passa pelas frestas entre as pedras). Musgo embaixo, onde a luz cai.
// O MINI EVENTO (uma vez, marco `corredor1`): debaixo do Vestíbulo, alguma coisa pesada é arrastada lá em cima (a sombra dela passa pelas juntas
// da grade e o facho some e volta), um baque, o chão treme um pouco (o passo fica mais lento, sem parar o jogador), o pó cai das juntas do teto e
// da grade, os lampiões e os ganchos balançam. Sem texto.
// Coordenadas: o cenário é montado no kit do corredor, no MUNDO; as luzes e as caixas do dado vão para a sala (o Poço de Carga), nas coordenadas
// dela (`toRoom`). Tudo parado num lote por material; os lampiões e os ganchos são malhas soltas (balançam).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Emitter, lambert, type Kit } from './kit';
import { Batch, catenary, chainGeometry, counterweight, pesoMats, ringBolt, seep, tideLine, wetPatch, type PesoMats } from './peso';
import { drip } from './arch';
import { fineDust, lightShaft } from './fx';
import { tallyTexture } from './textures';
import { chalkTexture, decalRes, type DrawKind } from './chalkdraw';
import type { CorridorDress, XZ } from './connector';
import type { Box, Ctx } from './types';

const RIB = 3.0; // as vigas de ferro, a cada 3 m
const GATE = 0.9; // o vão da grade do teto (quadrado)
const SHAFT = 1.05; // a altura do respiro acima do teto do corredor (o chão do Vestíbulo fica logo acima: nada passa dele)
const LAMP_I = 24; // a força dos lampiões
const COLD = 0xc4d4e8; // a luz do poço do Vestíbulo, que desce pelas juntas

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// a madeira das escoras e dos dormentes: velha, molhada, veio no comprido (u = o comprido da peça)
let woodT: THREE.CanvasTexture | null = null;
function timberTexture() {
  if (woodT) return woodT;
  const r = rng(441);
  woodT = canvasTex(
    64,
    16,
    (g) => {
      for (let y = 0; y < 16; y++) {
        const band = Math.sin(y * 1.7) * 0.5 + r() * 0.3;
        for (let x = 0; x < 64; x++) {
          const v = band + Math.sin(x * 0.21 + y) * 0.15 + r() * 0.25;
          // (puxada para o oliva, como a madeira do capítulo 2: o marrom-avermelhado caía no vermelho da paleta e a escora parecia pintada)
          g.fillStyle = v < 0.05 ? '#22221a' : v < 0.45 ? '#3a3a2c' : v < 0.8 ? '#46432f' : '#524c36';
          g.fillRect(x, y, 1, 1);
        }
      }
      // as rachas do veio
      for (let k = 0; k < 6; k++) {
        const y = Math.floor(r() * 16);
        const x0 = Math.floor(r() * 50);
        g.fillStyle = '#10100c';
        g.fillRect(x0, y, 6 + Math.floor(r() * 10), 1);
      }
    },
    true,
  );
  return woodT;
}
// os riscos da carga na parede (onde o fardo raspava): traços claros quase horizontais, gastos
let scrapeT: THREE.CanvasTexture | null = null;
function scrapeTexture() {
  if (scrapeT) return scrapeT;
  const r = rng(977);
  scrapeT = canvasTex(96, 16, (g) => {
    for (let k = 0; k < 11; k++) {
      let y = 2 + Math.floor(r() * 12);
      const x0 = Math.floor(r() * 30);
      const x1 = x0 + 30 + Math.floor(r() * 60);
      for (let x = x0; x < Math.min(96, x1); x++) {
        if (r() < 0.04) y += r() < 0.5 ? -1 : 1;
        if (r() < 0.18) continue; // (gasto: falhado)
        g.fillStyle = r() < 0.7 ? '#8a958e' : '#a8b0a8';
        g.fillRect(x, Math.max(0, Math.min(15, y)), 1, 1);
      }
    }
  });
  return scrapeT;
}
// as JUNTAS das lajes do chão do Vestíbulo, vistas de baixo: o fio de luz entre as pedras (o que a grade mostra). Branco: a cor vem do material
let jointT: THREE.CanvasTexture | null = null;
function jointTexture() {
  if (jointT) return jointT;
  const r = rng(613);
  jointT = canvasTex(48, 48, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 48, 48);
    const line = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      let jx = 0;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        if (r() < 0.2) jx = Math.max(-1, Math.min(1, jx + (r() < 0.5 ? -1 : 1)));
        const x = Math.round(x0 + (x1 - x0) * t + (y0 === y1 ? 0 : jx));
        const y = Math.round(y0 + (y1 - y0) * t + (y0 === y1 ? jx : 0));
        const k = 0.55 + r() * 0.45; // (a fresta é desigual: mais aberta aqui, quase fechada ali)
        g.fillStyle = `rgb(${Math.round(255 * k)},${Math.round(255 * k)},${Math.round(255 * k)})`;
        g.fillRect(x, y, w, w);
        if (r() < 0.3) g.fillRect(x + (y0 === y1 ? 0 : 1), y + (y0 === y1 ? 1 : 0), 1, 1);
      }
    };
    // duas juntas compridas (as lajes são grandes) e uma curta: um T torto
    line(2, 18, 46, 21, 3);
    line(27, 21, 25, 47, 2);
    line(14, 1, 16, 18, 2);
  });
  return jointT;
}
// a poça de luz no chão debaixo da grade: um quadrado frio e mole, com a sombra das barras
let gridPoolT: THREE.CanvasTexture | null = null;
function gridPoolTexture() {
  if (gridPoolT) return gridPoolT;
  gridPoolT = canvasTex(32, 32, (g) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const dx = Math.abs(x - 15.5) / 16;
        const dy = Math.abs(y - 15.5) / 16;
        let k = Math.max(0, 1 - Math.max(dx, dy) ** 3) * (1 - 0.55 * Math.hypot(dx, dy));
        if ((x + 2) % 6 === 0 || (y + 2) % 6 === 0) k *= 0.35; // (as barras)
        const v = Math.round(255 * k);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 1, 1);
      }
  });
  gridPoolT.magFilter = THREE.LinearFilter;
  gridPoolT.minFilter = THREE.LinearFilter;
  return gridPoolT;
}

// ── o caminho: onde fica cada coisa, pela distância andada desde a ponta do corredor da porta ────────────────────────────────────────────────
interface Path {
  L: number;
  turns: number[]; // a distância de cada curva
  at(s: number): { x: number; z: number; dx: number; dz: number; k: number; t: number; len: number };
}
function pathOf(pts: XZ[]): Path {
  const segs: { a: XZ; d: XZ; len: number; s0: number }[] = [];
  let acc = 0;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, az] = pts[k];
    const [bx, bz] = pts[k + 1];
    const len = Math.hypot(bx - ax, bz - az);
    segs.push({ a: pts[k], d: [Math.sign(bx - ax), Math.sign(bz - az)], len, s0: acc });
    acc += len;
  }
  return {
    L: acc,
    turns: segs.slice(1).map((g) => g.s0),
    at(s: number) {
      let k = segs.findIndex((g) => s < g.s0 + g.len);
      if (k < 0) k = segs.length - 1;
      const g = segs[k];
      const t = s - g.s0;
      return { x: g.a[0] + g.d[0] * t, z: g.a[1] + g.d[1] * t, dx: g.d[0], dz: g.d[1], k, t, len: g.len };
    },
  };
}

interface Lamp {
  pivot: THREE.Group;
  flame: THREE.Sprite;
  glow: THREE.Sprite;
  e: Emitter;
  ax: THREE.Vector3; // o eixo do balanço (atravessado no corredor: o lampião balança ao longo dele)
  amp: number;
  ph: number;
  t0: number; // quando levou o tranco (-1 = nunca)
  len: number; // o comprimento do pêndulo
}
interface Grain {
  x: number;
  y: number;
  z: number;
  vy: number;
  vx: number;
  vz: number;
  wait: number;
  life: number;
  max: number;
  floor: number;
  a: number;
  cold: boolean; // (no facho da grade: pega a luz fria)
}

// a SALA chama `cargoCorridor(ctx, sala)` ao se montar; o motor chama `dress` com o caminho; a sala chama `update` todo quadro
export function cargoCorridor(ctx: Ctx, room: { emitters: Emitter[]; boxes: Box[] }) {
  let live: null | {
    lamps: Lamp[];
    hooks: { pivot: THREE.Group; ax: THREE.Vector3; ph: number }[];
    kit: Kit;
    trigger: THREE.Vector3; // (local da sala)
    trigY: number; // (o chão, local da sala)
    joints: THREE.ShaderMaterial;
    beam: THREE.ShaderMaterial;
    pool: THREE.MeshBasicMaterial;
    gateLight: Emitter;
    dust: { pts: THREE.Points; grains: Grain[]; on: boolean };
    sources: { at: THREE.Vector3; n: number; spread: number; delay: number; cold: boolean; floor: number }[];
    toRoom: (v: THREE.Vector3) => THREE.Vector3;
    drips: ((t: number) => void)[];
  } = null;
  let ev: null | { t: number; fired: Set<string> } = null;
  const tmp = new THREE.Vector3();

  const dress = (pts: XZ[], y: number, toRoom: (v: THREE.Vector3) => THREE.Vector3): CorridorDress | undefined => {
    if (pts.length < 2) return undefined;
    const P = pathOf(pts);
    // A GRADE: no trecho mais comprido, entre duas vigas, a uns três quartos dele (no caminho do capítulo 2, logo ao lado do poço do Vestíbulo)
    const longK = (() => {
      let best = 0;
      for (let k = 0; k + 1 < pts.length; k++) if (Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]) > Math.hypot(pts[best + 1][0] - pts[best][0], pts[best + 1][1] - pts[best][1])) best = k;
      return best;
    })();
    const s0Long = longK === 0 ? 0 : P.turns[longK - 1];
    const lenLong = Math.hypot(pts[longK + 1][0] - pts[longK][0], pts[longK + 1][1] - pts[longK][1]);
    // as vigas de cada trecho (como os arcos do corredor genérico: a cada 3 m, centradas, longe das curvas)
    const ribs: number[] = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = k === 0 ? 0 : P.turns[k - 1];
      const len = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
      const sa = k > 0 ? 0.95 + 0.4 : 0.6;
      const sb = k + 2 < pts.length ? 0.95 + 0.4 : 0.6;
      const nr = Math.floor((len - sa - sb) / RIB);
      const t0 = sa + (len - sa - sb - nr * RIB) / 2 + RIB / 2;
      for (let i = 0; i < nr; i++) ribs.push(a + t0 + i * RIB);
    }
    const ribsLong = ribs.filter((s) => s > s0Long && s < s0Long + lenLong);
    // (a grade fica no vão entre duas vigas mais perto de 3/4 do trecho comprido)
    let gateS = -1;
    if (lenLong >= 9 && ribsLong.length >= 2) {
      const want = s0Long + lenLong * 0.72;
      for (let i = 0; i + 1 < ribsLong.length; i++) {
        const m = (ribsLong[i] + ribsLong[i + 1]) / 2;
        if (gateS < 0 || Math.abs(m - want) < Math.abs(gateS - want)) gateS = m;
      }
    }
    const G = gateS >= 0 ? P.at(gateS) : null;
    const holes: [number, number, number, number][] = G ? [[G.x - GATE / 2, G.z - GATE / 2, G.x + GATE / 2, G.z + GATE / 2]] : [];
    return {
      holes,
      plain: true,
      build({ kit, w, h, rects }) {
        void rects;
        const M: PesoMats = pesoMats(640, 'umida');
        const b = new Batch();
        const wood = lambert(timberTexture());
        // (nos postes o veio corre em pé: a mesma textura, girada)
        const woodUp = (() => {
          const t = timberTexture().clone();
          t.center.set(0.5, 0.5);
          t.rotation = Math.PI / 2;
          t.repeat.set(1, 0.25);
          t.needsUpdate = true;
          return lambert(t);
        })();
        const chainGeos: THREE.BufferGeometry[] = []; // (as correntes não têm UV: um desenho só, à parte do lote)
        const r = rng(2611);
        const hw = w / 2;
        const right = (dx: number, dz: number): XZ => [-dz, dx]; // (para quem anda em (dx, dz), o lado direito)
        // um ponto na parede: `sd` = +1 direita, -1 esquerda; devolve o ponto na face da parede e a normal para dentro
        const wallAt = (s: number, sd: number, inset = 0) => {
          const p = P.at(s);
          const [rx, rz] = right(p.dx, p.dz);
          return { x: p.x + rx * sd * (hw - inset), z: p.z + rz * sd * (hw - inset), nx: -rx * sd, nz: -rz * sd, p };
        };
        const yaw = (nx: number, nz: number) => Math.atan2(nx, nz);
        const solidBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) =>
          kit.solid(new THREE.Box3(new THREE.Vector3(Math.min(x0, x1), y0, Math.min(z0, z1)), new THREE.Vector3(Math.max(x0, x1), y1, Math.max(z0, z1))), { rect, floor: y });
        const nearTurn = (s: number, m: number) => P.turns.some((t) => Math.abs(s - t) < m) || s < 0.4 || s > P.L - 0.4;

        // ── 1. AS VIGAS DE FERRO sobre as pilastras de pedra lavrada (o ritmo) ──
        for (const s of ribs) {
          const p = P.at(s);
          const along = p.dx !== 0;
          for (const sd of [-1, 1]) {
            const q = wallAt(s, sd, 0.08);
            const sx = along ? 0.3 : 0.16;
            const sz = along ? 0.16 : 0.3;
            b.stone(sx, h, sz, M.dressed, q.x, y + h / 2, q.z);
            solidBox(q.x - sx / 2, y, q.z - sz / 2, q.x + sx / 2, y + h, q.z + sz / 2);
            // a mísula de pedra embaixo da ponta da viga
            const c = wallAt(s, sd, 0.2);
            b.stone(along ? 0.36 : 0.24, 0.14, along ? 0.24 : 0.36, M.dressed, c.x, y + h - 0.21, c.z);
            const c0 = wallAt(s - 0.19, sd, 0);
            const c1 = wallAt(s + 0.19, sd, 0.34);
            solidBox(c0.x, y + h - 0.3, c0.z, c1.x, y + h, c1.z, false);
          }
          // a viga: um perfil em I (as duas mesas e a alma), atravessada, encostada no teto
          const span = w;
          const add = (bw: number, bh: number, yy: number) => {
            const g = new THREE.Mesh(new THREE.BoxGeometry(along ? bw : span, bh, along ? span : bw), M.iron);
            g.position.set(p.x, yy, p.z);
            b.add(g);
          };
          add(0.16, 0.03, y + h - 0.015);
          add(0.05, 0.1, y + h - 0.08);
          add(0.16, 0.03, y + h - 0.145);
          // os rebites das chapas nas pontas (pegam a luz)
          for (const sd of [-1, 1]) {
            const q = wallAt(s, sd, 0.3);
            for (const o of [-0.05, 0.05]) {
              const rv = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.035), M.iron);
              rv.position.set(q.x + (along ? o : 0), y + h - 0.08, q.z + (along ? 0 : o));
              b.add(rv);
            }
          }
          solidBox(p.x - (along ? 0.08 : hw), y + h - 0.16, p.z - (along ? hw : 0.08), p.x + (along ? 0.08 : hw), y + h, p.z + (along ? hw : 0.08), false);
        }

        // ── 2. OS TRILHOS no chão: dois perfis de ferro sobre dormentes de madeira, com a curva na esquina (o carrinho saiu dela) ──
        const GAUGE = 0.35;
        const railGeos: THREE.BufferGeometry[] = [];
        const sleeperGeos: THREE.BufferGeometry[] = [];
        const railSeg = (ax: number, az: number, bx: number, bz: number) => {
          const len = Math.hypot(bx - ax, bz - az);
          if (len < 0.02) return;
          const g = new THREE.BoxGeometry(0.05, 0.045, len + 0.01).toNonIndexed();
          g.rotateY(Math.atan2(bx - ax, bz - az));
          g.translate((ax + bx) / 2, y + 0.0225, (az + bz) / 2);
          railGeos.push(g);
        };
        const sleeper = (x: number, z: number, ang: number) => {
          const g = new THREE.BoxGeometry(0.98, 0.035, 0.13).toNonIndexed();
          g.rotateY(ang);
          g.translate(x, y + 0.0175 - 0.012, z);
          sleeperGeos.push(g);
        };
        // (o trilho da esquerda falta num pedaço do trecho comprido: alguém o arrancou; a barra está jogada junto da parede, logo adiante)
        const gapS = G ? gateS + 2.0 : -99;
        for (let k = 0; k + 1 < pts.length; k++) {
          const a = k === 0 ? 0 : P.turns[k - 1];
          const len = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
          const sa = a + (k > 0 ? hw : 0.15);
          const sb = a + len - (k + 2 < pts.length ? hw : 0.3);
          for (const sd of [-1, 1]) {
            const cut = sd === -1 && gapS > sa && gapS < sb;
            const parts: [number, number][] = cut ? [[sa, gapS - 0.4], [gapS + 0.45, sb]] : [[sa, sb]];
            for (const [u, v] of parts) {
              const A = P.at(u);
              const B = P.at(Math.min(v, a + len - 1e-3));
              const [rx, rz] = right(A.dx, A.dz);
              railSeg(A.x + rx * sd * GAUGE, A.z + rz * sd * GAUGE, B.x + rx * sd * GAUGE, B.z + rz * sd * GAUGE);
            }
          }
          for (let s = sa + 0.2; s < sb; s += 0.72) {
            const A = P.at(s);
            sleeper(A.x, A.z, Math.atan2(A.dx, A.dz));
          }
        }
        // a curva: um quarto de volta em volta do canto de dentro, com raio de meia largura
        for (let k = 1; k + 1 < pts.length; k++) {
          const din: XZ = [Math.sign(pts[k][0] - pts[k - 1][0]), Math.sign(pts[k][1] - pts[k - 1][1])];
          const dout: XZ = [Math.sign(pts[k + 1][0] - pts[k][0]), Math.sign(pts[k + 1][1] - pts[k][1])];
          const [px, pz] = pts[k];
          // o canto de dentro: para trás de quem chega e para o lado de onde sai
          const cx = px - din[0] * hw + dout[0] * hw;
          const cz = pz - din[1] * hw + dout[1] * hw;
          const a0 = Math.atan2(pz - din[1] * hw - cz, px - din[0] * hw - cx);
          const a1 = Math.atan2(pz + dout[1] * hw - cz, px + dout[0] * hw - cx);
          let da = a1 - a0;
          if (da > Math.PI) da -= 2 * Math.PI;
          if (da < -Math.PI) da += 2 * Math.PI;
          for (const rr of [hw - GAUGE, hw + GAUGE]) {
            const N = 7;
            for (let i = 0; i < N; i++) {
              const u = a0 + (da * i) / N;
              const v = a0 + (da * (i + 1)) / N;
              railSeg(cx + Math.cos(u) * rr, cz + Math.sin(u) * rr, cx + Math.cos(v) * rr, cz + Math.sin(v) * rr);
            }
          }
          for (const f of [0.2, 0.5, 0.8]) {
            const u = a0 + da * f;
            sleeper(cx + Math.cos(u) * hw, cz + Math.sin(u) * hw, Math.atan2(-Math.sin(u), Math.cos(u)) + Math.PI / 2);
          }
          // O CARRINHO TOMBADO no canto de fora da curva (para a frente de quem chega e para o outro lado de onde sai)
          const ox = px + din[0] * (hw - 0.42) - dout[0] * (hw - 0.42);
          const oz = pz + din[1] * (hw - 0.42) - dout[1] * (hw - 0.42);
          const cart = new THREE.Group();
          const body = [
            [0.62, 0.04, 0.42, 0, 0.02, 0], // o fundo (deitado de lado: o fundo vira uma parede)
            [0.62, 0.36, 0.035, 0, 0.2, -0.19],
            [0.62, 0.36, 0.035, 0, 0.2, 0.19],
            [0.035, 0.36, 0.42, -0.3, 0.2, 0],
            [0.035, 0.36, 0.42, 0.3, 0.2, 0],
          ];
          for (const [bw, bh, bd, bx, by, bz] of body) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bh > 0.1 && bd > 0.1 ? wood : M.ironDark);
            m.position.set(bx, by, bz);
            cart.add(m);
          }
          // as cintas de ferro da caçamba e as rodas (que agora apontam para a parede)
          for (const bx of [-0.18, 0.18]) {
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.37, 0.44), M.iron);
            m.position.set(bx, 0.2, 0);
            cart.add(m);
          }
          for (const [wx, wz] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) {
            const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 10), M.ironDark);
            wh.rotation.x = Math.PI / 2;
            wh.position.set(wx, -0.04, wz);
            cart.add(wh);
          }
          // tombado: a boca da caçamba virada para o corredor, o fundo para a parede de fora, girado na diagonal do canto
          cart.rotation.set(Math.PI / 2, 0, 0);
          const holder = new THREE.Group();
          holder.add(cart);
          cart.position.y = 0.21;
          holder.position.set(ox, y + 0.02, oz);
          holder.rotation.y = Math.atan2(din[0] - dout[0], din[1] - dout[1]) + 0.35;
          holder.updateMatrixWorld(true);
          b.addGroup(holder);
          kit.contact(ox, oz, 0.95, 0.95, y);
          solidBox(ox - 0.42, y, oz - 0.42, ox + 0.42, y + 0.5, oz + 0.42);
          // a carga que caiu: pedras soltas espalhadas no canto
          for (let i = 0; i < 6; i++) {
            const sz = 0.05 + r() * 0.08;
            const g = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), M.dressed);
            g.position.set(ox - dout[0] * 0.1 + (r() - 0.5) * 0.7 - din[0] * (r() * 0.3), y + sz * 0.5, oz - dout[1] * 0.1 + (r() - 0.5) * 0.7 - din[1] * (r() * 0.3));
            g.rotation.set(r() * 3, r() * 3, r() * 3);
            b.add(g);
          }
        }
        if (railGeos.length) b.add(new THREE.Mesh(mergeGeometries(railGeos)!, M.iron));
        if (sleeperGeos.length) b.add(new THREE.Mesh(mergeGeometries(sleeperGeos)!, wood));
        // a barra do trilho arrancada, jogada junto da parede da esquerda
        if (G) {
          const q = wallAt(gapS + 0.05, -1, 0.2);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.85), M.iron);
          bar.position.set(q.x, y + 0.03, q.z);
          bar.rotation.y = Math.atan2(q.p.dx, q.p.dz) + 0.25;
          b.add(bar);
        }
        // o chão gasto no meio (onde se pisa entre os trilhos)
        kit.wear(pts, 0.8, y);

        // ── 3. OS LAMPIÕES: pendurados nas vigas, com o próximo sempre à vista (nunca debaixo da grade) ──
        const lampAt: number[] = [];
        for (const s of ribs) {
          if (G && Math.abs(s - gateS) < 3.2) continue;
          if (lampAt.length && s - lampAt[lampAt.length - 1] < 5.2) continue;
          lampAt.push(s);
        }
        // (o último trecho fica sem lampião se o fim do corredor estiver longe do último: a porta da sala seguinte tem a luz dela)
        const lamps: Lamp[] = [];
        // (a gaiola é escura e sem luz própria: a chama fica DENTRO dela, e a luz de verdade a 10 cm estourava o ferro em branco; de longe ela se
        // lê como a silhueta preta em volta do fogo. O vidro é o brilho quente somado)
        const lampMat = new THREE.MeshBasicMaterial({ color: 0x16181c });
        const glassMat = new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
        // um lampião pendurado em (x, top, z): a corrente curta, a gaiola, o vidro, a chama; balança em volta de `ax`
        const hang = (x: number, z: number, top: number, ax: THREE.Vector3, ph: number, soot: boolean) => {
          const len = 0.42;
          const pivot = new THREE.Group();
          pivot.position.set(x, top, z);
          const parts: THREE.BufferGeometry[] = [];
          const put = (g: THREE.BufferGeometry, px: number, py: number, pz: number) => {
            const gg = (g.index ? g.toNonIndexed() : g).translate(px, py, pz);
            gg.deleteAttribute('uv');
            parts.push(gg);
          };
          put(chainGeometry([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.16, 0)], 0.07, 0.012), 0, 0, 0);
          put(new THREE.TorusGeometry(0.035, 0.01, 4, 8), 0, -0.19, 0);
          put(new THREE.ConeGeometry(0.11, 0.07, 4).rotateY(Math.PI / 4), 0, -0.24, 0); // o chapéu
          put(new THREE.BoxGeometry(0.17, 0.02, 0.17), 0, -0.28, 0);
          for (const [cx, cz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) put(new THREE.BoxGeometry(0.018, 0.17, 0.018), cx, -0.375, cz);
          put(new THREE.BoxGeometry(0.17, 0.025, 0.17), 0, -0.46, 0); // a base
          const cage = new THREE.Mesh(mergeGeometries(parts)!, lampMat);
          cage.userData.noShadow = true; // (a luz está dentro dele)
          pivot.add(cage);
          const glass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.14), glassMat);
          glass.position.y = -0.37;
          glass.userData.noShadow = true;
          glass.userData.noCollide = true; // (o vidro fosco está dentro da gaiola, que é a que conta)
          pivot.add(glass);
          const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
          flame.scale.set(0.11, 0.095, 1);
          flame.position.set(0, -0.4, 0);
          pivot.add(flame);
          kit.group.add(pivot);
          const glow = kit.flameGlow(x, top - 0.38, z, 0.75);
          // a luz é da sala (o motor empresta as luzes de verdade); ela anda com a chama quando o lampião balança
          const e = new Emitter(toRoom(new THREE.Vector3(x, top - 0.4, z)), 0xffa048, LAMP_I);
          e.range = 8.5;
          e.shadow = true;
          room.emitters.push(e);
          lamps.push({ pivot, flame, glow, e, ax, amp: 0, ph, t0: -1, len });
          kit.lightPool(x, z, 1.5, y, 0xffa860);
          solidBox(x - 0.1, top - 0.48, z - 0.1, x + 0.1, top, z + 0.1, false);
          // a fuligem no teto, em cima do lampião (a fumaça sobe)
          if (soot) kit.decal(0.6, 0.6, 'p2soot', () => sootDiscTexture(), x, y + h - 0.004, z, Math.PI / 2, 0).userData.merge = true;
        };
        lampAt.forEach((s, i) => {
          const p = P.at(s);
          const [rx, rz] = right(p.dx, p.dz);
          hang(p.x, p.z, y + h - 0.15, new THREE.Vector3(rx, 0, rz), i * 1.7, true);
        });
        // e um em cada CURVA, num braço de ferro na parede de frente para quem chega (em cima do carrinho tombado): do começo do corredor, ele é o
        // ponto de luz que chama até a esquina
        for (let k = 1; k + 1 < pts.length; k++) {
          const din: XZ = [Math.sign(pts[k][0] - pts[k - 1][0]), Math.sign(pts[k][1] - pts[k - 1][1])];
          const dout: XZ = [Math.sign(pts[k + 1][0] - pts[k][0]), Math.sign(pts[k + 1][1] - pts[k][1])];
          const [px, pz] = pts[k];
          const top = y + 2.45;
          const lx = px + din[0] * (hw - 0.38) - dout[0] * 0.38;
          const lz = pz + din[1] * (hw - 0.38) - dout[1] * 0.38;
          const wx = px + din[0] * hw - dout[0] * 0.38;
          const wz = pz + din[1] * hw - dout[1] * 0.38;
          // o braço: a chapa na parede, a barra que sai dela e a mão-francesa por baixo
          const plate = new THREE.Mesh(new THREE.BoxGeometry(din[0] ? 0.04 : 0.16, 0.42, din[0] ? 0.16 : 0.04), M.iron);
          plate.position.set(wx - din[0] * 0.02, top - 0.12, wz - din[1] * 0.02);
          b.add(plate);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(din[0] ? 0.42 : 0.035, 0.035, din[0] ? 0.035 : 0.42), M.iron);
          arm.position.set((wx + lx) / 2, top + 0.02, (wz + lz) / 2);
          b.add(arm);
          const strut = new THREE.Mesh(new THREE.BoxGeometry(din[0] ? 0.36 : 0.03, 0.03, din[0] ? 0.03 : 0.36), M.ironDark);
          strut.position.set(wx - din[0] * 0.16, top - 0.12, wz - din[1] * 0.16);
          strut.rotation.set(din[1] ? -din[1] * 0.75 : 0, 0, din[0] ? din[0] * 0.75 : 0);
          b.add(strut);
          solidBox(Math.min(wx, lx) - 0.1, top - 0.35, Math.min(wz, lz) - 0.1, Math.max(wx, lx) + 0.1, top + 0.05, Math.max(wz, lz) + 0.1, false);
          hang(lx, lz, top, new THREE.Vector3(-din[1], 0, din[0]), 4.1 + k, false);
        }

        // ── 4. OS GANCHOS DE CARGA pendurados nas vigas (fora dos lampiões e da grade) ──
        const hooks: { pivot: THREE.Group; ax: THREE.Vector3; ph: number }[] = [];
        const hookAt = ribs.filter((s) => !lampAt.includes(s) && !(G && Math.abs(s - gateS) < 1.6));
        for (const s of [hookAt[0], hookAt[hookAt.length - 1]].filter((v, i, a) => v !== undefined && a.indexOf(v) === i)) {
          const p = P.at(s);
          const top = y + h - 0.15;
          const off = 0.32; // (fora do meio: não fica na frente do próximo lampião)
          const [rx, rz] = right(p.dx, p.dz);
          const pivot = new THREE.Group();
          pivot.position.set(p.x + rx * off, top, p.z + rz * off);
          const parts: THREE.BufferGeometry[] = [];
          const g1 = chainGeometry([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.3, 0)], 0.09, 0.016);
          parts.push(g1);
          // o gancho: o olhal, a haste e a curva (um C de três peças), virado para a frente; a ponta fica a ~1,95 m do chão (passa-se embaixo)
          const hook = [new THREE.TorusGeometry(0.03, 0.012, 4, 8).translate(0, -0.34, 0), new THREE.BoxGeometry(0.025, 0.12, 0.025).translate(0, -0.42, 0), new THREE.TorusGeometry(0.06, 0.016, 4, 10, Math.PI * 1.25).rotateZ(Math.PI * 0.95).translate(0.045, -0.48, 0)];
          for (const g of hook) {
            const gg = g.index ? g.toNonIndexed() : g;
            gg.deleteAttribute('uv');
            parts.push(gg);
          }
          const mesh = new THREE.Mesh(mergeGeometries(parts)!, M.iron);
          mesh.rotation.y = Math.atan2(p.dx, p.dz);
          pivot.add(mesh);
          kit.group.add(pivot);
          hooks.push({ pivot, ax: new THREE.Vector3(rx, 0, rz), ph: s });
          solidBox(pivot.position.x - 0.1, top - 0.57, pivot.position.z - 0.1, pivot.position.x + 0.1, top, pivot.position.z + 0.1, false);
        }

        // ── 5. AS PAREDES: o que puxa o olho adiante (uma coisa a cada poucos metros, alternando os lados, nunca duas de frente) ──
        const decal = (wd: number, ht: number, key: string, tex: () => THREE.Texture, s: number, sd: number, yy: number, flip = false) => {
          const q = wallAt(s, sd, 0.018);
          const m = kit.decal(wd, ht, key, tex, q.x, y + yy, q.z, 0, yaw(q.nx, q.nz), 0, flip);
          m.userData.merge = true;
          return m;
        };
        const chalk = (kind: DrawKind, s: number, sd: number, seed: number, flip = false) => decal(0.96, 0.72, `cc-${kind}-${seed}`, () => chalkTexture(kind, ...decalRes(0.96, 0.72, 105), seed), s, sd, 1.5, flip);
        const ok = (s: number) => s > 0.5 && s < P.L - 0.6 && !nearTurn(s, 1.3) && ribs.every((rr) => Math.abs(rr - s) > 0.45) && !(G && Math.abs(s - gateS) < 0.7);
        // (os pontos são por distância andada; na planta do capítulo 2 o trecho curto tem 7 m e o comprido 23,4 m)
        const L0 = P.turns[0] ?? P.L;
        // a argola com a corrente frouxa, logo na saída (a primeira coisa que se vê)
        // (o que sai da parede e fica na altura do corpo: uma faixa sólida rente a ela, `d` m para fora)
        const wallStrip = (s0: number, s1: number, sd: number, d: number, y0: number, y1: number) => {
          const a = wallAt(s0, sd, 0);
          const c = wallAt(s1, sd, d);
          solidBox(a.x, y + y0, a.z, c.x, y + y1, c.z);
        };
        const chainAlong = (s0: number, s1: number, sd: number, yy: number, sag: number) => {
          if (!ok(s0) || !ok(s1)) return;
          wallStrip(s0 - 0.14, s1 + 0.14, sd, 0.2, yy - sag - 0.2, yy + 0.25);
          const a = wallAt(s0, sd, 0.06);
          const c = wallAt(s1, sd, 0.06);
          ringBolt(b, M, a.x - a.nx * 0.04, y + yy, a.z - a.nz * 0.04, a.nx, a.nz);
          ringBolt(b, M, c.x - c.nx * 0.04, y + yy, c.z - c.nz * 0.04, c.nx, c.nz);
          chainGeos.push(chainGeometry(catenary(new THREE.Vector3(a.x, y + yy - 0.08, a.z), new THREE.Vector3(c.x, y + yy - 0.08, c.z), sag), 0.1, 0.018));
        };
        chainAlong(1.2, 2.4, -1, 1.55, 0.38);
        // os riscos da carga: no meio dos vãos entre as vigas, um lado e o outro, na altura do fardo
        ribs.forEach((a, i) => {
          const c = ribs[i + 1];
          if (c === undefined || c - a > RIB + 0.1 || nearTurn((a + c) / 2, 1.6)) return;
          decal(2.2, 0.4, 'cc-scrape', scrapeTexture, (a + c) / 2, i % 2 ? 1 : -1, 0.5 + r() * 0.3);
        });
        // a contagem de alguém, no trecho da saída
        if (ok(L0 - 2.0)) decal(1.3, 0.65, 'cc-tally', () => tallyTexture(31), L0 - 2.0, 1, 1.4);
        // o contrapeso velho encostado (sem número, sem marca: é a Casa, não é peso de puzzle), com o toco de corrente na orelha
        const weight = (s: number, sd: number, broken: boolean) => {
          if (!ok(s)) return;
          const q = wallAt(s, sd, broken ? 0.2 : 0.2);
          const cw = counterweight(M, broken ? 0.5 : 0.56, broken ? 0.42 : 0.74, 0.3);
          cw.position.set(q.x, y, q.z);
          cw.rotation.y = yaw(q.nx, q.nz) + (broken ? 0.12 : -0.05);
          if (!broken) cw.rotation.x = -0.05; // (escorado na parede)
          b.addGroup(cw);
          kit.contact(q.x, q.z, 0.9, 0.9, y);
          const [ax, az] = [q.x - q.nx * 0.2, q.z - q.nz * 0.2];
          const fx = q.x + q.nx * 0.3;
          const fz = q.z + q.nz * 0.3;
          const along = Math.abs(q.p.dx) > 0;
          const half = 0.32;
          solidBox(Math.min(ax, fx) - (along ? half : 0.02), y, Math.min(az, fz) - (along ? 0.02 : half), Math.max(ax, fx) + (along ? half : 0.02), y + (broken ? 0.62 : 0.95), Math.max(az, fz) + (along ? 0.02 : half));
          if (!broken) {
            // o toco de corrente que ainda pende da orelha, caído pela frente
            const top = new THREE.Vector3(q.x + q.nx * 0.02, y + 0.9, q.z + q.nz * 0.02);
            chainGeos.push(chainGeometry([top, top.clone().add(new THREE.Vector3(q.nx * 0.12, -0.25, q.nz * 0.12)), new THREE.Vector3(q.x + q.nx * 0.26, y + 0.03, q.z + q.nz * 0.26)], 0.1, 0.018));
          } else {
            // o pedaço que partiu, no chão, e as lascas
            const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), M.mono);
            chunk.position.set(q.x + q.nx * 0.42 + q.p.dx * 0.35, y + 0.1, q.z + q.nz * 0.42 + q.p.dz * 0.35);
            chunk.scale.set(1.2, 0.65, 0.9);
            chunk.rotation.set(0.3, 1.1, 0.2);
            b.add(chunk);
            solidBox(chunk.position.x - 0.2, y, chunk.position.z - 0.2, chunk.position.x + 0.2, y + 0.22, chunk.position.z + 0.2);
            for (let i = 0; i < 7; i++) {
              const sz = 0.03 + r() * 0.05;
              const g = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), M.mono);
              g.position.set(q.x + q.nx * (0.3 + r() * 0.4) + q.p.dx * (r() - 0.3) * 0.9, y + sz * 0.5, q.z + q.nz * (0.3 + r() * 0.4) + q.p.dz * (r() - 0.3) * 0.9);
              g.rotation.set(r() * 3, r() * 3, r() * 3);
              b.add(g);
            }
          }
        };
        // os ganchos de parede (três, numa régua de ferro), com um rolo de corda velha num deles
        const wallHooks = (s: number, sd: number) => {
          if (!ok(s)) return;
          const q = wallAt(s, sd, 0);
          const along = Math.abs(q.p.dx) > 0;
          wallStrip(s - 0.55, s + 0.55, sd, 0.22, 1.3, 1.85);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(along ? 1.0 : 0.04, 0.08, along ? 0.04 : 1.0), M.ironDark);
          bar.position.set(q.x + q.nx * 0.02, y + 1.75, q.z + q.nz * 0.02);
          b.add(bar);
          for (const o of [-0.35, 0, 0.35]) {
            const hk = new THREE.Mesh(new THREE.BoxGeometry(along ? 0.03 : 0.12, 0.03, along ? 0.12 : 0.03), M.iron);
            hk.position.set(q.x + q.nx * 0.08 + q.p.dx * o, y + 1.72, q.z + q.nz * 0.08 + q.p.dz * o);
            b.add(hk);
            const up = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.03), M.iron);
            up.position.set(q.x + q.nx * 0.13 + q.p.dx * o, y + 1.75, q.z + q.nz * 0.13 + q.p.dz * o);
            b.add(up);
          }
          // a corda: um rolo (toro achatado) pendurado no gancho do meio
          const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 5, 12), wood);
          coil.position.set(q.x + q.nx * 0.09, y + 1.55, q.z + q.nz * 0.09);
          coil.rotation.y = yaw(q.nx, q.nz);
          coil.scale.set(1, 1.25, 0.6);
          b.add(coil);
        };
        // AS ESCORAS: quadros de madeira onde o teto (o chão do Vestíbulo) cedeu; com a rachadura e a umidade entre eles
        const shore = (s: number) => {
          if (!ok(s)) return;
          const p = P.at(s);
          const along = p.dx !== 0;
          for (const sd of [-1, 1]) {
            const q = wallAt(s, sd, 0.09);
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, h - 0.27, 0.16), woodUp);
            post.position.set(q.x, y + (h - 0.27) / 2, q.z);
            post.rotation.y = sd * 0.03;
            b.add(post);
            solidBox(q.x - 0.09, y, q.z - 0.09, q.x + 0.09, y + h - 0.27, q.z + 0.09);
            // a cunha batida no pé
            const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.2), wood);
            wedge.position.set(q.x + q.nx * 0.12, y + 0.03, q.z + q.nz * 0.12);
            wedge.rotation.y = yaw(q.nx, q.nz);
            b.add(wedge);
          }
          // o chapéu atravessado, logo embaixo do teto, e as duas mãos-francesas
          const cap = new THREE.Mesh(new THREE.BoxGeometry(along ? 0.18 : w, 0.16, along ? w : 0.18), wood);
          cap.position.set(p.x, y + h - 0.19, p.z);
          b.add(cap);
          solidBox(p.x - (along ? 0.1 : hw), y + h - 0.27, p.z - (along ? hw : 0.1), p.x + (along ? 0.1 : hw), y + h, p.z + (along ? hw : 0.1), false);
          for (const sd of [-1, 1]) {
            const q = wallAt(s, sd, 0.32);
            const br = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), wood);
            br.position.set(q.x, y + h - 0.44, q.z);
            // (a mão-francesa sai do poste e sobe para o meio, no plano que atravessa o corredor)
            br.rotation.set(along ? Math.sign(q.nz) * 0.75 : 0, 0, along ? 0 : -Math.sign(q.nx) * 0.75);
            b.add(br);
            const qa = wallAt(s - 0.12, sd, 0);
            const qb = wallAt(s + 0.12, sd, 0.5);
            solidBox(qa.x, y + h - 0.7, qa.z, qb.x, y + h, qb.z, false);
          }
          kit.contact(p.x, p.z, w, 0.6, y);
        };
        // A sequência no trecho comprido: o gancho e o contrapeso; a 1ª escora; o desenho da figura; a corrente; a 2ª escora; A GRADE; o desenho
        // da luz do poço; o contrapeso partido; o desenho da porta (a saída está perto)
        // (os vãos entre as vigas do trecho comprido, antes da grade: debaixo do Vestíbulo)
        const pre = ribsLong.filter((s) => s < gateS);
        const bays = pre.slice(0, -1).map((s, i) => (s + pre[i + 1]) / 2);
        const shoreAt = bays.length >= 4 ? [bays[1], bays[3]] : bays.slice(-1);
        if (G) {
          shoreAt.forEach(shore);
          // 1º vão: o contrapeso velho de um lado, os ganchos de parede do outro
          if (bays[0] !== undefined) {
            weight(bays[0], 1, false);
            wallHooks(bays[0] + 0.1, -1);
          }
          // 3º vão: a figura a giz de quem passou (andando para a frente) e a corrente frouxa na outra parede
          if (bays[2] !== undefined) {
            chalk('figura', bays[2] - 0.2, -1, 61, false);
            chainAlong(bays[2] - 0.75, bays[2] + 0.8, 1, 1.7, 0.3);
          }
          chalk('poco', gateS + 0.8, 1, 77); // (a luz do poço, desenhada por alguém logo ao lado da grade)
          weight(gapS + 1.3, -1, true);
          chalk('porta', P.L - 1.4, 1, 23); // (a porta: a saída está perto)
          // A RACHADURA do teto entre as escoras (e o que pinga dela)
          for (const s of shoreAt) {
            const p = P.at(s + 0.85);
            const crack = kit.decal(0.5, 1.7, 'cc-crack', ceilCrackTexture, p.x, y + h - 0.004, p.z, Math.PI / 2, 0, Math.atan2(p.dx, p.dz) + 0.4);
            crack.userData.merge = true;
            const q = wallAt(s + 0.85, 1, 0.014);
            seep(kit, q.x, y + h, q.z, q.nx, q.nz, 1.9, 0.5).userData.merge = true;
          }
          // a umidade sobe nas paredes debaixo do Vestíbulo (a linha da água, dos dois lados)
          const ta = shoreAt[0] !== undefined ? shoreAt[0] - 1.4 : gateS - 5;
          for (const sd of [-1, 1]) {
            const A = wallAt(ta, sd, 0);
            const B = wallAt(gateS + 2.6, sd, 0);
            tideLine(kit, A.x, A.z, B.x, B.z, y, A.nx, A.nz, sd === 1 ? 0.62 : 0.48).userData.merge = true;
          }
        }

        // ── 6. A GRADE no teto: o respiro que sobe até o chão do Vestíbulo; a luz fria do poço dele passa pelas juntas das lajes ──
        let joints!: THREE.ShaderMaterial;
        let beamMat!: THREE.ShaderMaterial;
        let poolMat!: THREE.MeshBasicMaterial;
        let gateLight!: Emitter;
        const sources: { at: THREE.Vector3; n: number; spread: number; delay: number; cold: boolean; floor: number }[] = [];
        if (G) {
          const gx = G.x;
          const gz = G.z;
          const yTop = y + h + SHAFT;
          const T = 0.15;
          // o poço do respiro (pedra escorrida, por dentro)
          for (const [px, pz, sx, sz] of [[gx, gz - GATE / 2 - T / 2, GATE + 2 * T, T], [gx, gz + GATE / 2 + T / 2, GATE + 2 * T, T], [gx - GATE / 2 - T / 2, gz, T, GATE], [gx + GATE / 2 + T / 2, gz, T, GATE]] as const) b.stone(sx, SHAFT + 0.2, sz, M.wall, px, y + h + (SHAFT + 0.2) / 2 - 0.1, pz);
          // o fundo das lajes lá em cima (escuro) e as juntas acesas
          const slab = new THREE.Mesh(new THREE.PlaneGeometry(GATE + 0.02, GATE + 0.02), new THREE.MeshBasicMaterial({ color: 0x080b0c }));
          slab.rotation.x = Math.PI / 2;
          slab.position.set(gx, yTop, gz);
          slab.userData.noCollide = true; // (no teto do respiro, a 3,7 m do chão: nem o jogador nem o dado chegam lá)
          kit.group.add(slab);
          joints = new THREE.ShaderMaterial({
            uniforms: { uMap: { value: jointTexture() }, uColor: { value: new THREE.Color(COLD) }, uK: { value: 1 }, uSweep: { value: -1 } },
            vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            // (uSweep: a sombra do que é arrastado lá em cima, uma faixa que atravessa as juntas)
            fragmentShader: 'uniform sampler2D uMap; uniform vec3 uColor; uniform float uK; uniform float uSweep; varying vec2 vUv; void main(){ float j = texture2D(uMap, vUv).r; float sh = 1.0 - 0.95 * (1.0 - smoothstep(0.0, 0.18, abs(vUv.x - uSweep))); gl_FragColor = vec4(uColor * j * uK * sh * 2.4, 1.0); }',
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const jm = new THREE.Mesh(new THREE.PlaneGeometry(GATE, GATE), joints);
          jm.rotation.x = Math.PI / 2;
          jm.position.set(gx, yTop - 0.01, gz);
          jm.renderOrder = 3;
          jm.userData.noCollide = true;
          kit.group.add(jm);
          // a grade de ferro, na altura do teto: o aro e as barras
          for (const sd of [-1, 1]) {
            for (const [sx, sz, ox, oz] of [[GATE + 0.12, 0.06, 0, sd * (GATE / 2 + 0.03)], [0.06, GATE + 0.12, sd * (GATE / 2 + 0.03), 0]] as const) {
              const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.05, sz), M.iron);
              m.position.set(gx + ox, y + h - 0.025, gz + oz);
              b.add(m);
            }
          }
          for (let i = 1; i < 6; i++) {
            const o = -GATE / 2 + (GATE * i) / 6;
            const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, GATE), M.ironDark);
            m1.position.set(gx + o, y + h - 0.02, gz);
            b.add(m1);
            const m2 = new THREE.Mesh(new THREE.BoxGeometry(GATE, 0.025, 0.03), M.ironDark);
            m2.position.set(gx, y + h - 0.035, gz + o);
            b.add(m2);
          }
          solidBox(gx - GATE / 2 - 0.06, y + h - 0.05, gz - GATE / 2 - 0.06, gx + GATE / 2 + 0.06, y + h, gz + GATE / 2 + 0.06, false);
          // o facho que desce da grade (fraco e frio, um pouco inclinado: a luz vem do poço do Vestíbulo, de lado) e a poeira dentro dele
          const from = new THREE.Vector3(gx, yTop - 0.05, gz);
          const to = new THREE.Vector3(gx + 0.12, y + 0.02, gz + 0.1);
          beamMat = lightShaft(kit.group, from, to, 0.34, 0.52, COLD, 0.07).material as THREE.ShaderMaterial;
          fineDust(kit.group, new THREE.Vector3(gx, y + h - 0.1, gz), to, 0.3, 0.46, 140, 0xdce6f4);
          // a poça de luz com a sombra das barras, e o musgo em volta, onde a luz cai e a água pinga
          poolMat = new THREE.MeshBasicMaterial({ map: gridPoolTexture(), color: COLD, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, opacity: 0.34, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
          const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), poolMat);
          pool.rotation.x = -Math.PI / 2;
          pool.position.set(to.x, y + 0.03, to.z);
          pool.renderOrder = 4;
          kit.group.add(pool);
          const moss = kit.decal(1.7, 1.5, 'cc-mossfloor', () => mossFloorTexture(), to.x, y + 0.012, to.z, -Math.PI / 2, 0, 0.5);
          moss.userData.merge = true;
          wetPatch(kit, gx - 0.15, y, gz + 0.2, 0.55, 0.42, 7, 0.4);
          gateLight = new Emitter(toRoom(new THREE.Vector3(gx + 0.05, y + h - 0.35, gz)), 0x9fb6d8, 9);
          gateLight.range = 5;
          room.emitters.push(gateLight);
          // a fuligem não; o escorrido sim: das juntas, pelas paredes do respiro e por uma parede do corredor
          const q = wallAt(gateS - 0.3, -1, 0.014);
          seep(kit, q.x, y + h, q.z, q.nx, q.nz, 2.1, 0.55).userData.merge = true;
          sources.push({ at: new THREE.Vector3(gx, yTop - 0.02, gz), n: 70, spread: 0.32, delay: 0.05, cold: true, floor: y });
        }
        // os pingos: das rachaduras das escoras
        const drips: ((t: number) => void)[] = [];
        if (G) {
          for (const s of shoreAt.slice(0, 1).map((v) => v + 0.85)) {
            const p = P.at(s);
            const [rx, rz] = right(p.dx, p.dz);
            const dx = p.x - rx * 0.35;
            const dz = p.z - rz * 0.35;
            drips.push(drip(kit.group, dx, y + h - 0.02, dz, 2.9, y));
            wetPatch(kit, dx, y, dz, 0.42, 0.36, 3, 0.9);
          }
        }

        b.flush(kit, true);
        if (chainGeos.length) {
          const cm = new THREE.Mesh(mergeGeometries(chainGeos)!, M.iron);
          kit.add(cm);
        }

        // ── 7. O EVENTO: onde ele dispara e de onde cai o pó (no chão do Vestíbulo, no trecho comprido, uns 3,5 m antes da 1ª escora) ──
        let trig: XZ | null = null;
        if (G && shoreAt.length) {
          // (3 m antes da 2ª escora: dali se vê a grade a uns 6 m, o gancho logo à frente, e o lampião de trás balança a luz no chão)
          const sh = shoreAt[shoreAt.length - 1];
          const ts = Math.max(s0Long + 1.6, sh - 3.0);
          const T0 = P.at(ts);
          trig = [T0.x, T0.z];
          // o pó: das juntas do teto logo à frente de quem chega e do chapéu da escora
          for (const [d, n, sp] of [[1.3, 18, 0.35], [2.2, 22, 0.45], [3.6, 26, 0.5], [4.4, 20, 0.6]] as const) {
            const p = P.at(ts + d);
            const [rx, rz] = right(p.dx, p.dz);
            const side = d > 2 && d < 4 ? 0.35 : -0.3;
            sources.push({ at: new THREE.Vector3(p.x + rx * side, y + h - 0.05, p.z + rz * side), n, spread: sp, delay: 0.06 * d, cold: false, floor: y });
          }
          const p = P.at(sh);
          sources.push({ at: new THREE.Vector3(p.x, y + h - 0.28, p.z), n: 26, spread: 0.7, delay: 0.15, cold: false, floor: y });
        }
        // a poeira do evento: um desenho só (grãos de um pixel), escondida até o evento
        const NG = sources.reduce((n, q) => n + q.n, 0);
        const gpos = new Float32Array(Math.max(1, NG) * 3);
        const gcol = new Float32Array(Math.max(1, NG) * 3);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(gpos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(gcol, 3));
        const dpts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: true, blending: THREE.AdditiveBlending }));
        dpts.frustumCulled = false;
        dpts.visible = false;
        dpts.renderOrder = 6;
        kit.group.add(dpts);

        live = {
          lamps,
          hooks,
          kit,
          trigger: trig ? toRoom(new THREE.Vector3(trig[0], y, trig[1])) : new THREE.Vector3(1e6, 0, 1e6),
          trigY: toRoom(new THREE.Vector3(0, y, 0)).y,
          joints,
          beam: beamMat,
          pool: poolMat,
          gateLight,
          dust: { pts: dpts, grains: [], on: false },
          sources,
          toRoom,
          drips,
        };
        // as caixas do dado (o que o corredor deu a `kit.solid`) vão para a sala, nas coordenadas dela (o giro é em quartos de volta)
        for (const bx of kit.boxes) {
          const a = toRoom(bx.min.clone());
          const c = toRoom(bx.max.clone());
          room.boxes.push({ min: a.clone().min(c), max: a.max(c) });
        }
        if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__corredorCarga = { group: kit.group, rects, boxes: kit.boxes, pts, y, trigger: trig, gate: G ? [G.x, G.z] : null, lamps: lampAt.map((s) => [P.at(s).x, P.at(s).z]), fire: () => (ev = { t: 0, fired: new Set() }), dbg: () => ({ trig: live?.trigger.toArray(), trigY: live?.trigY, p: ctx.player.pos.toArray(), f: ctx.feetY(), paused: ctx.paused(), flag: ctx.flag('corredor1'), ev: ev && ev.t }) };
      },
    };
  };

  // o pó do evento: solta os grãos de cada fonte
  const release = () => {
    if (!live) return;
    const gs: Grain[] = [];
    for (const q of live.sources)
      for (let i = 0; i < q.n; i++)
        gs.push({
          x: q.at.x + (Math.random() - 0.5) * 2 * q.spread,
          y: q.at.y - Math.random() * 0.1,
          z: q.at.z + (Math.random() - 0.5) * 2 * q.spread,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -Math.random() * 0.4,
          vz: (Math.random() - 0.5) * 0.12,
          wait: q.delay + Math.random() * 0.7,
          life: 0,
          max: 1.6 + Math.random() * 1.4,
          floor: q.floor,
          a: 0.25 + Math.random() * 0.35,
          cold: q.cold,
        });
    live.dust.grains = gs;
    live.dust.on = true;
    live.dust.pts.visible = true;
  };
  const kick = (t: number) => {
    if (!live) return;
    for (const l of live.lamps) {
      l.amp = 0.3 + Math.random() * 0.08;
      l.t0 = t;
    }
  };
  let hookT0 = -1;

  const update = (dt: number, t: number) => {
    if (!live) return;
    const L = live;
    // A VIDA DE SEMPRE: as chamas dos lampiões, o balanço mínimo (a corrente de ar do corredor), os pingos
    for (const [i, l] of L.lamps.entries()) {
      const fl = 1 + 0.06 * Math.sin(t * 5.3 + l.ph) + 0.04 * Math.sin(t * 12.1 + l.ph * 2) + 0.025 * Math.sin(t * 21.7 + l.ph * 3);
      l.e.intensity = LAMP_I * fl;
      l.flame.material.map = L.kit.frame(t * 8 + i * 3 + l.ph);
      l.glow.material.opacity = 0.24 * fl;
      const age = l.t0 >= 0 ? t - l.t0 : 99;
      const big = age < 12 ? l.amp * Math.exp(-age / 3.2) * Math.sin(age * 4.6) : 0;
      const a = big + 0.018 * Math.sin(t * 0.9 + l.ph);
      l.pivot.quaternion.setFromAxisAngle(l.ax, a);
      // a chama e a luz andam com o lampião (a sombra dele balança na parede)
      tmp.set(0, -0.4, 0).applyQuaternion(l.pivot.quaternion).add(l.pivot.position);
      l.glow.position.copy(tmp).y += 0.02;
      l.e.pos.copy(L.toRoom(tmp));
    }
    if (hookT0 >= 0)
      for (const hk of L.hooks) {
        const age = t - hookT0;
        const a = age < 12 ? 0.22 * Math.exp(-age / 3.8) * Math.sin(age * 3.3 + hk.ph) : 0;
        hk.pivot.quaternion.setFromAxisAngle(hk.ax, a);
      }
    for (const d of L.drips) d(t);
    // O EVENTO, na 1ª passagem (ninguém o vê de novo: marco `corredor1`)
    if (!ev && !ctx.flag('corredor1') && !ctx.paused()) {
      const p = ctx.player.pos;
      if (Math.hypot(p.x - L.trigger.x, p.z - L.trigger.z) < 0.95 && Math.abs(ctx.feetY() - L.trigY) < 0.6) {
        ctx.milestone('corredor1');
        ev = { t: 0, fired: new Set() };
      }
    }
    if (ev) {
      const e = ev;
      e.t += dt;
      const once = (k: string, at: number, f: () => void) => {
        if (e.t >= at && !e.fired.has(k)) {
          e.fired.add(k);
          f();
        }
      };
      // alguma coisa pesada é arrastada lá em cima: a sombra dela atravessa as juntas da grade, e o facho some e volta
      once('drag', 0, () => ctx.sfx('heavyDrag'));
      const sw = (e.t - 0.2) / 2.2;
      if (L.joints) {
        L.joints.uniforms.uSweep.value = sw >= 0 && sw <= 1 ? -0.2 + sw * 1.4 : -1;
        const cover = sw >= 0 && sw <= 1 ? 1 - 0.75 * Math.sin(sw * Math.PI) : 1;
        L.beam.uniforms.uK.value = 0.07 * cover;
        L.pool.opacity = 0.34 * cover;
        L.gateLight.intensity = 9 * cover;
      }
      // o baque (o grave do 'liftStop' chega 0,82 s depois): o chão treme pouco, o passo fica mais lento, o pó cai, tudo balança
      once('thud', 1.55, () => ctx.sfx('liftStop'));
      once('shake', 2.37, () => {
        ctx.shake(0.75, 1.15, 0.45);
        ctx.dieReact('shake');
        release();
        kick(t);
        hookT0 = t;
      });
      if (e.t > 14) ev = null;
    }
    // o pó do evento caindo (só enquanto há grão no ar)
    const D = L.dust;
    if (D.on) {
      const pos = D.pts.geometry.attributes.position.array as Float32Array;
      const col = D.pts.geometry.attributes.color.array as Float32Array;
      let any = false;
      D.grains.forEach((g, i) => {
        const o = i * 3;
        g.wait -= dt;
        let a = 0;
        if (g.wait <= 0 && g.life < g.max && g.y > g.floor) {
          any = true;
          g.life += dt;
          const drag = Math.exp(-1.4 * dt);
          g.vx *= drag;
          g.vz *= drag;
          g.vy = g.vy * drag - 2.2 * dt;
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          g.z += g.vz * dt;
          const k = g.life / g.max;
          a = g.a * Math.min(1, k * 8) * (1 - k);
        } else if (g.wait > 0) any = true;
        pos[o] = g.x;
        pos[o + 1] = a > 0 ? g.y : -1e4;
        pos[o + 2] = g.z;
        // (no facho da grade o grão pega a luz fria; perto dos lampiões, o quente apagado)
        col[o] = a * (g.cold ? 0.78 : 0.72);
        col[o + 1] = a * (g.cold ? 0.86 : 0.64);
        col[o + 2] = a * (g.cold ? 0.98 : 0.52);
      });
      D.pts.geometry.attributes.position.needsUpdate = true;
      D.pts.geometry.attributes.color.needsUpdate = true;
      if (!any) {
        D.on = false;
        D.pts.visible = false;
      }
    }
  };
  return { dress, update };
}

// a fuligem redonda no teto, em cima de cada lampião
let sootDiscT: THREE.CanvasTexture | null = null;
function sootDiscTexture() {
  if (sootDiscT) return sootDiscT;
  const r = rng(51);
  sootDiscT = canvasTex(32, 32, (g) => {
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 32; x++) {
        const d = Math.hypot(x - 15.5, y - 15.5) / 16;
        if (r() > (1 - d) * 0.9 - 0.25) continue;
        g.fillStyle = d < 0.4 ? '#0a0806' : '#16120e';
        g.fillRect(x, y, 1, 1);
      }
  });
  return sootDiscT;
}
// a rachadura do teto (vista de baixo): funda, com galhos, e a crosta clara da água que passou por ela
let ceilCrackT: THREE.CanvasTexture | null = null;
function ceilCrackTexture() {
  if (ceilCrackT) return ceilCrackT;
  const r = rng(887);
  ceilCrackT = canvasTex(24, 80, (g) => {
    let x = 12;
    for (let y = 0; y < 80; y++) {
      if (r() < 0.35) x += r() < 0.5 ? -1 : 1;
      x = Math.max(3, Math.min(20, x));
      g.fillStyle = '#050606';
      g.fillRect(x, y, y > 10 && y < 66 ? 2 : 1, 1);
      if (r() < 0.45) {
        g.fillStyle = '#5c6862';
        g.fillRect(x + (r() < 0.5 ? -1 : 2), y, 1, 1);
      }
      if (r() < 0.06) {
        let bx = x;
        for (let k = 0; k < 5; k++) {
          bx += r() < 0.5 ? -1 : 1;
          g.fillStyle = '#070808';
          g.fillRect(bx, y + k, 1, 1);
        }
      }
    }
  });
  return ceilCrackT;
}
// o musgo no chão, onde a luz da grade cai: manchas de verde-escuro, mais densas no meio
let mossFloorT: THREE.CanvasTexture | null = null;
function mossFloorTexture() {
  if (mossFloorT) return mossFloorT;
  const r = rng(305);
  mossFloorT = canvasTex(40, 36, (g) => {
    for (let y = 0; y < 36; y++)
      for (let x = 0; x < 40; x++) {
        const d = Math.hypot((x - 19.5) / 20, (y - 17.5) / 18);
        const n = Math.sin(x * 0.7 + Math.sin(y * 0.5) * 2) * 0.25 + r() * 0.5;
        if (n + (1 - d) * 0.9 < 0.85) continue;
        g.fillStyle = r() < 0.5 ? '#1e3626' : r() < 0.8 ? '#2c4a34' : '#3a5a40';
        g.fillRect(x, y, 1, 1);
      }
  });
  return mossFloorT;
}
