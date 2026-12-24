// (DESIGN.md §268) O LEITO: o que se vê através da água clara. Uma laje de pedra no fundo, os SEIXOS que a corrente juntou (mais nas beiras do que no
// meio, onde ela lava) e as ALGAS compridas, deitadas no sentido da água e balançando com ela. Duas malhas (e a laje); nada colide, nada entra na planta.
import * as THREE from 'three';
import { fxClock } from './fx';
import type { Kit } from './kit';
import { rng } from './pedra';

export interface Leito {
  trechos: [number, number, number, number][]; // [x0, z0, x1, z1] de cada pedaço do fundo
  y: number; // a altura da laje
  corre: [number, number]; // para onde a água corre (as algas deitam para lá)
  mat: THREE.Material; // a pedra da laje
  seed?: number;
  seixos?: number; // por m² (padrão 13)
  algas?: number; // por m² (padrão 1,1; 0 = nenhuma)
  corSeixo?: number[]; // os tons
  disco?: [number, number, number]; // [x, z, r]: o fundo é redondo (nada fora dele, e a laje fica com a sala)
}
const COMUM = { noCollide: true, noPlan: true, noShadow: true, materia: 'nada', pe: true };

export function leito(kit: Pick<Kit, 'group'>, o: Leito) {
  const r = rng(o.seed ?? 71);
  const [fx, fz] = o.corre;
  const tons = (o.corSeixo ?? [0x8d8676, 0x5a5953, 0xb0a48c, 0x3c403e, 0xcabfa6, 0x6e5a48]).map((c) => new THREE.Color(c));
  // a laje, com as medidas em metros
  const lajeP: number[] = [];
  const lajeU: number[] = [];
  const pos: number[] = [];
  const cor: number[] = [];
  const nor: number[] = [];
  const base = new THREE.IcosahedronGeometry(1, 0);
  const bp = base.getAttribute('position');
  const v = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const fora = (x: number, z: number) => !!o.disco && Math.hypot(x - o.disco[0], z - o.disco[1]) > o.disco[2];
  const seixo = (x: number, z: number, t: number) => {
    if (fora(x, z)) return;
    m.compose(p.set(x, o.y + t * 0.22, z), q.setFromEuler(e.set(r() * 0.5, r() * 6.28, r() * 0.5)), s.set(t * (0.8 + r() * 0.5), t * (0.42 + r() * 0.3), t * (0.7 + r() * 0.5)));
    const c = tons[Math.floor(r() * tons.length)];
    const k0 = 0.75 + r() * 0.5;
    for (let i = 0; i < bp.count; i += 3) {
      const tri = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(bp, i + k).applyMatrix4(m));
      v.subVectors(tri[1], tri[0]).cross(p.subVectors(tri[2], tri[0])).normalize();
      if (v.y < -0.35) continue; // (a face de baixo nunca se vê)
      for (const a of tri) {
        pos.push(a.x, a.y, a.z);
        nor.push(v.x, v.y, v.z);
        cor.push(c.r * k0, c.g * k0, c.b * k0);
      }
    }
  };
  // as algas: fitas de 5 pedaços, presas na laje, deitadas na corrente; `aB` = quanto balança (0 na raiz), `aF` = a fase dela
  const aP: number[] = [];
  const aB: number[] = [];
  const aC: number[] = [];
  const alga = (x: number, z: number) => {
    if (fora(x, z)) return;
    const L = 0.22 + r() * 0.5;
    const w = 0.016 + r() * 0.018;
    const fase = r() * 6.28;
    const ang = Math.atan2(fz, fx) + (r() - 0.5) * 0.5;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const g = 0.7 + r() * 0.6;
    const ponto = (k: number, lado: number) => {
      const lw = w * (1 - k * 0.7) * lado;
      aP.push(x + dx * L * k * 0.92 - dz * lw, o.y + 0.01 + Math.sin(Math.min(k * 1.5, 1.2)) * L * 0.22, z + dz * L * k * 0.92 + dx * lw);
      aB.push(k, fase);
      const c = (0.45 + 0.75 * k) * g;
      aC.push(0.13 * c, 0.21 * c, 0.09 * c);
    };
    for (let i = 0; i < 5; i++) {
      const a = i / 5;
      const b = (i + 1) / 5;
      ponto(a, -1), ponto(b, -1), ponto(b, 1), ponto(a, -1), ponto(b, 1), ponto(a, 1);
    }
  };
  for (const [x0, z0, x1, z1] of o.trechos) {
    lajeP.push(x0, o.y, z0, x0, o.y, z1, x1, o.y, z1, x0, o.y, z0, x1, o.y, z1, x1, o.y, z0);
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) lajeU.push(x / 2.4, z / 2.4);
    const W = x1 - x0;
    const D = z1 - z0;
    const noX = Math.abs(fx) > Math.abs(fz); // (a corrente ao longo de x: as beiras são as de z)
    const n = Math.min(900, Math.round(W * D * (o.seixos ?? 13)));
    for (let i = 0; i < n; i++) {
      const b = r() < 0.6 ? (r() < 0.5 ? r() ** 2 * 0.3 : 1 - r() ** 2 * 0.3) : r(); // (junto das beiras)
      const a = r();
      seixo(x0 + W * (noX ? a : b), z0 + D * (noX ? b : a), 0.028 + r() ** 2.4 * 0.11);
    }
    const nt = Math.min(90, Math.round((W * D * (o.algas ?? 1.1)) / 5));
    for (let i = 0; i < nt; i++) {
      const b = r() < 0.5 ? 0.06 + r() * 0.2 : 0.94 - r() * 0.2;
      const a = r();
      const cx = x0 + W * (noX ? a : b);
      const cz = z0 + D * (noX ? b : a);
      for (let k = 0; k < 5; k++) alga(cx + (r() - 0.5) * 0.16, cz + (r() - 0.5) * 0.16);
    }
  }
  base.dispose();
  const geo = (P: number[], extra: [string, number[], number][]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    for (const [n, a, k] of extra) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    return g;
  };
  const cima = (n: number) => Array.from({ length: n }, (_, i) => (i % 3 === 1 ? 1 : 0));
  const laje = new THREE.Mesh(geo(lajeP, [['uv', lajeU, 2], ['normal', cima(lajeP.length), 3]]), o.mat);
  const pedras = new THREE.Mesh(geo(pos, [['normal', nor, 3], ['color', cor, 3]]), new THREE.MeshLambertMaterial({ vertexColors: true }));
  const grupo = o.disco ? [pedras] : [laje, pedras];
  if (aP.length) {
    const mA = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mA.onBeforeCompile = (sh) => {
      sh.uniforms.uT = fxClock;
      sh.uniforms.uFl = { value: new THREE.Vector2(fx, fz).normalize() };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aB; uniform float uT; uniform vec2 uFl;')
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = position;
          float bal = sin(uT * 2.3 - aB.x * 3.4 + aB.y) * 0.6 + sin(uT * 3.7 - aB.x * 5.1 + aB.y * 2.3) * 0.4;
          transformed.xz += vec2(-uFl.y, uFl.x) * bal * aB.x * 0.055;
          transformed.y += sin(uT * 1.7 - aB.x * 2.6 + aB.y * 1.7) * aB.x * 0.02;`,
        );
    };
    mA.customProgramCacheKey = () => 'leitoAlga';
    grupo.push(new THREE.Mesh(geo(aP, [['aB', aB, 2], ['normal', cima(aP.length), 3], ['color', aC, 3]]), mA));
  }
  for (const g of grupo) {
    Object.assign(g.userData, COMUM);
    kit.group.add(g);
  }
}
