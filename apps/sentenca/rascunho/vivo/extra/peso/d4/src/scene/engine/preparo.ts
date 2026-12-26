// PREPARAR AOS POUCOS (os finais do jogo, engine/finais.ts): o palco das cenas é montado em fatias de poucos milissegundos por quadro, enquanto ele anda pela parede lisa e ela lê, para a cena
// começar no quadro em que é pedida. Quem monta uma peça é um gerador: cada `yield` é um sítio onde se pode parar até ao quadro seguinte.
//   · `yield` (nada): pode-se parar aqui;   · `yield 'espera'`: falta qualquer coisa que vem de fora (um arquivo, a placa de vídeo): só no quadro seguinte.
// Depois de montada, a peça é AQUECIDA: os programas são compilados sem travar (compileAsync), as imagens e as malhas sobem uma a uma, e um desenho minúsculo, que ninguém vê, paga o resto.
import * as THREE from 'three';

export type Passo<T> = Generator<undefined | void | 'espera', T, unknown>;
export type Feito<F> = F extends (...a: never[]) => Generator<unknown, infer T, unknown> ? T : never; // o que uma peça devolve

export function* chega<T>(p: Promise<T>): Passo<T | undefined> {
  let ok = false;
  let v: T | undefined;
  p.then(
    (x) => ((v = x), (ok = true)),
    () => (ok = true),
  );
  while (!ok) yield 'espera';
  return v;
}

type Desenho = THREE.Mesh & { material: THREE.Material | THREE.Material[] };
const matsDe = (o: Desenho) => (Array.isArray(o.material) ? o.material : [o.material]);
function texturasDe(m: THREE.Material, em: Set<THREE.Texture>) {
  const poe = (v: unknown) => void ((v as THREE.Texture)?.isTexture && !(v as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture && !(v as THREE.DepthTexture).isDepthTexture && em.add(v as THREE.Texture));
  for (const v of Object.values(m)) poe(v);
  const u = (m as THREE.ShaderMaterial).uniforms;
  if (u) for (const k in u) poe(u[k]?.value);
}
export interface Placa {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly deSala: (o: THREE.Object3D) => boolean; // é o grupo de uma sala do mundo (as luzes dela não contam: com o palco à vista, nenhuma se desenha)
  readonly sombras: () => number; // quantas luzes com sombra a cena vai ter
}

export const agora = { faz: '' }; // (testes) em que parte vai
let alvo: THREE.WebGLRenderTarget | null = null; // (o programa de quem desenha para uma imagem não é o de quem desenha para a tela)
export function* aquece(cx: Placa, raiz: THREE.Object3D, feitos: WeakSet<THREE.Object3D>): Passo<void> {
  const lista: Desenho[] = [];
  raiz.traverse((o) => {
    const d = o as Desenho & { isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
    if (!(d.isMesh || d.isPoints || d.isLine || d.isSprite) || !d.material || feitos.has(o)) return;
    feitos.add(o);
    lista.push(d);
  });
  if (!lista.length) return;
  alvo ??= new THREE.WebGLRenderTarget(16, 16);
  // uma cena de faz de conta: as luzes do motor (o número delas entra no programa) e as peças, sem as tirar de onde estão
  const cena = new THREE.Scene();
  const arma = (os: THREE.Object3D[]) => {
    cena.fog = cx.scene.fog;
    const luzes: THREE.Object3D[] = [];
    const ve = (o: THREE.Object3D) => {
      if (!o.visible || o === raiz || cx.deSala(o)) return;
      if ((o as THREE.Light).isLight && o.layers.test(cx.camera.layers)) luzes.push(o);
      else for (const f of o.children) ve(f);
    };
    for (const o of cx.scene.children) ve(o);
    for (let k = luzes.filter((l) => l.castShadow && (l as THREE.PointLight).isPointLight).length; k < cx.sombras(); k++) {
      const l = new THREE.PointLight(0xffffff, 0); // (as sombras desligadas nas Configurações: a cena acende uma)
      l.castShadow = true;
      l.shadow.autoUpdate = false;
      luzes.push(l);
    }
    cena.children = [...luzes, ...os];
  };
  const comAlvo = <T>(f: () => T): T => {
    const rt = cx.renderer.getRenderTarget();
    const pede = cx.renderer.shadowMap.needsUpdate;
    cx.renderer.shadowMap.needsUpdate = false;
    cx.renderer.setRenderTarget(alvo);
    try {
      return f();
    } finally {
      cx.renderer.setRenderTarget(rt);
      cx.renderer.shadowMap.needsUpdate = pede;
      cena.children = [];
    }
  };
  // 1. os programas
  agora.faz = 'programas';
  const vistos = new Set<THREE.Material>();
  const um = lista.filter((o) => {
    const novo = matsDe(o).some((m) => !vistos.has(m));
    for (const m of matsDe(o)) vistos.add(m);
    return novo;
  });
  const esperas: Promise<unknown>[] = [];
  for (let i = 0; i < um.length; i += 3) {
    arma([]);
    const luzes = cena.children;
    const so = new THREE.Group();
    const parte = um.slice(i, i + 3);
    const filhos = parte.map((o) => o.children);
    so.children = parte;
    comAlvo(() => {
      cena.children = luzes;
      for (const o of parte) o.children = []; // (só eles, sem os filhos)
      try {
        esperas.push(cx.renderer.compileAsync(so, cx.camera, cena).catch(() => undefined));
      } finally {
        parte.forEach((o, k) => (o.children = filhos[k]));
      }
    });
    yield;
  }
  yield* chega(Promise.race([Promise.all(esperas), new Promise((r) => window.setTimeout(r, 3000))])); // (nunca mais que isto: um aparelho lento acaba o programa ao desenhar)
  // 2. as imagens
  agora.faz = 'imagens';
  const texs = new Set<THREE.Texture>();
  for (const m of vistos) texturasDe(m, texs);
  for (const t of texs) {
    try {
      cx.renderer.initTexture(t);
    } catch {
      /* (sobe quando aparecer) */
    }
    yield;
  }
  agora.faz = 'malhas';
  // 3. as malhas: desenhadas uma vez, umas poucas de cada vez
  for (let i = 0; i < lista.length; i += 6) {
    const parte = lista.slice(i, i + 6);
    const era = parte.map((o) => [o.visible, o.frustumCulled, o.children] as const);
    arma(parte);
    comAlvo(() => {
      for (const o of parte) (o.visible = true), (o.frustumCulled = false), (o.children = []);
      try {
        cx.renderer.render(cena, cx.camera);
      } catch {
        /* (prepara-se na primeira vez que aparecer) */
      } finally {
        parte.forEach((o, k) => ([o.visible, o.frustumCulled, o.children] = [era[k][0], era[k][1], era[k][2]]));
      }
    });
    yield;
  }
  agora.faz = '';
}

// o peso de uma árvore de peças: as malhas e as imagens, em bytes (as imagens com os níveis mais pequenos)
export function pesa(raiz: THREE.Object3D) {
  const [geos, texs] = [new Set<THREE.BufferGeometry>(), new Set<THREE.Texture>()];
  raiz.traverse((o) => {
    const d = o as Desenho;
    if (d.geometry) geos.add(d.geometry);
    if (d.material) for (const m of matsDe(d)) texturasDe(m, texs);
  });
  let [malhas, imagens] = [0, 0];
  for (const g of geos) {
    for (const a of Object.values(g.attributes)) malhas += (a as THREE.BufferAttribute).array.byteLength ?? 0;
    malhas += g.index?.array.byteLength ?? 0;
  }
  for (const t of texs) {
    const i = t.image as { width?: number; height?: number } | undefined;
    imagens += (i?.width ?? 0) * (i?.height ?? 0) * 4 * (t.generateMipmaps ? 4 / 3 : 1);
  }
  return { malhas, imagens, geos, texs };
}
// solta da placa o que é só desta árvore (`outras`: as imagens e malhas que mais alguém usa ficam)
export function solta(raiz: THREE.Object3D, outras: THREE.Object3D[]) {
  const p = pesa(raiz);
  for (const o of outras) {
    const q = pesa(o);
    q.geos.forEach((g) => p.geos.delete(g));
    q.texs.forEach((t) => p.texs.delete(t));
  }
  p.geos.forEach((g) => g.dispose());
  p.texs.forEach((t) => t.dispose());
}
