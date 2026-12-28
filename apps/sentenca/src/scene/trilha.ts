// OS CAMINHOS DE FOGO (DESIGN.md §256): a canaleta de óleo no chão e o fogo correndo nela, um desenho só para todas as salas (as canaletas
// entre braseiros do capítulo 1 e 2, o pavio da Chama Curta, a árvore de canaletas do Entulho). Antes a canaleta era uma faixa escura pintada
// no chão e o fogo, uma chaminha só andando sobre uma tira laranja chapada. Agora:
//  · o SULCO tem borda de pedra de verdade (dois lábios baixos, 3 cm, com a luz batendo em cima) e o fundo de óleo com as setas (a direção do
//    óleo continua igual: é informação do puzzle). Tudo marcado para o `kit.bake` juntar: as canaletas de uma sala viram um desenho só;
//  · o ÓLEO QUEIMANDO acende atrás da frente e esfria com o tempo: branco-amarelo na frente, laranja, vermelho, e fica em BRASA que pulsa
//    (a canaleta que já queimou continua se lendo de longe, como antes);
//  · as CHAMAS nascem ao longo do caminho quando a frente passa, crescem, tremem e baixam até sumir, com FAÍSCAS subindo. Todas as chamas e
//    faíscas de uma sala são UM desenho só (um InstancedMesh por sala, `campo`), de frente para a câmera;
//  · a LUZ da frente anda com ela (como antes).
import * as THREE from 'three';
import type { Kit } from './kit';

const agora = () => performance.now() / 1000;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ── o óleo aceso: um desenho de pixels quase branco (a cor vem do calor, nos vértices), com manchas mais escuras e a borda irregular ──
let oleoTex: THREE.CanvasTexture | null = null;
function oleoTexture() {
  if (oleoTex) return oleoTex;
  const W = 16;
  const H = 8;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const borda = y === 0 || y === H - 1;
      if (borda && rnd() < 0.55) continue; // a beira rasgada
      const v = y === 1 || y === H - 2 ? 0.62 : rnd() < 0.22 ? 0.68 : rnd() < 0.3 ? 0.84 : 1;
      const k = Math.round(v * 255);
      g.fillStyle = `rgb(${k},${k},${k})`;
      g.fillRect(x, y, 1, 1);
    }
  oleoTex = new THREE.CanvasTexture(c);
  oleoTex.magFilter = THREE.NearestFilter;
  oleoTex.minFilter = THREE.NearestFilter;
  oleoTex.generateMipmaps = false;
  oleoTex.wrapS = oleoTex.wrapT = THREE.RepeatWrapping;
  oleoTex.colorSpace = THREE.SRGBColorSpace;
  return oleoTex;
}

// os materiais de uma sala (os mesmos para todas as canaletas dela, para o `bake` juntar)
const mats = new WeakMap<Kit, Map<string, THREE.Material>>();
function mat(kit: Kit, key: string, make: () => THREE.Material) {
  let m = mats.get(kit);
  if (!m) mats.set(kit, (m = new Map()));
  let r = m.get(key);
  if (!r) m.set(key, (r = make()));
  return r;
}

// ══ O CAMPO DE CHAMAS de uma sala: todas as chamas e faíscas das canaletas num InstancedMesh só, viradas para a câmera ══
interface Chama {
  dono: number;
  x: number;
  y: number;
  z: number;
  nasce: number;
  vida: number;
  h: number;
  flip: number;
  faisca: boolean;
  vx: number;
  vz: number;
}
const CAP = 320;
class Campo {
  mesh: THREE.InstancedMesh;
  itens: Chama[] = [];
  private camQ = new THREE.Quaternion();
  private q = new THREE.Quaternion();
  private q2 = new THREE.Quaternion();
  private m = new THREE.Matrix4();
  private p = V();
  private s = V();
  private c = new THREE.Color();
  private mat: THREE.MeshBasicMaterial;
  constructor(private kit: Kit) {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.translate(0, 0.5, 0); // o pé da chama no chão
    this.mat = new THREE.MeshBasicMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, CAP);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, this.c.setRGB(1, 1, 1));
    this.mesh.count = 0;
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    Object.assign(this.mesh.userData, { noCollide: true, noPlan: true, noShadow: true });
    // a câmera de quem desenha (o giro dela no espaço da sala), para as chamas ficarem de frente no próximo quadro
    this.mesh.onBeforeRender = (_r, _s, cam) => {
      const pai = this.mesh.parent;
      if (!pai) return;
      pai.getWorldQuaternion(this.q).invert();
      this.camQ.copy(this.q).multiply(cam.getWorldQuaternion(this.q2));
    };
    kit.group.add(this.mesh);
    kit.fxUpd.push(() => this.tick());
  }
  poe(c: Chama) {
    if (this.itens.length >= CAP) this.itens.shift();
    this.itens.push(c);
  }
  mata(dono: number) {
    this.itens = this.itens.filter((c) => c.dono !== dono);
  }
  private tick() {
    const t = agora();
    this.itens = this.itens.filter((c) => t - c.nasce < c.vida);
    const n = this.itens.length;
    this.mesh.visible = n > 0;
    this.mesh.count = n;
    if (!n) return;
    this.mat.map = this.kit.frame(t * 9);
    for (let i = 0; i < n; i++) {
      const c = this.itens[i];
      const a = t - c.nasce;
      const u = a / c.vida;
      if (c.faisca) {
        // a faísca: sobe, deriva e apaga
        this.p.set(c.x + c.vx * a, c.y + a * 0.55 + Math.sin(a * 9 + c.flip * 3) * 0.02, c.z + c.vz * a);
        const k = c.h * (1 - u);
        this.s.set(k, k, 1);
        this.c.setRGB(1, 0.9 - u * 0.4, 0.55 - u * 0.4);
      } else {
        // a chama: cresce de uma vez, treme, baixa e some
        const cresce = Math.min(1, a / 0.09);
        const baixa = u < 0.22 ? 1 : Math.sqrt(Math.max(0, 1 - (u - 0.22) / 0.78));
        const treme = 1 + 0.12 * Math.sin(t * 17 + c.flip * 5.3) + 0.06 * Math.sin(t * 29 + c.x * 7);
        const h = c.h * cresce * baixa * treme;
        this.p.set(c.x, c.y, c.z);
        this.s.set(h * 0.86 * c.flip, h, 1);
        const f = u < 0.4 ? 1 : 1 - (u - 0.4) * 0.6;
        this.c.setRGB(1, f, f * 0.9);
      }
      this.m.compose(this.p, this.camQ, this.s);
      this.mesh.setMatrixAt(i, this.m);
      this.mesh.setColorAt(i, this.c);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
const campos = new WeakMap<Kit, Campo>();
function campo(kit: Kit) {
  let c = campos.get(kit);
  if (!c) campos.set(kit, (c = new Campo(kit)));
  return c;
}

// ══ A CANALETA ══
export interface Trilha {
  set(k: number, queimado: boolean): void; // k = 0..1, até onde o fogo já correu; queimado = a corrida acabou
  length: number;
}
export interface TrilhaOpts {
  largura?: number; // a largura do sulco (m), com os lábios
  sulco?: THREE.Texture; // o fundo com as setas (u ao longo, em ladrilhos de `ladrilho` m; v de um lado ao outro)
  ladrilho?: number; // quantos metros cada repetição do fundo ocupa ao longo
  labio?: boolean; // a borda de pedra (os dois lábios)
  chama?: number; // a altura das chamas (m)
  luz?: number; // a força da luz da frente
  passo?: number; // de quanto em quanto nasce uma chama (m)
  // (§274) SÓ O FOGO, numa peça que já tem o sulco dela (as canaletas de parede do Fio Pesado, a calha de madeira da Ponte, as gangorras): sem
  // fundo, sem lábios e sem luz própria (a da peça continua). `pai`: a peça que se mexe (os pontos são no espaço dela; as chamas nascem onde ela
  // está agora). `normais`: para onde olha cada trecho (padrão: para cima)
  soFogo?: boolean;
  pai?: THREE.Object3D;
  normais?: THREE.Vector3[];
}
let donos = 0;
// (o som, docs/cap4/som.md) as frentes de fogo que andam agora, por sala (o `kit.group` dela): onde está cada uma (local da sala) e quando andou. Quem lê é
// engine/ambience.ts; uma frente parada há mais de 0,2 s não conta (a sala foi recomeçada, ou o jogador a deixou)
export const frentes = new WeakMap<THREE.Object3D, Map<number, { p: THREE.Vector3; em: number }>>();
export const FRENTE_VIVA = 0.2;
// `pts`: o caminho na sala, [x, y, z] (y = a altura do fundo do sulco; o fogo corre do primeiro ponto para o último)
export function makeTrilha(kit: Kit, pts: [number, number, number][], o: TrilhaOpts = {}): Trilha {
  const W = o.largura ?? 0.3;
  const LW = Math.min(0.055, W * 0.2); // o lábio
  const LH = 0.03;
  const tile = o.ladrilho ?? 0.32;
  const dono = ++donos;
  const fogoW = W - 2 * LW - 0.02;
  // os segmentos
  interface Seg {
    a: THREE.Vector3;
    b: THREE.Vector3;
    dir: THREE.Vector3;
    lado: THREE.Vector3;
    up: THREE.Vector3;
    len: number;
    at: number;
  }
  const segs: Seg[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = V(...pts[i - 1]);
    const b = V(...pts[i]);
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 1e-3) continue;
    dir.normalize();
    const lado = V().crossVectors(dir, o.normais?.[i - 1] ?? V(0, 1, 0));
    if (lado.lengthSq() < 1e-6) lado.set(1, 0, 0);
    lado.normalize();
    const up = V().crossVectors(lado, dir).normalize();
    segs.push({ a, b, dir, lado, up, len, at: total });
    total += len;
  }

  // ── o SULCO (fixo; o `bake` junta) ──
  const fundoMat = mat(kit, 'fundo:' + (o.sulco?.uuid ?? 'x'), () => {
    const m = new THREE.MeshLambertMaterial({ map: o.sulco ?? null, color: o.sulco ? 0xffffff : 0x1a1418, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
    return m;
  });
  const labioMat = kit.slab;
  const basis = new THREE.Matrix4();
  if (!o.soFogo) segs.forEach((sg, i) => {
    basis.makeBasis(sg.dir, sg.up, sg.lado);
    const ext = i < segs.length - 1 ? W / 2 : 0; // a emenda das curvas
    const ext0 = i > 0 ? W / 2 : 0;
    const L = sg.len + ext + ext0;
    // o fundo: u em ladrilhos ao longo (desde o começo do caminho, as setas não pulam na emenda), v de um lado ao outro
    const fg = new THREE.PlaneGeometry(L, W, 1, 1);
    fg.rotateX(-Math.PI / 2);
    const uv = fg.attributes.uv as THREE.BufferAttribute;
    const pp = fg.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pp.count; k++) {
      const x = pp.getX(k) + L / 2 - ext0; // metros desde o começo do segmento
      uv.setXY(k, (sg.at + x) / tile, pp.getZ(k) > 0 ? 0 : 1);
    }
    fg.translate(L / 2 - ext0, 0.006 + i * 0.0006, 0);
    fg.applyMatrix4(basis);
    fg.translate(sg.a.x, sg.a.y, sg.a.z);
    const fm = new THREE.Mesh(fg, fundoMat);
    Object.assign(fm.userData, { noCollide: true, merge: true, noShadow: true });
    fm.receiveShadow = true;
    kit.group.add(fm);
    if (o.labio === false) return;
    // os dois lábios: caixas baixas ao longo, a pedra lavrada em metros
    for (const s of [-1, 1]) {
      const lg = new THREE.BoxGeometry(L, LH, LW);
      const lu = lg.attributes.uv as THREE.BufferAttribute;
      const ln = lg.attributes.normal as THREE.BufferAttribute;
      for (let k = 0; k < lu.count; k++) {
        const ax = Math.abs(ln.getX(k));
        const ay = Math.abs(ln.getY(k));
        const [du, dv] = ax > 0.5 ? [LW, LH] : ay > 0.5 ? [L, LW] : [L, LH];
        lu.setXY(k, (lu.getX(k) * du + (ax > 0.5 ? 0 : sg.at)) / 1.2, (lu.getY(k) * dv) / 1.2);
      }
      lg.translate(L / 2 - ext0, LH / 2 + 0.004 + i * 0.0006, s * (W / 2 - LW / 2));
      lg.applyMatrix4(basis);
      lg.translate(sg.a.x, sg.a.y, sg.a.z);
      const lm = new THREE.Mesh(lg, labioMat);
      Object.assign(lm.userData, { noCollide: true, merge: true });
      lm.receiveShadow = true;
      kit.group.add(lm);
    }
  });

  // ── o ÓLEO QUEIMANDO: uma tira por canaleta, os vértices a cada ~12 cm com a cor do calor (a idade do fogo ali) ──
  const passoV = 0.12;
  const vs: { s: number; x: number; y: number; z: number; t: number; sem: number }[] = [];
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  segs.forEach((sg) => {
    const n = Math.max(1, Math.ceil(sg.len / passoV));
    const base = vs.length;
    for (let j = 0; j <= n; j++) {
      const f = j / n;
      const c = sg.a.clone().addScaledVector(sg.dir, sg.len * f).addScaledVector(sg.up, 0.016);
      for (const s of [-1, 1]) {
        const p = c.clone().addScaledVector(sg.lado, (s * fogoW) / 2);
        pos.push(p.x, p.y, p.z);
        uvs.push((sg.at + sg.len * f) / 0.42, s < 0 ? 0 : 1);
        vs.push({ s: sg.at + sg.len * f, x: c.x, y: c.y, z: c.z, t: NaN, sem: Math.random() * 6.28 });
      }
      if (j < n) {
        const a = base + j * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); // (de frente para `up`: antes ele olhava para dentro da pedra e não aparecia, §274)
      }
    }
  });
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const cor = new Float32Array(vs.length * 4);
  bg.setAttribute('color', new THREE.BufferAttribute(cor, 4));
  bg.setIndex(idx);
  const oleo = oleoTexture();
  const bm = mat(kit, 'oleo', () => new THREE.MeshBasicMaterial({ map: oleo, vertexColors: true, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 }));
  const burn = new THREE.Mesh(bg, bm);
  Object.assign(burn.userData, { noCollide: true, noPlan: true, noShadow: true });
  burn.visible = false;
  burn.frustumCulled = false;
  (o.pai ?? kit.group).add(burn);

  // as chamas: um ponto a cada `passo` m; a luz da frente
  const passo = o.passo ?? 0.22;
  const altura = o.chama ?? 0.44;
  const slots: { s: number; p: THREE.Vector3; foi: boolean }[] = [];
  // (a cada `passo`, com um tanto de sorte no lugar: ao longo e de lado, para não virar uma fila de velas)
  for (let s = passo * 0.4; s < total; s += passo * (0.7 + Math.random() * 0.6)) {
    const p = pontoEm(Math.min(total, s));
    const sg = segs.find((g) => s <= g.at + g.len) ?? segs[segs.length - 1];
    p.addScaledVector(sg.lado, (Math.random() - 0.5) * fogoW * 0.5);
    slots.push({ s, p, foi: false });
  }
  const lamp = o.soFogo ? null : kit.light(pts[0][0], pts[0][1] + 0.5, pts[0][2], 0xff7a2e, 0);
  // (a peça que se mexe: do espaço dela para o da sala)
  const naSala = (p: THREE.Vector3) => (o.pai ? kit.group.worldToLocal(o.pai.localToWorld(p.clone())) : p);
  function pontoEm(d: number) {
    for (const sg of segs) if (d <= sg.at + sg.len || sg === segs[segs.length - 1]) return sg.a.clone().addScaledVector(sg.dir, Math.min(sg.len, d - sg.at)).addScaledVector(sg.up, 0.02);
    return V(...pts[0]);
  }

  // o calor → a cor (r, g, b, a) para uma idade (s) do fogo naquele ponto
  const calor = (a: number, sem: number, t: number, out: Float32Array, o4: number) => {
    let r: number, g: number, b: number, al: number;
    if (a < 0.1) [r, g, b, al] = [1, 0.96, 0.7, 1];
    else if (a < 0.5) {
      const f = (a - 0.1) / 0.4;
      [r, g, b, al] = [1, 0.96 - f * 0.42, 0.7 - f * 0.58, 1];
    } else if (a < 1.6) {
      const f = (a - 0.5) / 1.1;
      [r, g, b, al] = [1, 0.54 - f * 0.18, 0.12 - f * 0.04, 1];
    } else if (a < 3.6) {
      const f = (a - 1.6) / 2;
      [r, g, b, al] = [1 - f * 0.08, 0.36 - f * 0.08, 0.08, 1 - f * 0.08];
    } else [r, g, b, al] = [0.92, 0.28, 0.08, 0.92];
    // a brasa pulsa (cada ponto no seu tempo)
    if (a > 1.2) {
      const p = 0.72 + 0.28 * Math.sin(t * 2.3 + sem) * Math.sin(t * 0.9 + sem * 1.7);
      r *= p;
      g *= p;
    }
    // (as cores acima são as da tela; o vértice é em luz linear: sem isto a brasa vermelha saía bege)
    out[o4] = r ** 2.2;
    out[o4 + 1] = g ** 2.2;
    out[o4 + 2] = b ** 2.2;
    out[o4 + 3] = al;
  };
  let d0 = 0; // até onde a frente já foi
  let ativo = false;
  let frente = -1; // a frente ainda correndo (m); -1 = parada
  const cp = campo(kit);
  const pinta = () => {
    const t = agora();
    for (let i = 0; i < vs.length; i++) {
      const v = vs[i];
      if (Number.isNaN(v.t)) {
        cor[i * 4 + 3] = 0;
        continue;
      }
      calor(t - v.t, v.sem, t, cor, i * 4);
    }
    (bg.attributes.color as THREE.BufferAttribute).needsUpdate = true;
    oleo.offset.x = -t * 0.9; // o óleo aceso escorre
  };
  kit.fxUpd.push(() => {
    if (ativo) pinta();
    if (lamp && frente >= 0) {
      const p = pontoEm(frente);
      lamp.pos.set(p.x, p.y + 0.5, p.z);
    }
  });
  const trilha: Trilha = {
    length: total,
    set(k, queimado) {
      const d = Math.max(0, Math.min(1, k)) * total;
      if (k <= 0.0001) {
        if (!ativo && d0 === 0) return; // (já está apagado)
        // a Casa repôs: tudo apagado
        d0 = 0;
        ativo = false;
        frente = -1;
        burn.visible = false;
        if (lamp) lamp.intensity = 0;
        for (const v of vs) v.t = NaN;
        for (const s of slots) s.foi = false;
        cp.mata(dono);
        return;
      }
      const t = agora();
      if (d < d0 - 1e-4) {
        // voltou para trás sem zerar (não acontece; por garantia, recomeça daqui)
        for (const v of vs) if (v.s > d) v.t = NaN;
        for (const s of slots) if (s.s > d) s.foi = false;
      }
      for (const v of vs) if (Number.isNaN(v.t) && v.s <= d + 1e-4) v.t = t - Math.max(0, (d - v.s) / Math.max(0.5, total)) * 0.15;
      for (const s of slots) {
        if (s.foi || s.s > d) continue;
        s.foi = true;
        const h = altura * (0.65 + Math.random() * 0.75);
        const q = naSala(s.p);
        cp.poe({ dono, x: q.x, y: q.y, z: q.z, nasce: t, vida: 0.7 + Math.random() * 0.9, h, flip: Math.random() < 0.5 ? -1 : 1, faisca: false, vx: 0, vz: 0 });
        if (Math.random() < 0.7)
          cp.poe({ dono, x: q.x, y: q.y + h * 0.5, z: q.z, nasce: t + Math.random() * 0.2, vida: 0.5 + Math.random() * 0.5, h: 0.045, flip: Math.random() * 6, faisca: true, vx: (Math.random() - 0.5) * 0.3, vz: (Math.random() - 0.5) * 0.3 });
      }
      const d0anda = d0;
      d0 = d;
      ativo = true;
      burn.visible = true;
      const corre = k < 1 && !queimado;
      if (corre && d > d0anda) {
        let fs = frentes.get(kit.group);
        if (!fs) frentes.set(kit.group, (fs = new Map()));
        const f = fs.get(dono);
        const p = naSala(pontoEm(d));
        if (f) (f.p.copy(p), (f.em = t));
        else fs.set(dono, { p, em: t });
      } else if (!corre) frentes.get(kit.group)?.delete(dono);
      frente = corre ? d : -1;
      if (lamp) lamp.intensity = corre ? (o.luz ?? 16) : 0;
      if (lamp && corre) {
        const p = pontoEm(d);
        lamp.pos.set(p.x, p.y + 0.5, p.z);
      }
      pinta();
    },
  };
  if (import.meta.env.DEV) ((globalThis as unknown as { __trilhas?: Trilha[] }).__trilhas ??= []).push(trilha); // (testes: ver o fogo sem resolver a sala)
  return trilha;
}
