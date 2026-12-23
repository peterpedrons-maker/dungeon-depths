// A TORRE (cenógrafo, 13/12; DESIGN.md §196): as peças de arte da sala 4 do capítulo 3, «Domingo» (rooms/c3domingo.ts), e o CORREDOR de 20 m que
// sai da porta dela até A Varanda, vestido por ela (o motor só deixa a sala da porta vestir o seu corredor: Room.dressCorridor, §126.1).
// Só imagem: nada aqui muda o que o jogador precisa ver, alcançar ou acertar.
//  - as texturas: o bronze com pátina dos sinos (verde-cinza escorrido da coroa, os frisos da boca), a madeira velha da viga e das traves, e a
//    pega de lã das cordas;
//  - o CORREDOR: da torre para a fenda. Começa obra (arcos de reforço de pedra lavrada, a régua com as cordas de sino sobressalentes e o badalo
//    velho encostado), passa pela lanterna de quem tocava, e acaba ROCHA: entre os últimos arcos o revestimento caiu e a rocha da fenda aparece nas
//    paredes e no teto, com as pedras dele no pé da parede, o úmido, e o frio azul do vão chegando antes da Varanda.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Emitter, type Kit } from '../kit';
import { chainGeometry } from '../peso';
import { mergeInto, rockSheet } from '../rocha';
import { c3Mats } from './c3kit';
import type { CorridorDress, XZ } from '../connector';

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

// O BRONZE DOS SINOS (u = a volta do sino, v = do alto à boca: `flipY` falso). A pátina verde-cinza escorre da coroa e dos ombros em fios; na
// boca, os dois frisos do bordo (o lugar onde o badalo bate, mais claro de tanto bater). `rachado`: o quinto, com a pátina grossa e o pó.
const bronzeT = new Map<string, THREE.CanvasTexture>();
export function bronzeTexture(rachado = false) {
  const key = rachado ? 'r' : 'b';
  const got = bronzeT.get(key);
  if (got) return got;
  const W = 48;
  const H = 32;
  const r = rng(rachado ? 7123 : 7121);
  const t = canvasTex(W, H, (g) => {
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const v = 0.5 + 0.25 * Math.sin(x * 0.9 + y * 0.3) + r() * 0.3;
        g.fillStyle = v < 0.45 ? '#6e5634' : v < 0.8 ? '#7c6340' : '#8d7350';
        g.fillRect(x, y, 1, 1);
      }
    // os fios de pátina, da coroa para baixo (mais no quinto, que ficou anos no chão úmido)
    const n = rachado ? 26 : 13;
    for (let k = 0; k < n; k++) {
      let x = Math.floor(r() * W);
      const len = 6 + Math.floor(r() * (rachado ? 24 : 16));
      for (let y = 0; y < len && y < H; y++) {
        if (r() < 0.15) x += r() < 0.5 ? -1 : 1;
        g.fillStyle = r() < 0.5 ? '#4f6660' : '#5a7068';
        g.fillRect(((x % W) + W) % W, y, 1, 1);
        if (y < 4) g.fillRect(((x + 1) % W + W) % W, y, 1, 1);
      }
    }
    // os frisos do bordo e a cinta da cintura
    for (const [y, c] of [[H - 4, '#9c8158'], [H - 6, '#5c4a2e'], [Math.floor(H * 0.42), '#5c4a2e']] as const) {
      g.fillStyle = c;
      g.fillRect(0, y, W, 1);
    }
    if (rachado) {
      // a racha: da boca para a cintura, torta
      let x = Math.floor(W * 0.3);
      g.fillStyle = '#0c0a08';
      for (let y = H - 1; y > H * 0.38; y--) {
        if (r() < 0.4) x += r() < 0.6 ? 1 : -1;
        g.fillRect(x, y, 1, 1);
        if (y > H - 6) g.fillRect(x + 1, y, 1, 1);
      }
    }
    if (rachado)
      for (let k = 0; k < 160; k++) {
        g.fillStyle = r() < 0.5 ? '#46464a' : '#3a3a3e';
        g.fillRect(Math.floor(r() * W), Math.floor(H * 0.3 + r() * H * 0.7), 1, 1);
      }
  });
  t.flipY = false;
  t.wrapS = THREE.RepeatWrapping;
  bronzeT.set(key, t);
  return t;
}

// A MADEIRA VELHA (u = o comprido da peça): veio comprido, rachas escuras. Fria, puxada para o cinza (no capítulo 3 tudo esfria)
let woodT: THREE.CanvasTexture | null = null;
export function timberTexture() {
  if (woodT) return woodT;
  const r = rng(4417);
  woodT = canvasTex(
    64,
    16,
    (g) => {
      for (let y = 0; y < 16; y++) {
        const band = Math.sin(y * 1.7) * 0.5 + r() * 0.3;
        for (let x = 0; x < 64; x++) {
          const v = band + Math.sin(x * 0.21 + y) * 0.15 + r() * 0.25;
          g.fillStyle = v < 0.05 ? '#1e1b18' : v < 0.45 ? '#3a3129' : v < 0.8 ? '#463a2f' : '#514436';
          g.fillRect(x, y, 1, 1);
        }
      }
      for (let k = 0; k < 7; k++) {
        const y = Math.floor(r() * 16);
        const x0 = Math.floor(r() * 50);
        g.fillStyle = '#0e0c0b';
        g.fillRect(x0, y, 6 + Math.floor(r() * 10), 1);
      }
    },
    true,
  );
  return woodT;
}
// a madeira em metros (as caixas têm UV de 1 a cada 2,4 m): os 64 px do veio em 1,2 m e os 16 px da largura em 0,3 m, a mesma densidade de
// pixel da pedra; o veio corre no comprido das caixas compridas em x (a viga, as traves)
export function timberMat() {
  const t = timberTexture().clone();
  t.repeat.set(2, 8);
  t.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map: t });
}

// O QUADRO DO TOQUE: tábuas largas deitadas (as juntas contínuas, o veio fino e calmo, sem rachas: atrás dos números, nada que pareça risco).
// Em metros: a textura cobre 2 m de largura e as três tábuas de 1 m de altura
let boardT: THREE.CanvasTexture | null = null;
export function boardMat() {
  if (!boardT) {
    const r = rng(5531);
    boardT = canvasTex(
      64,
      32,
      (g) => {
        for (let y = 0; y < 32; y++) {
          const plank = Math.floor(y / 11);
          for (let x = 0; x < 64; x++) {
            const v = Math.sin(x * 0.13 + plank * 2.1 + Math.sin(y * 0.9) * 0.6) * 0.5 + r() * 0.35;
            g.fillStyle = v < 0 ? '#2a241f' : v < 0.45 ? '#312a24' : '#383029';
            g.fillRect(x, y, 1, 1);
          }
        }
        // as juntas das tábuas (contínuas) e os pregos
        g.fillStyle = '#100e0c';
        for (const y of [0, 11, 22]) g.fillRect(0, y, 64, 1);
        g.fillStyle = '#5a5e68';
        for (const y of [3, 14, 25]) for (const x of [2, 33]) g.fillRect(x, y, 1, 1);
      },
      true,
    );
  }
  const t = boardT.clone();
  t.repeat.set(2.4 / 2, 2.4 / 1); // (a caixa tem UV de 1 a cada 2,4 m: 2 m de textura na largura, 1 m na altura)
  t.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map: t });
}

// A PEGA da corda do sino (a lã listrada onde a mão segura): cru e um vermelho velho, desbotado
let sallyT: THREE.CanvasTexture | null = null;
export function sallyTexture() {
  if (sallyT) return sallyT;
  const r = rng(991);
  sallyT = canvasTex(8, 24, (g) => {
    for (let y = 0; y < 24; y++) {
      const band = Math.floor(y / 4) % 3;
      for (let x = 0; x < 8; x++) {
        const k = r();
        g.fillStyle = band === 0 ? (k < 0.5 ? '#6a3a30' : '#5a332c') : band === 1 ? (k < 0.5 ? '#a89c84' : '#968a74') : k < 0.5 ? '#3c4250' : '#363b48';
        g.fillRect(x, y, 1, 1);
      }
    }
  });
  return sallyT;
}

// ── O CORREDOR DA TORRE À VARANDA ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
interface Path {
  L: number;
  turns: number[];
  at(s: number): { x: number; z: number; dx: number; dz: number };
}
function pathOf(pts: XZ[]): Path {
  const segs: { a: XZ; d: XZ; len: number; s0: number }[] = [];
  let acc = 0;
  for (let k = 0; k + 1 < pts.length; k++) {
    const len = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]);
    segs.push({ a: pts[k], d: [Math.sign(pts[k + 1][0] - pts[k][0]), Math.sign(pts[k + 1][1] - pts[k][1])], len, s0: acc });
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
      return { x: g.a[0] + g.d[0] * t, z: g.a[1] + g.d[1] * t, dx: g.d[0], dz: g.d[1] };
    },
  };
}

const RIB = 3.0;
// a sala (Domingo) chama `towerCorridor(sala)` ao se montar; o motor chama `dress` com o caminho
export function towerCorridor(room: { emitters: Emitter[] }) {
  const dress = (pts: XZ[], _y: number, toRoom: (v: THREE.Vector3) => THREE.Vector3): CorridorDress | undefined => {
    if (pts.length < 2) return undefined;
    const P = pathOf(pts);
    if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__corredorTorre = { pts, L: P.L }; // (testes: o caminho, no mundo)
    return {
      plain: true,
      build({ kit, y, w, h }: { kit: Kit; pts: XZ[]; y: number; w: number; h: number }) {
        const M = c3Mats();
        const wood = timberMat();
        const r = rng(4561);
        const hw = w / 2;
        const right = (dx: number, dz: number): XZ => [-dz, dx];
        const wallAt = (s: number, sd: number, inset = 0) => {
          const p = P.at(s);
          const [rx, rz] = right(p.dx, p.dz);
          return { x: p.x + rx * sd * (hw - inset), z: p.z + rz * sd * (hw - inset), nx: -rx * sd, nz: -rz * sd, p };
        };
        const solidBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = true) =>
          kit.solid(new THREE.Box3(new THREE.Vector3(Math.min(x0, x1), y0, Math.min(z0, z1)), new THREE.Vector3(Math.max(x0, x1), y1, Math.max(z0, z1))), { rect, floor: y });
        const nearTurn = (s: number, m: number) => P.turns.some((t) => Math.abs(s - t) < m);
        const geos = new Map<THREE.Material, THREE.BufferGeometry[]>();
        const put = (g: THREE.BufferGeometry, m: THREE.Material) => {
          const gg = g.index ? g.toNonIndexed() : g;
          if (!gg.attributes.uv) gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2));
          if (!geos.has(m)) geos.set(m, []);
          geos.get(m)!.push(gg);
        };
        const boxAt = (sx: number, sy: number, sz: number, x: number, yy: number, z: number, m: THREE.Material, ry = 0) => {
          const g = new THREE.BoxGeometry(sx, sy, sz);
          if (ry) g.rotateY(ry);
          put(g.translate(x, yy, z), m);
        };
        // a ROCHA começa depois de ~55% do caminho (o lado da fenda)
        const ROCK0 = P.L * 0.55;
        // ── 1. os ARCOS DE REFORÇO: pilastras de pedra lavrada e a cinta no teto, a cada 3 m, longe das curvas ──
        const ribs: number[] = [];
        {
          const segs: [number, number][] = [];
          let a = 0;
          for (const t of [...P.turns, P.L]) {
            segs.push([a, t]);
            a = t;
          }
          segs.forEach(([s0, s1], k) => {
            const sa = s0 + (k > 0 ? hw + 0.4 : 0.6);
            const sb = s1 - (k + 1 < segs.length ? hw + 0.4 : 0.6);
            const n = Math.floor((sb - sa) / RIB);
            const t0 = sa + (sb - sa - n * RIB) / 2 + RIB / 2;
            for (let i = 0; i < n; i++) ribs.push(t0 + i * RIB);
          });
        }
        for (const s of ribs) {
          const p = P.at(s);
          const along = p.dx !== 0;
          for (const sd of [-1, 1]) {
            const q = wallAt(s, sd, 0.08);
            const sx = along ? 0.3 : 0.16;
            const sz = along ? 0.16 : 0.3;
            boxAt(sx, h, sz, q.x, y + h / 2, q.z, M.dressed);
            solidBox(q.x - sx / 2, y, q.z - sz / 2, q.x + sx / 2, y + h, q.z + sz / 2);
            // o pé e a imposta da pilastra
            const q2 = wallAt(s, sd, 0.1);
            boxAt(along ? 0.36 : 0.2, 0.18, along ? 0.2 : 0.36, q2.x, y + 0.09, q2.z, M.dressed);
            boxAt(along ? 0.36 : 0.22, 0.12, along ? 0.22 : 0.36, q2.x, y + h - 0.42, q2.z, M.dressed);
          }
          boxAt(along ? 0.3 : w, 0.18, along ? w : 0.3, p.x, y + h - 0.09, p.z, M.dressed);
        }
        // ── 2. o lado da TORRE: a régua de pinos com as cordas de sino sobressalentes (enroladas, com a pega de lã) e o badalo velho no chão ──
        const sally = new THREE.MeshLambertMaterial({ map: sallyTexture() });
        const rope = new THREE.MeshLambertMaterial({ color: 0x7a6a50 });
        const iron = M.iron;
        const okWall = (s: number) => s > 0.8 && s < P.L - 0.8 && !nearTurn(s, hw + 0.7) && ribs.every((t) => Math.abs(t - s) > 0.5);
        const firstBay = ribs.length >= 2 ? (ribs[0] + ribs[1]) / 2 : Math.min(2.2, P.L * 0.2);
        if (okWall(firstBay)) {
          const sd = 1;
          const q = wallAt(firstBay, sd, 0);
          const along = Math.abs(q.p.dx) > 0;
          // a régua de madeira com três pinos
          boxAt(along ? 1.3 : 0.06, 0.1, along ? 0.06 : 1.3, q.x + q.nx * 0.03, y + 1.95, q.z + q.nz * 0.03, wood);
          for (const o of [-0.45, 0, 0.45]) {
            const g = new THREE.CylinderGeometry(0.022, 0.022, 0.16, 5).rotateX(Math.PI / 2);
            g.rotateY(Math.atan2(q.nx, q.nz));
            put(g.translate(q.x + q.nx * 0.1 + q.p.dx * o, y + 1.95, q.z + q.nz * 0.1 + q.p.dz * o), wood);
          }
          // duas cordas enroladas (um rolo achatado) e a pega de lã pendendo de cada uma
          for (const o of [-0.45, 0.45]) {
            const cx = q.x + q.nx * 0.12 + q.p.dx * o;
            const cz = q.z + q.nz * 0.12 + q.p.dz * o;
            const coil = new THREE.TorusGeometry(0.2, 0.04, 5, 12).scale(1, 1.3, 0.55);
            coil.rotateY(Math.atan2(q.nx, q.nz));
            put(coil.translate(cx, y + 1.68, cz), rope);
            const tail = new THREE.CylinderGeometry(0.045, 0.045, 0.42, 6);
            put(tail.translate(cx + q.p.dx * 0.12, y + 1.18, cz + q.p.dz * 0.12), sally);
            const end = new THREE.CylinderGeometry(0.018, 0.018, 0.3, 4);
            put(end.translate(cx + q.p.dx * 0.12, y + 0.82, cz + q.p.dz * 0.12), rope);
          }
          // a faixa sólida rente à parede (o que sai dela na altura do corpo)
          const a = wallAt(firstBay - 0.75, sd, 0);
          const c = wallAt(firstBay + 0.75, sd, 0.22);
          solidBox(a.x, y + 0.7, a.z, c.x, y + 2.05, c.z);
          // o BADALO velho, encostado no pé da parede do outro lado (a bola de ferro, a haste e o olhal), e a lasca de bronze ao lado
          const b = wallAt(firstBay + 0.3, -1, 0.24);
          const ang = Math.atan2(b.p.dx, b.p.dz);
          const ball = new THREE.SphereGeometry(0.11, 7, 5).scale(1, 0.92, 1);
          put(ball.translate(b.x, y + 0.1, b.z), iron);
          const shaft = new THREE.CylinderGeometry(0.03, 0.035, 0.62, 6).rotateZ(Math.PI / 2 - 0.12);
          shaft.rotateY(ang + Math.PI / 2);
          put(shaft.translate(b.x + b.p.dx * 0.38, y + 0.13, b.z + b.p.dz * 0.38), iron);
          const eye = new THREE.TorusGeometry(0.06, 0.018, 4, 8);
          eye.rotateY(ang);
          put(eye.translate(b.x + b.p.dx * 0.72, y + 0.17, b.z + b.p.dz * 0.72), iron);
          kit.contact(b.x + b.p.dx * 0.35, b.z + b.p.dz * 0.35, 0.9, 0.5, y);
          const bb0 = wallAt(firstBay + 0.15, -1, 0);
          const bb1 = wallAt(firstBay + 1.15, -1, 0.38);
          solidBox(bb0.x, y, bb0.z, bb1.x, y + 0.24, bb1.z);
        }
        // ── 3. A LANTERNA de quem tocava, pendurada na cinta do arco do meio (a única luz quente do corredor) ──
        const midRib = ribs.filter((s) => s < ROCK0).pop() ?? ribs[Math.floor(ribs.length / 2)];
        if (midRib !== undefined) {
          const p = P.at(midRib);
          const [rx, rz] = right(p.dx, p.dz);
          const lx = p.x + rx * 0.35;
          const lz = p.z + rz * 0.35;
          const top = y + h - 0.18;
          put(chainGeometry([new THREE.Vector3(lx, top, lz), new THREE.Vector3(lx, top - 0.22, lz)], 0.07, 0.012), iron);
          boxAt(0.17, 0.02, 0.17, lx, top - 0.26, lz, iron);
          for (const [cx, cz] of [[-0.075, -0.075], [0.075, -0.075], [-0.075, 0.075], [0.075, 0.075]]) boxAt(0.018, 0.17, 0.018, lx + cx, top - 0.355, lz + cz, iron);
          boxAt(0.17, 0.025, 0.17, lx, top - 0.44, lz, iron);
          put(new THREE.ConeGeometry(0.11, 0.07, 4).rotateY(Math.PI / 4).translate(lx, top - 0.22, lz), iron);
          const glass = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.15, 0.13), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }));
          glass.position.set(lx, top - 0.35, lz);
          glass.userData.noCollide = true;
          glass.userData.noShadow = true;
          kit.group.add(glass);
          const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
          flame.scale.set(0.1, 0.09, 1);
          flame.position.set(lx, top - 0.37, lz);
          kit.group.add(flame);
          kit.flameGlow(lx, top - 0.36, lz, 0.6);
          kit.lightPool(lx, lz, 1.3, y, 0xffa860);
          kit.decal(0.55, 0.55, 'c3sootc', sootTexture, lx, y + h - 0.005, lz, Math.PI / 2, 0).userData.merge = true;
          solidBox(lx - 0.1, top - 0.46, lz - 0.1, lx + 0.1, top, lz + 0.1, false);
          const e = new Emitter(toRoom(new THREE.Vector3(lx, top - 0.38, lz)), 0xffa048, 13);
          e.range = 6.5;
          room.emitters.push(e);
        }
        // ── 4. o lado da FENDA: entre os últimos arcos o revestimento caiu; a rocha aparece nas paredes (alternando) e no teto do último vão ──
        const rocks: THREE.BufferGeometry[] = [];
        const bays: [number, number][] = [];
        {
          const all = [0, ...ribs, P.L];
          for (let i = 0; i + 1 < all.length; i++) {
            const a = all[i] + (i > 0 ? 0.15 : 0.3);
            const b = all[i + 1] - (i + 2 < all.length ? 0.15 : 0.3);
            if (a > ROCK0 && b - a > 1.0 && !P.turns.some((t) => t > a - hw - 0.2 && t < b + hw + 0.2)) bays.push([a, b]);
          }
        }
        bays.forEach(([a, b], i) => {
          const last = i === bays.length - 1;
          const sides = last ? [-1, 1] : [i % 2 ? 1 : -1];
          for (const sd of sides) {
            const A = wallAt(a, sd, 0.002);
            const u = new THREE.Vector3(A.p.dx, 0, A.p.dz);
            const v = new THREE.Vector3(0, 1, 0);
            const L = b - a;
            // (a face olha para dentro: u x v aponta para fora num lado e para dentro no outro)
            const nrm = new THREE.Vector3().crossVectors(u, v);
            const flip = nrm.x * A.nx + nrm.z * A.nz < 0;
            rocks.push(
              rockSheet({
                origin: new THREE.Vector3(A.x, y - 0.05, A.z),
                u,
                v,
                lu: L,
                lv: h + 0.05,
                cell: 0.32,
                amp: 0.07,
                freq: 1.1,
                seed: 6201 + i * 7 + (sd > 0 ? 3 : 0),
                flip,
                // (sai da parede até 13 cm no meio do vão e volta para ela nas pontas, junto das pilastras, no chão e no teto)
                bulge: (s, t) => 0.012 + 0.11 * Math.sin((Math.PI * s) / L) * Math.min(1, Math.sin((Math.PI * t) / (h + 0.05)) * 1.6),
                pin: (s, t) => Math.min(1, Math.min(s, L - s, t, h + 0.05 - t) / 0.25),
              }),
            );
            // as pedras do revestimento que caíram, no pé da parede (pequenas: o passo continua livre) e o úmido em cima delas
            for (let k = 0; k < 5; k++) {
              const s = a + 0.3 + r() * (L - 0.6);
              const q = wallAt(s, sd, 0.08 + r() * 0.06);
              const sz = 0.06 + r() * 0.08;
              const g = new THREE.BoxGeometry(sz * 1.6, sz, sz * 1.1);
              g.rotateY(r() * 3);
              put(g.translate(q.x, y + sz / 2, q.z), M.dressed);
            }
            // (a rocha e as pedras numa faixa só, rente à parede: sobra 1,5 m de passagem mesmo no último vão, com rocha dos dois lados)
            const c0 = wallAt(a, sd, 0);
            const c1 = wallAt(b, sd, 0.18);
            solidBox(c0.x, y, c0.z, c1.x, y + h, c1.z);
            const mid = wallAt((a + b) / 2, sd, 0.13);
            kit.damp(mid.x, y + 0.6, mid.z, A.nx, A.nz, 1.4).userData.merge = true;
            kit.moss(mid.x, y + 0.2, mid.z, A.nx, A.nz, 0.8).userData.merge = true;
          }
          if (last) {
            const A = P.at(a);
            const ux = A.dx;
            const uz = A.dz;
            // o teto do último vão: rocha também (a obra acaba antes da Varanda)
            const [rx, rz] = right(ux, uz);
            rocks.push(
              rockSheet({
                origin: new THREE.Vector3(A.x - rx * hw, y + h - 0.004, A.z - rz * hw),
                u: new THREE.Vector3(ux, 0, uz),
                v: new THREE.Vector3(rx, 0, rz),
                lu: b - a,
                lv: w,
                cell: 0.35,
                amp: 0.08,
                freq: 1.0,
                seed: 6290,
                flip: new THREE.Vector3(ux, 0, uz).cross(new THREE.Vector3(rx, 0, rz)).y > 0,
                bulge: (s, t) => 0.01 + 0.14 * Math.sin((Math.PI * s) / (b - a)) * Math.sin((Math.PI * t) / w),
                pin: (s, t) => Math.min(1, Math.min(s, b - a - s, t, w - t) / 0.2),
              }),
            );
            // a teia no canto de cima, do lado de onde vem o frio (balança pouco)
            const q = wallAt(b - 0.35, 1, 0.02);
            kit.web(q.x, y + h - 0.4, q.z, q.nx, q.nz, false, 0.7);
            // O FRIO DO VÃO: uma luz azul fraca rente ao chão, no fim, como se viesse da Varanda (a rocha clareia de baixo)
            const e = P.at(Math.min(P.L - 0.4, b + 0.2));
            const cold = new Emitter(toRoom(new THREE.Vector3(e.x, y + 0.6, e.z)), 0x8fa6d0, 15);
            cold.range = 7.5;
            room.emitters.push(cold);
          }
        });
        if (rocks.length) {
          const m = mergeInto(rocks, M.rock);
          m.userData.noPlan = true;
          kit.add(m, false);
        }
        // ── 5. o chão gasto no meio (da torre para a fenda: uma trilha só) e a fuligem da lanterna ──
        kit.wear(pts, 0.75, y);
        for (const [m, gs] of geos) {
          const mesh = new THREE.Mesh(mergeGeometries(gs)!, m);
          mesh.userData.noPlan = true;
          kit.add(mesh, false);
        }
      },
    };
  };
  return { dress };
}

// a fuligem no teto em cima da lanterna (um disco mole, mais escuro no meio)
let sootT: THREE.CanvasTexture | null = null;
function sootTexture() {
  if (sootT) return sootT;
  const r = rng(77);
  sootT = canvasTex(24, 24, (g) => {
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        const d = Math.hypot(x - 11.5, y - 11.5) / 12;
        if (r() < (1 - d) * 0.9) {
          g.fillStyle = `rgba(8,8,10,${(0.75 * (1 - d)).toFixed(2)})`;
          g.fillRect(x, y, 1, 1);
        }
      }
  });
  return sootT;
}
