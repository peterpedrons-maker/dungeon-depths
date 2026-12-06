// A ABERTURA (DESIGN.md §32–33): o dado caído que acorda (o rosto), a queda do Escrivão pelo poço (startScribeDrop / updateScribeDrop),
// as câmeras de cena e o dado que sai da mão dele. Saiu do scene.ts (DESIGN.md §145); o estado compartilhado chega pelo contexto (cx).
import * as THREE from 'three';
import { T } from '../../i18n';
import { FACES } from '../../faces';
import { dieRostoBlend } from '../textures';
import { Sfx } from '../audio';
import { Place } from '../place';
import { dialogue } from '../../story/dialogue';
import { ui } from '../../story/ui';
import { progress } from '../../story/progress';
import type { DieState, Room } from '../types';
import type { ScribePose } from '../scribe';
import { makeScribeRig } from '../scribeRig';
import { DIE_FACES } from './constants';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface OpeningCtx {
  autoWalk: null | { x: number; z: number; speed: number };
  readonly blendAtmosphere: (dt: number, snap?: boolean) => void;
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 };
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly DIE_IN_HAND: number;
  readonly dieMats: THREE.MeshLambertMaterial[];
  readonly dieP: THREE.Vector3;
  dieRoom: number;
  dieState: DieState;
  dieThrown: boolean;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  dropWatch: { t: number; cb: () => void } | null;
  readonly FACE_N_LOCAL: THREE.Vector3[];
  readonly FACE_UP: THREE.Vector3[];
  readonly faceQ: (n: number) => THREE.Quaternion;
  fovCine: number;
  landQ: THREE.Quaternion | null;
  readonly outdoor: THREE.DirectionalLight;
  outsideAtmo: boolean;
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  restTimer: number;
  readonly RIM_OUT: number;
  readonly rooms: Room[];
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly SCRIBE_AT: THREE.Vector3;
  readonly SCRIBE_FROM: THREE.Vector3;
  scribeDie: THREE.Object3D | null;
  scribeDrop: null | { ph: number; t: number; done: () => void; thrown: boolean; pose: ScribePose; yaw: number; arrived: boolean; leanT?: number };
  readonly scribeHand: THREE.Vector3;
  readonly scribeLook: THREE.Vector3;
  readonly sfx: Sfx;
  readonly shaftWorld: () => THREE.Vector3;
  readonly sPos: THREE.Vector3;
  talkGlow: number;
  readonly talkSeq: (lines: { glyphs: string[]; pic?: string; joy?: boolean; }[], o?: { delay?: number; gap?: number; }) => number;
  thrownFace: number;
  readonly tmpV: THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  topScribe: ReturnType<typeof makeScribeRig> | null;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  wakeHopV: number;
  readonly wellWorld: () => THREE.Vector3;
  readonly worldDie: THREE.Group<THREE.Object3DEventMap>;
  readonly worldModel: THREE.Group<THREE.Object3DEventMap>;
  readonly Y_AXIS: THREE.Vector3;
  yaw: number;
}

export function createOpening(cx: OpeningCtx) {
  // ── o ROSTO do dado caído (abertura): cai com o rosto para o jogador, de olhos fechados; acorda antes de falar ──
  let worldRosto: { i: number; b: ReturnType<typeof dieRostoBlend>; map: THREE.Texture | null; em: THREE.Texture | null } | null = null;
  const wakeFace = (i: number, q: THREE.Quaternion) => {
    endWorldRosto();
    const n = DIE_FACES[i];
    const f = FACES[n - 1];
    // quantos quartos de volta para o rosto ficar de pé (mesma conta do dado da mão, com a orientação em que ele vai parar)
    const nw = cx.FACE_N_LOCAL[i].clone().applyQuaternion(q);
    const up = cx.FACE_UP[i].clone().applyQuaternion(q);
    up.applyAxisAngle(cx.Y_AXIS, -Math.atan2(nw.x, nw.z));
    const k = Math.round(Math.atan2(up.x, up.y) / (Math.PI / 2));
    const turn = (4 - (((k % 4) + 4) % 4)) % 4;
    const b = dieRostoBlend(n, f.color, !f.unlocked, turn);
    const m = cx.dieMats[i];
    worldRosto = { i, b, map: m.map, em: m.emissiveMap };
    m.map = b.map;
    m.emissiveMap = b.glow;
    m.needsUpdate = true;
    b.set(1);
    b.setLook({ ex: 0, ey: 1, by: 1, closed: true });
  };
  const endWorldRosto = () => {
    if (!worldRosto) return;
    const m = cx.dieMats[worldRosto.i];
    m.map = worldRosto.map;
    m.emissiveMap = worldRosto.em;
    m.needsUpdate = true;
    worldRosto.b.dispose();
    worldRosto = null;
  };
  const startScribeDrop = (done: () => void) => {
    const sh = cx.shaftWorld();
    if (!cx.topScribe) {
      cx.topScribe = makeScribeRig({ fog: false, wind: 0.7 }); // (lá fora venta: a roupa mexe mesmo com ele parado, DESIGN.md §114)
      // sem a névoa da sala e com o manto um pouco aceso: de baixo, a silhueta (capuz, vazio do rosto, braço) se lê contra o céu
      cx.topScribe.group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
        if (!m) return;
        m.fog = false; // lá em cima ele se lê nítido contra a névoa (as cores dele já vêm do modelo)
        m.needsUpdate = true;
      });
      cx.topScribe.group.scale.setScalar(1.0); // ~2,2 m com o capuz pontudo
      cx.scene.add(cx.topScribe.group);
      cx.scribeDie = cx.worldModel.clone();
      cx.topScribe.hand.add(cx.scribeDie);
      cx.scribeDie.position.set(0, 0, 0);
      cx.scribeDie.scale.setScalar(cx.DIE_IN_HAND); // na mão dele, do tamanho de um dado grande de verdade (no mundo ele tem 42 cm)
    }
    cx.topScribe.setAlpha(0); // ainda não chegou
    cx.scribeDie!.visible = false; // o dado está guardado dentro do manto
    cx.sfx.play('shaftRumble');
    ui.setBars(true);
    // um tranco curto da cabeça na direção do barulho (desconfiado), e fica parado um instante
    const wx = sh.x - cx.pos.x;
    const wz = sh.z - cx.pos.z;
    const y1 = Math.atan2(-wx, -wz);
    const dy = Math.atan2(Math.sin(y1 - cx.yaw), Math.cos(y1 - cx.yaw));
    cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: cx.yaw + Math.sign(dy || 1) * 0.32, p1: cx.pitch + 0.12, t: 0, dur: 0.25 };
    cx.scribeDrop = { ph: 0, t: 0, done, thrown: false, pose: {}, yaw: Math.PI, arrived: false };
  };
  const lookPitch = (wx: number, wy: number, wz: number) => Math.atan2(wy - cx.pos.y, Math.hypot(wx - cx.pos.x, wz - cx.pos.z));
  const lookYaw = (wx: number, wz: number) => {
    const y1 = Math.atan2(-(wx - cx.pos.x), -(wz - cx.pos.z));
    return cx.yaw + Math.atan2(Math.sin(y1 - cx.yaw), Math.cos(y1 - cx.yaw));
  };
  const setCine = (p: THREE.Vector3, l: THREE.Vector3) => {
    if (!cx.cineCam) cx.cineCam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    cx.cineCam.pos.copy(p);
    cx.cineCam.look.copy(l);
  };
  const releaseDie = () => {
    const S = cx.scribeDrop!;
    S.thrown = true;
    cx.scribeDie!.visible = false;
    cx.scribeDie!.getWorldPosition(cx.scribeHand);
    cx.dieRoom = 0;
    cx.toL(0, cx.scribeHand, cx.dieP);
    {
      // garante que ele cai por DENTRO da coluna do poço (senão bateria na borda)
      const sl = cx.rooms[0].shaft!;
      const ox = cx.dieP.x - sl.x;
      const oz = cx.dieP.z - sl.z;
      const od = Math.hypot(ox, oz);
      if (od > 0.9) {
        // (só por segurança) nunca fora da boca do poço; normalmente ele já sai da mão por cima do furo e cai guiado para o meio
        cx.dieP.x = sl.x + (ox / od) * 0.9;
        cx.dieP.z = sl.z + (oz / od) * 0.9;
      }
    }
    cx.dieV.set(0, -0.3, 0);
    cx.dieW.set(4, 2.5, -3.5);
    cx.toW(0, cx.dieP, cx.worldDie.position);
    cx.worldModel.scale.setScalar(cx.DIE_IN_HAND); // sai da mão no tamanho da mão; cresce enquanto cai (parece só a perspectiva: ele vem na direção da câmera)
    cx.worldDie.visible = true;
    cx.thrownFace = 3;
    // onde ele vai parar: a face do Fogo para cima, de frente para o jogador (o giro da queda vai se acomodando nessa posição)
    cx.landQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)).multiply(cx.faceQ(cx.thrownFace));
    // ...e com uma face LATERAL virada exatamente para o jogador: nela, o ROSTO, de olhos fechados (ele cai "desmaiado" e só acorda depois)
    {
      const sl0 = cx.rooms[0].shaft!;
      const [landX, landZ] = cx.places[0].xz(sl0.x + 0.05, sl0.z + 0.3);
      const aP = Math.atan2(cx.pos.x - landX, cx.pos.z - landZ);
      let best = -1;
      let bestA = 0;
      cx.FACE_N_LOCAL.forEach((n, i) => {
        const nw = n.clone().applyQuaternion(cx.landQ!);
        if (Math.abs(nw.y) > 0.5) return;
        const a = Math.atan2(nw.x, nw.z);
        const d = Math.abs(Math.atan2(Math.sin(aP - a), Math.cos(aP - a)));
        if (best < 0 || d < bestA) {
          best = i;
          bestA = d;
        }
      });
      if (best >= 0) {
        const nw = cx.FACE_N_LOCAL[best].clone().applyQuaternion(cx.landQ);
        cx.landQ.premultiply(new THREE.Quaternion().setFromAxisAngle(cx.Y_AXIS, aP - Math.atan2(nw.x, nw.z)));
        wakeFace(best, cx.landQ);
      }
    }
    cx.dieThrown = true;
    cx.dieState = 'flying';
    cx.restTimer = 0;
    cx.sfx.play('shaftFall');
    cx.dropWatch = { t: 0, cb: () => cx.scribeDrop && ((cx.scribeDrop.ph = 9), (cx.scribeDrop.t = 0)) };
  };
  const updateScribeDrop = (dt: number, t: number) => {
    const S = cx.scribeDrop;
    if (!S) return;
    const W = cx.wellWorld();
    const sh = cx.shaftWorld();
    const go = (ph: number) => {
      S.ph = ph;
      S.t = 0;
    };
    // ── o que acontece a cada quadro, mesmo durante conversas e movimentos de câmera ──
    if (cx.topScribe && S.ph >= 4) {
      const P = S.pose;
      if (S.ph === 4 && !S.arrived) {
        // ele chega andando à boca do poço
        const to = cx.tmpV.copy(cx.SCRIBE_AT).add(W);
        const d = Math.hypot(to.x - cx.sPos.x, to.z - cx.sPos.z);
        const sp = Math.min(0.85, d * 2.5 + 0.15);
        if (d < 0.03) {
          S.arrived = true;
          P.walk = 0;
        } else {
          cx.sPos.x += ((to.x - cx.sPos.x) / d) * Math.min(d, sp * dt);
          cx.sPos.z += ((to.z - cx.sPos.z) / d) * Math.min(d, sp * dt);
          S.yaw = Math.atan2(to.x - cx.sPos.x, to.z - cx.sPos.z);
          P.walk = sp;
        }
      }
      if (S.arrived) S.yaw += Math.atan2(Math.sin(Math.PI - S.yaw), Math.cos(Math.PI - S.yaw)) * Math.min(1, dt * 3); // vira de frente para o furo
      cx.topScribe.group.position.copy(cx.sPos);
      cx.topScribe.group.rotation.set(0, S.yaw, 0);
      cx.topScribe.animate(dt, t, S.arrived ? { ...P, press: cx.SCRIBE_AT.z - cx.RIM_OUT - 0.01 } : P);
    }
    const outside = S.ph === 4 || S.ph === 6 || S.ph === 7;
    if (outside !== cx.outsideAtmo) {
      cx.outsideAtmo = outside;
      cx.blendAtmosphere(0, true); // corte: o ar muda na hora
    }
    // NA NEBLINA (DESIGN.md §99): nos planos de fora, o pano dele entra na névoa (ele sai dela primeiro como sombra); os olhos acesos e o halo
    // não (são a primeira coisa que aparece). Visto de baixo, pelo poço, ele continua sem névoa, nítido contra a luz
    if (cx.topScribe)
      cx.topScribe.group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (!m || !(m instanceof THREE.MeshLambertMaterial) || m.fog === outside) return;
        m.fog = outside;
        m.needsUpdate = true;
      });
    cx.outdoor.intensity = outside ? 1.25 : 0; // (na neblina a luz é difusa: o sol não atravessa, DESIGN.md §99)
    if (S.ph === 4 || S.ph === 6 || S.ph === 7) {
      cx.outdoor.position.set(W.x - 4, W.y + 9, W.z - 3);
      cx.outdoor.target.position.copy(W);
    }
    if (S.ph === 4) {
      // plano geral, de fora: câmera baixa, empurrando devagar
      const k = Math.min(1, S.t / 7);
      setCine(cx.tmpV.set(3.5 - 0.6 * k, 1.0 + 0.15 * k, 0.3 + 0.3 * k).add(W), new THREE.Vector3(-0.7 + 0.6 * k, 1.0, 1.7 - 0.3 * k).add(W)); // de lado: ele vem na direção da câmera
    } else if (S.ph === 6) {
      // de lado, mais perto: ele se endireita, leva a mão às costas e tira o dado de dentro do manto
      const up = cx.clamp((S.t - 1.2) / 1.2, 0, 1); // a câmera sobe junto com o braço erguido
      setCine(cx.tmpV.set(2.6, 1.2 + 0.4 * up, 3.2).add(W), new THREE.Vector3(0, 0.95 + 1.1 * up, 1.6).add(W));
    } else if (S.ph === 7 && cx.topScribe) {
      // close na mão com o dado, sobre o poço
      cx.topScribe.hand.getWorldPosition(cx.scribeHand);
      // por cima do ombro direito dele, olhando para baixo: a manga, a luva com o dado na palma e a boca escura do poço embaixo
      cx.scribeLook.copy(cx.scribeHand).setY(cx.scribeHand.y - 0.12);
      setCine(cx.tmpV.set(0.8, 1.15, 0.85).add(cx.scribeHand), cx.scribeLook);
    } else if (S.ph === 8) {
      // a câmera desce POR BAIXO do dado: o dado em cima, contra a luz, e lá no alto a silhueta do Escrivão debruçado
      const dw = cx.worldDie.position;
      const kx = cx.clamp(dw.x + 0.28, sh.x - 0.6, sh.x + 0.6);
      const cz = cx.clamp(dw.z - 0.22, sh.z - 0.6, sh.z + 0.6);
      setCine(cx.tmpV.set(kx, dw.y - 1.6, cz), dw);
    }

    if (ui.blocked() || cx.camTween) return; // as fases esperam a conversa e o movimento de câmera em curso
    S.t += dt;
    switch (S.ph) {
      case 0: // parado, escutando
        if (S.t > 0.7) {
          cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(sh.x, sh.z), p1: 0.02, t: 0, dur: 1.7 }; // vira devagar, desconfiado, para o poço
          go(1);
        }
        break;
      case 1:
        dialogue.say([{ who: 'thought', text: T('…Tem alguém aí?', '…Is anyone there?', '…¿Hay alguien ahí?') }], { block: true, onEnd: () => go(2) });
        S.ph = 1.5;
        break;
      case 2:
        // anda até um ponto FIXO quase embaixo do furo: quem está mais perto da porta anda mais, quem está mais longe anda menos
        cx.autoWalk = { x: sh.x + 0.1, z: sh.z - 0.45, speed: 1.6 };
        go(3);
        break;
      case 3:
        if (!cx.autoWalk) {
          // chegou: ergue os olhos devagar até a boca do poço (a luz, a trave, a corda). O zoom só vem DEPOIS, com o olhar já lá em cima
          // (pedido do Pedro: começando junto, ele "dava zoom" ainda olhando para o chão)
          cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(W.x, W.z), p1: lookPitch(W.x, W.y + 1.6, W.z + 0.05), t: 0, dur: 2.2 };
          go(3.5);
        }
        break;
      case 3.5:
        // (as fases só correm depois do movimento de câmera: aqui ele já está olhando para a luz) um zoom leve na boca do poço
        cx.fovCine = 44;
        if (S.t > 1.5) {
          // CORTE: lá fora. O Escrivão vem andando por trás da mureta
          cx.sPos.copy(cx.SCRIBE_FROM).add(W);
          S.yaw = Math.atan2(cx.SCRIBE_AT.x - cx.SCRIBE_FROM.x, cx.SCRIBE_AT.z - cx.SCRIBE_FROM.z);
          S.arrived = false;
          S.leanT = 0;
          S.pose = { walk: 0.8, lean: 0, headPitch: 0.1 };
          cx.topScribe!.setAlpha(1);
          cx.fovCine = 46;
          go(4);
        }
        break;
      case 4:
        if (S.arrived) {
          // na borda: apoia a mão esquerda, se debruça e olha para baixo, para dentro do poço
          S.pose = { walk: 0, lean: 1.3, rest: 1, headPitch: -0.1 }; // debruçado por cima da mureta: a cabeça fica sobre a boca do poço, o rosto aponta para BAIXO // o rosto aponta para BAIXO, para dentro do poço // debruçado por cima da mureta (o corpo fica do lado de fora dela)
          S.leanT = (S.leanT ?? 0) + dt;
          // (o corte espera ele se debruçar: 1,3 s depois de chegar. Ele vem de mais longe, de dentro da neblina, DESIGN.md §99)
          if (S.t > 6.2 && S.leanT > 1.3) {
            // CORTE: de baixo, o olhar do jogador: o capuz aparece na boca do poço, contra o céu
            cx.cineCam = null;
            cx.fovCine = 10;
            cx.topScribe!.head.getWorldPosition(cx.tmpV);
            cx.yaw = lookYaw(cx.tmpV.x, cx.tmpV.z);
            cx.pitch = lookPitch(cx.tmpV.x, cx.tmpV.y, cx.tmpV.z);
            go(5);
          }
        }
        break;
      case 5:
        if (S.t > 0.9) {
          dialogue.say(
            [
              { who: 'escrivao', glyphs: ['voce', 'viver', 'perg'] },
              { who: 'escrivao', glyphs: ['eu', 'dar', 'dado'] },
              { who: 'escrivao', glyphs: ['voce', 'ler'] },
            ],
            { block: true, onEnd: () => go(6) },
          );
          S.ph = 5.5;
        }
        break;
      case 6:
        // de lado: endireita-se um pouco, a mão direita vai às costas, para dentro do manto… e volta com o dado
        cx.fovCine = 40;
        // depois ERGUE o dado bem alto, na palma virada para cima, acima da cabeça e sobre a boca do poço (nada atravessa a mureta)
        S.pose = { lean: S.t < 1.25 ? 0.45 : 0.8, rest: 0.6, back: S.t < 1.25 ? 1 : 0, raise: S.t < 1.25 ? 0 : 1, headPitch: S.t < 1.25 ? 0.1 : -0.2, headYaw: S.t < 1.25 ? -0.35 : 0 };
        if (S.t > 1.05) cx.scribeDie!.visible = true;
        if (S.t > 2.7) go(7);
        break;
      case 7:
        // close na mão: ele estende o braço sobre o poço, segura um instante… e abre os dedos
        cx.fovCine = 38;
        S.pose = { lean: 0.9, rest: 1, raise: 1, open: S.t > 1.9 ? 1 : 0, headPitch: -0.2 };
        if (!S.thrown && S.t > 1.98) {
          releaseDie();
          go(8);
        }
        break;
      case 8:
        // caindo: quando ele chega perto do teto da sala, corta para o olhar do jogador, que o vê bater no chão
        cx.fovCine = 56;
        S.pose = { lean: 0.9, rest: 1, raise: 0.4, open: 1, headPitch: 0.6 };
        if (cx.worldDie.position.y < sh.y + 1.4) {
          cx.cineCam = null;
          const dw = cx.worldDie.position;
          cx.yaw = lookYaw(dw.x, dw.z);
          cx.pitch = lookPitch(dw.x, dw.y, dw.z);
          cx.fovCine = 0;
          cx.topScribe?.setAlpha(0); // enquanto ninguém olha para cima, ele vai embora
          go(8.5);
        }
        break;
      case 9:
        // o dado parou no chão: o olhar volta lá para cima… e ele não está mais lá
        cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(W.x, W.z), p1: lookPitch(W.x, W.y + 1.6, W.z + 0.05), t: 0, dur: 1.6 };
        go(9.5);
        break;
      case 9.5:
        cx.fovCine = 44; // (o mesmo zoom leve, só com o olhar já lá em cima)
        if (S.t > 1.3) {
          dialogue.say([{ who: 'thought', text: T('Sumiu.', 'Gone.', 'Se fue.') }], { block: true, onEnd: () => go(10) });
          S.ph = 9.8;
        }
        break;
      case 10: {
        // de volta para a frente, com o olhar um pouco baixo: o dado caído aparece no meio da tela, um pouco mais perto (zoom leve: dá
        // para ver o rosto dormindo e o acordar; era 20°, mais de 3 vezes, e o Pedro achou demais)
        cx.fovCine = 42;
        const dw = cx.worldDie.position;
        cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: lookYaw(dw.x, dw.z), p1: lookPitch(dw.x, dw.y + 0.05, dw.z), t: 0, dur: 1.6 };
        go(11);
        break;
      }
      case 11:
        // ainda na cena (faixas): o dado caído ACORDA (abre os olhos, se assusta, olha em volta, olha para o jogador) e só então fala;
        // quando ele termina, a cena acaba e aparece o "Pegar o dado"
        if (worldRosto) {
          const r = worldRosto.b;
          if (S.t > 0.5 && S.t - dt <= 0.5) r.setLook({ ex: 0, ey: 1, by: 0, closed: false }); // abre os olhos, devagar
          if (S.t > 0.8 && S.t - dt <= 0.8) r.setLook({ ex: 0, ey: 1, by: 1, closed: true }); // pisca
          if (S.t > 0.95 && S.t - dt <= 0.95) {
            r.setLook({ ex: 0, ey: -1, by: -3, closed: false }); // ACORDA: sobrancelhas lá em cima
            cx.wakeHopV = 2.6;
            cx.talkGlow = 0.6;
            cx.sfx.play('put', 0.5);
          }
          if (S.t > 1.5 && S.t - dt <= 1.5) r.setLook({ ex: -4, ey: 0, by: -1, closed: false }); // olha para um lado
          if (S.t > 1.95 && S.t - dt <= 1.95) r.setLook({ ex: 4, ey: 0, by: -1, closed: false }); // e para o outro
          if (S.t > 2.4 && S.t - dt <= 2.4) r.setLook({ ex: 0, ey: 0, by: -2, closed: false }); // e para o jogador
        }
        if (S.t > (worldRosto ? 2.8 : 0.3)) {
          const ms = cx.talkSeq([{ glyphs: ['eu', 'cair'] }, { glyphs: ['voce', 'ajudar', 'eu', 'perg'] }], { delay: 0 });
          go(11.5);
          S.t = -ms / 1000;
        }
        break;
      case 11.5:
        if (S.t > 0.1) {
          cx.fovCine = 0;
          ui.setBars(false);
          cx.scribeDrop = null;
          progress.set('caiu');
          S.done();
        }
        break;
    }
  };
  return { endWorldRosto, startScribeDrop, updateScribeDrop };

}
