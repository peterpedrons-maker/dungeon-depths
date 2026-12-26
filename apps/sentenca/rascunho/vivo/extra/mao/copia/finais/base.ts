// OS AJUDANTES DAS CENAS DOS FINAIS (docs/cap7/textos.md §5): o cenário de um plano (`Cena`), a câmera nas coordenadas dele, o dado como ator (o rosto, a marca, a pedra) e o giz dela.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Kit } from '../kit';
import { FACES } from '../../faces';
import { drawGlyph } from '../../book/font';
import { LEX } from '../../story/lexicon';
import { DIE_FACES, FACE_EULER } from '../engine/constants';
import { dieFaceCanvas, dieFaceTexture, dieGlowTexture, dieRostoBlend, type RostoLook } from '../dietex';
import { pxTex } from '../fundo';
import type { Palco, Quadro } from '../engine/finais';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const passa = THREE.MathUtils.smoothstep; // (valor, de, até)
export const entre = THREE.MathUtils.lerp;
export const limita = THREE.MathUtils.clamp;
export const acelera = (u: number) => u * u;
export const macio = (u: number) => u * u * u * (u * (u * 6 - 15) + 10); // (parte e chega sem tranco: os movimentos de câmera)

// ══ UM CENÁRIO ══ um grupo do palco com o seu Kit; só um à vista de cada vez
export class Cena {
  readonly kit: Kit;
  readonly g: THREE.Group;
  private readonly todas: Palco['cenas'];
  constructor(private readonly palco: Palco, todas: Palco['cenas'], tema = 'crypt') {
    this.kit = new Kit(tema);
    this.kit.lively = true;
    this.g = this.kit.group;
    this.g.visible = false;
    this.todas = todas;
    todas.push(this);
    palco.grupo.add(this.g);
  }
  pronta() {
    this.kit.bake();
    this.palco.acende(this.kit.emitters, this.g);
    return this;
  }
  mostra() {
    for (const c of this.todas) c.g.visible = c === this;
  }
  noMundo(p: THREE.Vector3) {
    return p.clone().add(this.g.position).add(this.palco.O);
  }
  // a câmera, nas coordenadas do cenário; `vivo` = o quanto ela respira (nunca parada morta)
  cam(q: Quadro, p: THREE.Vector3, olha: THREE.Vector3, fov: number, corta = q.t === 0, vivo = 1) {
    const t = q.t;
    const a = this.noMundo(p);
    const b = this.noMundo(olha);
    const d = a.distanceTo(b) * 0.0022 * vivo;
    b.x += d * (Math.sin(t * 0.83) + 0.6 * Math.sin(t * 1.9 + 1));
    b.y += d * (Math.sin(t * 0.71 + 2) + 0.5 * Math.sin(t * 1.63));
    q.cam(a, b, fov, corta);
  }
}
// um sprite de luz macia (o brilho de uma coisa no escuro, sem gastar uma luz de verdade)
let macia: THREE.Texture | null = null;
export function clarao(cor: number, lado: number, forca = 1) {
  if (!macia) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.3, 'rgba(255,255,255,0.45)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    macia = pxTex(c, false);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: macia, color: cor, transparent: true, opacity: forca, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(lado);
  return s;
}

// ══ O DADO COMO ATOR ══ a mesma malha e as mesmas faces do jogo; o rosto na face da frente (+z), que não é a do SEIS em pose nenhuma daqui
const N_LOCAL = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)];
const UP_LOCAL = [V(0, 1, 0), V(0, 1, 0), V(0, 0, -1), V(0, 0, 1), V(0, 1, 0), V(0, 1, 0)];
const Y = V(0, 1, 0);
export interface Dado {
  g: THREE.Group; // quem o põe no lugar (posição, giro, tamanho: 1 = o cubo de 1 m)
  olha(l: Partial<RostoLook>): void; // muda o rosto (o resto do olhar fica)
  rosto(p: number): void; // 0..1: quanto o rosto está na face (em pontilhado)
  marca(p: number, desce: number): void; // na face de cima, a marca BOATO (p = o quanto aparece); `desce` 0..1: o ponto de cima vai ao risco
  pedra(k: number): void; // 0..1: a cor vai-se
  brilho(k: number): void; // o brilho próprio das faces (1 = o de sempre)
}
// `cima` = a face de cima; `frente` = a que olha para +z (vizinhas)
export function fazDado(o: { cima?: number; frente?: number; semRosto?: boolean } = {}): Dado {
  const cima = o.cima ?? 3;
  const frente = o.frente ?? 2;
  const uPedra = { value: 0 };
  let luz = 1;
  const some = (m: THREE.MeshLambertMaterial) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uPedra = uPedra;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uPedra;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          { float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.96, 1.0) * (0.16 + min(l, 0.5) * 0.34), uPedra); }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1.0 - uPedra;');
    };
    m.customProgramCacheKey = () => 'finais-dado';
    return m;
  };
  const mats = DIE_FACES.map((n) => {
    const f = FACES[n - 1];
    return some(new THREE.MeshLambertMaterial({ map: dieFaceTexture(n, f.color, false), emissive: 0xffffff, emissiveMap: dieGlowTexture(n, f.color, false), emissiveIntensity: 0.5 }));
  });
  const g = new THREE.Group();
  const corpo = new THREE.Group();
  g.add(corpo);
  const cubo = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 1, 4, 0.15), mats);
  cubo.castShadow = true;
  corpo.add(cubo);
  const cravo = some(new THREE.MeshLambertMaterial({ color: 0xd4ac4e, emissive: 0x6a4a10, emissiveIntensity: 0.6 }));
  for (const x of [-0.41, 0.41]) for (const y of [-0.41, 0.41]) for (const z of [-0.41, 0.41]) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), cravo);
    s.position.set(x, y, z);
    corpo.add(s);
  }
  // a pose: `cima` para o alto e, girando em volta do alto, `frente` para +z
  const iC = DIE_FACES.indexOf(cima);
  const iF = DIE_FACES.indexOf(frente);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...FACE_EULER[cima])));
  const n0 = N_LOCAL[iF].clone().applyQuaternion(q);
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(Y, -Math.atan2(n0.x, n0.z)));
  corpo.quaternion.copy(q);
  const quartos = (x: number, y: number) => (4 - (((Math.round(Math.atan2(x, y) / (Math.PI / 2)) % 4) + 4) % 4)) % 4;
  // o rosto, de pé na face da frente
  const look: RostoLook = { ex: 0, ey: 0, by: 0, closed: false };
  let blend: ReturnType<typeof dieRostoBlend> | null = null;
  if (!o.semRosto) {
    const u = UP_LOCAL[iF].clone().applyQuaternion(q);
    const f = FACES[frente - 1];
    blend = dieRostoBlend(frente, f.color, false, quartos(u.x, u.y));
    mats[iF].map = blend.map;
    mats[iF].emissiveMap = blend.glow;
    blend.set(1);
    blend.setLook(look);
  }
  // a marca, na face de cima, de pé para quem olha da frente
  let mk: null | { c: CanvasRenderingContext2D; e: CanvasRenderingContext2D; tc: THREE.Texture; te: THREE.Texture; base: HTMLCanvasElement; giro: number } = null;
  const px = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const marca = (p: number, desce: number) => {
    if (!mk) {
      const f = FACES[cima - 1];
      const base = dieFaceCanvas(cima, f.color, false, false);
      const c = document.createElement('canvas');
      const e = document.createElement('canvas');
      c.width = c.height = e.width = e.height = 64;
      const u = UP_LOCAL[iC].clone().applyQuaternion(q); // (o alto da textura, no plano do chão)
      mk = { c: c.getContext('2d')!, e: e.getContext('2d')!, tc: px(c), te: px(e), base, giro: Math.atan2(u.x, -u.z) + Math.PI };
      mats[iC].map = mk.tc;
      mats[iC].emissiveMap = mk.te;
      mats[iC].needsUpdate = true;
    }
    // BOATO: um risco e um ponto em cima dele; CONFIRMADO: o ponto no meio do risco (as medidas são as do glifo, tamanho 44)
    const B = LEX.boato.g!;
    const C = LEX.conf.g!;
    for (const [ctx, luz] of [[mk.c, false], [mk.e, true]] as [CanvasRenderingContext2D, boolean][]) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (luz) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, 64, 64);
      } else ctx.drawImage(mk.base, 0, 0);
      if (p <= 0) continue;
      ctx.imageSmoothingEnabled = false;
      const t = document.createElement('canvas');
      t.width = t.height = 64;
      const g2 = t.getContext('2d')!;
      if (!luz) for (const [dx, dy] of [[-1, -1], [-1, 0], [0, -1]]) desenhaMarca(g2, B, C, desce, 32 + dx, 32 + dy, '#07050c');
      desenhaMarca(g2, B, C, desce, 32, 32, luz ? '#ffcf6a' : '#f0c868');
      ctx.translate(32, 32);
      ctx.rotate(Math.round(mk.giro / (Math.PI / 2)) * (Math.PI / 2));
      ctx.globalAlpha = Math.min(1, p);
      ctx.drawImage(t, -32, -32);
      ctx.globalAlpha = 1;
    }
    mk.tc.needsUpdate = mk.te.needsUpdate = true;
  };
  return {
    g,
    olha(l) {
      const k = JSON.stringify(look);
      Object.assign(look, l);
      if (JSON.stringify(look) !== k) blend?.setLook(look);
    },
    rosto: (p) => blend?.set(p),
    marca,
    pedra(k) {
      uPedra.value = k;
      mats.forEach((m) => (m.emissiveIntensity = 0.5 * luz * (1 - k)));
      cravo.emissiveIntensity = 0.6 * (1 - k);
    },
    brilho(k) {
      luz = k;
      mats.forEach((m) => (m.emissiveIntensity = 0.5 * k * (1 - uPedra.value)));
    },
  };
}
type G = NonNullable<(typeof LEX)[string]['g']>;
function desenhaMarca(g: CanvasRenderingContext2D, B: G, C: G, desce: number, x: number, y: number, cor: string) {
  if (desce <= 0) return drawGlyph(g, B, x, y, 44, cor);
  if (desce >= 1) return drawGlyph(g, C, x, y, 44, cor);
  drawGlyph(g, { ...B, p: [3, 5], big: [] }, x, y, 44, cor);
  g.fillStyle = cor;
  g.fillRect(x - 3, Math.round(y - 11.5 * (1 - desce)) - 3, 7, 7);
}
// os olhos dele: pisca de tempos em tempos, e olha para onde lhe mandam (o susto e o resto são de cada plano)
export function pisca(d: Dado, t: number, l: Partial<RostoLook> = {}, seed = 0) {
  const p = (t * 1 + seed) % 3.4;
  d.olha({ ex: 0, ey: 0, by: 0, ...l, closed: l.closed ?? (p > 3.24) });
}

// ══ O GIZ ══ o toco que ela segura (comprido, meio gasto)
export function fazGiz(l = 0.17) {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color: 0xf2f4ff, emissive: 0x8c909c }); // (frio: um branco morno ganha uma beira vermelha no brilho)
  const a = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, l, 7), m);
  a.castShadow = true;
  g.add(a);
  return g;
}

// ══ A CHAVE ══ a dela: a mesma de ferro do Museu (rooms/biblioteca.ts), deitada ao longo de x, com o anel do lado de −x
// `claro`: debaixo de uma luz forte o ferro tem de ser escuro, senão estoura
export function fazChave(claro = false) {
  const ferro = new THREE.MeshLambertMaterial(claro ? { color: 0x64626c } : { color: 0xb8b6c0, emissive: 0x34323a });
  const g = new THREE.Group();
  const poe = (geo: THREE.BufferGeometry, x: number, y = 0, z = 0, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, ferro);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    g.add(m);
  };
  poe(new THREE.TorusGeometry(0.075, 0.022, 6, 16), -0.15, 0, 0, Math.PI / 2);
  poe(new THREE.CylinderGeometry(0.017, 0.017, 0.3, 8), 0.07, 0, 0, 0, Math.PI / 2);
  poe(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 8), -0.055, 0, 0, 0, Math.PI / 2);
  for (const [dx, w] of [[0.17, 0.035], [0.205, 0.028]]) poe(new THREE.BoxGeometry(w, 0.022, 0.085), dx, 0, 0.05);
  return g;
}

// ══ UM RISCO DE LUZ ══ uma fita que se abre ao longo de um caminho (cada ponto: onde, e para que lado olha a face onde ele corre). Um traço de giz, com a beira comida; `ate(u)` = até onde já foi
export function fazRisco(pts: { p: THREE.Vector3; n: THREE.Vector3 }[], larg: number, o: { cor?: number; semente?: number; passo?: number } = {}) {
  const P: THREE.Vector3[] = [];
  const pos: number[] = [];
  const idx: number[] = [];
  const passo = o.passo ?? 0.05;
  const d = V();
  const l = V();
  let s = (o.semente ?? 5) * 7919 + 13;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    d.subVectors(b.p, a.p);
    const n = Math.max(1, Math.round(d.length() / passo));
    d.normalize();
    l.crossVectors(a.n, d).normalize();
    for (let k = 0; k <= n; k++) {
      const p = a.p.clone().lerp(b.p, k / n);
      const w = larg * (0.75 + 0.4 * r());
      const j = (r() - 0.5) * larg * 0.5;
      const m = pos.length / 3;
      pos.push(p.x + l.x * (w / 2 + j), p.y + l.y * (w / 2 + j), p.z + l.z * (w / 2 + j), p.x - l.x * (w / 2 - j), p.y - l.y * (w / 2 - j), p.z - l.z * (w / 2 - j));
      if (k) idx.push(m - 2, m - 1, m + 1, m - 2, m + 1, m);
      P.push(p);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: o.cor ?? 0xffffff, side: THREE.DoubleSide, fog: false }));
  m.frustumCulled = false;
  const ponta = V();
  return {
    m,
    ponta,
    ate(u: number) {
      const q = limita(u, 0, 1) * (idx.length / 6);
      g.setDrawRange(0, Math.floor(q) * 6);
      ponta.copy(P[Math.min(P.length - 1, Math.floor(limita(u, 0, 1) * (P.length - 1)))]);
      m.visible = u > 0;
    },
  };
}

// ══ O PÓ DE GIZ QUE SOBE ══ grãos que nascem de um lugar e vão para cima, apanhando a luz
export function fazPo(n: number, o: { cor?: number; px?: number } = {}) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3).fill(-999);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.PointsMaterial({ color: o.cor ?? 0xf6f2e6, size: o.px ?? 2, sizeAttenuation: false, transparent: true, opacity: 1, depthWrite: false, fog: false });
  const p = new THREE.Points(g, mat);
  p.frustumCulled = false;
  return {
    p,
    mat,
    n,
    poe(i: number, x: number, y: number, z: number) {
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    },
    vai: () => void (g.attributes.position.needsUpdate = true),
  };
}
export const acaso = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453;
  return x - Math.floor(x);
};
