// OS OBJETOS DA CIDADE: jarros e cestos (INSTANCIADOS: uma geometria, muitas cópias, uma chamada de desenho), bancos de pedra, plantas em
// vasos de pedra e a oliveira. As folhas balançam um pouco (o vento), cada planta na sua fase.
// Formas de poucas faces e `flatShading`: na imagem de 240 px a silhueta e a massa leem, o detalhe fino não.
import * as THREE from 'three';
import type { Kit } from './kit';
import { lambert } from './kit';
import { PAREDE } from './colisao';
import { rng } from './util';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// junta as peças de um objeto que se mexe inteiro (os galhos e as folhas de uma planta, a copa da oliveira) numa malha por material: uma
// chamada de desenho por cor em vez de uma por peça
function porMaterial(pecas: { geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4 }[], sombra = true) {
  const grupos = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const { geo, mat, m } of pecas) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!grupos.has(mat)) grupos.set(mat, []);
    grupos.get(mat)!.push(g);
  }
  const saida: THREE.Mesh[] = [];
  for (const [mat, geos] of grupos) {
    const mesh = new THREE.Mesh(mergeGeometries(geos, false), mat);
    mesh.castShadow = sombra;
    mesh.receiveShadow = true;
    saida.push(mesh);
  }
  return saida;
}
const _o = new THREE.Object3D();
const matriz = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
  _o.position.set(x, y, z);
  _o.rotation.set(rx, ry, rz);
  _o.scale.set(sx, sy, sz);
  _o.updateMatrix();
  return _o.matrix.clone();
};

// o perfil do jarro de barro (torneado)
export const geoJarro = (() => {
  const pts: THREE.Vector2[] = [];
  for (const [r, y] of [[0, 0], [0.16, 0.02], [0.24, 0.2], [0.26, 0.38], [0.18, 0.56], [0.1, 0.62], [0.13, 0.7]]) pts.push(new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 8);
})();

export class Objetos {
  private balancos: ((t: number) => void)[] = [];
  private folha = lambert({ color: '#6a7a40', flatShading: true });
  private folha2 = lambert({ color: '#8e9a58', flatShading: true });
  private galho = lambert({ color: '#a08a50' });
  constructor(private kit: Kit) {}

  // jarros: [x, z, escala]
  jarros(lista: [number, number, number][]) {
    const im = new THREE.InstancedMesh(geoJarro, this.kit.M.barro, lista.length);
    const m4 = new THREE.Matrix4();
    lista.forEach(([x, z, s], i) => {
      im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i, 0)), new THREE.Vector3(s, s, s)));
      this.kit.col.add(x - 0.25 * s, x + 0.25 * s, z - 0.25 * s, z + 0.25 * s, 0.7 * s);
    });
    im.castShadow = im.receiveShadow = true;
    this.kit.cena.add(im);
    return im;
  }
  // cestos de fruta e de grão: [x, z, cor do que vai dentro]
  cestos(lista: [number, number, string][], madeira: THREE.Texture) {
    const bg = new THREE.CylinderGeometry(0.25, 0.2, 0.25, 7);
    bg.translate(0, 0.125, 0);
    const ib = new THREE.InstancedMesh(bg, lambert({ map: madeira }), lista.length);
    const fg = new THREE.DodecahedronGeometry(0.2, 0);
    fg.scale(1, 0.5, 1);
    fg.translate(0, 0.27, 0);
    const iff = new THREE.InstancedMesh(fg, lambert({ color: '#ffffff', flatShading: true }), lista.length);
    const m4 = new THREE.Matrix4();
    lista.forEach(([x, z, c], i) => {
      m4.makeTranslation(x, 0, z);
      ib.setMatrixAt(i, m4);
      iff.setMatrixAt(i, m4);
      iff.setColorAt(i, new THREE.Color(c));
      this.kit.col.add(x - 0.25, x + 0.25, z - 0.25, z + 0.25, 0.4);
    });
    ib.castShadow = iff.castShadow = true;
    ib.receiveShadow = iff.receiveShadow = true;
    this.kit.cena.add(ib, iff);
  }
  // banco de pedra: assento em laje sobre dois pés; `ao` = 'x' ou 'z' (ao longo de que eixo)
  banco(x: number, z: number, ao: 'x' | 'z', len: number, h = 0.45) {
    const { M } = this.kit;
    const [w, d] = ao === 'z' ? [0.5, len] : [len, 0.5];
    this.kit.sbox(w, 0.1, d, M.laje, x, h, z);
    for (const s of [-1, 1]) {
      const o = (len / 2 - 0.3) * s;
      this.kit.sbox(ao === 'z' ? 0.4 : 0.2, h - 0.05, ao === 'z' ? 0.2 : 0.4, M.laje2, x + (ao === 'z' ? 0 : o), (h - 0.05) / 2, z + (ao === 'z' ? o : 0));
    }
    this.kit.col.add(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 0.05);
  }
  // planta num vaso de pedra: galhos finos e cinco bolos de folha
  arbusto(x: number, z: number, seed: number, alturaVaso = 0.5) {
    const { M } = this.kit;
    const r = rng(seed);
    this.kit.sbox(0.9, alturaVaso, 0.9, M.laje, x, alturaVaso / 2, z);
    this.kit.sbox(0.76, 0.03, 0.76, M.terra, x, alturaVaso + 0.01, z, { cast: false });
    this.kit.col.add(x - 0.45, x + 0.45, z - 0.45, z + 0.45, PAREDE);
    const g = new THREE.Group();
    g.position.set(x, alturaVaso, z);
    this.kit.cena.add(g);
    const pecas: { geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4 }[] = [];
    for (let i = 0; i < 8; i++) {
      const h = 0.4 + r() * 0.5;
      const geo = new THREE.BoxGeometry(0.04, h, 0.04).translate(0, h / 2, 0);
      pecas.push({ geo, mat: this.galho, m: matriz(0, 0, 0, (r() - 0.5) * 1.1, r() * 6, (r() - 0.5) * 1.1) });
    }
    for (let i = 0; i < 5; i++) {
      const geo = new THREE.IcosahedronGeometry(0.18 + r() * 0.14, 0);
      const mat = r() < 0.5 ? this.folha : this.folha2;
      pecas.push({ geo, mat, m: matriz((r() - 0.5) * 0.5, 0.3 + r() * 0.45, (r() - 0.5) * 0.5) });
    }
    for (const mesh of porMaterial(pecas)) g.add(mesh);
    const ph = r() * 6;
    this.balancos.push((t) => {
      g.rotation.z = Math.sin(t * 1.3 + ph) * 0.05;
      g.rotation.x = Math.sin(t * 1.1 + ph * 2) * 0.03;
    });
  }
  // a oliveira num canteiro redondo: tronco torto e a copa em nove bolos achatados de três verdes (o prateado da oliveira)
  oliveira(x: number, z: number, seed: number) {
    const { M } = this.kit;
    this.kit.scil(0.95, 1.0, 0.45, 10, M.laje, x, 0.225, z);
    this.kit.col.add(x - 0.9, x + 0.9, z - 0.9, z + 0.9, PAREDE);
    this.kit.sbox(1.5, 0.02, 1.5, M.terra, x, 0.45, z, { cast: false });
    const tronco = lambert({ color: '#6a5a48', flatShading: true });
    const arvore = new THREE.Group();
    arvore.position.set(x, 0.45, z);
    this.kit.cena.add(arvore);
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 1.6, 6), tronco);
    t1.position.set(0.05, 0.8, 0);
    t1.rotation.z = -0.15;
    t1.castShadow = true;
    arvore.add(t1);
    const copa = new THREE.Group();
    arvore.add(copa);
    const r = rng(seed);
    const om = [lambert({ color: '#5e7068', flatShading: true }), lambert({ color: '#7f958c', flatShading: true }), lambert({ color: '#4a5a30', flatShading: true })];
    const pecas: { geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4 }[] = [];
    for (let i = 0; i < 9; i++) pecas.push({ geo: new THREE.IcosahedronGeometry(0.42 + r() * 0.3, 0), mat: om[i % 3], m: matriz((r() - 0.5) * 1.8, 1.9 + r() * 0.8, (r() - 0.5) * 1.6, 0, 0, 0, 1, 0.65, 1) });
    for (const mesh of porMaterial(pecas)) copa.add(mesh);
    const ph = r() * 5;
    this.balancos.push((t) => {
      copa.rotation.z = Math.sin(t * 0.8 + ph) * 0.025;
      copa.position.x = Math.sin(t * 0.8 + ph) * 0.04;
    });
  }
  // qualquer coisa que balança (um pano, uma balança): registre aqui
  balanca(f: (t: number) => void) {
    this.balancos.push(f);
  }
  atualizar(t: number) {
    for (const f of this.balancos) f(t);
  }
}
