// A RELVA VISTA DE CIMA (o final secreto, plano 12): à volta do manto dobrado e da folha, a dois palmos dos olhos. O campo (casaAberta.ts) está pintado para se ver ao longe; aqui há lâminas de verdade, em pé
// e deitadas, um chão com grão fino, a erva amassada por baixo do pano e do papel, trevos, umas florzinhas, orvalho, e os primeiros pés dela, pisados na erva. Só se vê neste plano.
import * as THREE from 'three';
import { noise3, pxTex } from '../fundo';
import { acaso, entre, limita, passa, V } from './base';
import { ALI, encosta, SOL } from './casaAberta';
import { uT } from './campo';

export interface Pe {
  x: number;
  z: number;
  d: THREE.Vector3; // para onde ele vai
  lado: number;
}
const [X0, X1, Z0, Z1] = [-1.9, 1.9, -0.8, 2.3]; // (m, a partir de ALI) o pedaço de chão
const PX = 160; // (pixels por metro do chão pintado)
const MANTO = { x: 0.02, z: 0.42, w: 0.33, d: 0.23 }; // (meias medidas: amanhece.ts)
const PAPEL = { x: 0, z: -0.08, w: 0.23, d: 0.2 };
const PONTA = { x: 0.42, z: 0.56, w: 0.17, d: 0.13 }; // (o canto do pano que ficou de fora)
const TONS = ['#1d3230', '#2a483e', '#3d624a', '#5a7f56', '#85a068', '#b6c186'];
const VIVO = new THREE.Color(0.94, 1.08, 0.88); // (o céu da manhã é violeta, e puxava o verde escuro para o pardo)
const LETRAS = { w: 0.21, d: 0.135 }; // (o miolo do papel, onde há letra: nenhuma lâmina lhe passa à frente)

// a distância de fora de um rectângulo (negativa lá dentro)
const fora = (x: number, z: number, r: { x: number; z: number; w: number; d: number }) => {
  const [a, b] = [Math.abs(x - r.x) - r.w, Math.abs(z - r.z) - r.d];
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b));
};
// o chão tal como está desenhado (casaAberta.ts: uma malha de 80 por 80 em 92 m), e não como a conta o diz: nada fica enterrado
const CEL = 92 / 80;
const solo0 = (x: number, z: number) => {
  const [i, j] = [Math.floor((x + 46) / CEL), Math.floor((z + 46) / CEL)];
  const [u, v] = [(x + 46) / CEL - i, (z + 46) / CEL - j];
  const e = (a: number, b: number) => encosta((i + a) * CEL - 46, (j + b) * CEL - 46);
  return u + v < 1 ? e(0, 0) + u * (e(1, 0) - e(0, 0)) + v * (e(0, 1) - e(0, 0)) : e(1, 1) + (1 - u) * (e(0, 1) - e(1, 1)) + (1 - v) * (e(1, 0) - e(1, 1));
};
// quão largo é o pé, da ponta (0) ao calcanhar (1), e para que lado foge o meio dele
const sola = (v: number) => {
  const T: [number, number, number][] = [[0, 0.016, 0.006], [0.08, 0.034, 0.005], [0.28, 0.047, 0.003], [0.45, 0.04, 0], [0.62, 0.027, -0.004], [0.78, 0.034, -0.002], [0.92, 0.033, 0], [1, 0.016, 0]];
  let i = 0;
  while (i < T.length - 2 && v > T[i + 1][0]) i++;
  const u = limita((v - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1);
  return [entre(T[i][1], T[i + 1][1], u), entre(T[i][2], T[i + 1][2], u)];
};
const COMPRIDO = 0.29;
// onde está um ponto em relação a um pé: `v` ao longo dele, `s` a folga até à beira (negativa: dentro)
const noPe = (x: number, z: number, p: Pe) => {
  const [a, b] = [x - p.x, z - p.z];
  const v = 0.5 - (a * p.d.x + b * p.d.z) / COMPRIDO;
  const u = (-a * p.d.z + b * p.d.x) * p.lado;
  const [w, m] = sola(limita(v, 0, 1));
  return { v, u, s: Math.max(Math.abs(u - m) - w, Math.max(-v, v - 1) * COMPRIDO) };
};

export function* fazRelva(pes: Pe[], olho: THREE.Vector3, leve: boolean) {
  const g = new THREE.Group();
  const [OX, OZ] = [ALI.x, ALI.z];
  const perto = pes.map((p) => ({ ...p, x: p.x - OX, z: p.z - OZ }));
  const oPe = (x: number, z: number) => perto.reduce((m, p) => Math.min(m, noPe(x, z, p).s), 9);
  // ── as lâminas ── uma tira afilada e curva, escura ao pé
  const uma = (() => {
    const pos: number[] = [];
    const cor: number[] = [];
    const idx: number[] = [];
    const F: [number, number][] = [[0, 1], [0.4, 0.85], [0.75, 0.52], [1, 0]];
    F.forEach(([y, w], i) => {
      for (const s of i < 3 ? [-0.5, 0.5] : [0]) {
        pos.push(s * w, y, 0.55 * y * y);
        const k = entre(0.5, 1.18, y) * (s > 0 ? 1.08 : 0.95);
        cor.push(k, k, k * 0.96);
      }
      if (i && i < 3) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    idx.push(4, 5, 6);
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); // (todas viradas para o céu: a luz é a do chão)
    geo.setIndex(idx);
    return geo;
  })();
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, emissive: 0x0a100e });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 o = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); transformed.z += position.y * position.y * 0.05 * sin(uT * 1.7 + o.x * 3.1 + o.z * 2.3); }')
      // (o avesso da lâmina é tão claro como o direito)
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalMatrix * vec3(0.0, 1.0, 0.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
  };
  mat.customProgramCacheKey = () => 'finais-relva';

  const ms: THREE.Matrix4[] = [];
  const cs: THREE.Color[] = [];
  const sombra: [number, number, number][] = []; // (onde cada uma deita sombra: raiz e comprimento)
  const pontas: number[] = [];
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const [EX, EY] = [V(1, 0, 0), V(0, 1, 0)];
  const p = V();
  const N = leve ? 3600 : 8600;
  // uma lâmina com a raiz em (x;z), deitada `tomba` para o lado `az` (0 = +z): entra se não tapar as letras nem a chave
  const planta = (x: number, z: number, w: number, h: number, az: number, tomba: number, y: number, c: THREE.Color, seme: number) => {
    const m = new THREE.Matrix4().compose(V(OX + x, solo0(OX + x, OZ + z) + 0.008 + y, OZ + z), q.setFromAxisAngle(EY, az).multiply(q2.setFromAxisAngle(EX, tomba)), V(w, h, h));
    for (let k = 1; k <= 8; k++) {
      p.set(0, k / 8, 0.55 * (k / 8) ** 2).applyMatrix4(m);
      // (nunca atravessa o papel nem o pano: ou passa por cima da beira, ou sai de baixo dela)
      const [a, b, y1] = [p.x - OX, p.z - OZ, p.y - ALI.y];
      if (fora(a, b, PAPEL) < 0 && (tomba < 1.4 ? y1 < 0.045 : y1 > 0.004)) return false;
      if (fora(a, b, MANTO) < 0 && (tomba < 1.4 ? y1 < 0.24 : y1 > 0.03)) return false;
      if (fora(a, b, PONTA) < 0 && y1 < 0.09) return false;
      for (const [r, alto, w2, d2] of [[PAPEL, 0.03, LETRAS.w, LETRAS.d], [MANTO, 0.23, MANTO.w - 0.05, MANTO.d - 0.045]] as const) {
        const a = ALI.y + alto;
        const t = (olho.y - a) / Math.max(1e-3, olho.y - p.y); // (o ponto visto daqui, levado à altura do papel, ou do pano)
        const [u, v] = [olho.x + (p.x - olho.x) * t - OX - r.x, olho.z + (p.z - olho.z) * t - OZ - r.z];
        if (Math.abs(u) < w2 && Math.abs(v) < d2) return false;
      }
      // (nem os pés mais próximos: a sola lê-se inteira)
      if (tomba < 1.4)
        for (const o of perto.slice(0, 2)) {
          const a = solo0(OX + o.x, OZ + o.z);
          const t = (olho.y - a) / Math.max(1e-3, olho.y - p.y);
          if (noPe(olho.x + (p.x - olho.x) * t - OX, olho.z + (p.z - olho.z) * t - OZ, o).s < -0.006) return false;
        }
    }
    ms.push(m);
    cs.push(c);
    sombra.push([x, z, h * (1 - 0.5 * tomba)]);
    if (acaso(seme, 91) < 0.02 && tomba < 1.1) pontas.push(p.x, p.y + 0.004, p.z);
    return true;
  };
  const tom = (x: number, z: number, i: number, k = 0) => {
    const v = 2.7 + 1.5 * noise3(x * 1.4, z * 1.4, 5, 4) + 0.8 * noise3(x * 6, z * 6, 9, 4) + (acaso(i, 17) - 0.5) * 2.4 + k;
    const c = new THREE.Color(TONS[limita(Math.round(v), 1, 5)]);
    return c.multiply(VIVO).multiplyScalar(1.22 + 0.36 * acaso(i, 19) + 0.25 * noise3(x * 1.1, z * 1.1, 31, 4));
  };
  const nx = Math.round(Math.sqrt((N * (X1 - X0)) / (Z1 - Z0)));
  const nz = Math.round(N / nx);
  for (let i = 0; i < nx * nz; i++) {
    const x = entre(X0, X1, ((i % nx) + acaso(i, 1)) / nx);
    const z = entre(Z0, Z1, (Math.floor(i / nx) + acaso(i, 2)) / nz);
    const [dm, dp, de] = [fora(x, z, MANTO), fora(x, z, PAPEL), oPe(x, z)];
    if (i % 250 === 249) yield;
    if (dm < 0.004 || dp < 0.004 || de < 0.014) continue;
    const touca = noise3(x * 2.6, z * 2.6, 2, 4); // (cresce em tufos)
    if (acaso(i, 3) > 0.86 + touca) continue;
    // pende toda para o mesmo lado, mais ou menos; junto das coisas foge delas, amassada
    let az = 0.7 + 2.0 * noise3(x * 0.9, z * 0.9, 11, 4) + (acaso(i, 4) - 0.5) * 2.6;
    let tomba = 0.25 + 0.75 * acaso(i, 5) ** 1.3;
    const junto = Math.min(dm, dp, de);
    const f = 1 - passa(junto, 0.02, 0.13);
    if (f > 0) {
      const r = dm < dp && dm < de ? MANTO : dp < de ? PAPEL : perto.reduce((m, o) => (Math.hypot(o.x - x, o.z - z) < Math.hypot(m.x - x, m.z - z) ? o : m), perto[0]);
      const foge = Math.atan2(x - r.x, z - r.z);
      if (acaso(i, 6) < 0.72 * f) (az = foge + (acaso(i, 7) - 0.5) * 1.3), (tomba = entre(tomba, 1.25, 0.8 * f));
    }
    const h = (0.055 + 0.075 * acaso(i, 8) + 0.05 * Math.max(0, touca)) * (leve ? 1.15 : 1) * (1 - 0.25 * f);
    planta(x, z, (0.0065 + 0.0055 * acaso(i, 9)) * (leve ? 1.5 : 1), h, az, tomba, 0.004, tom(x, z, i, touca), i);
  }
  yield;
  // as que ficaram por baixo do pano e do papel, com a ponta de fora; e umas quantas que se levantam por cima da beira
  const beiras = (r: typeof MANTO, n: number, s: number) => {
    for (let i = 0; i < n; i++) {
      const u = acaso(i, s) * 4;
      const t = (u % 1) * 2 - 1;
      const [bx, bz, a] = u < 1 ? [t * r.w, -r.d, Math.PI] : u < 2 ? [r.w, t * r.d, Math.PI / 2] : u < 3 ? [t * r.w, r.d, 0] : [-r.w, t * r.d, -Math.PI / 2];
      const [sx, sz] = [Math.sin(a), Math.cos(a)];
      // (na beira de cá bastam baixas: já se veem por cima dela)
      const cobre = acaso(i, s + 1) < 0.55;
      const k = cobre ? 0.022 + 0.02 * acaso(i, s + 2) : -0.03 * acaso(i, s + 2);
      const [x, z] = [r.x + bx + sx * k, r.z + bz + sz * k];
      if (cobre) planta(x, z, 0.0125, u < 1 ? 0.062 + 0.04 * acaso(i, s + 3) : 0.11 + 0.05 * acaso(i, s + 3), a + Math.PI + (acaso(i, s + 4) - 0.5) * 1.7, (u < 1 ? 0.12 : 0.36) * acaso(i, s + 5) + 0.05, 0.004, tom(x, z, i + s, 0.5).multiplyScalar(0.9), i + s);
      else planta(x, z, 0.009, 0.06 + 0.05 * acaso(i, s + 3), a + (acaso(i, s + 4) - 0.5) * 1.6, 1.42, 0.014, tom(x, z, i + s, -0.5), i + s);
    }
  };
  beiras(MANTO, leve ? 60 : 110, 301);
  yield;
  beiras(PAPEL, leve ? 50 : 90, 401);
  const im = new THREE.InstancedMesh(uma, mat, ms.length);
  ms.forEach((m, i) => (im.setMatrixAt(i, m), im.setColorAt(i, cs[i])));
  im.receiveShadow = true;
  im.frustumCulled = false;
  g.add(im);
  yield;

  // ── o chão ── erva deitada, traço a traço, e a sombra que cada lâmina de pé deita para cá
  const [W, H] = [Math.round((X1 - X0) * PX), Math.round((Z1 - Z0) * PX)];
  const k = document.createElement('canvas');
  k.width = W;
  k.height = H;
  const c = k.getContext('2d')!;
  c.fillStyle = '#2a483e';
  c.fillRect(0, 0, W, H);
  const traco = (x: number, z: number, a: number, n: number, tinta: string) => {
    c.fillStyle = tinta;
    for (let j = 0; j < n; j++) c.fillRect(Math.round((x - X0) * PX + Math.sin(a) * j), Math.round((z - Z0) * PX + Math.cos(a) * j), 1, 1);
  };
  const M = leve ? 15000 : 24000;
  for (let i = 0; i < M; i++) {
    const [x, z] = [entre(X0, X1, acaso(i, 31)), entre(Z0, Z1, acaso(i, 32))];
    const t = 1.4 + 1.3 * noise3(x * 3, z * 3, 21, 4) + 2.2 * (acaso(i, 33) - 0.4) + i / M;
    const junto = Math.min(fora(x, z, MANTO), fora(x, z, PAPEL));
    traco(x, z, 0.7 + 2 * noise3(x * 0.9, z * 0.9, 11, 4) + (acaso(i, 34) - 0.5) * 2.4, 3 + 9 * acaso(i, 35), acaso(i, 36) < 0.035 ? '#4a3d42' : TONS[limita(Math.round(t - (junto < 0.03 ? 1 : 0)), 0, 3)]);
    if (i % 1000 === 999) yield;
  }
  const paraCa = Math.atan2(OX - SOL.x, OZ - SOL.z);
  sombra.forEach(([x, z, h], i) => i % 3 === 0 && traco(x, z, paraCa + (acaso(i, 41) - 0.5) * 0.5, Math.max(2, h * PX * 1.1), acaso(i, 42) < 0.5 ? '#131f22' : '#1d3230'));
  yield;
  const chao = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 48, 40).rotateX(-Math.PI / 2).translate(OX + (X0 + X1) / 2, 0, OZ + (Z0 + Z1) / 2);
  {
    const a = chao.attributes.position as THREE.BufferAttribute;
    const uv = chao.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      a.setY(i, solo0(a.getX(i), a.getZ(i)) + 0.008);
      uv.setXY(i, (a.getX(i) - OX - X0) / (X1 - X0), 1 - (a.getZ(i) - OZ - Z0) / (Z1 - Z0));
    }
    chao.computeVertexNormals();
  }
  // (a beira do pedaço desfaz-se aos bocadinhos no campo)
  const d = c.getImageData(0, 0, W, H);
  for (let j = 0; j < H; j++) {
    if (j % 60 === 59) yield;
    for (let i = 0; i < W; i++) {
      const b = Math.min(i, W - 1 - i, j, H - 1 - j) / PX;
      if (b < 0.4 && b / 0.4 < 0.15 + 0.85 * acaso(i + j * W, 51) * (0.75 + 0.5 * noise3(i * 0.03, j * 0.03, 6, 5))) d.data[(j * W + i) * 4 + 3] = 0;
    }
  }
  c.putImageData(d, 0, 0);
  const pele = (t: THREE.Texture, n: number) => new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, emissive: 0x0a100e, polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -4 * n });
  const solo = new THREE.Mesh(chao, pele(pxTex(k, false), 1));
  solo.material.color.copy(VIVO).multiplyScalar(1.3);
  solo.receiveShadow = true;
  g.add(solo);
  yield;

  // ── os pés ── a sola na erva: dentro, lâminas deitadas no sentido do passo, que apanham a luz; em volta, a beira escura, mais funda do lado do sol
  const [PW, PH] = [32, 64];
  const s = document.createElement('canvas');
  s.width = PW;
  s.height = PH;
  const y = s.getContext('2d')!;
  const [LX, LZ] = [0.16, 0.32];
  for (let j = 0; j < PH; j++)
    for (let i = 0; i < PW; i++) {
      const [u, v] = [((i + 0.5) / PW - 0.5) * LX, (((j + 0.5) / PH - 0.5) * LZ) / COMPRIDO + 0.5];
      const em = (b: number) => {
        const [w, m] = sola(limita(b, 0, 1));
        return b < 0 || b > 1 ? 0.02 : Math.abs(u - m) - w;
      };
      const f = em(v);
      const fio = acaso(i * 7 + Math.floor((j + 9 * acaso(i, 3)) / 9) * 131, 61); // (fios ao comprido)
      if (f > 0.011) continue;
      let t = f > -0.0015 ? '#131f22' : em(v - 0.05) > 0 ? '#1d3230' : em(v + 0.035) > 0 ? '#b6c186' : fio < 0.35 ? '#3d624a' : fio < 0.8 ? '#5a7f56' : '#85a068';
      if (v > 0.5 && v < 0.7 && f < -0.004) t = fio > 0.4 ? '#3d624a' : '#2a483e'; // (a cova do pé pisa menos)
      y.fillStyle = t;
      y.fillRect(i, j, 1, 1);
    }
  const marca = new THREE.InstancedMesh(new THREE.PlaneGeometry(LX, LZ).rotateX(-Math.PI / 2), Object.assign(pele(pxTex(s, false), 3), { side: THREE.DoubleSide }), pes.length);
  const m4 = new THREE.Matrix4();
  pes.forEach((o, i) => {
    const n = V(solo0(o.x - 0.12, o.z) - solo0(o.x + 0.12, o.z), 0.24, solo0(o.x, o.z - 0.12) - solo0(o.x, o.z + 0.12)).normalize();
    const tras = o.d.clone().negate().addScaledVector(n, o.d.dot(n)).normalize();
    const lado = V().crossVectors(n, tras).normalize().multiplyScalar(-o.lado); // (um pé é o espelho do outro)
    marca.setMatrixAt(i, m4.makeBasis(lado, n, tras).setPosition(o.x, solo0(o.x, o.z) + 0.016, o.z));
  });
  marca.receiveShadow = true;
  marca.frustumCulled = false;
  g.add(marca);

  // ── trevos e florzinhas ── em duas ou três manchas, nunca ao pé das letras
  const figura = (n: number, desenho: string[], cores: Record<string, string>) => {
    const e = document.createElement('canvas');
    e.width = e.height = n;
    const z = e.getContext('2d')!;
    desenho.forEach((l, j) => [...l].forEach((ch, i) => cores[ch] && ((z.fillStyle = cores[ch]), z.fillRect(i, j, 1, 1))));
    return pxTex(e, false);
  };
  const trevo = figura(11, ['...aa.aa...', '..aabbbaa..', '..abb.bba..', '...abbba...', '.aa.aba.aa.', 'aabbacabbaa', 'abb.bcb.bba', 'aabbacabbaa', '.aaa.c.aaa.', '.....c.....', '.....c.....'], { a: '#5a7f56', b: '#85a068', c: '#3d624a' });
  const flor = figura(9, ['...ww....', '.w.ww.ww.', '.wwwwwww.', '..wwoow..', 'wwwoooww.', '.wwooowww', '..wwwww..', '.www.wwv.', '..w..wv..'], { w: '#ffffff', v: '#dcd9de', o: '#ffb02e' });
  const deita = (t: THREE.Texture, lado: number, sitios: [number, number, number][], cor: number) => {
    const bons = sitios.filter(([x, z]) => fora(x, z, MANTO) > 0.05 && fora(x, z, PAPEL) > 0.05 && oPe(x, z) > 0.04);
    const f = new THREE.InstancedMesh(new THREE.PlaneGeometry(lado, lado).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, emissive: cor }), bons.length);
    const e = new THREE.Euler();
    bons.forEach(([x, z, h], i) => f.setMatrixAt(i, m4.compose(V(OX + x, solo0(OX + x, OZ + z) + h, OZ + z), q.setFromEuler(e.set(-0.3 + 0.4 * (acaso(i, 71) - 0.5), acaso(i, 72) * 6.28, 0.4 * (acaso(i, 73) - 0.5), 'XYZ')), V(1, 1, 1).multiplyScalar(0.8 + 0.4 * acaso(i, 74)))));
    f.receiveShadow = true;
    f.frustumCulled = false;
    g.add(f);
    return bons;
  };
  const mancha = (n: number, x: number, z: number, r: number, h: number, sem: number) => Array.from({ length: n }, (_, i) => [x + r * (acaso(i, sem) + acaso(i, sem + 1) - 1), z + 0.7 * r * (acaso(i, sem + 2) + acaso(i, sem + 3) - 1), h * (0.7 + 0.5 * acaso(i, sem + 4))] as [number, number, number]);
  deita(trevo, 0.05, [...mancha(15, -0.48, -0.12, 0.2, 0.07, 81), ...mancha(12, 0.72, 0.42, 0.22, 0.07, 86), ...mancha(9, 0.45, 1.2, 0.3, 0.07, 96)], 0x0c1410);
  deita(flor, 0.036, [[-0.44, 0.02, 0.1], [-0.6, -0.2, 0.09], [-0.52, 0.16, 0.11], [0.62, 0.3, 0.11], [0.82, 0.5, 0.1], [0.9, 0.16, 0.1], [0.5, 0.95, 0.1], [-0.3, 1.25, 0.1]], 0x3a383c);

  // ── o orvalho ── na ponta de umas quantas, a tremer com a luz
  if (!leve) {
    const o = new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: 0xffffff, transparent: true, depthWrite: false });
    o.onBeforeCompile = (sh) => {
      sh.uniforms.uT = uT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = 0.5 + 0.5 * sin(uT * 1.9 + position.x * 91.0 + position.z * 57.0);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vB;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a = smoothstep(0.35, 0.8, vB);');
    };
    o.customProgramCacheKey = () => 'finais-gotas';
    const t = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pontas, 3)), o);
    t.frustumCulled = false;
    g.add(t);
  }
  g.visible = false;
  return g;
}
