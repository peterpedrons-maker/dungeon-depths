// A MÃO DE QUEM JOGA (o final secreto, docs/cap7/secreto.md, plano 5). No jogo o dado flutua: a mão dele nunca se vê. A única que o jogo já desenhou é a dos filmes do giz (ui/conto/maoviva.ts),
// e é dela que saem as medidas daqui: a palma, os dedos, as grossuras, e o dado de 0,76 de palma entre eles. O braço vem nu, como o do corpo dele (corpo.ts: a túnica tem manga curta).
// Uma pele só: a forma sai de uma conta de distâncias (os ossos com carne em volta, fundidos à palma) passada a malha uma vez, e dobra com 17 ossos.
// O ESPAÇO DA MÃO (a direita): x para o lado do polegar, y para a ponta dos dedos, z a sair da palma; a largura da palma é 1; (0;0;0) é a raiz dos dedos.
import * as THREE from 'three';
import { limita, passa, V } from './base';

const G = Math.PI / 180;
const BASE = [[0.345, -0.03], [0.118, 0.03], [-0.115, 0], [-0.335, -0.1]];
const OSSO = [[0.46, 0.28, 0.2], [0.5, 0.32, 0.21], [0.46, 0.3, 0.21], [0.36, 0.21, 0.18]];
const GROSSO = [0.124, 0.128, 0.121, 0.104];
const AFINA = [1.04, 1.06, 0.98, 0.88, 0.74]; // a grossura: na raiz, nas duas juntas, no meio da ponta, na ponta
const LEQUE = [16, 3, -10, -24]; // (graus) os dedos abertos em que a pele se faz: longe uns dos outros, para não nascerem colados
const POL = [V(0.26, -0.74, 0.07), V(0.6, -0.44, 0.14), V(0.85, -0.18, 0.18), V(1.04, 0.05, 0.18)]; // o polegar, na mesma hora
const POL_R = [0.18, 0.15, 0.137, 0.105];
const PULSO = V(0, -0.98, 0);
const BRACO = 4.4;

type Tres = [number, number, number];
export interface Mao3 {
  d: Tres[]; // cada dedo: quanto dobra a base, o meio e a ponta (graus)
  a: number[]; // quanto abre para o lado do polegar (graus)
  p: THREE.Vector3[]; // o polegar: as três pontas dos ossos dele
}
export const ABERTA: Mao3 = { d: [[2, 12, 9], [0, 10, 8], [2, 13, 9], [6, 16, 11]], a: [10, 2, -7, -18], p: [V(0.62, -0.42, 0.14), V(0.88, -0.18, 0.24), V(1.05, 0.05, 0.3)] };
export const LARGA: Mao3 = { d: [[-14, 6, 4], [-16, 4, 3], [-13, 6, 4], [-8, 10, 6]], a: [15, 3, -10, -25], p: [V(0.64, -0.42, 0.08), V(0.93, -0.22, 0.1), V(1.14, -0.04, 0.08)] };

const junto = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
// a distância a um osso de grossura variável; `out` = quanto se andou ao longo dele (0..1)
let andou = 0;
const osso = (x: number, y: number, z: number, a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, ach = 1) => {
  const [dx, dy, dz] = [b.x - a.x, b.y - a.y, b.z - a.z];
  const u = limita(((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
  andou = u;
  return Math.hypot(x - a.x - dx * u, y - a.y - dy * u, (z - a.z - dz * u) / ach) - (ra + (rb - ra) * u);
};
const dirDe = (i: number) => V(Math.sin(LEQUE[i] * G), Math.cos(LEQUE[i] * G), 0);
const DEDOS = BASE.map(([x, y], i) => {
  const d = dirDe(i);
  const o = V(x, y, 0);
  const p = [o.clone()];
  for (const l of OSSO[i]) p.push(p[p.length - 1].clone().addScaledVector(d, l));
  p[3].addScaledVector(d, -GROSSO[i] * 0.55);
  return { o, d, p };
});
const META = BASE.map(([x, y], i) => [V([0.12, 0.05, -0.05, -0.13][i], -0.93, 0), V(x, y, 0)]);
const dedo = (i: number, x: number, y: number, z: number) => {
  const { p } = DEDOS[i];
  const r = GROSSO[i];
  let d = 9;
  for (let k = 0; k < 3; k++) d = Math.min(d, osso(x, y, z, p[k], p[k + 1], r * AFINA[k], r * AFINA[k + 1 + (k === 2 ? 1 : 0)]));
  return d;
};
const polegar = (x: number, y: number, z: number) => Math.min(osso(x, y, z, POL[1], POL[2], POL_R[1], POL_R[2]), osso(x, y, z, POL[2], POL[3], POL_R[2], POL_R[3]));
const palma = (x: number, y: number, z: number) => {
  let d = 9;
  for (const [a, b] of META) d = junto(d, osso(x, y, z, a, b, 0.15, 0.135, 1.05), 0.12);
  d = junto(d, osso(x, y, z, V(-0.17, -0.86, 0.03), V(-0.33, -0.26, 0.04), 0.14, 0.115), 0.1); // (a carne do mínimo)
  return junto(d, osso(x, y, z, POL[0], POL[1], 0.185, 0.15), 0.14); // (a do polegar)
};
const braco = (x: number, y: number, z: number) => osso(x, y, z, V(0, -0.86, 0), V(0, -2.6, 0), 0.205, 0.33, 0.8);
const braco2 = (x: number, y: number, z: number) => osso(x, y, z, V(0, -2.6, 0), V(0, -BRACO, 0), 0.33, 0.37, 0.85);
const conta = (x: number, y: number, z: number) => {
  if (y < -1.45) return Math.min(braco(x, y, z), braco2(x, y, z));
  let d = junto(palma(x, y, z), braco(x, y, z), 0.16);
  if (y > -0.35) {
    let q = 9;
    for (let i = 0; i < 4; i++) q = Math.min(q, dedo(i, x, y, z));
    d = junto(d, q, 0.07);
  }
  if (x > 0.3) d = junto(d, polegar(x, y, z), 0.08);
  return d;
};

// ── a malha da conta (redes de superfície: um ponto por casa atravessada) ──
function* pele(): Generator<void, THREE.BufferGeometry> {
  const H = 0.042;
  const [x0, y0, z0] = [-0.78, -BRACO - 0.1, -0.44];
  const [nx, ny, nz] = [Math.ceil(2.02 / H), Math.ceil((1.18 - y0) / H), Math.ceil(0.96 / H)];
  const v = new Float32Array((nx + 1) * (ny + 1) * (nz + 1));
  const I = (i: number, j: number, k: number) => (j * (nz + 1) + k) * (nx + 1) + i;
  for (let j = 0; j <= ny; j++) {
    for (let k = 0; k <= nz; k++) for (let i = 0; i <= nx; i++) v[I(i, j, k)] = conta(x0 + i * H, y0 + j * H, z0 + k * H);
    if (j % 12 === 11) yield;
  }
  const casa = new Int32Array(v.length).fill(-1);
  const pos: number[] = [];
  const C = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nz; k++)
      for (let i = 0; i < nx; i++) {
        const q = C.map(([a, b, c]) => v[I(i + a, j + b, k + c)]);
        let [n, sx, sy, sz] = [0, 0, 0, 0];
        for (const [a, b] of E)
          if (q[a] < 0 !== q[b] < 0) {
            const t = q[a] / (q[a] - q[b]);
            n++;
            sx += C[a][0] + (C[b][0] - C[a][0]) * t;
            sy += C[a][1] + (C[b][1] - C[a][1]) * t;
            sz += C[a][2] + (C[b][2] - C[a][2]) * t;
          }
        if (!n) continue;
        casa[I(i, j, k)] = pos.length / 3;
        pos.push(x0 + (i + sx / n) * H, y0 + (j + sy / n) * H, z0 + (k + sz / n) * H);
      }
  yield;
  const idx: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, vira: boolean) => void (vira ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d));
  for (let j = 1; j < ny; j++)
    for (let k = 1; k < nz; k++)
      for (let i = 1; i < nx; i++) {
        const o = v[I(i, j, k)] < 0;
        if (o !== v[I(i + 1, j, k)] < 0) quad(casa[I(i, j - 1, k - 1)], casa[I(i, j, k - 1)], casa[I(i, j, k)], casa[I(i, j - 1, k)], !o);
        if (o !== v[I(i, j + 1, k)] < 0) quad(casa[I(i - 1, j, k - 1)], casa[I(i - 1, j, k)], casa[I(i, j, k)], casa[I(i, j, k - 1)], !o);
        if (o !== v[I(i, j, k + 1)] < 0) quad(casa[I(i - 1, j - 1, k)], casa[I(i, j - 1, k)], casa[I(i, j, k)], casa[I(i - 1, j, k)], !o);
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// ── o peso de cada osso em cada ponto, e a cor: a palma rosada, o dorso mais escuro, as pregas das juntas, a unha, e o giz que ficou nos dedos ──
const O_ANTE = 1;
const O_DEDO = 2; // (três por dedo)
const O_POL = 14;
function veste(g: THREE.BufferGeometry) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = p.count;
  const si = new Uint16Array(n * 4);
  const sw = new Float32Array(n * 4);
  const nor = new Float32Array(n * 3);
  const cor = new Float32Array(n * 3);
  const PELE = new THREE.Color(0xb98768);
  const ROSA = new THREE.Color(0xcb9276);
  const DORSO = new THREE.Color(0xa06e52);
  const PREGA = new THREE.Color(0x6a4032);
  const UNHA = new THREE.Color(0xe0b8a0);
  const GIZ = new THREE.Color(0xe8e8ea);
  const c = new THREE.Color();
  const nn = V();
  const e = 0.02;
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    nn.set(conta(x + e, y, z) - conta(x - e, y, z), conta(x, y + e, z) - conta(x, y - e, z), conta(x, y, z + e) - conta(x, y, z - e)).normalize();
    nn.toArray(nor, i * 3);
    const w: [number, number][] = [];
    const ante = 1 - passa(y, -1.16, -0.86);
    let qual = -1;
    let perto = 0.09;
    for (let k = 0; k < 4; k++) {
      const d = dedo(k, x, y, z);
      if (d < perto) (perto = d), (qual = k);
    }
    const pol = Math.min(polegar(x, y, z), osso(x, y, z, POL[0], POL[1], 0.185, 0.15));
    if (pol < perto && x > 0.15 && y < 0.3) qual = 4;
    c.copy(PELE).lerp(ROSA, passa(nn.z, 0.1, 0.8)).lerp(DORSO, passa(-nn.z, 0.0, 0.8));
    let prega = 0;
    if (qual >= 0 && qual < 4) {
      const D = DEDOS[qual];
      const t = (x - D.o.x) * D.d.x + (y - D.o.y) * D.d.y;
      const s = passa(t, -0.13, 0.1);
      const L1 = OSSO[qual][0];
      const L2 = L1 + OSSO[qual][1];
      const a = passa(t, L1 - 0.1, L1 + 0.1);
      const b = passa(t, L2 - 0.08, L2 + 0.08);
      const o = O_DEDO + qual * 3;
      w.push([0, 1 - s], [o, s * (1 - a)], [o + 1, s * a * (1 - b)], [o + 2, s * a * b]);
      if (nn.z > 0.2) for (const l of [0.13, L1, L2]) prega = Math.max(prega, Math.exp(-(((t - l) / 0.03) ** 2)));
      const lado = Math.abs(nn.x * D.d.y - nn.y * D.d.x);
      prega = Math.max(prega, 0.55 * passa(lado, 0.6, 1) * passa(t, 0, 0.2)); // (entre um dedo e outro, a sombra que os separa)
      const fim = L2 + OSSO[qual][2];
      if (nn.z < -0.35 && t > fim - 0.17) c.copy(UNHA);
      else if (t > fim - 0.12) c.lerp(ROSA, 0.6);
      if (qual < 2 && t > L2 + 0.03 && nn.z > -0.2) c.lerp(GIZ, 0.5 * passa(Math.sin(x * 57 + y * 91 + z * 40), -0.2, 0.7));
    } else if (qual === 4) {
      osso(x, y, z, POL[0], POL[1], 0.1, 0.1);
      const s = passa(andou, 0.15, 0.75) * passa(0.12 - pol, 0.02, 0.12);
      const d1 = POL[2].clone().sub(POL[1]);
      const l1 = d1.length();
      const t = V(x, y, z).sub(POL[1]).dot(d1.normalize());
      const a = passa(t, -0.12, 0.1);
      const b = passa(t, l1 - 0.09, l1 + 0.09);
      w.push([0, 1 - s], [O_POL, s * (1 - a)], [O_POL + 1, s * a * (1 - b)], [O_POL + 2, s * a * b]);
      if (nn.z > 0.1) for (const l of [0, l1]) prega = Math.max(prega, 0.8 * Math.exp(-(((t - l) / 0.03) ** 2)));
      if (t > l1 + 0.06) c.lerp(GIZ, nn.z > 0 ? 0.45 * passa(Math.sin(x * 61 + y * 83), -0.3, 0.6) : 0);
    } else w.push([0, 1]);
    if (ante > 0) {
      for (const k of w) k[1] *= 1 - ante;
      w.sort((a, b) => b[1] - a[1]);
      w[Math.min(3, w.length)] = [O_ANTE, ante];
    }
    // as linhas da palma
    if (nn.z > 0.35 && y < -0.1 && y > -0.95 && qual !== 4) {
      const l1 = Math.abs(y + 0.2 + 0.22 * Math.max(0, -x + 0.1)); // (a do coração)
      const l2 = Math.abs(y + 0.34 + 0.3 * x * x - 0.15 * x);
      prega = Math.max(prega, 0.75 * Math.exp(-((Math.min(l1, l2) / 0.028) ** 2)));
    }
    if (nn.z > 0.2) prega = Math.max(prega, 0.7 * Math.exp(-(((y + 0.99) / 0.03) ** 2)), 0.5 * Math.exp(-(((y + 1.08) / 0.025) ** 2))); // (o pulso)
    c.lerp(PREGA, 0.75 * prega);
    c.toArray(cor, i * 3);
    let soma = 0;
    for (const [, k] of w) soma += k;
    w.slice(0, 4).forEach(([o, k], j) => ((si[i * 4 + j] = o), (sw[i * 4 + j] = k / soma)));
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
}

const Z = V(0, 0, 1);
const X = V(1, 0, 0);
const giraDedo = (q: THREE.Quaternion, abre: number, dobra: number) => q.setFromAxisAngle(Z, -abre * G).multiply(new THREE.Quaternion().setFromAxisAngle(X, dobra * G));

export function* fazMaoJogador() {
  const geo = yield* pele();
  yield;
  veste(geo);
  yield;
  const bones = Array.from({ length: 17 }, () => new THREE.Bone());
  const raiz = bones[0];
  bones[O_ANTE].position.copy(PULSO);
  raiz.add(bones[O_ANTE]);
  DEDOS.forEach(({ o }, i) => {
    const b = bones.slice(O_DEDO + i * 3, O_DEDO + i * 3 + 3);
    b[0].position.copy(o);
    giraDedo(b[0].quaternion, LEQUE[i], 0);
    b[1].position.set(0, OSSO[i][0], 0);
    b[2].position.set(0, OSSO[i][1], 0);
    raiz.add(b[0]);
    b[0].add(b[1]);
    b[1].add(b[2]);
  });
  for (let k = 0; k < 3; k++) (bones[O_POL + k].position.copy(POL[k])), raiz.add(bones[O_POL + k]); // (o polegar vai osso a osso, à parte)
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  // onde ela encosta ao dado, a pele fica um tom mais escura, e só isso (`dado`: do mundo para o cubo de 1 m, com o tamanho dele em metros em `lado`; 0 = não há dado)
  const dado = { value: new THREE.Matrix4() };
  const lado = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uDado = dado;
    sh.uniforms.uLado = lado;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uDado;\nvarying vec3 vDado;').replace('#include <project_vertex>', '#include <project_vertex>\nvDado = (uDado * modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uLado;\nvarying vec3 vDado;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float d = length(max(abs(vDado) - 0.5, 0.0)) * uLado; diffuseColor.rgb *= uLado > 0.0 ? mix(0.6, 1.0, smoothstep(0.004, 0.05, d)) : 1.0; }');
  };
  mat.customProgramCacheKey = () => 'finais-mao';
  const malha = new THREE.SkinnedMesh(geo, mat);
  malha.frustumCulled = false;
  malha.add(raiz);
  malha.updateMatrixWorld(true);
  malha.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  const g = new THREE.Group();
  g.add(malha);

  const eraPol = POL.slice(0, 3).map((a, k) => POL[k + 1].clone().sub(a).normalize());
  const lPol = POL.slice(0, 3).map((a, k) => POL[k + 1].distanceTo(a));
  const pontasPol = (alvo: THREE.Vector3[]) => {
    const p = [POL[0].clone()];
    let antes = POL[0];
    alvo.forEach((a, k) => {
      p.push(p[k].clone().addScaledVector(a.clone().sub(antes).normalize(), lPol[k]));
      antes = a;
    });
    return p;
  };
  const poe = (m: Mao3) => {
    m.d.forEach(([a, b, c], i) => {
      giraDedo(bones[O_DEDO + i * 3].quaternion, m.a[i], a);
      bones[O_DEDO + i * 3 + 1].quaternion.setFromAxisAngle(X, b * G);
      bones[O_DEDO + i * 3 + 2].quaternion.setFromAxisAngle(X, c * G);
    });
    const p = pontasPol(m.p);
    for (let k = 0; k < 3; k++) {
      bones[O_POL + k].position.copy(p[k]);
      bones[O_POL + k].quaternion.setFromUnitVectors(eraPol[k], p[k + 1].clone().sub(p[k]).normalize());
    }
  };
  // OS DEDOS FECHAM ATÉ TOCAR: cada junta dobra, uma depois da outra, e pára quando o osso dela encosta ao dado (centro `c`, meia aresta `h`, deitado na palma e rodado `vira` graus nela; `abre`: para que lado vai cada dedo)
  const pega = (c: THREE.Vector3, h: number, vira = 0, abre = [6, 1, -5, -27]): Mao3 => {
    const [co, se] = [Math.cos(vira * G), Math.sin(vira * G)];
    const longe = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
      let d = 9;
      for (let k = 0; k <= 8; k++) {
        const q = a.clone().lerp(b, k / 8).sub(c);
        d = Math.min(d, Math.hypot(Math.max(0, Math.abs(q.x * co + q.y * se) - h), Math.max(0, Math.abs(q.y * co - q.x * se) - h), Math.max(0, Math.abs(q.z) - h)) - r);
      }
      return d;
    };
    const m: Mao3 = { d: [], a: abre, p: [] };
    for (let i = 0; i < 4; i++) {
      const ang: Tres = [-4, 0, 0];
      const q = new THREE.Quaternion();
      const ponta = (n: number): [THREE.Vector3, THREE.Vector3] => {
        // (de onde até onde vai o osso n)
        const o = V(BASE[i][0], BASE[i][1], 0);
        let soma = 0;
        for (let k = 0; ; k++) {
          soma += ang[k];
          const b = o.clone().addScaledVector(V(0, 1, 0).applyQuaternion(giraDedo(q, m.a[i], soma)), OSSO[i][k] - (k === 2 ? GROSSO[i] * 0.55 : 0));
          if (k === n) return [o, b];
          o.copy(b);
        }
      };
      const MAX = [86, 100, 62];
      for (let n = 0; n < 3; n++)
        for (; ang[n] < MAX[n]; ang[n] += 1) {
          ang[n] += 1;
          const [a, b] = ponta(n);
          const bate = longe(a, b, GROSSO[i] * (AFINA[n + 1] - 0.05)) < 0;
          ang[n] -= 1;
          if (bate) break;
        }
      m.d.push(ang);
    }
    const fecha = [V(0.6, -0.4, 0.3), V(0.56, -0.16, 0.62), V(0.36, 0.0, 0.82)];
    for (let s = 0; s <= 1; s += 0.02) {
      const p = ABERTA.p.map((a, k) => a.clone().lerp(fecha[k], limita(s * 1.3 - k * 0.06, 0, 1)));
      const u = pontasPol(p);
      if (m.p.length && [1, 2].some((k) => longe(u[k], u[k + 1], POL_R[k + 1] * 0.96) < 0)) break;
      m.p = p;
    }
    return m;
  };
  const mistura = (a: Mao3, b: Mao3, k: number | number[]): Mao3 => {
    const w = (i: number) => (typeof k === 'number' ? k : k[i]);
    return {
      d: a.d.map((x, i) => x.map((v, j) => v + (b.d[i][j] - v) * w(i)) as Tres),
      a: a.a.map((x, i) => x + (b.a[i] - x) * w(i)),
      p: a.p.map((x, i) => x.clone().lerp(b.p[i], w(4))),
    };
  };
  const _q = new THREE.Quaternion();
  return {
    g,
    malha,
    mat,
    // o dado que ela tem (ou não) na mão
    toca(d: THREE.Object3D | null) {
      lado.value = d ? d.scale.x : 0;
      if (d) d.updateWorldMatrix(true, false), dado.value.copy(d.matrixWorld).invert();
    },
    poe,
    pega,
    mistura,
    // para que lado vai o braço, a partir do pulso (no mundo): a mão dobra pelo pulso, o braço é sempre o mesmo osso
    braco(dir: THREE.Vector3) {
      g.updateWorldMatrix(true, false);
      const l = dir.clone().applyQuaternion(g.getWorldQuaternion(_q).invert()).normalize();
      bones[O_ANTE].quaternion.setFromUnitVectors(V(0, -1, 0), l);
    },
  };
}
export type MaoJogador = ReturnType<typeof fazMaoJogador> extends Generator<unknown, infer T> ? T : never;
