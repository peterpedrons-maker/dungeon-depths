// A ÁGUA QUE SE MEXE (pedido do Pedro, 20/12; DESIGN.md §237 «A água: a sala de teste»; ?vitrine=agua, rooms/aguaestilo.ts). O KIT das salas do
// capítulo 4 (a cachoeira e o rio de «Onde a Água Cai», o canal da cidade dos ecos, a galeria «Embaixo do Rio» que pinga):
//  · `superficie()`: a água deitada (rio, canal, poça): ondula no sentido da corrente, faz espuma nas pedras e no pé da queda, pega o brilho das
//    chamas e o reflexo do lugar (de VERDADE, o `Espelho`, só no PC em qualidade alta; nas outras, a SONDA: o lugar fotografado uma vez num
//    cubo de 64 px, corrigido pela caixa das paredes, mais o brilho das chamas, que treme) e abre ANÉIS onde algo cai nela (a gota, o pé);
//  · `cachoeira()`: o véu que cai (a textura desce ACELERANDO, como a água de verdade: o desenho anda pelo tempo de queda e não pela altura,
//    e as faixas esticam ao cair), com uma segunda camada de fios na frente, mais rápida, e a base branca de ar;
//  · `vapor()`: poucos tufos grandes e lentos que sobem da queda (pontilhados, nunca um véu chapado); `borrifo()`: as gotinhas do pé da queda;
//  · `gotejo()`: gotas do teto numa superfície (cada uma abre o anel dela); `respingos()`: o pé na água (o passo espirra e abre o anel).
// Custo (o celular é o público): cada peça é UM desenho; nada de luz nova; nada transparente empilhado (o véu, o vapor e a espuma são opacos ou
// pontilhados, sem mistura de cor); a conta das gotas e dos respingos é de dezenas de pontos no processador; o resto anda no shader, com o
// relógio comum (`fxClock`). O reflexo de verdade desenha a sala mais uma vez, pequena (meia resolução da imagem do jogo), só quando a
// superfície está à vista e perto; a sonda custa seis desenhos pequenos UMA vez (quando o jogador chega perto). As qualidades: alta = tudo;
// média e celular = a sonda, menos vapor e borrifo; baixa = a sonda, sem os fios da frente do véu, o mínimo de vapor. «Reduzir movimento»: a água continua correndo (é o mundo), mas sem o cintilar e com menos borrifo.
import * as THREE from 'three';
import { corteDoReflexo } from './engine/corteporta';
import { configStore } from '../story/config';
import { BAYER4, FOG_PARS, fogFade, fxClock, share, withFog } from './fx';
import type { Emitter, Kit } from './kit';

const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
export const aguaQual = () => {
  const c = configStore.get();
  return { q: c.quality as 'alta' | 'media' | 'baixa', reduce: !!c.reduceMotion, coarse: COARSE };
};
// quantos de cada coisa, pela qualidade (n = o número da alta)
const porQual = (n: number) => {
  const { q, coarse } = aguaQual();
  const k = q === 'baixa' ? 0.35 : q === 'media' || coarse ? 0.6 : 1;
  return Math.max(1, Math.round(n * k));
};

// ── O RUÍDO (feito uma vez): 64 × 64, que se repete sem emenda; R, G = duas ondulações largas; B = a faixa (para as listras da queda e a
// espuma); A = o grão fino (o cintilar). Linear e com mipmaps: de longe a água não chuvisca. ──
let noise: THREE.DataTexture | null = null;
function noiseTex() {
  if (noise) return noise;
  const N = 64;
  const lat = (seed: number, P: number) => {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
    const g = new Float32Array(P * P);
    for (let i = 0; i < P * P; i++) g[i] = r();
    return (x: number, y: number) => {
      const fx = (x / N) * P;
      const fy = (y / N) * P;
      const x0 = Math.floor(fx);
      const y0 = Math.floor(fy);
      const tx = fx - x0;
      const ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const at = (i: number, j: number) => g[(((j % P) + P) % P) * P + (((i % P) + P) % P)];
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      return a + (b - a) * sy;
    };
  };
  const fbm = (seed: number, ps: number[]) => {
    const ls = ps.map((p, i) => lat(seed + i * 101, p));
    return (x: number, y: number) => {
      let v = 0;
      let w = 0;
      ls.forEach((l, i) => {
        const k = 1 / (i + 1.4);
        v += l(x, y) * k;
        w += k;
      });
      return v / w;
    };
  };
  const R = fbm(11, [4, 8, 16]);
  const G = fbm(23, [4, 8, 16]);
  const Bf = fbm(37, [8, 16, 32]);
  const A = lat(53, 32);
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const o = (y * N + x) * 4;
      // (o fbm junta perto de 0,5: estica para usar a faixa inteira)
      const st = (v: number) => Math.max(0, Math.min(255, Math.round((0.5 + (v - 0.5) * 2.1) * 255)));
      d[o] = st(R(x, y));
      d[o + 1] = st(G(x, y));
      d[o + 2] = st(Bf(x, y));
      d[o + 3] = st(A(x, y));
    }
  noise = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  noise.magFilter = THREE.LinearFilter;
  noise.minFilter = THREE.LinearMipmapLinearFilter;
  noise.generateMipmaps = true;
  noise.colorSpace = THREE.NoColorSpace;
  noise.needsUpdate = true;
  return noise;
}

const col = (c: THREE.ColorRepresentation) => new THREE.Color(c);

let espelhando = false;
// ── A ÁGUA QUE VÊ (§268, pedido do Pedro, 22/12: «melhorar as águas») ── no PC, fora da qualidade baixa. A água é desenhada depois de tudo o que é opaco:
// nessa hora ela copia a imagem do jogo já pronta (a cor) e a distância de cada ponto dela (a fundura, no alfa: luz.ts). Com isso:
//  · o FUNDO aparece de verdade, torto pela onda (a refração), com a rede de luz dançando em cima das pedras dele, e some na cor da água conforme a
//    espessura que o olho atravessa: rasa e clara na beira, funda e fria no meio;
//  · a ORLA: onde a água encosta na pedra (qualquer pedra) nasce a linha de espuma que vai e vem;
//  · o REFLEXO do que está na tela (a parede, a tocha, a coluna) em qualquer água, até na poça: o raio refletido anda pela imagem até bater. Onde ele sai da
//    tela, vale o de antes (a sonda, o escuro do teto).
// Custa duas cópias pequenas (a imagem do jogo tem umas 480 × 270) e só quando há água à vista. No celular e na baixa, a água é a de antes.
export const aguaCena: { rt: THREE.WebGLRenderTarget | null; vista: number } = { rt: null, vista: -9 };
const temCena = () => {
  const { q, coarse } = aguaQual();
  return !coarse && q !== 'baixa';
};
let cenaCor: THREE.FramebufferTexture | null = null;
let cenaFundo: THREE.FramebufferTexture | null = null;
const copia = (renderer: THREE.WebGLRenderer, t: THREE.FramebufferTexture | null) => {
  const { width: w, height: h } = aguaCena.rt!;
  if (!t || t.image.width !== w || t.image.height !== h) {
    t?.dispose();
    t = new THREE.FramebufferTexture(w, h);
    t.type = THREE.HalfFloatType;
    t.format = THREE.RGBAFormat;
    t.colorSpace = THREE.NoColorSpace;
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
  }
  renderer.copyFramebufferToTexture(t);
  return t;
};
// a SENTINELA: a primeira coisa transparente da cena (um triângulo de área zero). Na vez dela tudo o que é opaco já está pronto e nada transparente ainda
// mexeu no alfa: é a hora de guardar a fundura. Só quando uma água apareceu no quadro anterior
export function sentinelaDaAgua() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -999, 0, 0, -999, 0, 0, -999, 0], 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, colorWrite: false }));
  m.renderOrder = -1000;
  m.frustumCulled = false;
  m.userData.noCollide = m.userData.noShadow = m.userData.noPlan = true;
  m.onBeforeRender = (renderer) => {
    if (espelhando || renderer.getRenderTarget() !== aguaCena.rt || Math.abs(fxClock.value - aguaCena.vista) > 0.5) return;
    cenaFundo = copia(renderer, cenaFundo);
  };
  return m;
}
// ── O ESPELHO DE VERDADE (só PC, qualidade alta): a sala desenhada de novo do ponto de vista espelhado na superfície, numa imagem pequena (a
// metade da imagem do jogo: o reflexo sai pixelado como o resto), a cada quadro em que a superfície aparece. A conta é a do `Reflector` do
// three.js (a câmera espelhada e o plano de corte oblíquo), sem a malha dele: a nossa superfície só lê a imagem. ──
export class Espelho {
  private quadro = -1; // (várias superfícies no mesmo nível dividem UM reflexo por quadro)
  private malhas: THREE.Mesh[] = [];
  usa(m: THREE.Mesh) {
    this.malhas.push(m);
  }
  rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: true });
  texM = new THREE.Matrix4();
  on = false; // (a superfície lê o reflexo deste quadro?)
  private cam = new THREE.PerspectiveCamera();
  private plane = new THREE.Plane();
  private n = new THREE.Vector3();
  private p = new THREE.Vector3();
  private eye = new THREE.Vector3();
  private look = new THREE.Vector3();
  private tgt = new THREE.Vector3();
  private rot = new THREE.Matrix4();
  private clip = new THREE.Vector4();
  private q = new THREE.Vector4();
  constructor(
    private center: THREE.Vector3, // um ponto da superfície (local)
    private alcance: number, // (m) mais longe que isto, o reflexo falso basta
    private celular = false, // (o reflexo é o assunto da sala: também no celular e na média, na sala leve que o pedir)
  ) {
    this.rt.texture.magFilter = THREE.NearestFilter;
    this.rt.texture.minFilter = THREE.NearestFilter;
    this.rt.texture.generateMipmaps = false;
  }
  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
    if (this.quadro === renderer.info.render.frame && this.quadro >= 0) return;
    this.on = false;
    const { q, coarse } = aguaQual();
    if (this.celular ? q === 'baixa' : q !== 'alta' || coarse) return;
    const m = this.malhas[0];
    this.p.copy(this.center).applyMatrix4(m.matrixWorld);
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    if (this.eye.distanceTo(this.p) > this.alcance) return;
    this.rot.extractRotation(m.matrixWorld);
    this.n.set(0, 1, 0).applyMatrix4(this.rot);
    const view = this.eye.clone().sub(this.p);
    if (view.dot(this.n) < 0) return; // (de baixo da água não há reflexo)
    // o tamanho: a metade do alvo de agora (a imagem do jogo)
    const cur = renderer.getRenderTarget();
    const W = Math.max(64, Math.round((cur?.width ?? 480) / 2));
    const H = Math.max(36, Math.round((cur?.height ?? 270) / 2));
    if (this.rt.width !== W || this.rt.height !== H) this.rt.setSize(W, H);
    const cam = this.cam;
    const pc = camera as THREE.PerspectiveCamera;
    view.set(0, 0, 0).subVectors(this.p, this.eye).reflect(this.n).negate().add(this.p);
    this.rot.extractRotation(camera.matrixWorld);
    this.look.set(0, 0, -1).applyMatrix4(this.rot).add(this.eye);
    this.tgt.subVectors(this.p, this.look).reflect(this.n).negate().add(this.p);
    cam.position.copy(view);
    cam.up.set(0, 1, 0).applyMatrix4(this.rot).reflect(this.n);
    cam.lookAt(this.tgt);
    cam.near = pc.near;
    cam.far = pc.far;
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(pc.projectionMatrix);
    cam.projectionMatrix.elements[8] *= -1;
    cam.projectionMatrix.elements[12] *= -1;
    this.texM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.texM.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(m.matrixWorld);
    // o plano de corte oblíquo (nada abaixo da água entra no reflexo)
    this.plane.setFromNormalAndCoplanarPoint(this.n, this.p).applyMatrix4(cam.matrixWorldInverse);
    this.clip.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant);
    const P = cam.projectionMatrix.elements;
    this.q.set((Math.sign(this.clip.x) + P[8]) / P[0], (Math.sign(this.clip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
    this.clip.multiplyScalar(2 / this.clip.dot(this.q));
    P[2] = this.clip.x;
    P[6] = this.clip.y;
    P[10] = this.clip.z + 1 - 0.003;
    P[14] = this.clip.w;
    if (!corteDoReflexo.antes(cam, this.malhas, this.p.y)) return; // (nada dela à vista: fica o reflexo falso, que ninguém vê)
    for (const x of this.malhas) x.visible = false;
    const sh = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(this.rt);
    renderer.state.buffers.depth.setMask(true);
    renderer.clear();
    renderer.render(scene, cam);
    corteDoReflexo.volta();
    renderer.shadowMap.autoUpdate = sh;
    renderer.setRenderTarget(cur);
    for (const x of this.malhas) x.visible = true;
    this.on = true;
    this.quadro = renderer.info.render.frame;
  }
  dispose() {
    this.rt.dispose();
  }
}

// ── A SONDA: o lugar fotografado UMA vez num cubo de 64 px, uma face por quadro (seis quadros: sem engasgo no celular). Várias águas do mesmo lugar
// dividem a mesma foto. ──
export interface SondaOpts {
  at: THREE.Vector3;
  box: [number, number, number, number, number, number];
  perto?: number;
  k?: number;
  esconde?: () => THREE.Object3D[]; // o que não pode sair na foto (uma chama que é resposta de enigma)
}
export class Sonda {
  cubo = new THREE.WebGLCubeRenderTarget(64, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  pronta = false;
  private cam = new THREE.CubeCamera(0.1, 34, this.cubo);
  private face = 0;
  private desde = -1;
  private quadro = -1;
  private pw = new THREE.Vector3();
  private eye = new THREE.Vector3();
  constructor(public o: SondaOpts) {}
  // (o lugar mudou de luz: fotografa de novo, uma face por quadro; até lá a água fica com a foto velha)
  refaz() {
    this.pronta = false;
    this.face = 0;
  }
  foto(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, mesh: THREE.Mesh) {
    if (this.pronta || this.quadro === renderer.info.render.frame) return;
    const pai = mesh.parent ?? mesh; // (o ponto é da SALA: a malha pode subir e descer com o nível)
    this.pw.copy(this.o.at).applyMatrix4(pai.matrixWorld);
    this.eye.setFromMatrixPosition(camera.matrixWorld);
    if (!this.face && this.eye.distanceTo(this.pw) >= (this.o.perto ?? 14)) return;
    if (this.desde < 0) this.desde = fxClock.value;
    if (fxClock.value - this.desde <= 0.6) return; // (a sala já está montada há um tempo: as texturas subiram)
    const cam = this.cam;
    if (cam.coordinateSystem !== renderer.coordinateSystem) {
      cam.coordinateSystem = renderer.coordinateSystem;
      cam.updateCoordinateSystem();
    }
    cam.position.copy(this.pw);
    cam.updateMatrixWorld();
    const cur = renderer.getRenderTarget();
    const f = renderer.getActiveCubeFace();
    const mip = renderer.getActiveMipmapLevel();
    const vis = mesh.visible;
    mesh.visible = false;
    const fora = (this.o.esconde?.() ?? []).filter((x) => x.visible);
    for (const x of fora) x.visible = false;
    renderer.setRenderTarget(this.cubo, this.face);
    renderer.state.buffers.depth.setMask(true);
    renderer.clear();
    renderer.render(scene, cam.children[this.face] as THREE.Camera);
    renderer.setRenderTarget(cur, f, mip);
    mesh.visible = vis;
    for (const x of fora) x.visible = true;
    this.face++;
    if (this.face >= 6) this.pronta = true;
    this.quadro = renderer.info.render.frame;
  }
  dispose() {
    this.cubo.dispose();
  }
}

// ── A SUPERFÍCIE ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface SuperficieOpts {
  geo: THREE.BufferGeometry; // deitada, já no lugar (coordenadas da sala); `uv` em metros: x = de través (0..largura), y = ao longo
  flow?: [number, number]; // a corrente (m/s, x e z da sala); [0, 0] = parada
  turb?: number; // quanto ondula (0,15 = poça parada; 0,5 = canal; 1 = rio)
  scale?: number; // o tamanho das ondas (1 = canal; menor = ondas maiores)
  foam?: number; // espuma solta na corrente (0..1)
  edgeFoam?: number; // espuma na beira (usa uv.x e `width`)
  width?: number;
  deep?: THREE.ColorRepresentation; // o corpo da água
  lit?: THREE.ColorRepresentation; // a luz que a ondulação pega
  env?: THREE.ColorRepresentation; // o que o reflexo falso espelha (o escuro do teto)
  foamColor?: THREE.ColorRepresentation;
  flames?: Emitter[]; // até 4 chamas que a água espelha (a luz delas treme com a chama)
  flamesPerto?: { de: () => Emitter[]; x: number; z: number; r: number }; // (§260) ou: as até 4 chamas mais perto do ponto, escolhidas no 1º quadro (a sala já tem todas)
  flameColor?: THREE.ColorRepresentation;
  beam?: { x: number; z: number; r: number; k: number; color?: THREE.ColorRepresentation }; // onde um feixe bate na água
  rocks?: [number, number, number][]; // até 6 pedras (x, z, raio): a espuma em volta e a esteira corrente abaixo
  source?: [number, number, number, number]; // o pé de uma queda (x, z, raio, força): a água branca
  mirror?: { center: THREE.Vector3; alcance?: number } | Espelho; // pode ter o reflexo de verdade (PC, qualidade alta)
  // A SONDA (o reflexo falso de todas as qualidades): o lugar fotografado UMA vez num cubo pequeno (64 px), do ponto `at`, quando o jogador
  // chega a `perto` metros; a água o espelha corrigido pela caixa `box` (x0, y0, z0, x1, y1, z1, local: as paredes em volta), para o reflexo
  // não escorregar quando se anda. As chamas continuam tremendo por cima (o brilho delas é conta, não foto)
  sonda?: SondaOpts | Sonda;
  // A BORDA ONDE ELA CAI (v3, Pedro): o meio da beirada (x, z) e o trecho antes dela em que a água sente a queda (`len`, m; padrão 2,4).
  // Ali a corrente acelera, as faixas esticam e ficam mais rápidas e claras, a lâmina se arqueia para baixo até a quina (a geometria precisa
  // de fileiras ao longo da corrente para isso), encrespa, e logo antes da quina aparecem as ondinhas de pé e a espuma. A queda em si é uma
  // `cachoeira()` com a boca nesta beirada, `y` = o nível da água menos `desce`
  borda?: { x: number; z: number; len?: number; desce?: number };
  f0?: number; // o quanto ela espelha olhando de cima (0,06 = água funda; mais = a lâmina rasa sobre pedra escura, que lê como espelho)
  // (§260, Pedro: «a água fica muito mais agitada perto da queda, no começo e no fim; já no meio, mais estável») o quanto ela se mexe longe das quedas
  // (0..1) e até onde a agitação chega: depois do pé de uma queda (`source`, m) e antes da borda onde ela cai (`borda`, m)
  agito?: [number, number, number];
  // (§260) os FIOS DA ESTRELA: a luz fria que desce com a água, em fios finos dentro dela: a força, e a força perto da `source`
  estrela?: [number, number];
  espelha?: number; // (§260) 0..1: o quanto ela espelha a mais (a água clara, em lugar escuro, vive do reflexo)
  corEstrela?: THREE.ColorRepresentation;
  recorte?: [number, number, number]; // (a poça: x, z, raio) a beira torta, como a água que se espalhou no chão
  fundo?: [number, number, number]; // (§259) o fundo visto pela água: a fundura (m), o quanto as pedras dele aparecem e a rede de luz (0..1)
  curva?: [number, number]; // (§259) no fim do trecho a corrente (+x) vira para +z, para o trecho seguinte: o x da quina de dentro e o da parede de fora
  turva?: number; // (§268) quanto a água esconde por metro (1 = rio; 0,4 = clara; 3 = funda e escura); o padrão sai da `opacidade`
  semReflexoDaTela?: boolean; // (§268) o que ela espelha é resposta de enigma: a sala o desenha, a água não
  opacidade?: number; // < 1: a lâmina rasa deixa ver a pedra embaixo (uma camada só, misturada)
}
export interface Superficie {
  mesh: THREE.Mesh;
  anel(x: number, z: number, amp?: number): void;
  mexe(turb: number): void; // (§260) o quanto ela se agita agora
  update(): void;
  dispose(): void;
}

const SURF_VS = `
  ${FOG_PARS}
  uniform mat4 uTexM; uniform vec4 uBorda; uniform vec2 uFlow;
  varying vec3 vL; varying vec3 vE; varying vec4 vR; varying float vFog; varying vec2 vUv; varying vec3 vV;
  void main(){
    vec3 pos = position;
    // (a borda onde ela cai) a lâmina se arqueia para baixo até a quina
    if (uBorda.w > 0.0) {
      vec2 fd = length(uFlow) > 1e-3 ? normalize(uFlow) : vec2(1.0, 0.0);
      float e = dot(pos.xz - uBorda.xy, fd);
      float k = smoothstep(-uBorda.z, 0.0, e);
      pos.y -= uBorda.w * k * k * k;
    }
    vL = pos;
    vUv = uv;
    vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    vR = uTexM * vec4(pos, 1.0);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vV = mv.xyz;
    vFog = ${fogFade('-mv.z')};
    gl_Position = projectionMatrix * mv;
  }`;
const SURF_FS = `
  ${FOG_PARS}
  uniform vec3 fogColor;
  uniform float uT; uniform float uDim; uniform sampler2D uNoise;
  uniform vec2 uFlow; uniform float uTurb; uniform float uScale; uniform float uFoam; uniform float uEdgeFoam; uniform float uW;
  uniform vec3 uDeep; uniform vec3 uLit; uniform vec3 uEnv; uniform vec3 uFoamC;
  uniform vec4 uFl[4]; uniform vec3 uFlC;
  uniform vec4 uBeam; uniform vec3 uBeamC;
  uniform vec4 uRing[8];
  uniform vec4 uRock[6];
  uniform vec4 uSrc;
  uniform float uReal; uniform sampler2D uRefl; uniform float uGlint; uniform float uF0; uniform float uOpac; uniform vec4 uBorda;
  uniform samplerCube uCube; uniform float uHasCube; uniform float uCubeK; uniform vec3 uProbe; uniform vec3 uBox0; uniform vec3 uBox1; uniform mat3 uRotW;
  varying vec3 vL; varying vec3 vE; varying vec4 vR; varying float vFog; varying vec2 vUv;
  uniform vec4 uCurva; uniform vec3 uFundo; uniform float uBeira; uniform float uEspelha; uniform vec3 uAgito; uniform vec2 uEstrela; uniform vec3 uEstrelaC; uniform vec3 uRecorte; uniform vec3 uOff;
  #if CENA
  varying vec3 vV;
  uniform float uCena; uniform sampler2D tCor; uniform sampler2D tFun; uniform vec2 uRes; uniform vec2 uPS; uniform vec3 uTurva; uniform float uTela;
  #endif
  vec2 nz(vec2 p){ return texture2D(uNoise, p).rg - 0.5; }
  // (§259) A CORRENTE VIVA: a água não é um desenho que desliza inteiro. O grosso dela corre com a corrente (sem emenda, para sempre) e o que cada
  // ponto tem de DIFERENTE (dv, m/s: mais devagar na beira, o desvio em volta da pedra, os redemoinhos) deforma o desenho em duas fases que se
  // revezam (uma nasce enquanto a outra some). Volta: xy = a inclinação da onda; z = a espuma (0..1); w = o rendado dela
  vec4 corre(vec2 q, vec2 dv, float tt, float t, float s, float an, vec2 drift, float fora){
    const float T = 1.5;
    vec2 g = vec2(0.0);
    float fn = 0.0;
    float rd = 0.0;
    float w2 = 0.0;
    vec2 az = vec2(mix(1.0, 0.8, an), mix(1.0, 0.62, an)); // (as cristas um pouco esticadas de través)
    // (na qualidade baixa, uma fase só, parada no meio: o desenho corre com a corrente, sem se deformar)
    for (int i = 0; i < FASES; i++) {
      float ph = FASES == 1 ? 0.5 : fract(t / T + fora + float(i) * 0.5);
      float w = 1.0 - abs(2.0 * ph - 1.0);
      vec2 k = q - dv * (ph - 0.5) * T + vec2(3.7, 7.3) * float(i);
      vec2 a = nz((k - vec2(tt, 0.0)) * az * 0.21 * s + drift);
      vec2 b = nz((k - vec2(tt * 1.14, 0.0)) * az * 0.5 * s + vec2(0.37, 0.71) - drift + a * 0.12);
      vec2 c = nz((k - vec2(tt * 1.3, 0.0)) * az * 1.2 * s + vec2(t * 0.02, -t * 0.03) + b * 0.16);
      g += (a + b * 0.85 + c * 0.55) * w;
      vec2 e = vec2(mix(0.55, 0.2, an), mix(0.55, 0.62, an)) * s;
      vec2 m = k - vec2(tt, 0.0) + (a + b) * 0.5; // (a espuma vai com a onda: junta nos vales e estica)
      float n1 = texture2D(uNoise, m * e).b;
      float n2 = texture2D(uNoise, m * e * vec2(2.7, 2.4) + 0.5).g;
      fn += (n1 * 0.62 + n2 * 0.38 - 0.5) * w;
      rd += (1.0 - abs(2.0 * n2 - 1.0)) * w;
      w2 += w * w;
    }
    float kn = 1.0 / sqrt(w2); // (na troca das fases o desenho não desbota)
    return vec4(g * kn, 0.5 + fn * kn, rd);
  }
  // o raio refletido bate na caixa das paredes: a direção da SONDA até esse ponto (o cubo foi tirado de um ponto só)
  vec3 naCaixa(vec3 P, vec3 R){
    vec3 Rs = R + vec3(1e-5);
    vec3 a = (uBox1 - P) / Rs;
    vec3 b = (uBox0 - P) / Rs;
    vec3 m = max(a, b);
    float d = max(0.0, min(min(m.x, m.y), m.z));
    return P + R * d - uProbe;
  }
  void main(){
    vec2 p = vL.xz;
    float t = uT;
    float recK = 1.0;
    if (uRecorte.z > 0.0) {
      vec2 rd = p - uRecorte.xy;
      float an0 = atan(rd.y, rd.x);
      float rr = uRecorte.z * (0.72 + 0.28 * texture2D(uNoise, vec2(cos(an0), sin(an0)) * 0.17 + uRecorte.xy * 0.13).r + 0.07 * sin(an0 * 5.0 + uRecorte.x));
      recK = (rr - length(rd)) / uRecorte.z;
      if (recK < 0.0) discard;
    }
    float s = uScale;
    vec2 f = uFlow;
    float sp0 = length(f);
    vec2 fd = sp0 > 1e-3 ? f / sp0 : vec2(1.0, 0.0);
    vec2 fs = vec2(-fd.y, fd.x);
    float an = clamp(sp0 / 1.2, 0.0, 1.0); // 0 = parada (ondas redondas); 1 = corrente (as cristas deitam de través e correm)
    float tt = t * sp0;
    // (parada, a água ainda respira: um vaivém lento)
    vec2 drift = vec2(sin(t * 0.13), cos(t * 0.11)) * 0.06;
    // A BORDA ONDE ELA CAI: kb = 0 longe, 1 na quina; perto dela a coordenada ao longo da corrente encolhe (a corrente ACELERA e as faixas
    // esticam: o mesmo desenho anda (1 + 2,6 kb²) vezes mais depressa)
    float eb = -99.0;
    float kb = 0.0;
    float al0 = dot(p, fd);
    if (uBorda.w > 0.0) {
      eb = dot(p - uBorda.xy, fd);
      kb = smoothstep(-uBorda.z, 0.0, eb);
      al0 = eb / (1.0 + 2.6 * kb * kb);
    }
    // O CAMPO: o que a corrente tem de diferente aqui (de comprido, de través; m/s)
    float edv = min(vUv.x, uW - vUv.x);
    // A CURVA (do fim de um trecho para o seguinte): o ângulo em volta da quina de dentro; ali a beira é a parede de fora, não a emenda
    float kc = 0.0;
    if (uCurva.w > 0.5) {
      float u = p.x - uCurva.x;
      if (u > 0.0) kc = smoothstep(0.12, 0.95, atan(u, max(uW - vUv.x, 1e-3)) * 0.6366);
      edv = min(min(vUv.x, max(uW - vUv.x, u)), uCurva.y - p.x);
    }
    float lento = -0.6 * sp0 * (1.0 - smoothstep(0.0, min(0.55, uW * 0.4), edv)) * uBeira;
    vec2 dv = vec2(0.0);
    for (int i = 0; i < 6; i++) {
      vec4 rk = uRock[i];
      if (rk.z <= 0.0) continue;
      vec2 d = p - rk.xy;
      vec2 l = vec2(dot(d, fd), dot(d, fs));
      float r2 = max(dot(l, l), rk.z * rk.z);
      dv += -sp0 * rk.z * rk.z * 1.2 * vec2(l.x * l.x - l.y * l.y, 2.0 * l.x * l.y) / (r2 * r2);
      // atrás da pedra a água quase pára e rebola
      float som = smoothstep(0.0, rk.z, l.x) * exp(-max(l.x, 0.0) / (rk.z * 2.5)) * smoothstep(rk.z * 1.1, 0.0, abs(l.y));
      dv += vec2(-0.55 * sp0, sin(t * 2.1 + l.x * 4.0) * 0.45 * sp0) * som;
    }
    if (uSrc.w > 0.0 && uSrc.z > 0.0) {
      // o pé da queda empurra a água para fora
      vec2 d = p - uSrc.xy;
      float L = length(d) + 1e-3;
      dv += vec2(dot(d, fd), dot(d, fs)) / L * 0.9 * uSrc.w * smoothstep(uSrc.z * 1.9, uSrc.z * 0.3, L);
    }
    // os REDEMOINHOS: largos e lentos, levados pela corrente
    vec4 rm = texture2D(uNoise, (p - f * t * 0.7) * 0.13 + 0.21);
    dv += (rm.rg - 0.5) * (0.12 + 1.1 * sp0) * (0.4 + 0.6 * uTurb);
    float fora = rm.a * 0.8;
    vec4 co = corre(vec2(al0, dot(p, fs)), dv + vec2(lento, 0.0), tt, t, s, an, drift, fora);
    vec2 g = (fd * co.x + fs * co.y);
    if (kc > 0.0) {
      // (o desenho deste trecho passa para o do seguinte, que corre em z, sem emenda)
      vec2 w = fd * dv.x + fs * dv.y;
      vec4 c2 = corre(vec2(p.y, -p.x), vec2(w.y + lento, -w.x), tt, t, s, an, drift, fora);
      g = mix(g, vec2(-c2.y, c2.x), kc);
      co = mix(co, c2, kc);
    }
    g *= uTurb * (1.0 + 1.6 * kb);
    // A AGITAÇÃO: forte no pé da queda, forte de novo antes da borda, quase um espelho no meio
    float ag = 1.0;
    if (uAgito.y + uAgito.z > 0.0) {
      float k1 = 0.0;
      if (uSrc.w > 0.0 && uAgito.y > 0.0) k1 = pow(clamp(1.0 - max(length(p - uSrc.xy) - uSrc.z * 0.5, 0.0) / uAgito.y, 0.0, 1.0), 1.5);
      float k2 = uBorda.w > 0.0 && uAgito.z > 0.0 ? pow(clamp(1.0 + eb / uAgito.z, 0.0, 1.0), 1.7) : 0.0;
      ag = mix(uAgito.x, 1.3, max(k1, k2));
      g *= ag;
    }
    // a lâmina se curva para baixo até a quina (a luz muda nela) e, logo antes, as ONDINHAS DE PÉ: cristas paradas de través, tremendo
    float sw = 0.0;
    if (uBorda.w > 0.0) {
      g -= fd * kb * kb * kb * 0.55;
      float wob = sin(dot(p, fs) * 3.3 + t * 0.9) * 0.8 + sin(dot(p, fs) * 7.1 - t * 1.7) * 0.4;
      sw = sin(eb * 26.0 + wob) * exp(-pow((eb + 0.42) / 0.3, 2.0));
      g += fd * sw * 0.32;
    }
    // os ANÉIS (a gota, o pé): duas cristas que abrem e somem
    float ringL = 0.0;
    for (int i = 0; i < 8; i++) {
      vec4 r = uRing[i];
      float age = t - r.z;
      if (r.w <= 0.0 || age < 0.0 || age > 2.0) continue;
      vec2 d = p - r.xy;
      float L = length(d) + 1e-4;
      float fade = 1.0 - age / 2.0;
      float x1 = L - (0.03 + age * 0.45);
      float x2 = L - (0.01 + age * 0.26);
      float e = (exp(-x1 * x1 * 220.0) + 0.6 * exp(-x2 * x2 * 380.0)) * fade * fade * r.w;
      g += (d / L) * e * 0.7;
      ringL += e;
    }
    vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
    vec3 V = normalize(vE - vL);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    // (§260: a água calma espelha mais; olhando de lado, quase tudo)
    float F = uF0 + (1.0 - uF0) * pow(1.0 - ndv, mix(4.0, 2.4, uEspelha));
    vec3 R = reflect(-V, N);
    // o reflexo: o de verdade (o espelho, PC), a sonda (o lugar fotografado) ou, sem nada, o escuro de cima
    vec3 refl = uEnv * (0.25 + 0.75 * smoothstep(0.75, 0.04, R.y));
    if (uReal > 0.5) refl = texture2D(uRefl, vR.xy / vR.w + g * 0.07).rgb;
    else if (uHasCube > 0.0) refl = mix(refl, textureCube(uCube, uRotW * naCaixa(vL + uOff, R)).rgb * uCubeK, uHasCube);
    refl *= 1.0 + 0.7 * uEspelha;
    // as CHAMAS na água: o brilho delas pelo raio refletido (a ondulação estica o brilho numa coluna que treme, como na água de verdade)
    vec3 glow = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      vec4 fl = uFl[i];
      if (fl.w <= 0.0) continue;
      vec3 Ld = fl.xyz - vL - uOff;
      float dist = length(Ld);
      float sp = max(dot(R, Ld / dist), 0.0);
      // (o fio forte da chama e o halo dela; sem sonda, também a parede que ela acende, larga e fraca)
      glow += uFlC * (pow(sp, 160.0) * 2.4 + pow(sp, 22.0) * 0.25 + pow(sp, 3.0) * 0.16 * (1.0 - uHasCube)) * fl.w / (1.0 + dist * dist * 0.03);
    }
    // a ESPUMA: solta na corrente (em fios, esticada no sentido dela), nas pedras (em volta e na esteira), no pé da queda, na beira
    float calmo = min(ag, 1.0); // (a água calma quase não faz espuma solta; em volta das pedras, sempre)
    float fm = uFoam * calmo;
    for (int i = 0; i < 6; i++) {
      vec4 rk = uRock[i];
      if (rk.z <= 0.0) continue;
      vec2 d = p - rk.xy;
      float al = dot(d, fd);
      float ac = abs(dot(d, fs));
      float ring = smoothstep(rk.z * 1.35, rk.z * 0.95, length(d));
      float wake = al > 0.0 ? exp(-al / (rk.z * 3.0)) * smoothstep(rk.z * (0.9 + al * 0.12), rk.z * 0.2, ac) : 0.0;
      fm += max(ring, wake * 0.7) * rk.w;
    }
    if (uSrc.w > 0.0 && uSrc.z > 0.0) {
      vec2 d = p - uSrc.xy;
      float al = max(dot(d, fd), 0.0);
      fm += uSrc.w * smoothstep(uSrc.z * (1.0 + al * 0.22), uSrc.z * 0.1, length(d - fd * al * 0.6));
    }
    // (§268) O QUE HÁ EMBAIXO: a imagem pronta do jogo, torta pela onda, e a espessura de água que o olho atravessa até lá
    float esp = 9.0;
    vec3 cena = vec3(0.0);
    vec3 pf = vL;
    #if CENA
    if (uCena > 0.5) {
      vec2 suv = gl_FragCoord.xy / uRes;
      float zw = -vV.z;
      float L = length(vE - vL);
      float zb = texture2D(tFun, suv).a;
      if (zb < zw * 0.985) zb = 1e3; // (nada embaixo: a água passou no teste de fundura, então ali só há o vazio)
      float e0 = max(zb / zw - 1.0, 0.0) * L;
      vec3 sv = mat3(viewMatrix) * (uRotW * vec3(-g.x, 0.0, -g.y));
      vec2 ruv = clamp(suv + sv.xy * uPS * min(e0, 1.4) * 0.34 / zw, 0.002, 0.998);
      float zr = texture2D(tFun, ruv).a;
      if (zr < zw) { ruv = suv; zr = zb; } // (o que está na FRENTE da água não aparece dentro dela)
      esp = max(zr / zw - 1.0, 0.0) * L;
      pf = vE + (vL - vE) * (max(zr, zw) / zw);
      cena = min(texture2D(tCor, ruv).rgb, vec3(6.0));
      // a ORLA: a espuma fina onde a água encosta na pedra, num vaivém lento
      float vai = 0.045 + 0.03 * sin(t * 0.9 + (p.x + p.y) * 1.7) + 0.05 * (texture2D(uNoise, p * 0.55 + vec2(t * 0.03, 0.0)).r - 0.35);
      fm += (0.3 + 0.5 * calmo * uFoam + 0.7 * uEdgeFoam) * smoothstep(vai * 2.2, vai * 0.4, e0) * step(uRecorte.z, 0.0);
    }
    #endif
    fm += uEdgeFoam * smoothstep(0.16, 0.0, edv) * (0.35 + 0.65 * calmo) * (1.0 + 1.5 * kb);
    // a espuma da quina: nas cristas das ondinhas de pé e numa faixa logo antes da beirada
    fm += max(sw, 0.0) * 0.7 + smoothstep(-0.75, -0.08, eb) * 0.32;
    // (a espuma se desfaz em RENDA: cheia onde nasce, só os fios onde está sumindo)
    float fn = co.z;
    float renda = mix(co.w, 1.0, smoothstep(0.55, 1.0, fm));
    float foam = smoothstep(1.0 - fm * 0.75, 1.06 - fm * 0.75, fn) * smoothstep(0.35, 0.6, renda);
    // o corpo: a cor funda, e a ondulação que pega a luz de leve
    vec3 body = uDeep + uLit * clamp(0.5 + g.x * 1.4 + g.y * 0.6, 0.0, 1.0);
    // o FUNDO: visto através da água, torto pela onda (a refração) e mais escuro no meio, onde é fundo; e a REDE de luz que dança nele
    if (uFundo.x > 0.0) {
      vec2 pb = p - V.xz / max(V.y, 0.3) * uFundo.x + g * uFundo.x * 0.7;
      float pd = texture2D(uNoise, pb * 0.62).b * 0.6 + texture2D(uNoise, pb * 1.7 + 0.3).a * 0.4;
      float raso = 1.0 - smoothstep(0.0, uW * 0.5, edv) * 0.65;
      body *= mix(1.0, 0.45 + 1.1 * smoothstep(0.35, 0.65, pd), uFundo.y * raso);
      vec2 cq = pb * 0.75 + g * 0.35;
      float c1 = texture2D(uNoise, cq + vec2(t * 0.035, t * 0.021)).r;
      float c2 = texture2D(uNoise, cq * 1.13 - vec2(t * 0.027, -t * 0.031) + 0.4).g;
      float rede = pow(1.0 - min(1.0, abs(c1 - c2) * 2.6), 5.0);
      body += (uLit + uDeep) * rede * uFundo.z * (0.4 + 0.6 * raso);
    }
    #if CENA
    if (uCena > 0.5) {
      // a REDE DE LUZ no fundo de verdade (forte onde é raso, some no fundo), presa ao lugar dela e não à tela
      vec2 cq = pf.xz * 0.8 + pf.y * 0.35 + g * 0.22;
      float k1 = texture2D(uNoise, cq + vec2(t * 0.032, t * 0.019)).r;
      float k2 = texture2D(uNoise, cq * 1.17 - vec2(t * 0.025, -t * 0.029) + 0.4).g;
      float rede = pow(1.0 - min(1.0, abs(k1 - k2) * 2.4), 6.0);
      cena *= 0.92 + rede * (0.5 + 1.3 * uFundo.z) * smoothstep(0.02, 0.2, esp) * exp(-esp * 0.7);
      vec3 passa = exp(-esp * uTurva);
      body = cena / max(uDim, 0.08) * passa + (uDeep * 1.1 + uLit * 0.4 * clamp(0.5 + g.x * 1.4 + g.y * 0.6, 0.0, 1.0)) * (1.0 - passa);
      // o REFLEXO DO QUE ESTÁ NA TELA: o raio anda pela imagem, em passos que crescem, até entrar atrás de alguma coisa
      if (uTela > 0.5 && uReal < 0.5) {
        vec3 Rv = normalize(mat3(viewMatrix) * (uRotW * R));
        float a0 = 0.05;
        float a1 = 0.16 + 0.1 * texture2D(uNoise, gl_FragCoord.xy * 0.37).a;
        for (int i = 0; i < 15; i++) {
          vec3 q = vV + Rv * a1;
          if (q.z > -0.1) break;
          vec2 u = q.xy * uPS / -q.z + 0.5;
          if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) break;
          float dz = -q.z - texture2D(tFun, u).a;
          if (dz > 0.0 && dz < 0.25 + (a1 - a0) * 1.6) {
            for (int j = 0; j < 4; j++) {
              float m = (a0 + a1) * 0.5;
              q = vV + Rv * m;
              u = q.xy * uPS / -q.z + 0.5;
              if (-q.z > texture2D(tFun, u).a) a1 = m; else a0 = m;
            }
            vec2 b = smoothstep(vec2(0.0), vec2(0.09), u) * smoothstep(vec2(0.0), vec2(0.09), 1.0 - u);
            refl = mix(refl, min(texture2D(tCor, u).rgb, vec3(4.0)) / max(uDim, 0.08) * (1.0 + 0.35 * uEspelha), b.x * b.y);
            break;
          }
          a0 = a1;
          a1 *= 1.42;
        }
      }
    }
    #endif
    vec3 c = mix(body, refl, F) + glow * (1.0 - 0.55 * uReal);
    // o FEIXE que bate na água: a mancha clara e o cintilar dentro dela
    if (uBeam.w > 0.0 && uBeam.z > 0.0) {
      float bd = length(p - uBeam.xy);
      float bk = smoothstep(uBeam.z, uBeam.z * 0.25, bd) * uBeam.w;
      float sp = texture2D(uNoise, p * 2.3 - f * t * 2.0 + vec2(t * 0.05, 0.0)).a;
      c += uBeamC * bk * (0.35 + 0.65 * clamp(0.5 + g.x * 2.0, 0.0, 1.0));
      c += uBeamC * bk * smoothstep(0.86, 0.95, sp) * 2.0 * uGlint;
    }
    c += uFoamC * ringL * 0.22;
    // OS FIOS DA ESTRELA: poucos, finos, compridos, levados pela corrente e tortos com ela; acendem e somem ao longo do caminho
    float est = 0.0;
    if (uEstrela.x + uEstrela.y > 0.0) {
      float ks = uSrc.w > 0.0 ? exp(-max(length(p - uSrc.xy) - uSrc.z * 0.5, 0.0) / 5.0) : 0.0;
      float forca = uEstrela.x + uEstrela.y * ks;
      for (int i = 0; i < 2; i++) {
        float ki = i == 0 ? 1.0 - kc : kc;
        if (ki <= 0.0) continue;
        vec2 e = i == 0 ? vec2(al0, dot(p, fs)) : vec2(p.y, -p.x);
        e.x -= tt * 0.92;
        e += (co.xy + (rm.rg - 0.5) * 0.9) * 0.45;
        float n = texture2D(uNoise, vec2(e.x * 0.045, e.y * 0.21 + 0.11)).r;
        float n2 = texture2D(uNoise, vec2(e.x * 0.06 + 0.4, e.y * 0.33 + 0.63)).g;
        float vivo = texture2D(uNoise, vec2(e.x * 0.05 + 0.7, e.y * 0.05)).b;
        float v = smoothstep(0.42, 0.72, vivo);
        float fio = smoothstep(0.035, 0.0, abs(n - 0.5)) + 0.7 * smoothstep(0.028, 0.0, abs(n2 - 0.52));
        float halo = smoothstep(0.16, 0.0, abs(n - 0.5)) * 0.16;
        est += (fio + halo) * v * ki;
      }
      est = min(est, 1.2) * forca * (1.0 - 0.7 * clamp(foam, 0.0, 1.0));
      c += uEstrelaC * est;
    }
    // perto da queda as faixas ficam mais claras (a água esticada pega mais luz)
    c += uFoamC * kb * kb * smoothstep(0.48, 0.74, fn) * 0.45;
    c = mix(c, uFoamC * (0.5 + 0.55 * smoothstep(0.2, 0.75, fn)), clamp(foam, 0.0, 1.0));
    c *= uDim;
    // (a lâmina rasa: a pedra aparece por baixo onde a água não espelha; o reflexo, o brilho e o anel ficam inteiros)
    // (§260) mais clara na beira e mais cheia no meio, onde é funda; a espuma e os fios da estrela, inteiros
    float a = 1.0;
    if (uOpac < 1.0) {
      float meio = uBeira > 0.5 ? mix(0.62, 1.12, smoothstep(0.0, uW * 0.4, edv)) : 1.0;
      if (uRecorte.z > 0.0) meio = mix(0.45, 1.05, smoothstep(0.0, 0.3, recK));
      a = clamp(uOpac * meio + F * 1.4 + length(glow) * 0.6 + ringL * 0.5, 0.0, 1.0);
      a = max(max(a, clamp(foam, 0.0, 1.0) * 0.95), clamp(est, 0.0, 1.0) * 0.9);
    }
    #if CENA
    if (uCena > 0.5) {
      // (a poça: a beira do recorte se desfaz na pedra seca)
      if (uRecorte.z > 0.0) c = mix(cena, c, smoothstep(0.0, 0.1, recK));
      a = 1.0;
    }
    #endif
    gl_FragColor = vec4(mix(fogColor, c, vFog), a);
  }`;

export function superficie(kit: Pick<Kit, 'group'>, o: SuperficieOpts): Superficie {
  const so = o.sonda ? (o.sonda instanceof Sonda ? o.sonda : new Sonda(o.sonda)) : null;
  let flames = (o.flames ?? []).slice(0, 4);
  let base = flames.map((e) => Math.max(1, e.intensity));
  let busca = o.flamesPerto;
  const rings = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0));
  let ri = 0;
  const rocks = Array.from({ length: 6 }, (_, i) => {
    const r = o.rocks?.[i];
    return r ? new THREE.Vector4(r[0], r[1], r[2], 1) : new THREE.Vector4(0, 0, 0, 0);
  });
  const CENA = temCena();
  const fl = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)); // (o w é a força: zero = sem chama)
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({
        uT: { value: 0 },
        uDim: { value: 1 },
        uNoise: { value: null },
        uFlow: { value: new THREE.Vector2(...(o.flow ?? [0, 0])) },
        uTurb: { value: o.turb ?? 0.5 },
        uScale: { value: o.scale ?? 1 },
        uFoam: { value: o.foam ?? 0 },
        uEdgeFoam: { value: o.edgeFoam ?? 0 },
        uW: { value: o.width ?? 1 },
        uDeep: { value: col(o.deep ?? 0x0b1a19) },
        uLit: { value: col(o.lit ?? 0x16302c) },
        uEnv: { value: col(o.env ?? 0x223634) },
        uFoamC: { value: col(o.foamColor ?? 0xc4dad4) },
        uFl: { value: fl },
        uFlC: { value: col(o.flameColor ?? 0xffa040) },
        uBeam: { value: o.beam ? new THREE.Vector4(o.beam.x, o.beam.z, o.beam.r, o.beam.k) : new THREE.Vector4(0, 0, 0, 0) },
        uBeamC: { value: col(o.beam?.color ?? 0xbfd8d6) },
        uRing: { value: rings },
        uRock: { value: rocks },
        uSrc: { value: o.source ? new THREE.Vector4(...o.source) : new THREE.Vector4(0, 0, 0, 0) },
        uReal: { value: 0 },
        uRefl: { value: null },
        uTexM: { value: new THREE.Matrix4() },
        uGlint: { value: 1 },
        uF0: { value: o.f0 ?? 0.06 },
        uBorda: { value: o.borda ? new THREE.Vector4(o.borda.x, o.borda.z, o.borda.len ?? 2.4, o.borda.desce ?? 0.09) : new THREE.Vector4(0, 0, 0, 0) },
        uBeira: { value: o.width ? 1 : 0 }, // (só com a largura dada o uv.x diz a beira)
        uFundo: { value: new THREE.Vector3(...(aguaQual().q === 'baixa' ? [0, 0, 0] as const : (o.fundo ?? [0, 0, 0]))) },
        uEspelha: { value: o.espelha ?? 0 },
        uAgito: { value: new THREE.Vector3(...(o.agito ?? [1, 0, 0])) },
        uEstrela: { value: new THREE.Vector2(...(o.estrela ?? [0, 0])) },
        uEstrelaC: { value: col(o.corEstrela ?? 0x7fe0a8) },
        uRecorte: { value: new THREE.Vector3(...(o.recorte ?? [0, 0, 0])) },
        uOff: { value: new THREE.Vector3() },
        uCurva: { value: o.curva ? new THREE.Vector4(...o.curva, 0, 1) : new THREE.Vector4(0, 0, 0, 0) },
        uOpac: { value: o.opacidade ?? 1 },
        uCube: { value: null },
        uHasCube: { value: 0 },
        uCubeK: { value: so?.o.k ?? 1 },
        uProbe: { value: so ? so.o.at.clone() : new THREE.Vector3() },
        uBox0: { value: new THREE.Vector3(...(so?.o.box.slice(0, 3) ?? [0, 0, 0])) },
        uBox1: { value: new THREE.Vector3(...(so?.o.box.slice(3, 6) ?? [1, 1, 1])) },
        uRotW: { value: new THREE.Matrix3() },
        uCena: { value: 0 },
        tCor: { value: null },
        tFun: { value: null },
        uRes: { value: new THREE.Vector2(1, 1) },
        uPS: { value: new THREE.Vector2(1, 1) },
        uTurva: { value: new THREE.Vector3(1.15, 0.52, 0.46).multiplyScalar(o.turva ?? ((o.opacidade ?? 1) < 1 ? 0.55 : 1.5)) },
        uTela: { value: o.semReflexoDaTela ? 0 : 1 },
      }),
      defines: { CENA: CENA ? 1 : 0, FASES: aguaQual().q === 'baixa' ? 1 : 2 },
      vertexShader: SURF_VS,
      fragmentShader: SURF_FS,
      fog: true,
      // (com a cena: depois de tudo o que é opaco, por cima e inteira, e gravando a fundura: o contorno do pós-processo não risca mais o fundo)
      transparent: CENA || (o.opacidade ?? 1) < 1,
      depthWrite: CENA || (o.opacidade ?? 1) >= 1,
      blending: CENA ? THREE.NoBlending : THREE.NormalBlending,
      polygonOffset: !!o.recorte, // (a poça: um dedo de água em cima do piso)
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    }),
  );
  // (o `withFog` copia os valores: as listas e as texturas voltam a ser as nossas, que o `update`, o `anel` e o espelho mexem)
  mat.uniforms.uNoise.value = noiseTex();
  mat.uniforms.uRefl.value = noiseTex(); // (sem espelho, nunca é lida)
  mat.uniforms.uFl.value = fl;
  mat.uniforms.uRing.value = rings;
  mat.uniforms.uRock.value = rocks;
  const mesh = new THREE.Mesh(o.geo, mat);
  mesh.userData.noCollide = true;
  mesh.userData.noShadow = true;
  mesh.userData.noPlan = true;
  mesh.renderOrder = 1;
  kit.group.add(mesh);
  let esp: Espelho | null = null;
  if (o.mirror) {
    esp = o.mirror instanceof Espelho ? o.mirror : new Espelho(o.mirror.center, o.mirror.alcance ?? 26);
    esp.usa(mesh);
    mat.uniforms.uRefl.value = esp.rt.texture;
    mat.uniforms.uTexM.value = esp.texM;
  }
  if (so) mat.uniforms.uCube.value = so.cubo.texture;
  if (CENA) {
    mat.uniforms.tCor.value = mat.uniforms.tFun.value = noiseTex();
  }
  if (so) mesh.userData.fica = () => mat.uniforms.uHasCube.value < 1; // (a foto dela ainda por tirar ou a aparecer: engine/corteporta.ts não a corta)
  if (esp || so || CENA)
    mesh.onBeforeRender = (renderer, scene, camera) => {
      // (dentro do reflexo ou da foto de outra superfície, não: um de cada vez)
      if (espelhando) {
        if (CENA && mat.uniforms.uCena.value) {
          mat.uniforms.uCena.value = 0;
          mat.uniformsNeedUpdate = true;
        }
        return;
      }
      espelhando = true;
      try {
        if (so) {
          so.foto(renderer, scene, camera, mesh);
          if (so.pronta && mat.uniforms.uHasCube.value < 1) mat.uniforms.uHasCube.value = Math.min(1, mat.uniforms.uHasCube.value + 0.04); // (o reflexo aparece aos poucos)
        }
        if (esp) {
          esp.render(renderer, scene, camera);
          mat.uniforms.uReal.value = esp.on ? 1 : 0;
        }
        if (CENA) {
          const aqui = renderer.getRenderTarget() === aguaCena.rt && !!aguaCena.rt;
          aguaCena.vista = fxClock.value;
          if (aqui) cenaCor = copia(renderer, cenaCor);
          const pronta = aqui && !!cenaFundo && cenaFundo.image.width === cenaCor!.image.width && cenaFundo.image.height === cenaCor!.image.height;
          mat.uniforms.uCena.value = pronta ? 1 : 0;
          if (pronta) {
            const P = (camera as THREE.PerspectiveCamera).projectionMatrix.elements;
            mat.uniforms.tCor.value = cenaCor;
            mat.uniforms.tFun.value = cenaFundo;
            (mat.uniforms.uRes.value as THREE.Vector2).set(cenaCor!.image.width, cenaCor!.image.height);
            (mat.uniforms.uPS.value as THREE.Vector2).set(P[0] * 0.5, P[5] * 0.5);
          }
        }
        mat.uniformsNeedUpdate = true;
      } finally {
        espelhando = false;
      }
    };
  return {
    mesh,
    anel(x, z, amp = 1) {
      rings[ri].set(x, z, fxClock.value, amp);
      ri = (ri + 1) % rings.length;
    },
    mexe(turb) {
      mat.uniforms.uTurb.value = turb;
    },
    update() {
      const { reduce } = aguaQual();
      mat.uniforms.uGlint.value = reduce ? 0 : 1;
      (mat.uniforms.uOff.value as THREE.Vector3).copy(mesh.position);
      (mat.uniforms.uRotW.value as THREE.Matrix3).setFromMatrix4(mesh.matrixWorld);
      if (busca) {
        const b = busca;
        busca = undefined;
        const quente = (c: number) => ((c >> 16) & 255) > (c & 255) * 1.3;
        const d = (e: Emitter) => Math.hypot(e.pos.x - b.x, e.pos.z - b.z);
        flames = b.de().filter((e) => quente(e.color) && d(e) < b.r).sort((x, y) => d(x) - d(y)).slice(0, 4);
        base = flames.map((e) => Math.max(1, e.intensity));
      }
      flames.forEach((e, i) => {
        const k = Math.min(1.25, e.intensity / base[i]);
        fl[i].set(e.pos.x, e.pos.y + 0.1, e.pos.z, k * (1 - 0.6 * (1 - Math.min(1, e.lit + 0.4))));
      });
      if (!esp) mat.uniforms.uReal.value = 0;
    },
    dispose() {
      esp?.dispose();
      so?.dispose();
    },
  };
}
// (§260) A POÇA: um dedo de água clara no chão, de beira torta, que mostra a pedra por baixo e espelha as chamas de perto. É a poça de todas as
// salas (`kit.puddle` e a pocinha embaixo de cada goteira, engine/world.ts)
export function poca(alvo: Pick<Kit, 'group'>, chamas: () => Emitter[], x: number, y: number, z: number, r: number): Superficie {
  const geo = new THREE.PlaneGeometry(r * 2.1, r * 2.1).rotateX(-Math.PI / 2).translate(x, y, z);
  const s = superficie(alvo, {
    geo,
    turb: 0.05,
    scale: 2,
    deep: 0x05080a, // (no chão, a água ESCURECE a pedra; o claro nela é só o que ela espelha)
    lit: 0x0c1315,
    env: 0x12181b,
    f0: 0.1,
    espelha: 1,
    opacidade: 0.55,
    recorte: [x, z, r],
    flamesPerto: { de: chamas, x, z, r: 9 },
  });
  return s;
}

// ── A CACHOEIRA ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// (v2, pedido do Pedro, 20/12: «parece uma folha só com um desenho de água, sem volume nenhum») A água agora tem CORPO, de qualquer ângulo:
//  · a SEÇÃO é curva: um arco largo (mais que meio cilindro) em volta do eixo da queda, que engrossa e se abre ao cair; a frente pega a luz e
//    os lados escurecem (a curvatura se lê); de lado ela é um fuso grosso, não um fio;
//  · o LÁBIO: em cima da beirada a água corre deitada, rola pela quina (mais grossa e mais clara, lisa) e começa a cair em arco;
//  · CAMADAS em profundidade, cada uma no seu ritmo: o NÚCLEO denso; o VÉU por fora, só as faixas claras, mais rápido; e FIOS soltos dos lados
//    (tubinhos) que se descolam, se abrem e se quebram em gotas; as GOTAS que se soltam das beiras e caem junto;
//  · embaixo, a ESPUMA com volume: tufos brancos pontilhados que crescem e somem onde ela bate (o borrifo e o vapor ficam com a sala);
//  · CONTRA A PEDRA: a parede atrás molhada e escura, mais larga que a água (o pontilhado faz a borda), com o brilho úmido escorrendo;
//  · um brilho de luz que CORRE na face da água (o reflexo de uma luz de cima e da frente, quebrado pelas faixas).
// (v3, Pedro: «uma cachoeira é pouco uniforme na queda d'água; ela tem bem mais inconsistência») a queda se abre em 2 ou 3 JORROS
// desiguais (largura, espessura, saída e força diferentes na beirada) que se separam (entre eles aparece a pedra molhada), balançam, se tocam e
// se juntam embaixo; cada um engrossa e afina em BOLOS que descem com a água e, de vez em quando, dá um PULSO (engrossa por um instante); as
// beiradas soltam LÍNGUAS que somem e voltam; as gotas das beiras são grandes; embaixo a espuma FERVE, maior de um lado, com RESPINGOS grandes.
// O desenho desce pelo TEMPO DE QUEDA (√(2d/g)): acelera ao cair e as faixas esticam. Tudo opaco ou pontilhado (nada de transparência
// empilhada): três desenhos por queda (os jorros; as gotas, a espuma e os respingos; a parede molhada). Qualidade baixa: sem o véu e com um fio
// de cada lado; menos gotas e espuma na média, no celular e com «reduzir movimento».
export interface CachoeiraOpts {
  x: number; // a BOCA (a beirada de onde a água sai), local da sala
  y: number;
  z: number;
  nx: number; // para onde a água sai (horizontal)
  nz: number;
  w: number; // a largura na boca (m)
  wBot?: number; // a largura embaixo
  yBot: number; // onde ela bate
  v0?: number; // a velocidade com que sai da boca (m/s): o quanto ela se afasta da parede
  maxOut?: number; // o quanto ela se afasta, no máximo (m)
  fios?: boolean; // o véu e os fios soltos (padrão: sim, menos na qualidade baixa)
  crista?: number; // quanto da água se vê correndo deitada antes da beirada (m; padrão 0,5)
  parede?: boolean; // a pedra molhada e escura atrás (padrão: sim)
  espuma?: boolean; // os tufos de espuma onde ela bate (padrão: sim)
  espessura?: number; // o quanto ela é grossa (1 = o padrão; uma bica de canal, lâmina rasa que dobra a borda, ~0,45)
  jorros?: number; // em quantos jorros desiguais ela se abre (1 a 3; padrão pela largura: 3 a partir de 1,8 m, 2 a partir de 0,9 m)
  bolo?: number; // (§259) o quanto a seção engrossa e afina ao cair (1 = a cachoeira alta; perto de 0 = a bica curta, que não pode sair do canal)
  estrela?: number; // (§260) os fios da luz da estrela que descem com a água (0 = nenhum)
  fio?: number; // (§259) quantos fios na largura (1 = a cachoeira larga; 2 ou mais = a queda estreita, vista de perto)
  dark?: THREE.ColorRepresentation;
  mid?: THREE.ColorRepresentation;
  foamColor?: THREE.ColorRepresentation;
  beam?: { from: THREE.Vector3; to: THREE.Vector3; r: number; color?: THREE.ColorRepresentation; k?: number }; // um feixe que a atravessa
  seed?: number;
}
const G = 9.8;
const CACH_VS = `
  ${FOG_PARS}
  uniform float uT; uniform sampler2D uNoise; uniform vec3 uSide; uniform float uBolo;
  attribute float aL; attribute float aF; attribute float aT; attribute vec3 aC; attribute float aJ;
  varying vec2 vUv; varying float vL; varying float vF; varying float vT; varying float vJ; varying vec3 vP; varying vec3 vN; varying vec3 vE; varying float vFog;
  void main(){
    vUv = uv; vL = aL; vF = aF; vT = aT; vJ = aJ; vN = normal;
    float y = uv.y - uT * (aL > 0.5 ? 1.25 : 1.0);
    float grow = smoothstep(0.05, 0.6, uv.y);
    // os BOLOS: a seção inteira de cada jorro engrossa e afina pelo tempo de queda (descem com a água); e o PULSO: de tempos em tempos um
    // jorro engrossa por um instante, e o engrossamento desce com ele
    float blob = texture2D(uNoise, vec2(aJ * 0.29 + 0.13, y * 0.17)).r;
    float fine = texture2D(uNoise, vec2(aJ * 0.41 + 0.6, y * 0.5)).g;
    float surge = pow(max(0.0, sin(uT * 0.5 + aJ * 5.3 - uv.y * 1.4)), 8.0);
    float sc = max(0.3, 1.0 + uBolo * grow * ((blob - 0.5) * 1.0 + (fine - 0.5) * 0.4 + surge * 0.5));
    // os CAROÇOS: a superfície estufa e afunda (a silhueta fica viva de qualquer lado); lisa na quina, mais forte embaixo
    float lumpy = smoothstep(0.08, 0.5, uv.y) * (0.04 + 0.3 * aF) * (aL > 1.5 ? 0.5 : 1.0) * mix(0.35, 1.0, uBolo);
    float bump = texture2D(uNoise, vec2(aT * 0.16 + aJ * 0.3, y * 0.55)).r * 0.65 + texture2D(uNoise, vec2(aT * 0.37 + 0.5, y * 1.3)).g * 0.35;
    vec3 pos = aC + (position - aC) * sc + normal * (bump - 0.42) * lumpy;
    // os jorros balançam de lado (se tocam e se separam); as línguas soltas, mais
    pos += uSide * sin(uT * 0.6 + aJ * 6.1 + uv.y * 1.7) * 0.1 * aF * (aL > 1.5 ? 2.5 : 1.0);
    vP = pos;
    vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vFog = ${fogFade('-mv.z')};
    gl_Position = projectionMatrix * mv;
  }`;
const CACH_FS = `
  ${FOG_PARS}
  uniform vec3 fogColor;
  uniform float uT; uniform sampler2D uNoise; uniform float uSeed; uniform float uDim; uniform float uFio; uniform float uEst; uniform vec3 uEstC;
  uniform vec3 uDark; uniform vec3 uMid; uniform vec3 uFoamC; uniform vec3 uL;
  uniform vec3 uBeamA; uniform vec3 uBeamD; uniform float uBeamR; uniform vec3 uBeamC;
  varying vec2 vUv; varying float vL; varying float vF; varying float vT; varying float vJ; varying vec3 vP; varying vec3 vN; varying vec3 vE; varying float vFog;
  void main(){
    float tau = vUv.y;
    float x = vUv.x * uFio + uSeed * 7.0 + vL * 3.1 + vJ * 1.7;
    // (§259) os fios serpenteiam ao cair, cada tamanho no seu passo: o desenho se desfaz e se refaz, não desce inteiro
    x += (texture2D(uNoise, vec2(x * 0.19 + 0.3, (tau - uT * 0.8) * 0.23)).r - 0.5) * 0.55 * smoothstep(0.05, 0.6, tau);
    // cada camada no seu ritmo: o núcleo, o véu (mais rápido), os fios
    float spd = vL < 0.5 ? 1.0 : (vL < 1.5 ? 1.3 : 1.15);
    float y = tau - uT * spd;
    float s1 = texture2D(uNoise, vec2(x * 0.35, y * 0.42)).b;
    float s2 = texture2D(uNoise, vec2(x * 0.8 + 0.31, (y - uT * 0.12) * 0.9 + 0.2)).g;
    float s3 = texture2D(uNoise, vec2(x * 1.7 + 0.71, (y - uT * 0.27) * 1.9)).r;
    float st = s1 * 0.5 + s2 * 0.3 + s3 * 0.25;
    // na crista e na quina a água é lâmina lisa; as faixas nascem logo abaixo
    float lam = smoothstep(-0.05, 0.3, tau);
    st = mix(0.47, st, 0.25 + 0.75 * lam);
    float front = max(cos(vT), 0.0);
    if (vL > 1.5) {
      // os fios: inteiros em cima, quebram em gotas ao cair
      if (st < mix(0.3, 0.7, clamp(vF * 1.8, 0.0, 1.0))) discard;
    } else if (vL > 0.5) {
      if (st < 0.6 - 0.05 * vF) discard; // o véu: só as faixas claras
    } else {
      // as beiradas de cada jorro: esfiapadas, e de vez em quando um pedaço grande some (a LÍNGUA que se solta e volta)
      if (abs(vT) > 1.15 && st < (0.2 + 0.4 * smoothstep(1.15, 1.95, abs(vT))) * (0.4 + 0.6 * lam)) discard;
      float tg = texture2D(uNoise, vec2(vJ * 0.23 + 0.7 + step(0.0, vT) * 0.31, (tau - uT) * 0.33)).r;
      if (abs(vT) > 1.95 - 1.05 * smoothstep(0.5, 0.78, tg) * smoothstep(0.15, 0.9, tau) && st < 0.64) discard;
    }
    vec3 c = mix(uDark, uMid, smoothstep(0.34, 0.6, st));
    c = mix(c, uFoamC, smoothstep(0.62, 0.82, st) * (0.45 + 0.55 * lam));
    // a curvatura: a frente clara, os lados bem mais escuros (o volume se lê pela luz)
    c *= 0.2 + 0.8 * pow(front, 1.4);
    // embaixo a água vira ar e espuma
    c = mix(c, uFoamC * (0.65 + 0.35 * st) * (0.6 + 0.4 * front), smoothstep(0.72, 1.0, vF) * 0.8);
    // o lábio: grosso, liso e claro na quina
    float lip = exp(-pow((tau - 0.05) / 0.14, 2.0));
    c = mix(c, mix(uMid, uFoamC, 0.6), lip * 0.6 * (0.35 + 0.65 * front));
    // o brilho que corre na face (a luz de cima e da frente, quebrada pelas faixas)
    vec3 N = normalize(vN);
    vec3 V = normalize(vE - vP);
    float sp = pow(max(dot(reflect(-V, N), uL), 0.0), 9.0);
    float run = texture2D(uNoise, vec2(x * 0.22 + 0.5, y * 0.28)).r;
    c += uFoamC * sp * smoothstep(0.45, 0.72, run) * 0.75;
    // (§260) os fios da estrela que descem com ela
    if (uEst > 0.0) {
      float e1 = texture2D(uNoise, vec2(x * 0.21 + 0.4, y * 0.11)).g;
      float vivo = texture2D(uNoise, vec2(x * 0.1 + 0.2, y * 0.2)).r;
      c += uEstC * smoothstep(0.045, 0.0, abs(e1 - 0.5)) * smoothstep(0.4, 0.7, vivo) * uEst * (0.4 + 0.6 * front);
    }
    // o feixe que a atravessa
    vec3 w = vP - uBeamA;
    float al = dot(w, uBeamD);
    float dd = length(w - uBeamD * al);
    c += uBeamC * smoothstep(uBeamR, uBeamR * 0.3, dd) * step(0.0, al) * (0.4 + 1.1 * st) * (0.5 + 0.5 * front);
    c *= uDim;
    gl_FragColor = vec4(mix(fogColor, c, vFog), 1.0);
  }`;
export function cachoeira(kit: Kit, o: CachoeiraOpts) {
  const H = o.y - o.yBot;
  const v0 = o.v0 ?? 1.1;
  const maxOut = o.maxOut ?? 1.4;
  const wBot = o.wBot ?? o.w * 1.3;
  const { q, reduce } = aguaQual();
  const n = new THREE.Vector3(o.nx, 0, o.nz).normalize();
  const side = new THREE.Vector3(-n.z, 0, n.x);
  const up = new THREE.Vector3(0, 1, 0);
  const lip = new THREE.Vector3(o.x, o.y, o.z);
  const fios = o.fios ?? q !== 'baixa';
  const crista = o.crista ?? 0.5;
  const sd = o.seed ?? 1;
  // as medidas ao longo da queda (d = metros abaixo da boca)
  const tau = (d: number) => Math.sqrt((2 * Math.max(0, d)) / G);
  const outD = (d: number) => Math.min(maxOut, v0 * tau(d));
  const hw = (d: number) => 0.5 * (o.w + (wBot - o.w) * Math.pow(Math.min(1, Math.max(0, d) / H), 1.4));
  const dep0 = 0.12 * o.w + 0.05;
  const dep1 = 0.3 * wBot;
  const dep = (s: number) => (s < 0 ? 0.03 + 0.06 * Math.exp(-((s / 0.2) ** 2)) : dep0 + (dep1 - dep0) * Math.pow(s / H, 0.8) + 0.1 * Math.exp(-((s / 0.4) ** 2)));
  const vC = Math.max(0.6, v0); // (a velocidade da água deitada na crista)

  // os JORROS: larguras, espessuras, saídas e forças diferentes; separados na beirada, juntos embaixo
  let rs0 = (Math.round(sd * 7919 + o.x * 13 + o.z * 17) >>> 0) % 2147483646 || 11;
  const rj = () => (rs0 = (rs0 * 16807) % 2147483647) / 2147483647;
  const nJ = Math.max(1, Math.min(3, Math.round(o.jorros ?? (o.w >= 1.8 ? 3 : o.w >= 0.9 ? 2 : 1))));
  const raw = Array.from({ length: nJ }, () => 0.5 + rj());
  const gaps = Array.from({ length: Math.max(0, nJ - 1) }, () => 0.3 + 0.3 * rj()); // (as frestas: a pedra molhada aparece entre eles)
  const tot = raw.reduce((x, y) => x + y, 0) + gaps.reduce((x, y) => x + y, 0);
  type Jorro = { c: number; w0: number; kd: number; kv: number; dy: number; id: number };
  const jets: Jorro[] = [];
  {
    let x0 = -o.w / 2;
    raw.forEach((r, i) => {
      const w0 = (r / tot) * o.w;
      jets.push({ c: x0 + w0 / 2, w0, kd: 0.65 + 0.7 * rj(), kv: 0.75 + 0.5 * rj(), dy: -0.12 * rj() * (i % 2), id: i * 1.37 + (sd % 7) * 0.53 });
      x0 += w0 + (gaps[i] ?? 0) / tot * o.w;
    });
  }
  const sumW0 = jets.reduce((x, j) => x + j.w0, 0);
  const grow = Math.max(0, (wBot * 1.1) / sumW0 - 1);
  const fr = (d: number) => Math.min(1, Math.max(0, d) / H);
  const cJ = (J: Jorro, d: number) => J.c * (1 - 0.35 * Math.pow(fr(d), 1.1));
  const hwJ = (J: Jorro, d: number) => 0.5 * J.w0 * (1 + grow * Math.pow(fr(d), 1.7)); // (abrem tarde: separados no alto, juntos embaixo)
  const outJ = (J: Jorro, d: number) => Math.min(maxOut * (0.8 + 0.3 * J.kv), v0 * J.kv * tau(d));
  const depJ = (J: Jorro, s: number) => dep(s) * J.kd * Math.min(1.2, Math.sqrt(J.w0 / Math.max(0.3, o.w)) * 1.35) * (o.espessura ?? 1);

  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const aL: number[] = [];
  const aF: number[] = [];
  const aT: number[] = [];
  const aC: number[] = [];
  const aJ: number[] = [];
  const idx: number[] = [];
  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  type Fila = { c: THREE.Vector3; fN: THREE.Vector3; rx: number; rz: number; tau: number; f: number };
  // um TUBO (ou arco) ao longo de uma lista de fileiras: em cada uma, o centro, o "para fora" da seção (fN), as meias-larguras (de lado e de
  // fundo) e o tempo de queda; `th` = o arco da seção (π = tubo inteiro). A seção fica sempre de través à queda (`side`); o centro vai junto
  // (o shader engrossa e afina a seção em volta dele)
  const tubo = (rows: Fila[], th: number, segs: number, layer: number, jid: number) => {
    const base = pos.length / 3;
    for (const r of rows) {
      for (let k = 0; k <= segs; k++) {
        const t = -th + (2 * th * k) / segs;
        P.copy(r.c).addScaledVector(side, Math.sin(t) * r.rx).addScaledVector(r.fN, Math.cos(t) * r.rz);
        N.set(0, 0, 0).addScaledVector(side, Math.sin(t) / r.rx).addScaledVector(r.fN, Math.cos(t) / r.rz).normalize();
        pos.push(P.x, P.y, P.z);
        nor.push(N.x, N.y, N.z);
        uv.push(t * (r.rx + r.rz) * 0.5, r.tau);
        aL.push(layer);
        aF.push(r.f);
        aT.push(t);
        aC.push(r.c.x, r.c.y, r.c.z);
        aJ.push(jid);
      }
    }
    for (let r = 0; r < rows.length - 1; r++)
      for (let k = 0; k < segs; k++) {
        const a = base + r * (segs + 1) + k;
        const b = a + segs + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
  };
  // as fileiras: a crista (deitada), a quina (o rolo), a queda (mais juntas no alto)
  const ss: number[] = [];
  for (let s = -crista; s < 0; s += 0.12) ss.push(s);
  for (let d = 0; d < H; d += d < 0.6 ? 0.1 : d < 3 ? 0.35 : d < 8 ? 0.8 : 1.4) ss.push(d);
  ss.push(H);
  const fila = (J: Jorro, s: number, kx: number, plus: number): Fila => {
    // (a seção vira de deitada para de pé ANTES da quina: na quina a água já rola para fora, e não sobe num calombo)
    const k = Math.min(1, Math.max(0, (s + 0.3) / 0.32));
    const kk = k * k * (3 - 2 * k);
    const fN = up.clone().multiplyScalar(1 - kk).addScaledVector(n, kk).normalize();
    const c = lip.clone().addScaledVector(side, cJ(J, s));
    c.y += J.dy * kk;
    if (s < 0) c.addScaledVector(n, s); // (na crista, para trás da beirada)
    else {
      c.addScaledVector(n, outJ(J, s));
      c.y -= s;
    }
    return { c, fN, rx: (s < 0 ? hwJ(J, 0) * 0.96 : hwJ(J, s)) * kx + plus, rz: depJ(J, s) + plus, tau: s < 0 ? s / vC : tau(s), f: fr(s) };
  };
  const segs = q === 'baixa' ? 7 : 10;
  // os NÚCLEOS: cada jorro, um arco de 0,62 π (passa um pouco da meia-volta: de lado, a água tem fundo)
  if (jets.length > 1) {
    // com mais de um jorro, a CRISTA é uma lâmina só, da largura toda, que rola pela quina; os jorros nascem dela logo abaixo
    const lam: Jorro = { c: 0, w0: o.w * 1.02, kd: 0.8, kv: 1, dy: 0, id: 9.7 };
    tubo(ss.filter((s) => s <= 0.14).map((s) => ({ ...fila(lam, s, 1, 0), rx: (o.w / 2) * 1.02 })), Math.PI * 0.62, segs + 2, 0, lam.id);
    for (const J of jets) tubo(ss.filter((s) => s >= -0.04).map((s) => fila(J, s, 1, 0)), Math.PI * 0.62, segs, 0, J.id);
  } else for (const J of jets) tubo(ss.map((s) => fila(J, s, 1, 0)), Math.PI * 0.62, segs, 0, J.id);
  if (fios) {
    // o VÉU por fora, só no jorro maior, só a frente
    const big = jets.reduce((x, y) => (y.w0 > x.w0 ? y : x));
    tubo(ss.filter((s) => s > 0.12).map((s) => fila(big, s, 1.04, 0.07)), Math.PI * 0.5, segs, 1, big.id);
  }
  // os FIOS e as LÍNGUAS soltos das beiras de fora: tubinhos que se afastam da água ao cair (e quebram em gotas no shader)
  const nF = fios ? 2 : 1;
  for (const sg of [-1, 1]) {
    const J = sg < 0 ? jets[0] : jets[jets.length - 1];
    for (let k = 0; k < nF; k++) {
      const len = H * (0.32 + 0.25 * k + 0.1 * Math.sin(sd * 3 + sg + k));
      const spread = 0.06 + 0.06 * k + 0.04 * rj();
      const r = (0.06 + 0.04 * rj()) * Math.max(0.7, Math.min(1.4, o.w / 2));
      const rows: Fila[] = [];
      for (let d = 0.12 + 0.1 * k; d < len; d += d < 2 ? 0.3 : 0.9) {
        const c = lip.clone().addScaledVector(n, outJ(J, d) + 0.04 + 0.06 * k).addScaledVector(side, cJ(J, d) + sg * (hwJ(J, d) * (0.9 - 0.06 * k) + spread * Math.pow(d, 0.9)));
        c.y -= d;
        rows.push({ c, fN: n, rx: r, rz: r, tau: tau(d), f: d / H });
      }
      if (rows.length > 1) tubo(rows, Math.PI, 5, 2, J.id + 3.1 * (k + 1) * sg);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aL', new THREE.Float32BufferAttribute(aL, 1));
  geo.setAttribute('aF', new THREE.Float32BufferAttribute(aF, 1));
  geo.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
  geo.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 3));
  geo.setAttribute('aJ', new THREE.Float32BufferAttribute(aJ, 1));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  const bm = o.beam;
  const bd = bm ? bm.to.clone().sub(bm.from).normalize() : new THREE.Vector3(0, -1, 0);
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({
        uT: { value: 0 },
        uDim: { value: 1 },
        uNoise: { value: null },
        uSeed: { value: (sd * 0.137) % 1 },
        uSide: { value: side.clone() },
        uBolo: { value: o.bolo ?? 1 },
        uFio: { value: o.fio ?? 1 },
        uEst: { value: o.estrela ?? 0 },
        uEstC: { value: col(0x7fe0a8) },
        uDark: { value: col(o.dark ?? 0x1c2e30) },
        uMid: { value: col(o.mid ?? 0x3a5654) },
        uFoamC: { value: col(o.foamColor ?? 0xc4dad4) },
        uL: { value: n.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 0.8, 0)).addScaledVector(side, 0.25).normalize() },
        uBeamA: { value: bm ? bm.from.clone() : new THREE.Vector3(0, -999, 0) },
        uBeamD: { value: bd },
        uBeamR: { value: bm?.r ?? 0 },
        uBeamC: { value: col(bm?.color ?? 0xbfd8d6).multiplyScalar(bm?.k ?? 0.6) },
      }),
      vertexShader: CACH_VS,
      fragmentShader: CACH_FS,
      fog: true,
      side: THREE.DoubleSide,
    }),
  );
  mat.uniforms.uNoise.value = noiseTex();
  const agua = new THREE.Mesh(geo, mat);
  const grupo = new THREE.Group();
  grupo.add(agua);

  // ── a PEDRA MOLHADA atrás (mais larga que a água; a borda em pontilhado; o brilho úmido escorrendo devagar) ──
  if (o.parede !== false) {
    const wp: number[] = [];
    const wu: number[] = [];
    const R = 6;
    for (let j = 0; j <= R; j++) {
      const d = -0.25 + ((H + 0.25) * j) / R;
      const half = (j === 0 ? hw(0) : hw(d)) * 1.75 + 0.15;
      for (const a of [-1, 0, 1]) {
        const p = lip.clone().addScaledVector(n, -0.035).addScaledVector(side, a * half);
        p.y -= d;
        wp.push(p.x, p.y, p.z);
        wu.push(a, Math.max(0, d) / H);
      }
    }
    const wi: number[] = [];
    for (let j = 0; j < R; j++)
      for (let a = 0; a < 2; a++) {
        const p0 = j * 3 + a;
        wi.push(p0, p0 + 3, p0 + 1, p0 + 1, p0 + 3, p0 + 4);
      }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3));
    wg.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2));
    wg.setIndex(wi);
    wg.computeBoundingSphere();
    const wm = share(
      new THREE.ShaderMaterial({
        uniforms: withFog({ uT: { value: 0 }, uDim: { value: 1 }, uNoise: { value: null }, uWet: { value: col(0x050807) }, uSheen: { value: col(0x1c2e30) }, uH: { value: H } }),
        vertexShader: `
          ${FOG_PARS}
          varying vec2 vUv; varying float vFog;
          void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFog = ${fogFade('-mv.z')}; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `
          ${FOG_PARS}
          uniform vec3 fogColor; uniform float uT; uniform float uDim; uniform sampler2D uNoise; uniform vec3 uWet; uniform vec3 uSheen; uniform float uH;
          varying vec2 vUv; varying float vFog;
          ${BAYER4}
          void main(){
            float a = abs(vUv.x);
            float k = pow(max(0.0, 1.0 - a * a), 1.3) * (0.95 - 0.35 * vUv.y);
            if (k <= bayer4(gl_FragCoord.xy) * 0.9 + 0.06) discard;
            float s = texture2D(uNoise, vec2(vUv.x * 1.3, vUv.y * uH * 0.12 - uT * 0.05)).b;
            vec3 c = uWet + uSheen * smoothstep(0.6, 0.85, s) * 0.55 * (1.0 - a);
            gl_FragColor = vec4(mix(fogColor, c * uDim, vFog), 1.0);
          }`,
        fog: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
      }),
    );
    wm.uniforms.uNoise.value = noiseTex();
    const wall = new THREE.Mesh(wg, wm);
    wall.renderOrder = -1;
    grupo.add(wall);
  }

  // ── as GOTAS que se soltam das beiras e a ESPUMA onde ela bate (um desenho só: pontos animados no shader) ──
  const outBot = outD(H);
  const pe = new THREE.Vector3(o.x, o.yBot, o.z).addScaledVector(n, outBot);
  const nG = porQual(Math.round(16 * o.w * (reduce ? 0.5 : 1)));
  const nE = o.espuma === false ? 0 : porQual(Math.round(9 * wBot * (reduce ? 0.6 : 1)));
  const nS = o.espuma === false ? 0 : porQual(Math.round(5 * wBot * (reduce ? 0.5 : 1)));
  const N2 = nG + nE + nS;
  const seed = new Float32Array(N2 * 4);
  const kind = new Float32Array(N2);
  let rs = Math.round(o.x * 17 + o.z * 31 + sd * 7) >>> 0 || 5;
  const rnd = () => ((rs = (rs * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  for (let i = 0; i < N2; i++) {
    seed.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    kind[i] = i < nG ? 0 : i < nG + nE ? 1 : 2; // (0 = gota das beiras; 1 = tufo de espuma; 2 = respingo grande)
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N2 * 3), 3));
  pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  pg.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
  pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(o.x, o.y - H / 2, o.z).addScaledVector(n, outBot / 2), H / 2 + wBot + 3);
  const pm = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({
        uT: { value: 0 },
        uH: { value: 270 },
        uDim: { value: 1 },
        uLip: { value: lip.clone() },
        uN: { value: n.clone() },
        uSide: { value: side.clone() },
        uM: { value: new THREE.Vector4(o.w, wBot, H, v0) },
        uMaxOut: { value: maxOut },
        uPe: { value: pe.clone() },
        uFoamC: { value: col(o.foamColor ?? 0xc4dad4) },
      }),
      vertexShader: `
        ${FOG_PARS}
        uniform float uT; uniform float uH; uniform vec3 uLip; uniform vec3 uN; uniform vec3 uSide; uniform vec4 uM; uniform float uMaxOut; uniform vec3 uPe;
        attribute vec4 aSeed; attribute float aKind;
        varying float vA; varying float vK;
        float tauD(float d){ return sqrt(2.0 * max(d, 0.0) / 9.8); }
        float outD(float d){ return min(uMaxOut, uM.w * tauD(d)); }
        float hwD(float d){ return 0.5 * (uM.x + (uM.y - uM.x) * pow(clamp(d / uM.z, 0.0, 1.0), 1.4)); }
        float h1(float a){ return fract(sin(a * 12.9898) * 43758.5453); }
        void main(){
          vK = aKind;
          vec3 p;
          float sz;
          if (aKind < 0.5) {
            // a gota: solta-se de uma beira num ponto da queda e cai junto, afastando-se para o lado e para fora
            float life = 0.6 + aSeed.w * 0.6;
            float k = fract(uT / life + aSeed.z);
            float cyc = floor(uT / life + aSeed.z);
            float d0 = mix(0.3, uM.z * 0.8, h1(cyc + aSeed.x * 91.0));
            float t0 = tauD(d0);
            float tt = k * life;
            float d = 4.9 * (t0 + tt) * (t0 + tt);
            float sg = aSeed.y < 0.5 ? -1.0 : 1.0;
            p = uLip + uN * (outD(d) + 0.05 + tt * (0.2 + 0.4 * aSeed.x)) + uSide * sg * (hwD(d) * 0.97 + tt * (0.3 + 0.7 * aSeed.w));
            p.y = uLip.y - d;
            vA = d < uM.z ? 1.0 : 0.0;
            sz = 0.0;
          } else if (aKind < 1.5) {
            // o tufo de espuma: nasce onde ela bate, cresce FERVENDO (o tamanho treme), sobe e some; mais tufos e maiores de um lado
            float life = 0.8 + aSeed.w * 0.8;
            float k = fract(uT / life + aSeed.z);
            float cyc = floor(uT / life + aSeed.z);
            float r1 = pow(h1(cyc * 1.7 + aSeed.x * 53.0), 0.62) * 2.0 - 1.0;
            float r2 = h1(cyc * 2.3 + aSeed.y * 71.0) * 2.0 - 1.0;
            p = uPe + uSide * r1 * uM.y * 0.6 + uN * (r2 * 0.7 + k * 0.6);
            p.y = uPe.y + k * (0.5 + aSeed.x * 1.8);
            vA = sin(k * 3.14159) * (1.0 - 0.3 * k);
            sz = mix(0.6, 1.9 + aSeed.y * 1.3, sqrt(k)) * clamp(uM.y / 3.5, 0.3, 1.2) * (0.8 + 0.45 * (r1 * 0.5 + 0.5));
            sz *= 1.0 + 0.2 * sin(uT * 9.0 + aSeed.x * 30.0);
          } else {
            // o respingo grande: sai do pé da queda para fora e para os lados, sobe e cai de volta
            float life = 0.55 + aSeed.w * 0.6;
            float k = fract(uT / life + aSeed.z);
            float cyc = floor(uT / life + aSeed.z);
            float a = h1(cyc * 3.1 + aSeed.x * 17.0) * 3.14159;
            float sp = 1.0 + 2.2 * aSeed.y;
            vec3 v = (uSide * cos(a) + uN * sin(a) * 1.3) * sp;
            float tt = k * life;
            p = uPe + uSide * (h1(cyc + aSeed.z * 9.0) * 2.0 - 1.0) * uM.y * 0.4 + v * tt;
            p.y = uPe.y + 0.2 + (2.2 + 3.2 * aSeed.w) * tt - 4.9 * tt * tt;
            vA = p.y > uPe.y ? 1.0 : 0.0;
            sz = -1.0;
          }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          // (as gotas das beiras e os respingos: grandes de perto, 3 px; um pixel de longe)
          float zz = -mv.z;
          gl_PointSize = aKind > 0.5 && aKind < 1.5 ? clamp(sz * projectionMatrix[1][1] * uH * 0.5 / max(0.3, zz), 1.0, 90.0) : (zz < 6.0 ? 3.0 : zz < 14.0 ? 2.0 : 1.0);
          vA *= ${fogFade('-mv.z')};
        }`,
      fragmentShader: `
        uniform vec3 uFoamC; uniform float uDim;
        varying float vA; varying float vK;
        ${BAYER4}
        void main(){
          if (vK < 0.5 || vK > 1.5) { if (vA < 0.5) discard; gl_FragColor = vec4(uFoamC * uDim, 1.0); return; }
          float d = max(0.0, 1.0 - length(gl_PointCoord - 0.5) / 0.5);
          if (d * 1.7 * vA <= bayer4(gl_FragCoord.xy) * 0.9 + 0.05) discard;
          gl_FragColor = vec4(uFoamC * (0.72 + 0.28 * d) * uDim, 1.0);
        }`,
      fog: true,
      depthWrite: false,
    }),
  );
  const pts = new THREE.Points(pg, pm);
  pts.renderOrder = 2;
  grupo.add(pts);
  grupo.traverse((m) => {
    m.userData.noCollide = true;
    m.userData.noShadow = true;
    m.userData.noPlan = true;
  });
  kit.group.add(grupo);
  return {
    mesh: grupo as THREE.Object3D,
    pe,
    width: wBot,
    update() {},
  };
}

// ── O VAPOR: poucos tufos grandes e lentos que sobem da queda, pontilhados (some por menos pontos, não por transparência), mais claros dentro
// de um feixe. Um desenho só. ──
export function vapor(
  kit: Kit,
  o: { x: number; y: number; z: number; r: number; rise: number; n: number; size?: [number, number]; rate?: number; color?: THREE.ColorRepresentation; k?: number; beam?: { from: THREE.Vector3; to: THREE.Vector3; r: number; color?: THREE.ColorRepresentation } },
) {
  const n = porQual(o.n);
  const seed = new Float32Array(n * 4);
  let s = Math.round(o.x * 31 + o.z * 17 + 7) >>> 0 || 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  for (let i = 0; i < n; i++) seed.set([rnd(), rnd(), i / n + rnd() * 0.3, rnd()], i * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(o.x, o.y + o.rise / 2, o.z), o.rise / 2 + o.r * 2 + 4);
  const bm = o.beam;
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({
        uT: { value: 0 },
        uH: { value: 270 },
        uBase: { value: new THREE.Vector3(o.x, o.y, o.z) },
        uR: { value: o.r },
        uRise: { value: o.rise },
        uRate: { value: o.rate ?? 0.045 },
        uSize: { value: new THREE.Vector2(...(o.size ?? [2.5, 6])) },
        uC: { value: col(o.color ?? 0x7a9692) },
        uK: { value: o.k ?? 0.55 },
        uBeamA: { value: bm ? bm.from.clone() : new THREE.Vector3(0, -999, 0) },
        uBeamD: { value: bm ? bm.to.clone().sub(bm.from).normalize() : new THREE.Vector3(0, -1, 0) },
        uBeamR: { value: bm?.r ?? 0 },
        uBeamC: { value: col(bm?.color ?? 0xd8ecea) },
        uDim: { value: 1 },
      }),
      vertexShader: `
        ${FOG_PARS}
        uniform float uT; uniform float uH; uniform vec3 uBase; uniform float uR; uniform float uRise; uniform float uRate; uniform vec2 uSize;
        uniform vec3 uBeamA; uniform vec3 uBeamD; uniform float uBeamR;
        attribute vec4 aSeed;
        varying float vA; varying float vB;
        void main(){
          float k = fract(uT * uRate * (0.75 + 0.5 * aSeed.w) + aSeed.z);
          float ang = aSeed.x * 6.2832 + k * 0.8;
          float rad = uR * (0.25 + 0.75 * aSeed.y) * (0.5 + k * 1.1);
          vec3 p = uBase + vec3(cos(ang) * rad, k * uRise, sin(ang) * rad);
          p.x += sin(uT * 0.17 + aSeed.w * 6.0) * 0.5 * k;
          p.z += cos(uT * 0.13 + aSeed.x * 5.0) * 0.5 * k;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float sz = mix(uSize.x, uSize.y, k);
          gl_PointSize = clamp(sz * projectionMatrix[1][1] * uH * 0.5 / max(0.4, -mv.z), 1.0, 120.0);
          vA = sin(k * 3.14159) * (1.0 - 0.45 * k) * ${fogFade('-mv.z')} * smoothstep(0.6, 3.0, -mv.z);
          vec3 w = p - uBeamA;
          float al = dot(w, uBeamD);
          vB = smoothstep(uBeamR * 1.6, uBeamR * 0.3, length(w - uBeamD * al)) * step(0.0, al);
        }`,
      fragmentShader: `
        uniform vec3 uC; uniform vec3 uBeamC; uniform float uK; uniform float uDim;
        varying float vA; varying float vB;
        ${BAYER4}
        void main(){
          vec2 q = gl_PointCoord - 0.5;
          float d = max(0.0, 1.0 - length(q) / 0.5);
          // (o tufo: mais denso no meio, a borda em degraus de pontilhado)
          if (d * d * vA * uK * (1.0 + vB) <= bayer4(gl_FragCoord.xy) * 0.9 + 0.05) discard;
          gl_FragColor = vec4(mix(uC, uBeamC, vB) * uDim, 1.0);
        }`,
      fog: true,
      depthWrite: false,
    }),
  );
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 2;
  pts.userData.noPlan = true;
  kit.group.add(pts);
  return {
    pts,
    update() {},
  };
}

// ── O BORRIFO: as gotinhas que saltam do pé da queda (um pixel cada, sobem e caem de volta), um desenho só ──
export function borrifo(kit: Kit, o: { x: number; y: number; z: number; r: number; n: number; up?: number; color?: THREE.ColorRepresentation }) {
  const { reduce } = aguaQual();
  const n = porQual(reduce ? o.n * 0.5 : o.n);
  const seed = new Float32Array(n * 4);
  let s = Math.round(o.x * 13 + o.z * 29 + 3) >>> 0 || 3;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  for (let i = 0; i < n; i++) seed.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(o.x, o.y + 1, o.z), o.r + 3);
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: { value: 0 }, uBase: { value: new THREE.Vector3(o.x, o.y, o.z) }, uR: { value: o.r }, uUp: { value: o.up ?? 3.2 }, uC: { value: col(o.color ?? 0xc4dad4) }, uDim: { value: 1 } }),
      vertexShader: `
        ${FOG_PARS}
        uniform float uT; uniform vec3 uBase; uniform float uR; uniform float uUp;
        attribute vec4 aSeed;
        varying float vA;
        void main(){
          float life = 0.7 + aSeed.w * 0.6;
          float k = fract(uT / life + aSeed.z);
          float tt = k * life;
          float ang = aSeed.x * 6.2832 + floor(uT / life + aSeed.z) * 2.4;
          float r0 = uR * sqrt(aSeed.y);
          vec3 v = vec3(cos(ang), 0.0, sin(ang)) * (0.6 + aSeed.y * 1.4);
          v.y = uUp * (0.5 + 0.5 * aSeed.w);
          vec3 p = uBase + vec3(cos(ang) * r0, 0.0, sin(ang) * r0) + v * tt;
          p.y -= 4.9 * tt * tt;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = -mv.z < 4.0 ? 2.0 : 1.0;
          vA = (p.y > uBase.y - 0.05 ? 1.0 : 0.0) * ${fogFade('-mv.z')};
        }`,
      fragmentShader: `
        uniform vec3 uC; uniform float uDim;
        varying float vA;
        void main(){ if (vA < 0.5) discard; gl_FragColor = vec4(uC * uDim, 1.0); }`,
      fog: true,
    }),
  );
  const pts = new THREE.Points(geo, mat);
  pts.userData.noPlan = true;
  kit.group.add(pts);
  return {
    pts,
    update() {},
  };
}

// ── AS GOTAS DO TETO: cada uma cresce presa na pedra, cai e abre o anel na superfície embaixo (e espirra um pouco: `respingos`). Pontos no
// processador (poucas), um desenho só ──
export function gotejo(kit: Kit, surf: Superficie, drips: { x: number; z: number; yTop: number; yBot: number; period: number; phase?: number }[], spl?: ReturnType<typeof respingos>, cor: THREE.ColorRepresentation = 0xb8ccc8) {
  const n = drips.length;
  const arr = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({ color: cor, size: 2, sizeAttenuation: false, fog: true }); // (`cor`: a gota do líquido que brilha, luzfria.ts)
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.userData.noPlan = true;
  kit.group.add(pts);
  const last = new Float32Array(n).fill(-1);
  return {
    pts,
    update(t: number) {
      drips.forEach((d, i) => {
        const fallT = Math.sqrt((2 * (d.yTop - d.yBot)) / G);
        const k = (t + (d.phase ?? 0)) % d.period;
        const grow = d.period - fallT - 0.05;
        let y: number;
        if (k < grow) y = k > grow * 0.55 ? d.yTop - 0.03 : d.yBot - 5; // (a gota se forma na pedra: aparece na 2ª metade da espera)
        else {
          const tt = k - grow;
          y = d.yTop - 4.9 * tt * tt;
          if (y <= d.yBot) y = d.yBot - 5;
        }
        arr[i * 3] = d.x;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = d.z;
        // bateu: o anel (uma vez por volta)
        const cyc = Math.floor((t + (d.phase ?? 0)) / d.period);
        if (k >= grow + fallT && last[i] !== cyc) {
          last[i] = cyc;
          surf.anel(d.x, d.z, 0.8);
          spl?.burst(d.x, d.yBot, d.z, 2, 0.6);
        }
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// ── O PÉ NA ÁGUA: as gotas que espirram do passo (um punhado, no processador; os mortos ficam embaixo do chão) ──
export function respingos(kit: Kit, N = 40) {
  const arr = new Float32Array(N * 3).fill(-999);
  const vel = new Float32Array(N * 3);
  const life = new Float32Array(N);
  const floor = new Float32Array(N);
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xc4d4d0, size: 2, sizeAttenuation: false, fog: true }));
  pts.frustumCulled = false;
  pts.userData.noPlan = true;
  kit.group.add(pts);
  let next = 0;
  let alive = 0;
  return {
    pts,
    // `n` gotas de (x, y, z); `dir` = para onde o pé ia (as gotas saem mais para a frente); `k` = a força
    burst(x: number, y: number, z: number, n: number, k = 1, dir?: [number, number]) {
      for (let j = 0; j < n; j++) {
        const i = next;
        next = (next + 1) % N;
        const a = Math.random() * Math.PI * 2;
        const h = (0.5 + Math.random() * 0.9) * k;
        arr[i * 3] = x + Math.cos(a) * 0.08;
        arr[i * 3 + 1] = y + 0.02;
        arr[i * 3 + 2] = z + Math.sin(a) * 0.08;
        vel[i * 3] = Math.cos(a) * h + (dir ? dir[0] * 0.9 * k : 0);
        vel[i * 3 + 1] = (1.4 + Math.random() * 1.3) * k;
        vel[i * 3 + 2] = Math.sin(a) * h + (dir ? dir[1] * 0.9 * k : 0);
        life[i] = 1;
        floor[i] = y;
      }
      alive = N;
    },
    update(dt: number) {
      if (!alive) return;
      let any = 0;
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        vel[i * 3 + 1] -= G * dt;
        arr[i * 3] += vel[i * 3] * dt;
        arr[i * 3 + 1] += vel[i * 3 + 1] * dt;
        arr[i * 3 + 2] += vel[i * 3 + 2] * dt;
        if (arr[i * 3 + 1] < floor[i]) {
          life[i] = 0;
          arr[i * 3 + 1] = -999;
        } else any++;
      }
      alive = any;
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// ── O PASSO NA ÁGUA: liga o `onStep` da sala às superfícies (o anel um pouco à frente do pé, alternando os lados, e o respingo). O som é o
// passo 'water' do motor (o piso que `surfaceAt` diz); um nome de evento próprio fica para o sonoplasta, se ele quiser. ──
export function passosNaAgua(surfs: { surf: Superficie; y: number; dentro: (x: number, z: number) => boolean }[], spl: ReturnType<typeof respingos>) {
  let px = NaN;
  let pz = NaN;
  let lado = 1;
  return (kind: string, x: number, z: number) => {
    const dx = Number.isNaN(px) ? 0 : x - px;
    const dz = Number.isNaN(pz) ? 0 : z - pz;
    px = x;
    pz = z;
    if (kind !== 'water') return;
    const L = Math.hypot(dx, dz) || 1;
    const fx = dx / L;
    const fz = dz / L;
    lado = -lado;
    // (o pé que pousa vai à frente do corpo: ~0,7 m, onde o olhar ainda alcança o chão; o anel abre a partir dali)
    const ax = x + fx * 0.7 - fz * 0.14 * lado;
    const az = z + fz * 0.7 + fx * 0.14 * lado;
    for (const s of surfs)
      if (s.dentro(x, z) || s.dentro(ax, az)) {
        // (se o pé da frente já saiu da água, o anel fica onde o corpo está)
        const [rx, rz] = s.dentro(ax, az) ? [ax, az] : [x, z];
        s.surf.anel(rx, rz, 1.3);
        const { q, reduce } = aguaQual();
        spl.burst(rx, s.y, rz, q === 'baixa' || reduce ? 5 : 10, 1.15, [fx, fz]);
        break;
      }
  };
}
