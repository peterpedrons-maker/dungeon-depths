// A TROCA (a face 4, glifo EM VEZ DE; docs/REGRAS_FACES.md §2; a especificação do motor: docs/cap4/puzzles.md §M; o modelo de referência:
// tools/troca_modelo.mjs; a regra do toque num lugar só: ../trocaRegra.js, que o tools/verify_troca.mjs confere contra o modelo). O motor genérico,
// para todas as salas feitas para ela (`Room.troca`):
//  1. O GESTO é o de sempre (arremessar ou posicionar, com a face EM VEZ DE em cima); nenhum botão novo. A cada passo da física do voo, o dado é
//     testado contra as CASAS ativas da sala dele (`Room.casas`: em esfera ou em caixa); a PRIMEIRA em que ele entra recebe o toque (no mesmo
//     passo, a de centro mais perto). O posicionar numa casa é o mesmo caminho: o dado chega nela e, no 1º passo, toca. Um toque por arremesso.
//  2. A REGRA DO TOQUE (trocaRegra.js): `nunca` quica; presa (o jogador em cima ou dentro, o eco nela, o dado parado, a sala a segura) quica; sem
//     marca, MARCA (o ✕ de luz aparece); a própria marcada, DESMARCA; outra, da mesma espécie e do mesmo colar, TROCA (a sala troca o estado JÁ,
//     `Room.trocar`; o ✕ some; o glifo EM VEZ DE do dado da mão acende); senão QUICA e a marca fica.
//  3. O DADO VOLTA SOZINHO para a mão depois do toque (marca, desmarca, troca) e, no quique, logo depois de bater e voltar um palmo. Esta face
//     não para em lugar nenhum e nunca deixa eco. Fora de casa, é um dado comum (quica, para, recolhe-se como sempre); a marca fica.
//  4. RECOLHER COM O DADO NA MÃO DESFAZ A MARCA (E, AGIR; sem dado lá fora e sem nada a usar na frente: `trocaAoRecolher`, chamado pelo
//     input.ts antes do recolher de sempre). Decisão do enigmista (§M.8, 1): sem ele, uma marca numa casa de outro colar que não se alcança mais
//     travaria todas as trocas do lugar.
//  5. A MARCA DURA até a troca, até ser desfeita, até a recusa ou o recomeçar da sala (`trocaLimpar`, `ctx.troca.limpar`) ou até o jogador SAIR
//     DA SALA (o `curRoom` deixa de ser a sala da marca). Não acaba com o tempo, andando, caindo (a volta à entrada da mesma sala), mudando de
//     face ou arremessando outra face. Uma marca por vez no mundo. Não é salva. A casa marcada que deixa de ser casa (`ativa()` falsa) a perde.
//  6. NO ESCURO da Casa (a recusa, o escuro pedido) nenhum toque acontece: o dado é um dado comum.
// O desenho (o ✕ em dois tons do verde-cobre do capítulo, a troca que se desfaz e se refaz, o quique) é um esboço legível: o fino é do
// cenógrafo; os sons são de `sfx.troca` (o gesto, sempre o mesmo) e do que a sala diz que chegou (`som` do `trocar`; docs/cap4/som.md).
import * as THREE from 'three';
import { fxClock } from '../fx';
import { regraToque, type CasaRegra, type ToqueR } from '../trocaRegra';
import { ecoEm } from './eco';
import type { Casa, DieState, Room } from '../types';

export const TROCA_FACE = 4;
// as cores do ✕ (o verde-cobre do capítulo 4, PALETTE_CAP4: o traço claro por dentro, o escuro por fora; dois tons, para não depender só da cor:
// docs/cap4/puzzles.md §M.4). Uma constante só: o cenógrafo troca aqui
export const TROCA_COR = { claro: '#a6f0d6', meio: '#4fb89c', escuro: '#17443e' };

export interface TrocaInit {
  readonly scene: THREE.Scene;
  readonly rooms: Room[];
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly hasDie: boolean;
  readonly dieState: DieState;
  readonly dieRoom: number;
  readonly dieP: THREE.Vector3;
  readonly dieV: THREE.Vector3;
  readonly thrownFace: number;
  readonly dieThrown: boolean; // false = posicionado
  readonly curRoom: number;
  readonly pos: THREE.Vector3; // os olhos do jogador (mundo)
  readonly feetY: number; // os pés (mundo)
  readonly R: number;
  readonly darkK: number;
  readonly darkHold: number;
  readonly darkQ: unknown;
  readonly recall: () => void;
  readonly flashFace: (n: number) => void;
  readonly sfx: { troca?(ev: 'marca' | 'desfaz' | 'troca' | 'quica', pa?: number, pb?: number, fundo?: boolean): void; play?(name: 'cap4', v?: number, key?: string, pan?: number): void };
  readonly panOf: (wx: number, wz: number) => number;
  readonly nearSurfaces: () => THREE.Object3D[]; // (o ✕ só aparece se a face da casa está à vista: o raio do olho até ela)
}

let cx: TrocaInit | null = null;
let marca: { room: number; id: string } | null = null;
const conta = new Map<number, { n: number; ultima: { a: string; b: string; t: number } | null }>();
let gasto = false; // o arremesso (ou o posicionar) de agora já tocou uma casa: o próximo toque só depois de o dado voltar à mão
// (o toque é da casa em que o dado ENTRA: as casas em que ele já nasce dentro, saindo da mão perto de um berço, não contam até ele sair delas;
// no posicionar, o dado é posto no meio da casa e ela conta)
let nasceu: Set<string> | null = null;
// (a auto-mira, §M.6 caso 9) o arremesso com a mira grudada numa casa vai PARA ela: as outras casas do caminho (o buraco da passarela antes do outro)
// não contam; se ele não chega nela, é um dado comum
let fixa: string | null = null;
let volta = 0; // (o quique) segundos até o dado voltar sozinho
let feitas = 0; // (testes) quantas trocas desde o começo

// ── o desenho: o ✕ (um sprite que olha para o jogador, sobre a face da casa do lado dele) e o anel da troca ──
function xTex() {
  const S = 32;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const traco = (w: number, cor: string) => {
    g.fillStyle = cor;
    for (let i = 4; i < S - 4; i++) {
      g.fillRect(i - w / 2, i - w / 2, w, w);
      g.fillRect(S - 1 - i - w / 2, i - w / 2, w, w);
    }
  };
  traco(7, TROCA_COR.escuro);
  traco(4, TROCA_COR.meio);
  traco(2, TROCA_COR.claro);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function anelTex() {
  const S = 32;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const d = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2);
      if (d > 0.72 && d < 0.95) {
        g.fillStyle = d > 0.84 ? TROCA_COR.meio : TROCA_COR.claro;
        g.fillRect(x, y, 1, 1);
      } else if (d < 0.95 && (x + y) % 5 === 0) {
        g.fillStyle = TROCA_COR.meio;
        g.fillRect(x, y, 1, 1);
      }
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let xSpr: THREE.Sprite | null = null;
const aneis: { s: THREE.Sprite; t0: number; room: number; p: THREE.Vector3; r: number }[] = [];
const surgem: { o: THREE.Object3D; s: THREE.Vector3; t0: number }[] = [];
const TROCA_S = 0.5; // a troca à vista (s): o estado já mudou no quadro do toque; isto é só aparência

export function initTroca(o: TrocaInit) {
  cx = o;
  marca = null;
  conta.clear();
  gasto = false;
  // (o ✕ é desenhado por cima de tudo, mas só quando a face da casa do lado de quem olha está à vista: o raio do olho até ele, a cada quadro.
  // Assim ele não se corta na quina da pedra que o sprite atravessa, e não aparece através da rocha)
  const xm = new THREE.SpriteMaterial({ map: xTex(), transparent: true, alphaTest: 0.1, depthWrite: false, depthTest: false, fog: true });
  xSpr = new THREE.Sprite(xm);
  xSpr.visible = false;
  xSpr.renderOrder = 7;
  xSpr.userData.noPlan = true;
  xSpr.userData.noCollide = true;
  o.scene.add(xSpr);
  const am = new THREE.SpriteMaterial({ map: anelTex(), transparent: true, alphaTest: 0.1, depthWrite: false, fog: true });
  for (let k = 0; k < 4; k++) {
    const s = new THREE.Sprite(am.clone());
    s.visible = false;
    s.renderOrder = 7;
    s.userData.noPlan = true;
    s.userData.noCollide = true;
    o.scene.add(s);
    aneis.push({ s, t0: -99, room: 0, p: new THREE.Vector3(), r: 0.5 });
  }
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__troca = trocaDebug;
}

// ── a geometria do alvo ──
const tq = new THREE.Vector3();
// o tamanho do alvo (o meio-lado da caixa, ou o raio)
const meio = (c: Casa) => (c.caixa ? Math.max(c.caixa[3] - c.caixa[0], c.caixa[4] - c.caixa[1], c.caixa[5] - c.caixa[2]) / 2 : (c.raio ?? 0.45));
// o dado (esfera de raio R em `p`, local) está dentro do alvo? Devolve a distância do centro dele ao meio da casa, ou -1
function dentro(c: Casa, p: THREE.Vector3, R: number): number {
  if (c.caixa) {
    const [x0, y0, z0, x1, y1, z1] = c.caixa;
    tq.set(Math.max(x0, Math.min(x1, p.x)), Math.max(y0, Math.min(y1, p.y)), Math.max(z0, Math.min(z1, p.z)));
    return tq.distanceToSquared(p) <= R * R ? p.distanceTo(c.ponto) : -1;
  }
  const d = p.distanceTo(c.ponto);
  return d <= (c.raio ?? 0.45) + R ? d : -1;
}
// um ponto (local) dentro do alvo (o eco: o centro dele dentro da caixa ou da esfera)
function contem(c: Casa, p: THREE.Vector3): boolean {
  if (c.caixa) {
    const [x0, y0, z0, x1, y1, z1] = c.caixa;
    return p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p.z >= z0 && p.z <= z1;
  }
  return p.distanceTo(c.ponto) <= (c.raio ?? 0.45);
}

const escuro = () => !!cx && (cx.darkK > 0 || cx.darkHold > 0 || cx.darkQ !== null);
const casasDe = (ri: number): Casa[] => {
  const r = cx?.rooms[ri];
  return r?.troca && r.casas ? r.casas() : [];
};
// (a auto-mira, painel.ts) as casas da sala com a face 4 na mão: todas as que têm forma, inclusive as `nunca`
export const trocaAlvos = (ri: number): Casa[] => casasDe(ri).filter((c) => c.ativa?.() ?? true);

const pes = new THREE.Vector3();
// o que o motor sabe de cada casa agora (para a regra)
function retrato(ri: number): Record<string, CasaRegra> {
  const out: Record<string, CasaRegra> = {};
  if (!cx) return out;
  const room = cx.rooms[ri];
  const aqui = cx.curRoom === ri;
  if (aqui) cx.toL(ri, pes.set(cx.pos.x, cx.feetY, cx.pos.z));
  const eco = ecoEm(ri);
  const dadoParado = cx.dieState === 'rest' && cx.dieRoom === ri;
  for (const c of casasDe(ri)) {
    const presa = (aqui && !!c.sob?.(pes)) || (eco.here && contem(c, eco.pos)) || (dadoParado && contem(c, cx.dieP)) || !!room.segurada?.(c.id);
    out[c.id] = { especie: c.especie, colar: c.colar, familia: c.familia, nunca: c.nunca, presa, ativa: c.ativa?.() ?? true };
  }
  return out;
}

// de que lado do jogador está a casa (o som dela)
const ladoV = new THREE.Vector3();
function lado(ri: number, id: string) {
  const c = cx && casasDe(ri).find((x) => x.id === id);
  if (!cx || !c) return 0;
  cx.toW(ri, ladoV.copy(c.ponto));
  return cx.panOf(ladoV.x, ladoV.z);
}

// O TOQUE na casa `id` da sala `ri` (o voo, o posicionar; os testes, `__mdd.trocaToque`). Devolve o que aconteceu
export function trocaToque(ri: number, id: string): ToqueR {
  if (!cx) return 'quica';
  const room = cx.rooms[ri];
  if (!room?.troca) return 'quica';
  if (marca && marca.room !== ri) limpa(false); // (não atravessa salas)
  const res = regraToque(marca ? marca.id : null, id, retrato(ri));
  if (res.r === 'marca') {
    marca = { room: ri, id };
    cx.sfx.troca?.('marca', lado(ri, id));
  } else if (res.r === 'desmarca') {
    limpa(true);
  } else if (res.r === 'troca') {
    marca = null;
    if (xSpr) xSpr.visible = false;
    const vis = room.trocar?.(res.a!, res.b!);
    const c = conta.get(ri) ?? { n: 0, ultima: null };
    c.n++;
    c.ultima = { a: res.a!, b: res.b!, t: fxClock.value };
    conta.set(ri, c);
    feitas++;
    cx.flashFace(TROCA_FACE); // (o glifo EM VEZ DE do dado da mão acende: o ensino do glifo, como o DE NOVO quando o eco nasce)
    const [pa, pb] = [lado(ri, res.a!), lado(ri, res.b!)];
    cx.sfx.troca?.('troca', pa, pb, !!vis?.fundo);
    if (vis?.som?.[0]) cx.sfx.play?.('cap4', 1, vis.som[0], pa);
    if (vis?.som?.[1]) cx.sfx.play?.('cap4', 1, vis.som[1], pb);
    const casas = casasDe(ri);
    for (const id2 of [res.a!, res.b!]) {
      const cs = casas.find((x) => x.id === id2);
      if (cs) anel(ri, cs);
    }
    // a troca à vista: o que chegou em cada casa se refaz (a escala sai do quase nada; a lógica já mudou)
    for (const o of [...(vis?.a ?? []), ...(vis?.b ?? [])]) {
      const old = surgem.find((s) => s.o === o);
      const s = old ? old.s : o.scale.clone();
      if (old) old.t0 = fxClock.value;
      else surgem.push({ o, s, t0: fxClock.value });
      o.scale.copy(s).multiplyScalar(0.05);
    }
  } else cx.sfx.troca?.('quica', lado(ri, id));
  return res.r;
}

function anel(ri: number, c: Casa) {
  const a = aneis.reduce((p, q) => (q.t0 < p.t0 ? q : p));
  a.t0 = fxClock.value;
  a.room = ri;
  a.p.copy(c.ponto);
  a.r = Math.max(0.4, meio(c) * 1.4);
  a.s.visible = true;
}

function limpa(som: boolean) {
  if (!marca) return;
  marca = null;
  if (xSpr) xSpr.visible = false;
  if (som) cx?.sfx.troca?.('desfaz');
}

// (o laço, a cada passo da física do dado em voo com a face 4) o dado entrou numa casa? Toca, e devolve true (o dado já foi mandado de volta)
const nq = new THREE.Vector3();
export function trocaVoo(): boolean {
  if (!cx || gasto || cx.thrownFace !== TROCA_FACE || cx.dieState !== 'flying') return false;
  const ri = cx.dieRoom;
  if (!cx.rooms[ri]?.troca || escuro()) return false;
  let best: Casa | null = null;
  let bd = Infinity;
  const primeiro = nasceu === null;
  if (primeiro) nasceu = new Set();
  for (const c of casasDe(ri)) {
    if (c.ativa && !c.ativa()) continue;
    if (fixa !== null && c.id !== fixa) continue;
    const d = dentro(c, cx.dieP, cx.R);
    if (d < 0) {
      nasceu!.delete(c.id); // (saiu dela: daqui em diante, entrar nela é um toque)
      continue;
    }
    // (nasceu dentro dela, no arremesso: só conta se o dado vai PARA ela, a menos de ~35° do meio dela: quem arremessa na pedra que está na
    // frente dele a toca; quem passa rente a um berço arremessando para outro lado, não. Com a mira grudada nela, vai sempre para ela: a um braço
    // da pedra o dado já nasce encostado, e a colisão o devolvia antes deste teste)
    if (primeiro && cx.dieThrown && c.id !== fixa && cx.dieV.dot(nq.subVectors(c.ponto, cx.dieP)) < 0.82 * cx.dieV.length() * nq.length()) {
      nasceu!.add(c.id);
      continue;
    }
    if (nasceu!.has(c.id)) continue;
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  if (!best) return false;
  gasto = true;
  const r = trocaToque(ri, best.id);
  if (r === 'quica') {
    // O QUIQUE: o dado bate na casa e volta um palmo (o «não», sempre o mesmo, sem dizer por quê); depois, de volta à mão
    if (best.caixa) {
      const [x0, y0, z0, x1, y1, z1] = best.caixa;
      nq.set(cx.dieP.x - (x0 + x1) / 2, cx.dieP.y - (y0 + y1) / 2, cx.dieP.z - (z0 + z1) / 2);
    } else nq.subVectors(cx.dieP, best.ponto);
    if (nq.lengthSq() < 1e-6) nq.set(0, 1, 0);
    nq.normalize();
    const vn = cx.dieV.dot(nq);
    if (vn < 0) cx.dieV.addScaledVector(nq, -1.4 * vn);
    cx.dieV.multiplyScalar(0.45);
    cx.dieV.y = Math.max(cx.dieV.y, 1.2);
    volta = 0.35;
  } else cx.recall();
  return true;
}

// (die.ts, no arremesso da face 4) a mira está grudada num ponto `mag` (mundo; a auto-mira, painel.ts): o voo é para a casa desse ponto
const mw = new THREE.Vector3();
export function trocaMira(ri: number, mag: THREE.Vector3 | null) {
  fixa = null;
  if (!cx || !mag || !cx.rooms[ri]?.troca) return;
  for (const c of casasDe(ri)) if (cx.toW(ri, mw.copy(c.ponto)).distanceTo(mag) < 0.05) fixa = c.id;
}

// (die.ts, logo depois do `trocaMira`) O CAMINHO: com o voo `v` (local) saindo de `p0`, o dado entra na casa em que a mira grudou antes de bater em
// alguma coisa? (a mira é um raio fino; o dado tem 0,22 m: o arco baixo raspava na quina de uma coluna, na borda de um banco, na coisa do lado)
const cp = new THREE.Vector3();
// `folga` = quanto o dado tem de passar longe de tudo (m)
export function trocaLivre(ri: number, p0: THREE.Vector3, v: THREE.Vector3, g: number, folga: number): boolean {
  if (!cx || fixa === null) return true;
  const c = casasDe(ri).find((x) => x.id === fixa);
  if (!c) return true;
  const room = cx.rooms[ri];
  const r0 = cx.R * 0.96;
  const r2 = (k: number) => (r0 + folga * Math.min(1, k / 12)) ** 2; // (cresce nos primeiros passos: na mão ele pode já estar rente a uma pedra)
  // (só o que está no corredor do voo, visto de cima; as peças fora do jogo ficam guardadas lá embaixo)
  const m = meio(c) + 1;
  const [ax, bx, az, bz] = [Math.min(p0.x, c.ponto.x) - m, Math.max(p0.x, c.ponto.x) + m, Math.min(p0.z, c.ponto.z) - m, Math.max(p0.z, c.ponto.z) + m];
  const perto = room.boxes.filter((b) => b.max.y > -40 && b.max.x > ax && b.min.x < bx && b.max.z > az && b.min.z < bz);
  const dt = 1 / 120; // (o passo da física, frame.ts)
  cp.copy(p0);
  let vy = v.y;
  for (let k = 0; k < 400; k++) {
    vy -= g * dt;
    cp.x += v.x * dt;
    cp.y += vy * dt;
    cp.z += v.z * dt;
    if (dentro(c, cp, cx.R) >= 0) return true;
    if (cp.y < room.dieFloor(cp.x, cp.z) + cx.R * 0.9) return false;
    if (cp.x < ax || cp.x > bx || cp.z < az || cp.z > bz) return false; // (passou dela)
    for (const b of perto) if ((cp.x - Math.max(b.min.x, Math.min(b.max.x, cp.x))) ** 2 + (cp.y - Math.max(b.min.y, Math.min(b.max.y, cp.y))) ** 2 + (cp.z - Math.max(b.min.z, Math.min(b.max.z, cp.z))) ** 2 < r2(k)) return false;
  }
  return false;
}

// (die.ts) quando nenhum arco para o MEIO da casa passa: outros pontos da mesma casa (mais embaixo, mais em cima, a face do lado de quem arremessa).
// O meio de um tambor embaixo da viga fica atrás da quina dela; o pé dele, não
export function trocaPontos(ri: number, p0: THREE.Vector3): THREE.Vector3[] {
  const c = cx && fixa !== null ? casasDe(ri).find((x) => x.id === fixa) : undefined;
  if (!c?.caixa) return [];
  const [x0, y0, z0, x1, y1, z1] = c.caixa;
  const out: THREE.Vector3[] = [];
  for (const [x, z] of [[(x0 + x1) / 2, (z0 + z1) / 2], [Math.max(x0, Math.min(x1, p0.x)), Math.max(z0, Math.min(z1, p0.z))]])
    for (const k of [0.25, 0.8, 0.5, 0.05, 0.95]) out.push(new THREE.Vector3(x, y0 + (y1 - y0) * k, z));
  // (as laterais: rente a um poste ou a uma corda, passa-se pelo outro lado)
  for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z0 + 0.05, z1 - 0.05]) out.push(new THREE.Vector3(x, (y0 + y1) / 2, z));
  return out;
}

// (a ajuda de mira, como a do Fogo: um arremesso da face 4 que passa a ~0,5 m (0,75 m no celular) de um alvo pequeno (um gancho) se curva até ele)
const gv = new THREE.Vector3();
export function trocaGuia(dt: number, r: number) {
  if (!cx || gasto || cx.thrownFace !== TROCA_FACE || cx.dieState !== 'flying') return;
  const ri = cx.dieRoom;
  if (!cx.rooms[ri]?.troca) return;
  let best: Casa | null = null;
  let bd = Infinity;
  for (const c of casasDe(ri)) {
    if (meio(c) > 0.6 || (c.ativa && !c.ativa()) || c.nunca || (fixa !== null && c.id !== fixa)) continue;
    const d = cx.dieP.distanceTo(c.ponto);
    if (d < meio(c) + r && d < bd) {
      bd = d;
      best = c;
    }
  }
  if (!best) return;
  gv.subVectors(best.ponto, cx.dieP);
  if (gv.dot(cx.dieV) <= 0) return;
  gv.multiplyScalar(Math.max(5, cx.dieV.length()) / Math.max(0.02, bd));
  cx.dieV.lerp(gv, 1 - Math.exp(-dt * 14));
}

// (input.ts, antes do recolher de sempre) recolher com o dado NA MÃO e uma marca pendente: a marca se desfaz. true = desfez
export function trocaAoRecolher(): boolean {
  if (!cx || !marca || !cx.hasDie || cx.dieState !== 'hand') return false;
  limpa(true);
  return true;
}

// a sala `idx` recomeçou (a recusa, o recomeçar, o reset): a marca dela some e a conta zera. Sem `idx`, tudo (o jogo novo)
export function trocaLimpar(idx?: number) {
  if (marca && (idx === undefined || marca.room === idx)) limpa(false);
  if (idx === undefined) conta.clear();
  else conta.delete(idx);
}

// a troca, vista da sala `idx` (ctx.troca)
export function trocaEm(idx: number) {
  const c = conta.get(idx);
  return { marca: marca && marca.room === idx ? marca.id : null, n: c?.n ?? 0, ultima: c?.ultima ?? null };
}

// a face da casa está à vista do olho? (nada entre o olho e o ponto do ✕, menos o que é da casa: a pedra, o gancho)
const rc = new THREE.Raycaster();
const rd = new THREE.Vector3();
function aVista(c: Casa, p: THREE.Vector3): boolean {
  if (!cx) return false;
  rd.subVectors(p, cx.pos);
  const d = rd.length();
  if (d < 0.05) return true;
  rc.set(cx.pos, rd.divideScalar(d));
  rc.far = d - 0.04;
  const own = c.corpo?.() ?? [];
  for (const h of rc.intersectObjects(cx.nearSurfaces(), false)) {
    let mine = false;
    for (let q: THREE.Object3D | null = h.object; q && !mine; q = q.parent) mine = own.includes(q);
    if (!mine && !h.object.userData.noCollide) return false;
  }
  return true;
}

// (o laço, a cada quadro) a marca segue a casa; some se o jogador saiu da sala ou se a casa deixou de ser casa; o quique volta; a troca à vista
const xw = new THREE.Vector3();
const dirv = new THREE.Vector3();
export function trocaTick(dt: number) {
  if (!cx) return;
  if (cx.dieState === 'hand') {
    gasto = false;
    nasceu = null;
    fixa = null;
  }
  if (volta > 0) {
    volta -= dt;
    if (volta <= 0 && (cx.dieState === 'flying' || cx.dieState === 'rest')) cx.recall();
  }
  const t = fxClock.value;
  if (marca) {
    const c = casasDe(marca.room).find((x) => x.id === marca!.id);
    if (cx.curRoom !== marca.room || !c || (c.ativa && !c.ativa())) limpa(false);
    else if (xSpr) {
      // o ✕ fica na face da casa do lado de quem olha (o meio dela, empurrado na direção do olho até a borda da caixa, ou à frente do gancho)
      // (o meio do alvo: o da caixa, quando há: no buraco da passarela, o ponto da mira é a boca; o ✕ fica na pedra ou no vão, vindo do meio)
      const meioL = c.caixa ? tq.set((c.caixa[0] + c.caixa[3]) / 2, (c.caixa[1] + c.caixa[4]) / 2, (c.caixa[2] + c.caixa[5]) / 2) : tq.copy(c.ponto);
      const centro = meioL.clone();
      cx.toW(marca.room, xw.copy(centro));
      dirv.subVectors(cx.pos, xw);
      const dist = dirv.length();
      dirv.divideScalar(Math.max(1e-3, dist));
      let push: number;
      if (c.caixa) {
        // (a saída do raio pela caixa, encolhida da folga de 0,1 m do alvo; a direção vai para o local da sala sem escala: só gira)
        const dl = cx.toL(marca.room, xw.clone().add(dirv)).sub(centro);
        const hx = (c.caixa[3] - c.caixa[0]) / 2 - 0.08;
        const hy = (c.caixa[4] - c.caixa[1]) / 2 - 0.08;
        const hz = (c.caixa[5] - c.caixa[2]) / 2 - 0.08;
        push = Math.min(Math.abs(dl.x) > 1e-4 ? hx / Math.abs(dl.x) : 99, Math.abs(dl.y) > 1e-4 ? hy / Math.abs(dl.y) : 99, Math.abs(dl.z) > 1e-4 ? hz / Math.abs(dl.z) : 99) + 0.03;
      } else push = (c.raio ?? 0.45) * 0.55;
      push = Math.min(push, Math.max(0, dist - 0.35));
      xSpr.position.copy(xw).addScaledVector(dirv, push);
      const sz = Math.min(0.62, Math.max(0.3, meio(c) * 0.8));
      xSpr.scale.setScalar(sz * (1 + 0.06 * Math.sin(t * 4.2)));
      xSpr.visible = aVista(c, xSpr.position);
    }
  }
  for (const a of aneis) {
    if (!a.s.visible) continue;
    const u = (t - a.t0) / TROCA_S;
    if (u >= 1 || !cx.rooms[a.room]) {
      a.s.visible = false;
      continue;
    }
    cx.toW(a.room, a.s.position.copy(a.p));
    a.s.scale.setScalar(a.r * (0.4 + 1.6 * u));
    (a.s.material as THREE.SpriteMaterial).opacity = 1 - u;
  }
  for (let i = surgem.length - 1; i >= 0; i--) {
    const s = surgem[i];
    const u = Math.min(1, (t - s.t0) / TROCA_S);
    const e = u * u * (3 - 2 * u);
    s.o.scale.copy(s.s).multiplyScalar(0.05 + 0.95 * e);
    if (u >= 1) surgem.splice(i, 1);
  }
}

// (testes: __mdd.troca()) a marca, as trocas e o conteúdo de cada casa da sala do jogador
export function trocaDebug() {
  if (!cx) return null;
  const ri = cx.curRoom;
  return {
    sala: ri,
    marca: marca ? { sala: marca.room, casa: marca.id } : null,
    n: conta.get(ri)?.n ?? 0,
    feitas,
    gasto,
    casas: Object.fromEntries(casasDe(ri).map((c) => [c.id, c.conteudo()])),
  };
}
