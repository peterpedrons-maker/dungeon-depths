// O ATRAVESSAR (a face 6, glifo NÃO; docs/REGRAS_FACES.md §4; a regra num lugar só, sem Three.js: ../naoRegra.js, que tools/verify_nao.mjs confere).
// O motor genérico, para todas as salas feitas para ela (`Room.nao` e `Room.riscaveis`):
//  1. CRAVAR: o dado da face NÃO, arremessado ou posto, entra até o meio na 1ª coisa riscável que toca e fica (não volta sozinho). Enquanto está
//     ali, a coisa NÃO É: a sala faz o que isso quer dizer (`Riscavel.riscar(true)`). No CONFIRMADO ele quica, com uma faísca; na rocha, quica.
//  2. O ECO: recolhido com o DE NOVO na mão, o eco segura a riscada (lembra O QUE riscava). Um dado, uma riscada; com o eco, duas.
//  3. VOLTAR: sem o dado e sem o eco, a coisa volta a ser; se há alguém (ou uma coisa da sala, `ocupado`) dentro dela, espera, e volta quando fica livre.
//  4. NEGAR O ECO: o eco é riscável em toda sala destas: riscado, ele não faz (nem o que segurava uma riscada), sem se desfazer.
//  5. A recusa, o recomeçar e a saída da sala levam tudo. Nada disto é salvo (como o dado e o eco); o que a riscada DERRUBOU é da sala.
// O desenho do risco: ../naoArte.ts; o da coisa que não é: a sala (rooms/c6arte.ts), ou, sem isso, um contorno de pontos (NAO_COR). Os sons (`sfx.nao`): docs/cap6/som.md.
import * as THREE from 'three';
import { pessoaDentro, primeira, segue, type Caixa6, type EstadoNao } from '../naoRegra';
import { makeRisco, type Risco } from '../naoArte';
import { ecoBruto } from './eco';
import { entaoCortes } from './entao'; // (os trechos dos rastros do ENTÃO)
import type { makePuffs } from '../puffs';
import type { Sfx } from '../audio';
import type { NaoSom } from '../audioCap6';
import type { Box, DieState, Riscavel, Room } from '../types';

export const NAO_FACE = 6;
export const NAO_COR = { contorno: '#aeb6be' };
const ECO_ID = '_eco'; // (o eco, riscável em toda sala com `nao`)
const VAZIO = '_vazio'; // (o eco do NÃO que ficou riscando o eco velho, que se desfez: não risca nada)
const GENTE = { r: 0.3, h: 1.75 };

export interface NaoInit {
  readonly scene: THREE.Scene;
  readonly rooms: Room[];
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly dieRoom: number;
  dieState: DieState;
  readonly dieP: THREE.Vector3;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  readonly restQ: THREE.Quaternion;
  readonly worldDie: THREE.Object3D;
  restReturn: number;
  readonly thrownFace: number;
  readonly curRoom: number;
  readonly pos: THREE.Vector3;
  readonly feetY: number;
  readonly R: number;
  readonly puffs: ReturnType<typeof makePuffs>;
  readonly sfx: Sfx;
  readonly panOf: (wx: number, wz: number) => number;
}
interface Risca {
  room: number;
  id: string;
}

let cx: NaoInit | null = null;
let dado: Risca | null = null;
let eco: Risca | null = null;
const estados = new Map<number, Map<string, EstadoNao>>(); // sala → id → só o que não é `e`
let faisca = 0; // (s até a próxima faísca)
let conta = { crava: 0, quica: 0 }; // (testes)

const arr = (b: Box): Caixa6 => [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
// as coisas da sala, com o eco no fim
function coisas(ri: number): Riscavel[] {
  const r = cx?.rooms[ri];
  if (!r?.nao || !r.riscaveis) return [];
  const e = ecoBruto(ri);
  const out = r.riscaveis().filter((c) => c.ativo?.() ?? true);
  if (r.entao) out.push(...entaoCortes(ri));
  if (e) out.push({ id: ECO_ID, caixa: { min: e.pos.clone().addScalar(-0.24), max: e.pos.clone().addScalar(0.24) }, alvo: e.pos, riscar: () => {} });
  return out;
}
export const naoAlvos = (ri: number): Riscavel[] => coisas(ri).filter((c) => c.alvo && !riscado(ri, c.id));
// este ponto (do mundo) está numa coisa riscável da sala `ri`? (o posicionar do NÃO num corredor vestido pela sala: a ponte do capítulo 3)
export const naoTocado = (ri: number, p: THREE.Vector3) => coisas(ri).some((c) => c.id !== ECO_ID && cx!.toL(ri, p, C).clamp(c.caixa.min, c.caixa.max).distanceTo(cx!.toL(ri, p, B)) < 0.12);
const riscado = (ri: number, id: string) => (estados.get(ri)?.get(id) ?? 'e') !== 'e';

// ── O DESENHO: por riscada (o dado, o eco), um risco de luz que corta a coisa; por coisa que não é, o contorno de pontos do que ela era ──
const riscos: Risco[] = [];
const contornos = new Map<string, THREE.LineSegments>();
let contM: THREE.LineDashedMaterial | null = null;
const solta = (m: THREE.Object3D) => {
  m.userData.noPlan = true;
  m.userData.noCollide = true;
  return m;
};

export function initNao(o: NaoInit) {
  cx = o;
  dado = eco = null;
  estados.clear();
  contornos.clear();
  conta = { crava: 0, quica: 0 };
  contM = new THREE.LineDashedMaterial({ color: NAO_COR.contorno, dashSize: 0.05, gapSize: 0.13, fog: true });
  riscos.length = 0;
  for (let i = 0; i < 2; i++) {
    const r = makeRisco(i === 1);
    solta(r.mesh);
    riscos.push(r);
    o.scene.add(r.mesh);
  }
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__nao = naoDebug;
}
const A = new THREE.Vector3();
const B = new THREE.Vector3();
const C = new THREE.Vector3();
// o risco: na maior medida deitada da coisa, à altura do dado, de lado a lado (no máximo 3 m para cada lado dele) e um dedo para fora das duas faces
function poeRisco(i: number, ri: number, c: Riscavel | undefined, p: THREE.Vector3) {
  if (!c) return riscos[i].poe(null);
  const { min, max } = c.caixa;
  const emX = max.x - min.x >= max.z - min.z;
  A.set(emX ? Math.max(min.x, p.x - 3) : min.x - 0.03, p.y - 0.02, emX ? min.z - 0.03 : Math.max(min.z, p.z - 3));
  B.set(emX ? Math.min(max.x, p.x + 3) : max.x + 0.03, p.y + 0.02, emX ? max.z + 0.03 : Math.min(max.z, p.z + 3));
  // (os giros das salas são de 90°: a caixa do mundo é a caixa dos dois cantos)
  cx!.toW(ri, A);
  cx!.toW(ri, B);
  riscos[i].poe(`${ri}:${c.id}`, A, B, cx!.toW(ri, p, C));
}
function poeContorno(ri: number, c: Riscavel, on: boolean) {
  const k = `${ri}:${c.id}`;
  let l = contornos.get(k);
  if (!on || !c.solido?.length || c.semPontos) {
    if (l) l.visible = false;
    return;
  }
  if (!l) {
    const pts: number[] = [];
    for (const s of c.solido) {
      const q = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => cx!.toW(ri, new THREE.Vector3(n & 1 ? s.max.x : s.min.x, n & 2 ? s.max.y : s.min.y, n & 4 ? s.max.z : s.min.z)));
      for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) pts.push(...q[a].toArray(), ...q[b].toArray());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    l = new THREE.LineSegments(g, contM!);
    l.computeLineDistances();
    solta(l);
    contornos.set(k, l);
    cx!.scene.add(l);
  }
  l.visible = true;
}

// (docs/cap6/som.md) o som de um ponto da sala `ri`: de que lado, e mais baixo longe
const SV = new THREE.Vector3();
function soa(ev: NaoSom, ri: number, p: THREE.Vector3, corpo = true) {
  if (ri !== cx!.curRoom) return;
  cx!.toW(ri, p, SV);
  cx!.sfx.nao(ev, cx!.panOf(SV.x, SV.z), Math.max(0.4, 1 - SV.distanceTo(cx!.pos) / 26), corpo);
}
// ── O VOO (o laço, a cada passo da face 6, ANTES do passo da física) ── devolve true = o dado se cravou (o voo acabou)
export function naoVoo(dt: number): boolean {
  if (!cx || cx.thrownFace !== NAO_FACE || cx.dieState !== 'flying') return false;
  const ri = cx.dieRoom;
  const room = cx.rooms[ri];
  if (!room?.nao) return false;
  cx.sfx.naoVoa();
  const a = cx.dieP;
  const b = A.copy(a).addScaledVector(cx.dieV, dt);
  const cs = coisas(ri).filter((c) => !riscado(ri, c.id));
  const t = primeira(cs.map((c) => ({ id: c.id, caixa: arr(c.caixa), confirmado: c.confirmado })), room.boxes.map(arr), a.toArray(), b.toArray(), cx.R);
  if (!t) return false;
  const c = cs.find((x) => x.id === t.id)!;
  if (t.como === 'quica') {
    if (faisca <= 0) {
      faisca = 0.25;
      conta.quica++;
      c.quicou?.();
      soa('conf', ri, a);
      cx.toW(ri, B.copy(a));
      for (let i = 0; i < 5; i++) cx.puffs.ember(B, cx.dieV);
    }
    return false; // (o corpo dela é sólido: quem quica é a física)
  }
  // até o meio dele dentro da coisa: o centro do dado no ponto da coisa mais perto de onde tocou
  a.lerp(b, t.u).clamp(c.caixa.min, c.caixa.max);
  cx.dieV.set(0, 0, 0);
  cx.dieW.set(0, 0, 0);
  cx.restQ.copy(cx.worldDie.quaternion); // (fica como chegou)
  cx.restReturn = 0;
  cx.dieState = 'rest';
  dado = { room: ri, id: t.id };
  conta.crava++;
  soa('crava', ri, a);
  return true;
}
// (docs/cap6/som.md) o dado está sendo recolhido de uma coisa riscada (ou acabou de deixá-la com o eco): o assobio dele fica baixo, e se ouve a coisa voltar
let largou = false;
export function naoLarga() {
  const r = largou || (!!dado && dado.id !== VAZIO);
  largou = false;
  return r;
}
export const naoSegura = () => !!dado; // (o dado cravado não volta sozinho para a mão)

// ── O ECO (eco.ts) ──
export function naoEcoSumiu() {
  if (dado?.id === ECO_ID) dado.id = VAZIO; // (o que o dado riscava se desfez)
  eco = null;
}
export function naoEcoNasce() {
  if (!dado) return;
  eco = dado;
  dado = null;
  largou = eco.id !== VAZIO;
  if (eco.id !== VAZIO) soa('eco', eco.room, cx!.dieP);
}
export const naoNega = (ri: number) => dado?.id === ECO_ID && dado.room === ri; // (o eco riscado não faz)

const agora = (ri: number, id: string) => (dado?.room === ri && dado.id === id) || (eco?.room === ri && eco.id === id && !naoNega(ri));

// ── O QUE É E O QUE NÃO É (o laço, uma vez por quadro, antes das salas) ──
export function naoTick(dt: number) {
  if (!cx) return;
  faisca = Math.max(0, faisca - dt);
  if (dado && cx.dieState !== 'rest') dado = null; // (recolhido, ou a sala o levou)
  const vivas = new Set<number>(estados.keys());
  if (dado) vivas.add(dado.room);
  if (eco) vivas.add(eco.room);
  for (const ri of vivas) atualiza(ri);
  poeRisco(0, dado?.room ?? 0, dado ? coisas(dado.room).find((c) => c.id === dado!.id) : undefined, cx.dieP);
  const e = eco && ecoBruto(eco.room);
  poeRisco(1, eco?.room ?? 0, e && !naoNega(eco!.room) ? coisas(eco!.room).find((c) => c.id === eco!.id) : undefined, e ? e.pos : cx.dieP);
}
function atualiza(ri: number) {
  const m = estados.get(ri) ?? new Map<string, EstadoNao>();
  estados.set(ri, m);
  for (const c of coisas(ri)) {
    if (c.id === ECO_ID) continue;
    const antes = m.get(c.id) ?? 'e';
    const r = agora(ri, c.id);
    if (antes === 'e' && !r) continue;
    const dep = segue(antes, r, !r && dentro(ri, c));
    if (dep === antes) continue;
    if (dep === 'e') m.delete(c.id);
    else m.set(c.id, dep);
    if ((antes === 'e') !== (dep === 'e')) c.riscar(dep !== 'e', dep !== 'e' ? (dado?.room === ri && dado.id === c.id ? cx!.dieP : ecoBruto(ri)?.pos) : undefined);
    c.espera?.(dep === 'espera');
    poeContorno(ri, c, dep !== 'e');
    if (dep !== 'nao' || antes === 'e') soa(dep === 'e' ? (c.pedaco ? 'voltaPedaco' : c.fina ? 'voltaFina' : 'volta') : dep !== 'nao' ? 'espera' : c.pedaco ? 'somePedaco' : c.fina ? 'someFina' : 'some', ri, c.caixa.min.clone().lerp(c.caixa.max, 0.5), !!c.solido?.length);
  }
  if (!m.size) estados.delete(ri);
}
function dentro(ri: number, c: Riscavel) {
  if (!c.solido?.length) return false;
  if (c.ocupado?.()) return true;
  cx!.toL(ri, A.copy(cx!.pos).setY(cx!.feetY));
  return pessoaDentro(c.solido.map(arr), A.toArray(), GENTE.r, GENTE.h);
}

// (um jogo carregado) a coisa volta a esperar, sem dado nenhum: o que caiu dentro dela ainda está lá
export function naoEspera(ri: number, id: string) {
  const c = cx?.rooms[ri]?.riscaveis?.().find((x) => x.id === id);
  if (!c || riscado(ri, id)) return;
  const m = estados.get(ri) ?? new Map<string, EstadoNao>();
  estados.set(ri, m.set(id, 'espera'));
  c.riscar(true);
  c.espera?.(true);
  poeContorno(ri, c, true);
}

// a sala `idx` recomeçou (a recusa, o recomeçar): nada mais está riscado nela, e tudo volta já. Sem `idx`, todas
export function naoLimpar(idx?: number) {
  if (dado && (idx === undefined || dado.room === idx)) dado = null;
  if (eco && (idx === undefined || eco.room === idx)) eco = null;
  for (const ri of [...estados.keys()]) {
    if (idx !== undefined && ri !== idx) continue;
    const m = estados.get(ri)!;
    for (const c of cx?.rooms[ri]?.riscaveis?.() ?? [])
      if (m.has(c.id)) {
        c.riscar(false);
        poeContorno(ri, c, false);
      }
    estados.delete(ri);
  }
}

// a riscada, vista da sala `idx` (ctx.nao)
export const naoEm = (idx: number) => ({
  dado: dado?.room === idx && dado.id !== VAZIO ? dado.id : null,
  eco: eco?.room === idx && eco.id !== VAZIO ? eco.id : null,
  riscada: (id: string) => agora(idx, id), // (o dado ou o eco está nela agora)
  naoE: (id: string) => riscado(idx, id), // (e não é, riscada ou esperando para voltar)
});
export const naoDebug = () => ({ dado: dado && { ...dado }, eco: eco && { ...eco }, estados: [...estados].map(([ri, m]) => ({ sala: ri, coisas: Object.fromEntries(m) })), ...conta });
