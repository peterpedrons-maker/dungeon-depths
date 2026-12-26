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
// ══ AQUECER ══ enquanto o programa de uma peça não está pronto na placa, a peça NÃO se desenha (senão o quadro inteiro ficava parado à espera dele): aparece quando estiver.
// `esconde`: tira da vista o que acabou de nascer. `aquece`: compila, espera sem travar, sobe imagens e malhas; com `pressa`, não espera, e o que falta fica para `resto`, por trás da cena
interface Frio { o: Desenho; mascara: number; desde: number }
const TARDE = 20000; // (ms) um programa que nunca diz que está pronto: desenha-se na mesma
export function criaAquecedor(cx: Placa) {
  let vistos = new WeakSet<THREE.Object3D>();
  let compilados = new WeakSet<THREE.Material>();
  let subidas = new WeakSet<THREE.Texture>();
  let nascidos: Frio[] = [];
  let atrasados: Frio[] = [];
  // (igual à imagem da sala, scene.ts `rt`: para a placa, desenhar para outro formato é outro programa, e o primeiro quadro de cada peça pagava-o outra vez)
  const alvo = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: Object.assign(new THREE.DepthTexture(16, 16), { type: THREE.UnsignedIntType }) });
  const olho = new THREE.PerspectiveCamera(75, 1.78, 0.15, 40);
  const cena = new THREE.Scene();
  const props = (cx.renderer as unknown as { properties: { get(o: unknown): { currentProgram?: { isReady(): boolean } } } }).properties;
  const pronto = (f: Frio) => performance.now() - f.desde > TARDE || matsDe(f.o).every((m) => compilados.has(m) && (props.get(m).currentProgram?.isReady() ?? true));

  const esconde = (raiz: THREE.Object3D) =>
    raiz.traverse((o) => {
      const d = o as Desenho & { isPoints?: boolean; isLine?: boolean; isSprite?: boolean };
      if (!(d.isMesh || d.isPoints || d.isLine || d.isSprite) || !d.material || vistos.has(o)) return;
      vistos.add(o);
      nascidos.push({ o: d, mascara: o.layers.mask, desde: performance.now() });
      o.layers.mask = 0;
    });
  // uma cena de faz de conta: as luzes do motor (o número delas entra no programa) e as peças, sem as tirar de onde estão
  const comCena = <T>(os: Desenho[], raiz: THREE.Object3D, f: () => T): T => {
    const luzes: THREE.Object3D[] = [];
    const ve = (o: THREE.Object3D) => {
      if (!o.visible || o === raiz || cx.deSala(o)) return;
      if ((o as THREE.Light).isLight && o.layers.test(cx.camera.layers)) luzes.push(o);
      else for (const c of o.children) ve(c);
    };
    for (const o of cx.scene.children) ve(o);
    for (let k = luzes.filter((l) => l.castShadow && (l as THREE.PointLight).isPointLight).length; k < cx.sombras(); k++) {
      const l = new THREE.PointLight(0xffffff, 0); // (as sombras desligadas nas Configurações: a cena acende uma)
      l.castShadow = true;
      l.shadow.autoUpdate = false;
      luzes.push(l);
    }
    const era = os.map((o) => [o.visible, o.frustumCulled, o.children, o.layers.mask] as const);
    for (const o of os) (o.visible = true), (o.frustumCulled = false), (o.children = []), (o.layers.mask = cx.camera.layers.mask);
    const R = cx.renderer;
    const [rt, pede, confere] = [R.getRenderTarget(), R.shadowMap.needsUpdate, R.debug.checkShaderErrors];
    R.shadowMap.needsUpdate = false;
    R.debug.checkShaderErrors = false; // (perguntar à placa pelos erros de cada programa é uma ida e volta que trava; os do jogo já foram conferidos)
    R.setRenderTarget(alvo);
    cena.fog = cx.scene.fog;
    cena.children = luzes;
    try {
      return f();
    } finally {
      R.setRenderTarget(rt);
      R.shadowMap.needsUpdate = pede;
      R.debug.checkShaderErrors = confere;
      cena.children = [];
      os.forEach((o, k) => ([o.visible, o.frustumCulled, o.children, o.layers.mask] = [era[k][0], era[k][1], era[k][2], era[k][3]]));
    }
  };
  // os programas: só se pedem; quem os monta é a placa, ao lado (KHR_parallel_shader_compile, quando existe)
  const pede = (os: Desenho[], raiz: THREE.Object3D) =>
    comCena(os, raiz, () => {
      const so = new THREE.Group();
      so.children = os;
      try {
        cx.renderer.compile(so, cx.camera, cena);
      } catch {
        /* (monta-se na primeira vez que aparecer) */
      }
      for (const o of os) for (const m of matsDe(o)) compilados.add(m);
    });
  const imagens = (o: Desenho) => {
    const t = new Set<THREE.Texture>();
    for (const m of matsDe(o)) texturasDe(m, t);
    return [...t].filter((x) => !subidas.has(x));
  };
  const sobe = (t: THREE.Texture) => {
    subidas.add(t);
    try {
      cx.renderer.initTexture(t);
    } catch {
      /* (sobe quando aparecer) */
    }
  };
  // desenha-as uma vez onde ninguém vê, e põe-nas à vista
  const mostra = (fs: Frio[], raiz: THREE.Object3D) => {
    const os = fs.map((f) => f.o);
    comCena(os, raiz, () => {
      cena.children = [...cena.children, ...os];
      try {
        cx.renderer.render(cena, cx.camera);
      } catch {
        /* (prepara-se na primeira vez que aparecer) */
      }
    });
    for (const f of fs) f.o.layers.mask = f.mascara;
  };
  const novosDe = (fs: Frio[]) => {
    const ja = new Set<THREE.Material>();
    return fs.map((f) => f.o).filter((o) => {
      const ms = matsDe(o).filter((m) => !compilados.has(m) && !ja.has(m));
      ms.forEach((m) => ja.add(m));
      return ms.length > 0;
    });
  };
  return {
    esconde,
    *aquece(raiz: THREE.Object3D, pressa: () => boolean): Passo<void> {
      esconde(raiz);
      let lote = nascidos;
      nascidos = [];
      agora.faz = 'programas';
      const um = novosDe(lote);
      for (let i = 0; i < um.length; i += 3) {
        pede(um.slice(i, i + 3), raiz);
        if (!pressa()) yield;
      }
      while (lote.length) {
        const ja = lote.filter(pronto);
        lote = lote.filter((f) => !ja.includes(f));
        for (let i = 0; i < ja.length; i += 6) {
          const parte = ja.slice(i, i + 6);
          if (pressa()) {
            atrasados.push(...parte);
            continue;
          }
          agora.faz = 'imagens';
          for (const f of parte) for (const t of imagens(f.o)) sobe(t), yield;
          agora.faz = 'malhas';
          mostra(parte, raiz);
          yield;
        }
        agora.faz = '';
        if (!lote.length) return;
        if (pressa()) {
          atrasados.push(...lote);
          return;
        }
        yield 'espera';
      }
    },
    // o que ficou para trás: um passo de cada vez, primeiro o que está no cenário à vista. false: agora não há nada a fazer
    resto(raiz: THREE.Object3D, aVista: (o: THREE.Object3D) => boolean): boolean {
      if (!atrasados.length) return false;
      const ja = atrasados.filter(pronto);
      if (!ja.length) return false;
      const na = ja.filter((f) => aVista(f.o));
      const parte = (na.length ? na : ja).slice(0, 3);
      for (const f of parte)
        for (const t of imagens(f.o)) {
          sobe(t);
          return true;
        }
      atrasados = atrasados.filter((f) => !parte.includes(f));
      mostra(parte, raiz);
      return true;
    },
    // O ENSAIO: um cenário inteiro desenhado uma vez às escondidas, já como vai aparecer (a neblina, a sombra), para o corte para ele não custar nada. `de` e `olha` no mundo
    ensaia(raiz: THREE.Object3D, so: THREE.Object3D, de: THREE.Vector3, olha: THREE.Vector3) {
      const era = [raiz.visible, ...raiz.children.map((o) => o.visible)];
      raiz.visible = true;
      for (const o of raiz.children) o.visible = o === so;
      olho.position.copy(de);
      olho.lookAt(olha);
      olho.layers.mask = cx.camera.layers.mask;
      olho.updateMatrixWorld();
      comCena([], raiz, () => {
        const sombras = cena.children.filter((l) => l.castShadow) as THREE.PointLight[];
        const onde = sombras.map((l) => l.position.clone());
        const forca = sombras.map((l) => l.intensity);
        for (const l of sombras) l.position.copy(de), (l.intensity = 1), (l.shadow.needsUpdate = true);
        cena.children = [...cena.children, raiz];
        cx.renderer.shadowMap.needsUpdate = true;
        try {
          cx.renderer.render(cena, olho);
        } catch {
          /* (prepara-se na primeira vez que aparecer) */
        }
        sombras.forEach((l, k) => (l.position.copy(onde[k]), (l.intensity = forca[k]), (l.shadow.needsUpdate = true)));
      });
      raiz.visible = era[0];
      raiz.children.forEach((o, k) => (o.visible = era[k + 1]));
    },
    faltam: () => atrasados.length,
    frio: (raiz: THREE.Object3D) =>
      raiz.traverse((o) => {
        vistos.delete(o);
        const m = (o as Desenho).material;
        if (m) for (const x of Array.isArray(m) ? m : [m]) compilados.delete(x);
      }),
    limpa() {
      vistos = new WeakSet();
      compilados = new WeakSet();
      subidas = new WeakSet();
      nascidos = [];
      atrasados = [];
    },
  };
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
