// A ARTE DA VOLTA A «O ARQUIVO ALTO» (a gema 4 do capítulo 6; docs/cap6/arte.md; docs/cap6/puzzles.md §18.7 diz o que não se mexe). Só existe com `c2arquivoVolta.ts`.
// Para que serve: a Casa guarda atrás da estela da lei o que a lei não diz. É uma peça de arquivo como as outras: uma tábua de pedra, só que do tamanho de uma porta, que desce
// entre dois trilhos. Quem a segura em cada entalhe são duas linguetas de ferro; onde ela roçou, a pedra está riscada; o pó de anos está em cima dela e cai quando ela desce.
// Dentro do nicho, a gema está pousada em tábuas do arquivo. Nada aqui tem luz própria antes de a tábua de madeira sair.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Kit } from '../kit';
import { Batch, type PesoMats } from '../peso';
import { ST } from '../arch';
import { FLAME_H, FLAME_W } from '../textures';

export interface MatsVolta {
  M: PesoMats;
  madeira: THREE.Material;
  deitadas: THREE.Material; // as tábuas em pilha
  gasta: THREE.Material; // a face de uma tábua
  geoMadeira(w: number, h: number, e: number): THREE.BufferGeometry; // (a madeira das doze: a face, e o topo serrado nos lados)
  geoCinza(w: number, h: number, e: number): THREE.BufferGeometry;
  cinza: THREE.Material;
}
export interface MedidasVolta {
  x: number; nicho: number; passo: number; meia: number; pe: number; topo: number; folga: number; grossa: number; vao: readonly number[];
  entalhes: number; Z: number; ZL: number; // (as costas da estela; o meio da laje)
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sorte = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function tela(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// o que os anos deixaram na laje (53 pontos por metro, como a lisa): os riscos de roçar, a prumo, junto das beiras; o pó, claro, a escorrer do alto; o pé sujo. Sem moldura e sem
// nada que lembre letra
function gasto(w: number, h: number, seed: number) {
  const [W, H] = [Math.round(w * 53), Math.round(h * 53)];
  return tela(W, H, (g) => {
    const r = sorte(seed);
    for (let k = 0; k < 46; k++) {
      const borda = r() ** 2 * 9;
      const x = Math.floor(r() < 0.5 ? borda : W - 1 - borda);
      const y = Math.floor(r() * H * 0.8);
      g.fillStyle = r() < 0.6 ? 'rgba(12,14,13,0.42)' : 'rgba(205,212,202,0.22)';
      g.fillRect(x, y, 1, 8 + Math.floor(r() * 34));
    }
    for (let x = 0; x < W; x++) {
      const n = 2 + Math.floor(r() * 6 + (r() < 0.12 ? 9 : 0));
      for (let y = 0; y < n; y++) if (r() < 0.75 - (0.5 * y) / n) (g.fillStyle = 'rgba(178,180,166,0.5)'), g.fillRect(x, y, 1, 1);
    }
    for (let k = 0; k < W * 9; k++) {
      const y = H - 1 - Math.floor(r() ** 2.2 * H * 0.24);
      g.fillStyle = 'rgba(10,11,10,0.24)';
      g.fillRect(Math.floor(r() * W), y, 1, 1);
    }
  });
}
let poT: THREE.CanvasTexture | null = null;
const poNoChao = () =>
  (poT ??= tela(72, 28, (g) => {
    const r = sorte(6121);
    for (let k = 0; k < 520; k++) {
      const [a, d] = [r() * Math.PI * 2, r() ** 0.8];
      g.fillStyle = r() < 0.5 ? 'rgba(134,136,124,0.6)' : 'rgba(96,98,90,0.6)';
      g.fillRect(Math.round(36 + Math.cos(a) * d * 34), Math.round(14 + Math.sin(a) * d * 12), r() < 0.2 ? 2 : 1, 1);
    }
  }));

const porMetro = (g: THREE.BufferGeometry) => {
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / ST, uv.getY(i) / ST);
  return g;
};

// ══ A LAJE ══ uma pedra só, de quinas quebradas, com um dente de cada lado por entalhe; a forma está na altura de baixo (a do quarto)
export function lajeArte(L: MedidasVolta, M: PesoMats) {
  const g = new THREE.Group();
  const [m, d, q] = [L.meia, 0.09, 0.02];
  const sh = new THREE.Shape();
  const dentes = Array.from({ length: L.entalhes }, (_, k) => L.topo - 0.13 - k * L.passo);
  sh.moveTo(-m, L.pe);
  sh.lineTo(m, L.pe);
  // (o dente: chato por baixo, onde a lingueta segura, e inclinado por cima, por onde ela escorrega)
  for (const y of [...dentes].reverse()) for (const [x, yy] of [[m, y - 0.045], [m - d, y - 0.03], [m - d, y + 0.01], [m, y + 0.07]]) sh.lineTo(x, yy);
  sh.lineTo(m, L.topo);
  sh.lineTo(-m, L.topo);
  for (const y of dentes) for (const [x, yy] of [[-m, y + 0.07], [-m + d, y + 0.01], [-m + d, y - 0.03], [-m, y - 0.045]]) sh.lineTo(x, yy);
  sh.closePath();
  const [jx, jy] = L.vao;
  const j = new THREE.Path();
  j.moveTo(-jx, L.nicho - jy);
  j.lineTo(-jx, L.nicho + jy);
  j.lineTo(jx, L.nicho + jy);
  j.lineTo(jx, L.nicho - jy);
  j.closePath();
  sh.holes.push(j);
  const geo = porMetro(new THREE.ExtrudeGeometry(sh, { depth: L.grossa - 2 * q, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelOffset: -q, bevelSegments: 1, curveSegments: 1 }));
  geo.translate(L.x, 0, L.ZL - L.grossa / 2 + q);
  const clara = M.mono.clone(); // (uma pedra só, sem juntas; mais clara que a viga do teto atrás dela: é a silhueta da cabeça que se lê da balança)
  clara.color.setRGB(3.0, 3.35, 3.7); // (e mais fria que os trilhos: à luz das tochas, tudo o resto fica castanho)
  const pedra = new THREE.Mesh(geo, clara);
  pedra.castShadow = pedra.receiveShadow = true;
  g.add(pedra);
  // o gasto, nas costas (as que se veem ao dar a volta): por cima e por baixo da janela, e os dois lados dela
  const alto = L.topo - L.pe - 0.06;
  const mapa = gasto(2 * (m - 0.03), alto, 907);
  const mat = new THREE.MeshLambertMaterial({ map: mapa, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const forma = new THREE.Shape();
  forma.moveTo(-m + 0.03, 0);
  forma.lineTo(m - 0.03, 0);
  forma.lineTo(m - 0.03, alto);
  forma.lineTo(-m + 0.03, alto);
  forma.closePath();
  const fj = new THREE.Path();
  const y0 = L.nicho - jy - L.pe - 0.03 - q;
  fj.moveTo(-jx - q, y0);
  fj.lineTo(-jx - q, y0 + 2 * (jy + q));
  fj.lineTo(jx + q, y0 + 2 * (jy + q));
  fj.lineTo(jx + q, y0);
  fj.closePath();
  forma.holes.push(fj);
  const fg = new THREE.ShapeGeometry(forma);
  const [fp, fu] = [fg.attributes.position, fg.attributes.uv as THREE.BufferAttribute];
  for (let i = 0; i < fp.count; i++) fu.setXY(i, 0.5 + fp.getX(i) / (2 * (m - 0.03)), fp.getY(i) / alto);
  const costas = new THREE.Mesh(fg, mat);
  costas.rotation.y = Math.PI;
  costas.position.set(L.x, L.pe + 0.03, L.ZL - L.grossa / 2 - 0.002);
  costas.renderOrder = 2;
  g.add(costas);
  // o pó de anos em cima dela: uma beira clara, a única coisa clara contra a viga; é por ela que se vê, da balança, a cabeça descer
  const po = new THREE.MeshLambertMaterial({ color: 0xc9ccbe });
  po.color.multiplyScalar(1.7);
  const r = sorte(5407);
  const monte: THREE.BufferGeometry[] = [];
  for (let x = -m + 0.02; x < m - 0.03; ) {
    const w = Math.min(m - 0.02 - x, 0.1 + r() * 0.16);
    const h = 0.02 + r() * 0.022;
    monte.push(new THREE.BoxGeometry(w, h, L.grossa - 0.03).translate(L.x + x + w / 2, L.topo + h / 2 - 0.004, L.ZL));
    x += w;
  }
  g.add(new THREE.Mesh(mergeGeometries(monte)!, po));
  // (e o mesmo pó a escorrer pela frente da cabeça: do lado da balança ela só tem a luz fraca dos lampiões)
  const [fw, fh] = [2 * (m - d) - 0.02, 1.0];
  const vela = tela(Math.round(fw * 53), Math.round(fh * 53), (t) => {
    const [W, H] = [Math.round(fw * 53), Math.round(fh * 53)];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) (t.fillStyle = `rgba(214,220,212,${((r() < 0.8 ? 0.46 : 0.3) - 0.2 * (y / H)).toFixed(2)})`), t.fillRect(x, y, 1, 1);
  });
  const vm = new THREE.MeshLambertMaterial({ map: vela, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  vm.color.multiplyScalar(1.8);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), vm);
  frente.position.set(L.x, L.topo - fh / 2 - 0.02, L.ZL + L.grossa / 2 + 0.002);
  frente.renderOrder = 2;
  g.add(frente);
  return g;
}

// ══ OS TRILHOS ══ dois postes de pedra em três blocos, com cintas de ferro; no alto de cada um, a LINGUETA que cai no dente. `poe(k)`: 0 = fora do caminho, 1 = no dente
export function trilhosArte(kit: Kit, g: THREE.Group, L: MedidasVolta, M: PesoMats) {
  const B = new Batch();
  const PX = L.meia + 0.12;
  const fundo = L.folga + L.grossa + 0.12;
  const zc = L.Z - fundo / 2;
  const clara = M.dressed.clone();
  clara.color.multiplyScalar(1.35);
  const r = sorte(3301);
  for (const s of [-1, 1]) {
    const x = L.x + s * PX;
    B.stone(0.26, 0.16, fundo + 0.08, clara, x, 0.08, zc - 0.04);
    for (const [y0, y1, w] of [[0.16, 1.06, 0.2], [1.075, 1.97, 0.194], [1.985, 2.84, 0.2]]) B.stone(w, y1 - y0, fundo - (0.2 - w), clara, x, (y0 + y1) / 2, zc);
    for (const y of [1.0675, 1.9775]) B.stone(0.17, 0.02, fundo - 0.04, M.ironDark, x, y, zc); // (a junta, calçada de ferro)
    B.stone(0.24, 0.1, fundo + 0.04, clara, x, 2.89, zc);
    // o mancal da lingueta: duas orelhas de ferro no topo do poste
    for (const dz of [-0.1, 0.1]) B.stone(0.12, 0.12, 0.025, M.ironDark, x + s * 0.02, 2.99, L.ZL + dz);
    // as lascas do dente e do pé, no chão entre os trilhos (o jogador não as alcança: estão dentro da barreira da laje)
    for (let k = 0; k < 5; k++) {
      const e = 0.03 + r() * 0.05;
      const c = new THREE.Mesh(new THREE.BoxGeometry(e * 1.5, e * 0.7, e), clara);
      c.position.set(x - s * (0.17 + r() * 0.3), e * 0.3, L.ZL - 0.1 - r() * 0.05);
      c.rotation.set(r() * 0.4, r() * 3, r() * 0.5);
      B.add(c);
    }
  }
  // no pé da estela, de um lado e do outro, tábuas do arquivo que ninguém tornou a pôr na estante (pilhas baixas, em cima do pé dela)
  const pilhas: [number, number][] = []; // (o meio e a altura: a barreira delas)
  for (const [x, n] of [[-1.5, 5], [0.98, 3]]) {
    let y = 0.2;
    for (let k = 0; k < n; k++) {
      const [w, h] = [0.36 + r() * 0.14, 0.045 + r() * 0.03];
      B.stone(w, h, 0.12 + r() * 0.03, k % 2 ? M.dressed : clara, L.x + x + (r() - 0.5) * 0.1, y + h / 2, L.Z - 0.08);
      y += h + 0.006;
    }
    pilhas.push([L.x + x, y]);
  }
  const antes = kit.group.children.length;
  B.flush(kit);
  kit.contact(L.x, L.ZL - 0.06, 2 * PX + 0.7, 1.0);
  for (const c of kit.group.children.slice(antes)) g.attach(c);
  // o pó que ela já largou das outras vezes
  const po = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.58), new THREE.MeshLambertMaterial({ map: poNoChao(), transparent: true, alphaTest: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5 }));
  po.rotation.x = -Math.PI / 2;
  po.position.set(L.x, 0.02, L.ZL - 0.12);
  po.renderOrder = 4;
  g.add(po);
  // as linguetas
  const linguas = [-1, 1].map((s) => {
    const p = new THREE.Group();
    p.position.set(L.x + s * PX, 3.0, L.ZL);
    const f = new THREE.Shape();
    for (const [i, [x, y]] of ([[0.05, 0.035], [0.05, -0.03], [-0.1, -0.03], [-0.19, -0.055], [-0.19, -0.02], [-0.1, 0.035]] as const).entries()) i ? f.lineTo(s * x, y) : f.moveTo(s * x, y);
    f.closePath();
    const e = new THREE.ExtrudeGeometry(f, { depth: 0.09, bevelEnabled: false });
    e.translate(0, 0, -0.045);
    const m = new THREE.Mesh(e, (M.ironDark as THREE.Material).clone());
    (m.material as THREE.Material).side = THREE.DoubleSide;
    p.add(m);
    g.add(p);
    return { p, s };
  });
  return { pilhas, poe: (k: number) => linguas.forEach(({ p, s }) => (p.rotation.z = -s * 0.85 * (1 - k))) };
}

// ══ DENTRO DO NICHO ══ a gema pousada em tábuas do arquivo, e uma de pé atrás; devolve também a tábua de boato que o fecha e a cinza dela
export function nichoArte(nicho: THREE.Group, L: MedidasVolta, a: MatsVolta, TB: { w: number; h: number; e: number; z: number }) {
  // (a dois palmos da luz da gema, a pedra das estantes estourava em branco: aqui é a mesma, no escuro)
  const escura = (m: THREE.Material, k: number) => {
    const c = m.clone() as THREE.MeshLambertMaterial;
    c.color.multiplyScalar(k);
    return c;
  };
  const [pilha, face] = [escura(a.deitadas, 0.45), escura(a.gasta, 0.3)];
  // (o grupo do nicho está de costas: +z dele aponta para quem olha)
  const mete = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rz = 0) => {
    const c = new THREE.Mesh(porCaixa(w, h, d), m);
    c.position.set(x, y, z);
    c.rotation.set(0, ry, rz);
    nicho.add(c);
    return c;
  };
  mete(0.5, 0.05, 0.24, pilha, 0.02, -0.385, 0.15, 0.06);
  mete(0.42, 0.045, 0.22, pilha, -0.03, -0.337, 0.16, -0.12);
  mete(0.36, 0.04, 0.2, pilha, 0.01, -0.294, 0.16, 0.1);
  mete(0.2, 0.46, 0.035, face, 0.235, -0.18, 0.06, 0, 0.09);
  mete(0.13, 0.36, 0.035, face, -0.275, -0.23, 0.05, 0, -0.06);
  const tabua = new THREE.Mesh(a.geoMadeira(TB.w, TB.h, TB.e), escura(a.madeira, 1.7)); // (mais clara que as doze: aqui não chega o lampião das bacias)
  tabua.rotation.y = Math.PI;
  tabua.position.set(L.x, L.nicho, TB.z);
  const cinza = new THREE.Mesh(a.geoCinza(TB.w, 0.3, 0.1), a.cinza);
  cinza.position.set(L.x, L.nicho - 0.41, L.Z - 0.27);
  cinza.visible = false;
  return { tabua, cinza };
}
const porCaixa = (w: number, h: number, d: number) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const [p, n] = [g.attributes.position, g.attributes.normal];
  for (let i = 0; i < uv.count; i++) {
    const lado = Math.abs(n.getX(i)) > 0.5;
    uv.setXY(i, (lado ? p.getZ(i) : p.getX(i)) / ST + 0.3, (Math.abs(n.getY(i)) > 0.5 ? p.getZ(i) : p.getY(i)) / ST + 0.2);
  }
  return g;
};

// ══ O PÓ QUE CAI ══ quando a laje desce: da cabeça dela, por cima da estela (vê-se da balança), e dos dois trilhos. Um desenho, e só enquanto cai
export function poDaLaje(g: THREE.Group, L: MedidasVolta) {
  const N = 130;
  const r = sorte(1777);
  const [pos, vel] = [new Float32Array(N * 3), new Float32Array(N * 3)];
  const de = Array.from({ length: N }, (_, i) => {
    const alto = i < 90;
    return alto ? V(L.x + (r() - 0.5) * 2 * L.meia, 0, L.ZL + (r() < 0.5 ? 1 : -1) * (L.grossa / 2 + 0.02)) : V(L.x + (r() < 0.5 ? -1 : 1) * (L.meia + r() * 0.04), -0.5 - r() * 1.6, L.ZL - 0.09);
  });
  for (let i = 0; i < N; i++) vel.set([(r() - 0.5) * 0.22, 0.12 + r() * 0.3, (de[i].z > L.ZL ? 1 : -1) * (0.05 + r() * 0.22)], i * 3);
  const atraso = Array.from({ length: N }, () => r() * 0.7);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xb4b6a8, size: 0.045, transparent: true, opacity: 0.8, depthWrite: false });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.visible = false;
  g.add(p);
  let t = -1;
  let topo = 0;
  return {
    cai: (y: number) => ((t = 0), (topo = y)),
    anda(dt: number) {
      if (t < 0) return;
      t += dt;
      p.visible = t < 2.4;
      if (!p.visible) return void (t = -1);
      for (let i = 0; i < N; i++) {
        const u = t - atraso[i];
        const y = topo + de[i].y + vel[i * 3 + 1] * Math.max(0, u) - 1.5 * Math.max(0, u) ** 2; // (o pó cai devagar: é ar, não pedra)
        pos[i * 3] = de[i].x + vel[i * 3] * Math.max(0, u);
        pos[i * 3 + 1] = u < 0 ? -9 : Math.max(0.03, y);
        pos[i * 3 + 2] = de[i].z + vel[i * 3 + 2] * Math.max(0, u);
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = 0.8 * Math.min(1, (2.4 - t) / 0.9);
    },
  };
}

// ══ A TÁBUA DO NICHO A ARDER ══ a mesma chama das doze (c2arquivo.ts)
export function chamaDoNicho(kit: Kit, g: THREE.Group, x: number, z: number) {
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  f.center.set(0.5, 0);
  f.visible = false;
  g.add(f);
  const luz = kit.light(x, 1.7, z - 0.35, 0xff8a2a, 0);
  luz.range = 3.5;
  return (k: number, y: number, w: number, t: number) => {
    f.visible = k > 0;
    luz.intensity = 10 * k;
    if (!f.visible) return;
    f.scale.set(w * k, w * k * (FLAME_H / FLAME_W) * 0.7, 1);
    f.position.set(x, y, z - 0.06);
    f.material.map = kit.frame(t * 10, true);
  };
}
