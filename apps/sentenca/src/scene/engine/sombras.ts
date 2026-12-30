// AS SOMBRAS DO QUE ESTÁ PARADO, NUMA PEÇA SÓ (DESIGN.md §341, pedido do Pedro: «desempenho é a prioridade máxima»). A cada passo do jogador, as chamas à volta dele refazem o
// mapa de sombra (seis faces cada, duas por quadro), e em cada face o motor desenhava a sala INTEIRA, peça a peça: em A Lousa, 1600 dos 2060 desenhos do quadro eram isso, para
// uma cena em que só o corpo e o dado se tinham mexido. Aqui as peças paradas de cada sala (e de cada corredor) são juntadas em meia dúzia de blocos, só com a forma, e é isso
// que vai para o mapa de sombra. A imagem não muda: são os mesmos triângulos, no mesmo lugar, com o mesmo lado virado para a luz.
// O resto do jogo não sabe que isto existe: os blocos entram na cena só durante o passe das sombras e saem logo a seguir. Antes de cada passe confere-se cada peça:
//   · mudou de lugar, de forma ou de material: sai do bloco e volta a ser desenhada sozinha (parada há bastante tempo, entra outra vez);
//   · apagou-se (ou deixou de fazer sombra): os triângulos dela no bloco viram pó, e voltam quando ela volta.
import * as THREE from 'three';

interface Forma { pos: Float32Array; idx: Uint32Array; v: number }
interface Bloco { malha: THREE.Mesh; pos: Float32Array; idx: Uint16Array | Uint32Array }
interface Peca { o: THREE.Mesh; g: THREE.BufferGeometry; f: Forma; v: number; lado: THREE.Side; m: Float64Array; b: Bloco; v0: number; i0: number; dentro: boolean; solta: boolean; parada: number }
interface Sala { pecas: Peca[]; blocos: Bloco[] }
type Passe = { render(luzes: THREE.Light[], cena: THREE.Scene, camera: THREE.Camera): void };

const CASA = 12; // m: o lado de um bloco (uma face da chama só desenha os blocos que vê)
const VOLTA = 150; // quantos passes parada até voltar para o bloco
const N = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14]; // (os números da matriz que contam)

export interface SombrasCtx {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly vivas: () => THREE.Object3D[]; // as salas e os corredores que se desenham agora
}

export function createSombras(cx: SombrasCtx) {
  const salas = new Map<THREE.Object3D, Sala>();
  const formas = new WeakMap<THREE.BufferGeometry, Forma>();
  const estado = { on: true, pula: 0, soltas: 0, juntas: 0 }; // (`pula`: a preparação da placa acende tudo; aí cada peça vai sozinha)
  const mats = new Map<THREE.Side, THREE.Material>();
  const matDe = (s: THREE.Side) => mats.get(s) ?? (mats.set(s, new THREE.MeshBasicMaterial({ side: s })), mats.get(s)!);
  const raiz = new THREE.Group();
  raiz.matrixAutoUpdate = false;

  // a forma de uma geometria: só os pontos (cada um uma vez) e os triângulos
  const formaDe = (g: THREE.BufferGeometry): Forma | null => {
    const p = g.attributes.position as THREE.BufferAttribute;
    const ja = formas.get(g);
    if (ja && ja.v === p.version) return ja;
    const n = p.count;
    const de = new Uint32Array(n);
    const pos = new Float32Array(n * 3);
    const bits = new Int32Array(pos.buffer);
    let cap = 16;
    while (cap < n * 2) cap *= 2;
    const mesa = new Int32Array(cap).fill(-1);
    let q = 0;
    for (let i = 0; i < n; i++) {
      const k = q * 3;
      pos[k] = p.getX(i) + 0;
      pos[k + 1] = p.getY(i) + 0;
      pos[k + 2] = p.getZ(i) + 0;
      let h = (Math.imul(bits[k], 73856093) ^ Math.imul(bits[k + 1], 19349663) ^ Math.imul(bits[k + 2], 83492791)) >>> 0;
      h = (h ^ (h >>> 15)) & (cap - 1);
      for (;;) {
        const e = mesa[h];
        if (e < 0) {
          mesa[h] = q;
          de[i] = q++;
          break;
        }
        if (bits[e * 3] === bits[k] && bits[e * 3 + 1] === bits[k + 1] && bits[e * 3 + 2] === bits[k + 2]) {
          de[i] = e;
          break;
        }
        h = (h + 1) & (cap - 1);
      }
    }
    const t = g.index ? g.index.count : n;
    const idx = new Uint32Array(t - (t % 3));
    let w = 0;
    for (let i = 0; i + 2 < t; i += 3) {
      const [a, b, c] = g.index ? [de[g.index.getX(i)], de[g.index.getX(i + 1)], de[g.index.getX(i + 2)]] : [de[i], de[i + 1], de[i + 2]];
      if (a === b || b === c || a === c) continue;
      idx[w++] = a;
      idx[w++] = b;
      idx[w++] = c;
    }
    if (!w) return null;
    const f = { pos: pos.slice(0, q * 3), idx: idx.slice(0, w), v: p.version };
    formas.set(g, f);
    return f;
  };
  type Mat = THREE.Material & { alphaTest: number; alphaMap?: unknown; displacementMap?: unknown; wireframe?: boolean };
  const simples = (t: Mat) => t.visible && !(t.alphaTest > 0) && !t.alphaMap && !t.displacementMap && !t.wireframe && !(t.clipShadows && t.clippingPlanes?.length);
  // o que se pode juntar: uma malha simples cuja sombra depende apenas da forma (uma caixa com um material por face também: eram seis desenhos cada uma)
  const serve = (o: THREE.Object3D): o is THREE.Mesh => {
    const m = o as THREE.Mesh & { isSkinnedMesh?: boolean; isInstancedMesh?: boolean; isBatchedMesh?: boolean };
    if (!m.isMesh || !m.castShadow || m.isSkinnedMesh || m.isInstancedMesh || m.isBatchedMesh || m.customDepthMaterial || m.customDistanceMaterial) return false;
    const g = m.geometry;
    const p = g?.attributes.position as THREE.BufferAttribute | undefined;
    if (!p || p.itemSize !== 3 || (p as unknown as { isInterleavedBufferAttribute?: boolean }).isInterleavedBufferAttribute || g.morphAttributes.position || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
    if (p.usage !== THREE.StaticDrawUsage) return false;
    if (!Array.isArray(m.material)) return simples(m.material as Mat);
    const lado = ladoDe(m);
    return m.material.every((t) => simples(t as Mat) && ladoMat(t) === lado) && g.groups.every((k) => !!(m.material as THREE.Material[])[k.materialIndex ?? 0]) && g.groups.reduce((a, k) => a + k.count, 0) === (g.index ?? p).count;
  };
  const ladoMat = (t: THREE.Material) => {
    return t.shadowSide !== null ? (t.shadowSide === THREE.FrontSide ? THREE.BackSide : t.shadowSide === THREE.BackSide ? THREE.FrontSide : THREE.DoubleSide) : t.side; // (o three vira o lado sozinho: aqui diz-se o do material)
  };
  const ladoDe = (o: THREE.Mesh) => ladoMat(Array.isArray(o.material) ? o.material[0] : o.material);
  const poePos = (p: Peca) => {
    const e = p.o.matrixWorld.elements;
    const s = p.f.pos;
    const d = p.b.pos;
    for (let i = 0, k = p.v0 * 3; i < s.length; i += 3, k += 3) {
      const [x, y, z] = [s[i], s[i + 1], s[i + 2]];
      d[k] = e[0] * x + e[4] * y + e[8] * z + e[12];
      d[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      d[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    for (let i = 0; i < 12; i++) p.m[i] = e[N[i]];
  };
  const poeIdx = (p: Peca, sim: boolean) => {
    const s = p.f.idx;
    const d = p.b.idx;
    const v = p.v0;
    if (!sim) d.fill(v, p.i0, p.i0 + s.length);
    else if (p.o.matrixWorld.determinant() < 0) {
      for (let i = 0; i < s.length; i += 3) (d[p.i0 + i] = v + s[i]), (d[p.i0 + i + 1] = v + s[i + 2]), (d[p.i0 + i + 2] = v + s[i + 1]);
    } else for (let i = 0; i < s.length; i++) d[p.i0 + i] = v + s[i];
    p.dentro = sim;
  };
  const muda = (a: THREE.BufferAttribute, de: number, n: number) => {
    a.addUpdateRange(de, n);
    a.needsUpdate = true;
  };
  // à vista (ela e tudo o que a segura, até à sala) e a fazer sombra
  const acesa = (o: THREE.Mesh, g: THREE.Object3D) => {
    if (!o.castShadow || !(o.layers.mask & 1)) return false;
    for (let q: THREE.Object3D | null = o; q && q !== g; q = q.parent) if (!q.visible) return false;
    return true;
  };

  const monta = (g: THREE.Object3D): Sala => {
    const casas = new Map<string, { lado: THREE.Side; l: { o: THREE.Mesh; f: Forma }[]; nv: number; ni: number }>();
    const c = new THREE.Vector3();
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!serve(o)) return;
      const f = formaDe(o.geometry);
      if (!f) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      c.copy(o.geometry.boundingSphere!.center).applyMatrix4(o.matrixWorld);
      const lado = ladoDe(o);
      const k = `${lado}|${Math.floor(c.x / CASA)}|${Math.floor(c.z / CASA)}`;
      let b = casas.get(k);
      if (!b) casas.set(k, (b = { lado, l: [], nv: 0, ni: 0 }));
      b.l.push({ o, f });
      b.nv += f.pos.length / 3;
      b.ni += f.idx.length;
    });
    const s: Sala = { pecas: [], blocos: [] };
    for (const k of casas.values()) {
      const pos = new Float32Array(k.nv * 3);
      const idx = k.nv > 65535 ? new Uint32Array(k.ni) : new Uint16Array(k.ni);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      const malha = new THREE.Mesh(geo, matDe(k.lado));
      malha.name = 'sombra'; // i18n-ok
      malha.matrixAutoUpdate = false;
      malha.castShadow = true;
      const b: Bloco = { malha, pos, idx };
      let [v0, i0] = [0, 0];
      for (const { o, f } of k.l) {
        const p: Peca = { o, g: o.geometry, f, v: (o.geometry.attributes.position as THREE.BufferAttribute).version, lado: k.lado, m: new Float64Array(12), b, v0, i0, dentro: false, solta: false, parada: 0 };
        poePos(p);
        poeIdx(p, true);
        s.pecas.push(p);
        v0 += f.pos.length / 3;
        i0 += f.idx.length;
      }
      geo.computeBoundingSphere();
      s.blocos.push(b);
    }
    return s;
  };
  const daSala = (g: THREE.Object3D): Sala => {
    let s = salas.get(g);
    if (!s) {
      for (const [k, v] of salas) if (!k.parent) limpa(k, v); // (as salas que saíram com a metade delas)
      salas.set(g, (s = monta(g)));
    }
    return s;
  };
  const limpa = (g: THREE.Object3D, s: Sala) => {
    s.blocos.forEach((b) => b.malha.geometry.dispose());
    salas.delete(g);
  };
  const confere = (g: THREE.Object3D, s: Sala) => {
    for (const p of s.pecas) {
      const { o } = p;
      if (o.geometry !== p.g || (p.g.attributes.position as THREE.BufferAttribute).version !== p.v || o.geometry.drawRange.count !== Infinity) {
        // (a forma mudou: daqui em diante é sempre desenhada sozinha)
        if (p.dentro) poeIdx(p, false), muda(p.b.malha.geometry.index!, p.i0, p.f.idx.length);
        p.solta = true;
        p.parada = -1;
        continue;
      }
      if (p.parada < 0) continue;
      const e = o.matrixWorld.elements;
      const m = p.m;
      let igual = true;
      for (let i = 0; i < 12; i++) if (m[i] !== e[N[i]]) {
        igual = false;
        break;
      }
      if (!igual) {
        if (p.dentro) poeIdx(p, false), muda(p.b.malha.geometry.index!, p.i0, p.f.idx.length);
        p.solta = true;
        p.parada = 0;
        for (let i = 0; i < 12; i++) m[i] = e[N[i]];
        continue;
      }
      if (p.solta && ++p.parada < VOLTA) continue;
      const quer = acesa(o, g) && serve(o) && ladoDe(o) === p.lado;
      if (p.solta) {
        if (!quer) continue;
        const geo = p.b.malha.geometry;
        poePos(p);
        muda(geo.attributes.position as THREE.BufferAttribute, p.v0 * 3, p.f.pos.length);
        geo.computeBoundingSphere();
        p.solta = false;
        p.parada = 0;
      }
      if (quer !== p.dentro) {
        poeIdx(p, quer);
        muda(p.b.malha.geometry.index!, p.i0, p.f.idx.length);
      }
    }
  };

  const mapas = cx.renderer.shadowMap as unknown as Passe & { enabled: boolean; needsUpdate: boolean; autoUpdate: boolean; type: unknown };
  const passe = mapas.render;
  // OS MODELOS: uma peça mínima de cada tipo que faz sombra (os três lados; simples, com recorte, com esqueleto, repetida). Vão nos quadros de preparação do carregamento, para os
  // programas da sombra ficarem todos prontos: o Escrivão e o que mais nasce depois montavam o deles ao aparecer, com o jogo parado
  let mods: THREE.Group | null = null;
  const modelos = () => {
    if (mods) return mods;
    mods = new THREE.Group();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(6), 2));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(12), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(12).fill(0.25), 4));
    const comN = g.clone(); // (com e sem normal são programas diferentes, mesmo na sombra)
    comN.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3));
    const furo = new THREE.DataTexture(new Uint8Array(4).fill(255), 1, 1);
    furo.needsUpdate = true;
    const osso = new THREE.Bone();
    for (const f of [g, comN])
    for (const side of [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide] as const)
      for (const mat of [matDe(side), new THREE.MeshBasicMaterial({ side, map: furo, alphaTest: 0.5 })]) {
        const pele = new THREE.SkinnedMesh(f, mat);
        pele.bind(new THREE.Skeleton([osso]), new THREE.Matrix4());
        mods.add(pele, new THREE.Mesh(f, mat), new THREE.InstancedMesh(f, mat, 1)); // (a simples depois da de esqueleto: a seguir a outra simples, o three aproveitava o programa dela)
      }
    mods.add(osso);
    mods.traverse((o) => ((o.castShadow = true), (o.frustumCulled = false), o.layers.enableAll()));
    mods.updateMatrixWorld(true);
    return mods;
  };
  let tipoAntes: unknown = null;
  const junta = (o: THREE.Object3D, l: THREE.Object3D[]) => {
    for (const c of o.children) {
      if (!c.visible) continue;
      if (c.castShadow && ((c as THREE.Mesh).isMesh || (c as THREE.Line).isLine || (c as THREE.Points).isPoints)) l.push(c);
      else if (c.children.length) junta(c, l);
    }
  };
  mapas.render = function (luzes, cena, camera) {
    if (estado.pula && cena === cx.scene) {
      cena.children.push(modelos());
      try {
        passe.call(mapas, luzes, cena, camera);
      } finally {
        cena.children.pop();
      }
      return;
    }
    if (!estado.on || cena !== cx.scene || !mapas.enabled || !(mapas.needsUpdate || mapas.autoUpdate) || !luzes.some((l) => { const h = (l as THREE.PointLight).shadow as THREE.LightShadow | undefined; return !!h && (h.needsUpdate || h.autoUpdate); })) return passe.call(mapas, luzes, cena, camera);
    const tirou: THREE.Mesh[] = [];
    const l: THREE.Object3D[] = [];
    estado.soltas = estado.juntas = 0;
    for (const g of cx.vivas()) {
      const s = daSala(g);
      confere(g, s);
      for (const p of s.pecas) {
        if (!p.dentro) {
          if (p.solta) estado.soltas++;
          continue;
        }
        p.o.castShadow = false;
        tirou.push(p.o);
      }
      for (const b of s.blocos) l.push(b.malha);
    }
    estado.juntas = tirou.length;
    // e só o que faz sombra vai para o passe: ele percorria a cena INTEIRA, milhares de peças, uma vez por cada face de cada luz (mais de metade do trabalho do
    // processador num quadro). Quem está debaixo de uma peça que faz sombra vai com ela
    junta(cena, l);
    raiz.children = l;
    const cru = tipoAntes !== mapas.type; // (o tipo da sombra mudou: o three remonta os materiais, e para isso quer a cena toda)
    tipoAntes = mapas.type;
    if (cru) cena.children.push(raiz);
    try {
      passe.call(mapas, luzes, cru ? cena : (raiz as unknown as THREE.Scene), camera);
    } finally {
      if (cru) cena.children.splice(cena.children.indexOf(raiz), 1);
      raiz.children = [];
      for (const o of tirou) o.castShadow = true;
    }
  };
  // no carregamento: os blocos destas salas montam-se e sobem já para a placa (senão era à porta de cada uma)
  const palco = new THREE.Scene();
  const sobe = (gs: THREE.Object3D[], camera: THREE.Camera, alvo: THREE.WebGLRenderTarget) => {
    if (!mapas.enabled || !estado.on) return;
    const antes = cx.renderer.getRenderTarget();
    const vista = alvo.viewport.clone();
    alvo.viewport.set(0, 0, 4, 4);
    const l = gs.flatMap((g) => daSala(g).blocos.map((b) => b.malha));
    l.forEach((m) => (m.frustumCulled = false));
    palco.children = l;
    try {
      cx.renderer.setRenderTarget(alvo);
      cx.renderer.render(palco, camera);
    } finally {
      alvo.viewport.copy(vista);
      cx.renderer.setRenderTarget(antes);
      palco.children = [];
      l.forEach((m) => (m.frustumCulled = true));
    }
  };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__sombras = { estado, salas, mb: () => [...salas.values()].reduce((a, s) => a + s.blocos.reduce((x, b) => x + b.pos.byteLength + b.idx.byteLength, 0), 0) / 1e6 };
  return { estado, sobe };
}
export type Sombras = ReturnType<typeof createSombras>;
