// O SISTEMA ÚNICO DE PARTÍCULAS: pontos de 1 a 3 px NA TELA (não em metros: o grão é um pixel da imagem interna, e por isso lê como pixel
// art), num só `THREE.Points` com shader: uma chamada de desenho para tudo (pó de giz, lascas, faíscas de ouro, brasas, fumaça, folhas,
// respingos, o pó dourado no sol baixo). 900 grãos num anel: o mais velho dá lugar ao novo.
// Tamanhos: 1 px = pó, brasa, faísca, folha (o padrão); 2 px = baforada, fumaça perto; 3 px = fumaça longe. Nada maior que 3 px.
// Regra de arte: partícula sempre com CAUSA (o fogo solta brasa, o giz solta pó, o sol baixo acende o pó no ar) e sempre pouca.
import * as THREE from 'three';
import { rng } from './util';

const N = 900;
// flags: 1 = quica no chão, 2 = tremula no ar (folha, brasa), 4 = cresce enquanto vive (fumaça)
export const QUICA = 1;
export const TREMULA = 2;
export const CRESCE = 4;
export interface OpEmitir {
  life?: number;
  size?: number;
  grav?: number;
  drag?: number;
  flags?: number;
  alpha?: number;
}

export class Particulas {
  pos = new Float32Array(N * 3);
  vel = new Float32Array(N * 3);
  col = new Float32Array(N * 3);
  alpha = new Float32Array(N);
  size = new Float32Array(N);
  life = new Float32Array(N);
  max = new Float32Array(N);
  grav = new Float32Array(N);
  drag = new Float32Array(N);
  flags = new Uint8Array(N);
  a0 = new Float32Array(N);
  s0 = new Float32Array(N);
  private i = 0;
  private geo = new THREE.BufferGeometry();
  private _c = new THREE.Color();
  // as partículas têm o seu próprio sorteio (o resto da cena não depende delas)
  private sorteio = rng(999);
  r = (a = -1, b = 1) => a + (b - a) * this.sorteio();
  chance = () => this.sorteio();

  constructor(cena: THREE.Scene, private chao: (x: number, z: number) => number) {
    const g = this.geo;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    g.setAttribute('psize', new THREE.BufferAttribute(this.size, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: `attribute float alpha; attribute float psize; attribute vec3 color; varying float vA; varying vec3 vC;
        void main(){ vA = alpha; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize; }`,
      fragmentShader: `varying float vA; varying vec3 vC; void main(){ if (vA < 0.02) discard; gl_FragColor = vec4(vC, vA); }`,
      transparent: true,
      depthWrite: false,
    });
    const pts = new THREE.Points(g, mat);
    pts.frustumCulled = false;
    cena.add(pts);
  }

  emitir(x: number, y: number, z: number, vx: number, vy: number, vz: number, cor: string, { life = 1, size = 1, grav = 0, drag = 0.5, flags = 0, alpha = 1 }: OpEmitir = {}) {
    const i = this.i++ % N;
    this.pos.set([x, y, z], i * 3);
    this.vel.set([vx, vy, vz], i * 3);
    this._c.set(cor);
    this.col.set([this._c.r, this._c.g, this._c.b], i * 3);
    this.life[i] = this.max[i] = life;
    this.size[i] = this.s0[i] = size;
    this.grav[i] = grav;
    this.drag[i] = drag;
    this.flags[i] = flags;
    this.alpha[i] = this.a0[i] = alpha;
  }

  atualizar(dt: number, t: number) {
    for (let i = 0; i < N; i++) {
      if (this.life[i] <= 0) {
        this.alpha[i] = 0;
        continue;
      }
      this.life[i] -= dt;
      const k = i * 3;
      const v = this.vel;
      const p = this.pos;
      v[k + 1] -= this.grav[i] * dt;
      const dr = 1 - this.drag[i] * dt;
      v[k] *= dr;
      v[k + 1] *= this.grav[i] ? 1 : dr;
      v[k + 2] *= dr;
      if (this.flags[i] & TREMULA) {
        v[k] += Math.sin(t * 3 + i) * dt * 0.8;
        v[k + 1] += Math.cos(t * 2.3 + i * 1.7) * dt * 0.5;
      }
      p[k] += v[k] * dt;
      p[k + 1] += v[k + 1] * dt;
      p[k + 2] += v[k + 2] * dt;
      if (this.flags[i] & QUICA) {
        const g = this.chao(p[k], p[k + 2]) + 0.01;
        if (p[k + 1] < g && v[k + 1] < 0) {
          p[k + 1] = g;
          v[k + 1] *= -0.3;
          v[k] *= 0.5;
          v[k + 2] *= 0.5;
        }
      }
      const u = this.life[i] / this.max[i];
      this.alpha[i] = this.a0[i] * Math.min(1, u * 3) * Math.min(1, (1 - u) * 12 + 0.3);
      if (this.flags[i] & CRESCE) this.size[i] = this.s0[i] * (1 + (1 - u) * 1.5);
    }
    const a = this.geo.attributes;
    a.position.needsUpdate = a.color.needsUpdate = a.alpha.needsUpdate = a.psize.needsUpdate = true;
  }

  // ── os efeitos prontos ──
  // pó de giz que cai da mão de quem escreve (branco, 1 px, cai devagar)
  poDeGiz(v: THREE.Vector3, n = 1) {
    const r = this.r;
    for (let i = 0; i < n; i++) this.emitir(v.x + r(0, 0.04), v.y + r(-0.02, 0.02), v.z + r(-0.03, 0.03), r(0.02, 0.15), r(-0.1, 0.05), r(-0.05, 0.05), '#fbf6ea', { life: r(0.6, 1.4), grav: 0.6, drag: 2, alpha: 0.85 });
  }
  // lascas de pedra do cinzel (saltam, caem e quicam) e um sopro de pó
  lascas(v: THREE.Vector3, n = 5) {
    const r = this.r;
    for (let i = 0; i < n; i++) this.emitir(v.x, v.y, v.z + 0.03, r(-0.9, 0.9), r(0.3, 1.5), r(0.4, 1.4), this.chance() < 0.5 ? '#e4ceac' : '#bca282', { life: r(0.6, 1.1), grav: 9, drag: 0.4, flags: QUICA });
    this.emitir(v.x, v.y, v.z + 0.05, r(-0.2, 0.2), r(0.05, 0.2), r(0.1, 0.3), '#fae9cc', { life: 0.8, size: 2, drag: 2, alpha: 0.5, flags: CRESCE });
  }
  // faíscas de ouro que sobem devagar (uma verdade que se confirma)
  faiscasDeOuro(v: THREE.Vector3, n = 18) {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      const a = this.chance() * Math.PI * 2;
      const rr = r(0.05, 0.45);
      this.emitir(v.x + Math.cos(a) * rr, v.y + 0.05, v.z + Math.sin(a) * rr, Math.cos(a) * 0.15, r(0.35, 0.9), Math.sin(a) * 0.15, this.chance() < 0.5 ? '#fff3a8' : '#f0d880', { life: r(1.2, 2.2), drag: 0.8, alpha: 0.95 });
    }
  }
  // a baforada de pó no chão (pouso, corrida)
  baforada(x: number, y: number, z: number, n = 4, abre = 1) {
    const r = this.r;
    for (let i = 0; i < n; i++) {
      const a = this.chance() * Math.PI * 2;
      this.emitir(x + Math.cos(a) * 0.15, y + 0.05, z + Math.sin(a) * 0.15, Math.cos(a) * 0.6 * abre, r(0.3, 0.6), Math.sin(a) * 0.6 * abre, '#e8d4b4', { life: 0.6, size: 2, drag: 2.5, alpha: 0.7, flags: CRESCE });
    }
  }
  // uma brasa que sobe do fogo, tremulando
  brasa(x: number, y: number, z: number) {
    const r = this.r;
    this.emitir(x + r(-0.15, 0.15), y, z + r(-0.15, 0.15), r(-0.1, 0.25), r(0.6, 1.2), r(-0.1, 0.1), this.chance() < 0.5 ? '#ffb02e' : '#ff5a1f', { life: r(0.6, 1.2), drag: 0.6, flags: TREMULA });
  }
  // fumaça (de chaminé lá embaixo: 3 px; de fogo apagando: 2 px)
  fumaca(x: number, y: number, z: number, { size = 3, alpha = 0.45, cor = '#e9e0d6', life = 4.5 } = {}) {
    const r = this.r;
    this.emitir(x + r(-0.2, 0.2), y, z + r(-0.2, 0.2), r(0.15, 0.35), r(0.5, 0.8), r(-0.15, 0), cor, { life, size, drag: 0.1, alpha, flags: CRESCE });
  }
  // uma folha ou um fiapo levado pelo vento (de oeste para leste)
  folha(x: number, y: number, z: number) {
    const r = this.r;
    const c = this.chance();
    this.emitir(x, y, z, r(0.9, 1.6), r(-0.25, 0.05), r(-0.4, 0.2), c < 0.4 ? '#8e9a58' : c < 0.7 ? '#c88a4c' : '#a08a50', { life: r(4, 7), drag: 0.05, flags: QUICA | TREMULA, alpha: 0.95 });
  }
  // o pó dourado parado no ar, aceso pelo sol baixo
  poDourado(x: number, y: number, z: number) {
    const r = this.r;
    this.emitir(x, y, z, r(0.05, 0.2), r(-0.02, 0.05), r(-0.05, 0.05), '#ffe0b0', { life: r(2, 4), drag: 0, flags: TREMULA, alpha: 0.7 });
  }
  // respingo d'água
  respingo(x: number, y: number, z: number) {
    const r = this.r;
    this.emitir(x + r(-0.1, 0.1), y, z, r(-0.3, 0.3), r(0.3, 0.8), r(-0.1, 0.3), '#d8ffff', { life: 0.4, grav: 6, alpha: 0.8 });
  }
}
