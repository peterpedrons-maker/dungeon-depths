// O LÍQUEN DAS SALAS (o capítulo 4 em diante; DIRECAO_DE_ARTE.md §4.2b): a luz fria que substitui o céu. Nasce onde a água passa (as trincas
// molhadas, os escorridos, o pé das paredes, a beira das poças e dos canais), mais denso perto da água. É o mesmo desenho do líquen do poço da
// viagem (viagemArte.ts): cada MANCHA é um halo pontilhado na pedra (um disco que some em degraus de pixel, OPACO: nunca uma mancha
// transparente) e o miolo de pontinhos de 1 a 2 px juntos (uma colônia, não confete), respirando devagar. Tudo de uma sala num desenho só.
// Regras: nunca a menos de 1,5 m de uma escrita, de uma lousa ou de um soquete; nunca colado numa casa da Troca (o ✕ é do mesmo verde: §240,
// a sala passa `longe` com os pontos a evitar); nunca pisca nem acompanha o caminho do puzzle. No ESCURO da Casa ele apaga junto (`fxDim`).
import * as THREE from 'three';
import { BAYER4, fxClock, fxDim } from './fx';
import { configStore } from '../story/config';

const VS = /* glsl */ `
  attribute vec3 aCor; attribute vec3 aInfo; // (fase, halo 0/1, raio)
  varying vec3 vCor; varying vec3 vInfo; varying vec2 vUv;
  void main(){
    vCor = aCor; vInfo = aInfo; vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const FS = /* glsl */ `
  uniform float uT; uniform float uMov; uniform float uDim; uniform vec3 cHalo; uniform float uK;
  varying vec3 vCor; varying vec3 vInfo; varying vec2 vUv;
  ${BAYER4}
  void main(){
    float resp = 0.8 + 0.2 * sin(uT * 0.7 * uMov + vInfo.x);
    float dim = max(uDim, 0.12);
    if (vInfo.y > 0.5) {
      float r = length(vUv - 0.5) * 2.0;
      float k = (1.0 - r) * uK * resp * dim;
      if (k <= 0.0 || bayer4(gl_FragCoord.xy) > k * 0.95) discard;
      gl_FragColor = vec4(cHalo * dim, 1.0);
      return;
    }
    gl_FragColor = vec4(vCor * resp * dim, 1.0);
  }`;

const CORES = ['#a6f0d6', '#4fb89c', '#4fb89c', '#2a7466'].map((c) => new THREE.Color(c));

export interface Liquen {
  // uma mancha na superfície de normal `n` (unitária; parede ou chão), centrada em `p`, de raio `raio` (m); `n0` = quantos pontos no miolo (×3)
  mancha(p: THREE.Vector3, n: THREE.Vector3, raio: number, n0?: number): void;
  // um ESCORRIDO: manchas ao longo de uma linha na parede (de `a` a `b`), mais densas e maiores perto de `b` (onde a água junta)
  escorrido(a: THREE.Vector3, b: THREE.Vector3, n: THREE.Vector3, quantas: number, raio?: number): void;
  // monta o desenho (uma malha); depois disso não aceita mais manchas
  malha(): THREE.Mesh | null;
  // quantas manchas entraram (testes)
  readonly n: number;
}

// `longe`: pontos (x, y, z, r) que o líquen evita (as casas, as escritas); `seed` deixa cada sala com o seu desenho
export function criaLiquen(o: { seed: number; longe?: [number, number, number, number][]; forca?: number }): Liquen {
  const cfg = configStore.get();
  const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const pouco = cfg.quality === 'baixa' ? 0.45 : cfg.quality === 'media' || COARSE ? 0.75 : 1;
  let s = o.seed >>> 0 || 1;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  const P: number[] = [];
  const U: number[] = [];
  const C: number[] = [];
  const I: number[] = [];
  const idx: number[] = [];
  let feitas = 0;
  const t1 = new THREE.Vector3();
  const t2 = new THREE.Vector3();
  const w = new THREE.Vector3();
  const livre = (p: THREE.Vector3) => !(o.longe ?? []).some(([x, y, z, rr]) => Math.hypot(p.x - x, p.y - y, p.z - z) < rr);
  const quad = (c: THREE.Vector3, sz: number, cor: THREE.Color, ph: number, halo: boolean) => {
    const base = P.length / 3;
    for (const [da, db, u, v] of [
      [-1, -1, 0, 0],
      [1, -1, 1, 0],
      [1, 1, 1, 1],
      [-1, 1, 0, 1],
    ]) {
      w.copy(c).addScaledVector(t1, da * sz).addScaledVector(t2, db * sz);
      P.push(w.x, w.y, w.z);
      U.push(u, v);
      C.push(cor.r, cor.g, cor.b);
      I.push(ph, halo ? 1 : 0, sz);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const base = (n: THREE.Vector3) => {
    // a base da superfície: t1 «ao longo», t2 «para cima» (no chão, t2 vai para o norte)
    if (Math.abs(n.y) > 0.7) {
      t1.set(1, 0, 0);
      t2.set(0, 0, -1);
    } else {
      t1.set(-n.z, 0, n.x).normalize();
      t2.set(0, 1, 0);
    }
  };
  const c = new THREE.Vector3();
  const L: Liquen = {
    get n() {
      return feitas;
    },
    mancha(p, n, raio, n0 = 4) {
      if (!livre(p)) return;
      if (r() > pouco) return;
      feitas++;
      base(n);
      const ph = r() * 6.28;
      c.copy(p).addScaledVector(n, 0.012);
      quad(c, raio * (1.15 + r() * 0.6), CORES[3], ph, true);
      const k = n0 * 3;
      for (let i = 0; i < k; i++) {
        const g = () => (r() + r() + r() - 1.5) * 0.8;
        c.copy(p).addScaledVector(t1, g() * raio).addScaledVector(t2, g() * raio * 0.85).addScaledVector(n, 0.02);
        const forte = r() < 0.15;
        quad(c, forte ? 0.0075 : 0.0038 + r() * 0.003, forte ? CORES[0] : CORES[1 + Math.floor(r() * 2)], ph + r(), false);
      }
    },
    escorrido(a, b, n, quantas, raio = 0.06) {
      const p = new THREE.Vector3();
      const f1 = 1.3 + r() * 2;
      const f2 = 4 + r() * 3;
      const ph = r() * 6.28;
      // (a água não desce reta: o fio serpenteia pela pedra e se abre embaixo)
      const em = (t: number, abre: number) => {
        p.copy(a).lerp(b, t);
        base(n);
        return p.addScaledVector(t1, 0.22 * Math.sin(t * f1 * 3.1 + ph) + 0.08 * Math.sin(t * f2 * 3.1) + (r() - 0.5) * abre * (0.25 + t * t));
      };
      // o FIO: pontinhos soltos ao longo do caminho da água, sem halo (o que liga as colônias)
      if (r() <= pouco) {
        const nf = Math.round(quantas * 4 * pouco);
        for (let i = 0; i < nf; i++) {
          const t = r();
          em(t, 0.12);
          if (!livre(p)) continue;
          c.copy(p).addScaledVector(n, 0.016);
          quad(c, 0.003 + r() * 0.0025, CORES[r() < 0.7 ? 3 : 2], ph + r() * 6, false);
        }
      }
      // as COLÔNIAS: menores no alto, maiores e mais juntas embaixo, onde a água para
      for (let i = 0; i < Math.round(quantas * 1.4); i++) {
        const t = Math.pow(r(), 0.55);
        em(t, 0.5);
        L.mancha(p.clone(), n, raio * (0.35 + t * 0.85) * (0.7 + r() * 0.6), 2 + Math.round(t * 4));
      }
    },
    malha() {
      if (!idx.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setAttribute('aCor', new THREE.Float32BufferAttribute(C, 3));
      g.setAttribute('aInfo', new THREE.Float32BufferAttribute(I, 3));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new THREE.ShaderMaterial({
        uniforms: { uT: fxClock, uDim: fxDim, uMov: { value: cfg.reduceMotion ? 0 : 1 }, uK: { value: o.forca ?? 0.8 }, cHalo: { value: new THREE.Color('#2a7466') } },
        vertexShader: VS,
        fragmentShader: FS,
        side: THREE.DoubleSide,
      });
      const me = new THREE.Mesh(g, m);
      me.userData.noPlan = true;
      me.userData.noCollide = true;
      me.renderOrder = 1;
      return me;
    },
  };
  return L;
}
