// O PÉ DAS PAREDES (DESIGN.md §267; pedido do Pedro, 22/12: melhorar ainda mais todos os cenários). Onde a parede encontrava o chão havia uma
// linha reta de régua, em toda sala: era o que mais denunciava a caixa. Agora há terra, cascalho e pedrinhas encostados ali (e musgo onde é molhado),
// mais altos nos cantos, acabando em grãos soltos. Só imagem: até 42 cm da parede e 17 cm de altura, sem colisão (o dado, com 22 cm de raio, afunda
// um nada nela). ONDE pode ficar está em `pe.json`, gravado por `node tools/bake_pe.mjs` (as regras: pebake.ts): nunca na frente de uma peça de
// puzzle, escrita, trilha, porta ou degrau. MEXEU na forma de uma sala? Rode a ferramenta de novo.
import * as THREE from 'three';
import { ALTURA, coisa, THEMES } from './textures';
import { pintaTerra } from './coisas';
import { relevo } from './patina';
import { rng } from './pedra';
import DADOS from './pe.json';

type Trecho = [L: number, x0: number, z0: number, x1: number, z1: number, canto0: number, canto1: number];
const PE = DADOS as unknown as Record<string, number[]>;
const MOLHADO = new Set(['umida', 'moss']);
export const chaveCorredor = (pts: ReadonlyArray<readonly [number, number]>, y: number) => `@${pts.map((p) => p.map((v) => Math.round(v * 10)).join(',')).join(';')}|${Math.round(y * 10)}`;

// (os trechos livres de uma sala, para quem mais quiser encostar alguma coisa na parede: velas.ts)
export function* trechosPe(chave: string): Generator<Trecho> {
  const d = PE[chave] ?? [];
  for (let k = 0; k < d.length; k += 7) yield d.slice(k, k + 7) as Trecho;
}

const mats = new Map<string, THREE.MeshLambertMaterial>();
function terra(tema: string) {
  let m = mats.get(tema);
  if (!m) {
    const musgo = MOLHADO.has(tema);
    const t = coisa(`terra${musgo}`, () => pintaTerra(musgo), 2.4, true);
    m = new THREE.MeshLambertMaterial({ map: t, bumpMap: ALTURA.get(t)!, bumpScale: 2.4, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    // a cor do chão dali, mais escura e um pouco mais terrosa
    const f = (THEMES[tema] ?? THEMES.crypt).floor[0];
    m.color.setRGB(((f[0] * 0.8 + 8) / 158) * 0.94, ((f[1] * 0.85 + 9) / 144) * 0.94, ((f[2] * 0.82 + 7) / 126) * 0.9, THREE.SRGBColorSpace); // (nada avermelhado: na paleta, terra vermelha vira brasa)
    relevo(m);
    mats.set(tema, m);
  }
  return m;
}
let pedrinha: THREE.MeshLambertMaterial | null = null;
const TOQUE = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
// os moldes: oito lascas (um icosaedro de pontos puxados), o talo e o chapéu do cogumelo; só pontos e faces (a normal é a da face)
interface Molde { p: number[]; i: number[] }
const g5 = 1.618;
const ICO: Molde = {
  p: [-1, g5, 0, 1, g5, 0, -1, -g5, 0, 1, -g5, 0, 0, -1, g5, 0, 1, g5, 0, -1, -g5, 0, 1, -g5, g5, 0, -1, g5, 0, 1, -g5, 0, -1, -g5, 0, 1].map((v) => v / 1.902),
  i: [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1],
};
const PEDRAS: Molde[] = Array.from({ length: 8 }, (_, k) => {
  const r = rng(4400 + k);
  const p = ICO.p.slice();
  for (let i = 0; i < 12; i++) {
    const j = 0.62 + r() * 0.62;
    for (let c = 0; c < 3; c++) p[i * 3 + c] *= j;
  }
  return { p, i: ICO.i };
});
const anel = (n: number, r: number, y: number) => Array.from({ length: n }, (_, k) => [Math.cos((k / n) * 6.2832) * r, y, Math.sin((k / n) * 6.2832) * r]).flat();
const gomos = (n: number, a: number, b: number) => Array.from({ length: n }, (_, k) => [a + k, b + k, a + ((k + 1) % n), a + ((k + 1) % n), b + k, b + ((k + 1) % n)]).flat();
const TALO: Molde = { p: [...anel(4, 1, 0), ...anel(4, 0.7, 1)], i: gomos(4, 0, 4) };
const CHAPEU: Molde = { p: [...anel(7, 1, 0), ...anel(7, 0.68, 0.68), 0, 1, 0], i: [...gomos(7, 0, 7), ...Array.from({ length: 7 }, (_, k) => [7 + k, 14, 7 + ((k + 1) % 7)]).flat()] };
const ruido = (r: () => number) => {
  const a = Array.from({ length: 5 }, () => ({ f: 0.6 + r() * 3.4, p: r() * 6.28 }));
  return (s: number) => a.reduce((t, w) => t + Math.sin(s * w.f + w.p), 0) / 5; // -1..1, quase sempre perto de 0
};

export function poePe(grupo: THREE.Object3D, chave: string, tema: string) {
  const d = PE[chave];
  if (!d?.length) return;
  const pos: number[] = [];
  const uv: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const lote = { pos: [] as number[], cor: [] as number[], idx: [] as number[] };
  // (um lugar enorme, como a cidade, espalha as pedras mais longe umas das outras; o celular também)
  let total = 0;
  for (let k = 0; k < d.length; k += 7) total += Math.hypot(d[k + 3] - d[k + 1], d[k + 4] - d[k + 2]);
  const ralo = Math.max(1, total / 260) * (TOQUE ? 2 : 1);
  const molhada = MOLHADO.has(tema);
  const tons = (THEMES[tema] ?? THEMES.crypt).stone;
  for (let k = 0; k < d.length; k += 7) {
    const [L, x0, z0, x1, z1, c0, c1] = d.slice(k, k + 7) as Trecho;
    const len = Math.hypot(x1 - x0, z1 - z0);
    // (o sentido do trecho, pebake.ts: a normal da parede fica à direita dele, virada para a sala)
    const tx = (x1 - x0) / len;
    const tz = (z1 - z0) / len;
    const nx = tz;
    const nz = -tx;
    const r = rng(Math.round(x0 * 731 + z0 * 1931 + L * 97 + k * 13) >>> 0);
    const na = ruido(r);
    const nl = ruido(r);
    const u0 = r();
    const q = Math.max(1, Math.round(len / 0.22));
    const b0 = pos.length / 3;
    const ponta = (s: number) => {
      // no meio da parede a terra afina até sumir; no canto ela se junta
      const a = c0 ? 1 + 0.7 * Math.exp(-s * 3) : Math.min(1, s / 0.5);
      const b = c1 ? 1 + 0.7 * Math.exp(-(len - s) * 3) : Math.min(1, (len - s) / 0.5);
      return a * b;
    };
    for (let i = 0; i <= q; i++) {
      const s = (i / q) * len;
      const f = ponta(s);
      const h = Math.max(0.006, Math.min(0.17, (0.075 + 0.13 * na(s)) * f));
      const w = Math.max(0.04, Math.min(0.42, (0.29 + 0.34 * nl(s)) * Math.sqrt(f)));
      for (const [dd, hh] of [[-0.03, 1], [0.24, 0.6], [0.6, 0.2], [1, 0]]) {
        const e = dd < 0 ? dd : dd * w;
        pos.push(x0 + tx * s + nx * e, L + 0.004 + h * hh, z0 + tz * s + nz * e);
        uv.push(u0 + s / 2.4, Math.max(0.01, dd));
        const inc = h / w;
        const nn = 1 / Math.hypot(1, inc);
        nor.push(nx * inc * nn, nn, nz * inc * nn);
      }
      if (i < q)
        for (let c = 0; c < 3; c++) {
          const a = b0 + i * 4 + c;
          idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5);
        }
    }
    // UMA PEDRA (ou um chapéu de cogumelo): os moldes (12 pontos cada) escalados, girados e postos no lote da sala
    const solta = (molde: Molde, sx: number, sy: number, sz: number, gira: number, x: number, y: number, z: number, cor: readonly number[], t: number) => {
      const b = lote.pos.length / 3;
      const ca = Math.cos(gira);
      const sa = Math.sin(gira);
      const c = cor.map((v) => 255 * Math.min(1, (v * t) / 255) ** 2.2); // (a cor do vértice é linear)
      for (let i = 0; i < molde.p.length; i += 3) {
        const X = molde.p[i] * sx;
        const Z = molde.p[i + 2] * sz;
        lote.pos.push(x + X * ca + Z * sa, y + molde.p[i + 1] * sy, z - X * sa + Z * ca);
        lote.cor.push(c[0], c[1], c[2]);
      }
      for (const v of molde.i) lote.idx.push(b + v);
    };
    const pedra = (s: number, e: number, R: number, y = 0) => solta(PEDRAS[Math.floor(r() * PEDRAS.length)], R * (0.9 + r() * 0.8), R * (0.5 + r() * 0.45), R * (0.8 + r() * 0.4), r() * 6.28, x0 + tx * s + nx * e, L + y + R * 0.3 + 0.008, z0 + tz * s + nz * e, tons[Math.floor(r() * tons.length)], 0.78 + r() * 0.42);
    // as pedrinhas: soltas, mais no canto; uma ou outra maior
    for (let s = 0.08 + r() * 0.3; s < len - 0.06; s += (0.1 + r() * r() * 1.4) * ralo) {
      const f = Math.min(1.4, ponta(s));
      if (f < 0.3) continue;
      const R = (0.017 + r() ** 3 * 0.046) * f;
      pedra(s, R + 0.02 + r() * r() * 0.36, R);
    }
    // OS MONTINHOS: a pedra que caiu da parede com os anos, junta num canto (ou, mais raro, no meio de uma parede comprida)
    const montes: number[] = [];
    if (c0 && len > 0.8 && r() < 0.5) montes.push(0.2 + r() * 0.12);
    if (c1 && len > 0.8 && r() < 0.5) montes.push(len - 0.2 - r() * 0.12);
    for (let s = 1.5 + r() * 5; s < len - 1.2; s += 4 + r() * 7) montes.push(s);
    for (const m of montes) {
      const n = 5 + Math.floor(r() * 7);
      for (let i = 0; i < n; i++) {
        const R = i < 2 ? 0.055 + r() * 0.035 : 0.02 + r() * 0.04;
        const e = Math.min(0.4, R + 0.015 + (i < 2 ? r() * 0.07 : r() * 0.3));
        pedra(Math.max(0.05, Math.min(len - 0.05, m + (r() - 0.5) * (i < 2 ? 0.2 : 0.6))), e, R, i === 2 ? 0.07 : 0.02 * r());
      }
    }
    // OS COGUMELOS das salas molhadas: três a sete juntos, pálidos, no escuro do pé da parede (nada que brilhe: não é sinal de nada)
    if (molhada)
      for (let s = 0.6 + r() * 3; s < len - 0.4; s += 2.5 + r() * 6) {
        const n = 3 + Math.floor(r() * 5);
        for (let i = 0; i < n; i++) {
          const h = 0.03 + r() * r() * 0.075;
          const e = 0.03 + r() * 0.13;
          const x = x0 + tx * (s + (r() - 0.5) * 0.24) + nx * e;
          const z = z0 + tz * (s + (r() - 0.5) * 0.24) + nz * e;
          const y = L + 0.03;
          const pe = h * 0.13 + 0.003;
          solta(TALO, pe, h, pe, 0, x, y, z, [186, 176, 150], 0.9);
          const ch = h * 0.42 + 0.008;
          solta(CHAPEU, ch, ch * 0.62, ch, r() * 6.28, x, y + h * 0.9, z, r() < 0.5 ? [150, 122, 92] : [170, 154, 122], 0.8 + r() * 0.3);
        }
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const bota = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(geo, mat);
    m.userData.pe = m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = m.userData.semMateria = true; // (rasteira: sem colisão, fora da planta e sem sombra própria)
    m.receiveShadow = true;
    // (na cidade o lote tem 77 m e dezenas de milhares de triângulos: vai em pedaços, e de cada ponto só se paga o que está no quadro; fatias.ts)
    geo.computeBoundingBox();
    const t = geo.boundingBox!.getSize(new THREE.Vector3());
    if (Math.max(t.x, t.z) > 40 && geo.index!.count > 45000) m.userData.fatias = [Math.ceil(t.x / 40), 1, Math.ceil(t.z / 20)];
    grupo.add(m);
  };
  bota(g, terra(tema));
  if (lote.idx.length) {
    const gp = new THREE.BufferGeometry();
    gp.setAttribute('position', new THREE.Float32BufferAttribute(lote.pos, 3));
    gp.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(lote.cor), 3, true));
    gp.setIndex(lote.idx);
    pedrinha ??= new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xffffff, flatShading: true });
    bota(gp, pedrinha);
  }
}
