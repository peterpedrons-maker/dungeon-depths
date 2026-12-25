// O DESLIZAR (a face 5, glifo ENTÃO; docs/REGRAS_FACES.md §3; a regra num lugar só, sem Three.js: ../entaoRegra.js, que o tools/verify_entao.mjs
// confere contra o modelo de referência). O motor genérico, para todas as salas feitas para ela (`Room.entao`):
//  1. A PARADA: o dado da face ENTÃO, arremessado ou posto a até `raio` (0,45 m) de uma parada, assenta nela e fica (não volta sozinho): é o
//     começo do rastro, com um anel de luz embaixo.
//  2. O EMPURRÃO: com ele parado ali e o ENTÃO também na mão, mirar outra parada mostra o aviso «Empurrar» (AGIR, E, o A do controle): o dado
//     desliza até a 1ª parada do caminho, a 2,5 m/s. Se há alguma coisa no caminho ou o chão não é polido, ele treme e não sai (não diz por quê).
//     Sem mira numa parada, ou com outra face na mão, AGIR é o recolher de sempre; o botão de posicionar (G) recolhe sempre.
//  3. A CADEIA: uma peça do rastro ACONTECE (o motor vigia `ativa()`; as de instante a sala avisa, `ctx.entao.aconteceu`) e um pulso sai dela para a
//     próxima, no mesmo passo do dado; ao chegar, `disparar()`.
//  4. DURA enquanto o dado está na ponta; recolhido, apaga (e os pulsos dele somem). Recolhido com o DE NOVO na mão, o ECO segura o rastro inteiro
//     (eco.ts chama `entaoEcoNasce`): no máximo dois rastros, o do dado e o do eco. A recusa e o recomeçar da sala apagam os dois.
//  4b. OS RASTROS DA CASA (`Room.rastrosDaCasa`): ligados desde sempre, na sala em que o jogador está. O CORTE: numa sala com `nao`, cada trecho de cada rastro se
//     risca (`entaoCortes`, que nao.ts junta às coisas da sala): a luz não passa ali enquanto o dado (ou o eco) está nele. Sem `nao`, nada disto existe.
//  5. O dado de ENTÃO não pesa nem acende: para a sala é um dado parado com a face 5 (as peças perguntam pela face 2 ou 3).
// O tempo é o do jogo (`T`, somado a cada quadro: a pausa o para). O desenho (a fita de luz no chão, o pulso, os anéis) é um esboço legível: o fino é
// do cenógrafo (ENTAO_COR); os sons (`sfx.entao`, `entaoCorre`, `entaoLuz`): docs/cap5/som.md.
import * as THREE from 'three';
import { FOG_PARS, fogFade, fxClock, fxDim, share, withFog } from '../fx';
import { MAX_RASTRO, VEL, acontece, caixaDoTrecho, chega, empurrao, mesmaChegada, semCortados, type Pulso, type Rastro } from '../entaoRegra';
import { naoEm, naoNega } from './nao';
import type { EntaoSom } from '../audioCap5';
import type { DieState, Parada, Riscavel, Room } from '../types';

export const ENTAO_FACE = 5;
export const ENTAO_COR = { dado: '#b9a4ff', eco: '#cfcfb8', casa: '#d9d2bd', pulso: '#ffffff' };
const RAIO = 0.45;
const ALCANCE = 16; // de quão longe se mira uma parada para empurrar (m)

export interface EntaoInit {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly rooms: Room[];
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly hasDie: boolean;
  readonly dieState: DieState;
  readonly dieRoom: number;
  readonly dieP: THREE.Vector3;
  readonly dieV: THREE.Vector3;
  readonly thrownFace: number;
  readonly face: number;
  readonly curRoom: number;
  readonly R: number;
  readonly coarse: boolean;
  readonly nearSurfaces: () => THREE.Object3D[];
  readonly panOf: (wx: number, wz: number) => number;
  readonly sfx: { entao?(ev: EntaoSom, pan?: number, rastro?: number): void; entaoCorre?(k: number, pan?: number): void; entaoCalha?(sobe: boolean, pan?: number): void; entaoLuz?(k: number, pan?: number): void };
}

interface Vivo extends Rastro {
  room: number;
}
interface Fita {
  m: THREE.Mesh;
  u: Record<string, THREE.IUniform>;
  some: number; // quando começou a apagar (s do jogo); -1 = viva
}

let cx: EntaoInit | null = null;
let T = 0;
const vivos: (Vivo | null)[] = [null, null]; // 0 = o do dado, 1 = o do eco
// (os da Casa: os índices 2, 3... de `pulsos[].r`. Só os da sala em que o jogador está)
let casa: { room: number; vs: Vivo[]; fitas: Fita[] } | null = null;
const rastro = (r: number): Vivo | null => (r < 2 ? vivos[r] : (casa?.vs[r - 2] ?? null));
const todos = (): (Vivo | null)[] => [...vivos, ...(casa?.vs ?? [])];
let pulsos: Pulso[] = [];
const antes = new Map<number, Map<string, boolean>>(); // sala → id → `ativa()` no último quadro (só as salas com um rastro vivo)
const disparos = new Map<number, number>();
let desliza: null | { a: THREE.Vector3; b: THREE.Vector3; id: string; m: number; feito: number; pts?: THREE.Vector3[] } = null;
let treme = 0; // (o empurrão que não sai) s
let mira: string | null = null; // a parada em que a mira está
let mudo: string | null = null; // a peça que está sendo disparada agora (o `aconteceu` dela, vindo de dentro do `disparar`, não conta duas vezes)
let miraT = 0;

const paradasDe = (ri: number): Parada[] => {
  const r = cx?.rooms[ri];
  return r?.entao && r.paradas ? r.paradas() : [];
};
const acha = (ri: number, id: string) => paradasDe(ri).find((p) => p.id === id);
export const entaoAlvos = paradasDe; // (a auto-mira, painel.ts, com a face 5 na mão)

// ── O DESENHO: a fita de cada rastro (um retângulo por trecho, no chão) e dois anéis (o começo do rastro do dado; a parada na mira) ──
const PULSOS_FITA = 8;
function fita(cor: string): Fita {
  const u = withFog({
    uT: fxClock,
    uDim: fxDim,
    uCor: { value: new THREE.Color(cor) },
    uPulsoCor: { value: new THREE.Color(ENTAO_COR.pulso) },
    uAte: { value: 0 },
    uSome: { value: 0 },
    uP: { value: new Array(PULSOS_FITA).fill(-99) },
    uCorte: { value: new THREE.Vector4(-9, -9, -9, -9) }, // (os trechos riscados: do metro x ao y, do z ao w)
  });
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: `
      ${FOG_PARS}
      attribute vec2 aSU; varying vec2 vSU; varying float vF;
      void main(){ vSU = aSU; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = ${fogFade('-mv.z')}; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
      uniform float uT; uniform float uDim; uniform vec3 uCor; uniform vec3 uPulsoCor; uniform float uAte; uniform float uSome; uniform float uP[${PULSOS_FITA}]; uniform vec4 uCorte;
      varying vec2 vSU; varying float vF;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        // (em pixels de 2 cm: a mesma malha da pedra)
        float s = (floor(vSU.x / 0.02) + 0.5) * 0.02;
        float u = (floor(vSU.y / 0.02) + 0.5) * 0.02;
        if (s > uAte) discard;
        float g = h(vec2(floor(vSU.x / 0.02), floor(vSU.y / 0.02)));
        if (g < uSome) discard;
        float a = abs(u);
        // as divisas correm de A para B: a ordem se lê no chão
        float d = fract((s + a * 0.9) / 0.34 - uT * 0.55);
        float on = a < 0.075 && d > 0.74 ? 0.85 : 0.0;
        // e um fio fraco no meio, pontilhado, para o caminho se ver inteiro
        if (a < 0.012 && fract(s / 0.08) < 0.5) on = max(on, 0.5);
        // (riscado: dele só ficam uns pontos)
        if ((s > uCorte.x && s < uCorte.y) || (s > uCorte.z && s < uCorte.w)) on = a < 0.02 && fract(s / 0.24) < 0.17 ? 0.4 : 0.0;
        float p = 0.0;
        for (int i = 0; i < ${PULSOS_FITA}; i++) {
          float k = uP[i] - s; // atrás da cabeça do pulso
          if (k > -0.06 && k < 0.7) p = max(p, (1.0 - max(k, 0.0) / 0.7) * step(a, 0.10 - 0.09 * max(k, 0.0)));
        }
        if (p > 0.0 && g > p * 1.4) p = 0.0;
        if (max(on, p) < 0.05 || vF < 0.05) discard;
        gl_FragColor = vec4(mix(uCor * on, uPulsoCor, p) * uDim * vF, 1.0);
      }`,
      transparent: false,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide,
      fog: true,
    }),
  );
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  m.frustumCulled = false;
  m.renderOrder = 4;
  m.visible = false;
  m.userData.noPlan = true;
  m.userData.noCollide = true;
  return { m, u: mat.uniforms, some: -1 };
}
const LARG = 0.12;
const va = new THREE.Vector3();
const vb = new THREE.Vector3();
// refaz a fita pelos pontos (locais da sala `ri`)
function talha(f: Fita, ri: number, pts: THREE.Vector3[], ds: number[]) {
  const n = pts.length - 1;
  const pos = new Float32Array(Math.max(0, n) * 18);
  const su = new Float32Array(Math.max(0, n) * 12);
  let s0 = 0;
  for (let k = 0; k < n; k++) {
    cx!.toW(ri, va.copy(pts[k]));
    cx!.toW(ri, vb.copy(pts[k + 1]));
    const dx = vb.x - va.x;
    const dz = vb.z - va.z;
    const l = Math.hypot(dx, dz) || 1;
    const nx = (-dz / l) * LARG;
    const nz = (dx / l) * LARG;
    const y = 0.012 + 0.0006 * (k % 5); // (dois trechos que se cruzam não brigam)
    const c = [
      [va.x - nx, va.y + y, va.z - nz, s0, -LARG],
      [vb.x - nx, vb.y + y, vb.z - nz, s0 + ds[k], -LARG],
      [vb.x + nx, vb.y + y, vb.z + nz, s0 + ds[k], LARG],
      [va.x + nx, va.y + y, va.z + nz, s0, LARG],
    ];
    [0, 1, 2, 0, 2, 3].forEach((q, i) => {
      pos.set(c[q].slice(0, 3), (k * 6 + i) * 3);
      su.set(c[q].slice(3), (k * 6 + i) * 2);
    });
    s0 += ds[k];
  }
  f.m.geometry.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSU', new THREE.BufferAttribute(su, 2));
  f.m.geometry = g;
  f.m.visible = n > 0;
  f.some = -1;
  f.u.uSome.value = 0;
  f.u.uAte.value = s0;
}
// o caminho pelas paradas `ids`: reto de uma a outra, ou pelo sulco quando uma calha as liga (`Room.calha`)
function caminho(ri: number, ids: string[], ds: number[]) {
  const pts: THREE.Vector3[] = [acha(ri, ids[0])?.ponto ?? new THREE.Vector3()];
  const out: number[] = [];
  for (let k = 1; k < ids.length; k++) {
    const c = cx!.rooms[ri].calha?.(ids[k - 1], ids[k]);
    if (!c) {
      pts.push(acha(ri, ids[k])?.ponto ?? new THREE.Vector3());
      out.push(ds[k - 1]);
      continue;
    }
    const l = c.pts.slice(1).map((p, i) => p.distanceTo(c.pts[i]));
    const tot = l.reduce((x, y) => x + y, 0) || 1;
    for (let i = 1; i < c.pts.length; i++) {
      if (l[i - 1] < 1e-4) continue;
      pts.push(c.pts[i]);
      out.push((l[i - 1] / tot) * ds[k - 1]);
    }
  }
  return { pts, ds: out };
}
// (docs/cap5/som.md, a gema 4) num sulco: o trecho a `u` desce (-1), sobe (1) ou é o tampo de uma plataforma (0). O primeiro e o último são o tampo
function ladeira(pts: THREE.Vector3[], u: number) {
  const l = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
  let s = u * l.reduce((x, y) => x + y, 0);
  let i = 0;
  while (i < l.length - 1 && s > l[i]) s -= l[i++];
  return i === 0 || i === l.length - 1 ? 0 : Math.abs(pts[i + 1].y - pts[i].y) < 1e-3 ? 0 : Math.sign(pts[i + 1].y - pts[i].y);
}
let naCalha = 0; // (o que o dado estava fazendo no quadro anterior)
// o ponto a `u` (0 a 1) de uma linha quebrada
function naLinha(pts: THREE.Vector3[], u: number, out: THREE.Vector3) {
  const l = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
  let s = u * l.reduce((x, y) => x + y, 0);
  for (let i = 0; i < l.length; i++) {
    if (s <= l[i]) return out.lerpVectors(pts[i], pts[i + 1], l[i] ? s / l[i] : 0);
    s -= l[i];
  }
  return out.copy(pts[pts.length - 1]);
}
let fitas: Fita[] = []; // 0 = o dado, 1 = o eco, 2 e 3 = os que se apagam
function anel() {
  const mat = new THREE.MeshBasicMaterial({ color: ENTAO_COR.dado, transparent: true, opacity: 0.8, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.RingGeometry(0.31, 0.36, 28).rotateX(-Math.PI / 2), mat);
  m.visible = false;
  m.renderOrder = 4;
  m.userData.noPlan = true;
  m.userData.noCollide = true;
  return m;
}
let anelA: THREE.Mesh | null = null;
let anelB: THREE.Mesh | null = null;

export function initEntao(o: EntaoInit) {
  cx = o;
  T = 0;
  vivos[0] = vivos[1] = null;
  casa = null;
  pulsos = [];
  antes.clear();
  disparos.clear();
  desliza = null;
  mira = null;
  fitas = [fita(ENTAO_COR.dado), fita(ENTAO_COR.eco), fita(ENTAO_COR.dado), fita(ENTAO_COR.eco)];
  anelA = anel();
  anelB = anel();
  o.scene.add(...fitas.map((f) => f.m), anelA, anelB);
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__entao = entaoDebug;
}

const total = (v: Rastro) => v.ds.reduce((a, b) => a + b, 0);
function redesenha(i: 0 | 1) {
  const v = vivos[i];
  if (!v || v.ids.length < 2) {
    if (fitas[i]) fitas[i].m.visible = false;
    return;
  }
  const c = caminho(v.room, v.ids, v.ds);
  talha(fitas[i], v.room, c.pts, c.ds);
}

const PV = new THREE.Vector3();
const pan = (ri: number, p: THREE.Vector3) => {
  cx!.toW(ri, PV.copy(p));
  return cx!.panOf(PV.x, PV.z);
};

// (docs/cap5/som.md) a cadeia só soa na sala em que o jogador está: o eco segura um rastro na sala de trás, e um laço de placas bateria para sempre
const soa = (ev: EntaoSom, ri: number, p: THREE.Vector3, r: number) => {
  if (cx && ri === cx.curRoom) cx.sfx.entao?.(ev, pan(ri, p), r);
};

// ── APAGAR ──
function apaga(i: 0 | 1, som = true) {
  const v = vivos[i];
  if (!v) return;
  vivos[i] = null;
  pulsos = pulsos.filter((p) => p.r !== i);
  if (v.ids.length > 1 || fitas[i].m.visible) {
    // a fita que se apaga troca de lugar com a de reserva, e se desfaz onde estava
    const f = fitas[i];
    fitas[i] = fitas[i + 2];
    fitas[i + 2] = f;
    fitas[i].m.visible = false;
    f.some = T;
    const ponta = som ? acha(v.room, v.ids[v.ids.length - 1]) : undefined;
    if (ponta) soa('apaga', v.room, ponta.ponto, i);
  }
  if (i === 0) {
    if (desliza) cx?.sfx.entaoCorre?.(0);
    desliza = null;
  }
}
// ── OS DA CASA ── nascem com a sala em que ele entra, e somem com ela
function daCasa() {
  const ri = cx!.curRoom;
  if (casa?.room === ri) return;
  if (casa) {
    pulsos = pulsos.filter((p) => p.r < 2);
    for (const f of casa.fitas) {
      cx!.scene.remove(f.m);
      f.m.geometry.dispose();
    }
    casa = null;
  }
  const rs = cx!.rooms[ri]?.entao ? cx!.rooms[ri].rastrosDaCasa?.() : undefined;
  if (!rs?.length) return;
  casa = { room: ri, vs: [], fitas: [] };
  for (const ids of rs) {
    const ps = ids.map((id) => acha(ri, id)!.ponto);
    const ds = ps.slice(1).map((p, k) => p.distanceTo(ps[k]));
    const f = fita(ENTAO_COR.casa);
    cx!.scene.add(f.m);
    talha(f, ri, ps, ds);
    casa.vs.push({ room: ri, ids: [...ids], ds });
    casa.fitas.push(f);
  }
}
// ── O CORTE ── (docs/REGRAS_FACES.md §3.2) o que se risca de cada rastro vivo da sala: um trecho de cada vez
const idCorte = (r: number, k: number) => `_r${r}.${k}`;
export function entaoCortes(ri: number): Riscavel[] {
  const out: Riscavel[] = [];
  todos().forEach((v, r) => {
    if (!v || v.room !== ri) return;
    for (let k = 0; k + 1 < v.ids.length; k++) {
      const [a, b] = [acha(ri, v.ids[k])?.ponto, acha(ri, v.ids[k + 1])?.ponto];
      if (!a || !b) continue;
      const c = caixaDoTrecho(a, b);
      out.push({
        id: idCorte(r, k),
        caixa: { min: new THREE.Vector3(c[0], c[1], c[2]), max: new THREE.Vector3(c[3], c[4], c[5]) },
        alvo: new THREE.Vector3((c[0] + c[3]) / 2, a.y + 0.06, (c[2] + c[5]) / 2),
        riscar: () => {},
      });
    }
  });
  return out;
}
const riscavel = (ri: number) => !!cx?.rooms[ri]?.nao;
const cortado = (r: number, k: number) => {
  const v = rastro(r);
  return !!v && riscavel(v.room) && ((r === 1 && naoNega(v.room)) || naoEm(v.room).riscada(idCorte(r, k)));
};
const calada = (ri: number, id: string) => riscavel(ri) && naoEm(ri).riscada(id);

// a sala `idx` recomeçou (a recusa, o recomeçar): os dois rastros dela se apagam e a conta zera. Sem `idx`, tudo (o jogo novo)
export function entaoLimpar(idx?: number) {
  for (const i of [0, 1] as const) if (vivos[i] && (idx === undefined || vivos[i]!.room === idx)) apaga(i, false);
  pulsos = pulsos.filter((p) => p.r < 2 || (idx !== undefined && casa?.room !== idx)); // (a luz que corria nos da Casa também se apaga)
  if (idx === undefined) {
    disparos.clear();
    antes.clear();
  } else {
    disparos.delete(idx);
    antes.delete(idx);
  }
}

// ── O ECO (eco.ts) ── o dado de ENTÃO recolhido com o DE NOVO na mão: o eco passa a segurar o rastro inteiro, com os pulsos que corriam nele
export const entaoDeslizando = () => !!desliza;
export function entaoEcoNasce() {
  if (!vivos[0] || desliza) return;
  vivos[1] = vivos[0];
  vivos[0] = null;
  for (const p of pulsos) if (p.r === 0) p.r = 1;
  fitas[0].m.visible = false;
  redesenha(1);
}
export function entaoEcoSumiu() {
  apaga(1);
}

// ── O DADO ── (o laço, a cada passo do voo da face 5) perto de uma parada e baixo, ele é puxado para ela e assenta
export function entaoVoo(dt: number) {
  if (!cx || cx.thrownFace !== ENTAO_FACE || cx.dieState !== 'flying') return;
  const p = perto();
  if (!p || cx.dieP.y > p.ponto.y + cx.R + 0.12) return;
  const k = Math.exp(-dt * 18);
  cx.dieV.x *= k;
  cx.dieV.z *= k;
  cx.dieP.x += (p.ponto.x - cx.dieP.x) * (1 - Math.exp(-dt * 14));
  cx.dieP.z += (p.ponto.z - cx.dieP.z) * (1 - Math.exp(-dt * 14));
}
function perto(): Parada | null {
  let best: Parada | null = null;
  let bd = Infinity;
  for (const p of paradasDe(cx!.dieRoom)) {
    const d = Math.hypot(cx!.dieP.x - p.ponto.x, cx!.dieP.z - p.ponto.z);
    if (d <= (p.raio ?? RAIO) && Math.abs(cx!.dieP.y - cx!.R - p.ponto.y) < 0.5 && d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
// o dado está parado (ou deslizando) numa parada: o recolher automático não o leva
export const entaoSegura = () => !!vivos[0] && cx?.dieState === 'rest';

// ── O EMPURRÃO ── a parada em que a mira está agora (para o aviso «Empurrar»), ou null
export const entaoMira = () => mira;
const rc = new THREE.Raycaster();
const olho = new THREE.Vector3();
const dir = new THREE.Vector3();
const alvo = new THREE.Vector3();
// (a altura e o lado: por trás das barras de uma grade basta um dos pontos aparecer)
const PONTOS: [number, number][] = [[0.12, 0], [0.12, 0.17], [0.12, -0.17], [0.35, 0], [0.35, 0.17], [0.35, -0.17]];
const ladoV = new THREE.Vector3();
function vista(p: Parada, ri: number): boolean {
  const own = p.corpo?.() ?? [];
  cx!.toW(ri, alvo.copy(p.ponto));
  ladoV.set(-(alvo.z - olho.z), 0, alvo.x - olho.x).normalize();
  for (const [h, w] of PONTOS) {
    cx!.toW(ri, alvo.copy(p.ponto).setY(p.ponto.y + h)).addScaledVector(ladoV, w);
    dir.subVectors(alvo, olho);
    const d = dir.length();
    rc.set(olho, dir.divideScalar(d));
    rc.far = d - 0.06;
    const tapa = rc.intersectObjects(cx!.nearSurfaces(), false).some((x) => {
      if (x.object.userData.noCollide) return false;
      for (let q: THREE.Object3D | null = x.object; q; q = q.parent) if (own.includes(q)) return false;
      return true;
    });
    if (!tapa) return true;
  }
  return false;
}
const pronto = () => !!cx && cx.hasDie && cx.dieState === 'rest' && !desliza && !!vivos[0] && cx.thrownFace === ENTAO_FACE && cx.face === ENTAO_FACE && cx.dieRoom === cx.curRoom && vivos[0].ids.length < MAX_RASTRO;
const look = new THREE.Vector3();
function procuraMira() {
  if (!pronto()) return null;
  const v = vivos[0]!;
  const aqui = v.ids[v.ids.length - 1];
  olho.copy(cx!.camera.position);
  cx!.camera.getWorldDirection(look);
  const c: { p: Parada; a: number }[] = [];
  for (const p of paradasDe(v.room)) {
    if (p.id === aqui) continue;
    cx!.toW(v.room, alvo.copy(p.ponto).setY(p.ponto.y + 0.12));
    dir.subVectors(alvo, olho);
    const d = dir.length();
    if (d > ALCANCE || d < 0.3) continue;
    const a = Math.acos(Math.max(-1, Math.min(1, dir.dot(look) / d)));
    const cone = Math.max(cx!.coarse ? 0.13 : 0.075, Math.atan2(0.5, d));
    if (a <= cone) c.push({ p, a });
  }
  c.sort((x, y) => x.a - y.a);
  // (a própria ponta mais perto do meio da mira que a parada: quem olha para o dado quer recolhê-lo)
  const eu = acha(v.room, aqui);
  let aEu = Infinity;
  if (eu) {
    cx!.toW(v.room, alvo.copy(eu.ponto).setY(eu.ponto.y + cx!.R));
    dir.subVectors(alvo, olho);
    aEu = Math.acos(Math.max(-1, Math.min(1, dir.dot(look) / dir.length())));
  }
  for (const { p, a } of c) {
    if (aEu < a) return null;
    if (vista(p, v.room)) return p.id;
  }
  return null;
}

// empurra o dado para a parada `id` (sem ela, a da mira). false = não havia o que empurrar (vale o recolher)
export function entaoEmpurra(id: string | null = mira): boolean {
  if (!pronto() || id === null) return false;
  const v = vivos[0]!;
  const ri = v.room;
  const room = cx!.rooms[ri];
  const de = v.ids[v.ids.length - 1];
  const ps = paradasDe(ri).map((p) => ({ id: p.id, tipo: p.tipo, x: p.ponto.x, y: p.ponto.y, z: p.ponto.z }));
  const caixas = room.boxes.map((b): [number, number, number, number, number, number] => [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]);
  const sulco = room.calha?.(de, id) ?? null;
  const r = sulco ? { id, m: sulco.m } : empurrao(ps, room.polido ?? [], caixas, de, id, cx!.R);
  if (!r) {
    treme = 0.3;
    cx!.sfx.entao?.('nao', pan(ri, cx!.dieP));
    return true;
  }
  const a = acha(ri, de)!.ponto;
  const b = acha(ri, r.id)!.ponto;
  desliza = { a: a.clone(), b: b.clone(), id: r.id, m: r.m, feito: 0, pts: sulco?.pts };
  mira = null;
  // a fita já tem o trecho novo; ela aparece até onde o dado chegou
  const c = caminho(ri, [...v.ids, r.id], [...v.ds, r.m]);
  talha(fitas[0], ri, c.pts, c.ds);
  fitas[0].u.uAte.value = total(v);
  naCalha = 0;
  cx!.sfx.entao?.('sai', pan(ri, cx!.dieP));
  return true;
}

// ── A CADEIA ──
const soma = (ri: number) => disparos.set(ri, (disparos.get(ri) ?? 0) + 1);
function nasce(ri: number, id: string, t: number, som = true) {
  if (calada(ri, id)) return;
  const rs = todos().map((v) => (v && v.room === ri ? v : null));
  const novos = semCortados(acontece(rs, id, t), cortado);
  if (!novos.length) return;
  if (pulsos.length + novos.length > 200) return; // (uma trava: nenhuma sala chega perto)
  pulsos.push(...novos);
  // (só a peça que aconteceu por outra causa soa aqui: a que a luz disparou já soou ao ser tocada, em `corre`)
  const p = som ? acha(ri, id) : undefined;
  if (p) soa('parte', ri, p.ponto, novos[0].r);
}
// uma peça de instante aconteceu por outra causa (o pé na placa, a mão no sino)
export function entaoAconteceu(ri: number, id: string) {
  if (!cx || mudo === id) return;
  nasce(ri, id, T);
}
function corre() {
  for (let guarda = 0; guarda < 400; guarda++) {
    // o próximo a chegar; empate no mesmo instante: o rastro do dado antes do do eco, e do começo para a ponta
    let q = -1;
    for (let i = 0; i < pulsos.length; i++) {
      const p = pulsos[i];
      if (p.t > T) continue;
      const m = q < 0 ? null : pulsos[q];
      if (!m || p.t < m.t - 1e-9 || (Math.abs(p.t - m.t) <= 1e-9 && (p.r < m.r || (p.r === m.r && p.k < m.k)))) q = i;
    }
    if (q < 0) return;
    const [p] = pulsos.splice(q, 1);
    const v = rastro(p.r);
    if (!v) continue;
    const id = v.ids[p.k + 1];
    if (calada(v.room, id)) continue;
    const pa = acha(v.room, id);
    if (!pa) continue;
    // (dois pulsos que chegam à mesma peça no mesmo instante são um só: ela acontece uma vez; sem isto, um rastro que volta sobre si dobrava a cada volta)
    pulsos = pulsos.filter((o) => !mesmaChegada(o, p, todos()));
    const ch = chega(pa.tipo, pa.ativa?.() ?? false);
    if (ch === 'para') continue;
    if (pa.tipo !== 'marco') {
      soma(v.room);
      soa('chega', v.room, pa.ponto, p.r);
      mudo = id;
      pa.disparar?.();
      mudo = null;
    } else soa('passa', v.room, pa.ponto, p.r);
    if (ch === 'baque') nasce(v.room, id, p.t, false);
    else if (pa.ativa?.()) {
      // (ligou na hora: aconteceu no instante exato da chegada; se ela demora a ligar, a vigia de baixo vê a borda)
      antes.get(v.room)?.set(id, true);
      nasce(v.room, id, p.t, false);
    }
  }
}
// a vigia: a borda de desligada para ligada, nas salas com um rastro vivo (a sala que passa a ser vigiada começa pelo que ela é agora)
function vigia() {
  const salas = new Set<number>();
  for (const v of todos()) if (v) salas.add(v.room);
  for (const ri of [...antes.keys()]) if (!salas.has(ri)) antes.delete(ri);
  for (const ri of salas) {
    let m = antes.get(ri);
    const nova = !m;
    if (!m) antes.set(ri, (m = new Map()));
    for (const p of paradasDe(ri)) {
      if (!p.ativa) continue;
      const on = p.ativa();
      if (!nova && on && m.get(p.id) === false) nasce(ri, p.id, T);
      m.set(p.id, on);
    }
  }
}

// (docs/cap5/som.md) o fio da luz correndo: um só para todos os pulsos desta sala, do lado em que eles estão (no meio, se são dois, um de cada lado)
const PL = new THREE.Vector3();
let luzOn = false;
function luzSoa() {
  let n = 0;
  let lado = 0;
  for (const p of pulsos) {
    const v = rastro(p.r);
    if (!v || v.room !== cx!.curRoom) continue;
    const [a, b] = [acha(v.room, v.ids[p.k]), acha(v.room, v.ids[p.k + 1])];
    if (!a || !b) continue;
    PL.lerpVectors(a.ponto, b.ponto, Math.min(1, ((T - p.t0) * VEL) / (v.ds[p.k] || 1)));
    lado += pan(v.room, PL);
    n++;
  }
  if (n || luzOn) cx!.sfx.entaoLuz?.(n ? 1 : 0, n ? lado / n : 0);
  luzOn = n > 0;
}

// ── O QUADRO ── (o laço, depois da física do dado)
export function entaoTick(dt: number) {
  if (!cx) return;
  T += dt * (cx.rooms[cx.curRoom]?.pressaDaLuz?.() ?? 1); // (só a s9 do capítulo 5 tem pressa: o relógio que embala)
  const aqui = cx.dieState === 'rest' && cx.hasDie && cx.thrownFace === ENTAO_FACE;
  if (vivos[0] && (!aqui || vivos[0].room !== cx.dieRoom)) apaga(0);
  if (aqui && !vivos[0]) {
    const p = perto();
    if (p) {
      vivos[0] = { room: cx.dieRoom, ids: [p.id], ds: [] };
      cx.dieP.set(p.ponto.x, p.ponto.y + cx.R, p.ponto.z);
      cx.sfx.entao?.('pousa', pan(cx.dieRoom, p.ponto));
    }
  }
  const v = vivos[0];
  if (v && desliza) {
    desliza.feito = Math.min(desliza.m, desliza.feito + VEL * dt);
    const u = desliza.feito / desliza.m;
    if (desliza.pts) naLinha(desliza.pts, u, cx.dieP);
    else cx.dieP.lerpVectors(desliza.a, desliza.b, u);
    cx.dieP.y += cx.R;
    fitas[0].u.uAte.value = total(v) + desliza.feito;
    if (u >= 1) {
      v.ids.push(desliza.id);
      v.ds.push(desliza.m);
      const emCalha = !!desliza.pts;
      desliza = null;
      redesenha(0);
      cx.sfx.entaoCorre?.(0, pan(v.room, cx.dieP));
      cx.sfx.entao?.(emCalha ? 'plataforma' : 'para', pan(v.room, cx.dieP));
    } else if (dt > 0) {
      const lado = pan(v.room, cx.dieP);
      const k = desliza.pts ? ladeira(desliza.pts, u) : 0;
      if (!k !== !naCalha) cx.sfx.entao?.('labio', lado); // (a borda entre o tampo e a calha)
      naCalha = k;
      if (k) cx.sfx.entaoCalha?.(k > 0, lado);
      cx.sfx.entaoCorre?.(k ? 0 : 1, lado);
    }
  } else if (v && treme > 0) {
    treme = Math.max(0, treme - dt);
    const p = acha(v.room, v.ids[v.ids.length - 1]);
    if (p) cx.dieP.x = p.ponto.x + (treme > 0 ? Math.sin(treme * 70) * 0.025 : 0);
  }
  daCasa();
  pulsos = semCortados(pulsos, cortado);
  vigia();
  corre();
  if (dt > 0) luzSoa();
  // o que se vê
  if ((miraT -= dt) <= 0) {
    miraT = 0.05;
    mira = procuraMira();
  }
  for (let i = 0; i < 2 + (casa?.vs.length ?? 0); i++) {
    const w = rastro(i);
    const u = (i < 2 ? fitas[i] : casa!.fitas[i - 2]).u;
    const ps = u.uP.value as number[];
    ps.fill(-99);
    if (!w) continue;
    if (riscavel(w.room)) {
      const c = [-9, -9, -9, -9];
      let m = 0;
      for (let k = 0, s = 0; k < w.ds.length; s += w.ds[k++])
        if (m < 4 && cortado(i, k)) {
          c[m++] = s + 0.2;
          c[m++] = s + w.ds[k] - 0.2;
        }
      (u.uCorte.value as THREE.Vector4).fromArray(c);
    }
    let n = 0;
    for (const p of pulsos) {
      if (p.r !== i || n >= PULSOS_FITA) continue;
      let s = 0;
      for (let k = 0; k < p.k; k++) s += w.ds[k];
      ps[n++] = s + (T - p.t0) * VEL;
    }
  }
  for (const f of fitas) {
    if (f.some < 0 || !f.m.visible) continue;
    const u = (T - f.some) / 0.7;
    f.u.uSome.value = Math.min(1, u);
    if (u >= 1) f.m.visible = false;
  }
  if (anelA && anelB) {
    const p0 = v && acha(v.room, v.ids[0]);
    anelA.visible = !!p0;
    if (p0) cx.toW(v!.room, anelA.position.copy(p0.ponto)).y += 0.014;
    const pm = mira !== null && v ? acha(v.room, mira) : undefined;
    anelB.visible = !!pm;
    if (pm) {
      cx.toW(v!.room, anelB.position.copy(pm.ponto)).y += 0.016;
      anelB.scale.setScalar(1.15 + 0.08 * Math.sin(fxClock.value * 5));
    }
  }
}

// a cadeia, vista da sala `idx` (ctx.entao)
export const entaoEm = (idx: number) => ({
  rastro: vivos[0]?.room === idx ? vivos[0].ids : null,
  rastroEco: vivos[1]?.room === idx ? vivos[1].ids : null,
  disparos: disparos.get(idx) ?? 0,
  luzes: pulsos.reduce((n, p) => n + (rastro(p.r)?.room === idx ? 1 : 0), 0),
});

// (testes: __mdd.entao())
export function entaoDebug() {
  return {
    T: +T.toFixed(3),
    dado: vivos[0] && { sala: vivos[0].room, ids: [...vivos[0].ids], ds: vivos[0].ds.map((d) => +d.toFixed(3)) },
    eco: vivos[1] && { sala: vivos[1].room, ids: [...vivos[1].ids], ds: vivos[1].ds.map((d) => +d.toFixed(3)) },
    casa: casa && casa.vs.map((v) => ({ ids: [...v.ids], ds: v.ds.map((d) => +d.toFixed(3)) })),
    pulsos: pulsos.map((p) => ({ ...p })),
    deslizando: desliza && { id: desliza.id, feito: +desliza.feito.toFixed(2) },
    mira,
    disparos: cx ? (disparos.get(cx.curRoom) ?? 0) : 0,
    paradas: cx ? Object.fromEntries(paradasDe(cx.curRoom).map((p) => [p.id, { tipo: p.tipo, ligada: p.ativa?.() ?? null }])) : {},
  };
}
