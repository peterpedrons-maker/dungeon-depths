// O ECO (a face 1, glifo DE NOVO; DESIGN.md §7c e §192; o projeto do capítulo 3: docs/cap3/planta.md). O motor genérico, para todas as salas que
// ecoam. AS REGRAS (o `enigmista`, 13/12; conferidas por `tools/verify_eco.mjs`):
//  1. NASCE quando o JOGADOR recolhe o dado (E, AGIR, o botão de posicionar ou a lousa-painel) que está PARADO numa sala que ecoa (`Room.eco`), com a
//     face DE NOVO escolhida na mão (o dado da mão mostra o DE NOVO em cima). O dado volta para a mão como sempre; no lugar dele fica o ECO: uma
//     cópia de pontos de luz do dado, do jeito que ele estava, com a face que ele tinha lá fora. Recolher com outra face é o recolher de sempre (e
//     o eco que houver continua). O dado em voo, o recolher automático (o dado no chão volta sozinho), a queda e a recusa nunca fazem eco.
//  2. FAZ o que o dado fazia ali: para a sala, é um dado PARADO naquele ponto, com aquela face. O eco do Peso pesa 2 na placa ou no prato (soma com
//     o dado, se o dado também estiver lá); o eco do Fogo mantém aceso o braseiro em que o dado estava. O eco do DE NOVO (o dado posto com a face
//     DE NOVO e recolhido com ela) não faz nada: é assim que se desfaz um eco sem fazer outro que sirva.
//  3. NÃO se mexe (fica no ponto da sala onde o dado estava, mesmo que a coisa embaixo dele se mexa), não cai, não é sólido (o jogador e o dado
//     passam por ele), não se recolhe, não acende nada que o dado não estivesse acendendo, não pega gema nem abre segredo de arremesso.
//  4. UM POR VEZ, no mundo inteiro: um eco novo desfaz o anterior (o velho se desfaz em pontos em ~0,7 s, e o que ele segurava solta na hora).
//  5. DURA até um eco novo, ou até a sala dele recomeçar (a recusa da Casa e o recomeçar da sala levam o eco junto: ele é parte do que o jogador
//     montou). Não tem tempo marcado. Não é salvo (ao carregar um jogo, não há eco).
// Só as salas com `eco: true` ecoam (as do capítulo 3 em diante); nas outras, recolher com o DE NOVO é o recolher de sempre (as máquinas dos
// capítulos 1 e 2 não foram feitas para ele). O que ele vale em cada máquina, a sala lê em `ctx.eco` (as placas de `pesoFisica.ts` já leem).
import * as THREE from 'three';
import { FOG_PARS, fogFade, fxClock, fxDim, share, withFog } from '../fx';
import type { DieState, Room } from '../types';

export interface EcoInit {
  readonly scene: THREE.Scene;
  readonly rooms: Room[];
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly worldDie: THREE.Object3D;
  readonly hasDie: boolean;
  readonly dieState: DieState;
  readonly dieRoom: number;
  readonly dieP: THREE.Vector3;
  readonly thrownFace: number;
  readonly face: number;
  readonly sfx: { faceMark(kind: 'fire' | 'weight' | 'echo' | 'base'): void };
}

// o eco de agora (um só): a sala, a face que ele repete, o ponto (LOCAL da sala) e quando nasceu
interface EcoNow {
  room: number;
  face: number;
  pos: THREE.Vector3;
  born: number;
}
export const ECO_FACE = 1; // a face DE NOVO
const FAR = new THREE.Vector3(0, -9999, 0);
let cx: EcoInit | null = null;
let now: EcoNow | null = null;
let nasceram = 0; // (testes: quantos ecos nasceram desde o começo)

// ── o desenho: um dado de pontos de luz (a pele do cubo, mais densa nas arestas, e os pontos da face de cima), na cor dos ecos mudos (o
// branco-palha frio, `ecos.ts`), cintilando como poeira. Dois desenhos: o eco de agora e o que está se desfazendo ──
const N = 300;
function ghost() {
  let s = 977;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  const H = 0.22; // a meia aresta (o raio do dado do mundo)
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const p = new THREE.Vector3();
    const r = rnd();
    if (r < 0.55) {
      // numa aresta: dois eixos no extremo, um ao longo
      const ax = Math.floor(rnd() * 3);
      const a = rnd() < 0.5 ? -H : H;
      const b = rnd() < 0.5 ? -H : H;
      const t = (rnd() * 2 - 1) * H;
      if (ax === 0) p.set(t, a, b);
      else if (ax === 1) p.set(a, t, b);
      else p.set(a, b, t);
    } else if (r < 0.85) {
      // numa face qualquer
      const ax = Math.floor(rnd() * 3);
      const sg = rnd() < 0.5 ? -H : H;
      const u = (rnd() * 2 - 1) * H * 0.92;
      const v = (rnd() * 2 - 1) * H * 0.92;
      if (ax === 0) p.set(sg, u, v);
      else if (ax === 1) p.set(u, sg, v);
      else p.set(u, v, sg);
    } else {
      // um tanto solto em volta (o eco não tem a borda certa de um corpo)
      p.set((rnd() * 2 - 1) * H * 1.25, (rnd() * 2 - 1) * H * 1.25, (rnd() * 2 - 1) * H * 1.25);
    }
    pos[i * 3] = p.x;
    pos[i * 3 + 1] = p.y;
    pos[i * 3 + 2] = p.z;
    seed[i * 2] = rnd(); // o limiar da dissolução
    seed[i * 2 + 1] = rnd() * 10; // a "pessoa" do ponto (o cintilar)
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: fxClock, uDim: fxDim, uColor: { value: new THREE.Color(0xdcdcc8) }, uBorn: { value: -99 }, uGone: { value: 1e9 } }),
      vertexShader: `
      ${FOG_PARS}
      uniform float uT; uniform float uBorn; uniform float uGone;
      attribute vec2 aSeed;
      varying float vA;
      void main(){
        float k = aSeed.y;
        vec3 p = position;
        p += vec3(sin(uT * 3.1 + k * 7.0), sin(uT * 2.3 + k * 5.0), cos(uT * 2.7 + k * 3.0)) * 0.004;
        // nasce juntando-se do tamanho do dado um pouco maior (0,45 s) e se desfaz em pontos (0,7 s)
        float b = clamp((uT - uBorn) / 0.45, 0.0, 1.0);
        float g = 1.0 - clamp((uT - uGone) / 0.7, 0.0, 1.0);
        p *= 1.0 + 0.5 * (1.0 - b);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSeed.x < 0.18 ? 2.0 : 1.0;
        float tw = 0.5 + 0.5 * sin(uT * (0.9 + fract(k * 2.1) * 1.8) + k * 20.0);
        float on = step(aSeed.x, b * g);
        vA = on * (0.35 + 0.75 * tw * tw) * ${fogFade('-mv.z')};
      }`,
      fragmentShader: `
      uniform vec3 uColor; uniform float uDim;
      varying float vA;
      void main(){ if (vA < 0.1) discard; gl_FragColor = vec4(uColor * min(vA, 1.0) * uDim, 1.0); }`,
      transparent: false,
      depthWrite: false,
      fog: true,
    }),
  );
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  pts.visible = false;
  pts.userData.noPlan = true;
  pts.userData.noCollide = true;
  return { pts, mat };
}
let cur: ReturnType<typeof ghost> | null = null;
let old: ReturnType<typeof ghost> | null = null;
let oldHide = 0;

export function initEco(o: EcoInit) {
  cx = o;
  cur = ghost();
  old = ghost();
  o.scene.add(cur.pts, old.pts);
  now = null;
  if (import.meta.env.DEV) {
    // (testes no navegador: o eco de agora, em coordenadas da sala dele)
    (globalThis as Record<string, unknown>).__eco = () => (now ? { sala: now.room, face: now.face, x: +now.pos.x.toFixed(3), y: +now.pos.y.toFixed(3), z: +now.pos.z.toFixed(3), nasceram } : { sala: -1, nasceram });
  }
}

// o eco velho se desfaz (o desenho troca de lugar com o de reserva, que se desfaz onde estava)
function desfaz() {
  if (!now || !cur || !old) return;
  const t = fxClock.value;
  const tmp = old;
  old = cur;
  cur = tmp;
  old.mat.uniforms.uGone.value = t;
  oldHide = t + 0.8;
  now = null;
}

// (o motor, antes de cada RECOLHER pedido pelo jogador) se a face DE NOVO está na mão e o dado está parado numa sala que ecoa, nasce o eco
export function ecoAoRecolher(): boolean {
  if (!cx || !cur || !old) return false;
  if (!cx.hasDie || cx.dieState !== 'rest' || cx.face !== ECO_FACE) return false;
  const room = cx.rooms[cx.dieRoom];
  if (!room?.eco) return false;
  desfaz();
  const t = fxClock.value;
  now = { room: cx.dieRoom, face: cx.thrownFace, pos: cx.dieP.clone(), born: t };
  nasceram++;
  cur.pts.position.copy(cx.toW(cx.dieRoom, now.pos.clone()));
  cur.pts.quaternion.copy(cx.worldDie.quaternion);
  cur.mat.uniforms.uBorn.value = t;
  cur.mat.uniforms.uGone.value = 1e9;
  cur.pts.visible = true;
  cx.sfx.faceMark('echo');
  return true;
}

// o eco, visto da sala `idx`: se está nela, a face e o ponto (LOCAL da sala). (Um objeto só, reaproveitado: as placas perguntam a cada quadro, e
// quem pergunta lê na hora)
const VISTO = { here: false, face: 0, pos: FAR };
export function ecoEm(idx: number): { here: boolean; face: number; pos: THREE.Vector3 } {
  if (old && old.pts.visible && fxClock.value > oldHide) old.pts.visible = false; // (o velho já se desfez)
  const aqui = !!now && now.room === idx;
  VISTO.here = aqui;
  VISTO.face = aqui ? now!.face : 0;
  VISTO.pos = aqui ? now!.pos : FAR;
  return VISTO;
}

// a sala `idx` recomeçou (a recusa, o recomeçar da sala): o eco dela vai junto. Sem `idx`, qualquer eco (o jogo novo)
export function ecoLimpar(idx?: number) {
  if (!now) return;
  if (idx !== undefined && now.room !== idx) return;
  desfaz();
}
