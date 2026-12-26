// A ESCRITA DE QUE A CASA É FEITA (capítulo 7; docs/cap7/textos.md §§2 e 3; docs/casa_frase.md): as seis linhas dele, a giz, inteiras e com o BOATO delas, em faixas que correm
// por trás da pedra. Uma textura e uma malha só (um desenho) por sala. A sétima linha não está aqui: só passa na sala do Juiz.
import * as THREE from 'three';
import { drawGlyphPart } from '../../book/font';
import { C7_LINHAS } from '../../story/c7textos';
import { glyphsOf } from '../../story/lexicon';
import { makeWordGlow } from '../firefx';
import { glyphSeq, pxTex } from '../fundo';
import { CELL, GLYPH_SIZE, PAD } from '../glyphcell';

const ss = THREE.MathUtils.smoothstep;
export const CAL7 = '#f1ebd9';
// O BRANCO: `d` = a distância (m) até a luz do Poço, pelo caminho (na garganta, o z da sala do Juiz). As duas salas usam a mesma conta, e na passagem de uma para a outra não há salto
export const brancoEm = (d: number) => Math.pow(1 - ss(d, 21, 37), 1.5);

const W = 2048;
const LIN = 64; // (px por linha)
const FILAS = 8;
export const METROS = 9.6; // o comprimento de uma volta da textura, com as linhas a 30 cm
let tex: THREE.Texture | null = null;
// cada fila é uma linha dele repetida um número inteiro de vezes (a emenda não corta palavra nenhuma)
export function filasDaFrase() {
  if (tex) return tex;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = LIN * FILAS;
  const g = c.getContext('2d')!;
  for (let f = 0; f < FILAS; f++) {
    const seq = glyphSeq(C7_LINHAS[f % 6]);
    const un = seq.reduce((a, q) => a + (q ? 1 : 0.4), 0) + 1.5;
    const n = Math.max(1, Math.round(W / (un * LIN)));
    const cel = W / (n * un);
    const lado = (Math.min(cel, LIN) / 0.86) * 0.8;
    for (let k = 0; k < n; k++) {
      let x = (k * un + 0.5) * cel;
      for (const q of seq) {
        if (q) drawGlyphPart(g, q, x + cel / 2, (f + 0.5) * LIN, lado, CAL7, 1, 3);
        x += (q ? 1 : 0.4) * cel;
      }
    }
  }
  tex = pxTex(c, true);
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// AS FAIXAS: `a` = o meio do começo; `dir` = para onde se lê; `n` = para onde a escrita olha; `h` = a altura (m); `luz` = 0..1 no começo e no fim
export class Faixas {
  private pos: number[] = [];
  private uv: number[] = [];
  private cor: number[] = [];
  private idx: number[] = [];
  private n = 0;
  poe(a: THREE.Vector3, dir: THREE.Vector3, n: THREE.Vector3, len: number, h: number, luz: [number, number] = [1, 1], desloca = 0) {
    const up = new THREE.Vector3().crossVectors(n, dir);
    const f = this.n++ % FILAS;
    const [v0, v1] = [1 - (f + 1) / FILAS + 0.004, 1 - f / FILAS - 0.004];
    const u1 = len / (METROS * (h / 0.3));
    const i0 = this.pos.length / 3;
    for (const [u, s, k] of [[0, -0.5, 0], [1, -0.5, 1], [1, 0.5, 1], [0, 0.5, 0]]) {
      this.pos.push(a.x + dir.x * len * u + up.x * h * s, a.y + dir.y * len * u + up.y * h * s, a.z + dir.z * len * u + up.z * h * s);
      this.uv.push(desloca + u1 * u, s < 0 ? v0 : v1);
      this.cor.push(luz[k], luz[k], luz[k]);
    }
    this.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  malha(cor = 0xc4c1b8) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3));
    g.setIndex(this.idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: filasDaFrase(), color: cor, vertexColors: true, alphaTest: 0.3, side: THREE.DoubleSide }));
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true; // (escrita: não é sólido)
    return m;
  }
}

// UMA LINHA QUE PASSA: uma fita de giz que anda por um caminho (a cabeça da linha é a frente dela). `poe(s)`: o fim da linha está a `s` m do começo do caminho; o que já passou do fim do
// caminho entrou na parede; `y` = o meio das letras
export class LinhaQuePassa {
  mesh: THREE.Mesh;
  len: number;
  private N = 36;
  constructor(palavras: string[], private h = 0.62) {
    const seq = glyphSeq(palavras);
    const un = seq.reduce((a, q) => a + (q ? 1 : 0.45), 0);
    const C = 64;
    const c = document.createElement('canvas');
    c.width = Math.ceil(un * C);
    c.height = C;
    const g = c.getContext('2d')!;
    let x = 0;
    for (const q of seq) {
      if (q) {
        drawGlyphPart(g, q, x + C / 2, C / 2, (C / 0.86) * 0.8, 'rgba(12,12,14,0.9)', 1, 8); // (a sombra do traço: lê-se diante da luz do Poço e da pedra clara)
        drawGlyphPart(g, q, x + C / 2, C / 2, (C / 0.86) * 0.8, CAL7, 1, 4);
      }
      x += (q ? 1 : 0.45) * C;
    }
    this.len = un * h;
    const geo = new THREE.BufferGeometry();
    const [uv, idx]: number[][] = [[], []];
    for (let i = 0; i <= this.N; i++) {
      uv.push(i / this.N, 0, i / this.N, 1);
      if (i < this.N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.N + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pxTex(c, false), alphaTest: 0.35, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = this.mesh.visible = false;
    this.mesh.userData.noCollide = this.mesh.userData.noPlan = true;
  }
  poe(s: number, L: number, caminho: (s: number, p: THREE.Vector3) => void, t: number) {
    const a = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const p = new THREE.Vector3();
    for (let i = 0; i <= this.N; i++) {
      const q = s + (i / this.N) * this.len;
      caminho(Math.max(0, Math.min(L, q)), p); // (antes da boca e depois da parede não há linha: os pontos juntam-se ali)
      const y = p.y + 0.05 * Math.sin(t * 1.1 + q * 0.55); // (respira, como o que não assenta)
      a.setXYZ(i * 2, p.x, y - this.h / 2, p.z);
      a.setXYZ(i * 2 + 1, p.x, y + this.h / 2, p.z);
    }
    a.needsUpdate = true;
  }
}

// UMA FILA QUE ASSENTA NA ESTELA (s2): os símbolos dela a giz, numa fita que vem pelo ar, para direita e lisa na pedra, e acende símbolo a símbolo com o mesmo traço de luz de qualquer palavra
// talhada (firefx.ts). `CEL` = o tamanho de um símbolo na pedra (m)
export const CEL = 2.15;
const VAO = 0.36; // (em células) entre duas palavras; os símbolos da mesma palavra vão juntos
export class FilaDaEstela {
  mesh: THREE.Mesh;
  larga: number; // (m, na pedra)
  ini: number[] = []; // o 1º símbolo de cada palavra (a contar desta fila)
  n = 0; // quantos símbolos
  private N = 40;
  private luzes: ReturnType<typeof makeWordGlow>[] = [];
  private grupo = new THREE.Group();
  private p = new THREE.Vector3();
  // `y`, `z` = o meio da fila na pedra
  constructor(raiz: THREE.Object3D, palavras: string[], y: number, z: number, seed: number) {
    const H = CELL + 2 * PAD;
    const defs = palavras.map(glyphsOf);
    const x0: number[] = []; // (em células) onde começa cada palavra
    let un = 0;
    for (const d of defs) {
      this.ini.push(this.n);
      this.n += d.length;
      x0.push(un);
      un += d.length + VAO;
    }
    un -= VAO;
    const c = document.createElement('canvas');
    c.width = Math.round(un * CELL + 2 * PAD);
    c.height = H;
    const g = c.getContext('2d')!;
    const todos = defs.flatMap((d, i) => d.map((def, j) => ({ def, x: PAD + (x0[i] + j + 0.5) * CELL })));
    // (primeiro todas as sombras: a de um símbolo não cobre o traço do vizinho)
    for (const q of todos) drawGlyphPart(g, q.def, q.x, H / 2, GLYPH_SIZE, 'rgba(12,12,14,0.9)', 1, 12); // (lê-se diante da pedra clara)
    for (const q of todos) drawGlyphPart(g, q.def, q.x, H / 2, GLYPH_SIZE, CAL7, 1, 6);
    const alto = (H / CELL) * CEL;
    this.larga = (c.width / CELL) * CEL;
    const geo = new THREE.BufferGeometry();
    const [uv, idx]: number[][] = [[], []];
    for (let i = 0; i <= this.N; i++) {
      uv.push(i / this.N, 0, i / this.N, 1);
      if (i < this.N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.N + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    this.alto = alto;
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pxTex(c, false), alphaTest: 0.35, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = this.mesh.visible = false;
    this.mesh.userData.noCollide = this.mesh.userData.noPlan = true;
    this.grupo.position.set(0, y, z + 0.012);
    this.grupo.visible = false;
    raiz.add(this.mesh, this.grupo);
    palavras.forEach((w, i) => {
      const m = defs[i].length;
      const base = new THREE.Mesh(new THREE.PlaneGeometry(((m * CELL + 2 * PAD) / CELL) * CEL, alto));
      base.visible = false;
      base.position.x = ((PAD + (x0[i] + m / 2) * CELL - c.width / 2) / CELL) * CEL;
      this.grupo.add(base);
      this.luzes.push(makeWordGlow(base, w, new THREE.Vector3(0, 0, 1), seed + i * 7, true));
    });
    this.grupo.traverse((o) => (o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true));
  }
  private alto: number;
  some() {
    this.mesh.visible = this.grupo.visible = false;
  }
  // o meio da fita a `s` m do começo do caminho; `k` = o tamanho dela (1 = o da pedra); `solta` = quanto está fora da pedra (m); `vivo` = 0 parada na pedra, 1 a respirar no ar
  poe(s: number, L: number, k: number, solta: number, vivo: number, caminho: (s: number, p: THREE.Vector3) => void, t: number) {
    const a = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const p = this.p;
    const h = (this.alto * k) / 2;
    for (let i = 0; i <= this.N; i++) {
      const q = s + (i / this.N - 0.5) * this.larga * k;
      caminho(Math.max(0, Math.min(L, q)), p);
      const y = p.y + vivo * 0.06 * Math.sin(t * 1.1 + q * 0.5);
      a.setXYZ(i * 2, p.x, y - h, p.z + solta);
      a.setXYZ(i * 2 + 1, p.x, y + h, p.z + solta);
    }
    a.needsUpdate = true;
    this.mesh.visible = true;
  }
  // `aceso(k)` = 0..1, pelo 1º símbolo de cada palavra; `ritmo` = quanto mais devagar do que o Fogo do jogador a luz escreve
  acende(aceso: (i: number) => number, na: boolean, dt: number, t: number, ritmo: number) {
    this.grupo.visible = na;
    if (na) this.luzes.forEach((l, i) => l.update(aceso(this.ini[i]), true, dt * ritmo, t));
  }
}

// O PONTO DE LUZ: a coluna do Poço vista do fundo da descida, de mais longe do que o jogo desenha. Fica na direção certa e do tamanho certo, trazida para perto
const LONGE = 34;
export function perto7(o: THREE.Object3D, lugar: THREE.Vector3, olho: THREE.Vector3, base = 1) {
  const d = olho.distanceTo(lugar);
  const k = d > LONGE ? LONGE / d : 1;
  o.position.copy(lugar).sub(olho).multiplyScalar(k).add(olho);
  o.scale.setScalar(base * k);
}
export function farol7() {
  const N = 64;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  // (9 m por 9 m, com o chão a 1,2 m da borda de baixo: a coluna, de 5 m, mais clara no meio; o halo dela; e a poça no chão)
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = ((i + 0.5) / N - 0.5) * 9;
      const y = (1 - (j + 0.5) / N) * 9 - 1.2;
      const col = y > -0.1 ? 0.62 + 0.38 * (1 - ss(Math.abs(x), 0.6, 2.4)) : 0;
      const a1 = Math.abs(x) < 2.45 ? col : 0;
      const a2 = y > -0.1 ? 0.3 * (1 - ss(Math.abs(x), 2.3, 4.4)) * (1 - 0.5 * ss(y, 3, 7)) : 0;
      const r = Math.hypot(x / 4.3, (y + 0.05) / 0.9);
      const a3 = 1 - ss(r, 0.55, 1);
      g.fillStyle = `rgba(255,253,246,${Math.min(1, Math.max(a1, a2, a3))})`;
      g.fillRect(i, j, 1, 1);
    }
  const geo = new THREE.PlaneGeometry(9, 9).translate(0, 0.6, 0); // (a origem: 2,7 m acima do chão)
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pxTex(c, false), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.userData.noCollide = m.userData.noPlan = true;
  m.frustumCulled = false;
  return m;
}
