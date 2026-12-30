// A VIAGEM ENTRE AS DUAS METADES DO MUNDO (DESIGN.md §239; a regra é do Pedro, CLAUDE.md «O MUNDO EM DUAS METADES»: o carregamento é a própria
// viagem, como os elevadores de Metroid Prime, nunca uma tela de «carregando»). O motor é dono da viagem; o desenho do poço e da cabine mora em
// `scene/viagemArte.ts` (o cenógrafo veste sem mexer aqui).
//
// A SEQUÊNCIA (a descida 3→4, o cruzamento P da planta do capítulo 4):
//   1. 'anda': ele atravessa a boca de rocha no fim do corredor e entra na cabine; vira para a porta (a última olhada para a luz do capítulo 3);
//   2. 'fecha': a grade desce; um tranco pequeno; a cabine começa a descer devagar;
//   3. 'desce': ~11 s de descida (18 m). Quando o alto do poço já sumiu da vista (3 m abaixo), começa a TROCA das metades (engine/metades.ts,
//      um passo por quadro): a metade de cima sai da placa de vídeo, a de baixo entra. A parede do poço conta a passagem (a Casa, a rocha, o
//      templo) e a COR vai do capítulo 3 para o 4 aos poucos; no meio, «QUATRO · O Nome» por cima da imagem;
//   4. 'parada': se a troca ainda não acabou a 70% do caminho, a cabine PARA (o tranco, as correntes, a máquina: aparelho lento) e segue
//      sozinha quando a troca acabar;
//   (§271) A CABINE DE UMA SALA (o elevador da cidade à Biblioteca, `Room.cabines`): a mesma viagem, partindo de um poço que já está na sala ('chama': a
//      grade sobe, ele entra) e chegando no poço da sala `alvo`; pode SUBIR (a cabine parte do fundo; a cor vai do capítulo 4 para o da chegada).
//   5. 'chega': no fundo, um balanço curto; a grade sobe; ele sai e dá um passo na sala de chegada; o controle volta.
// A cabine ACHA A SALA DE CHEGADA: como o poço é fechado (de dentro só se vê ele), o motor pode, no escuro do meio da descida, levar o poço
// inteiro com a cabine e o jogador para debaixo da entrada da sala de chegada (girar e transladar tudo junto não muda nada do que se vê). Assim a
// viagem funciona com qualquer planta (e, enquanto o capítulo 4 não existe, com a sala de teste `?metades=teste`).
import * as THREE from 'three';
import { fazArteViagem, type ViagemArte } from '../viagemArte';
import { criaAquecedor, type Passo } from './preparo';
import { CORRIDOR } from '../kit';
import { METADES, mundo } from './constants';
import { progress, type Flag } from '../../story/progress';
import { ui } from '../../story/ui';
import type { Opening } from '../kit';
import type { Place } from '../place';
import type { Room, DieState } from '../types';
import type { Sfx } from '../audio';
import type { PalMix } from './kinds';

export interface ViagemCtx {
  readonly rooms: Room[];
  readonly places: Place[];
  readonly scene: THREE.Scene;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.PerspectiveCamera;
  readonly pos: THREE.Vector3;
  yaw: number;
  pitch: number;
  feetY: number;
  vy: number;
  readonly EYE: number;
  holds: number;
  curRoom: number;
  dieRoom: number;
  autoWalk: null | { x: number; z: number; speed: number; pitch?: number };
  palMix: PalMix | null;
  shakeT: number;
  shakeK: number;
  readonly sfx: Sfx;
  readonly hasDie: boolean;
  readonly dieState: DieState;
  readonly recall: () => void;
  readonly lookAtWorld: (gp: THREE.Vector3, dur: number) => void;
  readonly exitOf: (r: Room) => Opening;
  readonly entryOf: (r: Room) => Opening;
  readonly ehFantasma: (r: Room | undefined) => boolean;
  readonly applyActive: () => void;
  readonly announced: Set<number>;
  saveIn: number;
}
// o que a viagem pede ao resto do motor (as duas metades e o cartão)
export interface ViagemDeps {
  readonly comeca: (para: number, o: { fora?: string[]; aoFim?: () => void }) => boolean;
  readonly trocando: () => boolean;
  readonly indiceDe: (nome: string) => number;
  readonly feitasAqui: () => string[];
  readonly fora: () => string[];
  readonly setFora: (v: string[]) => void;
  readonly cartao: (n: number) => void;
  readonly visita: (name: string) => void;
  readonly quente: () => boolean; // a placa já preparou o mundo (só depois disto se prepara a cabine)
  readonly sombras: () => number;
}

type Fase = 'chama' | 'anda' | 'vira' | 'fecha' | 'desce' | 'parada' | 'chega' | 'abre' | 'sai';
const QUEDA = 18; // (a planta do capítulo 4: de -44 a -62)
const DESCE_S = 11; // a descida sem parada
const PARA_EM = 0.7; // onde a cabine para, se a troca não acabou

export function createViagem(cx: ViagemCtx, dep: ViagemDeps) {
  let arte: ViagemArte | null = null;
  let v: null | {
    fase: Fase;
    t: number; // o relógio da fase
    tt: number; // o relógio da viagem
    s: number; // o quanto já desceu (0..1, sem a parada)
    para: number; // a metade de destino
    topoY: number; // o chão de cima (mundo)
    centro: THREE.Vector3; // o meio do poço, no chão de cima (mundo)
    porta: THREE.Vector3; // a direção da porta (+Z do poço, no mundo)
    chegada: number; // a sala de chegada (índice; -1 = ainda não montada)
    alinhou: boolean;
    trocou: boolean;
    cartao: boolean;
    saida: THREE.Vector3 | null;
    parou: boolean;
    sobe: boolean;
    alvo: string | null; // (§271) a sala de chegada, pelo nome, com a cabine dela; null = a 1ª sala da metade, pela entrada
    marco?: Flag;
    pal: [number, number]; // a cor: do capítulo … para o capítulo …
  } = null;
  // a altura da cabine no poço (0 = em cima): onde a viagem começa e onde acaba
  const y0 = () => (v?.sobe ? -QUEDA : 0);
  const y1 = () => (v?.sobe ? 0 : -QUEDA);
  const andou = () => (arte && v ? Math.abs(arte.cabine.position.y - y0()) : 0);
  const ativa = () => v !== null;
  // a cabine fechada lá dentro do poço (as salas não precisam ser desenhadas): da descida até um pouco antes da grade abrir
  const fechada = () => !!v && !!arte && andou() > 2.5 && (v.fase === 'desce' || v.fase === 'parada' || (v.fase === 'chega' && v.t < 0.6));
  // a altura do chão da cabine (mundo), para a gravidade (engine/movement.ts): null = sem viagem
  const chao = (): number | null => (v && v.fase !== 'anda' && v.fase !== 'chama' && v.fase !== 'sai' ? v.topoY + (arte?.cabine.position.y ?? 0) : null);
  const ease = (u: number) => u * u * (3 - 2 * u);

  // põe o poço (e a cabine) no mundo: o meio em `c` (no chão de cima), a porta virada para `d`
  const assenta = (c: THREE.Vector3, d: THREE.Vector3) => {
    if (!arte) return;
    arte.grupo.position.copy(c);
    arte.grupo.rotation.set(0, Math.atan2(d.x, d.z), 0);
    arte.grupo.updateMatrixWorld(true);
  };

  // o poço continua lá depois da viagem (olhando para trás, a cabine no fundo do poço); sai quando a metade troca de novo
  let portaAberta = false; // (a grade ficou aberta depois da chegada)
  // (DESIGN.md §341) A CABINE PREPARA-SE ANTES: montá-la e subi-la à placa de uma vez parava a imagem quase um segundo quando ele chegava perto. Faz-se em fatias pequenas desde que ele entra na sala dela
  let obra: { passos: Passo<void>; arte: ViagemArte | null; pronta: boolean; pressa: boolean; longe: number } | null = null;
  const aq = criaAquecedor({ renderer: cx.renderer, scene: cx.scene, camera: cx.camera, deSala: () => false, sombras: dep.sombras });
  const comecaObra = () => {
    aq.limpa();
    const o = { passos: null as unknown as Passo<void>, arte: null as ViagemArte | null, pronta: false, pressa: false, longe: 0 };
    o.passos = (function* (): Passo<void> {
      o.arte = yield* fazArteViagem({ queda: QUEDA });
      yield* aq.aquece(o.arte.grupo, () => o.pressa);
    })();
    obra = o;
  };
  // até `ms` de trabalho; true: está pronta
  const trabalha = (ms: number) => {
    const o = obra!;
    const t0 = performance.now();
    while (!o.pronta) {
      const r = o.passos.next();
      if (r.done) o.pronta = true;
      else if (r.value === 'espera' || performance.now() - t0 > ms) break;
    }
    return o.pronta;
  };
  const largaObra = () => {
    obra?.arte?.dispose();
    obra = null;
  };
  // a cabine pronta (com pressa: o que faltar faz-se já)
  const pega = (): ViagemArte => {
    if (!obra) comecaObra();
    const o = obra!;
    o.pressa = true;
    while (!trabalha(Infinity));
    while (aq.faltam() && aq.resto(o.arte!.grupo, () => true));
    o.arte!.grupo.traverse((x) => void (x.layers.mask ||= 1)); // (um programa ainda por montar: desenha-se na mesma)
    obra = null;
    return o.arte!;
  };
  const adianta = (dt: number) => {
    const r = cx.rooms[cx.curRoom];
    const quer = !!r && (!!r.viagem || !!r.cabines?.[0]?.pronta());
    if (!quer) {
      if (obra && (obra.longe += dt) > 30) largaObra();
      return;
    }
    if (!dep.quente()) return;
    if (!obra) comecaObra();
    obra!.longe = 0;
    if (!obra!.pronta) trabalha(3);
  };
  let dono: { r: Room; c: NonNullable<Room['cabines']>[number] } | null = null; // (§271) a cabine parada numa sala: a dela
  const solta = () => {
    arte?.dispose();
    arte = null;
    dono?.c.parada?.(false);
    dono = null;
  };
  // (§271) O POÇO E A CABINE NO LUGAR, PARADOS, na sala `i` (o jogador perto dela): os mesmos da viagem, para a partida não trocar nada à vista
  let onde: Room | null = null; // a sala em que o poço está
  const estaciona = (i: number, ja = false) => {
    const r = cx.rooms[i];
    const c = r?.cabines?.[0];
    if (!c) return false;
    if (arte && dono?.r === r) return true;
    if (!ja && !obra?.pronta) return false; // (ainda a preparar: aparece daqui a pouco)
    solta();
    const pl = cx.places[i];
    arte = pega();
    cx.scene.add(arte.grupo);
    const m = pl.toWorld(new THREE.Vector3(c.x, c.y, c.z));
    if (c.sobe) m.y += QUEDA;
    arte.cabine.position.y = c.sobe ? -QUEDA : 0;
    assenta(m, pl.dirToWorld(new THREE.Vector3(c.dx, 0, c.dz)).setY(0).normalize());
    arte.porta(0);
    portaAberta = false;
    dono = { r, c };
    onde = r;
    c.parada?.(true);
    return true;
  };
  // (§271) a partida da cabine da sala: a grade sobe e ele entra
  const parteDaCabine = (de: number) => {
    const c = cx.rooms[de]?.cabines?.[0];
    if (v || !c || !c.pronta()) return false;
    const para = mundo.metade === 0 ? 1 : 0;
    if (!METADES[para]?.length || !estaciona(de, true) || !arte) return false;
    const pl = cx.places[de];
    const centro = arte.grupo.position.clone();
    const porta = pl.dirToWorld(new THREE.Vector3(c.dx, 0, c.dz)).setY(0).normalize();
    const cap = cx.rooms[de].chapter ?? 1;
    v = { fase: 'chama', t: 0, tt: 0, s: 0, para, topoY: centro.y, centro, porta, chegada: -1, alinhou: false, trocou: false, cartao: true, saida: centro.clone(), parou: false, sobe: c.sobe, alvo: c.alvo, marco: c.marco, pal: [cap, c.alvo === 'A Biblioteca' ? 1 : c.sobe ? 3 : 4] }; // i18n-ok
    cx.holds++;
    ui.setBars(true);
    if (cx.hasDie && cx.dieState !== 'hand') cx.recall();
    cx.sfx.viagem?.('parte');
    if (!portaAberta) cx.sfx.viagem?.('grade');
    return true;
  };
  // A PARTIDA: da sala `de` (a porta de saída dela), para a metade `para`
  const parte = (de: number, para: number) => {
    if (v || !METADES[para]?.length || para === mundo.metade) return false;
    solta(); // (o poço da viagem anterior, se ainda estava lá)
    const r = cx.rooms[de];
    const pl = cx.places[de];
    const ex = cx.exitOf(r);
    const portaW = pl.toWorld(new THREE.Vector3(ex.x, 0, ex.z));
    const fora = pl.dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz)).setY(0).normalize();
    // a boca de rocha no fim do corredor (a sala pode dizer onde; senão, no fim do corredor do motor) e o meio do poço logo depois dela
    const boca = r.viagem?.boca ?? CORRIDOR;
    const centro = portaW.clone().addScaledVector(fora, boca + 1.75);
    centro.y = pl.pos.y + (r.viagem?.y ?? 0);
    arte = pega();
    cx.scene.add(arte.grupo);
    const dPorta = fora.clone().negate();
    assenta(centro, dPorta);
    onde = r;
    arte.porta(1);
    v = { fase: 'anda', t: 0, tt: 0, s: 0, para, topoY: centro.y, centro, porta: dPorta, chegada: -1, alinhou: false, trocou: false, cartao: false, saida: null, parou: false, sobe: false, alvo: null, pal: [3, 4] };
    cx.holds++;
    ui.setBars(true);
    if (cx.hasDie && cx.dieState !== 'hand') cx.recall();
    // anda até o meio do corredor, depois até o meio da cabine
    const meioCorr = portaW.clone().addScaledVector(fora, boca * 0.55);
    cx.autoWalk = { x: meioCorr.x, z: meioCorr.z, speed: 1.2 };
    v.saida = centro.clone();
    cx.sfx.viagem?.('parte');
    return true;
  };

  const posCabine = (out: THREE.Vector3) => out.copy(v!.centro).setY(v!.topoY + (arte?.cabine.position.y ?? 0));

  // leva o poço inteiro (com a cabine e o jogador) para debaixo da entrada da sala de chegada: girar e transladar tudo junto não muda o que se vê
  const alinha = (k: number) => {
    if (!v || !arte) return;
    const r = cx.rooms[k];
    const pl = cx.places[k];
    const cb = v.alvo ? r.cabines?.[0] : undefined; // (§271) a cabine da sala de chegada; sem ela, a entrada da sala
    const en = cb ? { x: cb.x + cb.dx * 1.75, z: cb.z + cb.dz * 1.75, dx: cb.dx, dz: cb.dz } : cx.entryOf(r);
    const E = pl.toWorld(new THREE.Vector3(en.x, 0, en.z));
    const dentro = pl.dirToWorld(new THREE.Vector3(en.dx, 0, en.dz)).setY(0).normalize();
    const chaoChegada = pl.pos.y + (cb ? cb.y : (r.entranceY ?? 0));
    if (cb) {
      dono = { r, c: cb };
      cb.parada?.(true);
    }
    const novoCentro = E.clone().addScaledVector(dentro, -1.75);
    novoCentro.y = chaoChegada - y1(); // (descendo, o «chão de cima» do poço novo fica 18 m acima do chão da chegada; subindo, é o próprio)
    const a0 = Math.atan2(v.porta.x, v.porta.z);
    const a1 = Math.atan2(dentro.x, dentro.z);
    const da = a1 - a0;
    // o jogador, em relação ao meio da cabine: gira junto
    const yC = arte.cabine.position.y;
    const rel = cx.pos.clone().sub(v.centro).setY(cx.pos.y - (v.topoY + yC));
    rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), da);
    v.centro = novoCentro;
    v.topoY = novoCentro.y;
    v.porta = dentro.clone();
    assenta(novoCentro, dentro);
    cx.pos.set(novoCentro.x + rel.x, novoCentro.y + yC + rel.y, novoCentro.z + rel.z);
    cx.feetY = novoCentro.y + yC;
    cx.yaw += da;
    v.saida = E.clone().addScaledVector(dentro, cb ? 1.3 : 1.1);
    onde = r;
    v.alinhou = true;
  };

  // (§239) as luzes do poço e da cabine entram no rodízio das luzes do motor (engine/lights.ts); na descida fechada, só elas
  const luzes = () => (arte ? { luzes: arte.luzes, so: fechada() } : null);
  let ocioso = 0; // (o relógio do poço depois da chegada: a chama da lanterna continua viva lá atrás)

  const tick = (dt: number) => {
    const aqui = cx.rooms[cx.curRoom];
    if (!v && (!arte || onde !== aqui)) adianta(dt);
    if (!v && arte && (onde === aqui || !aqui?.cabines?.[0]?.pronta())) {
      ocioso += dt;
      arte.tick(dt, ocioso, { y: arte.cabine.position.y, vel: 0, k: -arte.cabine.position.y / QUEDA, parada: false });
      return;
    }
    // (§271) o jogador perto do poço de uma cabine: ela aparece no lugar
    if (!v) {
      const c = cx.rooms[cx.curRoom]?.cabines?.[0];
      if (c && c.pronta()) {
        const m = cx.places[cx.curRoom].toWorld(new THREE.Vector3(c.x, c.y, c.z));
        if (Math.hypot(cx.pos.x - m.x, cx.pos.z - m.z) < 16 && Math.abs(cx.feetY - m.y) < 6) estaciona(cx.curRoom, !dep.quente() || Math.hypot(cx.pos.x - m.x, cx.pos.z - m.z) < 5);
      }
    }
    if (!v || !arte) return;
    ocioso = v.tt;
    v.t += dt;
    v.tt += dt;
    const cab = arte.cabine;
    let vel = 0;
    switch (v.fase) {
      case 'chama':
        if (!portaAberta) arte.porta(ease(Math.min(1, v.t / 1.2)));
        if (v.t > (portaAberta ? 0.2 : 1.3)) {
          v.fase = 'anda';
          v.t = 0;
          // (primeiro de frente para a boca, depois o meio da cabine)
          const f = v.centro.clone().addScaledVector(v.porta, 2.6);
          cx.autoWalk = { x: f.x, z: f.z, speed: 1.2 };
        }
        break;
      case 'anda':
        if (!cx.autoWalk) {
          if (v.t < 0.1) break;
          const c = v.centro;
          const d = Math.hypot(cx.pos.x - c.x, cx.pos.z - c.z);
          if (d > 0.08) cx.autoWalk = { x: c.x, z: c.z, speed: 1.1 };
          else {
            // dentro: vira para a porta, para a última luz do capítulo de cima
            const alvo = c.clone().addScaledVector(v.porta, 4).setY(v.topoY + y0() + 1.55);
            cx.lookAtWorld(alvo, 1.4);
            v.fase = 'vira';
            v.t = 0;
          }
        }
        break;
      case 'vira':
        if (v.t > 1.7) {
          v.fase = 'fecha';
          v.t = 0;
          cx.sfx.viagem?.('grade');
        }
        break;
      case 'fecha':
        arte.porta(1 - ease(Math.min(1, v.t / 1.1)));
        if (v.t > 1.5) {
          v.fase = 'desce';
          v.t = 0;
          cx.shakeT = 0.25;
          cx.shakeK = 0.35;
          cx.sfx.viagem?.('tranco');
          cx.sfx.viagem?.('desce');
        }
        break;
      case 'desce': {
        // o tempo da descida: começa devagar, anda, freia no fim (a curva é a do «s» = quanto do poço já desceu)
        const ds = dt / DESCE_S;
        // (testes: `__viagemLenta = true` faz a parada acontecer sempre, como num aparelho lento)
        const lenta = import.meta.env.DEV && !!(globalThis as Record<string, unknown>).__viagemLenta && !v.parou;
        if ((!v.trocou || lenta) && v.s >= PARA_EM && (dep.trocando() || lenta)) {
          v.fase = 'parada';
          v.t = 0;
          v.parou = true;
          cx.shakeT = 0.45;
          cx.shakeK = 0.6;
          cx.sfx.viagem?.('para');
          break;
        }
        v.s = Math.min(1, v.s + ds);
        const antes = cab.position.y;
        cab.position.y = y0() + (y1() - y0()) * ease(v.s);
        vel = (cab.position.y - antes) / Math.max(1e-4, dt);
        // a troca começa quando o alto do poço já sumiu da vista (o chão da cabine 3 m abaixo do chão de cima)
        if (!v.trocou && v.chegada === -1 && andou() > 3 && !dep.trocando()) {
          const daqui = dep.feitasAqui();
          const ok = dep.comeca(v.para, {
            fora: dep.fora(),
            aoFim: () => {
              if (!v) return;
              v.trocou = true;
              dep.setFora(daqui);
              // a sala de chegada: a 1ª montada da metade nova
              const nome = v.alvo ? dep.indiceDe(v.alvo) : -1;
              const k = nome >= 0 ? nome : cx.rooms.findIndex((r, i) => i >= (v!.para === 1 ? METADES[0].length : 0) && !cx.ehFantasma(r));
              v.chegada = k;
              cx.curRoom = k;
              cx.dieRoom = k;
              cx.announced.add(k);
              dep.visita(cx.rooms[k].name);
              cx.applyActive();
            },
          });
          if (!ok) v.trocou = true; // (nada a trocar: segue)
          v.chegada = ok ? -2 : v.chegada; // (-2 = trocando)
        }
        // assim que a sala de chegada existe (e longe de qualquer boca), o poço vai para debaixo dela
        if (v.trocou && !v.alinhou && v.chegada >= 0 && andou() > 6 && andou() < QUEDA - 4) alinha(v.chegada);
        // a cor do capítulo de cima para o de baixo, pela altura
        const kc = Math.max(0, Math.min(1, (andou() - 2) / (QUEDA - 4)));
        cx.palMix = { de: v.pal[0], para: v.pal[1], k: kc };
        if (!v.cartao && v.s > 0.42) {
          v.cartao = true;
          dep.cartao(4);
        }
        if (v.s >= 1) {
          if (!v.alinhou && v.chegada >= 0) alinha(v.chegada);
          v.fase = 'chega';
          v.t = 0;
          cx.shakeT = 0.3;
          cx.shakeK = 0.4;
          cx.sfx.viagem?.('chega');
        }
        break;
      }
      case 'parada':
        // o aparelho lento: a cabine parada no meio, as correntes balançando, a máquina lá em cima; segue quando a troca acaba
        if (v.t > (import.meta.env.DEV && (globalThis as Record<string, unknown>).__viagemLenta ? 3.5 : 1.2) && !dep.trocando()) {
          v.fase = 'desce';
          v.t = 0;
          cx.shakeT = 0.25;
          cx.shakeK = 0.35;
          cx.sfx.viagem?.('segue');
        }
        break;
      case 'chega':
        // um balanço curto no fundo (as correntes esticam)
        cab.position.y = y1() + 0.04 * Math.sin(v.t * 9) * Math.exp(-v.t * 3);
        if (v.t > 0.9) {
          cab.position.y = y1();
          if (v.chegada < 0) break; // (nunca devia acontecer: a troca acabou antes do fundo)
          if (!v.alinhou) alinha(v.chegada);
          v.fase = 'abre';
          v.t = 0;
          cx.palMix = null;
          cx.sfx.viagem?.('grade');
        }
        break;
      case 'abre':
        arte.porta(ease(Math.min(1, v.t / 1.2)));
        if (v.t > 1.4 && v.saida) {
          v.fase = 'sai';
          v.t = 0;
          cx.autoWalk = { x: v.saida.x, z: v.saida.z, speed: 1.1 };
        }
        break;
      case 'sai':
        if (!cx.autoWalk && v.t > 0.2) {
          // o controle volta: já no capítulo de baixo
          if (v.marco) progress.set(v.marco); // (§271: a porta nova da Biblioteca fica aberta)
          else if (!v.alvo && v.para === 1) progress.set('passagem3'); // (passagem3: já desceu do capítulo 3 para o 4 pela cabine, §239)
          cx.holds = Math.max(0, cx.holds - 1);
          ui.setBars(false);
          cx.saveIn = 0.25;
          cx.sfx.scene('game', { wait: 10 }); // (a música volta depois de a caverna e a sala nova soarem sozinhas um pouco, como nas passagens)
          portaAberta = true;
          v = null;
          return;
        }
        break;
    }
    // o jogador vai junto com a cabine
    if (v && v.fase !== 'anda' && v.fase !== 'chama' && v.fase !== 'sai') {
      const p = posCabine(new THREE.Vector3());
      cx.feetY = p.y;
      cx.vy = 0;
      cx.pos.y = cx.feetY + cx.EYE;
    }
    arte.tick(dt, v?.tt ?? 0, { y: cab.position.y, vel, k: Math.max(0, Math.min(1, -cab.position.y / QUEDA)), parada: v?.fase === 'parada' });
    // (o som segue a altura e a velocidade da cabine: 1 = a maior velocidade da descida, no meio da curva)
    cx.sfx.viagemCena?.(Math.max(0, Math.min(1, -cab.position.y / QUEDA)), (Math.abs(vel) * DESCE_S) / (1.5 * QUEDA));
  };

  // (testes) o estado da viagem
  const estado = () => (v ? { fase: v.fase, s: +v.s.toFixed(2), y: +(arte?.cabine.position.y ?? 0).toFixed(2), trocou: v.trocou, alinhou: v.alinhou, parou: v.parou, chegada: v.chegada } : null);
  return { parte, parteDaCabine, tick, ativa, chao, solta, estado, fechada, luzes };
}
