// O KIT DO CAPÍTULO 2 · PESO (DIRECAO_DE_ARTE.md §9; docs/cap2/arte.md). "Ainda perto da borda; construída, mais pesada e mais baixa: pilares
// grossos, vigas de pedra, rampas e plataformas (o peso desce); pedra mais escura e úmida; o cinza-azulado do ferro e das correntes; furos mais
// estreitos e raros; mais tochas; menos móveis; ferragens, contrapesos, correntes."
// O capítulo 1 é de ARCO (abóbada, aduela, coluna redonda); o 2 é de VERGA: pilar quadrado, viga reta, laje por cima. O peso fica à vista: a
// viga que rachou e levou uma cinta de ferro, a corrente que desce do teto, o contrapeso pendurado no poço.
// Tudo no mesmo pixel e no mesmo relevo das peças de `arch.ts` (cantaria com mapa de altura, UV em metros, ~53 px por metro). A GRAMÁTICA DE
// PUZZLE (braseiro, placa, frases, lousas, soquetes, tochas das constelações) NÃO mora aqui: ela tem a mesma cara em todos os capítulos (a placa
// de pressão daqui é a mesma do construtor `fire.ts`).
// REGRAS DE USO (para as salas do capítulo): nenhuma corrente, viga ou contrapeso na frente do que se lê ou de um alvo de arremesso; o furo
// estreito nunca em cima de coisa de puzzle (como os do capítulo 1); o escorrido e a poça têm causa (a junta do teto, o furo, a viga rachada);
// perto do fogo a pedra SECA (fuligem, sem limo nem poça).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit, lambert } from './kit';
import { flagstones, masonry, reliefMat, ST, stoneBox, type Tex2 } from './arch';
import { holeRim } from './skyhole';
import { plateTexture } from './textures';
import { patina } from './patina';
import type { Box } from './types';

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; // o pontilhado ordenado (degradê em pixel)
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = repeat ? THREE.NearestMipmapNearestFilter : THREE.NearestFilter;
  t.generateMipmaps = repeat;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── OS MATERIAIS ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// A pedra MOLHADA: o pixel dela é o mesmo da cantaria do capítulo 1, com escorridos (a água desce pela face dos blocos) e mais escura. Só o
// CHÃO e as poças BRILHAM: a luz da tocha deixa um reflexo que anda com o jogador (é isso que diz "molhado"; a paleta faz do brilho um ou dois
// pixels claros, nunca um verniz). Parede, viga e pilar ficam foscos: em superfície virada para o jogador, a luz que anda com a câmera (a cor
// da face do dado) fazia um reflexo no meio da tela, que o pixel transformava num borrão chapado.
export interface PesoMats {
  wallT: Tex2;
  wall: THREE.MeshLambertMaterial; // paredes (cantaria em fiadas, escorrida)
  dressed: THREE.MeshLambertMaterial; // pedra lavrada grande: vigas, capitéis, plintos, o meio-fio do poço
  drum: THREE.MeshLambertMaterial; // o fuste dos pilares grossos (blocos altos)
  ceil: THREE.MeshLambertMaterial; // as lajes do teto (escuras, secas por baixo)
  mono: THREE.MeshLambertMaterial; // o MONÓLITO (o contrapeso): uma pedra só, sem juntas, mais escura (não pode ler como um pedaço de parede)
  floorT: Tex2;
  floor: THREE.MeshPhongMaterial; // as lajes do chão, molhadas
  iron: THREE.MeshLambertMaterial; // o ferro azulado com ferrugem
  ironDark: THREE.MeshLambertMaterial; // o ferro na sombra (o avesso das peças, os elos)
}
function wet(t: Tex2, bump: number, shininess: number, spec: number, color = 0xffffff) {
  return patina(new THREE.MeshPhongMaterial({ map: t.map, bumpMap: t.bump, bumpScale: bump, specular: spec, shininess, color }), 0.8); // (§188)
}
let ironTex: THREE.CanvasTexture | null = null;
export function ironTexture() {
  if (ironTex) return ironTex;
  const r = rng(907);
  ironTex = canvasTex(
    64,
    64,
    (g) => {
      for (let y = 0; y < 64; y++)
        for (let x = 0; x < 64; x++) {
          const v = r();
          // o ferro velho: azul-acinzentado com batidas (poros escuros) e a FERRUGEM em manchas que escorrem para baixo
          const rust = Math.sin(x * 0.31 + Math.sin(y * 0.13) * 2.2) + Math.sin(y * 0.09 + x * 0.05) > 1.62 - (y / 64) * 0.4; // (pouca: o ferro é azul)
          // (a ferrugem é MARROM, apagada: a vermelha caía nos vermelhos do fogo da paleta e lia como brasa ou sangue no ferro)
          g.fillStyle = rust ? (v < 0.5 ? '#584034' : v < 0.8 ? '#52443a' : '#6a5040') : v < 0.06 ? '#1c222c' : v < 0.55 ? '#3e4a5c' : v < 0.9 ? '#465468' : '#56667e';
          g.fillRect(x, y, 1, 1);
        }
    },
    true,
  );
  return ironTex;
}
export function pesoMats(seed = 600, theme = 'umida'): PesoMats {
  const wallT = masonry({ rows: [18, 28], blocks: [34, 72], seed, theme, streaks: 5, cracks: 0.18 });
  const dressedT = masonry({ rows: [24, 32], blocks: [48, 84], seed: seed + 1, theme, tint: 1.12, streaks: 2, cracks: 0.12 });
  const drumT = masonry({ rows: [22, 30], blocks: [40, 64], seed: seed + 2, theme, tint: 1.02, streaks: 3, cracks: 0.16 });
  const ceilT = masonry({ rows: [34, 44], blocks: [56, 100], seed: seed + 3, theme, tint: 0.66, cracks: 0.3 });
  const floorT = flagstones(seed + 4, theme);
  const monoT = masonry({ rows: [128, 128], blocks: [128, 128], seed: seed + 5, theme, tint: 0.92, streaks: 2, cracks: 0.5 });
  return {
    mono: reliefMat(monoT, 3.0, 0xb4bcb8),
    wallT,
    wall: reliefMat(wallT, 4.5),
    dressed: reliefMat(dressedT, 2.5),
    drum: reliefMat(drumT, 3.0),
    ceil: reliefMat(ceilT, 2.2),
    floorT,
    // (o brilho do chão é FRIO, azulado: a chama refletida na água vira um clarão pálido, nunca um borrão vermelho, que leria como sangue)
    floor: wet(floorT, 4.5, 26, 0x22303a),
    iron: lambert(ironTexture(), 0xd8e0ec),
    ironDark: lambert(ironTexture(), 0x8a92a0),
  };
}
// o mesmo material com a textura repetida POR METRO (para planos com UV em metros: o teto com furos, `ceilingWithHoles`)
export function perMeter<M extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(m: M, tile = ST): M {
  const c = m.clone() as M;
  const pu = m.userData.patina as { uPat?: { value: number } } | undefined;
  if (pu?.uPat) patina(c, pu.uPat.value / 0.19); // (o clone não leva a pátina sozinho, §188)
  for (const k of ['map', 'bumpMap'] as const) {
    const t = (m as THREE.MeshLambertMaterial)[k];
    if (!t) continue;
    const t2 = t.clone();
    t2.repeat.set(1 / tile, 1 / tile);
    t2.needsUpdate = true;
    (c as THREE.MeshLambertMaterial)[k] = t2;
  }
  return c;
}

// ── O LOTE: as peças paradas juntam-se numa malha por material (menos desenhos por quadro; o celular agradece) ──────────────────────────
// `add` aceita malhas já no lugar (stoneBox, kit.box...); `flush` assa tudo, põe na sala e marca como superfície (o giz risca nelas).
// a geometria no formato do lote: sem índice e só com posição, normal e uv (as que não têm uv ou normal ganham uma; sem isso o
// mergeGeometries recusa o material inteiro e as peças dele somem)
function lean(g: THREE.BufferGeometry) {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  return g;
}

export class Batch {
  private byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Mesh) {
    m.updateMatrix();
    const g = m.geometry.clone().applyMatrix4(m.matrix);
    const list = this.byMat.get(m.material as THREE.Material) ?? [];
    list.push(lean(g));
    this.byMat.set(m.material as THREE.Material, list);
    m.geometry.dispose();
    return m;
  }
  // um grupo montado à parte (o contrapeso de reserva): cada malha dele entra no lote na posição em que o grupo está
  addGroup(g: THREE.Object3D) {
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      const list = this.byMat.get(m.material as THREE.Material) ?? [];
      list.push(lean(geo));
      this.byMat.set(m.material as THREE.Material, list);
    });
  }
  stone(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) {
    return this.add(stoneBox(w, h, d, mat, x, y, z));
  }
  flush(kit: Kit, mark = true) {
    const out: THREE.Mesh[] = [];
    this.byMat.forEach((geos, mat) => {
      const g = mergeGeometries(geos);
      geos.forEach((x) => x.dispose());
      if (!g) return;
      const m = new THREE.Mesh(g, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      kit.add(m, mark);
      out.push(m);
    });
    this.byMat.clear();
    return out;
  }
}

// ── O PILAR GROSSO ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Quadrado e baixo (a largura passa de um quarto da altura): plinto em dois degraus, fuste de blocos altos, e em cima um CEPO escalonado
// (duas lajes que alargam) onde a viga assenta. `band`: a CINTA de ferro que a Casa pôs onde o pilar rachou (a altura dela, acima de y0),
// com a rachadura que desce dela. Devolve a caixa do dado e o retângulo do jogador (o plinto).
export function pier(kit: Kit, b: Batch, m: PesoMats, x: number, z: number, y0: number, top: number, o: { w?: number; band?: number } = {}) {
  const w = o.w ?? 1.15;
  b.stone(w + 0.5, 0.26, w + 0.5, m.dressed, x, y0 + 0.13, z);
  b.stone(w + 0.22, 0.16, w + 0.22, m.dressed, x, y0 + 0.34, z);
  const capH = 0.4;
  const fust = top - capH - (y0 + 0.42);
  b.stone(w, fust, w, m.drum, x, y0 + 0.42 + fust / 2, z);
  b.stone(w + 0.16, 0.16, w + 0.16, m.dressed, x, top - capH + 0.08, z);
  b.stone(w + 0.42, 0.24, w + 0.42, m.dressed, x, top - 0.12, z);
  kit.contact(x, z, w + 1.5, w + 1.5, y0);
  if (o.band !== undefined) {
    const by = y0 + o.band;
    for (const [dx, dz, sx, sz] of [[0, 1, w + 0.04, 0.04], [0, -1, w + 0.04, 0.04], [1, 0, 0.04, w + 0.04], [-1, 0, 0.04, w + 0.04]] as const) {
      b.add(placed(new THREE.BoxGeometry(sx, 0.16, sz), m.iron, x + (dx * (w + 0.02)) / 2, by, z + (dz * (w + 0.02)) / 2));
      // os rebites da cinta (dois por face, claros: pegam a luz)
      for (const t of [-0.3, 0.3]) b.add(placed(new THREE.BoxGeometry(0.05, 0.05, 0.05), m.iron, x + (dx * (w + 0.07)) / 2 + (dz ? t * w : 0), by, z + (dz * (w + 0.07)) / 2 + (dx ? t * w : 0)));
    }
    // a rachadura que a cinta segura: desce da cinta pelo fuste, nas duas faces que se veem da frente
    kit.decal(0.36, 1.1, 'p2crack', crackTexture, x + 0.12, by - 0.62, z + w / 2 + 0.012, 0, 0);
    kit.decal(0.36, 0.8, 'p2crack', crackTexture, x - w / 2 - 0.012, by - 0.48, z - 0.2, 0, -Math.PI / 2, 0, true);
  }
  const hw = w / 2 + 0.25;
  return { box: box(x - w / 2, y0, z - w / 2, x + w / 2, top, z + w / 2), foot: box(x - hw, y0, z - hw, x + hw, y0 + 0.42, z + hw), rect: [x - hw, z - hw, x + hw, z + hw] as [number, number, number, number] };
}
const placed = (g: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
};

// a rachadura (decalque): uma linha torta que desce, com galhos curtos; funda (quase preta) com a borda de baixo clara
let crackT: THREE.CanvasTexture | null = null;
export function crackTexture() {
  if (crackT) return crackT;
  const r = rng(733);
  crackT = canvasTex(16, 48, (g) => {
    let x = 8;
    for (let y = 0; y < 48; y++) {
      if (r() < 0.35) x += r() < 0.5 ? -1 : 1;
      x = Math.max(2, Math.min(13, x));
      const w = y < 30 ? 2 : 1;
      g.fillStyle = '#060808';
      g.fillRect(x, y, w, 1);
      g.fillStyle = '#6a7670';
      if (r() < 0.5) g.fillRect(x + w, y, 1, 1);
      if (r() < 0.07 && y < 40) {
        let bx = x;
        for (let k = 0; k < 4; k++) {
          bx += r() < 0.5 ? -1 : 1;
          g.fillStyle = '#060808';
          g.fillRect(bx, y + k, 1, 1);
        }
      }
    }
  });
  return crackT;
}

// ── A VIGA DE PEDRA ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Reta, de pedra lavrada, de `a` a `b` (só em x ou só em z), com o fundo em `y` e a altura `h`. `cracks`: onde (0..1 ao longo) ela rachou com
// o peso; cada rachadura leva um ESTRIBO de ferro (a chapa em U que abraça a viga por baixo, com dois parafusos de cada lado). Devolve a caixa.
export function stoneBeam(kit: Kit, b: Batch, m: PesoMats, a: [number, number], c: [number, number], y: number, o: { h?: number; w?: number; cracks?: number[] } = {}) {
  const h = o.h ?? 0.6;
  const w = o.w ?? 0.7;
  const alongX = Math.abs(c[0] - a[0]) > Math.abs(c[1] - a[1]);
  const L = alongX ? Math.abs(c[0] - a[0]) : Math.abs(c[1] - a[1]);
  const cx = (a[0] + c[0]) / 2;
  const cz = (a[1] + c[1]) / 2;
  b.stone(alongX ? L : w, h, alongX ? w : L, m.dressed, cx, y + h / 2, cz);
  for (const f of o.cracks ?? []) {
    const px = alongX ? Math.min(a[0], c[0]) + L * f : cx;
    const pz = alongX ? cz : Math.min(a[1], c[1]) + L * f;
    // a rachadura nas duas faces do lado (de baixo para cima, até 3/4 da altura)
    for (const s of [-1, 1]) {
      const nx = alongX ? 0 : s;
      const nz = alongX ? s : 0;
      kit.decal(0.3, h * 0.8, 'p2crack', crackTexture, px + nx * (w / 2 + 0.012), y + h * 0.4, pz + nz * (w / 2 + 0.012), 0, Math.atan2(nx, nz), Math.PI);
    }
    // o estribo: chapa embaixo e nas duas faces, um palmo de largura, com os parafusos
    const sw = 0.2;
    b.add(placed(new THREE.BoxGeometry(alongX ? sw : w + 0.06, 0.04, alongX ? w + 0.06 : sw), m.iron, px, y - 0.02, pz));
    for (const s of [-1, 1]) {
      const ox = alongX ? 0 : s * (w / 2 + 0.02);
      const oz = alongX ? s * (w / 2 + 0.02) : 0;
      b.add(placed(new THREE.BoxGeometry(alongX ? sw : 0.04, h * 0.62, alongX ? 0.04 : sw), m.iron, px + ox, y + h * 0.31, pz + oz));
      for (const t of [0.12, 0.44]) b.add(placed(new THREE.BoxGeometry(0.06, 0.06, 0.06), m.iron, px + ox * 1.06, y + h * t, pz + oz * 1.06));
    }
  }
  return alongX ? box(Math.min(a[0], c[0]), y, cz - w / 2, Math.max(a[0], c[0]), y + h, cz + w / 2) : box(cx - w / 2, y, Math.min(a[1], c[1]), cx + w / 2, y + h, Math.max(a[1], c[1]));
}

// a MÍSULA escalonada numa parede, onde a ponta de uma viga assenta: (x, y, z) = o meio da face de cima, junto da parede; (nx, nz) = para onde
// a parede olha
export function corbel(b: Batch, m: PesoMats, x: number, y: number, z: number, nx: number, nz: number, w = 0.9) {
  for (const [d, hh, ww, yy] of [[0.5, 0.2, w, -0.1], [0.32, 0.18, w - 0.16, -0.29], [0.16, 0.16, w - 0.32, -0.46]] as const)
    b.stone(nx ? d : ww, hh, nx ? ww : d, m.dressed, x + (nx * d) / 2, y + yy, z + (nz * d) / 2);
}

// BARROTES de pedra (vigotas): as peças menores que atravessam entre duas vigas e seguram as lajes do teto. Ritmo no teto, sem nada pendurado.
// Correm em x de x0 a x1, a cada `every` m entre z0 e z1, rentes ao teto em `y` (o topo deles). `skip` = z que fica livre (um furo).
export function joists(b: Batch, m: PesoMats, x0: number, x1: number, z0: number, z1: number, y: number, every = 1.5, skip: number[] = []) {
  const n = Math.max(1, Math.round((z1 - z0) / every));
  for (let k = 0; k <= n; k++) {
    const z = z0 + ((z1 - z0) * k) / n;
    if (skip.some((s) => Math.abs(s - z) < 0.9)) continue;
    b.stone(x1 - x0, 0.26, 0.3, m.dressed, (x0 + x1) / 2, y - 0.13, z);
  }
}

// ── O FERRO: correntes, argolas, a roda ───────────────────────────────────────────────────────────────────────────────────────────────────
// uma CORRENTE ao longo de uma linha (pontos), em elos alternados (um deitado, o outro em pé): uma malha só. `link` = o comprimento do elo.
// De longe vira um tracejado de pixels claros e escuros (é como uma corrente se lê no pixel); de perto, os elos.
export function chainGeometry(pts: THREE.Vector3[], link = 0.11, thick = 0.022) {
  const geos: THREE.BufferGeometry[] = [];
  const base = new THREE.TorusGeometry(link * 0.32, thick, 4, 8).scale(1, 1.55, 1).toNonIndexed();
  base.deleteAttribute('uv');
  const up = new THREE.Vector3(0, 1, 0);
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i];
    const d = pts[i + 1].clone().sub(a);
    const len = d.length();
    if (len < 1e-4) continue;
    d.normalize();
    const n = Math.max(1, Math.round(len / (link * 0.78)));
    for (let j = 0; j < n; j++, k++) {
      const p = a.clone().addScaledVector(d, (len * (j + 0.5)) / n);
      const q = new THREE.Quaternion().setFromUnitVectors(up, d);
      if (k % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2));
      geos.push(base.clone().applyMatrix4(new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1))));
    }
  }
  const g = mergeGeometries(geos)!;
  geos.forEach((x) => x.dispose());
  return g;
}
// os pontos de uma corrente pendurada entre a e b, com a barriga `sag` (m) no meio (uma parábola basta no pixel)
export function catenary(a: THREE.Vector3, b: THREE.Vector3, sag: number, n = 14) {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push(new THREE.Vector3().lerpVectors(a, b, t).add(new THREE.Vector3(0, -4 * sag * t * (1 - t), 0)));
  }
  return out;
}
// a ARGOLA numa parede (a chapa chumbada e o anel): onde se prendia uma corrente. (x, y, z) na parede; (nx, nz) para onde ela olha
export function ringBolt(b: Batch, m: PesoMats, x: number, y: number, z: number, nx: number, nz: number) {
  b.add(placed(new THREE.BoxGeometry(nx ? 0.04 : 0.18, 0.18, nx ? 0.18 : 0.04), m.iron, x + nx * 0.02, y + 0.12, z + nz * 0.02));
  const ring = placed(new THREE.TorusGeometry(0.11, 0.022, 5, 10), m.iron, x + nx * 0.05, y, z + nz * 0.05);
  ring.rotation.y = Math.atan2(nx, nz) + Math.PI / 2;
  b.add(ring);
}
// A RODA de ferro (a polia do contrapeso): aro com o canal da corrente, seis raios, o cubo e o eixo, entre duas chapas que descem da viga.
// O eixo corre em z; (x, y, z) = o centro; `hang` = a altura da viga (o alto das chapas). Devolve a roda (para girar com a corrente).
export function pulley(kit: Kit, b: Batch, m: PesoMats, x: number, y: number, z: number, r: number, hang: number) {
  const wheel = new THREE.Group();
  wheel.position.set(x, y, z);
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, px = 0, py = 0, pz = 0, rz = 0) => {
    const mm = new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rz), new THREE.Vector3(1, 1, 1));
    const gg = (g.index ? g.toNonIndexed() : g).applyMatrix4(mm);
    gg.deleteAttribute('uv');
    parts.push(gg);
  };
  add(new THREE.TorusGeometry(r, 0.05, 6, 20));
  add(new THREE.TorusGeometry(r - 0.02, 0.035, 4, 20), 0, 0, 0.06);
  add(new THREE.TorusGeometry(r - 0.02, 0.035, 4, 20), 0, 0, -0.06);
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.05, r * 2 - 0.08, 0.04), 0, 0, 0, (i * Math.PI) / 3); // (três barras pelo cubo: seis raios)
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 8).rotateX(Math.PI / 2));
  wheel.add(new THREE.Mesh(mergeGeometries(parts)!, m.iron));
  kit.group.add(wheel);
  // o eixo e as chapas (paradas)
  b.add(placed(new THREE.CylinderGeometry(0.045, 0.045, 0.46, 6).rotateX(Math.PI / 2), m.ironDark, x, y, z));
  for (const s of [-1, 1]) {
    const ch = hang - y + 0.1;
    b.add(placed(new THREE.BoxGeometry(0.22, ch, 0.04), m.ironDark, x, y + ch / 2 - 0.1, z + s * 0.2));
    b.add(placed(new THREE.BoxGeometry(0.36, 0.04, 0.12), m.iron, x, hang - 0.02, z + s * 0.2)); // a sapata aparafusada na viga
  }
  return wheel;
}

// ── O CONTRAPESO ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Um bloco de pedra lavrada (o mesmo da viga, para dizer "isto é a Casa") apertado por duas cintas de ferro, com a orelha e a manilha onde a
// corrente prende. Sem número, sem ponto, sem marca (número e ponto são da língua e do dado). Devolve o grupo (o pé dele em y = 0 do grupo).
export function counterweight(m: PesoMats, w = 0.9, h = 1.2, d = 0.9) {
  const g = new THREE.Group();
  const add = (o: THREE.Mesh) => (g.add(o), o);
  // (a pedra é feita no meio de um ladrilho da textura e trazida de volta: assim nenhuma junta cai nela; é um bloco só)
  const stone = add(stoneBox(w, h, d, m.mono, ST / 2, ST / 2, ST / 2));
  stone.position.set(0, h / 2, 0);
  stone.castShadow = true;
  for (const yy of [0.2, h - 0.2]) {
    add(placed(new THREE.BoxGeometry(w + 0.07, 0.17, 0.05), m.iron, 0, yy, d / 2 + 0.025));
    add(placed(new THREE.BoxGeometry(w + 0.07, 0.17, 0.05), m.iron, 0, yy, -d / 2 - 0.025));
    add(placed(new THREE.BoxGeometry(0.05, 0.17, d + 0.07), m.iron, w / 2 + 0.025, yy, 0));
    add(placed(new THREE.BoxGeometry(0.05, 0.17, d + 0.07), m.iron, -w / 2 - 0.025, yy, 0));
  }
  add(placed(new THREE.BoxGeometry(0.34, 0.06, 0.2), m.iron, 0, h + 0.03, 0)); // a chapa de cima
  const eye = add(placed(new THREE.TorusGeometry(0.1, 0.03, 5, 10), m.iron, 0, h + 0.15, 0));
  eye.rotation.y = Math.PI / 2;
  // as sapatas que correm nos trilhos do poço (de frente e de trás, em z)
  for (const s of [-1, 1]) add(placed(new THREE.BoxGeometry(0.16, h * 0.7, 0.08), m.ironDark, 0, h / 2, s * (d / 2 + 0.06)));
  return g;
}

// ── O POÇO DE CONTRAPESO ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Um buraco quadrado no chão (meia largura `half` por dentro, centro cx, cz, chão em y), fundo (`depth`), com o MEIO-FIO de pedra lavrada em
// volta (alto `curb`: é o parapeito, ninguém cai) e dois TRILHOS de ferro em duas paredes opostas (`railAxis` 'x': as da esquerda e da
// direita; 'z': as da frente e de trás), do fundo até `railTop`.
// Por dentro, a mesma cantaria escorrida, que some no escuro. Devolve o retângulo do jogador, as caixas do dado e quem está dentro.
export function weightShaft(kit: Kit, b: Batch, m: PesoMats, cx: number, cz: number, y: number, o: { half?: number; depth?: number; curb?: number; railAxis?: 'x' | 'z'; railAt?: number; railTop?: number } = {}) {
  const hf = o.half ?? 1.0;
  const depth = o.depth ?? 6;
  const ch = o.curb ?? 0.9;
  const T = 0.3;
  const out = hf + T;
  // as paredes de dentro (cantaria, por dentro), de y até o fundo
  for (const [px, pz, sx, sz] of [[cx, cz - hf - 0.1, 2 * out, 0.2], [cx, cz + hf + 0.1, 2 * out, 0.2], [cx - hf - 0.1, cz, 0.2, 2 * hf], [cx + hf + 0.1, cz, 0.2, 2 * hf]] as const) b.stone(sx, depth, sz, m.wall, px, y - depth / 2, pz);
  const bottom = new THREE.Mesh(new THREE.PlaneGeometry(2 * hf, 2 * hf), new THREE.MeshBasicMaterial({ color: 0x030404 }));
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.set(cx, y - depth + 0.01, cz);
  kit.group.add(bottom);
  // o meio-fio: quatro muretas de pedra lavrada com a capa larga por cima (a capa avança um dedo para dentro: a boca fica desenhada)
  for (const [px, pz, sx, sz] of [[cx, cz - hf - T / 2, 2 * out, T], [cx, cz + hf + T / 2, 2 * out, T], [cx - hf - T / 2, cz, T, 2 * hf], [cx + hf + T / 2, cz, T, 2 * hf]] as const) {
    b.stone(sx, ch - 0.1, sz, m.dressed, px, y + (ch - 0.1) / 2, pz);
    b.stone(sx + (sx > sz ? 0.1 : 0.14), 0.1, sz + (sz > sx ? 0.1 : 0.14), m.dressed, px, y + ch - 0.05, pz);
  }
  kit.contact(cx, cz, 2 * out + 0.8, 2 * out + 0.8, y);
  // os trilhos (perfil em T: a alma e a mesa), chumbados nas paredes da frente e de trás do poço, com as braçadeiras
  const rTop = o.railTop ?? y + 3;
  const rl = rTop - (y - depth);
  const ax = o.railAxis === 'x';
  const at = o.railAt ?? (ax ? cz : cx); // (onde, ao longo da parede)
  for (const s of [-1, 1]) {
    const px = ax ? cx + s * (hf - 0.04) : at;
    const pz = ax ? at : cz + s * (hf - 0.04);
    const ix = ax ? -s * 0.07 : 0; // (a mesa do trilho, para dentro do poço)
    const iz = ax ? 0 : -s * 0.07;
    b.add(placed(new THREE.BoxGeometry(ax ? 0.05 : 0.16, rl, ax ? 0.16 : 0.05), m.ironDark, px, y - depth + rl / 2, pz));
    b.add(placed(new THREE.BoxGeometry(ax ? 0.1 : 0.05, rl, ax ? 0.05 : 0.1), m.iron, px + ix, y - depth + rl / 2, pz + iz));
    for (let yy = y - depth + 0.6; yy < rTop; yy += 1.2) b.add(placed(new THREE.BoxGeometry(ax ? 0.06 : 0.3, 0.08, ax ? 0.3 : 0.06), m.ironDark, px - ix * 0.15, yy, pz - iz * 0.15));
  }
  const inside = (x: number, z: number) => Math.abs(x - cx) < hf && Math.abs(z - cz) < hf;
  return {
    rect: [cx - out, cz - out, cx + out, cz + out] as [number, number, number, number],
    boxes: [box(cx - out, y, cz - out, cx + out, y + ch, cz - hf), box(cx - out, y, cz + hf, cx + out, y + ch, cz + out), box(cx - out, y, cz - hf, cx - hf, y + ch, cz + hf), box(cx + hf, y, cz - hf, cx + out, y + ch, cz + hf)],
    inside,
    floor: y - depth,
  };
}

// ── A PEDRA MOLHADA: a linha da umidade, o escorrido, a poça rasa ───────────────────────────────────────────────────────────────────────
// A LINHA DA UMIDADE no pé de uma parede: a água sobe do chão pela pedra até uns 60 cm; em cima, uma franja irregular e, na borda, um fio
// pálido de sal (verde-cinza: nunca branco, que é a cor da cal das escritas). Um decalque por trecho de parede (a, b = as pontas, no chão `y`;
// nx, nz = para onde a parede olha).
let tideT: THREE.CanvasTexture | null = null;
function tideTexture() {
  if (tideT) return tideT;
  const r = rng(811);
  const W = 128;
  const H = 32;
  const top: number[] = [];
  // (a borda de cima é LISA e larga, ondas de meio metro: uma franja miúda, com o fio de sal por cima, lia como capim contra a parede)
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let x = 0; x < W; x++) {
    const u = (x / W) * Math.PI * 2;
    top.push(Math.round(19 + 3.2 * Math.sin(u * 2 + ph[0]) + 1.8 * Math.sin(u * 5 + ph[1]) + 0.8 * Math.sin(u * 11 + ph[2])));
  }
  tideT = canvasTex(
    W,
    H,
    (g) => {
      for (let x = 0; x < W; x++) {
        const t = top[x];
        for (let y = 0; y < H; y++) {
          const yy = H - 1 - y; // (y da imagem: 0 em cima)
          const fromTop = yy - (H - t);
          if (fromTop < 0) continue;
          // o fio de sal na borda (1 px, falhado), e a mancha que escurece para baixo em pontilhado, do ralo ao cheio
          if (fromTop === 0) {
            if (dith(x, yy) < 0.45) {
              g.fillStyle = '#56625c';
              g.fillRect(x, yy, 1, 1);
            }
            continue;
          }
          const k = Math.min(1, 0.12 + (fromTop / t) * 1.25);
          if (dith(x, yy) < k) {
            g.fillStyle = '#121816';
            g.fillRect(x, yy, 1, 1);
          }
        }
      }
    },
    true,
  );
  tideT.wrapT = THREE.ClampToEdgeWrapping;
  return tideT;
}
export function tideLine(kit: Kit, ax: number, az: number, bx: number, bz: number, y: number, nx: number, nz: number, h = 0.7) {
  const len = Math.hypot(bx - ax, bz - az);
  const t = tideTexture().clone();
  t.repeat.set(len / 2.4, 1);
  t.needsUpdate = true;
  const mat = new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(len, h), mat);
  p.position.set((ax + bx) / 2 + nx * 0.012, y + h / 2, (az + bz) / 2 + nz * 0.012);
  p.rotation.y = Math.atan2(nx, nz);
  p.renderOrder = 2;
  kit.group.add(p);
  return p;
}
// o ESCORRIDO: a água desce de uma junta do teto (ou de uma rachadura) pela parede; em cima a crosta de calcário (pontinhos verde-cinza), e o
// fio escuro que vai afinando e some em pontilhado. (x, yTop, z) = de onde sai; `len` = quanto desce
let seepT: THREE.CanvasTexture | null = null;
function seepTexture() {
  if (seepT) return seepT;
  const r = rng(823);
  seepT = canvasTex(24, 96, (g) => {
    for (const [x0, w0, len] of [[11, 4, 92], [6, 2, 60], [16, 2, 74]] as const) {
      let x = x0;
      for (let y = 0; y < len; y++) {
        if (r() < 0.16) x += r() < 0.5 ? -1 : 1;
        const fade = y / len;
        const w = Math.max(1, Math.round(w0 * (1 - fade * 0.6)));
        for (let i = 0; i < w; i++) {
          if (dith(x + i, y) > 1.15 - fade) continue;
          g.fillStyle = i === w - 1 && r() < 0.4 ? '#2a3431' : '#0e1312';
          g.fillRect(x + i, y, 1, 1);
        }
      }
    }
    for (let i = 0; i < 26; i++) {
      g.fillStyle = r() < 0.5 ? '#6e7c74' : '#56625c';
      g.fillRect(6 + Math.floor(r() * 12), Math.floor(r() * 5), 1 + (i % 2), 1);
    }
  });
  return seepT;
}
export function seep(kit: Kit, x: number, yTop: number, z: number, nx: number, nz: number, len = 2.4, w = 0.6) {
  return kit.decal(w, len, 'p2seep', seepTexture, x + nx * 0.014, yTop - len / 2, z + nz * 0.014, 0, Math.atan2(nx, nz));
}
// A POÇA RASA: água parada numa laje afundada. Um contorno irregular (não um círculo), um fio mais escuro em volta (a pedra encharcada) e a
// água em si, escura e LISA, que pega o reflexo da chama de verdade (o brilho anda com o jogador). O piso vira 'water' (o passo chapinha).
export function shallowPool(kit: Kit, x: number, y: number, z: number, rx: number, rz: number, seed = 1, rot = 0) {
  const r = rng(seed * 97 + 5);
  const outline = (k: number) => {
    const sh = new THREE.Shape();
    const N = 22;
    const ph = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const wob = 1 + 0.16 * Math.sin(a * 2 + ph[0]) + 0.1 * Math.sin(a * 3 + ph[1]) + 0.06 * Math.sin(a * 5 + ph[2]);
      const px = Math.cos(a) * rx * wob * k;
      const pz = Math.sin(a) * rz * wob * k;
      if (i === 0) sh.moveTo(px, pz);
      else sh.lineTo(px, pz);
    }
    return sh;
  };
  const halo = new THREE.Mesh(new THREE.ShapeGeometry(outline(1.28)), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  const water = new THREE.Mesh(
    new THREE.ShapeGeometry(outline(1)),
    new THREE.MeshPhongMaterial({ color: 0x182422, specular: 0x34465a, shininess: 50, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 }),
  );
  for (const [p, dy] of [[halo, 0.008], [water, 0.012]] as const) {
    p.rotation.set(-Math.PI / 2, 0, rot);
    p.position.set(x, y + dy, z);
    p.renderOrder = 2;
    p.userData.noShadow = true;
    kit.group.add(p);
  }
  kit.zone('water', (px, pz) => {
    const c = Math.cos(-rot);
    const s = Math.sin(-rot);
    const lx = (px - x) * c - (pz - z) * s;
    const lz = (px - x) * s + (pz - z) * c;
    return (lx / rx) ** 2 + (lz / rz) ** 2 < 0.85;
  });
  return water;
}

// O CHÃO ENCHARCADO: onde a água junta sem fazer poça (o canto para onde o chão escorre, o pé de um dreno, embaixo de uma junta que pinga). A
// pedra fica MAIS ESCURA e com o brilho frio da água (o reflexo anda com o jogador), numa mancha de borda irregular que some em degradê (o
// pontilhado do pós-processo faz a borda); as lajes continuam aparecendo por baixo. O piso vira 'wet' (o passo molhado: docs/cap2/som.md).
// (x, z) = o meio; rx, rz = os raios; `rot` gira a mancha. Ponha o meio DENTRO do canto ou da parede de onde a água vem: a mancha nasce dali.
const wetTex = new Map<number, THREE.CanvasTexture>();
function wetTexture(seed: number) {
  const hit = wetTex.get(seed);
  if (hit) return hit;
  const r = rng(seed * 61 + 3);
  const N = 64;
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  const t = canvasTex(N, N, (g) => {
    const img = g.createImageData(N, N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const u = (x + 0.5) / N - 0.5;
        const v = (y + 0.5) / N - 0.5;
        const a = Math.atan2(v, u);
        const edge = 0.5 * (1 + 0.14 * Math.sin(a * 3 + ph[0]) + 0.09 * Math.sin(a * 5 + ph[1]) + 0.05 * Math.sin(a * 9 + ph[2]));
        const d = Math.hypot(u, v) / edge; // (0 no meio, 1 na borda)
        const grain = 0.08 * Math.sin(x * 0.9 + ph[3]) * Math.sin(y * 0.7 + ph[0]);
        const k = Math.max(0, Math.min(1, (1 - d) * 1.6 + grain));
        const o = (y * N + x) * 4;
        const al = Math.round(Math.min(0.62, k * 0.62) * 255); // (o `alphaMap` lê o verde)
        img.data[o] = al;
        img.data[o + 1] = al;
        img.data[o + 2] = al;
        img.data[o + 3] = 255;
      }
    g.putImageData(img, 0, 0);
  });
  t.magFilter = THREE.LinearFilter; // (o degradê é da mancha; o pixel do jogo vem do pós-processo)
  t.minFilter = THREE.LinearFilter;
  t.colorSpace = THREE.NoColorSpace;
  wetTex.set(seed, t);
  return t;
}
export function wetPatch(kit: Kit, x: number, y: number, z: number, rx: number, rz: number, seed = 1, rot = 0) {
  const mat = new THREE.MeshPhongMaterial({ color: 0x0a1110, alphaMap: wetTexture(seed), transparent: true, depthWrite: false, specular: 0x3c4e5c, shininess: 34, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * rx, 2 * rz), mat);
  p.rotation.set(-Math.PI / 2, 0, rot);
  p.position.set(x, y + 0.006, z);
  p.renderOrder = 1;
  p.userData.noShadow = true;
  kit.group.add(p);
  kit.zone('wet', (px, pz) => {
    const c = Math.cos(-rot);
    const s = Math.sin(-rot);
    const lx = (px - x) * c - (pz - z) * s;
    const lz = (px - x) * s + (pz - z) * c;
    return (lx / rx) ** 2 + (lz / rz) ** 2 < 0.7;
  });
  return p;
}

// ── O FURO ESTREITO ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Os furos do capítulo 2 (a face 4) são da MESMA família dos 21 (o mesmo aro de pedra lavrada, redondos, com o céu lá em cima, para o jogador
// saber o que contar), só que mais estreitos e mais compridos: a borda ficou mais longe da superfície. O facho é fino e frio, e por ele também
// entra a água da chuva (a sala põe a poça embaixo e o limo em volta, na luz). (x, z) = o centro; `y` = o teto; `floorY` = o chão embaixo.
// Quem usar numa sala do jogo marca o furo em `Room.skyHoles` (a contagem dos 21: DIRECAO_DE_ARTE.md §9).
export function narrowHole(kit: Kit, x: number, z: number, y: number, o: { r?: number; tube?: number; floorY?: number; light?: number } = {}) {
  const r = o.r ?? 0.5;
  const tube = o.tube ?? 3.4;
  const floorY = o.floorY ?? 0;
  holeRim(kit, x, z, y, r);
  const tubeM = kit.brick([(2 * Math.PI * r) / 1.2, tube / 1.2], 0.6, 47);
  tubeM.side = THREE.BackSide;
  kit.group.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, tube, 16, 1, true).translate(x, y + tube / 2, z), tubeM));
  const sky = new THREE.Mesh(new THREE.CircleGeometry(r + 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xc8d4e0, fog: false }));
  sky.rotation.x = Math.PI / 2;
  sky.position.set(x, y + tube, z);
  kit.group.add(sky);
  kit.light(x, y - 0.6, z, 0xaabce0, o.light ?? 16).shadow = true;
  kit.beamDust(x, z, r * 0.85, floorY + 0.25, y - 0.2, 22, 0xd8e4f4, 0.045); // (o facho é fraco: de perto, mais forte, ele virava uma coluna cinza sólida)
}

// ── A PLACA DE PRESSÃO (gramática de puzzle: a MESMA do construtor fire.ts, com a mesma cara em todos os capítulos) ─────────────────────────
export function pressurePlate(kit: Kit, x: number, y: number, z: number) {
  kit.zone('plate', (px, pz) => Math.abs(px - x) < 0.7 && Math.abs(pz - z) < 0.7);
  const side = lambert(null, 0x3a3638);
  kit.box(1.4, 0.07, 1.4, [side, side, lambert(plateTexture()), side, side, side], x, y + 0.035, z);
  kit.contact(x, z, 1.8, 1.8, y);
  return box(x - 0.7, y, z - 0.7, x + 0.7, y + 0.07, z + 0.7);
}
