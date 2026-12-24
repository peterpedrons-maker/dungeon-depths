// A ARTE DO MUSEU DOS NOMES DE VOLTA e do corredor do elevador (docs/cap4/arte.md, «O Museu dos Nomes»). Só com `CAP4`: quem chama são o
// bibMuseu.ts e o bibElevador.ts. Aqui não há regra nenhuma: só a pedra, o ferro, a madeira, o papel e o pó. As medidas que o puzzle usa (o prato,
// a lápide, o vão) vêm de lá.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Inscription } from '../inscription';
import { lambert, type Kit } from '../kit';
import { Batch } from '../peso';
import { pintaObra } from '../coisas';
import { relevo } from '../patina';
import { ALTURA, coisa, crateTexture } from '../textures';
import type { Box, Rect } from '../types';
import { blocoGeo, caixaM } from './c4kit';

// A PEDRA SEM JUNTA: a textura da pedra lavrada (4,8 m, fiadas de 60 cm) mostra a argamassa entre um bloco e outro; numa peça de meio metro, uma
// junta no lugar errado lê como racha. Cada peça daqui é talhada de UM bloco só da textura: [o x do meio, o y do meio] em px, e a face inteira cabe
// nele (até 1,3 × 0,56 m)
const BLOCOS = { areia: [248, 352], cinza: [430, 288], azul: [290, 96], claro: [66, 223], escuro: [310, 160] } as const;
export type Bloco = keyof typeof BLOCOS;
export function deUmBloco<G extends THREE.BufferGeometry>(geo: G, b: Bloco, du = 0, dv = 0): G {
  const [cx, cy] = BLOCOS[b];
  const u0 = (cx / 512) * 4;
  const v0 = (1 - cy / 512) * 4;
  geo.computeBoundingBox();
  const m = geo.boundingBox!.getCenter(new THREE.Vector3());
  const p = geo.attributes.position as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) - m.x, p.getY(i) - m.y, p.getZ(i) - m.z];
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const [a, c] = ay >= ax && ay >= az ? [x, -z] : ax >= az ? [n.getX(i) > 0 ? -z : z, y] : [n.getZ(i) > 0 ? x : -x, y];
    uv.setXY(i, u0 + (a + du) / 1.2, v0 + (c + dv) / 1.2);
  }
  uv.needsUpdate = true;
  return geo;
}

export interface MatsMuseu {
  pedra: THREE.MeshLambertMaterial;
  funda: THREE.MeshLambertMaterial; // a mesma pedra, no fundo do vão (na sombra)
  tabua: THREE.MeshLambertMaterial; // a das contas: escura, para a cal saltar
  ferro: THREE.MeshLambertMaterial;
  latao: THREE.MeshLambertMaterial;
}
export function matsMuseu(kit: Kit): MatsMuseu {
  const tom = (k: number, r = 1, g = 1, b = 1) => {
    const m = kit.slab.clone();
    m.color.setRGB(m.color.r * k * r, m.color.g * k * g, m.color.b * k * b);
    return m;
  };
  return { pedra: kit.slab, funda: tom(0.3), tabua: tom(0.36, 0.92, 0.96, 1.08), ferro: lambert(null, 0x4a4a54), latao: lambert(null, 0x8a6a3a) };
}
const em = (B: Batch, mat: THREE.Material, geo: THREE.BufferGeometry, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  B.add(m);
};

// ══ O PEDESTAL ══ base em dois degraus, o fuste com o vão na frente entre dois montantes, a mesa em cima. No vão correm dois trilhos de ferro: a
// lápide desliza neles. `cego`: o plinto do Átrio, o mesmo pedestal com a frente fechada (nunca teve nome)
export function pedestal(B: Batch, M: MatsMuseu, x: number, z: number, s: number, i: number, cego = false) {
  const P = (w: number, h: number, d: number, y: number, dz: number, b: Bloco = 'areia', dx = 0) => em(B, M.pedra, deUmBloco(blocoGeo(w, h, d, i * 7 + y * 31 + dx * 5), b, ((i * 37) % 7) * 0.05 - 0.15, 0), x + dx, y, z + s * dz);
  P(0.67, 0.08, 0.67, 0.04, 0, 'cinza');
  P(0.61, 0.05, cego ? 0.61 : 0.47, 0.105, cego ? 0 : -0.07, 'cinza');
  P(0.55, 0.61, cego ? 0.55 : 0.455, 0.435, cego ? 0 : -0.0475);
  if (cego) {
    P(0.61, 0.035, 0.61, 0.7425, 0, 'cinza');
  } else {
    P(0.61, 0.035, 0.47, 0.7425, -0.07, 'cinza');
    for (const e of [-1, 1]) P(0.07, 0.68, 0.12, 0.42, 0.24, 'areia', e * 0.265);
    // o fundo do vão, na pedra escura, e os trilhos
    em(B, M.funda, deUmBloco(new THREE.BoxGeometry(0.46, 0.55, 0.012), 'escuro'), x, 0.48, z + s * 0.185);
    em(B, M.funda, deUmBloco(new THREE.BoxGeometry(0.46, 0.13, 0.012), 'escuro'), x, 0.142, z + s * 0.185);
    P(0.44, 0.075, 0.055, 0.1175, 0.2135, 'cinza'); // (a soleira do fundo, atrás da lápide: é nela que a folha se apoia)
    for (const e of [-1, 1]) {
      em(B, M.ferro, new THREE.BoxGeometry(0.02, 0.68, 0.03), x + e * 0.221, 0.42, z + s * 0.232);
      em(B, M.latao, new THREE.BoxGeometry(0.045, 0.024, 0.022), x + e * 0.262, 0.42, z + s * 0.305); // (o meio)
    }
  }
  P(0.65, 0.04, 0.65, 0.78, 0, 'cinza');
}

// ══ O PRATO ══ a laje com uma cinta de latão em volta e a haste de ferro (a parte de baixo dela fica dentro da pedra). A laje sai à parte: é a
// superfície do Posicionar
export function prato(kit: Kit, M: MatsMuseu, w: number, h: number) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(deUmBloco(new THREE.BoxGeometry(w - 0.02, h, w - 0.02), 'claro'), kit.slab);
  p.position.y = -h / 2;
  p.receiveShadow = true;
  const cinta: THREE.BufferGeometry[] = [];
  for (const e of [-1, 1]) {
    cinta.push(new THREE.BoxGeometry(w, h * 0.62, 0.012).translate(0, -h * 0.55, e * (w / 2 - 0.006)));
    cinta.push(new THREE.BoxGeometry(0.012, h * 0.62, w - 0.024).translate(e * (w / 2 - 0.006), -h * 0.55, 0));
  }
  const c = new THREE.Mesh(mergeGeometries(cinta)!, M.latao);
  const haste = new THREE.Mesh(mergeGeometries([new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), new THREE.CylinderGeometry(0.15, 0.12, 0.03, 8).translate(0, 0.135, 0)])!, M.ferro);
  haste.position.y = -h - 0.15;
  g.add(p, c, haste);
  return { g, p };
}

// ══ A LÁPIDE ══ a pedra do nome, com a argola de cada tirante em cima. Os tirantes somem na mesa do pedestal: encurtam quando ela sobe
export function lapide(kit: Kit, M: MatsMuseu, L: { w: number; h: number }, s: number, i: number) {
  const g = new THREE.Group();
  const pedra = new THREE.Mesh(deUmBloco(blocoGeo(L.w, L.h, 0.05, 50 + i), 'cinza', ((i * 23) % 5) * 0.06 - 0.12), kit.slab);
  pedra.position.z = s * 0.272;
  const ferros: THREE.BufferGeometry[] = [];
  for (const e of [-1, 1]) {
    ferros.push(new THREE.BoxGeometry(0.024, 0.024, 0.012).translate(e * (L.w / 2 - 0.012), 0, s * 0.3)); // (no meio, batem com os da pedra)
  }
  g.add(pedra, new THREE.Mesh(mergeGeometries(ferros)!, M.latao));
  const fio = new THREE.Mesh(mergeGeometries([-1, 1].map((e) => new THREE.BoxGeometry(0.018, 1, 0.018).translate(e * 0.13, 0.5, s * 0.266)))!, M.ferro);
  fio.position.y = L.h / 2 - 0.01;
  g.add(fio);
  return { g, estica: (y: number, teto: number) => void (fio.scale.y = Math.max(0.012, teto - y - L.h / 2 + 0.012)) };
}

// ══ A TÁBUA DE UMA CONTA ══ três fiadas de pedra escura, uma por linha, com um beiral em cima e um peitoril embaixo. Nada de moldura (é a marca do
// confirmado) nem de casa em volta do número (um ponto num quadrado é a palavra COISA): as linhas se separam pela junta entre as fiadas
export function tabuaConta(pai: THREE.Object3D, M: MatsMuseu, WX: number, z: number, linhas: number[], passo: number) {
  const juntas = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const poe = (mat: THREE.Material, geo: THREE.BufferGeometry) => juntas.set(mat, [...(juntas.get(mat) ?? []), geo]);
  linhas.forEach((y, i) => poe(M.tabua, deUmBloco(blocoGeo(0.06, passo - 0.02, 1.26, 90 + i), 'cinza', i * 0.02 - 0.02).translate(WX - 0.03, y, z)));
  const alto = linhas[0] + passo / 2;
  const baixo = linhas[linhas.length - 1] - passo / 2;
  poe(M.pedra, deUmBloco(blocoGeo(0.13, 0.09, 1.42, 5), 'areia').translate(WX - 0.065, alto + 0.05, z));
  poe(M.pedra, deUmBloco(blocoGeo(0.1, 0.07, 1.36, 6), 'areia').translate(WX - 0.05, baixo - 0.03, z));
  juntas.forEach((gs, mat) => {
    const m = new THREE.Mesh(mergeGeometries(gs)!, mat);
    m.receiveShadow = true;
    pai.add(m);
  });
}
// O PONTO E O ANEL DE UM ALGARISMO, refeitos: a cal descascada em manchas (inscription.ts) morde um símbolo tão pequeno (um anel mordido vira um C, um
// ponto mordido parece um anel), e o traço engordado quase fecha o miolo do anel. Aqui a cal é inteira, com uns grãos gastos, e o miolo tem 13 px (as
// mipmaps nascem deste desenho, quando a textura sobe para a placa)
function limpa(p: Inscription['panels'][number]) {
  const c = p.mat.map?.image as HTMLCanvasElement | undefined;
  const g = c?.getContext('2d');
  if (!c || !g || (p.id !== 'n0' && p.id !== 'n1')) return;
  const [x, y] = [c.width / 2, c.height / 2];
  const q = (r: number, cor: string) => {
    g.fillStyle = cor;
    g.fillRect(x - r, y - r + 2, 2 * r, 2 * r - 4);
    g.fillRect(x - r + 2, y - r, 2 * r - 4, 2 * r);
  };
  const r = p.id === 'n0' ? 11 : 9;
  q(r, '#f1ebd9');
  for (let i = 0; i < 14; i++) {
    g.fillStyle = '#bab09a';
    g.fillRect(x - r + 1 + ((i * 7) % (2 * r - 3)), y - r + 1 + ((i * 11) % (2 * r - 3)), 1 + (i % 2), 1);
  }
  if (p.id === 'n0') q(7, '#15110f');
}
// os algarismos de uma linha (todos os painéis menos o último) crescem `k` vezes e se alinham em coluna, as unidades embaixo das unidades; a palavra
// na coluna dela. O ZERO é um anel pequeno e o UM um ponto do mesmo tamanho: a 5 m, no tamanho das palavras, o anel se fechava
export function alinhaConta(ins: Inscription, z: number, k: number, colNum: number, passoNum: number, colPal: number) {
  const n = ins.panels.length;
  ins.panels.forEach((p, i) => {
    if (i === n - 1) p.mesh.position.z = z + colPal;
    else {
      p.mesh.geometry.scale(k, k, 1); // (na geometria, não na escala: a luz da palavra, firefx.ts, copia a geometria)
      p.mesh.position.z = z + colNum - (n - 2 - i) * passoNum;
      limpa(p);
    }
  });
}

// ══ A FOLHA dela, no vão ══ o papel dobrado em três, manchado, com a beira comida; a tinta que passou para o verso não se lê
function papel() {
  const c = document.createElement('canvas');
  c.width = 34;
  c.height = 44;
  const g = c.getContext('2d')!;
  let q = 77;
  const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  const tons = ['#e2c794', '#d8b880', '#cba86e', '#b48f58'];
  for (let y = 0; y < 44; y++)
    for (let x = 0; x < 34; x++) {
      const beira = Math.min(x, 33 - x, y, 43 - y);
      if (beira === 0 && r() < 0.45) continue;
      const mancha = Math.hypot((x - 25) / 9, (y - 34) / 8);
      let t = beira < 2 ? 2 + (r() < 0.4 ? 1 : 0) : r() < 0.12 ? 0 : 1;
      if (mancha < 1 && mancha > 0.78) t = 2;
      if (y === 15 || y === 29) t = 3;
      if (y === 16 || y === 30) t = 0;
      g.fillStyle = tons[t];
      g.fillRect(x, y, 1, 1);
    }
  g.fillStyle = 'rgba(94, 66, 40, 0.45)';
  for (const y of [7, 10, 13, 20, 23, 26]) for (let x = 5; x < 27 - ((y * 5) % 9); x++) if (r() < 0.62) g.fillRect(x, y + (r() < 0.2 ? 1 : 0), 1, 1);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function folhaNoVao(x: number, y0: number, z: number, s: number) {
  const g = new THREE.Group();
  g.position.set(x, y0, z);
  g.rotation.set(0, s > 0 ? 0 : Math.PI, 0);
  const geo = new THREE.PlaneGeometry(0.17, 0.22, 1, 6);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setZ(i, [0, 0.008, 0, -0.004, 0, 0.01, 0.004][Math.floor(i / 2)]); // (as dobras)
  geo.computeVertexNormals();
  geo.translate(0, 0.11, 0);
  const mapa = papel();
  const mat = new THREE.MeshLambertMaterial({ map: mapa, emissive: 0xf4e6cc, emissiveMap: mapa, emissiveIntensity: 0, alphaTest: 0.5, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.z = 0.07;
  m.userData.noCollide = true;
  g.add(m);
  // a lápide a segurava de pé contra o fundo: quando sobe, a folha se solta, tomba um palmo para a frente e se aquieta
  let a = 0;
  let v = 0;
  return {
    g,
    update(dt: number, k: number) {
      const quer = k > 0.55 ? 0.26 : 0;
      const d = Math.min(dt, 0.05);
      v += (quer - a) * 60 * d - v * 6 * d;
      a = Math.max(0, a + v * d);
      m.rotation.x = a;
      mat.emissiveIntensity = Math.max(0, k) * 0.6;
    },
  };
}

// ══ O PÓ ══ a pedra que não corria há muito tempo solta pó da fresta de cima quando a lápide começa a andar; um punhado só, para o pedestal que se
// mexeu por último
export function poDaFresta(pai: THREE.Object3D, n = 34) {
  const pos = new Float32Array(n * 3).fill(-50);
  const vel: number[] = [];
  const vida = new Float32Array(n);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xb8a68c, size: 0.014, transparent: true, opacity: 0.8, depthWrite: false }));
  pts.frustumCulled = false;
  pts.visible = false;
  pts.userData.noCollide = true;
  pai.add(pts);
  let vivo = 0;
  return {
    solta(x: number, y: number, z: number, w: number) {
      for (let i = 0; i < n; i++) {
        pos.set([x + (Math.random() - 0.5) * w, y - Math.random() * 0.02, z + (Math.random() - 0.5) * 0.05], i * 3);
        vel[i] = -0.05 - Math.random() * 0.25;
        vida[i] = Math.random() * 0.5; // (cai aos poucos)
      }
      vivo = 2.2;
      pts.visible = true;
    },
    update(dt: number) {
      if (vivo <= 0) return;
      vivo -= dt;
      for (let i = 0; i < n; i++) {
        if ((vida[i] -= dt) > 0) continue;
        if (pos[i * 3 + 1] <= 0.02) continue;
        vel[i] -= 1.1 * dt;
        pos[i * 3 + 1] = Math.max(0.02, pos[i * 3 + 1] + vel[i] * dt);
        pos[i * 3] += Math.sin(vivo * 7 + i) * 0.02 * dt;
      }
      geo.attributes.position.needsUpdate = true;
      (pts.material as THREE.PointsMaterial).opacity = Math.min(0.8, vivo);
      if (vivo <= 0) pts.visible = false;
    },
  };
}

// ══ O CORREDOR DO ELEVADOR ══ um lugar de passagem de carga: o teto escorado com madeira, um lampião na parede (é ele que ilumina), a corda do
// poço enrolada no gancho, um caixote e dois sacos do lado que não estorva. Nada escrito
export function corredorServico(kit: Kit, o: { x0: number; x1: number; z: number; L: number; HC: number; boxes: Box[]; rects: Rect[] }) {
  const { x0, x1, z, L, HC } = o;
  const V = (x: number, y: number, zz: number) => new THREE.Vector3(x, y, zz);
  const B = new Batch();
  // (a madeira da obra, com o veio: `madeira` em pé, `deitada` ao comprido, `escura` as tábuas de cima)
  const obra = (emPe: boolean, cor: number) => {
    const t = coisa(`obra${emPe}`, () => pintaObra(emPe), 2.4, true);
    return relevo(new THREE.MeshLambertMaterial({ map: t, bumpMap: ALTURA.get(t)!, bumpScale: 2.4, color: cor }));
  };
  const madeira = obra(true, 0xd8c0a4);
  const deitada = obra(false, 0xd8c0a4);
  const escura = obra(false, 0x9a8670);
  const ferro = lambert(null, 0x3a3a42);
  const corda = lambert(null, 0x9a7e52);
  const saco = lambert(null, 0x7c6848);
  const cx = (x0 + x1) / 2;
  // o escoramento: três quadros (viga, dois pés-direitos rentes à parede, as mãos-francesas), e duas tábuas ao comprido por cima
  for (const x of [cx - 1.75, cx, cx + 1.75]) {
    em(B, deitada, caixaM(0.16, 0.16, 2 * L, x * 3), x, HC - 0.13, z); // (quina viva: um chanfro aqui pegava a luz do lampião numa risca acesa)
    for (const s of [-1, 1]) {
      em(B, madeira, caixaM(0.14, HC - 0.21, 0.09, x * 5 + s), x, (HC - 0.21) / 2, z + s * (L - 0.045));
      const mf = new THREE.BoxGeometry(0.08, 0.42, 0.07).rotateX(s * 0.78);
      em(B, escura, mf, x, HC - 0.36, z + s * (L - 0.2));
      o.boxes.push({ min: V(x - 0.07, HC - 0.5, s < 0 ? z - L : z + L - 0.34), max: V(x + 0.07, HC, s < 0 ? z - L + 0.34 : z + L) }); // (o dado bate no escoramento)
    }
    o.boxes.push({ min: V(x - 0.08, HC - 0.21, z - L), max: V(x + 0.08, HC, z + L) });
  }
  for (const dz of [-0.7, 0.05, 0.74]) em(B, escura, caixaM(x1 - x0 - 0.26, 0.05, 0.24, dz * 9), cx + 0.12, HC - 0.025, z + dz);
  // o lampião: o braço chumbado no pé-direito do meio, a gaiola, o vidro
  const lx = cx;
  const lz = z - L + 0.36;
  const ly = 2.09;
  const gaiola: THREE.BufferGeometry[] = [];
  const g = (w: number, h: number, d: number, x: number, y: number, zz: number) => gaiola.push(new THREE.BoxGeometry(w, h, d).translate(x, y, zz));
  g(0.035, 0.035, 0.36, lx, ly + 0.14, z - L + 0.2);
  g(0.1, 0.2, 0.02, lx, ly + 0.1, z - L + 0.1);
  g(0.02, 0.1, 0.02, lx, ly + 0.08, lz);
  g(0.18, 0.025, 0.18, lx, ly + 0.02, lz);
  g(0.18, 0.03, 0.18, lx, ly - 0.2, lz);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g(0.018, 0.2, 0.018, lx + a * 0.075, ly - 0.09, lz + b * 0.075);
  const lampiao = new THREE.Mesh(mergeGeometries(gaiola)!, new THREE.MeshBasicMaterial({ color: 0x17161a }));
  lampiao.userData.noShadow = true;
  kit.group.add(lampiao);
  const chama = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  chama.scale.set(0.12, 0.11, 1);
  chama.position.set(lx, ly - 0.1, lz);
  kit.group.add(chama);
  const halo = kit.flameGlow(lx, ly - 0.08, lz, 0.75);
  o.boxes.push({ min: V(lx - 0.1, ly - 0.22, z - L), max: V(lx + 0.1, ly + 0.2, lz + 0.1) });
  // a corda enrolada no gancho, no pé-direito do fundo
  const rx = cx - 1.75;
  em(B, ferro, new THREE.BoxGeometry(0.03, 0.03, 0.14), rx, 1.62, z - L + 0.13);
  for (let i = 0; i < 4; i++) em(B, corda, new THREE.TorusGeometry(0.17 + (i % 2) * 0.02, 0.018, 5, 12).scale(1, 1.25, 1), rx + (i - 1.5) * 0.008, 1.4, z - L + 0.1 + i * 0.022);
  o.rects.push([rx - 0.22, z - L, rx + 0.22, z - L + 0.21]);
  // o caixote e os sacos, no canto do lado de lá, junto da boca do poço
  const kx = x0 + 0.62;
  const kz = z + L - 0.27;
  const cxt = lambert(crateTexture());
  em(B, cxt, new THREE.BoxGeometry(0.5, 0.46, 0.46), kx, 0.23, kz);
  const sac = (x: number, y: number, zz: number, k: number, ry: number) => {
    const geo = new THREE.SphereGeometry(0.2, 9, 7).scale(1.15, 0.72, 0.85).rotateY(ry);
    const pp = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pp.count; i++) if (pp.getY(i) < -0.09) pp.setY(i, -0.09);
    geo.scale(k, k, k);
    geo.computeVertexNormals();
    em(B, saco, geo, x, y + 0.09 * k, zz);
    em(B, corda, new THREE.CylinderGeometry(0.03, 0.045, 0.07, 6), x + Math.cos(ry) * 0.05, y + 0.25 * k, zz);
  };
  sac(kx + 0.56, 0, kz + 0.03, 1.05, 0.3);
  sac(kx - 0.02, 0.46, kz, 0.85, -0.4);
  o.rects.push([kx - 0.25, kz - 0.23, kx + 0.8, z + L, 0.6]);
  o.boxes.push({ min: V(kx - 0.25, 0, kz - 0.23), max: V(kx + 0.25, 0.75, kz + 0.23) }, { min: V(kx + 0.25, 0, kz - 0.18), max: V(kx + 0.8, 0.32, kz + 0.22) });
  kit.contact(kx + 0.25, kz, 1.4, 0.8);
  kit.wear([[x1 + 0.4, z], [cx, z - 0.06], [x0 + 0.2, z]], 1.1);
  for (const m of B.flush(kit, false)) m.castShadow = true;
  let q = 0;
  return {
    luz: V(lx, ly - 0.42, lz + 0.2),
    update(k: number, dt: number) {
      q += dt;
      chama.visible = halo.visible = k > 0;
      chama.material.map = kit.frames[Math.floor(q * 9) % kit.frames.length];
    },
  };
}
